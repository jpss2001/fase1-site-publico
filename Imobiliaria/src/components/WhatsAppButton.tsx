/**
 * Botão flutuante de WhatsApp presente em todas as páginas. Não aparece se a
 * agência não tiver WhatsApp configurado.
 */
import { whatsappLink } from "@/lib/contact";
import { WhatsAppIcon } from "@/components/Icons";

/** Botão flutuante de WhatsApp. Não renderiza nada se a agência não tiver WhatsApp. */
export function WhatsAppButton({ phone, message }: { phone: string | null; message?: string }) {
  const href = whatsappLink(phone, message);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="whatsapp-button"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <WhatsAppIcon width={30} height={30} />
    </a>
  );
}
