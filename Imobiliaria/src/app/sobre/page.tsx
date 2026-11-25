import type { Metadata } from "next";
import { InstitutionalPage } from "@/components/InstitutionalPage";

export const metadata: Metadata = { title: "Sobre nós", alternates: { canonical: "/sobre" } };

export default function SobrePage() {
  return <InstitutionalPage kind="about" title="Sobre nós" />;
}
