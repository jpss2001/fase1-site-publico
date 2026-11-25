/**
 * Versões cacheadas (Next Cache Components) das leituras públicas, para uso em páginas/layouts.
 * A camada em `properties.ts`/`agency.ts`/`developments.ts` fica pura para os testes.
 * Tags permitem revalidar sob demanda quando o admin editar (fase 2).
 */
import { cacheLife, cacheTag } from "next/cache";
import { getAgency } from "@/lib/data/agency";

export const CATALOG_TAG = "catalog";
export const AGENCY_TAG = "agency";

export async function getAgencyCached() {
  "use cache";
  cacheLife("minutes");
  cacheTag(AGENCY_TAG);
  return getAgency();
}
