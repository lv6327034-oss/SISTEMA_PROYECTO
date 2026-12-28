export type Rol = "estudiante" | "secretaria" | "director";
export type EstadoRequisito = "pendiente" | "presentado" | "observado" | "aprobado";
export type EstadoDocumento = "registrado" | "en_revision" | "validado" | "observado";
export type EstadoEtapa = "pendiente" | "en_curso" | "completada";
export type EstadoExpediente = "en_tramite" | "observado" | "culminado" | "titulado";
export type Momento = "pretest" | "postest";

export type Escuela = { id: string; nombre: string; siglas: string | null };

export type Perfil = {
  id: string;
  rol: Rol;
  escuela_id: string | null;
  nombres: string;
  apellidos: string;
  dni: string | null;
  programa: string | null;
  email: string | null;
  escuela: Escuela | null;
};

export type Expediente = {
  id: string;
  codigo: string;
  estudiante_id: string;
  escuela_id: string;
  estado: EstadoExpediente;
  modalidad: string;
  titulo_trabajo: string | null;
  fecha_inicio: string;
  fecha_culminacion: string | null;
  updated_at: string;
};

export type Requisito = {
  id: string;
  escuela_id: string;
  nombre: string;
  descripcion: string | null;
  obligatorio: boolean;
  orden: number;
  activo: boolean;
};

export type ExpedienteRequisito = {
  id: string;
  expediente_id: string;
  requisito_id: string;
  estado: EstadoRequisito;
  updated_at: string;
  requisito: Requisito;
};

export type Documento = {
  id: string;
  expediente_id: string;
  requisito_id: string | null;
  nombre: string;
  storage_path: string;
  version: number;
  estado: EstadoDocumento;
  subido_at: string;
  revisado_at: string | null;
};

export type Observacion = {
  id: string;
  expediente_id: string;
  documento_id: string | null;
  requisito_id: string | null;
  texto: string;
  respuesta: string | null;
  respondida_at: string | null;
  creada_at: string;
  resuelta_at: string | null;
};

export type Etapa = { id: number; codigo: string; nombre: string; descripcion: string | null; orden: number };

export type ExpedienteEtapa = {
  id: string;
  expediente_id: string;
  etapa_id: number;
  estado: EstadoEtapa;
  iniciada_at: string | null;
  completada_at: string | null;
  etapa: Etapa;
};

export type Evento = {
  id: number;
  expediente_id: string;
  tipo: string;
  descripcion: string;
  created_at: string;
};

export type Notificacion = {
  id: string;
  usuario_id: string;
  expediente_id: string | null;
  titulo: string;
  mensaje: string;
  leida: boolean;
  created_at: string;
};

export type Titulo = {
  id: string;
  expediente_id: string;
  numero_registro: string;
  fecha_emision: string;
};

/** Los 16 ítems de la ficha de análisis documental (Anexo 3). */
export type Indicadores = {
  i1: number | null;
  i2: number | null;
  i3: number | null;
  i4: number | null;
  i5: number | null;
  i6: number | null;
  i7: number | null;
  i8: number | null;
  i9: number | null;
  i10: number | null;
  i11: number | null;
  i12: number | null;
  i13: number | null;
  i14: number | null;
  i15: number | null;
  i16: number | null;
};

export type Medicion = Indicadores & {
  id: string;
  expediente_id: string;
  momento: Momento;
  fecha: string;
  evaluador: string | null;
  origen: "manual" | "sistema";
  observaciones: string | null;
};

export type Dimension = "requisitos" | "documental" | "seguimiento" | "culminacion";

export type Baremo = {
  dimension: Dimension | "general";
  etiqueta_bajo: string;
  etiqueta_medio: string;
  etiqueta_alto: string;
  corte_medio: number;
  corte_alto: number;
};
