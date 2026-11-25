/**
 * E2E das páginas institucionais (sobre, contato, privacidade, termos), canais de
 * contato condicionais, links do rodapé, robots.txt e sitemap.xml.
 * Requisitos: RF-13, RF-14, RF-16. Casos de uso: UC-06, UC-07.
 */
import { expect, test } from "@playwright/test";
import { patchAgency } from "./fixtures";

const PAGES = [
  { path: "/sobre", heading: "Sobre nós" },
  { path: "/contato", heading: "Contato" },
  { path: "/privacidade", heading: "Política de privacidade" },
  { path: "/termos", heading: "Termos de uso" },
];

test.describe("páginas institucionais", () => {
  for (const p of PAGES) {
    test(`${p.path} carrega`, async ({ page }) => {
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.heading);
    });
  }

  test("privacidade contém o nome da agência e cita a LGPD", async ({ page }) => {
    await page.goto("/privacidade");
    await expect(page.getByRole("main")).toContainText("Imobiliária Demonstração");
    await expect(page.getByRole("main")).toContainText("LGPD");
  });

  test("contato mostra todos os canais configurados", async ({ page }) => {
    await page.goto("/contato");
    const main = page.getByRole("main");
    for (const id of ["contact-phone", "contact-whatsapp", "contact-email", "contact-address"]) {
      await expect(main.getByTestId(id)).toBeVisible();
    }
  });

  test("contato mostra apenas os canais configurados", async ({ page, baseURL }) => {
    const restore = await patchAgency(baseURL!, { email: null, address: null });
    try {
      await page.goto("/contato");
      const main = page.getByRole("main");
      await expect(main.getByTestId("contact-phone")).toBeVisible();
      await expect(main.getByTestId("contact-email")).toHaveCount(0);
      await expect(main.getByTestId("contact-address")).toHaveCount(0);
    } finally {
      await restore();
    }
  });

  test("footer linka as 4 páginas", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    for (const p of PAGES) {
      await expect(footer.locator(`a[href="${p.path}"]`)).toHaveCount(1);
    }
  });

  test("robots.txt aponta para o sitemap e sitemap.xml lista imóveis", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toMatch(/<loc>https?:\/\/[^<]+\/imoveis\/[^<]+<\/loc>/);
  });
});
