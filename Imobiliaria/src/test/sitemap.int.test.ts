/**
 * Testes do sitemap: inclui publicados, exclui não publicados, URLs absolutas.
 */
import { beforeAll, describe, expect, test } from "vitest";
import { buildSitemap } from "@/lib/seo/sitemap";
import { createAdminClient } from "@/lib/supabase/admin";

const admin = createAdminClient();
let urls: string[] = [];
let published: string[] = [];
let unpublished: string[] = [];
const SITE = "https://www.exemplo-imobiliaria.com.br";

beforeAll(async () => {
  process.env.NEXT_PUBLIC_SITE_URL = `${SITE}/`;
  const entries = await buildSitemap();
  urls = entries.map((e) => e.url);
  const { data: agency } = await admin.from("agencies").select("id").eq("slug", process.env.AGENCY_SLUG!).single();
  const { data } = await admin.from("properties").select("slug, published").eq("agency_id", agency!.id);
  published = data!.filter((p) => p.published).map((p) => p.slug);
  unpublished = data!.filter((p) => !p.published).map((p) => p.slug);
});

describe("sitemap", () => {
  test("contém todos os imóveis publicados", () => {
    for (const slug of published) expect(urls).toContain(`${SITE}/imoveis/${slug}`);
  });

  test("não contém imóveis não publicados", () => {
    expect(unpublished.length).toBeGreaterThan(0);
    for (const slug of unpublished) expect(urls).not.toContain(`${SITE}/imoveis/${slug}`);
  });

  test("contém lançamentos publicados e páginas fixas", () => {
    expect(urls).toContain(`${SITE}/lancamentos/residencial-horizonte`);
    for (const path of ["", "/imoveis", "/lancamentos", "/sobre", "/contato", "/privacidade", "/termos"]) {
      expect(urls).toContain(`${SITE}${path}`);
    }
  });

  test("todas as URLs são absolutas com NEXT_PUBLIC_SITE_URL (sem barra dupla)", () => {
    for (const u of urls) {
      expect(u.startsWith(SITE)).toBe(true);
      expect(u.slice(SITE.length)).not.toContain("//");
    }
  });

  test("não há URLs repetidas", () => {
    expect(new Set(urls).size).toBe(urls.length);
  });
});
