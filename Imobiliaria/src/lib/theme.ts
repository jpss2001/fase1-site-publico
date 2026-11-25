import type { Agency } from "@/lib/types";

/** Cores padrão do modelo (ver docs/superpowers/specs/2026-11-25-identidade-visual.md). */
export const DEFAULT_PRIMARY = "#1f5f4a";
export const DEFAULT_SECONDARY = "#5b3f8c";

const LIGHT_TEXT = "#ffffff";
const DARK_TEXT = "#111111";

export type BrandCssVars = Record<
  "--brand-primary" | "--brand-secondary" | "--brand-primary-contrast",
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

function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** Razão de contraste WCAG entre duas cores hex. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(normalizeHex(a) ?? "#000000");
  const lb = luminance(normalizeHex(b) ?? "#000000");
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Variáveis CSS da marca a partir da configuração da agência. */
export function brandCssVars(
  agency: Pick<Agency, "primary_color" | "secondary_color">,
): BrandCssVars {
  const primary = normalizeHex(agency.primary_color) ?? DEFAULT_PRIMARY;
  const secondary = normalizeHex(agency.secondary_color) ?? DEFAULT_SECONDARY;
  const contrast =
    contrastRatio(primary, LIGHT_TEXT) >= contrastRatio(primary, DARK_TEXT) ? LIGHT_TEXT : DARK_TEXT;
  return {
    "--brand-primary": primary,
    "--brand-secondary": secondary,
    "--brand-primary-contrast": contrast,
  };
}
