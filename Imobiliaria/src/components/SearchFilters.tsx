/**
 * Formulário completo de filtros da página /imoveis (Client Component).
 * O estado do formulário é só um rascunho: "Aplicar filtros" monta a URL com filtersToQuery e
 * navega. A página remonta este componente quando a URL muda (prop key), então o formulário
 * sempre reflete a URL atual.
 */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { filtersToQuery, parseFilters, type PropertyFilters } from "@/lib/search/filters";
import {
  PROPERTY_STATUSES,
  PROPERTY_STATUS_LABEL,
  PROPERTY_TYPES,
  PROPERTY_TYPE_LABEL,
} from "@/lib/types";

type Props = {
  filters: PropertyFilters;
  cities: { city: string; neighborhoods: string[] }[];
};

const fieldClass =
  "w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink disabled:bg-page disabled:text-ink-muted";

const str = (v: string | number | undefined) => (v === undefined ? "" : String(v));

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

/** Formulário de filtros. Os filtros vivem só na URL: aplicar = navegar para a nova query. */
export function SearchFilters({ filters, cities }: Props) {
  const router = useRouter();
  const id = useId();
  // Rascunho do formulário, iniciado a partir da URL. Tudo como texto (valor dos <input>).
  const [v, setV] = useState({
    cidade: str(filters.cidade),
    bairro: str(filters.bairro),
    tipo: str(filters.tipo),
    status: str(filters.status),
    precoMin: str(filters.precoMin),
    precoMax: str(filters.precoMax),
    quartos: str(filters.quartos),
    banheiros: str(filters.banheiros),
    vagas: str(filters.vagas),
    areaMin: str(filters.areaMin),
    areaMax: str(filters.areaMax),
  });
  // Gera o onChange de cada campo. Trocar a cidade limpa o bairro (bairro depende da cidade).
  const set = (key: keyof typeof v) => (e: { target: { value: string } }) =>
    setV((old) => ({ ...old, [key]: e.target.value, ...(key === "cidade" ? { bairro: "" } : {}) }));

  // Garante que a cidade/bairro da URL apareçam mesmo que não estejam mais na lista.
  const cityList = cities.some((c) => c.city === v.cidade) || !v.cidade
    ? cities
    : [...cities, { city: v.cidade, neighborhoods: v.bairro ? [v.bairro] : [] }];
  const neighborhoods = cityList.find((c) => c.city === v.cidade)?.neighborhoods ?? [];

  // Aplicar: passa o rascunho pela mesma validação da página (parseFilters), volta para a
  // página 1 (pagina é omitida) e mantém a ordenação atual.
  function submit(e: FormEvent) {
    e.preventDefault();
    const q = filtersToQuery(parseFilters({ ...v, ordem: filters.ordem }));
    router.push(q ? `/imoveis?${q}` : "/imoveis");
  }

  // Opções "no mínimo" para quartos/banheiros/vagas: "–" (qualquer), 1+, 2+, 3+, 4+.
  const minOptions = (label: string) => (
    <>
      <option value="">{label}</option>
      {[1, 2, 3, 4].map((n) => (
        <option key={n} value={n}>
          {n}+
        </option>
      ))}
    </>
  );

  return (
    <form onSubmit={submit} aria-label="Filtros" className="grid gap-4 rounded-card border border-line bg-surface p-4">
      <Field id={`${id}-cidade`} label="Cidade">
        <select id={`${id}-cidade`} className={fieldClass} value={v.cidade} onChange={set("cidade")}>
          <option value="">Todas</option>
          {cityList.map((c) => (
            <option key={c.city} value={c.city}>
              {c.city}
            </option>
          ))}
        </select>
      </Field>
      <Field id={`${id}-bairro`} label="Bairro">
        <select
          id={`${id}-bairro`}
          className={fieldClass}
          value={v.bairro}
          onChange={set("bairro")}
          disabled={!v.cidade}
        >
          <option value="">{v.cidade ? "Todos" : "Escolha a cidade"}</option>
          {neighborhoods.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </Field>
      <Field id={`${id}-tipo`} label="Tipo">
        <select id={`${id}-tipo`} className={fieldClass} value={v.tipo} onChange={set("tipo")}>
          <option value="">Todos</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {PROPERTY_TYPE_LABEL[t]}
            </option>
          ))}
        </select>
      </Field>
      <Field id={`${id}-status`} label="Situação">
        <select id={`${id}-status`} className={fieldClass} value={v.status} onChange={set("status")}>
          <option value="">Todas</option>
          {PROPERTY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {PROPERTY_STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field id={`${id}-precoMin`} label="Preço mínimo">
          <input
            id={`${id}-precoMin`}
            type="number"
            min={0}
            step={1000}
            inputMode="numeric"
            placeholder="R$"
            className={fieldClass}
            value={v.precoMin}
            onChange={set("precoMin")}
          />
        </Field>
        <Field id={`${id}-precoMax`} label="Preço máximo">
          <input
            id={`${id}-precoMax`}
            type="number"
            min={0}
            step={1000}
            inputMode="numeric"
            placeholder="R$"
            className={fieldClass}
            value={v.precoMax}
            onChange={set("precoMax")}
          />
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field id={`${id}-quartos`} label="Quartos">
          <select id={`${id}-quartos`} className={fieldClass} value={v.quartos} onChange={set("quartos")}>
            {minOptions("–")}
          </select>
        </Field>
        <Field id={`${id}-banheiros`} label="Banheiros">
          <select id={`${id}-banheiros`} className={fieldClass} value={v.banheiros} onChange={set("banheiros")}>
            {minOptions("–")}
          </select>
        </Field>
        <Field id={`${id}-vagas`} label="Vagas">
          <select id={`${id}-vagas`} className={fieldClass} value={v.vagas} onChange={set("vagas")}>
            {minOptions("–")}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field id={`${id}-areaMin`} label="Área mín. (m²)">
          <input
            id={`${id}-areaMin`}
            type="number"
            min={0}
            inputMode="numeric"
            className={fieldClass}
            value={v.areaMin}
            onChange={set("areaMin")}
          />
        </Field>
        <Field id={`${id}-areaMax`} label="Área máx. (m²)">
          <input
            id={`${id}-areaMax`}
            type="number"
            min={0}
            inputMode="numeric"
            className={fieldClass}
            value={v.areaMax}
            onChange={set("areaMax")}
          />
        </Field>
      </div>
      <button
        type="submit"
        className="rounded-control bg-brand px-4 py-2.5 font-semibold text-brand-contrast hover:opacity-90"
      >
        Aplicar filtros
      </button>
      <Link href="/imoveis" className="text-center text-sm text-brand-text hover:underline">
        Limpar filtros
      </Link>
    </form>
  );
}
