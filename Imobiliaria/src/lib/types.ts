/**
 * Tipos do domínio derivados do banco (database.types.ts, gerado) e rótulos em pt-BR
 * de tipos e situações de imóvel.
 */
import type { Database } from "@/lib/database.types";

export type PropertyType = Database["public"]["Enums"]["property_type"];
export type PropertyStatus = Database["public"]["Enums"]["property_status"];
export type DevelopmentKind = Database["public"]["Enums"]["development_kind"];
export type Agency = Database["public"]["Tables"]["agencies"]["Row"];

export const PROPERTY_TYPES: readonly PropertyType[] = [
  "apartamento", "casa", "cobertura", "terreno", "sala_comercial", "loja", "galpao",
];
export const PROPERTY_STATUSES: readonly PropertyStatus[] = ["pronto", "na_planta", "em_construcao"];

export const PROPERTY_TYPE_LABEL: Record<PropertyType, string> = {
  apartamento: "Apartamento",
  casa: "Casa",
  cobertura: "Cobertura",
  terreno: "Terreno",
  sala_comercial: "Sala comercial",
  loja: "Loja",
  galpao: "Galpão",
};

export const PROPERTY_TYPE_PLURAL: Record<PropertyType, string> = {
  apartamento: "Apartamentos",
  casa: "Casas",
  cobertura: "Coberturas",
  terreno: "Terrenos",
  sala_comercial: "Salas comerciais",
  loja: "Lojas",
  galpao: "Galpões",
};

export const PROPERTY_STATUS_LABEL: Record<PropertyStatus, string> = {
  pronto: "Pronto para morar",
  na_planta: "Na planta",
  em_construcao: "Em construção",
};
