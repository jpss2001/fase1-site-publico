/**
 * Créditos das fotos de terceiros (licenças Creative Commons exigem autor, licença e
 * origem). Lista os créditos distintos gravados em property_photos.credit/credit_url.
 * Sem fotos com crédito, a página diz isso (e o link do rodapé nem aparece).
 * Requisito: RF-19. Não entra no sitemap (não é conteúdo para busca).
 */
import type { Metadata } from "next";
import { listPhotoCreditsCached } from "@/lib/data/cached";

export const metadata: Metadata = {
  title: "Créditos das fotos",
  alternates: { canonical: "/creditos" },
  robots: { index: false },
};

export default async function CreditosPage() {
  const credits = await listPhotoCreditsCached();
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold sm:text-4xl">Créditos das fotos</h1>
      {credits.length === 0 ? (
        <p className="mt-6 text-ink-muted">Todas as fotos deste site são próprias.</p>
      ) : (
        <>
          <p className="mt-4 leading-relaxed text-ink-muted">
            Algumas fotos são de terceiros e usadas conforme a licença indicada. Cada item leva à página
            original, com os termos completos da licença.
          </p>
          <ul className="mt-8 divide-y divide-line rounded-card bg-surface ring-1 ring-line">
            {credits.map((c) => (
              <li key={`${c.credit}|${c.url}`} data-testid="credit-item" className="px-5 py-4 text-sm">
                {c.url ? (
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="link-draw text-brand-text">
                    {c.credit}
                  </a>
                ) : (
                  c.credit
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}
