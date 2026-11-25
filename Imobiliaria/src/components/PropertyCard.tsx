/**
 * Card de imóvel usado na home, na busca e nos empreendimentos: foto (ou imagem
 * padrão), selo de situação, preço, título, bairro/cidade e características não zeradas.
 * O card inteiro é clicável (link "esticado" com ::after) e tem foco visível para teclado.
 */
import Link from "next/link";
import type { PropertyCard as Card } from "@/lib/data/properties";
import { formatArea, formatBRL } from "@/lib/format";
import { PROPERTY_STATUS_LABEL, PROPERTY_TYPE_LABEL } from "@/lib/types";
import { AreaIcon, BathIcon, BedIcon, CarIcon } from "@/components/Icons";

export const PLACEHOLDER_IMAGE = "/placeholder-imovel.svg";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function PropertyCard({ property: p }: { property: Card }) {
  const features = [
    p.bedrooms > 0 && { icon: BedIcon, text: plural(p.bedrooms, "quarto", "quartos") },
    p.bathrooms > 0 && { icon: BathIcon, text: plural(p.bathrooms, "banheiro", "banheiros") },
    p.parking_spots > 0 && { icon: CarIcon, text: plural(p.parking_spots, "vaga", "vagas") },
    p.area_m2 !== null && p.area_m2 > 0 && { icon: AreaIcon, text: formatArea(p.area_m2) },
  ].filter(Boolean) as { icon: typeof BedIcon; text: string }[];

  return (
    <article
      data-testid="property-card"
      className="lift group relative flex flex-col overflow-hidden rounded-card bg-surface ring-1 ring-line"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-page">
        {/* eslint-disable-next-line @next/next/no-img-element -- URLs do Storage variam por instalação */}
        <img
          src={p.coverUrl ?? PLACEHOLDER_IMAGE}
          alt={p.coverUrl ? `Foto de ${p.title}` : "Imóvel sem foto"}
          loading="lazy"
          className="zoom-media h-full w-full object-cover"
        />
        {p.status !== "pronto" && (
          <span className="absolute left-3 top-3 rounded-full bg-brand-secondary px-2.5 py-1 text-xs font-semibold text-brand-secondary-contrast shadow-sm">
            {PROPERTY_STATUS_LABEL[p.status]}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {PROPERTY_TYPE_LABEL[p.type]}
        </p>
        <h3 className="mt-1.5 text-base font-semibold leading-snug">
          <Link href={`/imoveis/${p.slug}`} className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand">
            {p.title}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-ink-muted">
          {p.neighborhood}, {p.city}
        </p>
        <p data-testid="property-price" className="mb-4 mt-3 text-xl font-bold tracking-tight text-brand-text">
          {formatBRL(p.price)}
        </p>
        {features.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line pt-3.5 text-sm text-ink-muted">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-1.5">
                <Icon />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
