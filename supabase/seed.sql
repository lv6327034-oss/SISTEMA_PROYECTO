-- =============================================================
-- Datos DEMO (ficticios) para desarrollo local.
-- 2 escuelas · 1 director · 2 secretarías · 25 estudiantes con
-- expedientes en distintas etapas del proceso de titulación.
-- Contraseña de todos los usuarios: Demo2025!
-- NO usar estos datos como resultados de la investigación.
-- =============================================================

-- Usuario de Auth + identidad (el trigger handle_new_user crea el profile)
create function pg_temp.crear_usuario(p_id uuid, p_email text, p_meta jsonb)
returns void language plpgsql as $$
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change)
  values (
    '00000000-0000-0000-0000-000000000000', p_id, 'authenticated', 'authenticated', p_email,
    extensions.crypt('Demo2025!', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', p_meta, now(), now(), '', '', '', '');

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), p_id, p_id::text,
          jsonb_build_object('sub', p_id::text, 'email', p_email, 'email_verified', true),
          'email', now(), now(), now());
end;
$$;

-- ---------- Escuelas ----------
insert into public.escuelas (id, nombre, siglas) values
  ('00000000-0000-4000-8000-00000000000a', 'Escuela de Educación Superior Demo A', 'EES-A'),
  ('00000000-0000-4000-8000-00000000000b', 'Escuela de Educación Superior Demo B', 'EES-B');

-- ---------- Requisitos (mismo catálogo para ambas escuelas) ----------
insert into public.requisitos (escuela_id, nombre, descripcion, obligatorio, orden)
select e.id, r.nombre, r.descripcion, r.obligatorio, r.orden
from public.escuelas e
cross join (values
  ('Solicitud dirigida al Director', 'Formato único de trámite (FUT) firmado', true, 1),
  ('Constancia de egresado', 'Emitida por Secretaría Académica', true, 2),
  ('Certificado de estudios', 'Original, de todos los semestres', true, 3),
  ('Copia de DNI', 'Ambas caras, legible', true, 4),
  ('Constancia de no adeudo', 'Biblioteca, laboratorio y tesorería', true, 5),
  ('Fotografías tamaño pasaporte', 'Fondo blanco, formato digital', true, 6),
  ('Recibo de pago por derecho de titulación', 'Voucher o comprobante electrónico', true, 7),
  ('Trabajo de investigación aprobado', 'Informe final o acta de aprobación', true, 8)
) as r(nombre, descripcion, obligatorio, orden);

-- ---------- Personal ----------
select pg_temp.crear_usuario('00000000-0000-4000-9000-100000000001', 'director@demo.pe',
  '{"nombres":"Rosa","apellidos":"Quispe Huamán","escuela_id":"00000000-0000-4000-8000-00000000000a"}');
select pg_temp.crear_usuario('00000000-0000-4000-9000-100000000002', 'secretaria.a@demo.pe',
  '{"nombres":"Carlos","apellidos":"Mendoza Prado","escuela_id":"00000000-0000-4000-8000-00000000000a"}');
select pg_temp.crear_usuario('00000000-0000-4000-9000-100000000003', 'secretaria.b@demo.pe',
  '{"nombres":"Lucía","apellidos":"Torres Gálvez","escuela_id":"00000000-0000-4000-8000-00000000000b"}');

update public.profiles set rol = 'director'   where id = '00000000-0000-4000-9000-100000000001';
update public.profiles set rol = 'secretaria' where id in ('00000000-0000-4000-9000-100000000002',
                                                          '00000000-0000-4000-9000-100000000003');

-- ---------- 25 estudiantes con expedientes ----------
-- Se desactivan los triggers de negocio para fijar fechas históricas a mano.
alter table public.expedientes disable trigger user;
alter table public.documentos disable trigger user;
alter table public.observaciones disable trigger user;
alter table public.expediente_requisitos disable trigger user;

do $$
declare
  v_nombres text[] := array['Ana','Luis','María','Jorge','Elena','Pedro','Sofía','Miguel','Carmen','José',
                            'Diana','Raúl','Lucía','Hugo','Paola','Iván','Rocío','Walter','Gladys','Edwin',
                            'Nancy','Óscar','Flor','Julio','Karina'];
  v_apellidos text[] := array['Palomino','Cárdenas','Huamaní','Gutiérrez','Ccahuana','Bautista','Rojas','Yupanqui',
                              'Vargas','Medina','Flores','Chávez','Alarcón','Pariona','Sulca','Tineo','Prado',
                              'Lapa','Ayala','Navarro','Contreras','Ramos','Oré','Salcedo','Bendezú'];
  -- Etapa alcanzada por expediente: 1..6 = etapa en curso, 7 = titulado
  v_etapa_alcanzada int[] := array[1,2,3,4,5,6,7,7,3,4,2,5,7, 1,2,3,4,5,6,7,7,3,6,4,7];
  v_esc_a uuid := '00000000-0000-4000-8000-00000000000a';
  v_esc_b uuid := '00000000-0000-4000-8000-00000000000b';
  v_uid uuid; v_exp uuid; v_esc uuid; v_staff uuid;
  v_ini timestamptz; v_t timestamptz; v_fin timestamptz;
  v_sub timestamptz; v_rev timestamptz;
  v_s int; i int; v_r float;
  v_codigo text; v_estado_req public.estado_requisito; v_abiertas int;
  r record; q record; v_doc uuid;
begin
  perform setseed(0.2025);

  for i in 1..25 loop
    v_uid := ('00000000-0000-4000-9000-' || lpad(i::text, 12, '0'))::uuid;
    v_esc := case when i <= 13 then v_esc_a else v_esc_b end;
    v_staff := case when i <= 13 then '00000000-0000-4000-9000-100000000002'::uuid
                                 else '00000000-0000-4000-9000-100000000003'::uuid end;

    perform pg_temp.crear_usuario(v_uid, format('estudiante%s@demo.pe', lpad(i::text, 2, '0')),
      jsonb_build_object('nombres', v_nombres[i], 'apellidos', v_apellidos[i],
                         'dni', (70000000 + i * 1371)::text, 'programa', 'Computación e Informática',
                         'escuela_id', v_esc));

    v_s := v_etapa_alcanzada[i];
    v_ini := now() - make_interval(days => 45 + i * 5 + floor(random() * 10)::int);
    v_exp := gen_random_uuid();
    v_codigo := 'EXP-' || to_char(v_ini, 'YYYY') || '-' || lpad(i::text, 3, '0');

    insert into public.expedientes (id, codigo, estudiante_id, escuela_id, estado, modalidad,
                                    titulo_trabajo, fecha_inicio, updated_at)
    values (v_exp, v_codigo, v_uid, v_esc, 'en_tramite',
            case when i % 3 = 0 then 'Examen de suficiencia profesional' else 'Tesis' end,
            case when i % 3 = 0 then null else 'Trabajo de investigación demo N.° ' || i end,
            v_ini, v_ini);

    insert into public.eventos (expediente_id, tipo, descripcion, actor_id, created_at)
    values (v_exp, 'creado', 'Se inició el expediente ' || v_codigo, v_uid, v_ini);

    -- ---- Requisitos y documentos ----
    for q in select * from public.requisitos where escuela_id = v_esc order by orden loop
      v_r := random();
      v_estado_req := case
        when v_s >= 3 then 'aprobado'
        when v_s = 2 then case when v_r < 0.5 then 'aprobado' when v_r < 0.7 then 'presentado'
                               when v_r < 0.85 then 'observado' else 'pendiente' end
        else case when v_r < 0.35 then 'presentado' else 'pendiente' end
      end::public.estado_requisito;

      insert into public.expediente_requisitos (expediente_id, requisito_id, estado, updated_at)
      values (v_exp, q.id, v_estado_req, v_ini);

      continue when v_estado_req = 'pendiente';

      v_sub := v_ini + make_interval(hours => 2 + floor(random() * 96)::int);
      v_rev := least(v_sub + make_interval(hours => 12 + floor(random() * 240)::int), now() - interval '1 hour');

      -- Historial: algunos documentos aprobados tuvieron una versión observada previa
      if v_estado_req = 'aprobado' and random() < 0.3 then
        insert into public.documentos (expediente_id, requisito_id, nombre, storage_path, version, estado,
                                       subido_por, subido_at, revisado_por, revisado_at)
        values (v_exp, q.id, q.nombre || '.pdf', v_exp || '/' || q.id || '/demo-v1.pdf', 1, 'observado',
                v_uid, v_sub, v_staff, v_rev);
        insert into public.observaciones (expediente_id, requisito_id, texto, respuesta, respondida_at,
                                          creada_por, creada_at, resuelta_at)
        values (v_exp, q.id, 'Documento ilegible o incompleto: ' || q.nombre, 'Se adjunta nueva versión',
                v_rev + interval '1 day', v_staff, v_rev,
                least(v_rev + make_interval(days => 1 + floor(random() * 6)::int), now()));
        insert into public.eventos (expediente_id, tipo, descripcion, actor_id, created_at)
        values (v_exp, 'observacion', 'Observación: documento ilegible o incompleto (' || q.nombre || ')', v_staff, v_rev);
        insert into public.notificaciones (usuario_id, expediente_id, titulo, mensaje, leida, created_at)
        values (v_uid, v_exp, 'Nueva observación', 'Documento observado: ' || q.nombre, true, v_rev);
        v_sub := least(v_rev + interval '1 day', now() - interval '2 hours');
        v_rev := least(v_sub + make_interval(hours => 6 + floor(random() * 72)::int), now() - interval '1 hour');
        insert into public.documentos (expediente_id, requisito_id, nombre, storage_path, version, estado,
                                       subido_por, subido_at, revisado_por, revisado_at)
        values (v_exp, q.id, q.nombre || '.pdf', v_exp || '/' || q.id || '/demo-v2.pdf', 2, 'validado',
                v_uid, v_sub, v_staff, v_rev);
      else
        insert into public.documentos (expediente_id, requisito_id, nombre, storage_path, version, estado,
                                       subido_por, subido_at, revisado_por, revisado_at)
        values (v_exp, q.id, q.nombre || '.pdf', v_exp || '/' || q.id || '/demo-v1.pdf', 1,
                case v_estado_req when 'aprobado' then 'validado'
                                  when 'observado' then 'observado'
                                  else 'registrado' end::public.estado_documento,
                v_uid, v_sub,
                case when v_estado_req in ('aprobado', 'observado') then v_staff end,
                case when v_estado_req in ('aprobado', 'observado') then v_rev end)
        returning id into v_doc;

        if v_estado_req = 'observado' then
          insert into public.observaciones (expediente_id, documento_id, requisito_id, texto, creada_por, creada_at)
          values (v_exp, v_doc, q.id, 'Falta firma o sello en: ' || q.nombre, v_staff, v_rev);
          insert into public.notificaciones (usuario_id, expediente_id, titulo, mensaje, created_at)
          values (v_uid, v_exp, 'Nueva observación', 'Documento observado: ' || q.nombre, v_rev);
        end if;
      end if;

      insert into public.eventos (expediente_id, tipo, descripcion, actor_id, created_at)
      values (v_exp, 'documento', 'Documento registrado: ' || q.nombre, v_uid, v_sub);
    end loop;

    -- ---- Etapas ----
    v_t := v_ini;
    for r in select * from public.etapas order by orden loop
      if r.orden < v_s then
        v_fin := least(v_t + make_interval(days => 3 + floor(random() * 14)::int), now() - interval '1 day');
        insert into public.expediente_etapas (expediente_id, etapa_id, estado, iniciada_at, completada_at, responsable_id)
        values (v_exp, r.id, 'completada', v_t, v_fin, v_staff);
        insert into public.eventos (expediente_id, tipo, descripcion, actor_id, created_at)
        values (v_exp, 'etapa', format('Etapa "%s" completada', r.nombre), v_staff, v_fin);
        insert into public.notificaciones (usuario_id, expediente_id, titulo, mensaje, leida, created_at)
        values (v_uid, v_exp, 'Tu trámite avanzó', format('Etapa "%s" completada', r.nombre), true, v_fin);
        v_t := v_fin;
      elsif r.orden = v_s then
        insert into public.expediente_etapas (expediente_id, etapa_id, estado, iniciada_at)
        values (v_exp, r.id, 'en_curso', v_t);
      else
        insert into public.expediente_etapas (expediente_id, etapa_id, estado)
        values (v_exp, r.id, 'pendiente');
      end if;
    end loop;

    -- ---- Estado final del expediente ----
    select count(*) into v_abiertas from public.observaciones
    where expediente_id = v_exp and resuelta_at is null;

    if v_s = 7 then
      insert into public.titulos (expediente_id, numero_registro, fecha_emision, emitido_por, created_at)
      values (v_exp, 'DEMO-' || lpad(i::text, 4, '0'), v_t::date, '00000000-0000-4000-9000-100000000001', v_t);
      insert into public.eventos (expediente_id, tipo, descripcion, actor_id, created_at)
      values (v_exp, 'titulo', 'Título emitido con registro N.° DEMO-' || lpad(i::text, 4, '0'),
              '00000000-0000-4000-9000-100000000001', v_t);
      insert into public.notificaciones (usuario_id, expediente_id, titulo, mensaje, created_at)
      values (v_uid, v_exp, '¡Tu título fue emitido!', 'Registro N.° DEMO-' || lpad(i::text, 4, '0'), v_t);
      update public.expedientes set estado = 'titulado', fecha_culminacion = v_t, updated_at = v_t where id = v_exp;
    elsif v_s = 6 then
      update public.expedientes set estado = 'culminado', updated_at = v_t where id = v_exp;
    elsif v_abiertas > 0 then
      update public.expedientes set estado = 'observado', updated_at = v_t where id = v_exp;
    else
      update public.expedientes set updated_at = v_t where id = v_exp;
    end if;
  end loop;
end;
$$;

alter table public.expedientes enable trigger user;
alter table public.documentos enable trigger user;
alter table public.observaciones enable trigger user;
alter table public.expediente_requisitos enable trigger user;

select setval('public.expediente_codigo_seq', 25);
