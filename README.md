# Titulación Virtual — Next.js + Supabase

Plataforma que implementa el **recurso virtual** de la tesis *“Efecto de simulación de recursos virtuales
en el proceso de titulación en Escuelas de Educación Superior, Ayacucho 2025”*. Incluye además el
**módulo de investigación**, que calcula los 16 indicadores de la ficha de análisis documental (Anexo 3)
para el pretest y el postest.

## Cómo se relaciona con la matriz de consistencia

| Dimensión (VD) | Módulo | Indicadores (ítems de la ficha) |
|---|---|---|
| Cumplimiento de requisitos | `/estudiante/requisitos` (lista de verificación) · revisión en `/secretaria/expedientes/[id]` | 1–4 |
| Gestión documental | `/estudiante/documentos` (carga a Storage, versiones) · validar u observar | 5–8 |
| Seguimiento del trámite | `/estudiante/seguimiento` (etapas, historial, observaciones) · notificaciones en tiempo real | 9–12 |
| Culminación | Avance de etapas · `/director/titulos` (emisión de título) | 13–16 |

| Dimensión (VI) | Cómo se materializa |
|---|---|
| Accesibilidad | Responsive, PWA instalable, acceso 24/7 |
| Funcionalidad | Lista de verificación automática, carga de documentos, reportes y exportación a Excel |
| Usabilidad | Flujos guiados, validaciones claras, estados con colores |
| Interacción digital | Notificaciones en tiempo real (Supabase Realtime), respuesta a observaciones, historial |

Los indicadores se calculan en la vista SQL `v_indicadores_expediente`
(`supabase/migrations/*_indicadores.sql`). La función `tomar_medicion('postest')` guarda una “foto” de los
indicadores de todos los expedientes.

## Interfaz

- Componentes **shadcn/ui** (`src/components/ui`), ajustados a las medidas *new-york*: botones y campos de 36 px, radio de 0,625rem, tarjetas con borde y `shadow-sm`.
- Estructura de `Sidebar` *inset* + `SidebarInset` (bloque *dashboard-01*): `src/components/app-shell.tsx`, `src/components/app/app-sidebar.tsx` y `src/components/app/site-header.tsx`.
- Iconos **lucide-react**; tipografía **Inter** y **JetBrains Mono** para los códigos.
- Estados con `EstadoBadge` (`src/components/estado-badge.tsx`), métricas con `StatCard` y pestañas por URL con `LinkTabs`.
- Las metas de tiempo del panel de Dirección están en `src/lib/indicadores/metas.ts`.

## Puesta en marcha (local)

Requisitos: Node 20+, Docker (OrbStack o Docker Desktop) y Supabase CLI.

```bash
npm install
supabase start              # levanta Postgres, Auth, Storage y Realtime y aplica migraciones + seed
supabase status             # copia "API URL" y "Publishable key"
cp .env.example .env.local  # y pega los valores
npm run dev                 # http://localhost:3000
```

### Usuarios demo (contraseña `Demo2025!`)

| Rol | Correo |
|---|---|
| Director | `director@demo.pe` |
| Secretaría (Escuela A) | `secretaria.a@demo.pe` |
| Secretaría (Escuela B) | `secretaria.b@demo.pe` |
| Estudiantes | `estudiante01@demo.pe` … `estudiante25@demo.pe` |

> Los 25 expedientes del seed son **ficticios** y solo sirven para probar el sistema. Para la tesis,
> registra el pretest real en la ficha digital (`/investigacion`).

Para promover a un usuario como personal administrativo, ejecuta en el SQL editor:
`update profiles set rol = 'secretaria', escuela_id = '<uuid>' where email = '...';`

## Flujo de la investigación

1. **Pretest**: en `/investigacion` abre la ficha de cada expediente y registra los 16 ítems con la
   información de los archivos previos a la simulación. Un campo vacío se guarda como “Sin dato”, no como 0.
2. **Simulación**: estudiantes y secretaría usan la plataforma.
3. **Postest**: pulsa “Tomar postest desde el sistema”. Después puedes corregir cualquier ficha.
4. **Resultados**: `/investigacion/resultados` muestra la frecuencia por niveles (como las Tablas 2–6), la
   estadística descriptiva y la prueba de Wilcoxon como vista previa.
5. **Exportar**: el botón “Descargar Excel (Anexo 6)” genera las hojas `PRE TEST`, `POST TEST`, `PAREADO`
   (para SPSS) y `LEYENDA`.

**Puntajes y baremos.** Cada ítem se convierte a un puntaje de 0 a 100 (mayor = mejor) según
`src/lib/indicadores/puntaje.ts` (`REFERENCIAS`). Los puntajes se promedian por dimensión y se
clasifican en 3 niveles con los cortes de la tabla `baremos`, que el Director puede editar. **Ajusta ambos a
los criterios que apruebe tu asesor.** La tesis usa “Bajo/Medio/Alto” y también “Pésimo/Regular/Excelente”;
conviene unificar las etiquetas.

## Scripts

| Script | Uso |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Pruebas unitarias (Wilcoxon) |
| `npm run test:e2e` | Flujo completo contra Supabase local: registro → documentos → observación → título → indicadores |
| `npm run test:paginas` | Renderiza cada página con cada rol (requiere `npm run dev`) |
| `npm run db:reset` | Reaplica las migraciones y el seed |
| `npm run db:types` | Genera los tipos de la BD en `src/types/database.ts` |

## Despliegue

```bash
supabase link --project-ref <ref>
supabase db push            # aplica las migraciones (el seed NO se sube)
```

En Vercel, configura `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` del proyecto en la
nube. En Supabase → Auth → URL Configuration, agrega el dominio de Vercel.

## Estructura

```
supabase/migrations/   esquema, triggers/RPC, RLS, indicadores
supabase/seed.sql      datos demo
src/proxy.ts           refresco de sesión y protección de rutas (Next 16)
src/app/estudiante     trámite del egresado
src/app/secretaria     bandeja, revisión de expedientes, catálogo de requisitos
src/app/director       panel y emisión de títulos
src/app/investigacion  ficha, mediciones, resultados y exportación
src/lib/indicadores    ítems de la ficha, puntajes y niveles
src/lib/estadistica    Wilcoxon y estadística descriptiva
```
