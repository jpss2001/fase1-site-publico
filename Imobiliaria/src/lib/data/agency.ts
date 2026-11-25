import { cache } from "react";
import { createServerClient } from "@/lib/supabase/server";
import type { Agency } from "@/lib/types";

/** Agência padrão neutra, usada se a instalação ainda não tiver a linha em `agencies`. */
export const DEFAULT_AGENCY: Agency = {
  id: "00000000-0000-0000-0000-000000000000",
  slug: "",
  name: "Imobiliária",
  logo_url: null,
  primary_color: null,
  secondary_color: null,
  phone: null,
  whatsapp: null,
  email: null,
  address: null,
  about_text: null,
  privacy_text: null,
  terms_text: null,
  created_at: new Date(0).toISOString(),
};

export function agencySlug(): string {
  return process.env.AGENCY_SLUG ?? "demo";
}

/** Configuração da imobiliária desta instalação (AGENCY_SLUG). */
export const getAgency = cache(async (): Promise<Agency> => {
  const slug = agencySlug();
  const { data, error } = await createServerClient()
    .from("agencies")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) {
    console.warn(`Agência "${slug}" não encontrada em agencies; usando configuração neutra.`);
    return { ...DEFAULT_AGENCY, slug };
  }
  return data;
});
