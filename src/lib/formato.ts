const fmtFecha = new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Lima" });
const fmtFechaHora = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Lima",
});

export const fecha = (iso: string | null | undefined) => (iso ? fmtFecha.format(new Date(iso)) : "—");
export const fechaHora = (iso: string | null | undefined) => (iso ? fmtFechaHora.format(new Date(iso)) : "—");

export function diasEntre(desde: string, hasta?: string | null) {
  const ms = (hasta ? new Date(hasta) : new Date()).getTime() - new Date(desde).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

export const num = (v: number | null | undefined, dec = 0) =>
  v === null || v === undefined ? "—" : Number(v).toLocaleString("es-PE", { maximumFractionDigits: dec, minimumFractionDigits: dec });
