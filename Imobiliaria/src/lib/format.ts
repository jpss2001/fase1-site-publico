/**
 * Formatação pt-BR: dinheiro (R$), área (m²) e mês/ano de entrega ("jun/2028").
 */
const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const area = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

export function formatBRL(n: number): string {
  return brl.format(n);
}

export function formatArea(n: number): string {
  return `${area.format(n)} m²`;
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "2028-06-30" → "jun/2028". Lê a data como texto para não depender de fuso horário. */
export function formatMonthYear(isoDate: string | null | undefined): string | null {
  const m = /^(\d{4})-(\d{2})/.exec(isoDate ?? "");
  if (!m) return null;
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  return `${MONTHS[month - 1]}/${m[1]}`;
}
