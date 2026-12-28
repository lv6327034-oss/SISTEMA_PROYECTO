-- =============================================================
-- Helpers de autorización, triggers de trazabilidad y RPCs de negocio
-- =============================================================

-- ---------- Helpers de autorización (usados por RLS) ----------
create or replace function public.mi_rol()
returns public.rol_usuario
language sql stable security definer set search_path = ''
as $$
  select rol from public.profiles where id = auth.uid()
$$;

create or replace function public.mi_escuela()
returns uuid
language sql stable security definer set search_path = ''
as $$
  select escuela_id from public.profiles where id = auth.uid()
$$;

create or replace function public.es_staff()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select rol in ('secretaria', 'director') from public.profiles where id = auth.uid()), false)
$$;

-- Estudiante dueño, secretaría de la misma escuela o director
create or replace function public.puede_ver_expediente(p_expediente uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.expedientes e
    join public.profiles p on p.id = auth.uid()
    where e.id = p_expediente
      and (
        p.rol = 'director'
        or (p.rol = 'secretaria' and p.escuela_id = e.escuela_id)
        or e.estudiante_id = p.id
      )
  )
$$;

-- Secretaría de la misma escuela o director
create or replace function public.puede_gestionar_expediente(p_expediente uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.expedientes e
    join public.profiles p on p.id = auth.uid()
    where e.id = p_expediente
      and (p.rol = 'director' or (p.rol = 'secretaria' and p.escuela_id = e.escuela_id))
  )
$$;

-- ---------- Trazabilidad: eventos + notificaciones ----------
create or replace function public.registrar_evento(
  p_expediente uuid,
  p_tipo text,
  p_descripcion text,
  p_titulo_notificacion text default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_estudiante uuid;
begin
  insert into public.eventos (expediente_id, tipo, descripcion, actor_id)
  values (p_expediente, p_tipo, p_descripcion, auth.uid());

  update public.expedientes set updated_at = now()
  where id = p_expediente
  returning estudiante_id into v_estudiante;

  -- Notifica al estudiante salvo que él mismo haya realizado la acción
  if p_titulo_notificacion is not null and v_estudiante is distinct from auth.uid() then
    insert into public.notificaciones (usuario_id, expediente_id, titulo, mensaje)
    values (v_estudiante, p_expediente, p_titulo_notificacion, p_descripcion);
  end if;
end;
$$;

create or replace function public.notificar_secretaria(p_expediente uuid, p_titulo text, p_mensaje text)
returns void
language sql security definer set search_path = ''
as $$
  insert into public.notificaciones (usuario_id, expediente_id, titulo, mensaje)
  select p.id, e.id, p_titulo, p_mensaje
  from public.expedientes e
  join public.profiles p on p.escuela_id = e.escuela_id and p.rol = 'secretaria'
  where e.id = p_expediente
$$;

-- ---------- Alta de usuarios ----------
-- El rol SIEMPRE nace como 'estudiante'; el personal se promueve desde SQL/Studio.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, nombres, apellidos, dni, programa, escuela_id)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'nombres', ''),
    coalesce(new.raw_user_meta_data ->> 'apellidos', ''),
    new.raw_user_meta_data ->> 'dni',
    new.raw_user_meta_data ->> 'programa',
    (select id from public.escuelas where id::text = new.raw_user_meta_data ->> 'escuela_id')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- Expedientes ----------
create or replace function public.expediente_before_insert()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.codigo is null or new.codigo = '' then
    new.codigo := 'EXP-' || to_char(new.fecha_inicio, 'YYYY') || '-'
      || lpad(nextval('public.expediente_codigo_seq')::text, 3, '0');
  end if;
  return new;
end;
$$;

create trigger expediente_before_insert
before insert on public.expedientes
for each row execute function public.expediente_before_insert();

create or replace function public.expediente_after_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_primera smallint;
begin
  insert into public.expediente_requisitos (expediente_id, requisito_id)
  select new.id, r.id
  from public.requisitos r
  where r.escuela_id = new.escuela_id and r.activo;

  select id into v_primera from public.etapas order by orden limit 1;

  insert into public.expediente_etapas (expediente_id, etapa_id, estado, iniciada_at)
  select new.id, e.id,
    case when e.id = v_primera then 'en_curso'::public.estado_etapa else 'pendiente'::public.estado_etapa end,
    case when e.id = v_primera then new.fecha_inicio end
  from public.etapas e;

  perform public.registrar_evento(new.id, 'creado', 'Se inició el expediente ' || new.codigo, null);
  perform public.notificar_secretaria(new.id, 'Nuevo expediente', 'Se registró el expediente ' || new.codigo);
  return new;
end;
$$;

create trigger expediente_after_insert
after insert on public.expedientes
for each row execute function public.expediente_after_insert();

-- ---------- Documentos (Dimensión 2) ----------
create or replace function public.documento_before_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  select coalesce(max(version), 0) + 1 into new.version
  from public.documentos
  where expediente_id = new.expediente_id
    and requisito_id is not distinct from new.requisito_id;
  new.subido_por := coalesce(new.subido_por, auth.uid());
  new.estado := 'registrado';
  new.revisado_at := null;
  new.revisado_por := null;
  return new;
end;
$$;

create trigger documento_before_insert
before insert on public.documentos
for each row execute function public.documento_before_insert();

create or replace function public.documento_after_insert()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.requisito_id is not null then
    update public.expediente_requisitos
    set estado = 'presentado', updated_at = now()
    where expediente_id = new.expediente_id
      and requisito_id = new.requisito_id
      and estado in ('pendiente', 'observado');
  end if;

  perform public.registrar_evento(
    new.expediente_id, 'documento',
    format('Documento registrado: %s (versión %s)', new.nombre, new.version), null);
  perform public.notificar_secretaria(
    new.expediente_id, 'Documento por revisar', format('Se registró "%s" (v%s)', new.nombre, new.version));
  return new;
end;
$$;

create trigger documento_after_insert
after insert on public.documentos
for each row execute function public.documento_after_insert();

create or replace function public.documento_after_update()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.estado is distinct from old.estado then
    if new.requisito_id is not null and new.estado in ('validado', 'observado') then
      update public.expediente_requisitos
      set estado = case when new.estado = 'validado' then 'aprobado'::public.estado_requisito
                        else 'observado'::public.estado_requisito end,
          updated_at = now()
      where expediente_id = new.expediente_id and requisito_id = new.requisito_id;
    end if;

    perform public.registrar_evento(
      new.expediente_id, 'documento',
      format('Documento "%s" (v%s): %s', new.nombre, new.version, replace(new.estado::text, '_', ' ')),
      case new.estado
        when 'validado' then 'Documento validado'
        when 'observado' then 'Documento observado'
        else null end);
  end if;
  return new;
end;
$$;

create trigger documento_after_update
after update on public.documentos
for each row execute function public.documento_after_update();

-- ---------- Requisitos (Dimensión 1) ----------
create or replace function public.expediente_requisito_after_update()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_nombre text;
begin
  if new.estado is distinct from old.estado and new.estado in ('aprobado', 'observado') then
    select nombre into v_nombre from public.requisitos where id = new.requisito_id;
    perform public.registrar_evento(
      new.expediente_id, 'requisito',
      format('Requisito "%s": %s', v_nombre, new.estado),
      case new.estado when 'aprobado' then 'Requisito aprobado' else 'Requisito observado' end);
  end if;
  return new;
end;
$$;

create trigger expediente_requisito_after_update
after update on public.expediente_requisitos
for each row execute function public.expediente_requisito_after_update();

-- ---------- Observaciones (Dimensiones 1 y 3) ----------
create or replace function public.observacion_after_change()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_abiertas int;
begin
  if tg_op = 'INSERT' then
    perform public.registrar_evento(new.expediente_id, 'observacion', 'Observación: ' || new.texto, 'Nueva observación');
    update public.expedientes set estado = 'observado'
    where id = new.expediente_id and estado = 'en_tramite';
  else
    if new.respondida_at is not null and old.respondida_at is null then
      perform public.registrar_evento(new.expediente_id, 'observacion', 'El estudiante respondió una observación', null);
      perform public.notificar_secretaria(new.expediente_id, 'Observación respondida', coalesce(new.respuesta, ''));
    end if;
    if new.resuelta_at is not null and old.resuelta_at is null then
      perform public.registrar_evento(new.expediente_id, 'observacion', 'Observación levantada: ' || new.texto, 'Observación levantada');
    end if;
  end if;

  select count(*) into v_abiertas
  from public.observaciones
  where expediente_id = new.expediente_id and resuelta_at is null;

  if v_abiertas = 0 then
    update public.expedientes set estado = 'en_tramite'
    where id = new.expediente_id and estado = 'observado';
  end if;
  return new;
end;
$$;

create trigger observacion_after_change
after insert or update on public.observaciones
for each row execute function public.observacion_after_change();

-- =============================================================
-- RPCs de negocio (llamadas desde Server Actions con supabase.rpc)
-- =============================================================

-- Secretaría valida u observa un documento
create or replace function public.revisar_documento(
  p_documento uuid,
  p_estado public.estado_documento,
  p_comentario text default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_doc public.documentos;
begin
  select * into v_doc from public.documentos where id = p_documento;
  if not found or not public.puede_gestionar_expediente(v_doc.expediente_id) then
    raise exception 'No autorizado';
  end if;
  if p_estado not in ('validado', 'observado', 'en_revision') then
    raise exception 'Estado no válido';
  end if;
  if p_estado = 'observado' and coalesce(trim(p_comentario), '') = '' then
    raise exception 'Debe indicar el motivo de la observación';
  end if;

  update public.documentos
  set estado = p_estado,
      revisado_at = case when p_estado in ('validado', 'observado') then now() else revisado_at end,
      revisado_por = auth.uid()
  where id = p_documento;

  if p_estado = 'observado' then
    insert into public.observaciones (expediente_id, documento_id, requisito_id, texto, creada_por)
    values (v_doc.expediente_id, v_doc.id, v_doc.requisito_id, trim(p_comentario), auth.uid());
  end if;

  -- Al validar, se levantan automáticamente las observaciones abiertas del mismo requisito
  if p_estado = 'validado' and v_doc.requisito_id is not null then
    update public.observaciones
    set resuelta_at = now()
    where expediente_id = v_doc.expediente_id
      and requisito_id = v_doc.requisito_id
      and resuelta_at is null;
  end if;
end;
$$;

-- Secretaría aprueba u observa un requisito sin documento (p. ej. "no adeudar")
create or replace function public.revisar_requisito(
  p_expediente_requisito uuid,
  p_estado public.estado_requisito,
  p_comentario text default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_er public.expediente_requisitos;
begin
  select * into v_er from public.expediente_requisitos where id = p_expediente_requisito;
  if not found or not public.puede_gestionar_expediente(v_er.expediente_id) then
    raise exception 'No autorizado';
  end if;
  if p_estado not in ('aprobado', 'observado') then
    raise exception 'Estado no válido';
  end if;
  if p_estado = 'observado' and coalesce(trim(p_comentario), '') = '' then
    raise exception 'Debe indicar el motivo de la observación';
  end if;

  update public.expediente_requisitos set estado = p_estado, updated_at = now() where id = v_er.id;

  if p_estado = 'observado' then
    insert into public.observaciones (expediente_id, requisito_id, texto, creada_por)
    values (v_er.expediente_id, v_er.requisito_id, trim(p_comentario), auth.uid());
  else
    update public.observaciones
    set resuelta_at = now()
    where expediente_id = v_er.expediente_id
      and requisito_id = v_er.requisito_id
      and resuelta_at is null;
  end if;
end;
$$;

-- Estudiante responde una observación
create or replace function public.responder_observacion(p_observacion uuid, p_respuesta text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if coalesce(trim(p_respuesta), '') = '' then
    raise exception 'La respuesta no puede estar vacía';
  end if;
  update public.observaciones o
  set respuesta = trim(p_respuesta), respondida_at = now()
  from public.expedientes e
  where o.id = p_observacion
    and e.id = o.expediente_id
    and e.estudiante_id = auth.uid()
    and o.resuelta_at is null;
  if not found then
    raise exception 'No autorizado u observación ya levantada';
  end if;
end;
$$;

-- Secretaría levanta una observación
create or replace function public.resolver_observacion(p_observacion uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_exp uuid;
begin
  select expediente_id into v_exp from public.observaciones where id = p_observacion;
  if v_exp is null or not public.puede_gestionar_expediente(v_exp) then
    raise exception 'No autorizado';
  end if;
  update public.observaciones set resuelta_at = now()
  where id = p_observacion and resuelta_at is null;
end;
$$;

-- Avanza el expediente a la siguiente etapa validando las reglas de cada una
create or replace function public.avanzar_etapa(p_expediente uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_actual record;
  v_siguiente record;
  v_pendientes int;
begin
  if not public.puede_gestionar_expediente(p_expediente) then
    raise exception 'No autorizado';
  end if;

  select ee.id, e.codigo, e.nombre, e.orden into v_actual
  from public.expediente_etapas ee
  join public.etapas e on e.id = ee.etapa_id
  where ee.expediente_id = p_expediente and ee.estado = 'en_curso'
  order by e.orden
  limit 1;

  if not found then
    raise exception 'El expediente no tiene una etapa en curso';
  end if;
  if v_actual.codigo = 'emision' then
    raise exception 'La emisión del título se registra desde el módulo de Títulos (Director)';
  end if;

  if v_actual.codigo = 'requisitos' then
    select count(*) into v_pendientes
    from public.expediente_requisitos er
    join public.requisitos r on r.id = er.requisito_id
    where er.expediente_id = p_expediente and r.obligatorio and er.estado <> 'aprobado';
    if v_pendientes > 0 then
      raise exception 'Faltan % requisito(s) obligatorio(s) por aprobar', v_pendientes;
    end if;
  elsif v_actual.codigo = 'documental' then
    -- Solo se evalúa la última versión de cada documento
    select count(*) into v_pendientes
    from public.documentos d
    where d.expediente_id = p_expediente
      and d.estado <> 'validado'
      and not exists (
        select 1 from public.documentos d2
        where d2.expediente_id = d.expediente_id
          and d2.requisito_id is not distinct from d.requisito_id
          and d2.version > d.version);
    if v_pendientes > 0 then
      raise exception 'Hay % documento(s) sin validar', v_pendientes;
    end if;
  end if;

  select count(*) into v_pendientes
  from public.observaciones
  where expediente_id = p_expediente and resuelta_at is null;
  if v_pendientes > 0 then
    raise exception 'Hay % observación(es) abierta(s)', v_pendientes;
  end if;

  update public.expediente_etapas
  set estado = 'completada', completada_at = now(), responsable_id = auth.uid()
  where id = v_actual.id;

  select ee.id, e.codigo, e.nombre into v_siguiente
  from public.expediente_etapas ee
  join public.etapas e on e.id = ee.etapa_id
  where ee.expediente_id = p_expediente and ee.estado = 'pendiente'
  order by e.orden
  limit 1;

  if found then
    update public.expediente_etapas set estado = 'en_curso', iniciada_at = now() where id = v_siguiente.id;
    if v_siguiente.codigo = 'emision' then
      -- Todas las etapas administrativas concluidas: expediente culminado, pendiente de título
      update public.expedientes set estado = 'culminado' where id = p_expediente;
    end if;
    perform public.registrar_evento(
      p_expediente, 'etapa',
      format('Etapa "%s" completada. Etapa actual: %s', v_actual.nombre, v_siguiente.nombre),
      'Tu trámite avanzó');
  end if;
end;
$$;

-- Director emite el título (Dimensión 4)
create or replace function public.emitir_titulo(
  p_expediente uuid,
  p_numero_registro text,
  p_fecha_emision date default current_date
)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_titulo uuid;
  v_etapa uuid;
begin
  if public.mi_rol() is distinct from 'director' then
    raise exception 'Solo el Director puede emitir títulos';
  end if;
  if coalesce(trim(p_numero_registro), '') = '' then
    raise exception 'Debe indicar el número de registro';
  end if;

  select ee.id into v_etapa
  from public.expediente_etapas ee
  join public.etapas e on e.id = ee.etapa_id
  where ee.expediente_id = p_expediente and e.codigo = 'emision' and ee.estado = 'en_curso';
  if not found then
    raise exception 'El expediente aún no culmina las etapas previas a la emisión';
  end if;

  insert into public.titulos (expediente_id, numero_registro, fecha_emision, emitido_por)
  values (p_expediente, trim(p_numero_registro), p_fecha_emision, auth.uid())
  returning id into v_titulo;

  update public.expediente_etapas
  set estado = 'completada', completada_at = now(), responsable_id = auth.uid()
  where id = v_etapa;

  update public.expedientes
  set estado = 'titulado', fecha_culminacion = now()
  where id = p_expediente;

  perform public.registrar_evento(
    p_expediente, 'titulo',
    format('Título emitido con registro N.° %s', trim(p_numero_registro)),
    '¡Tu título fue emitido!');
  return v_titulo;
end;
$$;

-- ---------- Permisos de ejecución ----------
revoke execute on function public.registrar_evento(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.notificar_secretaria(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

revoke execute on function public.revisar_documento(uuid, public.estado_documento, text) from public, anon;
revoke execute on function public.revisar_requisito(uuid, public.estado_requisito, text) from public, anon;
revoke execute on function public.responder_observacion(uuid, text) from public, anon;
revoke execute on function public.resolver_observacion(uuid) from public, anon;
revoke execute on function public.avanzar_etapa(uuid) from public, anon;
revoke execute on function public.emitir_titulo(uuid, text, date) from public, anon;

grant execute on function public.revisar_documento(uuid, public.estado_documento, text) to authenticated;
grant execute on function public.revisar_requisito(uuid, public.estado_requisito, text) to authenticated;
grant execute on function public.responder_observacion(uuid, text) to authenticated;
grant execute on function public.resolver_observacion(uuid) to authenticated;
grant execute on function public.avanzar_etapa(uuid) to authenticated;
grant execute on function public.emitir_titulo(uuid, text, date) to authenticated;
