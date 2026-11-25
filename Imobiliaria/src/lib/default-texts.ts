import type { Agency } from "@/lib/types";

/**
 * Textos institucionais padrão do modelo (neutros). A agência pode substituí-los em
 * `agencies.about_text / privacy_text / terms_text`. `{nome}` vira o nome da agência.
 * Parágrafos separados por linha em branco.
 */
const DEFAULTS = {
  about: `A {nome} ajuda pessoas e empresas a encontrar o imóvel certo para morar ou investir.

Trabalhamos com imóveis prontos, lançamentos e imóveis comerciais, sempre com atendimento próximo e informações claras em cada etapa da compra.

Fale com a nossa equipe: será um prazer entender o que você procura.`,

  privacy: `Esta Política de Privacidade explica como a {nome} trata os dados pessoais de quem usa este site, em conformidade com a Lei Geral de Proteção de Dados (LGPD – Lei nº 13.709/2018).

Dados coletados. Neste site público não pedimos cadastro. Quando você entra em contato por telefone, WhatsApp ou e-mail, recebemos os dados que você mesmo informa (como nome, telefone e mensagem). O site pode registrar dados técnicos de navegação (como endereço IP e tipo de navegador) para segurança e funcionamento.

Finalidade. Usamos esses dados para responder ao seu contato, apresentar imóveis do seu interesse e cumprir obrigações legais. Não vendemos dados pessoais.

Compartilhamento. Os dados podem ser tratados por prestadores de serviço que nos ajudam a operar o site (por exemplo, hospedagem), sempre com obrigações de confidencialidade e segurança.

Seus direitos. Pela LGPD, você pode pedir confirmação do tratamento, acesso, correção, anonimização, portabilidade ou exclusão dos seus dados, além de revogar consentimentos. Para isso, use os canais da página de Contato da {nome}.

Retenção. Guardamos os dados apenas pelo tempo necessário para as finalidades acima ou pelo prazo exigido em lei.

Atualizações. Esta política pode ser atualizada; a versão vigente estará sempre nesta página.`,

  terms: `Ao usar este site, você concorda com estes Termos de Uso da {nome}.

Informações dos imóveis. Preços, disponibilidade, fotos e características são informativos e podem mudar sem aviso. Confirme as condições com a nossa equipe antes de qualquer decisão. Imagens podem ser ilustrativas.

Localização. O mapa mostra a região aproximada do imóvel; o endereço exato é informado pela nossa equipe.

Uso do conteúdo. Textos, imagens e marcas deste site pertencem à {nome} ou a seus parceiros e não podem ser copiados para fins comerciais sem autorização.

Contato. Dúvidas sobre estes termos podem ser enviadas pelos canais da página de Contato.`,
} as const;

export type InstitutionalKind = keyof typeof DEFAULTS;

const FIELD: Record<InstitutionalKind, "about_text" | "privacy_text" | "terms_text"> = {
  about: "about_text",
  privacy: "privacy_text",
  terms: "terms_text",
};

export function institutionalText(
  kind: InstitutionalKind,
  agency: Pick<Agency, "name"> & Partial<Pick<Agency, "about_text" | "privacy_text" | "terms_text">>,
): string {
  const custom = agency[FIELD[kind]]?.trim();
  return (custom || DEFAULTS[kind]).replaceAll("{nome}", agency.name);
}

/** Divide o texto em parágrafos (linhas em branco separam parágrafos). */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
