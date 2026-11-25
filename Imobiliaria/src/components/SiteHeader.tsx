/**
 * Cabeçalho fixo no topo (com leve transparência): logo da agência (ou o nome em texto,
 * se não houver logo), menu principal e o botão de modo claro/escuro.
 */
import Link from "next/link";
import type { Agency } from "@/lib/types";
import { ThemeToggle } from "@/components/ThemeToggle";

const NAV = [
  { href: "/imoveis", label: "Imóveis" },
  { href: "/lancamentos", label: "Lançamentos" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export function SiteHeader({ agency }: { agency: Pick<Agency, "name" | "logo_url"> }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
        <Link href="/" className="flex items-center text-lg font-bold tracking-tight text-brand-text">
          {agency.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element -- logo vem da configuração da agência
            <img src={agency.logo_url} alt={agency.name} className="h-10 w-auto max-w-[220px] object-contain" />
          ) : (
            <span>{agency.name}</span>
          )}
        </Link>
        <div className="flex items-center gap-1">
          <nav aria-label="Principal" className="-mx-2">
            <ul className="flex flex-wrap text-sm font-medium">
              {NAV.map((item) => (
                <li key={item.href}>
                  {/* min-h 44px: área de toque confortável no celular */}
                  <Link href={item.href} className="flex min-h-11 items-center px-2 text-ink hover:text-brand-text">
                    <span className="link-draw pb-0.5">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
