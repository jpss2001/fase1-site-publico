/**
 * Checagem leve de existência de slug publicado, usada pelo src/proxy.ts.
 */
import { createServerClient } from "@/lib/supabase/server";
import { agencySlug } from "@/lib/data/agency";

/**
 * Checagem leve (uma consulta, sem fotos) se um slug público existe.
 * Usada pelo proxy para responder 404 de verdade antes do streaming da página.
 */
export async function isPublishedSlug(kind: "property" | "development", slug: string): Promise<boolean> {
  const table = kind === "property" ? "properties" : "developments";
  const { count, error } = await createServerClient()
    .from(table)
    .select("id, agencies!inner(slug)", { count: "exact", head: true })
    .eq("agencies.slug", agencySlug())
    .eq("published", true)
    .eq("slug", slug);
  if (error) throw error;
  return (count ?? 0) > 0;
}
