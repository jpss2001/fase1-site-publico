/**
 * Versões cacheadas (Next Cache Components) das leituras públicas, para uso em páginas/layouts.
 * A camada em `properties.ts`/`agency.ts`/`developments.ts` fica pura para os testes.
 * As tags permitem invalidar sob demanda (POST /api/revalidate; painel admin na fase 2).
 */
import { cacheLife, cacheTag } from "next/cache";
import { getAgency } from "@/lib/data/agency";
import { getPropertyBySlug, listCities, listFeatured, searchProperties } from "@/lib/data/properties";
import type { PropertyFilters } from "@/lib/search/filters";
import { getDevelopmentBySlug, listDevelopments } from "@/lib/data/developments";
import { listPhotoCredits } from "@/lib/data/photos";

export const CATALOG_TAG = "catalog";
export const AGENCY_TAG = "agency";
export const CACHE_TAGS = [AGENCY_TAG, CATALOG_TAG] as const;

export async function getAgencyCached() {
  "use cache";
  cacheLife("minutes");
  cacheTag(AGENCY_TAG);
  return getAgency();
}

export async function listFeaturedCached(limit = 8) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);
  return listFeatured(limit);
}

export async function getPropertyBySlugCached(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);
  return getPropertyBySlug(slug);
}

/** Busca cacheada; os filtros (já validados) fazem parte da chave do cache. */
export async function searchPropertiesCached(filters: PropertyFilters) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);
  return searchProperties(filters);
}

export async function listCitiesCached() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);
  return listCities();
}

export async function listDevelopmentsCached() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);
  return listDevelopments();
}

export async function getDevelopmentBySlugCached(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);
  return getDevelopmentBySlug(slug);
}

/** Créditos: dependem das fotos (catálogo) e da foto do topo (agência). */
export async function listPhotoCreditsCached() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG, AGENCY_TAG);
  return listPhotoCredits();
}
