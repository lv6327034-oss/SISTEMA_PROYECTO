---
name: Titulación Virtual
description: El trámite se teje. Expediente de titulación con una banda de pallay que el egresado, Secretaría y Dirección leen igual.
colors:
  indigo: "#1e2a57"
  indigo-2: "#2a376b"
  indigo-claro: "#e6e8f2"
  indigo-borde: "#2f3c72"
  indigo-anillo: "#8d9bd0"
  urdimbre: "#f4f2ed"
  hoja: "#ffffff"
  tinta: "#1c1a19"
  tinta-suave: "#5b5650"
  papel-claro: "#f7f6f2"
  lino: "#e9e5dc"
  lino-tenue: "#ebe7df"
  hilo-borde: "#dcd6cb"
  hilo-campo: "#d2cbbf"
  hilo-crudo: "#b9b1a3"
  anillo: "#4a5a96"
  cochinilla: "#9b1b30"
  cochinilla-soft: "#f6e1e4"
  qolle: "#e2a42b"
  qolle-ink: "#7a4f00"
  qolle-soft: "#fbefd3"
  chilca: "#4e7d3a"
  chilca-ink: "#2f5a22"
  chilca-soft: "#e3eedc"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.11
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 116"
  dato:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.015em"
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 116"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 108"
  cifra:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "-0.015em"
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 116"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  body-secundario:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
  leyenda:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.25
  codigo:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.43
    letterSpacing: "0.01em"
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 92"
rounded:
  hilo: "2px"
  pildora: "4px"
  sm: "0.24rem"
  md: "0.32rem"
  lg: "0.4rem"
  xl: "0.56rem"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
components:
  button-primary:
    backgroundColor: "{colors.indigo}"
    textColor: "{colors.papel-claro}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 16px"
  button-primary-hover:
    backgroundColor: "rgb(30 42 87 / 0.9)"
  button-atender:
    backgroundColor: "{colors.cochinilla}"
    textColor: "{colors.hoja}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 16px"
  button-atender-hover:
    backgroundColor: "rgb(155 27 48 / 0.9)"
  button-inverse:
    backgroundColor: "{colors.hoja}"
    textColor: "{colors.indigo}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 16px"
  button-ghost-inverse:
    backgroundColor: "transparent"
    textColor: "{colors.hoja}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 16px"
  button-ghost-inverse-hover:
    backgroundColor: "{colors.indigo-2}"
  button-outline:
    backgroundColor: "{colors.urdimbre}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "0 16px"
  button-outline-hover:
    backgroundColor: "{colors.lino-tenue}"
  button-sm:
    height: "32px"
    padding: "0 12px"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.tinta}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "4px 12px"
  pildora-aprobado:
    backgroundColor: "{colors.chilca-soft}"
    textColor: "{colors.chilca-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pildora}"
    height: "24px"
    padding: "0 8px"
  pildora-en-curso:
    backgroundColor: "{colors.qolle-soft}"
    textColor: "{colors.qolle-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pildora}"
    height: "24px"
    padding: "0 8px"
  pildora-atender:
    backgroundColor: "{colors.cochinilla-soft}"
    textColor: "{colors.cochinilla}"
    typography: "{typography.label}"
    rounded: "{rounded.pildora}"
    height: "24px"
    padding: "0 8px"
  pildora-pendiente:
    backgroundColor: "{colors.lino-tenue}"
    textColor: "{colors.tinta-suave}"
    typography: "{typography.label}"
    rounded: "{rounded.pildora}"
    height: "24px"
    padding: "0 8px"
  pildora-culminado:
    backgroundColor: "rgb(30 42 87 / 0.1)"
    textColor: "{colors.indigo}"
    typography: "{typography.label}"
    rounded: "{rounded.pildora}"
    height: "24px"
    padding: "0 8px"
  bloque-cabecera:
    backgroundColor: "{colors.indigo}"
    textColor: "{colors.indigo-claro}"
    rounded: "{rounded.lg}"
    padding: "28px 32px 32px"
  banda-pallay-lg:
    rounded: "{rounded.hilo}"
    height: "36px"
    width: "100%"
  banda-pallay-sm:
    rounded: "{rounded.hilo}"
    height: "10px"
    width: "96px"
  cifras-franja:
    backgroundColor: "{colors.hoja}"
    typography: "{typography.cifra}"
    rounded: "{rounded.lg}"
    padding: "16px"
  aviso-atender:
    backgroundColor: "{colors.cochinilla-soft}"
    textColor: "{colors.cochinilla}"
    rounded: "{rounded.lg}"
    padding: "16px"
  aviso-logro:
    backgroundColor: "{colors.chilca-soft}"
    textColor: "{colors.chilca-ink}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  card:
    backgroundColor: "{colors.hoja}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.xl}"
    padding: "24px"
  sidebar:
    backgroundColor: "{colors.indigo}"
    textColor: "{colors.indigo-claro}"
    width: "16rem"
  sidebar-item-activo:
    backgroundColor: "{colors.indigo-2}"
    textColor: "{colors.hoja}"
    rounded: "{rounded.md}"
    height: "32px"
    padding: "8px"
  cabecera-movil:
    backgroundColor: "{colors.indigo}"
    textColor: "{colors.indigo-claro}"
    height: "48px"
    padding: "0 16px"
  pestana-activa:
    textColor: "{colors.tinta}"
    typography: "{typography.body}"
    height: "40px"
    padding: "0 12px"
  codigo-exp:
    textColor: "{colors.indigo}"
    typography: "{typography.codigo}"
---

# Design System: Titulación Virtual

## Overview

**Creative North Star: "El trámite se teje"**

Pallay es un mundo de telar andino aplicado a un expediente administrativo. El índigo de tinte natural enmarca (barra lateral, cabecera en el celular, el bloque de cabecera de cada expediente); el trabajo ocurre sobre urdimbre sin teñir, con hojas blancas encima. Tres tintes naturales hablan solo de estados: cochinilla para lo que hay que atender, q'olle para lo que está en curso o en revisión, chilca para lo aprobado. Ningún color se usa como adorno: si aparece un tinte, dice algo del trámite.

La firma del sistema es la banda de pallay: seis segmentos, uno por etapa, donde cada etapa cumplida es un segmento tejido, la etapa en curso está tejida a medias y las pendientes son solo hilos de urdimbre. La misma banda va grande en la cabecera del expediente, en miniatura en cada fila de la bandeja y como gráfico en el panel de Dirección; los tres roles leen el mismo objeto.

La densidad es de oficina: retícula de 4 px, filas compactas, cifras tabulares y fechas alineadas a la derecha. Una sola familia, Archivo variable, cambia de ancho según el papel: expandida en titulares, normal en el cuerpo, comprimida en códigos. Los componentes son shadcn/Base UI recoloreados al mundo, no reinventados. El sistema rechaza el panel gris de tarjetas con un acento que esta categoría suele entregar.

**Key Characteristics:**
- Marco índigo, campo de urdimbre, hojas blancas.
- Tintes naturales reservados a estados: cochinilla atiende, q'olle avanza, chilca aprueba.
- La banda de pallay como lectura única del avance, en tres tamaños de uso.
- Archivo variable con eje de ancho: titulares expandidos, códigos comprimidos, cifras tabulares.
- Un dato grande por pantalla y una acción principal por pantalla.
- Esquinas firmes y planas; profundidad casi nula.

## Colors

Paleta de tintes naturales sobre fibra cruda: un índigo profundo para el marco, neutros cálidos de algodón sin teñir y tres tintes de estado, cada uno con su versión tenue (fondo) y su versión tinta (texto).

### Primary
- **Índigo de tinte natural** (`indigo`): barra lateral, cabecera en el celular, bloque de cabecera del expediente, botón principal, código EXP, subrayado de la pestaña activa, contador activo. También es `primary`, `sidebar`, `chart-1` y el `theme-color` del navegador.
- **Índigo trama** (`indigo-2`): ítem activo y hover sobre índigo (barra lateral, botón fantasma inverso), fondo de las iniciales del usuario.
- **Índigo claro** (`indigo-claro`): texto corriente sobre índigo; a 70–80 % de opacidad para sublíneas y leyendas.
- **Índigo borde / anillo** (`indigo-borde`, `indigo-anillo`): divisores y anillo de foco dentro de la barra lateral.

### Secondary
- **Cochinilla** (`cochinilla`): lo que hay que atender. Pill «Observado», aviso de observación, botón «atender», el nudo de observación en la banda, el cuello de botella del panel, cifras que superan la meta, la marca de meta en las barras de tiempo. Es `destructive` y `chart-2`. Sobre `cochinilla-soft` da 6,5:1.
- **Cochinilla tenue** (`cochinilla-soft`): fondo del aviso de observación y de la pill «Observado».

### Tertiary
- **Q'olle** (`qolle`): lo que está en curso o en revisión. Solo como superficie: segmentos tejidos, orillas del motivo rombo, barra de estado «En trámite», `chart-3`, `sidebar-primary` y la selección de texto. Nunca lleva texto (2,2:1 sobre blanco).
- **Q'olle tinta** (`qolle-ink`): texto e iconos del estado en curso; el icono de aviso «sin actividad». Sobre `qolle-soft` da 6,2:1.
- **Q'olle tenue** (`qolle-soft`): fondo de las pills «En revisión», «Por revisar», «En curso», «En trámite».
- **Chilca** (`chilca`): lo aprobado. Motivo k'ewe de la banda, iconos de aprobado, barra «Titulados», `chart-4`.
- **Chilca tinta / tenue** (`chilca-ink`, `chilca-soft`): pill «Aprobado», «Validado», «Completada», «Titulado» y el aviso de título emitido (6,7:1).

### Neutral
- **Urdimbre sin teñir** (`urdimbre`): fondo de toda la aplicación (`background`) y del área de trabajo inset.
- **Hoja** (`hoja`): tarjetas, franja de cifras, lista de filas apiladas, popovers, campo de búsqueda.
- **Tinta** (`tinta`): texto principal (12,3:1 de índigo y tinta sobre urdimbre).
- **Tinta suave** (`tinta-suave`): texto secundario, etiquetas de cifras, fechas (6,5:1 sobre urdimbre).
- **Papel claro** (`papel-claro`): texto sobre el botón índigo.
- **Lino / lino tenue** (`lino`, `lino-tenue`): `secondary`, `muted` y `accent`; cabecera de tablas, hover de filas, pill «Pendiente», contadores inactivos.
- **Hilo borde / hilo campo** (`hilo-borde`, `hilo-campo`): hilos de 1 px que separan filas y celdas; borde de los campos.
- **Hilo crudo** (`hilo-crudo`): quinta serie de gráficos (`chart-5`).
- **Anillo** (`anillo`): anillo de foco al 50 % (3 px) y borde de foco.

### Named Rules
**La regla del tinte que habla.** Cochinilla, q'olle y chilca solo aparecen para decir un estado (atender, en curso, aprobado). Nunca como decoración, fondo de sección ni color de marca fuera de la banda y la marca.

**La regla de la tinta.** El texto de estado va en la versión tinta (`qolle-ink`, `chilca-ink`) o en cochinilla pura sobre su tenue; el tinte vivo de q'olle y chilca es solo superficie tejida.

**La regla del marco índigo.** El índigo enmarca y acciona; el trabajo se lee sobre urdimbre y hoja. No se tiñen de índigo tablas, listas ni tarjetas de contenido.

### Superficies del navegador
Selección de texto en q'olle mezclado al 55 % con blanco y texto índigo; cursor de escritura en cochinilla en campos y áreas de texto; barra de desplazamiento fina color hilo (#c7bfb1) sobre fondo transparente; sin resaltado de toque en móviles; subrayados de enlace a 4 px del texto. El modo oscuro no forma parte del sistema (ver Do's and Don'ts).

## Typography

**Display Font:** Archivo variable, eje `wdth` (con ui-sans-serif, system-ui)
**Body Font:** Archivo (misma familia)
**Label/Mono Font:** Archivo comprimido con cifras tabulares (la utilidad «mono» del proyecto no es monoespaciada)

**Character:** Una sola familia que cambia de ancho según la función: los titulares se ensanchan como letreros de oficina, el cuerpo queda neutro y los códigos se estrechan para encolumnarse. El contraste viene del ancho y el peso, no de una segunda familia.

### Hierarchy
- **Display** (700, 1.875rem en el celular / 2.25rem desde md, ancho 116 %, tracking −0,015em): la etapa actual o el nombre del egresado en el bloque de cabecera índigo; el lema del login (2.6rem, interlineado 1,05). Uno por pantalla.
- **Dato** (700, 3rem, ancho 116 %, cifras tabulares): el único dato grande de una pantalla, p. ej. «Tiempo promedio hasta el título» en el panel. Pasa a cochinilla si incumple la meta.
- **Headline** (600, 1.5rem, tracking −0,025em, ancho 108 % vía h1–h3): título de página en pantallas sin bloque índigo (Expedientes, Panel). Todos los h1–h3 llevan ancho 108 % y `text-wrap: balance`.
- **Cifra** (600, 1.5rem, ancho 116 %, tabular): valores de la franja de cifras; 1.125rem en la fila secundaria del panel.
- **Title** (600, 1rem, interlineado 1): títulos de tarjeta («Requisitos», «Resumen», «Actividad reciente»); 0.875rem en tarjetas compactas.
- **Body** (400, 0.875rem/1.43): texto corriente, celdas, filas. 15px en el párrafo del login.
- **Body secundario** (400, 13px): sublíneas de fila (archivo · versión), etiquetas y detalles de cifras, avisos de ayuda.
- **Label** (600, 0.75rem): pills de estado, contadores, fechas en columna (400).
- **Leyenda** (400, 11px): leyenda de la banda de pallay e iniciales en tablas (600).
- **Código** (600, 0.875rem, ancho 92 %, tracking 0,01em, tabular): EXP-2026-014, N.° de registro.

### Named Rules
**La regla del ancho que nombra.** Ancho 116 % solo para display, dato y cifras; 108 % para titulares de página y tarjeta; 92 % para códigos. El cuerpo queda en 100 %.

**La regla tabular.** Toda cifra que se compara (días, conteos, porcentajes, fechas en columna) usa cifras tabulares y se alinea a la derecha.

**La regla del dato único.** Una pantalla tiene un solo dato en tamaño Dato o Display; lo demás baja a Cifra o menos.

## Layout

Retícula de 4 px. Separaciones dominantes de 8, 12 y 16 px dentro de componentes y 24 px entre bloques de página. El área de trabajo tiene un máximo de 80rem (1280px) centrado, con 16 px de margen en el celular y 24 px desde md.

**Armazón.** Barra lateral índigo fija de 16rem a la izquierda en escritorio, en variante inset: el área de trabajo se separa 8 px del borde, con esquinas de 0.56rem, sobre urdimbre. En el celular la barra lateral es un panel desplegable y la cabecera (48px) se tiñe de índigo con el disparador, solo la última miga en blanco y la campana; desde md la cabecera es transparente sobre urdimbre con un hilo inferior, migas completas y el buscador con ⌘K (desde sm).

**Bloque de cabecera del expediente.** En el celular sangra hasta los bordes (−16 px) y continúa sin corte la cabecera índigo; desde md se vuelve un bloque con esquinas de 0.4rem dentro del área de trabajo. Contiene el titular display, la sublínea que empieza por el código EXP, una segunda sublínea al 80 %, las acciones a la derecha y la banda de pallay a todo el ancho, 24 px debajo.

**Rejillas de contenido.** En «Mi trámite» desde lg: dos columnas 1,5 fr / 1 fr (lista de requisitos | cifras y actividad); en el celular las cifras suben antes de la lista. En el detalle del expediente: columna principal flexible (base 560px) y lateral de resumen (base 300px) que se apilan por envoltura, sin punto de quiebre fijo.

**Responsive.** Puntos de quiebre de Tailwind: sm 640px, md 768px, lg 1024px.
- Por debajo de md, las tablas de bandeja se sustituyen por filas apiladas: nombre a la izquierda y código EXP a la derecha; banda mini, fracción y pill; etapa y «días · fecha» abajo.
- Por debajo de sm, las pestañas envuelven en varias líneas; desde sm quedan en una línea con desplazamiento horizontal.
- Por debajo de sm, el botón principal de un aviso ocupa todo el ancho.
- La leyenda de la banda grande muestra en el celular solo el nombre de la etapa en curso.

### Named Rules
**La regla de los campos fijos.** Cada expediente muestra sus datos en el mismo lugar: código EXP primero en la sublínea, etapa, modalidad, días. Las fechas y los días van siempre a la derecha.

**La regla de la fila que se apila.** Por debajo de md, una tabla se convierte en lista de filas apiladas sobre hoja; nunca se exige desplazamiento horizontal para leer un expediente.

## Elevation & Depth

Sistema plano. La profundidad se comunica por tono (índigo, urdimbre, hoja) y por hilos de 1 px, no por sombras. Quedan las sombras mínimas heredadas de shadcn: casi imperceptibles en botones con fondo y campos, y una sombra corta en tarjetas y en el área de trabajo inset. El bloque índigo, los avisos y la franja de cifras no llevan sombra.

### Shadow Vocabulary
- **Roce** (`box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)`): botones con fondo, botón contorno, campos, control segmentado.
- **Hoja apoyada** (`box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`): tarjetas y el área de trabajo inset.

### Named Rules
**La regla del tono antes que la sombra.** Para separar planos se cambia de tono (urdimbre → hoja → índigo) o se tiende un hilo; no se suben sombras.

## Shapes

Esquinas firmes y pequeñas, derivadas de un radio base de 0.4rem (6.4px): 0.32rem en botones, campos y elementos de la barra lateral; 0.4rem en el bloque de cabecera, avisos, franja de cifras y contenedores de tabla; 0.56rem en tarjetas y en el área de trabajo inset. Las pills de estado y contadores usan 4px; los segmentos de la banda, 2px. Lo circular se reserva a marcas pequeñas: el nudo de observación, los puntos de no leído y de leyenda, los círculos de icono de la línea de tiempo y la subida, y las barras finas de datos del panel (8–12px de alto), que llevan extremos redondos.

La geometría recurrente es la del tejido: rombos, zigzag y escalonados en módulos cuadrados de 24 unidades, repetidos en horizontal entre dos orillas. La marca repite el rombo concéntrico (q'olle, cochinilla, q'olle, índigo) en un cuadrado de 32px con esquinas de 6px.

### Named Rules
**La regla de la esquina firme.** Ningún contenedor supera 0.56rem de radio; no hay pills redondas ni tarjetas blandas.

## Components

### Buttons
Firmes y planos, recoloreados al mundo; el color del botón dice su papel.
- **Shape:** esquinas de 0.32rem; alto 36px (32px en `sm`, 40px en `lg`); icono de 16px a la izquierda; se hunde 1px al presionar.
- **Principal (índigo):** fondo índigo, texto papel claro; hover al 90 %. Una sola acción principal por pantalla sobre urdimbre.
- **Atender (cochinilla):** fondo cochinilla, texto blanco; hover al 90 %. Sustituye al principal cuando algo debe corregirse («Subir corrección», «Enviar observación»).
- **Inverso:** fondo blanco, texto índigo; la acción principal dentro del bloque índigo («Completar etapa», «Subir documento», «Emitir título»).
- **Fantasma inverso:** texto blanco sin fondo, hover índigo trama; acciones secundarias sobre índigo («Historial», «Ficha»). Cuando hay una observación abierta, «Subir documento» baja a fantasma inverso para ceder el lugar al botón atender.
- **Contorno / fantasma:** contorno sobre urdimbre con hover lino tenue para filtros, paginación, «Observar», «Exportar»; fantasma para «Ver todo», «Cancelar», «Limpiar».
- **Hover / Focus:** borde en color anillo y anillo de 3px al 50 %; deshabilitado al 50 % de opacidad.

### Chips (pills de estado)
- **Style:** alto 24px, esquinas de 4px, padding 0 8px, 12px seminegrita, icono de 14px y texto; fondo tenue con texto tinta del tinte.
- **Mapa de tintes:** chilca = Aprobado, Validado, Completada, Titulado · q'olle = En revisión, Por revisar, En curso, En trámite · cochinilla = Observado · urdimbre (lino tenue + tinta suave) = Pendiente · índigo al 10 % = Culminado. Cada estado tiene icono propio (círculo con check, cargador, alerta, círculo punteado, medalla, birrete), así el estado no depende solo del color.
- **Contadores:** cajita de 4px con cifra tabular; índigo con texto claro cuando su pestaña está activa, lino tenue cuando no.

### Cards / Containers
- **Corner Style:** 0.56rem (tarjetas), 0.4rem (franja de cifras, avisos, tablas).
- **Background:** hoja sobre urdimbre.
- **Shadow Strategy:** «hoja apoyada» en tarjetas; ninguna en franja, avisos ni tablas (ver Elevation & Depth).
- **Border:** hilo de 1px en color hilo borde.
- **Internal Padding:** 24px por defecto, 16px en tarjetas compactas y filas.

### Franja de cifras
Un solo contenedor de hoja con celdas separadas por hilos, nunca tarjetas sueltas. Dos columnas en el celular; desde lg, una fila con celdas iguales (o 2×1 en la columna lateral). Cada celda: etiqueta de 13px en tinta suave, valor en Cifra, detalle opcional de 13px; el tono de alerta pinta el valor en cochinilla.

### Avisos
- **Atender:** fondo cochinilla tenue, texto cochinilla, icono de alerta (desde sm), título en seminegrita y el botón atender a la derecha (a todo el ancho en el celular).
- **Logro:** fondo chilca tenue, texto chilca tinta, icono de birrete.
- **Bloqueo:** hoja con hilo, icono de candado en tinta suave, motivo en seminegrita y lo que falta en tinta suave («Aún no puedes completar esta etapa. Falta…»).

### Inputs / Fields
- **Style:** alto 36px (32px en filtros), esquinas de 0.32rem, hilo campo, fondo transparente (hoja en el buscador de la cabecera), placeholder en tinta suave.
- **Focus:** borde anillo y anillo de 3px al 50 %; cursor de escritura cochinilla.
- **Error / Disabled:** borde cochinilla con anillo cochinilla al 20 %; deshabilitado con fondo hilo campo al 50 %.

### Navigation
- **Barra lateral:** índigo con la marca y «Titulación Virtual» en ancho display; subtítulo con escuela y rol al 70 %. Grupos con etiqueta de 12px al 70 % («Gestión», «Análisis», «Cuenta»); ítems de 32px con icono de 16px; activo en índigo trama con texto blanco; contadores tabulares alineados a la derecha. Pie con iniciales sobre índigo trama, nombre y correo.
- **Cabecera:** índigo en el celular, transparente con hilo inferior desde md (ver Layout).
- **Pestañas de subrayado:** controladas por URL; alto 40px, 14px de peso medio; la activa en tinta con subrayado índigo de 2px que pisa el hilo inferior; las inactivas en tinta suave con subrayado de hilo al pasar. Envuelven por debajo de sm.
- **Control segmentado:** contorno de 0.32rem, segmentos separados por hilos, el activo en índigo con texto claro (filtro de escuela del panel).

### Tablas y filas
Contenedor con hilo y esquinas de 0.4rem; cabecera en lino tenue; filas separadas por hilos con hover lino tenue al 50 %. El código EXP va en Código, índigo, subrayado al 25 % que se completa al pasar. Días y conteos a la derecha en tabular. «Sin actividad» se marca con un triángulo de aviso en q'olle tinta y la fecha en peso medio. Las acciones de revisión (Observar, Validar/Aprobar en tamaño sm) viven en la misma fila; «Observar» despliega debajo una fila en lino tenue con el motivo y el botón atender «Enviar observación».

### Banda de pallay (componente firma)
El avance del expediente tejido en seis segmentos iguales.
- **Tamaños:** grande de 36px de alto, a todo el ancho, separación de 4px y orillas de 3px; mini de 10×96px, separación de 2px y orillas de 1px, seguida de la fracción «n/6» en tabular.
- **Fondos:** sobre índigo los hilos de urdimbre son índigo claro al 40 %; sobre claro, tinta al 28 %. Los hilos son líneas verticales de 1px cada 5px.
- **Estados:** completada = segmento tejido entero; en curso = mitad izquierda tejida y mitad derecha en hilos; pendiente = solo hilos.
- **Motivos:** rotan por posición de etapa: rombo (fondo cochinilla, rombos q'olle, orillas q'olle), k'ewe en zigzag (fondo chilca, zigzag urdimbre y q'olle, orillas urdimbre) y escalonado (fondo q'olle, escalones cochinilla con centro índigo, orillas cochinilla).
- **Nudo de observación:** con una observación abierta, un punto cochinilla (10px en grande, 6px en mini) centrado en el segmento en curso, con anillo de 2px del color del fondo.
- **Movimiento:** al cargar, el segmento en curso se teje de izquierda a derecha en 220ms con una curva de salida suave; sin animación con `prefers-reduced-motion`.
- **Leyenda:** en la banda grande, seis nombres cortos de 11px (Solicitud, Requisitos, Documentos, Evaluación, Aprobación, Título); la etapa en curso en seminegrita (blanca sobre índigo); en el celular solo se muestra la etapa en curso.
- **Accesibilidad:** la banda es una imagen con etiqueta «Etapa n de 6: nombre, con observación abierta».
- **Como gráfico:** en el panel, los mismos segmentos crecen en proporción a los expedientes en curso por etapa, con la cifra encima; el nudo y la cifra en cochinilla marcan el cuello de botella.

### Marca
Rombo de pallay concéntrico (q'olle, cochinilla, q'olle, centro índigo) en un cuadrado q'olle de 32px con esquinas de 6px, acompañado de «Titulación Virtual» en ancho display. Va en la barra lateral y en el panel índigo del login.

### Gráficos
Series en el orden índigo, cochinilla, q'olle, chilca, hilo crudo. Barras de distribución de estados con los tintes de estado; barras de tiempo en índigo sobre lino tenue con una marca cochinilla de 2px en la meta institucional.

## Do's and Don'ts

### Do:
- **Do** abrir cada pantalla de expediente con el titular y, debajo, una sublínea que empieza por el código EXP en Código («EXP-2026-011 · Etapa 2 de 6 · Tesis · 104 días»).
- **Do** dejar una sola acción principal por pantalla; si algo debe corregirse, esa acción es el botón atender en cochinilla y las demás bajan a fantasma o contorno.
- **Do** usar el botón inverso para la acción principal dentro del bloque índigo y el fantasma inverso para las secundarias.
- **Do** mostrar un solo dato grande por pantalla (Display o Dato) y llevar las demás cifras a la franja de cifras.
- **Do** poner las acciones de revisión en la misma fila de la tabla que revisan.
- **Do** sustituir las tablas por filas apiladas por debajo de md y dejar que las pestañas envuelvan en el celular.
- **Do** acompañar cada estado con su prueba: documento, versión y fecha a la derecha en cifras tabulares.
- **Do** usar la banda de pallay (grande, mini o como gráfico) cada vez que se muestre el avance de etapas.
- **Do** mapear los estados siempre con el mismo tinte e icono: chilca aprueba, q'olle avanza, cochinilla atiende, urdimbre espera, índigo culmina.

### Don't:
- **Don't** poner una etiqueta o «eyebrow» sobre los titulares; el titular va primero.
- **Don't** usar cochinilla, q'olle o chilca como decoración, fondo de sección o acento de marca fuera de la banda y la marca.
- **Don't** escribir texto en q'olle o chilca vivos; el texto de estado usa la versión tinta.
- **Don't** armar el panel gris de tarjetas sueltas con un acento; las cifras van en una franja con hilos.
- **Don't** añadir una segunda familia tipográfica ni una monoespaciada real; los códigos son Archivo comprimido y tabular.
- **Don't** superar 0.56rem de radio ni redondear pills por completo.
- **Don't** subir sombras para separar planos; se cambia de tono o se tiende un hilo.
- **Don't** representar el avance de etapas con una barra de progreso genérica; las etapas se leen en la banda de pallay (la barra de progreso queda para porcentajes de requisitos, subidas y la ficha de investigación).
- **Don't** animar la banda más allá del tejido de 220ms del segmento en curso, ni animarla con movimiento reducido.
