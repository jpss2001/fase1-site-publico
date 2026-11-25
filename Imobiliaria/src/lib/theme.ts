/**
 * Tema da marca: converte as cores configuradas na agência (`agencies.primary_color` e
 * `secondary_color`) nas variáveis CSS que o Tailwind usa (ver `src/app/globals.css`).
 *
 * Garante legibilidade para QUALQUER cor que a imobiliária escolher:
 * - `--brand-primary-contrast` / `--brand-secondary-contrast`: cor do texto SOBRE a cor
 *   da marca (botões, rodapé, selos) — branco ou quase preto, o que der mais contraste.
 * - `--brand-text` / `--brand-secondary-text`: a cor da marca usada COMO TEXTO sobre fundo
 *   claro (preços, links). Cores claras (ex.: amarelo) são escurecidas até atingir o
 *   contraste mínimo WCAG AA (4,5:1).
 *
 * Decisões visuais: docs/superpowers/specs/2026-11-25-identidade-visual.md
 */
import type { Agency } from "@/lib/types";

/** Cores padrão do modelo (verde-floresta + roxo), usadas quando a agência não define as suas. */
export const DEFAULT_PRIMARY = "#1f5f4a";
export const DEFAULT_SECONDARY = "#5b3f8c";

const LIGHT_TEXT = "#ffffff";
const DARK_TEXT = "#111111";
/** Fundo da página (`--page` em globals.css): referência para texto colorido. */
const PAGE_BACKGROUND = "#f7f7f5";
/** Contraste mínimo WCAG AA para texto normal. */
const MIN_CONTRAST = 4.5;

export type BrandCssVars = Record<
  | "--brand-primary"
  | "--brand-secondary"
  | "--brand-primary-contrast"
  | "--brand-secondary-contrast"
  | "--brand-text"
  | "--brand-secondary-text",
  string
>;

/** Normaliza `#rgb`/`#rrggbb` para `#rrggbb` minúsculo; qualquer outra coisa → null. */
function normalizeHex(value: string | null | undefined): string | null {
  const v = value?.trim().toLowerCase();
  if (!v) return null;
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  if (/^#[0-9a-f]{3}$/.test(v)) return `#${[...v.slice(1)].map((c) => c + c).join("")}`;
  return null;
}

/** Luminância relativa (fórmula WCAG 2.x). */
function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** Razão de contraste WCAG entre duas cores hex (1 a 21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(normalizeHex(a) ?? "#000000");
  const lb = luminance(normalizeHex(b) ?? "#000000");
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Texto branco ou quase preto, o que tiver mais contraste sobre `background`. */
function textOn(background: string): string {
  return contrastRatio(background, LIGHT_TEXT) >= contrastRatio(background, DARK_TEXT)
    ? LIGHT_TEXT
    : DARK_TEXT;
}

/** Escurece a cor em passos de 5% até ser legível sobre o fundo da página. */
function readableOnLight(hex: string): string {
  let [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  let out = hex;
  while (contrastRatio(out, PAGE_BACKGROUND) < MIN_CONTRAST) {
    [r, g, b] = [r, g, b].map((c) => Math.floor(c * 0.95));
    out = `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
  }
  return out;
}

/** Variáveis CSS da marca a partir da configuração da agência. Nunca lança erro. */
export function brandCssVars(
  agency: Pick<Agency, "primary_color" | "secondary_color">,
): BrandCssVars {
  const primary = normalizeHex(agency.primary_color) ?? DEFAULT_PRIMARY;
  const secondary = normalizeHex(agency.secondary_color) ?? DEFAULT_SECONDARY;
  return {
    "--brand-primary": primary,
    "--brand-secondary": secondary,
    "--brand-primary-contrast": textOn(primary),
    "--brand-secondary-contrast": textOn(secondary),
    "--brand-text": readableOnLight(primary),
    "--brand-secondary-text": readableOnLight(secondary),
  };
}
