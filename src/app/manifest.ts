import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vhiks Luxe",
    short_name: "Vhiks",
    description:
      "Leave a lasting impression. Luxury perfumes, discovery sets and gift sets — original, sealed and delivered across Nigeria.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F7F2EA",
    theme_color: "#0F0D0C",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Shop",
        short_name: "Shop",
        url: "/shop",
        description: "Browse the full Vhiks catalogue",
      },
      {
        name: "My Scent List",
        short_name: "Scent List",
        url: "/scent-list",
        description: "Your saved fragrances",
      },
      {
        name: "Track Order",
        short_name: "Track",
        url: "/track",
        description: "Follow your delivery",
      },
    ],
  };
}
