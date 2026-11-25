/**
 * Home (/): faixa de busca rápida sobre a foto do primeiro destaque, imóveis em
 * destaque, lançamentos e bloco de contato. Seções sem dados simplesmente não aparecem.
 * Requisitos: RF-01, RF-02. Caso de uso: UC-01.
 */
import Link from "next/link";
import {
  getAgencyCached,
  listCitiesCached,
  listDevelopmentsCached,
  listFeaturedCached,
} from "@/lib/data/cached";
import { PropertyCard } from "@/components/PropertyCard";
import { DevelopmentCard } from "@/components/DevelopmentCard";
import { QuickSearch } from "@/components/QuickSearch";
import { ContactList } from "@/components/ContactList";

export default async function HomePage() {
  const [agency, cities, featured, developments] = await Promise.all([
    getAgencyCached(),
    listCitiesCached(),
    listFeaturedCached(8),
    listDevelopmentsCached(),
  ]);
  const heroImage = featured.find((p) => p.coverUrl)?.coverUrl;

  return (
    <>
      <section className="relative bg-brand">
        {heroImage && (
          // eslint-disable-next-line @next/next/no-img-element -- imagem do catálogo, URL varia por instalação
          <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative mx-auto max-w-[1200px] px-4 py-16 sm:py-24">
          <h1 className="max-w-2xl text-3xl font-bold text-white sm:text-4xl">
            Encontre o imóvel certo para você
          </h1>
          <p className="mt-3 max-w-xl text-white/85">
            Casas, apartamentos, lançamentos e imóveis comerciais selecionados pela {agency.name}.
          </p>
          <div className="mt-8">
            <QuickSearch cities={cities} />
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section data-testid="featured" className="mx-auto max-w-[1200px] px-4 pt-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold">Imóveis em destaque</h2>
            <Link href="/imoveis" className="text-sm font-semibold text-brand-text hover:underline">
              Ver todos os imóveis
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <PropertyCard key={p.slug} property={p} />
            ))}
          </div>
        </section>
      )}

      {developments.length > 0 && (
        <section data-testid="developments" className="mx-auto max-w-[1200px] px-4 pt-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-bold">Lançamentos</h2>
            <Link href="/lancamentos" className="text-sm font-semibold text-brand-text hover:underline">
              Ver lançamentos
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {developments.map((d) => (
              <DevelopmentCard key={d.slug} development={d} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1200px] px-4 pt-14">
        <div className="grid gap-6 rounded-card border border-line bg-surface p-6 sm:grid-cols-[1fr_2fr] sm:p-8">
          <div>
            <h2 className="text-2xl font-bold">Fale com a gente</h2>
            <p className="mt-2 text-ink-muted">
              Tire dúvidas, peça mais informações ou combine uma visita com a nossa equipe.
            </p>
          </div>
          <ContactList agency={agency} className="grid gap-4 sm:grid-cols-2" />
        </div>
      </section>
    </>
  );
}
