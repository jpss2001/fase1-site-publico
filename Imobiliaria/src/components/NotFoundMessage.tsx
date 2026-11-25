/**
 * Mensagens de "não encontrado" reutilizadas pelas páginas 404.
 */
import Link from "next/link";

export function NotFoundMessage({
  title,
  text,
  href,
  linkLabel,
}: {
  title: string;
  text: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-ink-muted">{text}</p>
      <Link
        href={href}
        className="press mt-6 inline-block rounded-control bg-brand px-5 py-2.5 font-semibold text-brand-contrast"
      >
        {linkLabel}
      </Link>
    </div>
  );
}

export function PropertyNotFound() {
  return (
    <NotFoundMessage
      title="Imóvel não encontrado"
      text="Este imóvel não está mais disponível ou o endereço está incorreto."
      href="/imoveis"
      linkLabel="Ver imóveis disponíveis"
    />
  );
}

export function DevelopmentNotFound() {
  return (
    <NotFoundMessage
      title="Empreendimento não encontrado"
      text="Este lançamento não está disponível ou o endereço está incorreto."
      href="/lancamentos"
      linkLabel="Ver lançamentos"
    />
  );
}
