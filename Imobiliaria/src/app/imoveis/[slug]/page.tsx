/**
 * Página do imóvel (/imoveis/<slug>): galeria, características, descrição,
 * mapa aproximado (nunca o endereço exato), preço e contato (WhatsApp com o título do imóvel).
 * Slug inexistente/não publicado é barrado antes, no src/proxy.ts (404 real); o notFound()
 * daqui cobre só a corrida rara de despublicar entre a checagem e a renderização.
 * Requisitos: RF-08 a RF-11. Caso de uso: UC-04.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getAgencyCached, getPropertyBySlugCached } from "@/lib/data/cached";
import { formatArea, formatBRL } from "@/lib/format";
import { telLink, whatsappLink } from "@/lib/contact";
import { approximateLocation } from "@/lib/geo";
import { features } from "@/lib/features";
import { brandCssVars } from "@/lib/theme";
import { PROPERTY_STATUS_LABEL, PROPERTY_TYPE_LABEL } from "@/lib/types";
import { filtersToQuery, parseFilters } from "@/lib/search/filters";
import { Gallery } from "@/components/Gallery";
import { PropertyMap } from "@/components/PropertyMap";
import { WhatsAppIcon } from "@/components/Icons";

export async function generateMetadata({ params }: PageProps<"/imoveis/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPropertyBySlugCached(slug);
  if (!p) return { title: "Imóvel não encontrado", robots: { index: false } };
  const description = `${PROPERTY_TYPE_LABEL[p.type]} à venda por ${formatBRL(p.price)} em ${p.neighborhood}, ${p.city}. ${p.description ?? ""}`
    .trim()
    .slice(0, 160);
  return {
    title: p.title,
    description,
    alternates: { canonical: `/imoveis/${p.slug}` },
    openGraph: {
      title: p.title,
      description,
      type: "website",
      images: p.photos[0] ? [{ url: p.photos[0].url, alt: p.photos[0].alt }] : undefined,
    },
  };
}

export default function PropertyPage({ params }: PageProps<"/imoveis/[slug]">) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <Suspense fallback={<DetailSkeleton />}>
        <PropertyDetails params={params} />
      </Suspense>
    </div>
  );
}

async function PropertyDetails({ params }: Pick<PageProps<"/imoveis/[slug]">, "params">) {
  const { slug } = await params;
  const [p, agency] = await Promise.all([getPropertyBySlugCached(slug), getAgencyCached()]);
  if (!p) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const wa = whatsappLink(
    agency.whatsapp,
    `Olá! Tenho interesse no imóvel "${p.title}" (${siteUrl}/imoveis/${p.slug}). Pode me passar mais informações?`,
  );
  const tel = telLink(agency.phone);
  const location = p.lat !== null && p.lng !== null ? approximateLocation(p.lat, p.lng) : null;
  const cityHref = `/imoveis?${filtersToQuery(parseFilters({ cidade: p.city }))}`;

  const specs = [
    { label: "Tipo", value: PROPERTY_TYPE_LABEL[p.type] },
    { label: "Situação", value: PROPERTY_STATUS_LABEL[p.status] },
    p.bedrooms > 0 && { label: "Quartos", value: String(p.bedrooms) },
    p.bathrooms > 0 && { label: "Banheiros", value: String(p.bathrooms) },
    p.parking_spots > 0 && { label: "Vagas", value: String(p.parking_spots) },
    p.area_m2 !== null && p.area_m2 > 0 && { label: "Área", value: formatArea(p.area_m2) },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <>
      <nav aria-label="Trilha" className="text-sm text-ink-muted">
        <Link href="/imoveis" className="hover:text-brand-text">
          Imóveis
        </Link>
        {" › "}
        <Link href={cityHref} className="hover:text-brand-text">
          {p.city}
        </Link>
        {" › "}
        <span>{p.neighborhood}</span>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          <Gallery photos={p.photos} title={p.title} />

          <section className="mt-8">
            <h2 className="text-lg font-semibold">Características</h2>
            <dl data-testid="features" className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {specs.map((s) => (
                <div key={s.label} className="rounded-card border border-line bg-surface p-3">
                  <dt className="text-xs uppercase tracking-wide text-ink-muted">{s.label}</dt>
                  <dd className="font-semibold">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {p.description && (
            <section className="mt-8">
              <h2 className="text-lg font-semibold">Descrição</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed">{p.description}</p>
            </section>
          )}

          {location && (
            <section className="mt-8">
              <h2 className="text-lg font-semibold">Localização aproximada</h2>
              <p className="mt-1 text-sm text-ink-muted">
                {p.neighborhood}, {p.city}. O endereço exato é informado pela nossa equipe.
              </p>
              <div className="mt-3">
                <PropertyMap lat={location.lat} lng={location.lng} color={brandCssVars(agency)["--brand-primary"]} />
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-card border border-line bg-surface p-5">
            {p.status !== "pronto" && (
              <span className="inline-block rounded-control bg-brand-secondary px-2 py-1 text-xs font-semibold text-brand-secondary-contrast">
                {PROPERTY_STATUS_LABEL[p.status]}
              </span>
            )}
            <h1 className="mt-2 text-xl font-bold leading-snug">{p.title}</h1>
            <p className="mt-1 text-sm text-ink-muted">
              {p.neighborhood}, {p.city}
            </p>
            <p data-testid="detail-price" className="mt-4 text-3xl font-bold text-brand-text">
              {formatBRL(p.price)}
            </p>

            {p.development && (
              <Link
                href={`/lancamentos/${p.development.slug}`}
                className="mt-3 block text-sm font-semibold text-brand-secondary-text hover:underline"
              >
                Ver empreendimento {p.development.name} ›
              </Link>
            )}

            <div className="mt-5 grid gap-2">
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="property-whatsapp"
                  className="flex items-center justify-center gap-2 rounded-control bg-[#25d366] px-4 py-3 font-semibold text-white hover:opacity-90"
                >
                  <WhatsAppIcon width={20} height={20} />
                  Falar no WhatsApp
                </a>
              )}
              {tel && (
                <a
                  href={tel}
                  className="rounded-control border border-brand px-4 py-3 text-center font-semibold text-brand-text hover:bg-brand hover:text-brand-contrast"
                >
                  Ligar: {agency.phone}
                </a>
              )}
              {features.visits && (
                <button
                  type="button"
                  className="rounded-control bg-brand px-4 py-3 font-semibold text-brand-contrast"
                >
                  Agendar visita
                </button>
              )}
            </div>
            <p className="mt-4 text-xs text-ink-muted">Atendimento: {agency.name}</p>
          </div>
        </aside>
      </div>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" className="grid animate-pulse gap-8 lg:grid-cols-[1fr_360px]">
      <div className="aspect-[16/10] rounded-card bg-line" />
      <div className="h-80 rounded-card bg-line" />
    </div>
  );
}
