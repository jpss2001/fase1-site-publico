/**
 * E2E de lançamentos: lista com tipo e entrega prevista, página do empreendimento
 * só com unidades publicadas, 404 para inexistente/não publicado.
 * Requisito: RF-12. Caso de uso: UC-05.
 */
import { expect, test } from "@playwright/test";
import { admin, AGENCY_SLUG, revalidate } from "./fixtures";

test.describe("lançamentos", () => {
  test("lista os 3 empreendimentos com tipo e previsão de entrega", async ({ page }) => {
    await page.goto("/lancamentos");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lançamentos");
    const cards = page.getByTestId("development-card");
    await expect(cards).toHaveCount(3);
    const horizonte = cards.filter({ hasText: "Residencial Horizonte" });
    await expect(horizonte.getByText("Residencial", { exact: true })).toBeVisible();
    await expect(horizonte.getByTestId("delivery")).toHaveText("Entrega prevista: jun/2028");
    await expect(cards.filter({ hasText: "Centro Empresarial Atlântico" }).getByText("Comercial", { exact: true })).toBeVisible();
  });

  test("página do empreendimento lista só unidades publicadas", async ({ page }) => {
    const { data: dev } = await admin.from("developments").select("id").eq("slug", "residencial-horizonte").single();
    const { data: units } = await admin.from("properties").select("title, published").eq("development_id", dev!.id);
    const hidden = units!.filter((u) => !u.published);
    const visible = units!.filter((u) => u.published);
    expect(hidden.length).toBeGreaterThan(0);

    const res = await page.goto("/lancamentos/residencial-horizonte");
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Residencial Horizonte");
    await expect(page.getByText("Entrega prevista: jun/2028")).toBeVisible();
    await expect(page.getByTestId("property-card")).toHaveCount(visible.length);
    for (const u of hidden) await expect(page.getByText(u.title)).toHaveCount(0);
  });

  test("card da lista leva à página do empreendimento", async ({ page }) => {
    await page.goto("/lancamentos");
    await page.getByTestId("development-card").filter({ hasText: "Jardim das Águas" }).getByRole("link").click();
    await expect(page).toHaveURL(/\/lancamentos\/jardim-das-aguas$/);
  });

  test("empreendimento inexistente → 404", async ({ page }) => {
    const res = await page.goto("/lancamentos/nao-existe-xyz");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("Empreendimento não encontrado")).toBeVisible();
  });

  test("empreendimento não publicado → 404 e some da lista", async ({ page, baseURL }) => {
    const { data: agency } = await admin.from("agencies").select("id").eq("slug", AGENCY_SLUG).single();
    await admin.from("developments").delete().eq("slug", "e2e-oculto");
    const ins = await admin.from("developments").insert({
      agency_id: agency!.id,
      slug: "e2e-oculto",
      name: "Empreendimento Oculto E2E",
      kind: "residencial",
      published: false,
    });
    if (ins.error) throw ins.error;
    try {
      await revalidate(baseURL!);
      const res = await page.goto("/lancamentos/e2e-oculto");
      expect(res?.status()).toBe(404);
      await expect(page.getByText("Empreendimento Oculto E2E")).toHaveCount(0);
      await page.goto("/lancamentos");
      await expect(page.getByTestId("development-card")).toHaveCount(3);
    } finally {
      await admin.from("developments").delete().eq("slug", "e2e-oculto");
      await revalidate(baseURL!);
    }
  });
});
