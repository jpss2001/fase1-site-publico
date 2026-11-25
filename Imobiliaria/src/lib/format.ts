const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const area = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

export function formatBRL(n: number): string {
  return brl.format(n);
}

export function formatArea(n: number): string {
  return `${area.format(n)} m²`;
}
