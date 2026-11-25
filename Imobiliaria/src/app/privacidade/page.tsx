/**
 * Política de privacidade (LGPD): agencies.privacy_text ou o modelo neutro com o
 * nome da agência. Requisito: RF-13, RNF-07.
 */
import type { Metadata } from "next";
import { InstitutionalPage } from "@/components/InstitutionalPage";

export const metadata: Metadata = {
  title: "Política de privacidade",
  alternates: { canonical: "/privacidade" },
};

export default function PrivacidadePage() {
  return <InstitutionalPage kind="privacy" title="Política de privacidade" />;
}
