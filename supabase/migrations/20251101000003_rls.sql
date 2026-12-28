-- =============================================================
-- Row Level Security
-- estudiante: solo su expediente · secretaria: su escuela · director: todo
-- =============================================================

alter table public.escuelas enable row level security;
alter table public.profiles enable row level security;
alter table public.requisitos enable row level security;
alter table public.etapas enable row level security;
alter table public.expedientes enable row level security;
alter table public.expediente_requisitos enable row level security;
alter table public.documentos enable row level security;
alter table public.observaciones enable row level security;
alter table public.expediente_etapas enable row level security;
alter table public.eventos enable row level security;
alter table public.notificaciones enable row level security;
alter table public.titulos enable row level security;
alter table public.mediciones enable row level security;
alter table public.baremos enable row level security;
alter table public.configuracion enable row level security;

-- ---------- Catálogos ----------
-- La lista de escuelas es pública (se usa en el registro)
create policy "escuelas: lectura pública" on public.escuelas
  for select to anon, authenticated using (true);
create policy "escuelas: director gestiona" on public.escuelas
  for all to authenticated
  using ((select public.mi_rol()) = 'director')
  with check ((select public.mi_rol()) = 'director');

create policy "etapas: lectura" on public.etapas
  for select to authenticated using (true);

create policy "requisitos: lectura" on public.requisitos
  for select to authenticated using (true);
create policy "requisitos: staff gestiona" on public.requisitos
  for all to authenticated
  using ((select public.mi_rol()) = 'director'
         or ((select public.mi_rol()) = 'secretaria' and escuela_id = (select public.mi_escuela())))
  with check ((select public.mi_rol()) = 'director'
         or ((select public.mi_rol()) = 'secretaria' and escuela_id = (select public.mi_escuela())));

-- ---------- Perfiles ----------
create policy "profiles: ver propio o staff" on public.profiles
  for select to authenticated
  using (
    id = (select auth.uid())
    or (select public.mi_rol()) = 'director'
    or ((select public.mi_rol()) = 'secretaria' and escuela_id = (select public.mi_escuela()))
  );
create policy "profiles: editar propio" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- El usuario solo puede cambiar sus datos personales, nunca su rol ni su escuela
revoke update on public.profiles from authenticated;
grant update (nombres, apellidos, dni, programa) on public.profiles to authenticated;

-- ---------- Expedientes ----------
create policy "expedientes: ver" on public.expedientes
  for select to authenticated
  using (public.puede_ver_expediente(id));

create policy "expedientes: estudiante inicia el suyo" on public.expedientes
  for insert to authenticated
  with check (
    estudiante_id = (select auth.uid())
    and (select public.mi_rol()) = 'estudiante'
    and escuela_id = (select public.mi_escuela())
  );

create policy "expedientes: staff actualiza" on public.expedientes
  for update to authenticated
  using (public.puede_gestionar_expediente(id))
  with check (public.puede_gestionar_expediente(id));

-- El estudiante solo define estos campos al iniciar su expediente
revoke insert on public.expedientes from authenticated;
grant insert (estudiante_id, escuela_id, modalidad, titulo_trabajo) on public.expedientes to authenticated;
revoke update on public.expedientes from authenticated;
grant update (modalidad, titulo_trabajo) on public.expedientes to authenticated;

-- ---------- Requisitos por expediente ----------
create policy "exp_requisitos: ver" on public.expediente_requisitos
  for select to authenticated using (public.puede_ver_expediente(expediente_id));

-- ---------- Documentos ----------
create policy "documentos: ver" on public.documentos
  for select to authenticated using (public.puede_ver_expediente(expediente_id));

create policy "documentos: subir" on public.documentos
  for insert to authenticated
  with check (
    public.puede_ver_expediente(expediente_id)
    and exists (
      select 1 from public.expedientes e
      where e.id = expediente_id and e.estado not in ('culminado', 'titulado')
    )
  );

revoke insert on public.documentos from authenticated;
grant insert (expediente_id, requisito_id, nombre, storage_path) on public.documentos to authenticated;
revoke update, delete on public.documentos from authenticated;

-- ---------- Observaciones ----------
create policy "observaciones: ver" on public.observaciones
  for select to authenticated using (public.puede_ver_expediente(expediente_id));
create policy "observaciones: staff crea" on public.observaciones
  for insert to authenticated
  with check (public.puede_gestionar_expediente(expediente_id));

revoke insert on public.observaciones from authenticated;
grant insert (expediente_id, documento_id, requisito_id, texto) on public.observaciones to authenticated;
revoke update, delete on public.observaciones from authenticated;

-- ---------- Etapas por expediente ----------
create policy "exp_etapas: ver" on public.expediente_etapas
  for select to authenticated using (public.puede_ver_expediente(expediente_id));

-- ---------- Eventos ----------
create policy "eventos: ver" on public.eventos
  for select to authenticated using (public.puede_ver_expediente(expediente_id));

-- ---------- Notificaciones ----------
create policy "notificaciones: ver propias" on public.notificaciones
  for select to authenticated using (usuario_id = (select auth.uid()));
create policy "notificaciones: marcar leídas" on public.notificaciones
  for update to authenticated
  using (usuario_id = (select auth.uid()))
  with check (usuario_id = (select auth.uid()));

revoke update on public.notificaciones from authenticated;
grant update (leida) on public.notificaciones to authenticated;

-- ---------- Títulos ----------
create policy "titulos: ver" on public.titulos
  for select to authenticated using (public.puede_ver_expediente(expediente_id));

-- ---------- Módulo de investigación ----------
create policy "mediciones: staff ve" on public.mediciones
  for select to authenticated using (public.puede_gestionar_expediente(expediente_id));
create policy "mediciones: staff registra" on public.mediciones
  for insert to authenticated with check (public.puede_gestionar_expediente(expediente_id));
create policy "mediciones: staff edita" on public.mediciones
  for update to authenticated
  using (public.puede_gestionar_expediente(expediente_id))
  with check (public.puede_gestionar_expediente(expediente_id));
create policy "mediciones: staff elimina" on public.mediciones
  for delete to authenticated using (public.puede_gestionar_expediente(expediente_id));

create policy "baremos: staff ve" on public.baremos
  for select to authenticated using ((select public.es_staff()));
create policy "baremos: director edita" on public.baremos
  for update to authenticated
  using ((select public.mi_rol()) = 'director')
  with check ((select public.mi_rol()) = 'director');

create policy "configuracion: lectura" on public.configuracion
  for select to authenticated using (true);
create policy "configuracion: director edita" on public.configuracion
  for update to authenticated
  using ((select public.mi_rol()) = 'director')
  with check ((select public.mi_rol()) = 'director');

-- ---------- Storage: bucket privado de expedientes ----------
-- Ruta de cada archivo: {expediente_id}/{requisito_id}/{timestamp}-{nombre}
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('expedientes', 'expedientes', false, 10485760,
        array['application/pdf', 'image/png', 'image/jpeg'])
on conflict (id) do nothing;

create policy "storage expedientes: ver" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'expedientes'
    and public.puede_ver_expediente(((storage.foldername(name))[1])::uuid)
  );

create policy "storage expedientes: subir" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'expedientes'
    and public.puede_ver_expediente(((storage.foldername(name))[1])::uuid)
  );

-- ---------- Realtime: notificaciones en vivo ----------
alter publication supabase_realtime add table public.notificaciones;
