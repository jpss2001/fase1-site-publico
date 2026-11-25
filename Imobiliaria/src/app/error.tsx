"use client";

/**
 * Tela de erro inesperado (ex.: banco fora do ar). Defesa extra: entradas inválidas na URL
 * já são descartadas em parseFilters e nunca deveriam chegar aqui.
 * Precisa ser Client Component (regra do Next para error.tsx).
 */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Algo deu errado</h1>
      <p className="mt-2 text-ink-muted">
        Não conseguimos carregar esta página agora. Tente novamente em instantes.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="press rounded-control bg-brand px-5 py-2.5 font-semibold text-brand-contrast"
        >
          Tentar de novo
        </button>
        {/* <a> em vez de <Link>: força recarregar a página inteira após um erro. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="rounded-control border border-line px-5 py-2.5 font-semibold">
          Ir para o início
        </a>
      </div>
    </div>
  );
}
