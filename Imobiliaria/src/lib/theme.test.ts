/**
 * Testes do tema da marca: cores inválidas, contraste WCAG do texto sobre a marca e
 * da marca como texto sobre o fundo da página — no modo claro E no modo escuro.
 */
import { describe, expect, test } from "vitest";
import {
  brandCssVars,
  contrastRatio,
  DARK_PAGE_BACKGROUND,
  DEFAULT_PRIMARY,
  DEFAULT_SECONDARY,
  LIGHT_PAGE_BACKGROUND,
} from "./theme";

describe("cores padrão do modelo (terracota + oliva)", () => {
  test("primária terracota e secundária oliva", () => {
    expect(DEFAULT_PRIMARY).toBe("#b4532a");
    expect(DEFAULT_SECONDARY).toBe("#5f6b3a");
  });

  test("fundos de referência: areia (claro) e café quase preto (escuro)", () => {
    expect(LIGHT_PAGE_BACKGROUND).toBe("#f6f1ea");
    expect(DARK_PAGE_BACKGROUND).toBe("#171310");
  });
});

describe("cores da marca usadas como TEXTO sobre o fundo da página", () => {
  test("primária escura é usada como está no modo claro", () => {
    expect(brandCssVars({ primary_color: "#1F5F4A", secondary_color: null })["--brand-text-light"]).toBe("#1f5f4a");
  });

  test("primária clara é escurecida até ficar legível no modo claro", () => {
    const v = brandCssVars({ primary_color: "#f2c200", secondary_color: "#ffe066" });
    expect(v["--brand-text-light"]).toMatch(/^#[0-9a-f]{6}$/);
    expect(v["--brand-text-light"]).not.toBe("#f2c200");
    expect(contrastRatio(v["--brand-text-light"], LIGHT_PAGE_BACKGROUND)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(v["--brand-secondary-text-light"], LIGHT_PAGE_BACKGROUND)).toBeGreaterThanOrEqual(4.5);
  });

  test("primária escura é clareada até ficar legível no modo escuro", () => {
    const v = brandCssVars({ primary_color: "#1f5f4a", secondary_color: "#5b3f8c" });
    expect(v["--brand-text-dark"]).not.toBe("#1f5f4a");
    expect(contrastRatio(v["--brand-text-dark"], DARK_PAGE_BACKGROUND)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(v["--brand-secondary-text-dark"], DARK_PAGE_BACKGROUND)).toBeGreaterThanOrEqual(4.5);
  });

  test("qualquer cor fica legível nos dois modos", () => {
    for (const c of ["#000000", "#b4532a", "#5f6b3a", "#808080", "#f5e663", "#ffffff", "#0000ff"]) {
      const v = brandCssVars({ primary_color: c, secondary_color: c });
      expect(contrastRatio(v["--brand-text-light"], LIGHT_PAGE_BACKGROUND)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(v["--brand-text-dark"], DARK_PAGE_BACKGROUND)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("não emite --brand-text direto (o CSS escolhe a variante pelo modo)", () => {
    // Estilo inline no <html> venceria a regra `.dark { --brand-text: ... }`.
    const v = brandCssVars({ primary_color: null, secondary_color: null }) as Record<string, string>;
    expect(v["--brand-text"]).toBeUndefined();
    expect(v["--brand-secondary-text"]).toBeUndefined();
  });

  test("selo com fundo na cor secundária ganha texto de contraste adequado", () => {
    expect(brandCssVars({ primary_color: null, secondary_color: "#5B3F8C" })["--brand-secondary-contrast"]).toBe("#ffffff");
    expect(brandCssVars({ primary_color: null, secondary_color: "#ffe066" })["--brand-secondary-contrast"]).toBe("#111111");
  });
});

describe("brandCssVars", () => {
  test("cor hex válida vira a variável", () => {
    const v = brandCssVars({ primary_color: "#123456", secondary_color: "#abcdef" });
    expect(v["--brand-primary"]).toBe("#123456");
    expect(v["--brand-secondary"]).toBe("#abcdef");
  });

  test("hex curto é aceito e expandido", () => {
    expect(brandCssVars({ primary_color: "#fff", secondary_color: null })["--brand-primary"]).toBe("#ffffff");
  });

  test("valor inválido ou nulo cai no padrão do modelo", () => {
    const v = brandCssVars({ primary_color: "azul", secondary_color: null });
    expect(v["--brand-primary"]).toBe(DEFAULT_PRIMARY);
    expect(v["--brand-secondary"]).toBe(DEFAULT_SECONDARY);
    expect(brandCssVars({ primary_color: "#12345g", secondary_color: "red; }" })["--brand-secondary"]).toBe(
      DEFAULT_SECONDARY,
    );
  });

  test("contraste: texto branco sobre cor escura, quase preto sobre cor clara", () => {
    expect(brandCssVars({ primary_color: "#1F5F4A", secondary_color: null })["--brand-primary-contrast"]).toBe("#ffffff");
    expect(brandCssVars({ primary_color: "#F5E663", secondary_color: null })["--brand-primary-contrast"]).toBe("#111111");
  });

  test("escolhe a opção de maior contraste (cinza médio não atinge 4.5 com nenhuma)", () => {
    const c = "#777777";
    const chosen = brandCssVars({ primary_color: c, secondary_color: null })["--brand-primary-contrast"];
    const other = chosen === "#ffffff" ? "#111111" : "#ffffff";
    expect(contrastRatio(c, chosen)).toBeGreaterThanOrEqual(contrastRatio(c, other));
  });

  test("cores de marca típicas atingem WCAG ≥ 4.5", () => {
    for (const c of ["#000000", "#1F5F4A", "#B4532A", "#808080", "#C9A227", "#F5E663", "#ffffff"]) {
      const contrast = brandCssVars({ primary_color: c, secondary_color: null })["--brand-primary-contrast"];
      expect(contrastRatio(c, contrast)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
