/**
 * Dados de demonstração: cria/atualiza a imobiliária AGENCY_SLUG com empreendimentos,
 * ~200 imóveis e fotos. Idempotente (upsert por (agency_id, slug)) e determinístico
 * (semente fixa). Uso: `npm run seed` (lê .env.local).
 *
 * Usa a chave de serviço diretamente (não importa src/lib/supabase/admin.ts, que tem
 * `server-only` e só pode ser carregado pelo Next).
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import type { Database } from "../src/lib/database.types";

type PropertyInsert = Database["public"]["Tables"]["properties"]["Insert"];
type PropertyType = Database["public"]["Enums"]["property_type"];
type PropertyStatus = Database["public"]["Enums"]["property_status"];

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const agencySlug = process.env.AGENCY_SLUG ?? "demo";
if (!url || !serviceKey) {
  console.error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local");
  process.exit(1);
}

const db = createClient<Database>(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Gerador pseudoaleatório determinístico (mulberry32)
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261125);
const pick = <T>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
const between = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));

const CITIES = [
  {
    city: "Campinas",
    lat: -22.9056,
    lng: -47.0608,
    neighborhoods: ["Cambuí", "Taquaral", "Barão Geraldo", "Guanabara", "Nova Campinas", "Castelo"],
  },
  {
    city: "Sorocaba",
    lat: -23.5015,
    lng: -47.4526,
    neighborhoods: ["Campolim", "Centro", "Jardim Europa", "Vila Hortência", "Éden"],
  },
  {
    city: "Ribeirão Preto",
    lat: -21.1775,
    lng: -47.8103,
    neighborhoods: ["Jardim Botânico", "Centro", "Alto da Boa Vista", "Ribeirânia"],
  },
] as const;

const TYPES: readonly PropertyType[] = [
  "apartamento", "apartamento", "apartamento", "casa", "casa", "cobertura",
  "terreno", "sala_comercial", "loja", "galpao",
];
const STATUSES: readonly PropertyStatus[] = ["pronto", "pronto", "pronto", "na_planta", "em_construcao"];

const TYPE_LABEL: Record<PropertyType, string> = {
  apartamento: "Apartamento",
  casa: "Casa",
  terreno: "Terreno",
  sala_comercial: "Sala comercial",
  loja: "Loja",
  galpao: "Galpão",
  cobertura: "Cobertura",
};

// Fotos reais com licença livre (Wikimedia Commons), uma lista por tipo de imóvel.
// Autor, licença e origem de cada arquivo: scripts/demo-photos/creditos.json.
const PHOTO_SETS: Record<PropertyType, string[]> = {
  apartamento: ["predio-1.jpg", "sala-1.jpg", "cozinha-1.jpg", "banheiro-1.jpg"],
  cobertura: ["cobertura-1.jpg", "sala-1.jpg", "cozinha-2.jpg"],
  casa: ["casa-1.jpg", "casa-2.jpg", "cozinha-2.jpg", "banheiro-1.jpg"],
  terreno: ["terreno-1.jpg"],
  sala_comercial: ["comercial-1.jpg", "comercial-2.jpg"],
  loja: ["comercial-1.jpg", "comercial-2.jpg"],
  galpao: ["galpao-1.jpg"],
};

// Variações da capa para a vitrine não repetir a mesma foto em todos os cards do tipo.
const COVER_VARIANTS: Partial<Record<PropertyType, string[]>> = {
  apartamento: ["predio-1.jpg", "predio-2.jpg", "predio-3.jpg"],
  casa: ["casa-1.jpg", "casa-2.jpg", "casa-3.jpg"],
};

function photosFor(type: PropertyType, i: number): string[] {
  const set = PHOTO_SETS[type];
  const covers = COVER_VARIANTS[type];
  if (!covers) return set;
  const cover = covers[i % covers.length];
  return [cover, ...set.filter((f) => f !== cover && !covers.includes(f))];
}

type Credit = { autor: string; licenca: string; licencaUrl: string; origem: string };
const CREDITS: Record<string, Credit> = JSON.parse(
  readFileSync(path.join(import.meta.dirname, "demo-photos", "creditos.json"), "utf8"),
);
const creditText = (c: Credit) => `${c.autor}, ${c.licenca}, via Wikimedia Commons`;

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

function specsFor(type: PropertyType) {
  switch (type) {
    case "terreno":
      return { bedrooms: 0, bathrooms: 0, parking_spots: 0, area: between(250, 1200), pricePerM2: between(400, 1500) };
    case "galpao":
      return { bedrooms: 0, bathrooms: between(1, 3), parking_spots: between(2, 10), area: between(400, 3000), pricePerM2: between(1500, 3500) };
    case "sala_comercial":
      return { bedrooms: 0, bathrooms: between(1, 2), parking_spots: between(0, 2), area: between(30, 150), pricePerM2: between(6000, 11000) };
    case "loja":
      return { bedrooms: 0, bathrooms: between(1, 2), parking_spots: between(0, 4), area: between(40, 300), pricePerM2: between(5000, 10000) };
    case "casa": {
      const b = between(2, 5);
      return { bedrooms: b, bathrooms: between(1, b + 1), parking_spots: between(1, 4), area: between(80, 120) + b * 35, pricePerM2: between(4000, 9000) };
    }
    case "cobertura": {
      const b = between(3, 4);
      return { bedrooms: b, bathrooms: between(2, b + 1), parking_spots: between(2, 4), area: between(160, 320), pricePerM2: between(8000, 14000) };
    }
    default: {
      const b = between(1, 4);
      return { bedrooms: b, bathrooms: between(1, Math.max(1, b)), parking_spots: between(0, 3), area: 30 + b * between(18, 30), pricePerM2: between(5000, 12000) };
    }
  }
}

function description(type: PropertyType, neighborhood: string, city: string, bedrooms: number, area: number) {
  const quartos = bedrooms > 0 ? ` com ${bedrooms} ${bedrooms === 1 ? "quarto" : "quartos"},` : "";
  return `${TYPE_LABEL[type]}${quartos} ${area} m² no bairro ${neighborhood}, em ${city}. ` +
    "Imóvel de demonstração: localização com comércio, transporte e serviços por perto. " +
    "Agende uma conversa com a nossa equipe para saber mais.";
}

const BASE_DATE = Date.UTC(2026, 10, 20, 12, 0, 0);

async function main() {
  // 1. Imobiliária
  const agency = await db
    .from("agencies")
    .upsert(
      {
        slug: agencySlug,
        name: "Imobiliária Demonstração",
        phone: "(19) 3000-0000",
        whatsapp: "(19) 99999-0000",
        email: "contato@exemplo.com.br",
        address: "Av. Exemplo, 1000 – Centro, Campinas/SP",
      },
      { onConflict: "slug" },
    )
    .select("id")
    .single();
  if (agency.error) throw agency.error;
  const agencyId = agency.data.id;

  // 2. Fotos no bucket
  const photoDir = path.join(import.meta.dirname, "demo-photos");
  for (const file of readdirSync(photoDir).filter((f) => f.endsWith(".jpg") && !f.startsWith("topo-"))) {
    const up = await db.storage
      .from("property-photos")
      .upload(`demo/${file}`, readFileSync(path.join(photoDir, file)), {
        contentType: "image/jpeg",
        upsert: true,
      });
    if (up.error) throw up.error;
  }

  // 2b. Foto do topo da home (própria da agência): skyline de Campinas, com crédito.
  const HERO_FILE = "topo-campinas.jpg";
  const heroUp = await db.storage
    .from("property-photos")
    .upload(`agency/${HERO_FILE}`, readFileSync(path.join(photoDir, HERO_FILE)), {
      contentType: "image/jpeg",
      upsert: true,
    });
  if (heroUp.error) throw heroUp.error;
  const heroCredit = CREDITS[HERO_FILE];
  const heroUpd = await db
    .from("agencies")
    .update({
      hero_image_url: db.storage.from("property-photos").getPublicUrl(`agency/${HERO_FILE}`).data.publicUrl,
      hero_image_credit: creditText(heroCredit),
      hero_image_credit_url: heroCredit.origem,
    })
    .eq("id", agencyId);
  if (heroUpd.error) throw heroUpd.error;

  // 3. Empreendimentos
  const devRows = [
    {
      slug: "residencial-horizonte", name: "Residencial Horizonte", kind: "residencial" as const,
      city: "Campinas", neighborhood: "Taquaral", expected_delivery: "2028-06-30",
      description: "Torre residencial com lazer completo, a poucos minutos da Lagoa do Taquaral.",
    },
    {
      slug: "jardim-das-aguas", name: "Jardim das Águas", kind: "residencial" as const,
      city: "Sorocaba", neighborhood: "Campolim", expected_delivery: "2027-12-15",
      description: "Condomínio de apartamentos de 2 e 3 quartos com área verde e piscina.",
    },
    {
      slug: "centro-empresarial-atlantico", name: "Centro Empresarial Atlântico", kind: "comercial" as const,
      city: "Ribeirão Preto", neighborhood: "Jardim Botânico", expected_delivery: "2028-03-31",
      description: "Salas comerciais e lojas no térreo, com estacionamento rotativo.",
    },
  ];
  const devs = await db
    .from("developments")
    .upsert(
      devRows.map((d) => ({ ...d, agency_id: agencyId, published: true, address: null })),
      { onConflict: "agency_id,slug" },
    )
    .select("id, slug, city, neighborhood, kind");
  if (devs.error) throw devs.error;

  // 4. Imóveis avulsos (~190) + unidades dos empreendimentos (18)
  const rows: PropertyInsert[] = [];
  const photosBySlug = new Map<string, string[]>();
  const featuredIdx = new Set([3, 11, 19, 27, 38, 52, 64, 77, 91]);

  for (let i = 1; i <= 190; i++) {
    const c = pick(CITIES);
    const neighborhood = pick(c.neighborhoods);
    const type = pick(TYPES);
    const status = type === "terreno" ? "pronto" : pick(STATUSES);
    const s = specsFor(type);
    const price = Math.round((s.area * s.pricePerM2) / 1000) * 1000;
    const title = `${TYPE_LABEL[type]}${s.bedrooms ? ` ${s.bedrooms} ${s.bedrooms === 1 ? "quarto" : "quartos"}` : ""} no ${neighborhood}`;
    const slug = `${slugify(title)}-${i}`;
    const published = i % 10 !== 0; // ~10% não publicados
    rows.push({
      agency_id: agencyId,
      development_id: null,
      slug,
      title,
      description: description(type, neighborhood, c.city, s.bedrooms, s.area),
      type,
      status,
      price,
      city: c.city,
      neighborhood,
      address: `Rua Exemplo ${between(1, 400)}, ${neighborhood}`,
      lat: c.lat + (rand() - 0.5) * 0.08,
      lng: c.lng + (rand() - 0.5) * 0.08,
      bedrooms: s.bedrooms,
      bathrooms: s.bathrooms,
      parking_spots: s.parking_spots,
      area_m2: s.area,
      featured: published && featuredIdx.has(i),
      published,
      created_at: new Date(BASE_DATE - i * 3_600_000 * 7).toISOString(),
    });
    // ~1 em 12 sem fotos
    photosBySlug.set(slug, i % 12 === 5 ? [] : photosFor(type, i));
  }

  for (const dev of devs.data) {
    const comercial = dev.kind === "comercial";
    for (let u = 1; u <= 6; u++) {
      const floor = u + 2;
      const unit = `${floor}0${(u % 4) + 1}`;
      const type: PropertyType = comercial ? (u <= 2 ? "loja" : "sala_comercial") : u === 6 ? "cobertura" : "apartamento";
      const s = specsFor(type);
      const price = Math.round((s.area * s.pricePerM2) / 1000) * 1000;
      const slug = `${dev.slug}-unidade-${unit}`;
      const title = `${TYPE_LABEL[type]} unidade ${unit} – ${devRows.find((d) => d.slug === dev.slug)!.name}`;
      const c = CITIES.find((x) => x.city === dev.city)!;
      rows.push({
        agency_id: agencyId,
        development_id: dev.id,
        slug,
        title,
        description: description(type, dev.neighborhood!, dev.city!, s.bedrooms, s.area),
        type,
        status: u % 2 === 0 ? "em_construcao" : "na_planta",
        price,
        city: dev.city!,
        neighborhood: dev.neighborhood!,
        address: null,
        lat: c.lat + 0.01,
        lng: c.lng - 0.01,
        bedrooms: s.bedrooms,
        bathrooms: s.bathrooms,
        parking_spots: s.parking_spots,
        area_m2: s.area,
        featured: false,
        published: u !== 5, // uma unidade não publicada por empreendimento
        created_at: new Date(BASE_DATE - u * 3_600_000).toISOString(),
      });
      photosBySlug.set(
        slug,
        comercial
          ? ["comercial-1.jpg", "comercial-2.jpg"]
          : [dev.slug === "jardim-das-aguas" ? "predio-3.jpg" : "predio-2.jpg", "sala-1.jpg", "cozinha-1.jpg"],
      );
    }
  }

  const props = await db
    .from("properties")
    .upsert(rows, { onConflict: "agency_id,slug" })
    .select("id, slug, title");
  if (props.error) throw props.error;

  // 5. Fotos: recria as da agência (mantém a contagem igual entre execuções)
  const del = await db.from("property_photos").delete().eq("agency_id", agencyId);
  if (del.error) throw del.error;
  const photoRows = props.data.flatMap((p) =>
    (photosBySlug.get(p.slug) ?? []).map((file, position) => ({
      agency_id: agencyId,
      property_id: p.id,
      storage_path: `demo/${file}`,
      position,
      alt: `${p.title} – foto ${position + 1}`,
      credit: CREDITS[file] ? creditText(CREDITS[file]) : null,
      credit_url: CREDITS[file]?.origem ?? null,
    })),
  );
  for (let i = 0; i < photoRows.length; i += 500) {
    const ins = await db.from("property_photos").insert(photoRows.slice(i, i + 500));
    if (ins.error) throw ins.error;
  }

  console.log(
    `Seed ok: agência "${agencySlug}", ${devs.data.length} empreendimentos, ${props.data.length} imóveis, ${photoRows.length} fotos.`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
