import { notFound } from "next/navigation";

// Destino do rewrite do proxy. notFound() roda no prerender, então a resposta sai com 404.
export default function LancamentoNaoEncontrado() {
  notFound();
}
