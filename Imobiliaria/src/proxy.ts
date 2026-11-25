/**
 * Proxy (antigo "middleware") do Next: roda antes de cada requisição das páginas de
 * detalhe de imóvel e de empreendimento.
 */
import { NextResponse, type NextRequest } from "next/server";
import { isPublishedSlug } from "@/lib/data/slugs";

/**
 * Responde 404 de verdade para imóvel/empreendimento inexistente ou não publicado.
 * Com Cache Components a página começa o streaming (status 200) antes de saber se o slug
 * existe; por isso a checagem acontece aqui, antes da renderização.
 */
export async function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  if (!slug) return NextResponse.next();
  const kind = section === "imoveis" ? "property" : "development";

  let exists = true;
  try {
    exists = await isPublishedSlug(kind, decodeURIComponent(slug));
  } catch (e) {
    // Falha na checagem não derruba o site: a página trata o caso (notFound()).
    console.error("proxy: falha ao verificar slug", e);
  }
  if (exists) return NextResponse.next();

  const target = kind === "property" ? "/nao-encontrado/imovel" : "/nao-encontrado/lancamento";
  return NextResponse.rewrite(new URL(target, request.url));
}

export const config = {
  matcher: ["/imoveis/:slug", "/lancamentos/:slug"],
};
