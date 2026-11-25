/**
 * E2E da home: nome da agência, destaques, lançamentos, busca rápida,
 * botão de WhatsApp (some sem número), logo (nome em texto quando não há logo),
 * título com cidades/total e a seção "Onde atuamos".
 * Requisitos: RF-01, RF-02, RF-14, RF-15. Casos de uso: UC-01, UC-02.
 */
import { expect, test } from "@playwright/test";
import { patchAgency } from "./fixtures";

test.describe("home", () => {
  test("mostra o nome da agência, destaques e lançamentos", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("banner").getByText("Imobiliária Demonstração")).toBeVisible();
    await expect(page.getByTestId("featured").getByTestId("property-card").first()).toBeVisible();
    await expect(page.getByTestId("developments").getByRole("link").first()).toBeVisible();
  });

  test("título do topo cita as cidades e o total de imóveis publicados", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Imóveis à venda em .*Campinas/);
    await expect(page.getByText(/\d+ imóveis publicados/)).toBeVisible();
  });

  test("'Onde atuamos' leva à busca filtrada pela cidade", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("cities").getByRole("link", { name: /Sorocaba/ }).click();
    await expect(page).toHaveURL(/\/imoveis\?cidade=Sorocaba$/);
  });

  test("busca rápida com cidade leva a /imoveis?cidade=...", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Cidade").selectOption("Sorocaba");
    await page.getByRole("button", { name: "Buscar" }).click();
    await expect(page).toHaveURL(/\/imoveis\?cidade=Sorocaba$/);
  });

  test("bairro depende da cidade escolhida", async ({ page }) => {
    await page.goto("/");
    const bairro = page.getByLabel("Bairro");
    await expect(bairro).toBeDisabled();
    await page.getByLabel("Cidade").selectOption("Sorocaba");
    await expect(bairro).toBeEnabled();
    await expect(bairro.locator("option", { hasText: "Campolim" })).toHaveCount(1);
    await expect(bairro.locator("option", { hasText: "Cambuí" })).toHaveCount(0);
  });

  test("botão de WhatsApp aparece com o número configurado", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("whatsapp-button")).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/5519999990000/,
    );
  });

  test("sem WhatsApp configurado o botão não aparece", async ({ page, baseURL }) => {
    const restore = await patchAgency(baseURL!, { whatsapp: null });
    try {
      await page.goto("/");
      await expect(page.getByRole("banner").getByText("Imobiliária Demonstração")).toBeVisible();
      await expect(page.getByTestId("whatsapp-button")).toHaveCount(0);
    } finally {
      await restore();
    }
  });

  test("sem logo aparece o nome em texto; com logo aparece a imagem", async ({ page, baseURL }) => {
    await page.goto("/");
    await expect(page.getByRole("banner").getByRole("img")).toHaveCount(0);

    const restore = await patchAgency(baseURL!, { logo_url: "/placeholder-imovel.svg" });
    try {
      await page.goto("/");
      await expect(
        page.getByRole("banner").getByRole("img", { name: "Imobiliária Demonstração" }),
      ).toBeVisible();
    } finally {
      await restore();
    }
  });
});
