/**
 * Rodapé (fundo escuro neutro, para não repetir a faixa da marca logo acima): nome da
 * agência, canais de contato, links institucionais e — só quando o site usa fotos de
 * terceiros com crédito — o link para /creditos.
 */
import Link from "next/link";
import type { Agency } from "@/lib/types";
import { ContactList } from "@/components/ContactList";

const LINKS = [
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
  { href: "/privacidade", label: "Política de privacidade" },
  { href: "/termos", label: "Termos de uso" },
];

export function SiteFooter({ agency, showPhotoCredits = false }: { agency: Agency; showPhotoCredits?: boolean }) {
  const links = showPhotoCredits ? [...LINKS, { href: "/creditos", label: "Créditos das fotos" }] : LINKS;
  return (
    <footer className="bg-night text-white/85">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:grid-cols-[2fr_1fr] sm:px-6">
        <div>
          <p className="text-xl font-bold tracking-tight text-white">{agency.name}</p>
          <ContactList agency={agency} className="mt-6 grid gap-4 text-sm sm:grid-cols-2" />
        </div>
        <nav aria-label="Institucional" className="sm:justify-self-end">
          <ul className="grid gap-1 text-sm">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-11 items-center hover:text-white">
                  <span className="link-draw pb-0.5">{l.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/70">
        © {agency.name}. Todos os direitos reservados.
      </p>
    </footer>
  );
}
