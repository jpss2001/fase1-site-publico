/**
 * Seletor "Ordenar por" da busca. Trocar a ordem volta para a página 1.
 */
"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";
import { filtersToQuery, type PropertyFilters, type SortOption } from "@/lib/search/filters";

const LABELS: Record<SortOption, string> = {
  recentes: "Mais recentes",
  preco_asc: "Menor preço",
  preco_desc: "Maior preço",
  area_desc: "Maior área",
};

export function SortSelect({ filters }: { filters: PropertyFilters }) {
  const router = useRouter();
  const id = useId();
  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor={id} className="text-ink-muted">
        Ordenar por
      </label>
      <select
        id={id}
        value={filters.ordem}
        className="rounded-control border border-line bg-surface px-2 py-1.5"
        onChange={(e) => {
          const q = filtersToQuery({ ...filters, ordem: e.target.value as SortOption, pagina: 1 });
          router.push(q ? `/imoveis?${q}` : "/imoveis");
        }}
      >
        {(Object.keys(LABELS) as SortOption[]).map((o) => (
          <option key={o} value={o}>
            {LABELS[o]}
          </option>
        ))}
      </select>
    </div>
  );
}
