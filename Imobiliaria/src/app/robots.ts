import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo/sitemap";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/nao-encontrado/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
