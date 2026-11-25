/**
 * Testes de formatação pt-BR (R$, m², mês/ano).
 */
import { expect, test } from "vitest";
import { formatArea, formatBRL, formatMonthYear } from "./format";

test("formatMonthYear: data ISO vira mês abreviado/ano, sem erro de fuso", () => {
  expect(formatMonthYear("2028-06-30")).toBe("jun/2028");
  expect(formatMonthYear("2027-12-01")).toBe("dez/2027");
  expect(formatMonthYear(null)).toBeNull();
  expect(formatMonthYear("lixo")).toBeNull();
});

const normalize = (s: string) => s.replace(/ | /g, " ");

test("formatBRL formata em reais", () => {
  expect(normalize(formatBRL(450000))).toBe("R$ 450.000,00");
  expect(normalize(formatBRL(1234.5))).toBe("R$ 1.234,50");
});

test("formatArea usa m² sem casas decimais desnecessárias", () => {
  expect(formatArea(85)).toBe("85 m²");
  expect(formatArea(85.5)).toBe("85,5 m²");
});
