import { expect, test } from "vitest";
import { formatArea, formatBRL } from "./format";

const normalize = (s: string) => s.replace(/ | /g, " ");

test("formatBRL formata em reais", () => {
  expect(normalize(formatBRL(450000))).toBe("R$ 450.000,00");
  expect(normalize(formatBRL(1234.5))).toBe("R$ 1.234,50");
});

test("formatArea usa m² sem casas decimais desnecessárias", () => {
  expect(formatArea(85)).toBe("85 m²");
  expect(formatArea(85.5)).toBe("85,5 m²");
});
