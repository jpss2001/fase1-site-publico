/**
 * Link `wa.me` para um telefone brasileiro em qualquer formato.
 * Números com 10–11 dígitos (DDD + número) recebem o código do país 55.
 * Retorna null se não houver número utilizável.
 */
export function whatsappLink(phone: string | null | undefined, message?: string): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  let full: string;
  if (digits.length === 10 || digits.length === 11) full = `55${digits}`;
  else if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) full = digits;
  else return null;

  const text = message?.trim();
  return `https://wa.me/${full}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Link `tel:` com apenas dígitos (e + inicial, se houver). */
export function telLink(phone: string | null | undefined): string | null {
  const p = (phone ?? "").trim();
  if (!p) return null;
  const digits = p.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : null;
}
