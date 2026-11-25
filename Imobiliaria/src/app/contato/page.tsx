/**
 * Página de contato: mostra só os canais configurados na agência (telefone,
 * WhatsApp, e-mail, endereço). Requisito: RF-14. Caso de uso: UC-06.
 */
import type { Metadata } from "next";
import { getAgencyCached } from "@/lib/data/cached";
import { whatsappLink } from "@/lib/contact";
import { ContactList } from "@/components/ContactList";
import { WhatsAppIcon } from "@/components/Icons";

export const metadata: Metadata = { title: "Contato", alternates: { canonical: "/contato" } };

export default async function ContatoPage() {
  const agency = await getAgencyCached();
  const wa = whatsappLink(agency.whatsapp, `Olá! Vim pelo site da ${agency.name}.`);
  const hasAny = agency.phone || agency.whatsapp || agency.email || agency.address;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold sm:text-4xl">Contato</h1>
      <p className="mt-2 text-ink-muted">
        Fale com a {agency.name} para tirar dúvidas, receber indicações de imóveis ou combinar uma visita.
      </p>
      {hasAny ? (
        <div className="mt-8 rounded-card bg-surface ring-1 ring-line p-6">
          <ContactList agency={agency} className="grid gap-5 sm:grid-cols-2" />
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="press mt-6 inline-flex min-h-12 items-center gap-2 rounded-control bg-whatsapp px-5 py-3 font-semibold text-white"
            >
              <WhatsAppIcon width={20} height={20} />
              Conversar no WhatsApp
            </a>
          )}
        </div>
      ) : (
        <p className="mt-8 rounded-card border border-dashed border-line bg-surface p-6 text-center text-ink-muted">
          Os canais de contato ainda não foram configurados.
        </p>
      )}
    </div>
  );
}
