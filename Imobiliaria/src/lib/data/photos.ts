/**
 * Fotos dos imóveis: URL pública no bucket "property-photos", ordenação por posição,
 * escolha da capa e créditos (autor/licença) das fotos de terceiros.
 */
import { createServerClient } from "@/lib/supabase/server";
import { getAgency } from "@/lib/data/agency";

export const PHOTO_BUCKET = "property-photos";

export function photoUrl(storagePath: string): string {
  return createServerClient().storage.from(PHOTO_BUCKET).getPublicUrl(storagePath).data.publicUrl;
}

type PhotoRow = { storage_path: string; position: number; alt?: string | null; credit?: string | null };

export function sortPhotos<T extends PhotoRow>(photos: T[] | null | undefined): T[] {
  return [...(photos ?? [])].sort((a, b) => a.position - b.position);
}

export function coverUrl(photos: PhotoRow[] | null | undefined): string | null {
  return coverPhoto(photos).coverUrl;
}

/** URL e crédito da primeira foto (a capa). Sem fotos: os dois null. */
export function coverPhoto(photos: PhotoRow[] | null | undefined): {
  coverUrl: string | null;
  coverCredit: string | null;
} {
  const first = sortPhotos(photos)[0];
  return first
    ? { coverUrl: photoUrl(first.storage_path), coverCredit: first.credit ?? null }
    : { coverUrl: null, coverCredit: null };
}

export type PhotoCredit = { credit: string; url: string | null };

/**
 * Créditos distintos das fotos publicadas da agência e da foto do topo (página /creditos).
 * Vazio quando todas as fotos são próprias — aí o link no rodapé nem aparece.
 */
export async function listPhotoCredits(): Promise<PhotoCredit[]> {
  const agency = await getAgency();
  const seen = new Map<string, PhotoCredit>();
  // A foto do topo da home (configurada na agência) também entra na lista.
  if (agency.hero_image_url && agency.hero_image_credit) {
    const key = `${agency.hero_image_credit}|${agency.hero_image_credit_url}`;
    seen.set(key, { credit: agency.hero_image_credit, url: agency.hero_image_credit_url });
  }
  // O PostgREST devolve no máximo 1000 linhas por vez: lê em páginas.
  const PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await createServerClient()
      .from("property_photos")
      .select("credit, credit_url")
      .eq("agency_id", agency.id)
      .not("credit", "is", null)
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw error;
    for (const row of data ?? []) {
      const key = `${row.credit}|${row.credit_url}`;
      if (!seen.has(key)) seen.set(key, { credit: row.credit!, url: row.credit_url });
    }
    if (!data || data.length < PAGE) break;
  }
  return [...seen.values()].sort((a, b) => a.credit.localeCompare(b.credit, "pt-BR"));
}
