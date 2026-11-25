/**
 * sitemap.xml: casca do Next em volta de buildSitemap() (src/lib/seo/sitemap.ts),
 * cacheada por 1 hora (ou até POST /api/revalidate). Requisito: RF-16.
 */
import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { buildSitemap } from "@/lib/seo/sitemap";
import { CATALOG_TAG } from "@/lib/data/cached";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  return buildSitemap();
}
