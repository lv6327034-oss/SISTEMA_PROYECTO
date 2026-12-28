import type { MetadataRoute } from "next";

/** PWA básica: instalable en el celular (dimensión Accesibilidad). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Titulación Virtual",
    short_name: "Titulación",
    description: "Proceso de titulación en línea",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#171717",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
    lang: "es",
  };
}
