/**
 * Lista de canais de contato da agência (telefone, WhatsApp, e-mail, endereço).
 * Canal não configurado não aparece. Usada no rodapé, na home e na página de contato.
 */
import { telLink, whatsappLink } from "@/lib/contact";
import type { Agency } from "@/lib/types";

type Props = {
  agency: Pick<Agency, "phone" | "whatsapp" | "email" | "address">;
  className?: string;
};

/** Lista só os canais de contato configurados na agência. */
export function ContactList({ agency, className }: Props) {
  const tel = telLink(agency.phone);
  const wa = whatsappLink(agency.whatsapp);
  const items = [
    tel && { label: "Telefone", value: agency.phone!, href: tel, testid: "contact-phone" },
    wa && { label: "WhatsApp", value: agency.whatsapp!, href: wa, testid: "contact-whatsapp" },
    agency.email && {
      label: "E-mail",
      value: agency.email,
      href: `mailto:${agency.email}`,
      testid: "contact-email",
    },
    agency.address && { label: "Endereço", value: agency.address, href: null, testid: "contact-address" },
  ].filter(Boolean) as { label: string; value: string; href: string | null; testid: string }[];

  if (items.length === 0) return null;
  return (
    <dl className={className}>
      {items.map((i) => (
        <div key={i.label} data-testid={i.testid}>
          <dt className="text-xs font-semibold uppercase tracking-wide opacity-70">{i.label}</dt>
          <dd>
            {i.href ? (
              <a
                href={i.href}
                className="hover:underline"
                {...(i.href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {i.value}
              </a>
            ) : (
              i.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
