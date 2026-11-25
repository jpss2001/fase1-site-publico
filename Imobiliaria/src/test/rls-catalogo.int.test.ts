/**
 * Testes de integração da segurança no banco (RLS): o visitante (chave anon) só lê
 * o que está publicado e não consegue inserir, alterar nem apagar nada.
 * Cria a própria agência de teste (slugs rls-test-*) e apaga tudo no final.
 */
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const admin = createAdminClient();
const anon = createServerClient();

const AGENCY_SLUG = "rls-test-agency";
let agencyId: string;
let publishedId: string;
let unpublishedId: string;
let developmentId: string;

const baseProperty = {
  description: "teste",
  type: "apartamento" as const,
  status: "pronto" as const,
  price: 100000,
  city: "Cidade Teste",
  neighborhood: "Bairro Teste",
  bedrooms: 2,
  bathrooms: 1,
  parking_spots: 1,
  area_m2: 50,
};

async function cleanup() {
  const { data } = await admin.from("agencies").select("id").eq("slug", AGENCY_SLUG).maybeSingle();
  if (!data) return;
  await admin.from("property_photos").delete().eq("agency_id", data.id);
  await admin.from("properties").delete().eq("agency_id", data.id);
  await admin.from("developments").delete().eq("agency_id", data.id);
  await admin.from("agencies").delete().eq("id", data.id);
}

beforeAll(async () => {
  await cleanup();
  const agency = await admin
    .from("agencies")
    .insert({ slug: AGENCY_SLUG, name: "Agência RLS" })
    .select("id")
    .single();
  if (agency.error) throw agency.error;
  agencyId = agency.data.id;

  const dev = await admin
    .from("developments")
    .insert({ agency_id: agencyId, slug: "rls-test-dev", name: "Dev", kind: "residencial", published: false })
    .select("id")
    .single();
  if (dev.error) throw dev.error;
  developmentId = dev.data.id;

  const props = await admin
    .from("properties")
    .insert([
      { ...baseProperty, agency_id: agencyId, slug: "rls-test-pub", title: "Publicado", published: true },
      { ...baseProperty, agency_id: agencyId, slug: "rls-test-unpub", title: "Oculto", published: false },
    ])
    .select("id, slug");
  if (props.error) throw props.error;
  publishedId = props.data.find((p) => p.slug === "rls-test-pub")!.id;
  unpublishedId = props.data.find((p) => p.slug === "rls-test-unpub")!.id;

  const photos = await admin.from("property_photos").insert([
    { agency_id: agencyId, property_id: publishedId, storage_path: "x/pub.jpg", position: 0 },
    { agency_id: agencyId, property_id: unpublishedId, storage_path: "x/unpub.jpg", position: 0 },
  ]);
  if (photos.error) throw photos.error;
});

afterAll(cleanup);

describe("RLS do catálogo", () => {
  test("anon lê imóvel publicado", async () => {
    const { data, error } = await anon.from("properties").select("id").eq("id", publishedId);
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
  });

  test("anon não lê imóvel não publicado", async () => {
    const { data, error } = await anon.from("properties").select("id").eq("id", unpublishedId);
    expect(error).toBeNull();
    expect(data).toHaveLength(0);
  });

  test("anon lê fotos de imóvel publicado", async () => {
    const { data } = await anon.from("property_photos").select("id").eq("property_id", publishedId);
    expect(data).toHaveLength(1);
  });

  test("anon não lê fotos de imóvel não publicado", async () => {
    const { data, error } = await anon.from("property_photos").select("id").eq("property_id", unpublishedId);
    expect(error).toBeNull();
    expect(data).toHaveLength(0);
  });

  test("anon não lê empreendimento não publicado", async () => {
    const { data } = await anon.from("developments").select("id").eq("id", developmentId);
    expect(data).toHaveLength(0);
  });

  test("anon não insere em properties, developments, agencies", async () => {
    const p = await anon
      .from("properties")
      .insert({ ...baseProperty, agency_id: agencyId, slug: "rls-test-hack", title: "x", published: true });
    expect(p.error).not.toBeNull();
    const d = await anon
      .from("developments")
      .insert({ agency_id: agencyId, slug: "rls-test-hack", name: "x", kind: "comercial" });
    expect(d.error).not.toBeNull();
    const a = await anon.from("agencies").insert({ slug: "rls-test-hack", name: "x" });
    expect(a.error).not.toBeNull();
  });

  test("anon não atualiza nem apaga", async () => {
    const up = await anon.from("properties").update({ price: 1 }).eq("id", publishedId).select("id");
    expect(up.data ?? []).toHaveLength(0);
    const upA = await anon.from("agencies").update({ name: "hack" }).eq("id", agencyId).select("id");
    expect(upA.data ?? []).toHaveLength(0);
    const del = await anon.from("properties").delete().eq("id", publishedId).select("id");
    expect(del.data ?? []).toHaveLength(0);
    const delD = await anon.from("developments").delete().eq("id", developmentId).select("id");
    expect(delD.data ?? []).toHaveLength(0);

    const still = await admin.from("properties").select("price").eq("id", publishedId).single();
    expect(Number(still.data!.price)).toBe(100000);
    const agency = await admin.from("agencies").select("name").eq("id", agencyId).single();
    expect(agency.data!.name).toBe("Agência RLS");
  });

  test("anon lê agencies", async () => {
    const { data } = await anon.from("agencies").select("id, name").eq("slug", AGENCY_SLUG);
    expect(data).toHaveLength(1);
  });
});
