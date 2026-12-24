import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Prudent Monitoring",
    short_name: "Prudent",
    description:
      "Independent transaction monitoring, capital exposure tracking, and commodity market intelligence.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7fafe",
    theme_color: "#0f172a",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
