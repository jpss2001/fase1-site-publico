/**
 * E2E do modo escuro e da foto do topo configurável.
 * - Abre no modo do sistema do visitante; o botão sol/lua troca e a escolha fica lembrada.
 * - A foto do topo da home vem de agencies.hero_image_url; sem ela, usa a capa de um destaque.
 * Requisitos: RF-15, RF-20, RF-21.
 */
import { expect, test } from "@playwright/test";
import { patchAgency } from "./fixtures";

const html = (page: import("@playwright/test").Page) => page.locator("html");

test.describe("modo escuro", () => {
  test("segue o sistema: escuro quando o sistema é escuro", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "dark" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
    await ctx.close();
  });

  test("segue o sistema: claro quando o sistema é claro", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "light" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(html(page)).not.toHaveClass(/(^|\s)dark(\s|$)/);
    await ctx.close();
  });

  test("botão troca o modo, muda o fundo e a escolha sobrevive ao recarregar", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "light" });
    const page = await ctx.newPage();
    await page.goto("/imoveis");
    const bgBefore = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

    await page.getByRole("button", { name: "Ativar modo escuro" }).click();
    await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
    const bgAfter = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bgAfter).not.toBe(bgBefore);

    await page.reload();
    await expect(html(page)).toHaveClass(/(^|\s)dark(\s|$)/);
    await page.getByRole("button", { name: "Ativar modo claro" }).click();
    await expect(html(page)).not.toHaveClass(/(^|\s)dark(\s|$)/);
    await ctx.close();
  });
});

test.describe("foto do topo configurável", () => {
  test("usa a foto configurada na imobiliária, com crédito", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("hero-image")).toHaveAttribute("src", /property-photos\/agency\//);
    await expect(page.getByTestId("hero-credit")).toContainText(/Foto: .+, CC/);
  });

  test("sem foto configurada, usa a capa de um destaque", async ({ page, baseURL }) => {
    const restore = await patchAgency(baseURL!, {
      hero_image_url: null,
      hero_image_credit: null,
      hero_image_credit_url: null,
    });
    try {
      await page.goto("/");
      await expect(page.getByTestId("hero-image")).toHaveAttribute("src", /property-photos\/demo\//);
    } finally {
      await restore();
    }
  });
});
