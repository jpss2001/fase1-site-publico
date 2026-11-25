/**
 * Fotos dos imóveis: URL pública no bucket "property-photos", ordenação por posição
 * e escolha da capa.
 */
import { createServerClient } from "@/lib/supabase/server";

export const PHOTO_BUCKET = "property-photos";

export function photoUrl(storagePath: string): string {
  return createServerClient().storage.from(PHOTO_BUCKET).getPublicUrl(storagePath).data.publicUrl;
}

type PhotoRow = { storage_path: string; position: number; alt?: string | null };

export function sortPhotos<T extends PhotoRow>(photos: T[] | null | undefined): T[] {
  return [...(photos ?? [])].sort((a, b) => a.position - b.position);
}

export function coverUrl(photos: PhotoRow[] | null | undefined): string | null {
  const first = sortPhotos(photos)[0];
  return first ? photoUrl(first.storage_path) : null;
}
