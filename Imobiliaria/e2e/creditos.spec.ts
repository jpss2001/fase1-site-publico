/**
 * E2E dos créditos das fotos de terceiros (licenças CC exigem autor e licença visíveis):
 * crédito da foto na galeria, crédito da foto do topo da home, página /creditos e o link
 * no rodapé (que só aparece quando existe alguma foto com crédito).
 * Requisito: RF-19.
 */
import { expect, test } from "@playwright/test";
import { admin } from "./fixtures";

test.describe("créditos das fotos", () => {
  test("galeria mostra o crédito da foto exibida, com link para a origem", async ({ page }) => {
    const { data } = await admin
      .from("properties")
      .select("slug, property_photos!inner(credit)")
      .eq("published", true)
      .not("property_photos.credit", "is", null)
      .limit(1)
      .single();
    await page.goto(`/imoveis/${data!.slug}`);
    const credit = page.getByTestId("photo-credit");
    await expect(credit).toContainText(/Foto: .+, CC/);
    await expect(credit.getByRole("link")).toHaveAttribute("href", /^https:\/\/commons\.wikimedia\.org\//);
  });

  test("foto do topo da home tem crédito", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("hero-credit")).toContainText(/Foto: .+, CC/);
  });

  test("rodapé leva à página de créditos, que lista autores e licenças", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("link", { name: "Créditos das fotos" }).click();
    await expect(page).toHaveURL(/\/creditos$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Créditos das fotos");
    const items = page.getByTestId("credit-item");
    expect(await items.count()).toBeGreaterThan(3);
    await expect(items.first().getByRole("link")).toHaveAttribute("href", /^https:\/\//);
  });
});
