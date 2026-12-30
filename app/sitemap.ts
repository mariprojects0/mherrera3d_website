import type { MetadataRoute } from "next";
import { kinds, slug, works } from "@/lib/works";

// The list of pages for Google. A new project in lib/works.ts enters by itself.
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/work/", ...kinds.map((k) => `/${slug(k)}/`), "/about/", ...works.map((w) => w.href)].map((path) => ({ url: `https://marianaherreratovar.com${path}` }));
}
