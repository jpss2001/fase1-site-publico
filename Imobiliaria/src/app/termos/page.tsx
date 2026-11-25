/**
 * Termos de uso: agencies.terms_text ou o modelo neutro. Requisito: RF-13.
 */
import type { Metadata } from "next";
import { InstitutionalPage } from "@/components/InstitutionalPage";

export const metadata: Metadata = { title: "Termos de uso", alternates: { canonical: "/termos" } };

export default function TermosPage() {
  return <InstitutionalPage kind="terms" title="Termos de uso" />;
}
