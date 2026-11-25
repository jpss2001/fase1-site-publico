/**
 * Rodapé: nome da agência, canais de contato configurados e links institucionais.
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

export function SiteFooter({ agency }: { agency: Agency }) {
  return (
    <footer className="mt-16 bg-brand text-brand-contrast">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-4 py-10 sm:grid-cols-2">
        <div>
          <p className="text-lg font-bold">{agency.name}</p>
          <ContactList agency={agency} className="mt-4 grid gap-3 text-sm" />
        </div>
        <nav aria-label="Institucional" className="sm:justify-self-end">
          <ul className="grid gap-2 text-sm">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-current/20 px-4 py-4 text-center text-xs opacity-80">
        © {agency.name}. Todos os direitos reservados.
      </p>
    </footer>
  );
}
