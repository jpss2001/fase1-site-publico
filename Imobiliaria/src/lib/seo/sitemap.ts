/**
 * Montagem do sitemap: páginas fixas + imóveis e lançamentos publicados, com URL
 * absoluta a partir de NEXT_PUBLIC_SITE_URL. Pagina a consulta para passar do limite de
 * 1000 linhas do PostgREST.
 */
import type { MetadataRoute } from "next";
import { createServerClient } from "@/lib/supabase/server";
import { getAgency } from "@/lib/data/agency";

const STATIC_PATHS = ["", "/imoveis", "/lancamentos", "/sobre", "/contato", "/privacidade", "/termos"];
const PAGE = 1000; // limite padrão de linhas do PostgREST

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

async function publishedSlugs(table: "properties" | "developments", agencyId: string) {
  const supabase = createServerClient();
  const out: { slug: string; updated: string }[] = [];
  for (let from = 0; ; from += PAGE) {
    const query =
      table === "properties"
        ? supabase.from("properties").select("slug, updated_at")
        : supabase.from("developments").select("slug, updated_at:created_at");
    const { data, error } = await query
      .eq("agency_id", agencyId)
      .eq("published", true)
      .order("slug")
      .range(from, from + PAGE - 1);
    if (error) throw error;
    out.push(...data.map((r) => ({ slug: r.slug, updated: r.updated_at })));
    if (data.length < PAGE) return out;
  }
}

/** Entradas do sitemap: páginas fixas + imóveis e lançamentos publicados, com URL absoluta. */
export async function buildSitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const agency = await getAgency();
  const [properties, developments] = await Promise.all([
    publishedSlugs("properties", agency.id),
    publishedSlugs("developments", agency.id),
  ]);

  return [
    ...STATIC_PATHS.map((path) => ({ url: `${base}${path}` })),
    ...properties.map((p) => ({
      url: `${base}/imoveis/${encodeURIComponent(p.slug)}`,
      lastModified: p.updated,
    })),
    ...developments.map((d) => ({
      url: `${base}/lancamentos/${encodeURIComponent(d.slug)}`,
      lastModified: d.updated,
    })),
  ];
}
