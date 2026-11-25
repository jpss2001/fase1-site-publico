/**
 * E2E da página do imóvel: dados, galeria, mapa aproximado, WhatsApp com o título,
 * placeholder sem fotos, 404 real para não publicado/inexistente, link do empreendimento.
 * Requisitos: RF-08 a RF-11, RNF-02. Caso de uso: UC-04.
 */
import { expect, test } from "@playwright/test";
import { admin, AGENCY_SLUG } from "./fixtures";

type Row = { slug: string; title: string; development_id: string | null; property_photos: { id: string }[] };

let withPhotos: Row;
let withoutPhotos: Row;
let unpublished: Row;
let unit: Row & { developments: { slug: string } | null };

test.beforeAll(async () => {
  const { data: agency } = await admin.from("agencies").select("id").eq("slug", AGENCY_SLUG).single();
  const { data, error } = await admin
    .from("properties")
    .select("slug, title, published, development_id, lat, property_photos(id), developments(slug)")
    .eq("agency_id", agency!.id);
  if (error) throw error;
  const rows = data as unknown as (Row & { published: boolean; lat: number | null; developments: { slug: string } | null })[];
  withPhotos = rows.find((r) => r.published && r.property_photos.length > 1 && !r.development_id && r.lat !== null)!;
  withoutPhotos = rows.find((r) => r.published && r.property_photos.length === 0)!;
  unpublished = rows.find((r) => !r.published)!;
  unit = rows.find((r) => r.published && r.development_id && r.developments)!;
});

test.describe("página do imóvel", () => {
  test("imóvel publicado mostra título, preço, características, galeria e WhatsApp", async ({ page }) => {
    const res = await page.goto(`/imoveis/${withPhotos.slug}`);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(withPhotos.title);
    await expect(page.getByTestId("detail-price")).toHaveText(/^R\$\s?[\d.]+,\d{2}$/);
    await expect(page.getByTestId("features")).toContainText("m²");
    const gallery = page.getByTestId("gallery");
    await expect(gallery.getByRole("img").first()).toHaveAttribute("src", /property-photos/);
    await expect(gallery.getByRole("button", { name: /Foto 2/ })).toBeVisible();

    const wa = page.getByTestId("property-whatsapp");
    await expect(wa).toHaveAttribute("href", /^https:\/\/wa\.me\/5519999990000\?text=/);
    const href = (await wa.getAttribute("href"))!;
    expect(decodeURIComponent(href.split("?text=")[1])).toContain(withPhotos.title);
  });

  test("galeria troca a foto principal ao clicar na miniatura", async ({ page }) => {
    await page.goto(`/imoveis/${withPhotos.slug}`);
    const main = page.getByTestId("gallery-main");
    const first = await main.getAttribute("src");
    await page.getByTestId("gallery").getByRole("button", { name: /Foto 2/ }).click();
    await expect(main).not.toHaveAttribute("src", first!);
  });

  test("mostra mapa aproximado quando há coordenadas", async ({ page }) => {
    await page.goto(`/imoveis/${withPhotos.slug}`);
    await expect(page.getByTestId("property-map")).toBeVisible();
    await expect(page.getByText("Localização aproximada")).toBeVisible();
  });

  test("imóvel sem fotos mostra a imagem padrão", async ({ page }) => {
    await page.goto(`/imoveis/${withoutPhotos.slug}`);
    await expect(page.getByTestId("gallery-main")).toHaveAttribute("src", "/placeholder-imovel.svg");
  });

  test("imóvel não publicado → 404 sem vazar dados", async ({ page }) => {
    const res = await page.goto(`/imoveis/${unpublished.slug}`);
    expect(res?.status()).toBe(404);
    await expect(page.getByText(unpublished.title)).toHaveCount(0);
    await expect(page.getByText("Imóvel não encontrado")).toBeVisible();
  });

  test("slug inexistente → 404", async ({ page }) => {
    const res = await page.goto("/imoveis/nao-existe-xyz-123");
    expect(res?.status()).toBe(404);
  });

  test("unidade de empreendimento linka para o lançamento", async ({ page }) => {
    await page.goto(`/imoveis/${unit.slug}`);
    await expect(page.getByRole("link", { name: /Ver empreendimento/ })).toHaveAttribute(
      "href",
      `/lancamentos/${unit.developments!.slug}`,
    );
  });

  test("botão 'Agendar visita' não aparece na fase 1", async ({ page }) => {
    await page.goto(`/imoveis/${withPhotos.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Agendar visita")).toHaveCount(0);
  });

  test("card da busca leva à página do imóvel", async ({ page }) => {
    await page.goto("/imoveis");
    const card = page.getByTestId("property-card").first();
    const title = await card.getByRole("heading").textContent();
    await card.getByRole("link").click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title!);
  });
});
