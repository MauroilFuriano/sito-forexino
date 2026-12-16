import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bot oro",
    short_name: "Bot oro",
    description: "Il bot di trading sull'oro dal vivo: andamento, operazioni e calendario economico.",
    start_url: "/",
    display: "standalone",
    background_color: "#080d10",
    theme_color: "#080d10",
    lang: "it",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
