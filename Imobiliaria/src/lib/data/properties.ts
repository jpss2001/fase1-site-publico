/**
 * Camada de dados do catálogo de imóveis: busca paginada com filtros, detalhe por
 * slug, destaques e cidades/bairros. Sempre filtra pela agência desta instalação e só por
 * imóveis publicados (a RLS do banco garante o mesmo, como segunda barreira).
 * Funções puras (sem cache do Next); as páginas usam as versões de src/lib/data/cached.ts.
 */
import { createServerClient } from "@/lib/supabase/server";
import { getAgency } from "@/lib/data/agency";
import { coverPhoto, photoUrl, sortPhotos } from "@/lib/data/photos";
import { PAGE_SIZE, type PropertyFilters } from "@/lib/search/filters";
import type { Database } from "@/lib/database.types";
import type { PropertyStatus, PropertyType } from "@/lib/types";

type PropertyRow = Database["public"]["Tables"]["properties"]["Row"];

/** Dados mínimos para desenhar um card de imóvel (listas: home, busca, empreendimento). */
export type PropertyCard = {
  slug: string;
  title: string;
  type: PropertyType;
  status: PropertyStatus;
  price: number;
  city: string;
  neighborhood: string;
  bedrooms: number;
  bathrooms: number;
  parking_spots: number;
  area_m2: number | null;
  coverUrl: string | null;
  /** Crédito da foto de capa (fotos de terceiros); null para fotos próprias ou sem foto. */
  coverCredit: string | null;
};

/**
 * Imóvel completo para a página de detalhe. `price`/`area_m2` são convertidos para number
 * (o Postgres devolve numeric como string) e as fotos já vêm com URL pública e em ordem.
 */
export type PropertyDetail = Omit<PropertyRow, "price" | "area_m2"> & {
  price: number;
  area_m2: number | null;
  photos: { url: string; alt: string; credit: string | null; creditUrl: string | null }[];
  development: { slug: string; name: string } | null;
};

export type SearchResult = {
  items: PropertyCard[];
  total: number;
  pagina: number;
  totalPaginas: number;
};

/**
 * Colunas lidas para os cards. `property_photos(...)` é um "embed" do PostgREST: traz as
 * fotos de cada imóvel na mesma consulta (a RLS já esconde fotos de imóvel não publicado).
 */
export const CARD_SELECT =
  "slug, title, type, status, price, city, neighborhood, bedrooms, bathrooms, parking_spots, area_m2, property_photos(storage_path, position, credit)";

export type CardRow = Pick<
  PropertyRow,
  | "slug" | "title" | "type" | "status" | "price" | "city" | "neighborhood"
  | "bedrooms" | "bathrooms" | "parking_spots" | "area_m2"
> & { property_photos: { storage_path: string; position: number; credit: string | null }[] };

/** Converte a linha do banco no formato do card (números e URL da capa). */
export function toCard(row: CardRow): PropertyCard {
  return {
    slug: row.slug,
    title: row.title,
    type: row.type,
    status: row.status,
    price: Number(row.price),
    city: row.city,
    neighborhood: row.neighborhood,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    parking_spots: row.parking_spots,
    area_m2: row.area_m2 === null ? null : Number(row.area_m2),
    ...coverPhoto(row.property_photos),
  };
}

/** Como cada opção de "Ordenar por" vira ORDER BY no banco. */
const ORDER: Record<
  PropertyFilters["ordem"],
  { column: "created_at" | "price" | "area_m2"; ascending: boolean }
> = {
  recentes: { column: "created_at", ascending: false },
  preco_asc: { column: "price", ascending: true },
  preco_desc: { column: "price", ascending: false },
  area_desc: { column: "area_m2", ascending: false },
};

// Interface mínima do query builder usada para aplicar os mesmos filtros na busca e na contagem.
interface Filterable<Q> {
  eq(column: string, value: unknown): Q;
  gte(column: string, value: unknown): Q;
  lte(column: string, value: unknown): Q;
}

/**
 * Aplica os filtros (já validados por parseFilters) à consulta. Usada duas vezes — na
 * busca e na contagem — para que as duas nunca divirjam.
 * Quartos/banheiros/vagas são "no mínimo" (gte): "3 quartos" mostra 3, 4, 5…
 */
function applyFilters<Q extends Filterable<Q>>(q: Q, agencyId: string, f: PropertyFilters): Q {
  // Sempre: só a agência desta instalação e só publicados (a RLS repete esta regra no banco).
  q = q.eq("agency_id", agencyId).eq("published", true);
  if (f.cidade) q = q.eq("city", f.cidade);
  if (f.bairro) q = q.eq("neighborhood", f.bairro);
  if (f.tipo) q = q.eq("type", f.tipo);
  if (f.status) q = q.eq("status", f.status);
  if (f.precoMin !== undefined) q = q.gte("price", f.precoMin);
  if (f.precoMax !== undefined) q = q.lte("price", f.precoMax);
  if (f.quartos !== undefined) q = q.gte("bedrooms", f.quartos);
  if (f.banheiros !== undefined) q = q.gte("bathrooms", f.banheiros);
  if (f.vagas !== undefined) q = q.gte("parking_spots", f.vagas);
  if (f.areaMin !== undefined) q = q.gte("area_m2", f.areaMin);
  if (f.areaMax !== undefined) q = q.lte("area_m2", f.areaMax);
  return q;
}

/**
 * Busca paginada de imóveis publicados da agência desta instalação.
 * Uma única consulta traz a página (12 itens) e o total (`count: "exact"`).
 */
export async function searchProperties(f: PropertyFilters): Promise<SearchResult> {
  const agency = await getAgency();
  const supabase = createServerClient();
  const order = ORDER[f.ordem];
  // Página 1 → linhas 0..11, página 2 → 12..23, etc.
  const from = (f.pagina - 1) * PAGE_SIZE;

  const { data, count, error } = await applyFilters(
    supabase.from("properties").select(CARD_SELECT, { count: "exact" }),
    agency.id,
    f,
  )
    // Imóveis sem área ficam no fim quando a ordem é por área.
    .order(order.column, { ascending: order.ascending, nullsFirst: false })
    // Desempate pelo id: com preços iguais, a ordem fica estável entre páginas
    // (sem isso um imóvel poderia aparecer em duas páginas ou em nenhuma).
    .order("id", { ascending: true })
    .range(from, from + PAGE_SIZE - 1);

  let total = count ?? 0;
  let items: PropertyCard[] = [];
  if (error) {
    // PGRST103: página além da última. Para o visitante não é erro: lista vazia + total.
    if (error.code !== "PGRST103") throw error;
    const c = await applyFilters(
      supabase.from("properties").select("id", { count: "exact", head: true }),
      agency.id,
      f,
    );
    if (c.error) throw c.error;
    total = c.count ?? 0;
  } else {
    items = (data as unknown as CardRow[]).map(toCard);
  }

  return { items, total, pagina: f.pagina, totalPaginas: Math.ceil(total / PAGE_SIZE) };
}

/** Detalhe de um imóvel publicado; `null` se não existe ou não está publicado. */
export async function getPropertyBySlug(slug: string): Promise<PropertyDetail | null> {
  const agency = await getAgency();
  const { data, error } = await createServerClient()
    .from("properties")
    .select("*, property_photos(storage_path, position, alt, credit, credit_url), developments(slug, name)")
    .eq("agency_id", agency.id)
    .eq("published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const { property_photos, developments, ...row } = data;
  return {
    ...row,
    price: Number(row.price),
    area_m2: row.area_m2 === null ? null : Number(row.area_m2),
    photos: sortPhotos(property_photos).map((p, i) => ({
      url: photoUrl(p.storage_path),
      alt: p.alt ?? `${row.title} – foto ${i + 1}`,
      credit: p.credit,
      creditUrl: p.credit_url,
    })),
    development: developments ? { slug: developments.slug, name: developments.name } : null,
  };
}

export async function listFeatured(limit = 8): Promise<PropertyCard[]> {
  const agency = await getAgency();
  const { data, error } = await createServerClient()
    .from("properties")
    .select(CARD_SELECT)
    .eq("agency_id", agency.id)
    .eq("published", true)
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data as unknown as CardRow[]).map(toCard);
}

/** Cidades com imóveis publicados e seus bairros, em ordem alfabética. */
export async function listCities(): Promise<{ city: string; neighborhoods: string[] }[]> {
  const agency = await getAgency();
  const { data, error } = await createServerClient()
    .from("property_locations")
    .select("city, neighborhood")
    .eq("agency_id", agency.id);
  if (error) throw error;

  const byCity = new Map<string, Set<string>>();
  for (const { city, neighborhood } of data ?? []) {
    if (!city || !neighborhood) continue;
    if (!byCity.has(city)) byCity.set(city, new Set());
    byCity.get(city)!.add(neighborhood);
  }
  const collator = new Intl.Collator("pt-BR");
  return [...byCity.entries()]
    .sort(([a], [b]) => collator.compare(a, b))
    .map(([city, set]) => ({ city, neighborhoods: [...set].sort(collator.compare) }));
}
