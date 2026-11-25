/**
 * E2E da busca /imoveis: filtros na URL, recarregar mantém filtros, bairro dependente
 * da cidade, ordenação, paginação, estado vazio e URLs inválidas/absurdas (nunca erro).
 * Requisitos: RF-03 a RF-07, RNF-05. Casos de uso: UC-02, UC-03.
 */
import { expect, test, type Page } from "@playwright/test";

const parsePrice = (s: string) => Number(s.replace(/[^\d,]/g, "").replace(",", "."));

/** Espera o conteúdo em streaming (Suspense) chegar antes de ler os cards. */
async function ready(page: Page) {
  await expect(page.getByTestId("result-count")).toBeVisible();
}

async function cardPrices(page: Page) {
  await ready(page);
  const texts = await page.getByTestId("property-card").getByTestId("property-price").allTextContents();
  return texts.map(parsePrice);
}

async function cardTitles(page: Page) {
  await ready(page);
  return page.getByTestId("property-card").getByRole("heading").allTextContents();
}

async function totalFound(page: Page) {
  await ready(page);
  const text = await page.getByTestId("result-count").textContent();
  return Number((text ?? "").replace(/\D/g, ""));
}

test.describe("busca /imoveis", () => {
  test("aplicar cidade + preço máximo filtra e reflete na URL", async ({ page }) => {
    await page.goto("/imoveis");
    await page.getByLabel("Cidade", { exact: true }).selectOption("Campinas");
    await page.getByLabel("Preço máximo", { exact: true }).fill("800000");
    await page.getByRole("button", { name: "Aplicar filtros" }).click();

    await expect(page).toHaveURL(/cidade=Campinas/);
    await expect(page).toHaveURL(/precoMax=800000/);
    const prices = await cardPrices(page);
    expect(prices.length).toBeGreaterThan(0);
    for (const p of prices) expect(p).toBeLessThanOrEqual(800000);
    for (const t of await page.getByTestId("property-card").getByText(/, Campinas$/).allTextContents()) {
      expect(t).toMatch(/Campinas$/);
    }
    await expect(page.getByTestId("property-card").getByText(/, (Sorocaba|Ribeirão Preto)$/)).toHaveCount(0);
  });

  test("recarregar a URL copiada mantém filtros e resultados", async ({ page }) => {
    await page.goto("/imoveis?cidade=Campinas&precoMax=800000");
    const titles = await cardTitles(page);
    await page.goto("/imoveis?cidade=Campinas&precoMax=800000");
    await expect(page.getByLabel("Cidade", { exact: true })).toHaveValue("Campinas");
    await expect(page.getByLabel("Preço máximo", { exact: true })).toHaveValue("800000");
    expect(await cardTitles(page)).toEqual(titles);
  });

  test("bairro depende da cidade", async ({ page }) => {
    await page.goto("/imoveis?cidade=Sorocaba");
    const bairro = page.getByLabel("Bairro", { exact: true });
    await expect(bairro.locator("option", { hasText: "Campolim" })).toHaveCount(1);
    await expect(bairro.locator("option", { hasText: "Cambuí" })).toHaveCount(0);
  });

  test("ordenar por menor preço", async ({ page }) => {
    await page.goto("/imoveis");
    await page.getByLabel("Ordenar por", { exact: true }).selectOption("preco_asc");
    await expect(page).toHaveURL(/ordem=preco_asc/);
    const prices = await cardPrices(page);
    expect(prices[0]).toBe(Math.min(...prices));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test("paginação: página 2 mostra outros imóveis; total exibido", async ({ page }) => {
    await page.goto("/imoveis");
    const total = await totalFound(page);
    expect(total).toBeGreaterThan(12);
    await expect(page.getByTestId("result-count")).toHaveText(`${total.toLocaleString("pt-BR")} imóveis encontrados`);
    const p1 = await cardTitles(page);
    expect(p1).toHaveLength(12);

    await page.getByRole("link", { name: "Próxima página" }).click();
    await expect(page).toHaveURL(/pagina=2/);
    const p2 = await cardTitles(page);
    expect(p2.length).toBeGreaterThan(0);
    expect(p2.some((t) => p1.includes(t) && p1.indexOf(t) === p2.indexOf(t))).toBe(false);
    expect(await totalFound(page)).toBe(total);
  });

  test("página além da última mostra estado vazio com 'Limpar filtros'", async ({ page }) => {
    await page.goto("/imoveis?pagina=999");
    await expect(page.getByText("Nenhum imóvel encontrado")).toBeVisible();
    await expect(page.getByRole("link", { name: "Limpar filtros" }).first()).toHaveAttribute("href", "/imoveis");
  });

  test("filtros sem resultado mostram estado vazio", async ({ page }) => {
    await page.goto("/imoveis?precoMin=999000000");
    await expect(page.getByText("Nenhum imóvel encontrado")).toBeVisible();
    await expect(page.getByTestId("property-card")).toHaveCount(0);
  });

  test("parâmetros inválidos são ignorados (200, resultados sem filtro)", async ({ page }) => {
    await page.goto("/imoveis");
    const total = await totalFound(page);
    const res = await page.goto("/imoveis?precoMin=abc&tipo=xyz&pagina=-3");
    expect(res?.status()).toBe(200);
    expect(await totalFound(page)).toBe(total);
    await expect(page.getByTestId("property-card")).toHaveCount(12);
  });

  test("números absurdos na URL não derrubam a página (revisão final)", async ({ page }) => {
    for (const q of ["quartos=10000000000", "banheiros=1e21", "pagina=1e18", "precoMax=1e15"]) {
      const res = await page.goto(`/imoveis?${q}`);
      expect(res?.status(), q).toBe(200);
      await expect(page.getByTestId("result-count"), q).toBeVisible();
    }
  });

  test("título da página reflete cidade e tipo", async ({ page }) => {
    await page.goto("/imoveis?cidade=Sorocaba&tipo=casa");
    await expect(page).toHaveTitle(/Casas à venda em Sorocaba/);
  });
});
