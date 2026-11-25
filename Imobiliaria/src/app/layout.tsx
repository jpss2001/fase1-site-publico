/**
 * Layout raiz: aplica a fonte, as cores da marca (variáveis CSS no <html>) e monta
 * cabeçalho, rodapé e botão flutuante de WhatsApp em todas as páginas.
 * A agência vem de getAgencyCached() — nada de nome/cor fixo no código.
 */
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Inter } from "next/font/google";
import { getAgencyCached, listPhotoCreditsCached } from "@/lib/data/cached";
import { brandCssVars } from "@/lib/theme";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { THEME_INIT_SCRIPT } from "@/lib/theme-mode";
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
  const [agency, credits] = await Promise.all([getAgencyCached(), listPhotoCreditsCached()]);
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} h-full antialiased`}
      style={brandCssVars(agency) as CSSProperties}
      // A classe `dark` é posta pelo script abaixo antes da hidratação: diferença esperada.
      suppressHydrationWarning
    >
      <head>
        {/* Decide claro/escuro antes da primeira pintura (sem "piscar"). Ver src/lib/theme-mode.ts. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader agency={agency} />
        {/* Espaço antes do rodapé, exceto quando a página termina numa faixa de cor (data-end-band). */}
        <main className="flex-1 [&:not(:has([data-end-band]))]:pb-20">{children}</main>
        <SiteFooter agency={agency} showPhotoCredits={credits.length > 0} />
        <WhatsAppButton
          phone={agency.whatsapp}
          message={`Olá! Vim pelo site da ${agency.name} e gostaria de mais informações.`}
        />
      </body>
    </html>
  );
}
