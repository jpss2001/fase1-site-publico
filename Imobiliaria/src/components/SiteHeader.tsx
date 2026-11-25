/**
 * Cabeçalho: logo da agência (ou o nome em texto, se não houver logo) e menu principal.
 */
import Link from "next/link";
import type { Agency } from "@/lib/types";

const NAV = [
  { href: "/imoveis", label: "Imóveis" },
  { href: "/lancamentos", label: "Lançamentos" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export function SiteHeader({ agency }: { agency: Pick<Agency, "name" | "logo_url"> }) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center text-lg font-bold text-brand-text">
          {agency.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element -- logo vem da configuração da agência
            <img src={agency.logo_url} alt={agency.name} className="h-10 w-auto max-w-[220px] object-contain" />
          ) : (
            <span>{agency.name}</span>
          )}
        </Link>
        <nav aria-label="Principal">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-ink hover:text-brand-text">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
