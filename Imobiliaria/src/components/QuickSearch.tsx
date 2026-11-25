/**
 * Busca rápida da home (Client Component): cidade, bairro (depende da cidade), tipo
 * e preço máximo. Ao enviar, navega para /imoveis com os filtros na URL.
 */
"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { filtersToQuery, parseFilters } from "@/lib/search/filters";
import { PROPERTY_TYPES, PROPERTY_TYPE_LABEL } from "@/lib/types";

type Props = { cities: { city: string; neighborhoods: string[] }[] };

const PRICE_OPTIONS = [200_000, 300_000, 500_000, 750_000, 1_000_000, 1_500_000, 2_000_000];
const priceLabel = (n: number) =>
  n >= 1_000_000 ? `até R$ ${(n / 1_000_000).toLocaleString("pt-BR")} mi` : `até R$ ${n / 1000} mil`;

const fieldClass =
  "min-h-11 w-full rounded-control border border-line bg-surface px-3 py-2.5 text-ink disabled:bg-page disabled:text-ink-muted";

export function QuickSearch({ cities }: Props) {
  const router = useRouter();
  const id = useId();
  const [cidade, setCidade] = useState("");
  const [bairro, setBairro] = useState("");
  const [tipo, setTipo] = useState("");
  const [precoMax, setPrecoMax] = useState("");

  const neighborhoods = cities.find((c) => c.city === cidade)?.neighborhoods ?? [];

  function submit(e: FormEvent) {
    e.preventDefault();
    const q = filtersToQuery(parseFilters({ cidade, bairro, tipo, precoMax }));
    router.push(q ? `/imoveis?${q}` : "/imoveis");
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className="grid gap-3 rounded-card bg-surface p-4 shadow-2xl shadow-black/30 sm:p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end"
    >
      <div className="grid gap-1 text-sm font-medium">
        <label htmlFor={`${id}-cidade`}>Cidade</label>
        <select
          id={`${id}-cidade`}
          className={fieldClass}
          value={cidade}
          onChange={(e) => {
            setCidade(e.target.value);
            setBairro("");
          }}
        >
          <option value="">Todas</option>
          {cities.map((c) => (
            <option key={c.city} value={c.city}>
              {c.city}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1 text-sm font-medium">
        <label htmlFor={`${id}-bairro`}>Bairro</label>
        <select
          id={`${id}-bairro`}
          className={fieldClass}
          value={bairro}
          disabled={!cidade}
          onChange={(e) => setBairro(e.target.value)}
        >
          <option value="">{cidade ? "Todos" : "Escolha a cidade"}</option>
          {neighborhoods.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1 text-sm font-medium">
        <label htmlFor={`${id}-tipo`}>Tipo</label>
        <select id={`${id}-tipo`} className={fieldClass} value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">Todos</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {PROPERTY_TYPE_LABEL[t]}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-1 text-sm font-medium">
        <label htmlFor={`${id}-preco`}>Preço</label>
        <select id={`${id}-preco`} className={fieldClass} value={precoMax} onChange={(e) => setPrecoMax(e.target.value)}>
          <option value="">Qualquer valor</option>
          {PRICE_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {priceLabel(p)}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="press min-h-11 rounded-control bg-brand px-7 py-2.5 font-semibold text-brand-contrast"
      >
        Buscar
      </button>
    </form>
  );
}
