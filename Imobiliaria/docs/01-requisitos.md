# Documento de Requisitos — Modelo de site para imobiliárias

| | |
|---|---|
| Versão | 1.0 — Fase 1 (site público) |
| Data | 25/11/2026 |
| Base | [Spec de design](superpowers/specs/2026-11-25-imobiliaria-design.md) · [Plano da fase 1](superpowers/plans/2026-11-25-fase1-site-publico.md) · [Identidade visual](superpowers/specs/2026-11-25-identidade-visual.md) |
| Status | Fase 1 implementada e testada (branch `fase1-site-publico`) |

## 1. Objetivo do produto

Um **modelo de sistema imobiliário vendido a várias imobiliárias**. Cada imobiliária recebe a
**sua própria instalação** (site + banco), com sua marca, cores, contatos e textos. O sistema
completo terá site público, área do cliente (compras e investimentos), chat, agenda de visitas,
painéis de corretor/admin e log de auditoria. A spec divide isso em 7 fases.

**Este documento cobre a Fase 1 — Base + site público.** Os requisitos das fases seguintes
aparecem no fim, só como referência.

## 2. Partes interessadas

| Quem | Interesse |
|---|---|
| **Fornecedor do modelo** (quem vende o sistema) | Demonstrar rápido para potenciais clientes; replicar sem reescrever código. |
| **Imobiliária cliente** | Site com a própria marca, que gere contatos e mostre o catálogo. |
| **Visitante** | Encontrar imóveis rápido, ver fotos/preço/local e falar com a imobiliária. |
| **Implantador / desenvolvedor** | Configurar uma nova instalação e manter o código com segurança. |

## 3. Escopo da Fase 1

**Dentro:** catálogo no banco com segurança por linha (RLS), marca configurável, dados de
demonstração, home, busca com filtros, página do imóvel, lançamentos, páginas institucionais,
SEO.

**Fora (vai para fases seguintes):** login e papéis, painel admin (o catálogo é mantido pelo
Supabase Studio nesta fase), corretores, agenda de visitas, pipeline de compra, investimentos e
obra, chat, log de auditoria.

## 4. Requisitos funcionais

Prioridade: **M** = obrigatório (must), **S** = desejável (should). Status: ✅ implementado e
coberto por teste automatizado.

| ID | Requisito | Prior. | Status | Onde é testado |
|---|---|---|---|---|
| **RF-01** | A **home** abre com foto grande, título com as cidades atendidas e o total de imóveis publicados; depois mostra imóveis em destaque (até 8), "Onde atuamos" (link por cidade), lançamentos e uma faixa de contato. Seções sem dados não aparecem. | M | ✅ | `e2e/home.spec.ts` |
| **RF-02** | A home tem **busca rápida** (cidade, bairro dependente da cidade, tipo, preço máximo) que leva à busca já filtrada. | M | ✅ | `e2e/home.spec.ts` |
| **RF-03** | A **busca** (`/imoveis`) filtra por cidade, bairro, tipo, situação (pronto/na planta/em construção), faixa de preço, quartos, banheiros, vagas (mínimos) e faixa de área. | M | ✅ | `src/test/data.int.test.ts`, `e2e/busca.spec.ts` |
| **RF-04** | Os filtros ficam **na URL** com nomes fixos (`cidade`, `bairro`, `tipo`, `status`, `precoMin`, `precoMax`, `quartos`, `banheiros`, `vagas`, `areaMin`, `areaMax`, `ordem`, `pagina`), de modo que o link possa ser compartilhado e recarregado com o mesmo resultado. | M | ✅ | `src/lib/search/filters.test.ts`, `e2e/busca.spec.ts` |
| **RF-05** | A busca pode ser **ordenada** por mais recentes, menor preço, maior preço e maior área. | M | ✅ | `data.int.test.ts`, `busca.spec.ts` |
| **RF-06** | A busca é **paginada** (12 por página) e mostra o total ("N imóveis encontrados"). | M | ✅ | `data.int.test.ts`, `busca.spec.ts` |
| **RF-07** | Busca sem resultado ou página além da última mostra **estado vazio** com "Limpar filtros", nunca erro. | M | ✅ | `data.int.test.ts`, `busca.spec.ts` |
| **RF-08** | A **página do imóvel** mostra galeria de fotos, título, preço, características, descrição e situação. Sem fotos, mostra uma imagem padrão. | M | ✅ | `e2e/imovel.spec.ts`, `PropertyCard.test.tsx` |
| **RF-09** | A página do imóvel mostra um **mapa com a localização aproximada** (~100 m, círculo de área), nunca o ponto exato. Sem coordenadas, não há mapa. | M | ✅ | `src/lib/geo.test.ts`, `imovel.spec.ts` |
| **RF-10** | A página do imóvel tem **"Falar no WhatsApp"** com mensagem que já cita o imóvel, e "Ligar" (contatos da imobiliária). "Agendar visita" existe no código, desligado até a fase 3. | M | ✅ | `contact.test.ts`, `imovel.spec.ts` |
| **RF-11** | Imóvel ou empreendimento **não publicado ou inexistente** responde **404**, sem mostrar nenhum dado dele. | M | ✅ | `rls-catalogo.int.test.ts`, `imovel.spec.ts`, `lancamentos.spec.ts` |
| **RF-12** | **Lançamentos**: lista de empreendimentos (tipo residencial/comercial, entrega prevista "jun/2028", unidades disponíveis) e página de cada um com suas unidades publicadas. Sem dados de compradores. | M | ✅ | `data.int.test.ts`, `lancamentos.spec.ts` |
| **RF-13** | Páginas **Sobre, Privacidade (LGPD) e Termos**, com o texto da imobiliária ou um modelo neutro que usa o nome dela. | M | ✅ | `default-texts.test.ts`, `institucional.spec.ts` |
| **RF-14** | **Contato** (página, rodapé, home) mostra só os canais configurados (telefone, WhatsApp, e-mail, endereço). Botão flutuante de WhatsApp some se não houver número. | M | ✅ | `home.spec.ts`, `institucional.spec.ts` |
| **RF-15** | **Marca configurável** por instalação: nome, logo (ou nome em texto, se não houver logo), cor primária e secundária. | M | ✅ | `theme.test.ts`, `home.spec.ts` |
| **RF-16** | **SEO**: título e descrição por página, Open Graph no imóvel, URLs amigáveis, `sitemap.xml` só com publicados e `robots.txt`. | M | ✅ | `sitemap.int.test.ts`, `institucional.spec.ts`, `busca.spec.ts` |
| **RF-17** | **Dados de demonstração**: um comando cria uma imobiliária fictícia com ~200 imóveis em 3 cidades, 3 lançamentos, destaques, itens não publicados e sem foto. Rodar de novo não duplica. | S | ✅ | `src/test/seed.int.test.ts` |
| **RF-18** | **Atualização sob demanda**: após editar dados no banco, uma chamada protegida (`POST /api/revalidate`) faz o site mostrar a mudança na hora. | S | ✅ | usado por todos os E2E que alteram dados |
| **RF-20** | **Foto do topo própria**: cada imobiliária pode configurar a foto de abertura da home (`agencies.hero_image_url`, com crédito opcional). Sem ela, usa a capa de um imóvel em destaque. | M | ✅ | `seed.int.test.ts`, `data.int.test.ts`, `e2e/tema.spec.ts` |
| **RF-21** | **Modo escuro**: o site abre no modo do sistema do visitante; um botão sol/lua no cabeçalho troca o modo e a escolha fica lembrada no navegador. Cores da marca continuam legíveis nos dois modos. | M | ✅ | `theme.test.ts`, `e2e/tema.spec.ts` |
| **RF-19** | **Crédito de fotos de terceiros**: foto com autor/licença gravados mostra "Foto: autor, licença" (com link para a origem) sob a galeria e no topo da home; a página `/creditos` lista todos, com link no rodapé só quando existe alguma foto com crédito. | M | ✅ | `data.int.test.ts`, `seed.int.test.ts`, `e2e/creditos.spec.ts` |

## 5. Requisitos não funcionais

| ID | Categoria | Requisito | Como é atendido / verificado |
|---|---|---|---|
| **RNF-01** | Segurança | **Row Level Security em todas as tabelas.** O visitante (chave pública) só lê o que está publicado e não consegue gravar nada, mesmo que o site tenha um bug. | Policies na migration; `rls-catalogo.int.test.ts` (8 testes). |
| **RNF-02** | Privacidade | Nunca expor endereço exato no mapa; nunca vazar dados de imóvel não publicado (página, busca, home, sitemap). | `approximateLocation`; RLS; testes RF-09/RF-11/RF-16. |
| **RNF-03** | Desempenho e escala | Funcionar bem com milhares de imóveis: índices na busca, paginação no banco, sem consultas que passem do limite de 1000 linhas do PostgREST. | Índices e view `property_locations`; sitemap paginado. |
| **RNF-04** | Atualidade dos dados | Páginas em cache por até ~1 min (sitemap até 1 h), com invalidação imediata via rota protegida por segredo. | `src/lib/data/cached.ts`, `/api/revalidate`. |
| **RNF-05** | Robustez | **Nenhuma URL derruba a página**: parâmetros inválidos, invertidos ou absurdos são ignorados/corrigidos. | `parseFilters` com limites; 16 testes unitários + E2E. |
| **RNF-06** | Acessibilidade | Rótulos explícitos nos campos, foco visível no teclado, textos alternativos, contraste WCAG AA (4,5:1) para qualquer cor de marca. | `theme.ts`, testes de foco e contraste. |
| **RNF-07** | LGPD | Política de privacidade com o nome da imobiliária, base legal e direitos do titular. Site público não coleta cadastro. | Modelo em `default-texts.ts` (revisão jurídica recomendada por cliente). |
| **RNF-08** | Replicabilidade | Nenhum nome, cor, contato ou texto de imobiliária fixo no código; toda tabela de negócio tem `agency_id`. | Tudo vem de `agencies`; revisão final confirmou. |
| **RNF-09** | Responsividade | Funciona em celular e desktop. | Layouts em grade responsiva; screenshots conferidos. |
| **RNF-10** | Idioma | Somente pt-BR; preços com `Intl.NumberFormat('pt-BR', BRL)`. | `src/lib/format.ts` + testes. |
| **RNF-11** | Segredos | Chave de serviço do Supabase só no servidor/scripts, nunca no navegador; nunca com prefixo `NEXT_PUBLIC_`. | `import "server-only"` em `admin.ts`; varredura do bundle na revisão final. |
| **RNF-12** | Manutenibilidade | Código comentado, testes automatizados em 3 níveis, documentação. | Este conjunto de documentos; `npm test`, `test:int`, `test:e2e`. |
| **RNF-13** | Configuração segura | Instalação em produção com `AGENCY_SLUG` inválido falha com mensagem clara, em vez de publicar um site vazio. | `getAgency()` + teste de integração. |

## 6. Regras de negócio

| ID | Regra |
|---|---|
| RN-01 | Só imóveis e empreendimentos com `published = true` aparecem para o público. |
| RN-02 | Cada unidade de empreendimento **é também um imóvel do catálogo** (status "na planta" ou "em construção") e aparece na busca normal, ligada ao empreendimento. |
| RN-03 | Filtros de quartos, banheiros e vagas significam "**no mínimo**" (3 quartos mostra 3, 4, 5…). |
| RN-04 | Preço mínimo maior que o máximo é corrigido trocando os dois (o mesmo para área). |
| RN-05 | O tamanho da página da busca é 12. |
| RN-06 | A localização pública é arredondada a 3 casas decimais (~100 m). |
| RN-07 | Telefones de WhatsApp com 10–11 dígitos recebem o código do país 55. |
| RN-08 | Cores da marca inválidas caem nas cores padrão do modelo (verde `#1F5F4A` + roxo `#5B3F8C`). |

## 7. Restrições e premissas

- Uma instalação por imobiliária (Vercel + Supabase próprios). A tabela `agencies` tem uma
  linha por instalação; `AGENCY_SLUG` diz qual.
- Tecnologias: Next.js 16 (App Router, Cache Components), Supabase, Tailwind 4.
- Na fase 1 não há painel admin: o catálogo é mantido pelo Supabase Studio ou pelo script de
  demonstração.
- A página do imóvel mostra o contato da imobiliária (não do corretor) até a fase 2.

## 8. Requisitos das próximas fases (referência, não implementados)

| Fase | Resumo (detalhes na spec) |
|---|---|
| 2 | Login de cliente/corretor/admin, convite, 2FA para corretor/admin, painel admin com CRUD de imóveis, **log de auditoria imutável**. |
| 3 | Agenda de visitas (disponibilidade do corretor, solicitação, confirmação, lembretes). |
| 4 | Pipeline de compra (etapas, pendências, histórico, documentos privados). |
| 5 | Investimentos: contratos, andamento de obra, atualizações com fotos, documentos. |
| 6 | Chat em tempo real cliente ↔ corretor. |
| 7 | Kit de replicação: script de setup completo e documentação de instalação. |
