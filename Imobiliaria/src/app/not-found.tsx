/**
 * 404 genérico do site (qualquer endereço que não existe).
 */
import { NotFoundMessage } from "@/components/NotFoundMessage";

export default function NotFound() {
  return (
    <NotFoundMessage
      title="Página não encontrada"
      text="O endereço que você acessou não existe ou foi removido."
      href="/"
      linkLabel="Voltar para o início"
    />
  );
}
