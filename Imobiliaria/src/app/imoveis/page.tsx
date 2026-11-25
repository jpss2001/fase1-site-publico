/**
 * Busca de imóveis (/imoveis). Os filtros vivem SÓ na URL (link compartilhável):
 * searchParams → parseFilters (valida tudo) → searchPropertiesCached → cards + paginação.
 * O conteúdo depende da URL, então fica dentro de <Suspense> (exigência do Cache Components).
 * Requisitos: RF-03 a RF-07. Caso de uso: UC-03.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { listCitiesCached, searchPropertiesCached } from "@/lib/data/cached";
import { filtersToQuery, parseFilters, type PropertyFilters } from "@/lib/search/filters";
import { PROPERTY_TYPE_PLURAL } from "@/lib/types";
import { PropertyCard } from "@/components/PropertyCard";
import { SearchFilters } from "@/components/SearchFilters";
import { SortSelect } from "@/components/SortSelect";
import { Pagination } from "@/components/Pagination";

function searchTitle(f: PropertyFilters): string {
  const what = f.tipo ? PROPERTY_TYPE_PLURAL[f.tipo] : "Imóveis";
  const where = f.cidade ? ` em ${f.bairro ? `${f.bairro}, ` : ""}${f.cidade}` : "";
  return `${what} à venda${where}`;
}

export async function generateMetadata({ searchParams }: PageProps<"/imoveis">): Promise<Metadata> {
  const f = parseFilters(await searchParams);
  const title = searchTitle(f);
  const q = filtersToQuery({ ...f, pagina: 1, ordem: "recentes" });
  return {
    title,
    description: `${title}. Veja fotos, preços e características e fale com a nossa equipe.`,
    alternates: { canonical: q ? `/imoveis?${q}` : "/imoveis" },
  };
}

export default function ImoveisPage({ searchParams }: PageProps<"/imoveis">) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/imoveis">, "searchParams">) {
  const filters = parseFilters(await searchParams);
  const [result, cities] = await Promise.all([searchPropertiesCached(filters), listCitiesCached()]);
  const query = filtersToQuery(filters);

  return (
    <>
      <h1 className="text-3xl font-bold sm:text-4xl">{searchTitle(filters)}</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside>
          {/* key: remonta o formulário quando a URL muda (voltar/avançar, limpar). */}
          <SearchFilters key={query} filters={filters} cities={cities} />
        </aside>
        <section aria-label="Resultados">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p data-testid="result-count" className="text-sm text-ink-muted" aria-live="polite">
              {result.total.toLocaleString("pt-BR")}{" "}
              {result.total === 1 ? "imóvel encontrado" : "imóveis encontrados"}
            </p>
            <SortSelect filters={filters} />
          </div>

          {result.items.length === 0 ? (
            <div className="mt-6 rounded-card border border-dashed border-line bg-surface p-10 text-center">
              <p className="text-lg font-semibold">Nenhum imóvel encontrado</p>
              <p className="mt-1 text-sm text-ink-muted">
                {result.total > 0
                  ? "Esta página não existe para a busca atual."
                  : "Tente ampliar a faixa de preço ou remover alguns filtros."}
              </p>
              <Link
                href="/imoveis"
                className="press mt-4 inline-block rounded-control bg-brand px-4 py-2 font-semibold text-brand-contrast"
              >
                Limpar filtros
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {result.items.map((p) => (
                <PropertyCard key={p.slug} property={p} />
              ))}
            </div>
          )}

          <Pagination filters={filters} totalPaginas={result.totalPaginas} />
        </section>
      </div>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse">
      <div className="h-8 w-64 rounded bg-line" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_1fr]">
        <div className="h-96 rounded-card bg-line" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-72 rounded-card bg-line" />
          ))}
        </div>
      </div>
    </div>
  );
}
