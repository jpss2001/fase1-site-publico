/**
 * Página do empreendimento (/lancamentos/<slug>): dados do empreendimento e as
 * unidades publicadas (cada unidade é um imóvel do catálogo). Sem dados de compradores.
 * 404 real via src/proxy.ts. Requisito: RF-12. Caso de uso: UC-05.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDevelopmentBySlugCached } from "@/lib/data/cached";
import { formatMonthYear } from "@/lib/format";
import { PropertyCard, PLACEHOLDER_IMAGE } from "@/components/PropertyCard";

const KIND_LABEL = { residencial: "Residencial", comercial: "Comercial" } as const;

export async function generateMetadata({ params }: PageProps<"/lancamentos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDevelopmentBySlugCached(slug);
  if (!d) return { title: "Empreendimento não encontrado", robots: { index: false } };
  const description = (d.description ?? `${KIND_LABEL[d.kind]} em ${d.city ?? ""}`).slice(0, 160);
  return {
    title: d.name,
    description,
    alternates: { canonical: `/lancamentos/${d.slug}` },
    openGraph: { title: d.name, description, images: d.coverUrl ? [{ url: d.coverUrl }] : undefined },
  };
}

export default function DevelopmentPage({ params }: PageProps<"/lancamentos/[slug]">) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <Suspense fallback={<div aria-busy="true" className="h-96 animate-pulse rounded-card bg-line" />}>
        <DevelopmentDetails params={params} />
      </Suspense>
    </div>
  );
}

async function DevelopmentDetails({ params }: Pick<PageProps<"/lancamentos/[slug]">, "params">) {
  const { slug } = await params;
  const d = await getDevelopmentBySlugCached(slug);
  if (!d) notFound();
  const delivery = formatMonthYear(d.expected_delivery);
  const place = [d.neighborhood, d.city].filter(Boolean).join(", ");

  return (
    <>
      <nav aria-label="Trilha" className="text-sm text-ink-muted">
        <Link href="/lancamentos" className="hover:text-brand-text">
          Lançamentos
        </Link>
        {" › "}
        <span>{d.name}</span>
      </nav>

      <section className="mt-4 grid gap-6 overflow-hidden rounded-card bg-surface ring-1 ring-line lg:grid-cols-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- URLs do Storage variam por instalação */}
        <img
          src={d.coverUrl ?? PLACEHOLDER_IMAGE}
          alt={d.coverUrl ? `Imagem de ${d.name}` : "Empreendimento sem foto"}
          className="aspect-[16/10] h-full w-full object-cover"
        />
        <div className="p-6 lg:py-8 lg:pr-8 lg:pl-0">
          <span className="inline-block rounded-control bg-brand-secondary px-2 py-1 text-xs font-semibold text-brand-secondary-contrast">
            {KIND_LABEL[d.kind]}
          </span>
          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{d.name}</h1>
          {place && <p className="mt-1 text-ink-muted">{place}</p>}
          {delivery && (
            <p className="mt-4 font-semibold text-brand-text">Entrega prevista: {delivery}</p>
          )}
          {d.description && <p className="mt-4 whitespace-pre-line leading-relaxed">{d.description}</p>}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">Unidades disponíveis</h2>
        {d.units.length === 0 ? (
          <p className="mt-4 rounded-card border border-dashed border-line bg-surface p-8 text-center text-ink-muted">
            No momento não há unidades disponíveis neste empreendimento. Fale com a nossa equipe.
          </p>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {d.units.map((u) => (
              <PropertyCard key={u.slug} property={u} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
