import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: "UltraF-API",
    description: "Python web framework with a Rust core. Documentation, tutorials, examples, and a live playground.",
    start_url: "/",
    display: "standalone",
    background_color: "#070710",
    theme_color: "#070710",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
