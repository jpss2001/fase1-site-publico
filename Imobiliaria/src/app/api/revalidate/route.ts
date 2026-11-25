/**
 * POST /api/revalidate — limpa o cache do site depois de editar dados no Supabase.
 * Protegido pelo header x-revalidate-secret (= REVALIDATE_SECRET). Sem a variável definida,
 * recusa tudo. Requisito: RNF-04.
 */
import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/data/cached";

/**
 * Invalida o cache do site depois de editar dados direto no Supabase.
 * POST com header `x-revalidate-secret: <REVALIDATE_SECRET>` e corpo opcional
 * `{ "tags": ["agency", "catalog"] }` (padrão: todas).
 */
function authorized(header: string | null): boolean {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!authorized(request.headers.get("x-revalidate-secret"))) {
    return Response.json({ error: "não autorizado" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as { tags?: unknown };
  const requested = Array.isArray(body.tags) ? body.tags : CACHE_TAGS;
  const tags = CACHE_TAGS.filter((t) => requested.includes(t));
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: tags });
}
