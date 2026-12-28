---
version: 1
slug: "src-app"
primary_target: "src/app"
related_targets: []
---

# Superficie: aplicación Titulación Virtual (todas las rutas autenticadas, login y registro)

Modo: Operate. Usuarios: egresados (sobre todo en celular), Secretaría y Dirección (escritorio y celular). Tarea: saber en qué etapa está el expediente, qué falta y actuar (subir, corregir, revisar, avanzar, emitir). Construcción: code-led.

## Direction contract

THESIS: El trámite se teje. Cada etapa cumplida completa una banda de pallay que el egresado, Secretaría y Dirección leen igual. Rechaza el panel gris de tarjetas con un acento, que es lo que esta categoría siempre entrega.

OWN-WORLD: Barra lateral y cabeceras en índigo de tinte natural; trabajo sobre fondo de urdimbre sin teñir con hojas blancas. Cochinilla solo para lo que hay que atender, q'olle para lo que está en curso o en revisión, chilca para lo aprobado. Una sola familia, Archivo: titulares un poco expandidos y datos con cifras tabulares. Esquinas firmes de 6 px, retícula de 4 px y filas compactas. Componentes estándar (shadcn/Base UI) recoloreados al mundo.

STORY: En un vistazo el egresado sabe en qué etapa está y qué le falta; cree que el avance es real porque cada estado muestra su prueba (documento y fecha); actúa subiendo o corrigiendo. Secretaría ve en la bandeja la banda de cada expediente y entra directo a lo que debe revisar.

FIRST VIEWPORT: En celular («Mi trámite»), la barra índigo con el nombre y la campana; el bloque índigo con el código EXP, la etapa actual en grande y la banda de pallay de 6 segmentos a todo el ancho con su leyenda. Debajo, sobre urdimbre, el aviso de observación en cochinilla tenue, el botón principal «Subir corrección», dos cifras (requisitos y documentos) y la lista de requisitos con fechas alineadas a la derecha. En escritorio, la barra lateral índigo fija a la izquierda y el mismo bloque de cabecera a lo ancho del área de trabajo.

SIGNATURE: La banda de pallay. Cada etapa completada es un segmento tejido (rombos y zigzag en cochinilla, q'olle y chilca); la etapa en curso aparece tejida a medias; las pendientes son solo hilos de urdimbre; una observación abierta anuda la etapa en curso con un punto de cochinilla. Va grande en la cabecera del expediente y en miniatura en cada fila de la bandeja. Transición: el segmento en curso se teje en 200 ms al cargar; sin animación con prefers-reduced-motion.

RAISES: Espécimen tipográfico → un solo dato grande por pantalla y retícula estricta. Marketing monocromo → cada estado acompañado de su prueba. Catálogo numerado → el código EXP como identificador principal. Carátula de casete → días alineados a la derecha en columna tabular. Catálogo de personajes → campos fijos en el mismo lugar para cada expediente.

FORM: Pallay, candidato 4 de 7 en la lista ordenada (Sarhua, retablo, fólder de mesa de partes, pallay, DNI/RENIEC, cartel chicha, piedra de Huamanga). seed:9e94c4a4b582a57f

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
