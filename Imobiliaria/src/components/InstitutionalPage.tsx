/**
 * Página institucional genérica (sobre/privacidade/termos): busca o texto da agência
 * (ou o modelo padrão) e renderiza em parágrafos.
 */
import { getAgencyCached } from "@/lib/data/cached";
import { institutionalText, paragraphs, type InstitutionalKind } from "@/lib/default-texts";

export async function InstitutionalPage({ kind, title }: { kind: InstitutionalKind; title: string }) {
  const agency = await getAgencyCached();
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      <div className="mt-6 grid gap-4 leading-relaxed">
        {paragraphs(institutionalText(kind, agency)).map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            {p}
          </p>
        ))}
      </div>
    </article>
  );
}
