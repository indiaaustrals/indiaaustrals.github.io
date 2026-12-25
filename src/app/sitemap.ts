import type { MetadataRoute } from "next";
import { nav } from "@/content/site";

export const dynamic = "force-static";

const base = "https://indiaaustrals.github.io";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...nav.map((n) => `${n.href}/`), "/visa/", "/contact/"].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
