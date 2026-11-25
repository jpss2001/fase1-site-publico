/**
 * Layout raiz: aplica a fonte, as cores da marca (variáveis CSS no <html>) e monta
 * cabeçalho, rodapé e botão flutuante de WhatsApp em todas as páginas.
 * A agência vem de getAgencyCached() — nada de nome/cor fixo no código.
 */
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Inter } from "next/font/google";
import { getAgencyCached } from "@/lib/data/cached";
import { brandCssVars } from "@/lib/theme";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const agency = await getAgencyCached();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  return {
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
    title: { default: agency.name, template: `%s | ${agency.name}` },
    description: `Imóveis à venda com a ${agency.name}.`,
    openGraph: { siteName: agency.name, locale: "pt_BR", type: "website" },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const agency = await getAgencyCached();
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} h-full antialiased`}
      style={brandCssVars(agency) as CSSProperties}
    >
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader agency={agency} />
        <main className="flex-1">{children}</main>
        <SiteFooter agency={agency} />
        <WhatsAppButton
          phone={agency.whatsapp}
          message={`Olá! Vim pelo site da ${agency.name} e gostaria de mais informações.`}
        />
      </body>
    </html>
  );
}
