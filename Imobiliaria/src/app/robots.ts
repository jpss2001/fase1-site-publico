/**
 * robots.txt: libera o site, bloqueia rotas internas e aponta para o sitemap. Requisito: RF-16.
 */
import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo/sitemap";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/nao-encontrado/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
