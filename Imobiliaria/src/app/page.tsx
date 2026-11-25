/**
 * Home (/):
 *   1. Topo: foto da imobiliária (agencies.hero_image_url; sem ela, a capa de um destaque),
 *      título com as cidades atendidas, o total
 *      de imóveis publicados e a busca rápida. Entra uma vez ao carregar (classes enter-*).
 *   2. Imóveis em destaque.
 *   3. Onde atuamos: uma entrada por cidade, levando à busca já filtrada.
 *   4. Lançamentos (faixa branca).
 *   5. Faixa de contato na cor da marca (encosta no rodapé: data-end-band).
 * Seções sem dados simplesmente não aparecem. Nada de texto ou número inventado: tudo vem do banco.
 * Requisitos: RF-01, RF-02, RF-19. Caso de uso: UC-01.
 */
import Link from "next/link";
import {
  getAgencyCached,
  listCitiesCached,
  listDevelopmentsCached,
  listFeaturedCached,
  searchPropertiesCached,
} from "@/lib/data/cached";
import { parseFilters, filtersToQuery } from "@/lib/search/filters";
import { telLink, whatsappLink } from "@/lib/contact";
import { PropertyCard } from "@/components/PropertyCard";
import { DevelopmentCard } from "@/components/DevelopmentCard";
import { QuickSearch } from "@/components/QuickSearch";
import { ContactList } from "@/components/ContactList";
import { PhotoCredit } from "@/components/PhotoCredit";
import { ArrowIcon, WhatsAppIcon } from "@/components/Icons";

/** Preferência de tipo para a foto do topo (primeiro da lista ganha). */
const HERO_TYPES = ["casa", "apartamento", "cobertura"];

/** "Campinas", "Campinas e Sorocaba", "Campinas, Sorocaba e Ribeirão Preto"; 4+ cidades: "…e região". */
function citiesPhrase(cities: string[]): string {
  if (cities.length === 0) return "";
  if (cities.length > 3) return `${cities.slice(0, 2).join(", ")} e região`;
  if (cities.length === 1) return cities[0];
  return `${cities.slice(0, -1).join(", ")} e ${cities.at(-1)}`;
}

function SectionHeader({ title, text, href, linkLabel }: { title: string; text?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
        {text && <p className="mt-2 max-w-xl text-ink-muted">{text}</p>}
      </div>
      {href && linkLabel && (
        <Link href={href} className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-text">
          <span className="link-draw pb-0.5">{linkLabel}</span>
          <ArrowIcon className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [agency, cities, featured, developments, all] = await Promise.all([
    getAgencyCached(),
    listCitiesCached(),
    listFeaturedCached(8),
    listDevelopmentsCached(),
    searchPropertiesCached(parseFilters({})),
  ]);
  // Foto do topo: capa de um destaque residencial, na ordem de HERO_TYPES (casa abre melhor
  // a página do que galpão ou terreno); sem nenhum residencial, a primeira capa que houver.
  const withCover = featured.filter((p) => p.coverUrl);
  const featuredHero =
    HERO_TYPES.map((t) => withCover.find((p) => p.type === t)).find(Boolean) ?? withCover[0];
  // A foto própria da imobiliária (configurável) tem prioridade: dá a cara da marca.
  const hero = agency.hero_image_url
    ? { url: agency.hero_image_url, credit: agency.hero_image_credit, creditUrl: agency.hero_image_credit_url }
    : { url: featuredHero?.coverUrl ?? null, credit: featuredHero?.coverCredit ?? null, creditUrl: null };
  const place = citiesPhrase(cities.map((c) => c.city));
  const wa = whatsappLink(agency.whatsapp, `Olá! Vim pelo site da ${agency.name} e gostaria de ajuda para encontrar um imóvel.`);
  const tel = telLink(agency.phone);

  return (
    <>
      <section className="relative isolate flex min-h-[min(88svh,780px)] items-end overflow-hidden bg-night">
        {hero.url && (
          // eslint-disable-next-line @next/next/no-img-element -- imagem configurada/do catálogo, URL varia por instalação
          <img
            data-testid="hero-image"
            src={hero.url}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_65%]"
          />
        )}
        {/* Escurece de baixo para cima e da esquerda: o texto fica legível sobre qualquer foto. */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/35 to-black/5" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/50 to-transparent" />

        <div className="mx-auto w-full max-w-[1200px] px-4 pb-10 pt-28 sm:px-6 sm:pb-14">
          <h1 className="enter max-w-3xl text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-6xl">
            {place ? `Imóveis à venda em ${place}` : "Imóveis à venda"}
          </h1>
          <p className="enter-1 mt-4 max-w-2xl text-lg text-white/85">
            {all.total > 0 && (
              <>
                <strong className="font-semibold text-white">
                  {all.total.toLocaleString("pt-BR")} {all.total === 1 ? "imóvel publicado" : "imóveis publicados"}
                </strong>{" "}
                —{" "}
              </>
            )}
            casas, apartamentos, lançamentos e espaços comerciais, com atendimento da {agency.name}.
          </p>
          <div className="enter-2 mt-8">
            <QuickSearch cities={cities} />
          </div>
          <PhotoCredit
            credit={hero.credit}
            url={hero.creditUrl}
            testId="hero-credit"
            className="mt-4 text-right text-white/70"
          />
        </div>
      </section>

      {featured.length > 0 && (
        <section data-testid="featured" className="mx-auto max-w-[1200px] px-4 pt-20 sm:px-6 sm:pt-24">
          <SectionHeader
            title="Imóveis em destaque"
            text="Uma seleção da nossa equipe entre os imóveis disponíveis agora."
            href="/imoveis"
            linkLabel="Ver todos os imóveis"
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <PropertyCard key={p.slug} property={p} />
            ))}
          </div>
        </section>
      )}

      {cities.length > 0 && (
        <section data-testid="cities" className="mx-auto max-w-[1200px] px-4 pt-20 sm:px-6 sm:pt-24">
          <SectionHeader title="Onde atuamos" text="Escolha a cidade e veja os imóveis de cada bairro." />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map((c) => (
              <li key={c.city}>
                <Link
                  href={`/imoveis?${filtersToQuery(parseFilters({ cidade: c.city }))}`}
                  className="lift group flex h-full items-end justify-between gap-4 rounded-card bg-surface p-6 ring-1 ring-line"
                >
                  <span>
                    <span className="block text-2xl font-bold tracking-tight sm:text-3xl">{c.city}</span>
                    <span className="mt-1 block text-sm text-ink-muted">
                      {c.neighborhoods.length} {c.neighborhoods.length === 1 ? "bairro" : "bairros"} com imóveis
                    </span>
                  </span>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-page text-brand-text transition-colors group-hover:bg-brand group-hover:text-brand-contrast">
                    <ArrowIcon />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {developments.length > 0 && (
        <section data-testid="developments" data-band className="mt-20 border-t border-line bg-surface sm:mt-24">
          <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 sm:py-24">
            <SectionHeader
              title="Lançamentos"
              text="Empreendimentos na planta e em construção, com unidades à venda."
              href="/lancamentos"
              linkLabel="Ver lançamentos"
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {developments.map((d) => (
                <DevelopmentCard key={d.slug} development={d} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Faixa logo após outra faixa (lançamentos): sem espaço entre elas. */}
      <section data-end-band className="mt-20 bg-brand text-brand-contrast sm:mt-24 [[data-band]+&]:mt-0">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">Fale com a {agency.name}</h2>
            <p className="mt-3 max-w-xl text-lg opacity-90">
              Tire dúvidas, peça mais informações ou combine uma visita com a nossa equipe.
            </p>
            {(wa || tel) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="press inline-flex min-h-12 items-center gap-2 rounded-control bg-surface px-6 font-semibold text-brand-text"
                  >
                    <WhatsAppIcon width={20} height={20} />
                    Chamar no WhatsApp
                  </a>
                )}
                {tel && (
                  <a
                    href={tel}
                    className="press inline-flex min-h-12 items-center rounded-control px-6 font-semibold ring-1 ring-current"
                  >
                    Ligar: {agency.phone}
                  </a>
                )}
              </div>
            )}
          </div>
          <ContactList agency={agency} className="grid gap-5 sm:grid-cols-2" />
        </div>
      </section>
    </>
  );
}
