import type { Metadata } from "next";
import { InstitutionalPage } from "@/components/InstitutionalPage";

export const metadata: Metadata = { title: "Termos de uso", alternates: { canonical: "/termos" } };

export default function TermosPage() {
  return <InstitutionalPage kind="terms" title="Termos de uso" />;
}
