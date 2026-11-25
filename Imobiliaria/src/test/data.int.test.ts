/**
 * Testes de integração da camada de dados contra o Supabase local com o seed:
 * filtros, ordenação, paginação, página além da última, não publicados, agência, empreendimentos.
 */
import { beforeAll, describe, expect, test } from "vitest";
import { parseFilters } from "@/lib/search/filters";
import { listCities, listFeatured, getPropertyBySlug, searchProperties } from "@/lib/data/properties";
import { listPhotoCredits } from "@/lib/data/photos";
import { getAgency } from "@/lib/data/agency";
import { getDevelopmentBySlug, listDevelopments } from "@/lib/data/developments";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPublishedSlug } from "@/lib/data/slugs";

const admin = createAdminClient();
let unpublishedSlug = "";
let publishedSlug = "";

beforeAll(async () => {
  const agency = await admin.from("agencies").select("id").eq("slug", process.env.AGENCY_SLUG!).single();
  const unpub = await admin
    .from("properties")
    .select("slug")
    .eq("agency_id", agency.data!.id)
    .eq("published", false)
    .limit(1)
    .single();
  unpublishedSlug = unpub.data!.slug;
  const pub = await admin
    .from("properties")
    .select("slug")
    .eq("agency_id", agency.data!.id)
    .eq("published", true)
    .not("development_id", "is", null)
    .limit(1)
    .single();
  publishedSlug = pub.data!.slug;
});

describe("searchProperties", () => {
  test("sem filtros: 12 por página e total de publicados", async () => {
    const r = await searchProperties(parseFilters({}));
    expect(r.items).toHaveLength(12);
    expect(r.total).toBeGreaterThan(150);
    expect(r.totalPaginas).toBe(Math.ceil(r.total / 12));
    expect(r.pagina).toBe(1);
  });

  test("filtro por cidade retorna só aquela cidade", async () => {
    const r = await searchProperties(parseFilters({ cidade: "Sorocaba" }));
    expect(r.total).toBeGreaterThan(0);
    expect(r.items.every((p) => p.city === "Sorocaba")).toBe(true);
  });

  test("filtro por bairro e tipo", async () => {
    const r = await searchProperties(parseFilters({ cidade: "Campinas", bairro: "Taquaral", tipo: "apartamento" }));
    expect(r.items.every((p) => p.neighborhood === "Taquaral" && p.type === "apartamento")).toBe(true);
  });

  test("precoMin/precoMax respeitados", async () => {
    const r = await searchProperties(parseFilters({ precoMin: "300000", precoMax: "700000" }));
    expect(r.total).toBeGreaterThan(0);
    expect(r.items.every((p) => p.price >= 300000 && p.price <= 700000)).toBe(true);
  });

  test("quartos: 3 retorna só ≥ 3", async () => {
    const r = await searchProperties(parseFilters({ quartos: "3" }));
    expect(r.total).toBeGreaterThan(0);
    expect(r.items.every((p) => p.bedrooms >= 3)).toBe(true);
  });

  test("área mínima respeitada", async () => {
    const r = await searchProperties(parseFilters({ areaMin: "200" }));
    expect(r.items.every((p) => (p.area_m2 ?? 0) >= 200)).toBe(true);
  });

  test("ordem preco_asc é crescente", async () => {
    const r = await searchProperties(parseFilters({ ordem: "preco_asc" }));
    const prices = r.items.map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test("páginas não se repetem", async () => {
    const p1 = await searchProperties(parseFilters({ pagina: "1" }));
    const p2 = await searchProperties(parseFilters({ pagina: "2" }));
    const slugs1 = new Set(p1.items.map((p) => p.slug));
    expect(p2.items.some((p) => slugs1.has(p.slug))).toBe(false);
  });

  test("pagina 999 → items vazio com total correto", async () => {
    const all = await searchProperties(parseFilters({}));
    const r = await searchProperties(parseFilters({ pagina: "999" }));
    expect(r.items).toEqual([]);
    expect(r.total).toBe(all.total);
  });

  test("nunca traz não publicados", async () => {
    const r = await searchProperties(parseFilters({ cidade: "Campinas" }));
    expect(r.items.some((p) => p.slug === unpublishedSlug)).toBe(false);
  });

  test("cards têm coverUrl pública ou null", async () => {
    const r = await searchProperties(parseFilters({}));
    for (const p of r.items) {
      if (p.coverUrl !== null) expect(p.coverUrl).toMatch(/^https?:\/\/.+\/property-photos\/demo\/.+\.jpg$/);
    }
  });
});

describe("cards: crédito da capa", () => {
  test("card com foto traz coverCredit; sem foto, null", async () => {
    const r = await searchProperties(parseFilters({}));
    for (const p of r.items) {
      if (p.coverUrl) expect(p.coverCredit).toMatch(/\S/);
      else expect(p.coverCredit).toBeNull();
    }
  });
});

describe("listPhotoCredits", () => {
  test("lista créditos distintos das fotos publicadas, com link", async () => {
    const credits = await listPhotoCredits();
    expect(credits.length).toBeGreaterThan(0);
    const keys = credits.map((c) => `${c.credit}|${c.url}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const c of credits) expect(c.url).toMatch(/^https:\/\//);
  });

  test("inclui o crédito da foto do topo da agência", async () => {
    const agency = await getAgency();
    const credits = await listPhotoCredits();
    expect(agency.hero_image_credit).toBeTruthy();
    expect(credits.map((c) => c.credit)).toContain(agency.hero_image_credit);
  });
});

describe("getPropertyBySlug", () => {
  test("publicado retorna detalhe com fotos e empreendimento", async () => {
    const p = await getPropertyBySlug(publishedSlug);
    expect(p).not.toBeNull();
    expect(p!.photos.length).toBeGreaterThan(0);
    expect(p!.photos[0].url).toMatch(/property-photos/);
    expect(p!.development).toMatchObject({ slug: expect.any(String), name: expect.any(String) });
  });

  test("fotos trazem o crédito (autor/licença) e o link da origem", async () => {
    const p = await getPropertyBySlug(publishedSlug);
    expect(p!.photos[0]).toMatchObject({
      credit: expect.stringMatching(/\S/),
      creditUrl: expect.stringMatching(/^https:\/\//),
    });
  });

  test("não publicado → null", async () => {
    expect(await getPropertyBySlug(unpublishedSlug)).toBeNull();
  });

  test("inexistente → null", async () => {
    expect(await getPropertyBySlug("nao-existe-xyz")).toBeNull();
  });
});

describe("getAgency com AGENCY_SLUG inexistente (revisão final)", () => {
  const env = process.env as Record<string, string | undefined>;
  const original = { slug: env.AGENCY_SLUG, nodeEnv: env.NODE_ENV };
  const restore = () => {
    env.AGENCY_SLUG = original.slug;
    env.NODE_ENV = original.nodeEnv;
  };

  test("em desenvolvimento usa a agência neutra", async () => {
    env.AGENCY_SLUG = "slug-que-nao-existe";
    env.NODE_ENV = "development";
    try {
      const a = await getAgency();
      expect(a.name).toBe("Imobiliária");
    } finally {
      restore();
    }
  });

  test("em produção falha com mensagem clara (evita publicar site vazio)", async () => {
    env.AGENCY_SLUG = "slug-que-nao-existe";
    env.NODE_ENV = "production";
    try {
      await expect(getAgency()).rejects.toThrow(/AGENCY_SLUG.*slug-que-nao-existe/);
    } finally {
      restore();
    }
  });
});

describe("isPublishedSlug (usado pelo proxy para responder 404)", () => {
  test("imóvel publicado → true; não publicado/inexistente → false", async () => {
    expect(await isPublishedSlug("property", publishedSlug)).toBe(true);
    expect(await isPublishedSlug("property", unpublishedSlug)).toBe(false);
    expect(await isPublishedSlug("property", "nao-existe-xyz")).toBe(false);
  });

  test("empreendimento publicado → true; inexistente → false", async () => {
    expect(await isPublishedSlug("development", "residencial-horizonte")).toBe(true);
    expect(await isPublishedSlug("development", "nao-existe")).toBe(false);
  });
});

describe("destaques, cidades, agência, empreendimentos", () => {
  test("listFeatured só traz publicados em destaque", async () => {
    const items = await listFeatured();
    expect(items.length).toBeGreaterThan(0);
    expect(items.length).toBeLessThanOrEqual(8);
    expect(items.some((p) => p.slug === unpublishedSlug)).toBe(false);
  });

  test("listCities agrupa bairros por cidade", async () => {
    const cities = await listCities();
    expect(cities.map((c) => c.city).sort()).toEqual(["Campinas", "Ribeirão Preto", "Sorocaba"]);
    const campinas = cities.find((c) => c.city === "Campinas")!;
    expect(campinas.neighborhoods.length).toBeGreaterThanOrEqual(4);
    expect(new Set(campinas.neighborhoods).size).toBe(campinas.neighborhoods.length);
  });

  test("getAgency retorna a agência configurada", async () => {
    const a = await getAgency();
    expect(a.name).toBe("Imobiliária Demonstração");
    expect(a.slug).toBe(process.env.AGENCY_SLUG);
  });

  test("listDevelopments e getDevelopmentBySlug", async () => {
    const devs = await listDevelopments();
    expect(devs).toHaveLength(3);
    const d = await getDevelopmentBySlug("residencial-horizonte");
    expect(d).not.toBeNull();
    expect(d!.units.length).toBe(5); // 6 unidades, 1 não publicada
    expect(await getDevelopmentBySlug("nao-existe")).toBeNull();
  });
});
