-- =============================================================
-- Plataforma de Titulación Virtual — Esquema base
-- Tesis: Efecto de simulación de recursos virtuales en el proceso
-- de titulación en Escuelas de Educación Superior, Ayacucho 2025
-- =============================================================

-- ---------- Tipos ----------
create type public.rol_usuario as enum ('estudiante', 'secretaria', 'director');
create type public.estado_requisito as enum ('pendiente', 'presentado', 'observado', 'aprobado');
create type public.estado_documento as enum ('registrado', 'en_revision', 'validado', 'observado');
create type public.estado_etapa as enum ('pendiente', 'en_curso', 'completada');
create type public.estado_expediente as enum ('en_tramite', 'observado', 'culminado', 'titulado');
create type public.momento_medicion as enum ('pretest', 'postest');

-- ---------- Catálogos ----------
create table public.escuelas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  siglas text,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  rol public.rol_usuario not null default 'estudiante',
  escuela_id uuid references public.escuelas (id),
  nombres text not null default '',
  apellidos text not null default '',
  dni text,
  programa text,
  email text,
  created_at timestamptz not null default now()
);

-- Dimensión 1: Cumplimiento de requisitos (catálogo configurable por escuela)
create table public.requisitos (
  id uuid primary key default gen_random_uuid(),
  escuela_id uuid not null references public.escuelas (id) on delete cascade,
  nombre text not null,
  descripcion text,
  obligatorio boolean not null default true,
  orden int not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

-- Etapas del procedimiento (Dimensiones 3 y 4)
create table public.etapas (
  id smallint primary key,
  codigo text not null unique,
  nombre text not null,
  descripcion text,
  orden smallint not null unique
);

-- ---------- Expediente ----------
create sequence public.expediente_codigo_seq;

create table public.expedientes (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  estudiante_id uuid not null unique references public.profiles (id) on delete cascade,
  escuela_id uuid not null references public.escuelas (id),
  estado public.estado_expediente not null default 'en_tramite',
  modalidad text not null default 'Tesis',
  titulo_trabajo text,
  fecha_inicio timestamptz not null default now(),
  fecha_culminacion timestamptz,
  updated_at timestamptz not null default now()
);
create index on public.expedientes (escuela_id, estado);

create table public.expediente_requisitos (
  id uuid primary key default gen_random_uuid(),
  expediente_id uuid not null references public.expedientes (id) on delete cascade,
  requisito_id uuid not null references public.requisitos (id) on delete cascade,
  estado public.estado_requisito not null default 'pendiente',
  updated_at timestamptz not null default now(),
  unique (expediente_id, requisito_id)
);

-- Dimensión 2: Gestión documental
create table public.documentos (
  id uuid primary key default gen_random_uuid(),
  expediente_id uuid not null references public.expedientes (id) on delete cascade,
  requisito_id uuid references public.requisitos (id) on delete set null,
  nombre text not null,
  storage_path text not null,
  version int not null default 1,
  estado public.estado_documento not null default 'registrado',
  subido_por uuid references public.profiles (id),
  subido_at timestamptz not null default now(),
  revisado_por uuid references public.profiles (id),
  revisado_at timestamptz
);
create index on public.documentos (expediente_id);

create table public.observaciones (
  id uuid primary key default gen_random_uuid(),
  expediente_id uuid not null references public.expedientes (id) on delete cascade,
  documento_id uuid references public.documentos (id) on delete set null,
  requisito_id uuid references public.requisitos (id) on delete set null,
  texto text not null,
  respuesta text,
  respondida_at timestamptz,
  creada_por uuid references public.profiles (id),
  creada_at timestamptz not null default now(),
  resuelta_at timestamptz
);
create index on public.observaciones (expediente_id);

-- Dimensiones 3 y 4: Seguimiento y culminación
create table public.expediente_etapas (
  id uuid primary key default gen_random_uuid(),
  expediente_id uuid not null references public.expedientes (id) on delete cascade,
  etapa_id smallint not null references public.etapas (id),
  estado public.estado_etapa not null default 'pendiente',
  iniciada_at timestamptz,
  completada_at timestamptz,
  responsable_id uuid references public.profiles (id),
  unique (expediente_id, etapa_id)
);

create table public.eventos (
  id bigint generated always as identity primary key,
  expediente_id uuid not null references public.expedientes (id) on delete cascade,
  tipo text not null,
  descripcion text not null,
  actor_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.eventos (expediente_id, created_at desc);

create table public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.profiles (id) on delete cascade,
  expediente_id uuid references public.expedientes (id) on delete cascade,
  titulo text not null,
  mensaje text not null,
  leida boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.notificaciones (usuario_id, leida, created_at desc);
create index on public.notificaciones (expediente_id);

create table public.titulos (
  id uuid primary key default gen_random_uuid(),
  expediente_id uuid not null unique references public.expedientes (id) on delete cascade,
  numero_registro text not null unique,
  fecha_emision date not null default current_date,
  emitido_por uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

-- ---------- Módulo de investigación (Anexo 3: ficha de análisis documental) ----------
create table public.mediciones (
  id uuid primary key default gen_random_uuid(),
  expediente_id uuid not null references public.expedientes (id) on delete cascade,
  momento public.momento_medicion not null,
  fecha date not null default current_date,
  evaluador text,
  origen text not null default 'manual' check (origen in ('manual', 'sistema')),
  -- A. Cumplimiento de requisitos
  i1 smallint check (i1 in (0, 1)),          -- cumple requisitos institucionales
  i2 int check (i2 >= 0),                     -- n.° requisitos pendientes
  i3 smallint check (i3 in (0, 1)),          -- presenta observaciones documentarias
  i4 numeric(5, 2) check (i4 between 0 and 100), -- % requisitos cumplidos
  -- B. Gestión documental
  i5 int check (i5 >= 0),                     -- documentos registrados
  i6 int check (i6 >= 0),                     -- documentos revisados/validados
  i7 int check (i7 >= 0),                     -- documentos observados
  i8 numeric(7, 2) check (i8 >= 0),           -- tiempo de revisión documental (días)
  -- C. Seguimiento del trámite
  i9 smallint check (i9 in (0, 1)),          -- estado actualizado
  i10 int check (i10 >= 0),                   -- notificaciones emitidas
  i11 numeric(7, 2) check (i11 >= 0),         -- tiempo de respuesta (días)
  i12 int check (i12 >= 0),                   -- procedimientos pendientes
  -- D. Culminación
  i13 smallint check (i13 in (0, 1)),        -- expediente culminado
  i14 smallint check (i14 in (0, 1)),        -- título emitido
  i15 numeric(5, 2) check (i15 between 0 and 100), -- % etapas completadas
  i16 numeric(7, 2) check (i16 >= 0),         -- tiempo total del proceso (días)
  observaciones text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (expediente_id, momento)
);

-- Puntos de corte (sobre puntaje 0–100) para clasificar niveles
create table public.baremos (
  dimension text primary key check (dimension in ('requisitos', 'documental', 'seguimiento', 'culminacion', 'general')),
  etiqueta_bajo text not null default 'Bajo',
  etiqueta_medio text not null default 'Medio',
  etiqueta_alto text not null default 'Alto',
  corte_medio numeric(5, 2) not null default 40,
  corte_alto numeric(5, 2) not null default 70,
  check (corte_medio < corte_alto)
);

create table public.configuracion (
  clave text primary key,
  valor jsonb not null,
  descripcion text
);
