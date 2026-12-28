-- =============================================================
-- Datos de catálogo + los 16 indicadores de la ficha de análisis
-- documental (Anexo 3) calculados automáticamente desde el sistema.
-- =============================================================

-- ---------- Catálogos fijos ----------
insert into public.etapas (id, codigo, nombre, descripcion, orden) values
  (1, 'solicitud',  'Solicitud de titulación',  'Registro de la solicitud y apertura del expediente', 1),
  (2, 'requisitos', 'Verificación de requisitos', 'Secretaría verifica el cumplimiento de requisitos', 2),
  (3, 'documental', 'Revisión documental',       'Revisión y validación de los documentos del expediente', 3),
  (4, 'evaluacion', 'Evaluación / sustentación', 'Evaluación del trabajo o examen de suficiencia', 4),
  (5, 'aprobacion', 'Aprobación institucional',  'Aprobación por Consejo Directivo y resolución', 5),
  (6, 'emision',    'Emisión del título',        'Registro y emisión del título profesional', 6);

insert into public.baremos (dimension) values
  ('requisitos'), ('documental'), ('seguimiento'), ('culminacion'), ('general');

insert into public.configuracion (clave, valor, descripcion) values
  ('dias_estado_actualizado', '15',
   'Ítem 9: el estado se considera actualizado si hubo actividad en los últimos N días');

-- ---------- Conteo de notificaciones por expediente (ítem 10) ----------
-- Las notificaciones son privadas de cada usuario (RLS), pero el personal necesita
-- contar las emitidas en los expedientes que puede ver.
create or replace function public.conteo_notificaciones()
returns table (expediente_id uuid, total bigint)
language sql stable security definer set search_path = ''
as $$
  select n.expediente_id, count(*)
  from public.notificaciones n
  where n.expediente_id is not null
    and public.puede_ver_expediente(n.expediente_id)
  group by n.expediente_id
$$;
revoke execute on function public.conteo_notificaciones() from public, anon;
grant execute on function public.conteo_notificaciones() to authenticated;

-- ---------- Vista de indicadores por expediente ----------
-- security_invoker = true → respeta las políticas RLS de quien consulta
create or replace view public.v_indicadores_expediente
with (security_invoker = true)
as
with req as (
  select er.expediente_id,
         count(*) filter (where r.obligatorio) as total_oblig,
         count(*) filter (where r.obligatorio and er.estado = 'aprobado') as aprobados_oblig,
         count(*) as total,
         count(*) filter (where er.estado = 'aprobado') as aprobados,
         count(*) filter (where er.estado in ('pendiente', 'observado')) as por_presentar
  from public.expediente_requisitos er
  join public.requisitos r on r.id = er.requisito_id
  group by er.expediente_id
),
doc as (
  select d.expediente_id,
         count(*) as registrados,
         count(*) filter (where d.estado = 'validado') as validados,
         count(*) filter (where d.estado = 'observado') as observados,
         avg(extract(epoch from (d.revisado_at - d.subido_at)) / 86400.0)
           filter (where d.revisado_at is not null) as dias_revision
  from public.documentos d
  group by d.expediente_id
),
obs as (
  select o.expediente_id,
         count(*) filter (where o.resuelta_at is null) as abiertas,
         avg(extract(epoch from (o.resuelta_at - o.creada_at)) / 86400.0)
           filter (where o.resuelta_at is not null) as dias_respuesta
  from public.observaciones o
  group by o.expediente_id
),
ntf as (
  select c.expediente_id, c.total from public.conteo_notificaciones() c
),
evt as (
  select ev.expediente_id, max(ev.created_at) as ultimo
  from public.eventos ev
  group by ev.expediente_id
),
eta as (
  select ee.expediente_id,
         count(*) as total,
         count(*) filter (where ee.estado = 'completada') as completadas
  from public.expediente_etapas ee
  group by ee.expediente_id
),
cfg as (
  select coalesce((select (valor #>> '{}')::int from public.configuracion
                   where clave = 'dias_estado_actualizado'), 15) as dias
)
select
  e.id as expediente_id,
  e.codigo,
  e.escuela_id,
  e.estado,
  -- A. Cumplimiento de requisitos
  (coalesce(req.aprobados_oblig, 0) = coalesce(req.total_oblig, 0) and coalesce(req.total_oblig, 0) > 0)::int as i1,
  coalesce(req.por_presentar, 0)::int as i2,
  (coalesce(obs.abiertas, 0) > 0)::int as i3,
  round(case when coalesce(req.total, 0) = 0 then 0
             else 100.0 * req.aprobados / req.total end, 2) as i4,
  -- B. Gestión documental
  coalesce(doc.registrados, 0)::int as i5,
  coalesce(doc.validados, 0)::int as i6,
  coalesce(doc.observados, 0)::int as i7,
  round(doc.dias_revision::numeric, 2) as i8,
  -- C. Seguimiento del trámite
  (e.estado = 'titulado'
   or coalesce(evt.ultimo, e.fecha_inicio) >= now() - make_interval(days => cfg.dias))::int as i9,
  coalesce(ntf.total, 0)::int as i10,
  round(obs.dias_respuesta::numeric, 2) as i11,
  (coalesce(eta.total, 0) - coalesce(eta.completadas, 0))::int as i12,
  -- D. Culminación
  (e.estado in ('culminado', 'titulado'))::int as i13,
  (exists (select 1 from public.titulos t where t.expediente_id = e.id))::int as i14,
  round(case when coalesce(eta.total, 0) = 0 then 0
             else 100.0 * eta.completadas / eta.total end, 2) as i15,
  round((extract(epoch from (coalesce(e.fecha_culminacion, now()) - e.fecha_inicio)) / 86400.0)::numeric, 2) as i16
from public.expedientes e
cross join cfg
left join req on req.expediente_id = e.id
left join doc on doc.expediente_id = e.id
left join obs on obs.expediente_id = e.id
left join ntf on ntf.expediente_id = e.id
left join evt on evt.expediente_id = e.id
left join eta on eta.expediente_id = e.id;

grant select on public.v_indicadores_expediente to authenticated;

-- ---------- Toma automática de una medición (pretest o postest) ----------
-- Guarda una "foto" de los indicadores de todos los expedientes que el usuario gestiona.
create or replace function public.tomar_medicion(
  p_momento public.momento_medicion,
  p_evaluador text default null
)
returns int
language plpgsql security invoker set search_path = ''
as $$
declare
  v_total int;
begin
  if not public.es_staff() then
    raise exception 'No autorizado';
  end if;

  insert into public.mediciones (
    expediente_id, momento, fecha, evaluador, origen,
    i1, i2, i3, i4, i5, i6, i7, i8, i9, i10, i11, i12, i13, i14, i15, i16, updated_at)
  select v.expediente_id, p_momento, current_date, p_evaluador, 'sistema',
         v.i1, v.i2, v.i3, v.i4, v.i5, v.i6, v.i7, v.i8,
         v.i9, v.i10, v.i11, v.i12, v.i13, v.i14, v.i15, v.i16, now()
  from public.v_indicadores_expediente v
  where public.puede_gestionar_expediente(v.expediente_id)
  on conflict (expediente_id, momento) do update set
    fecha = excluded.fecha, evaluador = excluded.evaluador, origen = excluded.origen,
    i1 = excluded.i1, i2 = excluded.i2, i3 = excluded.i3, i4 = excluded.i4,
    i5 = excluded.i5, i6 = excluded.i6, i7 = excluded.i7, i8 = excluded.i8,
    i9 = excluded.i9, i10 = excluded.i10, i11 = excluded.i11, i12 = excluded.i12,
    i13 = excluded.i13, i14 = excluded.i14, i15 = excluded.i15, i16 = excluded.i16,
    updated_at = now();

  get diagnostics v_total = row_count;
  return v_total;
end;
$$;

revoke execute on function public.tomar_medicion(public.momento_medicion, text) from public, anon;
grant execute on function public.tomar_medicion(public.momento_medicion, text) to authenticated;
