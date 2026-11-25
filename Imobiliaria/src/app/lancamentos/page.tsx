/**
 * Lista de lançamentos (/lancamentos): empreendimentos publicados com tipo,
 * previsão de entrega e número de unidades disponíveis. Requisito: RF-12. Caso de uso: UC-05.
 */
import type { Metadata } from "next";
import { listDevelopmentsCached } from "@/lib/data/cached";
import { DevelopmentCard } from "@/components/DevelopmentCard";

export const metadata: Metadata = {
  title: "Lançamentos",
  description: "Empreendimentos na planta e em construção: conheça as unidades disponíveis.",
  alternates: { canonical: "/lancamentos" },
};

export default async function LancamentosPage() {
  const developments = await listDevelopmentsCached();
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold sm:text-4xl">Lançamentos</h1>
      <p className="mt-2 max-w-2xl text-ink-muted">
        Empreendimentos na planta e em construção. Veja as unidades disponíveis e a previsão de entrega.
      </p>
      {developments.length === 0 ? (
        <p className="mt-8 rounded-card border border-dashed border-line bg-surface p-10 text-center">
          Nenhum lançamento disponível no momento.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {developments.map((d) => (
            <DevelopmentCard key={d.slug} development={d} />
          ))}
        </div>
      )}
    </div>
  );
}
