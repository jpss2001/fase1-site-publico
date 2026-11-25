/**
 * Camada de dados dos empreendimentos (lançamentos). Funções puras (sem cache do
 * Next) para serem testáveis; as páginas usam as versões de src/lib/data/cached.ts.
 */
import { createServerClient } from "@/lib/supabase/server";
import { getAgency } from "@/lib/data/agency";
import { coverPhoto } from "@/lib/data/photos";
import { CARD_SELECT, toCard, type CardRow, type PropertyCard } from "@/lib/data/properties";
import type { Database } from "@/lib/database.types";

type DevelopmentRow = Database["public"]["Tables"]["developments"]["Row"];

type SummaryFields = "slug" | "name" | "kind" | "description" | "city" | "neighborhood" | "expected_delivery";

export type DevelopmentSummary = Pick<DevelopmentRow, SummaryFields> & {
  coverUrl: string | null;
  coverCredit: string | null;
  unitCount: number;
};

export type DevelopmentDetail = DevelopmentSummary &
  Pick<DevelopmentRow, "address"> & { units: PropertyCard[] };

const SUMMARY_SELECT =
  "id, slug, name, kind, description, city, neighborhood, expected_delivery, address, properties(property_photos(storage_path, position, credit))";

type SummaryRow = Pick<DevelopmentRow, SummaryFields | "id" | "address"> & {
  properties: { property_photos: { storage_path: string; position: number; credit: string | null }[] }[];
};

function toSummary(row: SummaryRow): DevelopmentSummary {
  const firstWithPhoto = row.properties.find((u) => u.property_photos.length > 0);
  return {
    slug: row.slug,
    name: row.name,
    kind: row.kind,
    description: row.description,
    city: row.city,
    neighborhood: row.neighborhood,
    expected_delivery: row.expected_delivery,
    ...coverPhoto(firstWithPhoto?.property_photos),
    unitCount: row.properties.length,
  };
}

/** Empreendimentos publicados (unidades contadas são só as publicadas, pela RLS). */
export async function listDevelopments(): Promise<DevelopmentSummary[]> {
  const agency = await getAgency();
  const { data, error } = await createServerClient()
    .from("developments")
    .select(SUMMARY_SELECT)
    .eq("agency_id", agency.id)
    .eq("published", true)
    .order("expected_delivery", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return (data as unknown as SummaryRow[]).map(toSummary);
}

/** Empreendimento publicado com suas unidades publicadas; `null` se não existe/não publicado. */
export async function getDevelopmentBySlug(slug: string): Promise<DevelopmentDetail | null> {
  const agency = await getAgency();
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("developments")
    .select(SUMMARY_SELECT)
    .eq("agency_id", agency.id)
    .eq("published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as unknown as SummaryRow;

  const units = await supabase
    .from("properties")
    .select(CARD_SELECT)
    .eq("development_id", row.id)
    .eq("published", true)
    .order("price", { ascending: true });
  if (units.error) throw units.error;

  return {
    ...toSummary(row),
    address: row.address,
    units: (units.data as unknown as CardRow[]).map(toCard),
  };
}
