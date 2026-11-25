/**
 * Testes do script de demonstração: idempotente (rodar 2x não duplica) e cobre os
 * casos que a interface precisa exibir (não publicado, sem fotos, unidade de empreendimento).
 */
import { spawnSync } from "node:child_process";
import { beforeAll, describe, expect, test } from "vitest";
import { createAdminClient } from "@/lib/supabase/admin";

const admin = createAdminClient();
const slug = process.env.AGENCY_SLUG ?? "demo";

function runSeed() {
  const r = spawnSync("npm", ["run", "seed"], { shell: true, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`seed falhou:\n${r.stdout}\n${r.stderr}`);
}

async function agencyId() {
  const { data, error } = await admin.from("agencies").select("id").eq("slug", slug).single();
  if (error) throw error;
  return data.id;
}

async function countProperties(id: string) {
  const { count, error } = await admin
    .from("properties")
    .select("id", { count: "exact", head: true })
    .eq("agency_id", id);
  if (error) throw error;
  return count ?? 0;
}

let firstCount = 0;
let secondCount = 0;
let id = "";

beforeAll(async () => {
  runSeed();
  id = await agencyId();
  firstCount = await countProperties(id);
  runSeed();
  secondCount = await countProperties(id);
}, 300_000);

describe("seed de demonstração", () => {
  test("é idempotente e cria ~200 imóveis", () => {
    expect(firstCount).toBe(secondCount);
    expect(firstCount).toBeGreaterThanOrEqual(180);
  });

  test("agência demo tem nome de demonstração", async () => {
    const { data } = await admin.from("agencies").select("name").eq("id", id).single();
    expect(data!.name).toBe("Imobiliária Demonstração");
  });

  test("existe imóvel não publicado", async () => {
    const { count } = await admin
      .from("properties")
      .select("id", { count: "exact", head: true })
      .eq("agency_id", id)
      .eq("published", false);
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test("existe imóvel publicado sem fotos", async () => {
    const { data } = await admin
      .from("properties")
      .select("id, property_photos(id)")
      .eq("agency_id", id)
      .eq("published", true);
    const semFotos = (data ?? []).filter((p) => p.property_photos.length === 0);
    expect(semFotos.length).toBeGreaterThanOrEqual(1);
  });

  test("toda foto de demonstração tem crédito e link de origem (licença livre)", async () => {
    const { data, error } = await admin
      .from("property_photos")
      .select("credit, credit_url")
      .eq("agency_id", id);
    expect(error).toBeNull();
    expect(data!.length).toBeGreaterThan(0);
    for (const f of data!) {
      expect(f.credit).toMatch(/CC|domínio público/i);
      expect(f.credit_url).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
    }
  });

  test("agência demo tem foto de topo própria, com crédito e origem", async () => {
    const { data } = await admin
      .from("agencies")
      .select("hero_image_url, hero_image_credit, hero_image_credit_url")
      .eq("id", id)
      .single();
    expect(data!.hero_image_url).toMatch(/\/property-photos\/agency\/.+\.jpg$/);
    expect(data!.hero_image_credit).toMatch(/CC|domínio público/i);
    expect(data!.hero_image_credit_url).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
  });

  test("existe unidade ligada a empreendimento", async () => {
    const { count } = await admin
      .from("properties")
      .select("id", { count: "exact", head: true })
      .eq("agency_id", id)
      .not("development_id", "is", null);
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test("3 empreendimentos (2 residenciais, 1 comercial) e ~8 destaques", async () => {
    const { data: devs } = await admin.from("developments").select("kind").eq("agency_id", id);
    expect(devs).toHaveLength(3);
    expect(devs!.filter((d) => d.kind === "residencial")).toHaveLength(2);
    const { count } = await admin
      .from("properties")
      .select("id", { count: "exact", head: true })
      .eq("agency_id", id)
      .eq("featured", true)
      .eq("published", true);
    expect(count).toBeGreaterThanOrEqual(8);
  });
});
