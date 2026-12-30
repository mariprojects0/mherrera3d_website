import type { MetadataRoute } from "next";

// Every search engine may read everything, and finds the list of pages here
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: "https://marianaherreratovar.com/sitemap.xml" };
}
