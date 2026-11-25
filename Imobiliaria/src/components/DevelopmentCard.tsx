/**
 * Card de empreendimento (lançamento): imagem, tipo, local, entrega prevista e
 * quantidade de unidades. O card inteiro é clicável (link "esticado" com ::after).
 */
import Link from "next/link";
import type { DevelopmentSummary } from "@/lib/data/developments";
import { formatMonthYear } from "@/lib/format";
import { PLACEHOLDER_IMAGE } from "@/components/PropertyCard";

const KIND_LABEL = { residencial: "Residencial", comercial: "Comercial" } as const;

export function DevelopmentCard({ development: d }: { development: DevelopmentSummary }) {
  const delivery = formatMonthYear(d.expected_delivery);
  return (
    <article
      data-testid="development-card"
      className="lift group relative flex flex-col overflow-hidden rounded-card bg-surface ring-1 ring-line"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-page">
        {/* eslint-disable-next-line @next/next/no-img-element -- URLs do Storage variam por instalação */}
        <img
          src={d.coverUrl ?? PLACEHOLDER_IMAGE}
          alt={d.coverUrl ? `Imagem de ${d.name}` : "Empreendimento sem foto"}
          loading="lazy"
          className="zoom-media h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3 rounded-full bg-brand-secondary px-2.5 py-1 text-xs font-semibold shadow-sm text-brand-secondary-contrast">
          {KIND_LABEL[d.kind]}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-5">
        <h3 className="text-xl font-semibold">
          <Link href={`/lancamentos/${d.slug}`} className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand">
            {d.name}
          </Link>
        </h3>
        {(d.neighborhood || d.city) && (
          <p className="text-sm text-ink-muted">{[d.neighborhood, d.city].filter(Boolean).join(", ")}</p>
        )}
        <div className="mt-auto flex flex-wrap justify-between gap-2 border-t border-line pt-3.5 text-sm">
          {delivery && <span data-testid="delivery">Entrega prevista: {delivery}</span>}
          <span className="text-ink-muted">
            {d.unitCount} {d.unitCount === 1 ? "unidade disponível" : "unidades disponíveis"}
          </span>
        </div>
      </div>
    </article>
  );
}
