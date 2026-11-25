/**
 * Utilitários compartilhados dos testes E2E (Playwright).
 * - `admin`: cliente Supabase com a chave de serviço, para preparar/ler dados direto no banco.
 * - `revalidate`: chama POST /api/revalidate para o site enxergar mudanças feitas no banco.
 * - `patchAgency`: altera a agência durante um teste e devolve uma função que desfaz a mudança.
 */
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/lib/database.types";

type AgencyUpdate = Database["public"]["Tables"]["agencies"]["Update"];

export const admin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } },
);

export const AGENCY_SLUG = process.env.AGENCY_SLUG ?? "demo";

/** Invalida o cache do site (rota protegida por REVALIDATE_SECRET). */
export async function revalidate(baseURL: string, tags: string[] = ["agency", "catalog"]) {
  const res = await fetch(`${baseURL}/api/revalidate`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-revalidate-secret": process.env.REVALIDATE_SECRET ?? "",
    },
    body: JSON.stringify({ tags }),
  });
  if (!res.ok) throw new Error(`revalidate falhou: ${res.status}`);
}

/** Altera campos da agência durante o teste; devolve uma função que restaura os valores. */
export async function patchAgency(baseURL: string, patch: AgencyUpdate) {
  const { data: before, error } = await admin
    .from("agencies")
    .select("*")
    .eq("slug", AGENCY_SLUG)
    .single();
  if (error) throw error;
  const upd = await admin.from("agencies").update(patch).eq("id", before.id);
  if (upd.error) throw upd.error;
  await revalidate(baseURL, ["agency"]);

  return async () => {
    const restore = Object.fromEntries(
      Object.keys(patch).map((k) => [k, before[k as keyof typeof before]]),
    ) as AgencyUpdate;
    await admin.from("agencies").update(restore).eq("id", before.id);
    await revalidate(baseURL, ["agency"]);
    // Regenera já a home: a invalidação vive na memória deste servidor, e o cache em disco
    // (.next) seria reaproveitado por outro `next start` com os dados do teste.
    await fetch(`${baseURL}/`);
  };
}
