# Testes, resultados e histórico de erros e correções — Fase 1

Registro do que foi testado, do que falhou durante a construção, por que falhou e o que mudou
no código ou no processo por causa disso. Serve de histórico para entender as decisões e para
não repetir os mesmos erros nas próximas fases.

Período: 25/11/2026 · Branch: `fase1-site-publico`

---

## 1. Resultado atual

Última execução completa (`lint → typecheck → unitários → integração → E2E`), após as correções
da revisão final:

| Suíte | Comando | Arquivos | Testes | Resultado |
|---|---|---|---|---|
| Lint | `npm run lint` | — | — | ✅ sem avisos |
| Tipos | `npm run typecheck` | — | — | ✅ sem erros |
| Unitários | `npm test` | 8 | **45** | ✅ 45/45 |
| Integração (banco real) | `npm run test:int` | 4 | **41** | ✅ 41/41 |
| Ponta a ponta (navegador) | `npm run test:e2e` | 5 | **39** | ✅ 39/39 |
| **Total** | | **17** | **125** | ✅ |

Evolução: ao fim da Task 11 eram 38 + 39 + 38 = 115 testes. A revisão final acrescentou 10
testes que reproduzem os problemas encontrados (ver §4).

## 2. Estratégia de testes

| Nível | Ferramenta | O que cobre | Onde |
|---|---|---|---|
| **Unitário** | Vitest + Testing Library (jsdom) | Funções puras e componentes isolados: validação da URL, formatação, WhatsApp, tema/contraste, mapa aproximado, textos, card | `src/**/*.test.ts(x)` |
| **Integração** | Vitest contra o **Supabase local** | Segurança no banco (RLS), seed, consultas reais da camada de dados, sitemap | `src/test/*.int.test.ts` |
| **Ponta a ponta** | Playwright (Chromium) contra o **build de produção** | Fluxos do visitante: home, busca, imóvel, lançamentos, institucionais, 404, cache | `e2e/*.spec.ts` |

**Método: TDD (teste primeiro).** Em cada tarefa, o teste foi escrito e executado **antes** do
código, e só se aceitou a falha quando ela acontecia pelo motivo esperado (ex.: "tabela não
existe", "módulo não existe"). Depois o código foi escrito até o teste passar. Um teste que passa
sem o código existir indica um teste errado, e isso aconteceu e foi corrigido (ver ERR-14).

**Dados de teste**
- Integração e E2E usam o seed de demonstração (`npm run seed`): 208 imóveis, 3 cidades, 3 lançamentos.
- Testes que precisam de dados especiais criam e apagam os próprios (`rls-test-*`, `e2e-oculto`)
  ou alteram a agência e restauram no final (`patchAgency` em `e2e/fixtures.ts`).

## 3. Inventário e rastreabilidade

### Unitários (45)
| Arquivo | Testes | Requisitos |
|---|---|---|
| `src/lib/search/filters.test.ts` | 16: inválidos, tipo/status desconhecidos, página negativa/fracionária/absurda, mín/máx invertidos, repetidos, negativos, **overflow do Postgres**, tetos, ordem, espaços, URL padrão, ida-e-volta | RF-04, RNF-05 |
| `src/lib/theme.test.ts` | 9: hex válido/curto/inválido, contraste do texto sobre a marca, **marca como texto em fundo claro**, selos | RF-15, RNF-06 |
| `src/components/PropertyCard.test.tsx` | 5: imagem padrão, capa, preço/link, **foco visível**, terreno sem zeros | RF-08, RNF-06 |
| `src/lib/contact.test.ts` | 5: formatos de telefone, +55, DDD 55, vazio, mensagem codificada | RF-10, RF-14 |
| `src/lib/default-texts.test.ts` | 4: texto da agência, modelo com nome/LGPD, só espaços, `{nome}` | RF-13 |
| `src/lib/format.test.ts` | 3: R$, m², mês/ano | RNF-10 |
| `src/lib/geo.test.ts` | 2: arredondamento, nunca coordenada exata | RF-09 |
| `src/test/smoke.test.ts` | 1 | — |

### Integração (41)
| Arquivo | Testes | Requisitos |
|---|---|---|
| `src/test/rls-catalogo.int.test.ts` | 8: anon lê publicado; não lê não publicado, fotos dele, empreendimento oculto; não insere, altera nem apaga; lê agências | RNF-01, RF-11 |
| `src/test/data.int.test.ts` | 22: filtros (cidade, bairro+tipo, preço, quartos, área), ordem, páginas disjuntas, página 999, não publicados, capas, detalhe, `isPublishedSlug`, destaques, cidades, agência, **AGENCY_SLUG inválido em dev/produção**, empreendimentos | RF-01, RF-03 a RF-07, RF-11, RF-12, RNF-13 |
| `src/test/seed.int.test.ts` | 6: idempotência, nome, não publicado, publicado sem foto, unidade, 3 empreendimentos + destaques | RF-17 |
| `src/test/sitemap.int.test.ts` | 5: inclui publicados, exclui não publicados, páginas fixas, URLs absolutas, sem repetição | RF-16 |

### Ponta a ponta (39)
| Arquivo | Testes | Requisitos |
|---|---|---|
| `e2e/home.spec.ts` | 6: nome/destaques/lançamentos, busca rápida, bairro dependente, WhatsApp, **sem WhatsApp**, **sem logo/com logo** | RF-01, RF-02, RF-14, RF-15 |
| `e2e/busca.spec.ts` | 10: cidade+preço na URL, recarregar, bairro, ordenação, paginação+total, página 999, sem resultado, inválidos, **números absurdos**, título | RF-03 a RF-07, RF-16, RNF-05 |
| `e2e/imovel.spec.ts` | 9: dados+galeria+WhatsApp, troca de foto, mapa, sem fotos, **não publicado → 404**, inexistente → 404, link do empreendimento, sem "Agendar visita", card → página | RF-08 a RF-11 |
| `e2e/lancamentos.spec.ts` | 5: lista com tipo/entrega, só unidades publicadas, navegação, inexistente → 404, **não publicado → 404 e fora da lista** | RF-12, RF-11 |
| `e2e/institucional.spec.ts` | 9: 4 páginas carregam, privacidade com nome+LGPD, contato completo, **contato só com canais configurados**, rodapé, robots+sitemap | RF-13, RF-14, RF-16 |

## 4. Histórico de erros e modificações

Cada item diz **o que aconteceu → causa → o que foi modificado**. Em ordem cronológica.

### Ambiente e preparação (Task 1)

**ERR-01 — Repositório sem nenhum commit.**
O `main` não tinha commits, e as ferramentas de execução precisam de um commit base.
→ Criado o branch `fase1-site-publico` (o `main` ficou intocado) e um primeiro commit só com a spec e o plano.

**ERR-02 — Git sem identidade de autor.**
O `git commit` falhou com "Author identity unknown".
→ Configurado `user.name`/`user.email` **só neste repositório**, com o nome escolhido pelo usuário.

**ERR-03 — `create-next-app` recusou a pasta `Imobiliaria`.**
O npm não aceita maiúsculas no nome do pacote.
→ Projeto gerado numa pasta temporária com o nome `imobiliaria` e copiado para `Imobiliaria/`.

**ERR-04 — Versão do Next diferente do plano.**
O plano previa Next.js 15; o instalador trouxe o **16.4**, com outro modelo de cache (Cache
Components), `proxy.ts` no lugar de `middleware.ts` e APIs novas.
→ Mantido o 16 (versão atual e suportada). Antes de escrever código Next, a documentação que vem
dentro do pacote (`node_modules/next/dist/docs`) foi consultada. Isso influenciou ERR-17, ERR-24 e ERR-27.

**ERR-05 — Conflito de dependências ao instalar o Vitest 5.**
`npm ERESOLVE`: o Vitest 5 exige `@types/node` ≥ 22, e o projeto vinha com o 20.
→ `@types/node` atualizado para a série 24.

**ERR-06 — Script de instalação do esbuild bloqueado.**
O npm 11 não roda scripts de instalação sem aprovação.
→ Aprovado explicitamente (`npm install-scripts approve esbuild`).

**ERR-07 — Vitest falhava com "failed to find the current suite" até no teste `1 + 1 = 2`.**
Investigação por eliminação: removido o arquivo de setup (continuou falhando) → trocado jsdom por
node (continuou) → rodado de um terminal com `C:\` **maiúsculo** (passou). A causa: o terminal do
VS Code abre em `c:\` minúsculo e, no Windows, o Vitest carrega o próprio módulo duas vezes por
causa da diferença de caixa no caminho. Normalizar o `root` na configuração **não** resolveu.
→ Criado `scripts/vitest.mjs`, que roda o Vitest com a letra da unidade em maiúscula. Os scripts
`npm test` e `npm run test:int` passam por ele. Em Linux/macOS ele é transparente.

**ERR-08 — `.env.example` seria ignorado pelo git.**
O `.gitignore` do modelo do Next ignora `.env*`.
→ Adicionada a exceção `!.env.example`.

### Banco e dados (Tasks 2–4)

**ERR-09 — (esperado) Teste de segurança falhou antes de existir o banco.**
`Could not find the table 'public.agencies'`: era a falha que comprova o teste.
→ Migration criada; 8/8 testes de RLS passaram.

**ERR-10 — Ilustração de demonstração com janela fora da parede.**
Notado ao inspecionar visualmente a imagem gerada.
→ Ajustado o espaçamento no gerador e as imagens refeitas.

**ERR-11 — Página além da última dava erro do banco.**
Pedir `?pagina=999` faz o PostgREST responder o erro `PGRST103` (intervalo inexistente) em vez de lista vazia.
→ `searchProperties` trata esse código: faz só a contagem e devolve lista vazia com o total certo.
Coberto por teste de integração e E2E (estado vazio).

**ERR-12 — Risco: lista de cidades truncada com muitos imóveis.**
O PostgREST devolve no máximo 1000 linhas por consulta; ler cidade/bairro de todos os imóveis e
agrupar no código quebraria com milhares de imóveis.
→ Criada a view `property_locations` (valores distintos no banco, respeitando a RLS). Pelo mesmo
motivo, o sitemap pagina a consulta.

### Tema e interface (Tasks 5–7)

**ERR-13 — Teste de contraste impossível de satisfazer.**
O teste exigia contraste ≥ 4,5 para qualquer cor, mas um cinza médio (`#777777`) não atinge 4,5
nem com branco nem com preto.
→ O teste foi corrigido **antes** de implementar: "escolhe a opção de maior contraste" +
"cores de marca típicas atingem 4,5".

**ERR-14 — Teste do card procurava a imagem e não achava.**
Uma `<img alt="">` é tratada como decorativa e não tem o papel "img".
→ A imagem passou a ter texto alternativo descritivo ("Foto de …" / "Imóvel sem foto"), o que também melhora a acessibilidade.

**ERR-15 — "Múltiplos elementos encontrados" entre testes do card.**
Sem o modo `globals` do Vitest, o Testing Library não limpa o DOM entre testes.
→ `afterEach(cleanup)` no `src/test/setup.ts`.

**ERR-16 — Teste errado: terreno "mostrava quartos".**
O título do dado de teste era "Apartamento 2 **quartos**…", então a palavra aparecia mesmo sem a característica.
→ Corrigido o dado de teste (título "Terreno no Cambuí").

**ERR-17 — E2E precisava mudar a agência, mas o site estava em cache.**
Para testar "sem WhatsApp" e "sem logo", o teste altera o banco; com o cache do Next 16 a página não mudava.
→ Criada a rota protegida `POST /api/revalidate` (útil também para quem edita pelo Studio) e o
utilitário `patchAgency`, que altera, invalida o cache e depois restaura.

**ERR-18 — `getByLabel('Cidade')` encontrava dois campos.**
Com o rótulo envolvendo o `<select>`, o nome acessível do campo Bairro incluía a opção "Escolha a
**cidade**".
→ Rótulos explícitos `<label htmlFor>` em todos os campos (melhor para leitores de tela também).

**ERR-19 — Depois do E2E, outro servidor mostrou a logo de teste.**
O banco tinha sido restaurado, mas o cache em disco (`.next`) guardava a página gerada durante o
teste, e a invalidação vivia só na memória do servidor do teste, que já tinha encerrado.
→ O `restore()` do teste agora também regenera a home antes de terminar. Era um artefato de
teste, não um defeito do produto.

**ERR-20 — E2E da busca falhava às vezes ao comparar resultados.**
Os cards chegam por streaming depois do carregamento da página, e o teste os lia cedo demais (lista vazia).
→ Os utilitários do teste esperam o contador de resultados aparecer antes de ler. Rodado duas vezes seguidas: 9/9.

**ERR-21 — Ajustes visuais da busca.**
Na inspeção por screenshot: o texto "Todos" estava cortado nos seletores de quartos/banheiros/vagas
e o rótulo "Área máxima (m²)" quebrava a linha, desalinhando os campos.
→ Opção vazia passou a ser "–" e os rótulos viraram "Área mín. (m²)" / "Área máx. (m²)".

### Página do imóvel, lançamentos e SEO (Tasks 8–10)

**ERR-22 — E2E "falhava" por erro de compilação, não por comportamento.**
O build do Next checava os tipos também dos testes; um teste importando um arquivo ainda
inexistente derrubava o build inteiro, e o teste nunca chegava a rodar.
→ Criado `tsconfig.build.json` (o build tipa só o app) e o script `npm run typecheck` (tipa tudo,
incluindo testes). A partir daí o E2E falhou pelo motivo certo: 7 falhas antes da implementação.

**ERR-23 — Cor do círculo no mapa não aplicava.**
O Leaflet escreve a cor como atributo SVG, onde variáveis CSS (`var(--brand-primary)`) não funcionam.
→ A cor da marca é calculada no servidor e passada ao mapa como valor.

**ERR-24 — "404" de imóvel não publicado saía com status 200.**
No Next 16 com Cache Components, a página começa a ser enviada (status 200) antes de saber se o
imóvel existe; um `notFound()` depois disso mostra a mensagem mas mantém o 200 (comportamento
documentado). Buscadores tratariam como página válida.
→ Criado `src/proxy.ts`: antes de renderizar, uma consulta leve verifica se o slug está publicado;
se não, reescreve para uma rota interna que é gerada no build já como 404. Resultado: 404 real
para não publicado e inexistente (imóveis e lançamentos).

**ERR-25 — (esperado) Lançamentos e institucionais falharam antes da implementação.**
4/5 e 8/9 falharam como esperado; os que passaram já eram garantidos (404 de inexistente pelo
proxy; links do rodapé criados na Task 6).

### Revisão final do branch inteiro

Um revisor independente (outra instância, sem o contexto da implementação) revisou todo o código.
Resultado: **0 críticos, 2 importantes, 10 menores**. As correções seguiram o mesmo método:
teste que reproduz o problema, falha confirmada, correção, teste passando, suíte completa.

**ERR-26 — (Importante) URL com números enormes derrubava a busca.**
`?quartos=10000000000`, `?banheiros=1e21`, `?pagina=1e18` estouravam os tipos do Postgres (erro
22003/22P02). O site mostrava a tela de erro padrão — contrariando "nunca erro por causa da URL".
Os testes anteriores cobriam texto e negativos, mas não números gigantes.
→ `parseFilters` ganhou tetos (`LIMITS`: contagens ≤ 99, página ≤ 10.000, preço ≤ 999.999.999.999,
área ≤ 99.999.999); valores acima são ignorados. Adicionada a tela `src/app/error.tsx` para
erros inesperados. Provas: 3 testes unitários falharam e passaram; o novo E2E foi rodado contra
o código antigo (falhou) e o novo (passou).

**ERR-27 — (Importante) Cards sem foco visível no teclado.**
O link do card tinha `focus:outline-none` sem estilo substituto: quem navega com Tab não via onde
estava (WCAG 2.4.7).
→ Anel de foco no card inteiro (imóvel e empreendimento). Teste unitário falhou e passou.

**ERR-28 — (Menor → reclassificado como Importante) Cor de marca clara deixava preços ilegíveis.**
O contraste era calculado só para texto **sobre** a cor da marca. Uma imobiliária com cor
amarela teria preços e links quase invisíveis sobre fundo branco, e selos ilegíveis. Foi
reclassificado porque afeta diretamente um cliente real do modelo.
→ `theme.ts` gera `--brand-text` / `--brand-secondary-text` (a cor escurecida até contraste 4,5:1)
e `--brand-secondary-contrast` (texto dos selos). Componentes trocaram `text-brand` por
`text-brand-text`. 3 testes falharam e passaram. Um deles passava "por acaso" na primeira versão
(variável inexistente virava preto no cálculo) e foi reforçado antes da correção.

**ERR-29 — (Decisão revista) `AGENCY_SLUG` errado em produção publicava um site vazio.**
Com o slug digitado errado, o site subia como "Imobiliária", sem imóveis, e todo detalhe dava 404.
O único sinal era um aviso no log.
→ Em **produção**, `getAgency()` agora falha com a mensagem "AGENCY_SLUG=… não existe na tabela
agencies" (o build para). Em desenvolvimento mantém a configuração neutra. 1 teste falhou e passou.

## 5. Decisões tomadas durante a implementação

Decisões tomadas sem consulta prévia, registradas com o motivo e o custo caso estejam erradas.

| # | Decisão | Motivo | Custo se estiver errada |
|---|---|---|---|
| D-01 | Branch `fase1-site-publico` em vez de trabalhar no `main` | `main` sem commits; preservar | Fazer o merge depois |
| D-02 | Next.js 16 em vez de 15 | Versão atual, suportada | APIs diferentes das assumidas no plano |
| D-03 | Leitura pública sem cookies (`createServerClient` simples) | Fase 1 não tem login; cookies impediriam o cache | Fase 2 adiciona um cliente com sessão |
| D-04 | Fotos de demonstração são ilustrações geradas | Zero risco de direitos autorais; reproduzíveis | Demonstração menos realista (basta trocar os arquivos) |
| D-05 | Seed recria as fotos da agência a cada execução | Mantém contagens iguais (idempotência) | Fotos adicionadas à mão na agência demo somem ao rodar o seed |
| D-06 | View `property_locations` | Limite de 1000 linhas do PostgREST | Uma view a mais |
| D-07 | Cache de 1 min + `/api/revalidate` | Exigência do Next 16; desempenho | Até 1 min de atraso sem chamar a rota |
| D-08 | `<img>` simples em vez de `next/image` | Endereço do Storage varia por instalação | Sem redimensionamento automático (rever na fase 2) |
| D-09 | Fundo da home = foto do 1º destaque | Sem imagem fixa de marca no código | A capa pode parecer "foto de anúncio" |
| D-10 | Proxy para 404 real | Ver ERR-24 | +1 consulta leve por acesso/prefetch de detalhe |
| D-11 | Mapa com círculo de 250 m | Privacidade do endereço | Menos preciso para o visitante |
| D-12 | URL canônica da busca sem `pagina` | Evitar páginas duplicadas | Buscadores percorrem menos as páginas 2+ (imóveis seguem no sitemap). O revisor sugeriu manter `pagina`; mantida a decisão por ora |
| D-13 | Capa do empreendimento = foto de uma unidade | Não há tabela de fotos de empreendimento na fase 1 | Pode mostrar uma foto interna |
| D-14 | Textos de LGPD/termos são um modelo | Não substituem orientação jurídica | Cada imobiliária deve revisar com seu jurídico |
| D-15 | Produção falha com `AGENCY_SLUG` inválido | Ver ERR-29 | Deploy sem a linha da agência não sobe |

## 6. Pendências conhecidas (não corrigidas)

Apontadas como **menores** na revisão final. Registradas para decisão; nenhuma impede o uso.

| # | Pendência | Efeito | Sugestão |
|---|---|---|---|
| P-01 | Verde do WhatsApp (`#25d366`) com texto branco tem contraste ~2:1 | Botão menos legível para baixa visão | Verde mais escuro (`#128c4a`) |
| P-02 | `?cidade=<qualquer coisa>` gera página indexável sem resultados | Páginas vazias podem ser indexadas | `noindex` quando não houver resultados |
| P-03 | `listDevelopments` baixa todas as unidades e fotos só para contar e escolher a capa | Mais lento com muitos lançamentos; capa pode variar | Contagem no banco + consulta ordenada para a capa |
| P-04 | `/api/revalidate` com corpo `null` responde 500 | Só afeta quem já tem o segredo | Validar o corpo |
| P-05 | Sitemap fica até 1 h desatualizado sem chamar a revalidação | Imóvel despublicado pode ficar até 1 h no sitemap | Fase 2: o painel chama a revalidação ao publicar/despublicar |
| P-06 | Filtros de quartos/banheiros/vagas só oferecem 1+ a 4+ | Link com `quartos=6` filtra certo, mas o campo mostra "–" | Incluir o valor atual nas opções |
| P-07 | Sem `NEXT_PUBLIC_SITE_URL`, links na mensagem do WhatsApp e canônicos ficam relativos | Link quebrado na mensagem | Avisar na inicialização |
| P-08 | Bucket de fotos público com caminhos previsíveis | Foto de imóvel não publicado acessível se alguém adivinhar o caminho | Fase 2: nomes de arquivo aleatórios (UUID) no upload |

## 7. Como rodar os testes

```bash
npx supabase start     # Supabase local (Docker)
npm run seed           # dados de demonstração (integração e E2E dependem deles)
npm run lint
npm run typecheck
npm test               # unitários
npm run test:int       # integração
npm run test:e2e       # ponta a ponta (faz build; porta 3100)
```

Relatórios de falha do Playwright ficam em `test-results/` (com trace para reprodução).
