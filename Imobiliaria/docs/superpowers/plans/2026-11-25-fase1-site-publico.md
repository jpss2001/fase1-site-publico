# Fase 1 — Base + Site Público — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Projeto Next.js + Supabase funcionando, com configuração de marca por imobiliária, catálogo de imóveis/empreendimentos no banco (com RLS) e o site público completo: home, busca com filtros, página do imóvel, lançamentos, páginas institucionais e SEO.

**Architecture:** Um único app Next.js (App Router, TypeScript) na pasta `Imobiliaria/`, lendo do Supabase via Server Components com a chave anônima; RLS só expõe ao público imóveis publicados. A marca (nome, cores, contatos, textos) vem da tabela `agencies` e é injetada como variáveis CSS. Dados de demonstração são criados por script com a chave de serviço.

**Tech Stack:** Node.js 26 LTS (já instalado: v26.13.1), Docker Desktop (Supabase local), Next.js 15 (App Router), TypeScript, Tailwind CSS 4, Supabase (Postgres, Storage, `@supabase/ssr`, `@supabase/supabase-js`, Supabase CLI para migrations), Vitest + Testing Library, Playwright, Leaflet/react-leaflet (OpenStreetMap).

**Spec:** `Imobiliaria/docs/superpowers/specs/2026-11-25-imobiliaria-design.md` (§7.1, §8, §9, §10 fase 1)

**Desvio da spec, consciente:** a spec coloca "cadastro de imóveis pelo admin" na fase 1, mas o painel admin depende de login (fase 2). Na fase 1 o catálogo é alimentado pelo script de demonstração e pelo Supabase Studio; o CRUD de imóveis do admin entra no plano da fase 2. Pelo mesmo motivo, a página do imóvel mostra o contato da imobiliária (não o "corretor responsável") até os corretores existirem na fase 2, e o botão "Agendar visita" fica desligado até a fase 3.

## Global Constraints

- Idioma único: pt-BR. Preços sempre com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Nenhum nome, cor, contato ou texto de imobiliária fixo no código: tudo vem de `agencies` (com defaults neutros no código).
- Toda tabela de negócio tem `agency_id uuid not null references agencies(id)`.
- RLS habilitado em **todas** as tabelas; nenhuma tabela sem policy.
- `SUPABASE_SERVICE_ROLE_KEY` só em scripts e código de servidor; nunca em arquivo importado por Client Component (nunca com prefixo `NEXT_PUBLIC_`).
- **Gate de design:** a Task 5 (perguntas de design/estética ao usuário) precisa estar concluída antes de qualquer task que cria telas (Tasks 6–10). Não escolher estilo visual sozinho.
- Parâmetros de busca na URL (nomes fixos): `cidade`, `bairro`, `tipo`, `status`, `precoMin`, `precoMax`, `quartos`, `banheiros`, `vagas`, `areaMin`, `areaMax`, `ordem`, `pagina`. Tamanho de página: 12.
- Todos os comandos rodam dentro de `Imobiliaria/`. O repositório git é `Sites_Vendas/`.

## Review Focus

1. **URL de busca malformada** (`?precoMin=abc`, `?tipo=xyz`, `?pagina=-3`, `?precoMin=900000&precoMax=100000`): parâmetros inválidos são ignorados, mín/máx invertidos são trocados, página vira 1. Nunca erro 500. → testes na Task 4.
2. **Imóvel não publicado acessado direto pelo slug**: 404, sem vazar dados; também ausente da busca, da home e do sitemap. → Tasks 2, 8, 10.
3. **Imóvel sem fotos**: mostra imagem padrão, sem quebrar cards nem galeria. → Tasks 6, 8.
4. **Imobiliária sem WhatsApp, logo ou endereço configurados**: botão/bloco correspondente some, nome aparece em texto no lugar da logo. → Tasks 5, 6.
5. **Página além da última** (`?pagina=999`) **ou busca sem resultados**: estado vazio com link para limpar filtros, não erro. → Task 7.

---

### Task 1: Ambiente e scaffold do projeto

**Files:**
- Create: `Imobiliaria/` (scaffold Next.js), `Imobiliaria/.env.example`, `Imobiliaria/vitest.config.ts`, `Imobiliaria/playwright.config.ts`, `Imobiliaria/src/test/smoke.test.ts`, `Sites_Vendas/.gitignore`
- Modify: `Imobiliaria/package.json` (scripts)

**Interfaces:**
- Produces: scripts npm `dev`, `build`, `test` (vitest unit), `test:int` (vitest, arquivos `*.int.test.ts`), `test:e2e` (playwright), `db:push`, `db:reset`, `db:types`, `seed`; variáveis em `.env.example`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`, `AGENCY_SLUG`.

- [ ] **Step 1:** Pré-requisitos: Node.js 26 LTS (instalado) e Docker Desktop rodando (instalado pelo usuário). Verificar: `node -v` → `v26.x`; `docker info` sem erro. Desenvolvimento usa **Supabase local** (`npx supabase start`); `.env.local` recebe a URL e as chaves que o `supabase start` imprime.
- [ ] **Step 2:** Scaffold em `Imobiliaria/` com `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm` (a pasta já contém `docs/`; manter). Instalar `@supabase/supabase-js @supabase/ssr` e dev: `vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom jsdom @playwright/test supabase tsx`.
- [ ] **Step 3:** Escrever `src/test/smoke.test.ts` (`expect(1 + 1).toBe(2)`), configurar vitest (`jsdom`, exclui `*.int.test.ts` do `test` e inclui só eles em `test:int`), `npx supabase init` + `npx supabase start`. Script `db:push` = `supabase migration up` (local); `db:reset` = `supabase db reset`.
- [ ] **Step 4:** Rodar `npm test` → PASS; `npm run build` → build concluído sem erros.
- [ ] **Step 5:** `.gitignore` na raiz cobre `node_modules`, `.next`, `.env*.local`, `playwright-report`, `test-results`. Commit: `chore: scaffold Next.js + Supabase para modelo imobiliário`.

### Task 2: Schema do catálogo + RLS

**Files:**
- Create: `Imobiliaria/supabase/migrations/20261125000001_catalogo.sql`, `Imobiliaria/src/lib/database.types.ts` (gerado), `Imobiliaria/src/lib/supabase/server.ts`, `Imobiliaria/src/lib/supabase/admin.ts`, `Imobiliaria/src/test/rls-catalogo.int.test.ts`

**Interfaces:**
- Produces:
  - Tabelas: `agencies` (id, slug unique, name, logo_url, primary_color, secondary_color, phone, whatsapp, email, address, about_text, privacy_text, terms_text, created_at); `developments` (id, agency_id, slug, name, kind `residencial|comercial`, description, city, neighborhood, address, expected_delivery date, published bool, created_at); `properties` (id, agency_id, development_id null, slug, title, description, type `apartamento|casa|terreno|sala_comercial|loja|galpao|cobertura`, status `pronto|na_planta|em_construcao`, price numeric(14,2), city, neighborhood, address, lat, lng, bedrooms, bathrooms, parking_spots, area_m2 numeric(10,2), featured bool, published bool, created_at, updated_at); `property_photos` (id, agency_id, property_id, storage_path, position int, alt). Unique `(agency_id, slug)` em properties e developments.
  - Índices: properties `(agency_id, published, city, neighborhood)`, `(price)`, `(created_at)`.
  - Bucket público `property-photos`.
  - `createServerClient(): SupabaseClient<Database>` (anon, server components) em `server.ts`; `createAdminClient()` (service role, `import 'server-only'`) em `admin.ts`.

- [ ] **Step 1: Teste de integração que falha** — `rls-catalogo.int.test.ts` usando cliente anon e cliente admin (cria dados próprios com slugs `rls-test-*` e apaga no `afterAll`):
  - `anon lê imóvel publicado` → 1 linha
  - `anon não lê imóvel não publicado` → 0 linhas
  - `anon não lê fotos de imóvel não publicado` → 0 linhas
  - `anon não insere/atualiza/apaga em properties, developments, agencies` → erro ou 0 linhas afetadas
  - `anon lê agencies` → linha existe
- [ ] **Step 2:** `npm run test:int` → FAIL (tabelas inexistentes).
- [ ] **Step 3:** Escrever a migration: tabelas, enums, índices, `enable row level security` em todas, policies `select` para `anon, authenticated` com `published = true` (fotos: via `exists` no imóvel publicado; agencies: select livre). Sem policies de escrita. Trigger `updated_at`. `npm run db:push && npm run db:types`.
- [ ] **Step 4:** `npm run test:int` → PASS.
- [ ] **Step 5:** Commit: `feat(db): schema do catálogo com RLS`.

### Task 3: Dados de demonstração

**Files:**
- Create: `Imobiliaria/scripts/seed-demo.ts`, `Imobiliaria/scripts/demo-photos/` (8–10 imagens genéricas livres de direitos), `Imobiliaria/src/test/seed.int.test.ts`

**Interfaces:**
- Consumes: `createAdminClient()` (Task 2).
- Produces: `npm run seed` cria a agência `AGENCY_SLUG` ("Imobiliária Demonstração"), 3 empreendimentos (2 residenciais, 1 comercial) com unidades, ~200 imóveis em 3 cidades × 4–6 bairros cada, todos os tipos e status, ~10% não publicados, ~8 em destaque, alguns sem fotos.

- [ ] **Step 1:** Teste `seed.int.test.ts`: rodar o seed duas vezes → contagem de `properties` da agência é igual nas duas; existe ≥1 imóvel não publicado; existe ≥1 imóvel publicado sem fotos; existe ≥1 unidade com `development_id`.
- [ ] **Step 2:** `npm run test:int -- seed` → FAIL.
- [ ] **Step 3:** Implementar `seed-demo.ts` (idempotente via upsert por `(agency_id, slug)`; geração determinística com semente fixa; upload das fotos para o bucket).
- [ ] **Step 4:** `npm run test:int -- seed` → PASS.
- [ ] **Step 5:** Commit: `feat: script de dados de demonstração`.

### Task 4: Camada de dados — busca, imóvel, agência

**Files:**
- Create: `Imobiliaria/src/lib/search/filters.ts`, `Imobiliaria/src/lib/search/filters.test.ts`, `Imobiliaria/src/lib/data/properties.ts`, `Imobiliaria/src/lib/data/agency.ts`, `Imobiliaria/src/lib/data/developments.ts`, `Imobiliaria/src/lib/format.ts`, `Imobiliaria/src/lib/format.test.ts`, `Imobiliaria/src/test/data.int.test.ts`

**Interfaces:**
- Consumes: `createServerClient()`, `Database` types (Task 2).
- Produces:
  - `type PropertyFilters = { cidade?: string; bairro?: string; tipo?: PropertyType; status?: PropertyStatus; precoMin?: number; precoMax?: number; quartos?: number; banheiros?: number; vagas?: number; areaMin?: number; areaMax?: number; ordem: 'recentes'|'preco_asc'|'preco_desc'|'area_desc'; pagina: number }`
  - `parseFilters(params: Record<string, string | string[] | undefined>): PropertyFilters`
  - `filtersToQuery(f: PropertyFilters): string` (omite defaults: `ordem=recentes`, `pagina=1`)
  - `searchProperties(f: PropertyFilters): Promise<{ items: PropertyCard[]; total: number; pagina: number; totalPaginas: number }>` — `PropertyCard = { slug, title, type, status, price, city, neighborhood, bedrooms, bathrooms, parking_spots, area_m2, coverUrl: string | null }`
  - `getPropertyBySlug(slug: string): Promise<PropertyDetail | null>` (inclui `photos: {url, alt}[]`, `development: {slug, name} | null`)
  - `listFeatured(limit = 8): Promise<PropertyCard[]>`, `listCities(): Promise<{ city: string; neighborhoods: string[] }[]>`
  - `getAgency(): Promise<Agency>` (pela `AGENCY_SLUG`, com `cache()` do React)
  - `listDevelopments()`, `getDevelopmentBySlug(slug)` → inclui `units: PropertyCard[]` publicadas
  - `formatBRL(n: number): string`, `formatArea(n: number): string` (`"85 m²"`)

- [ ] **Step 1: Testes unitários que falham** (`filters.test.ts`):
  - `parseFilters({ precoMin: 'abc' }).precoMin` → `undefined`
  - `parseFilters({ tipo: 'xyz' }).tipo` → `undefined`
  - `parseFilters({ pagina: '-3' }).pagina` → `1`; `{ pagina: '2.7' }` → `2`
  - `parseFilters({ precoMin: '900000', precoMax: '100000' })` → `{ precoMin: 100000, precoMax: 900000 }`
  - `parseFilters({ quartos: ['2','3'] }).quartos` → `2` (usa o primeiro)
  - `parseFilters({ ordem: 'qualquer' }).ordem` → `'recentes'`
  - `filtersToQuery(parseFilters({ cidade: 'Campinas', pagina: '1' }))` → `'cidade=Campinas'`
  - ida e volta: `parseFilters(Object.fromEntries(new URLSearchParams(filtersToQuery(f))))` igual a `f`
  - `format.test.ts`: `formatBRL(450000)` → `'R$ 450.000,00'` (normalizar espaço não separável); `formatArea(85)` → `'85 m²'`
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `filters.ts` e `format.ts`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Testes de integração** (`data.int.test.ts`, sobre os dados do seed): filtro por cidade retorna só aquela cidade; `precoMin/precoMax` respeitados; `quartos: 3` retorna só ≥3; ordem `preco_asc` é crescente; `pagina: 999` → `items: []` com `total` correto; `getPropertyBySlug` de não publicado → `null`; slug inexistente → `null`; `listFeatured` só traz publicados.
- [ ] **Step 6:** Implementar `properties.ts`, `agency.ts`, `developments.ts`. `npm run test:int` → PASS.
- [ ] **Step 7:** Commit: `feat: camada de dados de busca e catálogo`.

### Task 5: Gate de design + tema da marca

**Files:**
- Create: `Imobiliaria/docs/superpowers/specs/2026-11-25-identidade-visual.md`, `Imobiliaria/src/lib/theme.ts`, `Imobiliaria/src/lib/theme.test.ts`
- Modify: `Imobiliaria/src/app/globals.css`, `Imobiliaria/src/app/layout.tsx`

**Interfaces:**
- Consumes: `getAgency()` (Task 4).
- Produces: `brandCssVars(agency: Pick<Agency,'primary_color'|'secondary_color'>): Record<'--brand-primary'|'--brand-secondary'|'--brand-primary-contrast', string>`; classes Tailwind `bg-brand`, `text-brand`, `bg-brand-secondary` mapeadas às variáveis; decisões visuais registradas no doc de identidade visual.

- [ ] **Step 1: Perguntar ao usuário** (uma pergunta por vez, mostrando mockups se ele aceitar): público-alvo e posicionamento (popular, médio, alto padrão), referências de sites que gosta/não gosta, sensação desejada (sóbrio, moderno, acolhedor…), paleta padrão do modelo, tipografia, peso das fotos vs. texto, modo escuro sim/não. Registrar respostas e decisões em `identidade-visual.md`. **Não seguir sem as respostas.**
- [ ] **Step 2: Teste que falha** (`theme.test.ts`): cor hex válida vira a variável; hex inválido (`'azul'`, `null`) cai no default do modelo; `--brand-primary-contrast` é `#ffffff` para cor escura e `#111111` para cor clara (contraste WCAG ≥ 4.5).
- [ ] **Step 3:** `npm test -- theme` → FAIL. Implementar `theme.ts`; aplicar as variáveis no `<html>` em `layout.tsx`; fontes/tokens conforme o doc de identidade.
- [ ] **Step 4:** `npm test -- theme` → PASS.
- [ ] **Step 5:** Commit: `feat: tema da marca configurável e identidade visual`.

### Task 6: Layout global + Home

**Files:**
- Create: `Imobiliaria/src/components/SiteHeader.tsx`, `SiteFooter.tsx`, `PropertyCard.tsx`, `QuickSearch.tsx`, `WhatsAppButton.tsx` (todos em `src/components/`), `Imobiliaria/src/lib/contact.ts`, `Imobiliaria/src/lib/contact.test.ts`, `Imobiliaria/src/components/PropertyCard.test.tsx`, `Imobiliaria/e2e/home.spec.ts`, `Imobiliaria/public/placeholder-imovel.svg`
- Modify: `Imobiliaria/src/app/layout.tsx`, `Imobiliaria/src/app/page.tsx`

**Interfaces:**
- Consumes: `getAgency`, `listFeatured`, `listCities`, `listDevelopments`, `formatBRL`, `formatArea`, `filtersToQuery`.
- Produces: `whatsappLink(phone: string | null, message?: string): string | null`; `<PropertyCard property={PropertyCard} />`; `<WhatsAppButton />` (some quando `whatsapp` é nulo).

- [ ] **Step 1: Testes que falham:**
  - `contact.test.ts`: `whatsappLink('(19) 99999-0000')` → `'https://wa.me/5519999990000'`; já com `+55` não duplica; `null`/`''` → `null`; mensagem é URL-encoded em `?text=`.
  - `PropertyCard.test.tsx`: com `coverUrl: null` renderiza `/placeholder-imovel.svg`; mostra preço formatado e link para `/imoveis/<slug>`.
  - `e2e/home.spec.ts`: home mostra o nome da agência, ≥1 card em destaque, busca rápida com cidade leva a `/imoveis?cidade=...`; com agência sem `whatsapp` (fixture via admin client) o botão não aparece; sem `logo_url` aparece o nome em texto.
- [ ] **Step 2:** `npm test` e `npm run test:e2e -- home` → FAIL.
- [ ] **Step 3:** Implementar componentes e home (busca rápida, destaques, lançamentos, bloco de contato), seguindo `identidade-visual.md`. Responsivo.
- [ ] **Step 4:** Testes → PASS.
- [ ] **Step 5:** Commit: `feat: layout global e home`.

### Task 7: Página de busca `/imoveis`

**Files:**
- Create: `Imobiliaria/src/app/imoveis/page.tsx`, `Imobiliaria/src/components/SearchFilters.tsx`, `Imobiliaria/src/components/Pagination.tsx`, `Imobiliaria/e2e/busca.spec.ts`

**Interfaces:**
- Consumes: `parseFilters`, `filtersToQuery`, `searchProperties`, `listCities`, `<PropertyCard>`.
- Produces: rota `/imoveis` (Server Component; filtros só na URL; `SearchFilters` é Client Component que faz `router.push('/imoveis?' + filtersToQuery(...))`, bairro dependente da cidade).

- [ ] **Step 1: E2E que falha** (`busca.spec.ts`):
  - aplicar cidade + preço máximo → URL contém `cidade=` e `precoMax=`; todos os cards respeitam o preço
  - recarregar a URL copiada → mesmos filtros preenchidos e mesmos resultados
  - trocar ordem para "Menor preço" → primeiro card tem o menor preço da página
  - paginação: página 2 mostra cards diferentes; total exibido ("N imóveis encontrados")
  - `/imoveis?pagina=999` e filtros sem resultado → mensagem de vazio + link "Limpar filtros" para `/imoveis`
  - `/imoveis?precoMin=abc&tipo=xyz` → página carrega (status 200) com resultados sem filtro
- [ ] **Step 2:** `npm run test:e2e -- busca` → FAIL.
- [ ] **Step 3:** Implementar página, filtros, ordenação, paginação; `generateMetadata` com título refletindo cidade/tipo.
- [ ] **Step 4:** `npm run test:e2e -- busca` → PASS.
- [ ] **Step 5:** Commit: `feat: busca de imóveis com filtros na URL`.

### Task 8: Página do imóvel `/imoveis/[slug]`

**Files:**
- Create: `Imobiliaria/src/app/imoveis/[slug]/page.tsx`, `Imobiliaria/src/app/imoveis/[slug]/not-found.tsx`, `Imobiliaria/src/components/Gallery.tsx`, `Imobiliaria/src/components/PropertyMap.tsx`, `Imobiliaria/src/lib/geo.ts`, `Imobiliaria/src/lib/geo.test.ts`, `Imobiliaria/src/lib/features.ts`, `Imobiliaria/e2e/imovel.spec.ts`

**Interfaces:**
- Consumes: `getPropertyBySlug`, `getAgency`, `whatsappLink`, `formatBRL`, `formatArea`.
- Produces: `approximateLocation(lat: number, lng: number): { lat: number; lng: number }` (arredonda a 3 casas, ~100 m — nunca expõe o endereço exato no mapa); `features: { visits: boolean }` em `features.ts` (`visits: false` na fase 1; botão "Agendar visita" só aparece quando `true` — a fase 3 liga).

- [ ] **Step 1: Testes que falham:**
  - `geo.test.ts`: `approximateLocation(-22.905612, -47.060841)` → `{ lat: -22.906, lng: -47.061 }`
  - `imovel.spec.ts`: imóvel publicado mostra título, preço, características, galeria e botão WhatsApp com mensagem citando o título; imóvel sem fotos mostra placeholder; slug de imóvel não publicado → 404; slug inexistente → 404; unidade de empreendimento mostra link para `/lancamentos/<slug>`; botão "Agendar visita" ausente.
- [ ] **Step 2:** Testes → FAIL.
- [ ] **Step 3:** Implementar página (mapa com `react-leaflet` carregado só no cliente via `dynamic(..., { ssr: false })`; sem lat/lng → não mostra mapa), `generateMetadata` com título, descrição e imagem Open Graph.
- [ ] **Step 4:** Testes → PASS.
- [ ] **Step 5:** Commit: `feat: página de detalhe do imóvel`.

### Task 9: Lançamentos `/lancamentos` e `/lancamentos/[slug]`

**Files:**
- Create: `Imobiliaria/src/app/lancamentos/page.tsx`, `Imobiliaria/src/app/lancamentos/[slug]/page.tsx`, `Imobiliaria/e2e/lancamentos.spec.ts`

**Interfaces:**
- Consumes: `listDevelopments`, `getDevelopmentBySlug`, `<PropertyCard>`.
- Produces: rotas públicas de empreendimentos (sem nenhum dado de compradores; andamento de obra entra na fase 5).

- [ ] **Step 1: E2E que falha:** lista mostra os 3 empreendimentos do seed com tipo (residencial/comercial) e previsão de entrega ("Entrega prevista: jun/2028"); página do empreendimento lista só unidades publicadas; empreendimento não publicado ou inexistente → 404.
- [ ] **Step 2:** `npm run test:e2e -- lancamentos` → FAIL.
- [ ] **Step 3:** Implementar as duas páginas.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5:** Commit: `feat: páginas de lançamentos`.

### Task 10: Páginas institucionais + SEO

**Files:**
- Create: `Imobiliaria/src/app/sobre/page.tsx`, `contato/page.tsx`, `privacidade/page.tsx`, `termos/page.tsx` (em `src/app/`), `Imobiliaria/src/app/sitemap.ts`, `Imobiliaria/src/app/robots.ts`, `Imobiliaria/src/lib/default-texts.ts`, `Imobiliaria/src/test/sitemap.int.test.ts`, `Imobiliaria/e2e/institucional.spec.ts`

**Interfaces:**
- Consumes: `getAgency`, `searchProperties`/consulta de slugs publicados, `listDevelopments`.
- Produces: textos institucionais vêm de `agencies.about_text/privacy_text/terms_text`, com modelos neutros em `default-texts.ts` (privacidade cita LGPD e usa o nome da agência por interpolação).

- [ ] **Step 1: Testes que falham:** `sitemap.int.test.ts`: sitemap contém `/imoveis/<slug>` de publicado e **não** contém slug de não publicado; contém `/lancamentos/<slug>` publicados; URLs absolutas com `NEXT_PUBLIC_SITE_URL`. `institucional.spec.ts`: as 4 páginas carregam; contato mostra apenas os canais configurados; privacidade contém o nome da agência; footer linka as 4.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3:** Implementar páginas, `sitemap.ts`, `robots.ts`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5:** Commit: `feat: páginas institucionais e SEO`.

### Task 11: Verificação final + README

**Files:**
- Create: `Imobiliaria/README.md`

- [ ] **Step 1:** README: pré-requisitos, `.env.local`, `db:push`, `seed`, `dev`, testes, e como publicar uma nova instalação na Vercel (passo a passo curto).
- [ ] **Step 2:** Rodar `npm run lint && npm test && npm run test:int && npm run build && npm run test:e2e` → tudo verde.
- [ ] **Step 3:** Commit: `docs: README da fase 1`.
