import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Inter } from "next/font/google";
import { getAgencyCached } from "@/lib/data/cached";
import { brandCssVars } from "@/lib/theme";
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
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
