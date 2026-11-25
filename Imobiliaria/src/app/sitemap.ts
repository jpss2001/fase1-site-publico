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
