/**
 * Paginação da busca: Anterior · 1 … 4 5 [6] 7 8 … 20 · Próxima.
 * Cada link é a URL atual com outra página (filtros preservados). Some quando há 1 página ou
 * quando a página pedida não existe (aí aparece o estado vazio).
 */
import Link from "next/link";
import { filtersToQuery, type PropertyFilters } from "@/lib/search/filters";

const href = (f: PropertyFilters, pagina: number) => {
  const q = filtersToQuery({ ...f, pagina });
  return q ? `/imoveis?${q}` : "/imoveis";
};

/** Janela de páginas ao redor da atual, com reticências: 1 … 4 5 [6] 7 8 … 20 */
function pageWindow(current: number, total: number): (number | "…")[] {
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export function Pagination({ filters, totalPaginas }: { filters: PropertyFilters; totalPaginas: number }) {
  if (totalPaginas <= 1 || filters.pagina > totalPaginas) return null;
  const current = filters.pagina;
  const linkClass = "rounded-control border border-line bg-surface px-3 py-1.5 hover:border-brand hover:text-brand-text";

  return (
    <nav aria-label="Paginação" className="mt-8 flex flex-wrap items-center justify-center gap-2 text-sm">
      {current > 1 && (
        <Link href={href(filters, current - 1)} className={linkClass} aria-label="Página anterior">
          ‹ Anterior
        </Link>
      )}
      {pageWindow(current, totalPaginas).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-ink-muted">
            …
          </span>
        ) : p === current ? (
          <span
            key={p}
            aria-current="page"
            className="rounded-control bg-brand px-3 py-1.5 font-semibold text-brand-contrast"
          >
            {p}
          </span>
        ) : (
          <Link key={p} href={href(filters, p)} className={linkClass} aria-label={`Página ${p}`}>
            {p}
          </Link>
        ),
      )}
      {current < totalPaginas && (
        <Link href={href(filters, current + 1)} className={linkClass} aria-label="Próxima página">
          Próxima ›
        </Link>
      )}
    </nav>
  );
}
