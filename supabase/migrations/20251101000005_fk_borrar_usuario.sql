-- Permite borrar una cuenta: las referencias de auditoría a un perfil quedan en NULL
-- en lugar de bloquear el borrado (los expedientes del estudiante se borran en cascada).
alter table public.documentos
  drop constraint documentos_subido_por_fkey,
  add constraint documentos_subido_por_fkey foreign key (subido_por) references public.profiles (id) on delete set null,
  drop constraint documentos_revisado_por_fkey,
  add constraint documentos_revisado_por_fkey foreign key (revisado_por) references public.profiles (id) on delete set null;

alter table public.observaciones
  drop constraint observaciones_creada_por_fkey,
  add constraint observaciones_creada_por_fkey foreign key (creada_por) references public.profiles (id) on delete set null;

alter table public.expediente_etapas
  drop constraint expediente_etapas_responsable_id_fkey,
  add constraint expediente_etapas_responsable_id_fkey foreign key (responsable_id) references public.profiles (id) on delete set null;

alter table public.titulos
  drop constraint titulos_emitido_por_fkey,
  add constraint titulos_emitido_por_fkey foreign key (emitido_por) references public.profiles (id) on delete set null;
