import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "olymplab",
    short_name: "olymplab",
    description: "Задачи олимпиадного программирования с Codeforces, AtCoder и CSES в одном каталоге.",
    start_url: "/",
    display: "standalone",
    background_color: "#121212",
    theme_color: "#121212",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
