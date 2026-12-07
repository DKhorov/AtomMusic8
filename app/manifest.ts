import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AtomGlide Music",
    short_name: "Atom Music",
    description:
      "Пользовательская медиатека, поток треков, плейлисты и синхронизированные субтитры.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#121212",
    theme_color: "#121212",
    lang: "ru",
    icons: [
      {
        src: "/7.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/7.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
