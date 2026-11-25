/**
 * Filtros da busca: leitura e validação dos parâmetros da URL (parseFilters) e o
 * caminho inverso, filtros → query string (filtersToQuery).
 * Regra de ouro: qualquer valor inválido é ignorado — a busca nunca dá erro por causa da URL.
 * Nomes dos parâmetros são fixos (contrato público, aparecem em links compartilhados).
 */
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

/**
 * Tetos dos filtros numéricos. Valores acima disso são ignorados porque estourariam
 * os tipos do Postgres (int, numeric(14,2), numeric(10,2), offset bigint) e o PostgREST
 * responderia erro 400 — o que viraria uma página de erro para o visitante.
 */
export const LIMITS = {
  preco: 999_999_999_999, // numeric(14,2)
  area: 99_999_999, // numeric(10,2)
  contagem: 99, // quartos, banheiros, vagas
  pagina: 10_000,
} as const;

/** Número ≥ 0 e ≤ max; qualquer outra coisa (texto, negativo, NaN, acima do teto) → undefined. */
function bounded(v: string | string[] | undefined, max: number): number | undefined {
  const s = first(v)?.trim();
  if (!s) return undefined;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n <= max ? n : undefined;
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
  const [precoMin, precoMax] = ordered(
    bounded(params.precoMin, LIMITS.preco),
    bounded(params.precoMax, LIMITS.preco),
  );
  const [areaMin, areaMax] = ordered(
    bounded(params.areaMin, LIMITS.area),
    bounded(params.areaMax, LIMITS.area),
  );
  // Contagens são inteiras: "2.7" quartos vira 2.
  const count = (v: string | string[] | undefined) => {
    const n = bounded(v, LIMITS.contagem);
    return n === undefined ? undefined : Math.floor(n);
  };
  const pagina = Math.floor(bounded(params.pagina, LIMITS.pagina) ?? 1);

  return {
    cidade: text(params.cidade),
    bairro: text(params.bairro),
    tipo: oneOf(params.tipo, PROPERTY_TYPES),
    status: oneOf(params.status, PROPERTY_STATUSES),
    precoMin,
    precoMax,
    quartos: count(params.quartos),
    banheiros: count(params.banheiros),
    vagas: count(params.vagas),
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
