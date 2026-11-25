import {
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
  type PropertyStatus,
  type PropertyType,
} from "@/lib/types";

export const SORT_OPTIONS = ["recentes", "preco_asc", "preco_desc", "area_desc"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];
export const PAGE_SIZE = 12;

export type PropertyFilters = {
  cidade?: string;
  bairro?: string;
  tipo?: PropertyType;
  status?: PropertyStatus;
  precoMin?: number;
  precoMax?: number;
  quartos?: number;
  banheiros?: number;
  vagas?: number;
  areaMin?: number;
  areaMax?: number;
  ordem: SortOption;
  pagina: number;
};

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function text(v: string | string[] | undefined): string | undefined {
  const s = first(v)?.trim();
  return s ? s : undefined;
}

function nonNegative(v: string | string[] | undefined): number | undefined {
  const s = first(v)?.trim();
  if (!s) return undefined;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

function oneOf<T extends string>(v: string | string[] | undefined, allowed: readonly T[]): T | undefined {
  const s = first(v);
  return allowed.includes(s as T) ? (s as T) : undefined;
}

function ordered(min?: number, max?: number): [number | undefined, number | undefined] {
  return min !== undefined && max !== undefined && min > max ? [max, min] : [min, max];
}

/** Lê os filtros da URL. Valores inválidos são ignorados; nunca lança erro. */
export function parseFilters(params: Params): PropertyFilters {
  const [precoMin, precoMax] = ordered(nonNegative(params.precoMin), nonNegative(params.precoMax));
  const [areaMin, areaMax] = ordered(nonNegative(params.areaMin), nonNegative(params.areaMax));
  const intOrUndef = (v: number | undefined) => (v === undefined ? undefined : Math.floor(v));
  const pagina = Math.floor(nonNegative(params.pagina) ?? 1);

  return {
    cidade: text(params.cidade),
    bairro: text(params.bairro),
    tipo: oneOf(params.tipo, PROPERTY_TYPES),
    status: oneOf(params.status, PROPERTY_STATUSES),
    precoMin,
    precoMax,
    quartos: intOrUndef(nonNegative(params.quartos)),
    banheiros: intOrUndef(nonNegative(params.banheiros)),
    vagas: intOrUndef(nonNegative(params.vagas)),
    areaMin,
    areaMax,
    ordem: oneOf(params.ordem, SORT_OPTIONS) ?? "recentes",
    pagina: pagina >= 1 ? pagina : 1,
  };
}

const KEYS = [
  "cidade", "bairro", "tipo", "status", "precoMin", "precoMax",
  "quartos", "banheiros", "vagas", "areaMin", "areaMax", "ordem", "pagina",
] as const;

/** Serializa os filtros para a query string, omitindo os padrões (ordem=recentes, pagina=1). */
export function filtersToQuery(f: PropertyFilters): string {
  const q = new URLSearchParams();
  for (const key of KEYS) {
    const v = f[key];
    if (v === undefined) continue;
    if (key === "ordem" && v === "recentes") continue;
    if (key === "pagina" && v === 1) continue;
    q.set(key, String(v));
  }
  return q.toString();
}
