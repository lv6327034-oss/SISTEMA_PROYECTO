# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Egresados (estudiantes)** de las Escuelas de Educación Superior de Ayacucho que inician y siguen su trámite de titulación. Entran sobre todo desde el celular, muchas veces con datos móviles; su tarea es saber qué les falta, subir documentos, corregir observaciones y enterarse de cada avance sin ir presencialmente a la escuela.
- **Secretaría Académica** de cada escuela: revisa expedientes, valida u observa documentos y requisitos, y avanza etapas. Usa la computadora de la oficina, pero también consulta desde el celular.
- **Dirección**: supervisa todas las escuelas, detecta expedientes detenidos, emite títulos y consulta los indicadores.
- **Investigación** (Dirección o Secretaría): registra la ficha de análisis documental (pretest manual, postest automático) y exporta los datos para SPSS.

## Product Purpose

Digitalizar el proceso de titulación para que sea más ágil, trazable y accesible: cumplimiento de requisitos, gestión documental, seguimiento del trámite y culminación. El producto se usará en escuelas reales; además es la variable independiente de la tesis "Efecto de simulación de recursos virtuales en el proceso de titulación en Escuelas de Educación Superior, Ayacucho 2025", por lo que debe medir con fidelidad los 16 indicadores de la ficha de análisis documental (Anexo 3).

Éxito: menos requisitos pendientes y observaciones, revisión y respuesta más rápidas, expedientes con seguimiento actualizado, y más títulos emitidos en menos días.

## Positioning

Un solo expediente digital que el egresado, Secretaría y Dirección ven a la vez, con reglas que impiden avanzar de etapa sin requisitos y documentos aprobados, y en el que cada acción queda registrada y medida. Los indicadores de la investigación se calculan solos a partir del uso real, no de encuestas.

## Operating Context

- Flujo de seis etapas: solicitud de titulación, verificación de requisitos, revisión documental, evaluación o sustentación, aprobación institucional y emisión del título.
- Lista de requisitos configurable por escuela; documentos en PDF, PNG o JPG de hasta 10 MB, con versiones cuando se observan.
- Observaciones con respuesta del egresado y levantamiento por Secretaría; notificaciones en tiempo real.
- En Perú, solo el 58,4 % de los hogares tiene acceso a internet (INEI, 2024): la conexión puede ser lenta o intermitente.
- Diseño de investigación preexperimental pretest–postest sobre 25 registros documentales (muestra censal).

## Capabilities and Constraints

- Stack existente: Next.js 16 (App Router, Cache Components), Supabase (Auth, Postgres con RLS, Storage, Realtime), Tailwind CSS 4, componentes shadcn/ui sobre Base UI, iconos lucide-react.
- Roles: estudiante, secretaria, director. El registro solo crea estudiantes; el personal se promueve desde la base de datos.
- Interfaz en español (Perú).
- Abierto: catálogo definitivo de requisitos por escuela, metas institucionales de tiempo y puntos de corte de los baremos (configurables, por confirmar con el asesor).

## Brand Commitments

- Nombre: **Titulación Virtual**. No hay logo ni colores institucionales obligatorios; la identidad visual es libre.

## Evidence on Hand

- Documento de tesis `Final - copia.docx` (matriz de consistencia, operacionalización, ficha de análisis documental, resultados).
- Datos de demostración ficticios en `supabase/seed.sql` (2 escuelas, 25 expedientes). No hay testimonios, logos de escuelas ni fotografías reales; no inventarlos.

## Product Principles

1. El egresado siempre sabe qué le falta y qué hacer después, en una sola mirada desde el celular.
2. Nada avanza sin evidencia: cada etapa, documento y observación queda registrada y es verificable.
3. Una sola fuente de verdad para egresado, Secretaría y Dirección.
4. Medir sin estorbar: los indicadores salen del uso real, no de trabajo extra.
5. Funciona bien con conexiones lentas y pantallas pequeñas, y es igual de sólido en escritorio.

## Accessibility & Inclusion

- Mobile-first y con calidad equivalente en escritorio. Usuarios con conectividad limitada: páginas ligeras y estados de carga claros.
- Lenguaje claro y sin jerga administrativa innecesaria; contraste y tamaños de toque suficientes (WCAG 2.1 AA como objetivo).
