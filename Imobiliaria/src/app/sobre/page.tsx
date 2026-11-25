/**
 * Página "Sobre nós": texto de agencies.about_text ou o modelo neutro. Requisito: RF-13.
 */
import type { Metadata } from "next";
import { InstitutionalPage } from "@/components/InstitutionalPage";

export const metadata: Metadata = { title: "Sobre nós", alternates: { canonical: "/sobre" } };

export default function SobrePage() {
  return <InstitutionalPage kind="about" title="Sobre nós" />;
}
