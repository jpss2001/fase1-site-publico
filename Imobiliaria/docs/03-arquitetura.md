# Arquitetura — Fase 1

Visão técnica para quem vai manter ou estender o código. Requisitos: [01-requisitos.md](01-requisitos.md).

## 1. Visão geral

```
 Navegador ──► Vercel / next start
                 │
                 ├─ src/proxy.ts ───────────── (só /imoveis/:slug e /lancamentos/:slug)
                 │      └─ slug publicado? não → reescreve p/ /nao-encontrado/* → 404 real
                 │
                 ├─ Páginas (Server Components, src/app/**)
                 │      └─ src/lib/data/cached.ts  ("use cache", 1 min, tags)
                 │            └─ src/lib/data/*.ts  (consultas puras, testáveis)
                 │                  └─ Supabase (chave pública "anon")
                 │                        └─ Postgres + RLS: só lê o que está publicado
                 │
                 ├─ Client Components (filtros, galeria, mapa, busca rápida)
                 │      └─ navegam mudando a URL; não acessam o banco
                 │
                 └─ POST /api/revalidate (segredo) ── limpa o cache por tag
```

**Princípios**
1. **Uma instalação por imobiliária.** Nada de marca no código: tudo vem da linha de `agencies` indicada por `AGENCY_SLUG`.
2. **Segurança no banco.** A RLS impede o público de ver não publicados ou de gravar, mesmo que o código erre. O código filtra de novo (`published = true`), como primeira barreira.
3. **Filtros só na URL.** A busca é uma função da URL: compartilhável, recarregável e cacheável.
4. **Camada de dados pura + casca de cache.** `src/lib/data/*.ts` não conhece o Next (testada com Vitest contra o banco). `cached.ts` adiciona o cache do Next só para as páginas.

## 2. Estrutura de pastas

```
Imobiliaria/
├─ docs/                      ← esta documentação, spec, plano, identidade visual
├─ e2e/                       ← testes ponta a ponta (Playwright)
├─ public/placeholder-imovel.svg
├─ scripts/
│   ├─ seed-demo.ts           ← dados de demonstração (npm run seed)
│   ├─ demo-photos/           ← 16 fotos livres (Wikimedia Commons) + creditos.json
│   ├─ docs-pdf.mjs           ← gera docs/documentacao-fase1.pdf (npm run docs:pdf)
│   └─ vitest.mjs             ← executa o Vitest corrigindo a letra da unidade (Windows)
├─ supabase/
│   ├─ config.jsonc           ← Supabase local
│   └─ migrations/            ← schema do banco (versionado)
└─ src/
    ├─ proxy.ts               ← 404 real para slugs não publicados
    ├─ app/                   ← rotas (páginas, sitemap, robots, API)
    ├─ components/            ← componentes de interface
    ├─ lib/
    │   ├─ data/              ← consultas ao banco (+ cached.ts)
    │   ├─ search/filters.ts  ← URL ↔ filtros (validação)
    │   ├─ seo/sitemap.ts
    │   ├─ supabase/          ← clientes (público e de serviço)
    │   ├─ theme.ts           ← cores da marca → variáveis CSS (com contraste)
    │   ├─ contact.ts, format.ts, geo.ts, default-texts.ts, features.ts, types.ts
    │   └─ database.types.ts  ← GERADO (npm run db:types) — não editar
    └─ test/                  ← testes de integração (*.int.test.ts) e setup
```

## 3. Rotas

| Rota | Arquivo | Tipo de renderização |
|---|---|---|
| `/` | `app/page.tsx` | Estática com cache (1 min) |
| `/imoveis` | `app/imoveis/page.tsx` | Casca estática + resultado em streaming (depende da URL) |
| `/imoveis/[slug]` | `app/imoveis/[slug]/page.tsx` | Casca + conteúdo em streaming; 404 decidido no proxy |
| `/lancamentos` | `app/lancamentos/page.tsx` | Estática com cache |
| `/lancamentos/[slug]` | `app/lancamentos/[slug]/page.tsx` | Igual ao imóvel |
| `/sobre`, `/privacidade`, `/termos`, `/contato` | `app/<rota>/page.tsx` | Estáticas com cache |
| `/creditos` | `app/creditos/page.tsx` | Estática com cache; `noindex`; fora do sitemap |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.ts`, `app/robots.ts` | Cache de 1 h |
| `POST /api/revalidate` | `app/api/revalidate/route.ts` | Dinâmica, protegida por segredo |
| `/nao-encontrado/imovel`, `/nao-encontrado/lancamento` | `app/nao-encontrado/*` | Internas: destino do proxy (sempre 404) |

## 4. Modelo de dados (fase 1)

```
agencies (1) ──< developments (N)
    │                 │
    │                 └──< properties.development_id (unidades)
    └──< properties (N) ──< property_photos (N)
```

| Tabela | Campos principais | Observações |
|---|---|---|
| `agencies` | `slug` (único), `name`, `logo_url`, `primary_color`, `secondary_color`, `phone`, `whatsapp`, `email`, `address`, `about_text`, `privacy_text`, `terms_text`, `hero_image_url`, `hero_image_credit`, `hero_image_credit_url` | Configuração da instalação. Leitura pública. `hero_image_*`: foto do topo da home (opcional). |
| `developments` | `agency_id`, `slug`, `name`, `kind` (residencial/comercial), `city`, `neighborhood`, `expected_delivery`, `published` | Único por `(agency_id, slug)`. |
| `properties` | `agency_id`, `development_id?`, `slug`, `title`, `type`, `status`, `price`, `city`, `neighborhood`, `lat`, `lng`, `bedrooms`, `bathrooms`, `parking_spots`, `area_m2`, `featured`, `published`, `created_at`, `updated_at` | Único por `(agency_id, slug)`. `updated_at` mantido por trigger. |
| `property_photos` | `agency_id`, `property_id`, `storage_path`, `position`, `alt`, `credit`, `credit_url` | Arquivo no bucket público `property-photos`. `credit`/`credit_url` só para fotos de terceiros (licença CC); vazios em fotos próprias. |
| view `property_locations` | `agency_id`, `city`, `neighborhood` distintos de publicados | `security_invoker`: respeita a RLS de quem consulta. |

Enums: `property_type` (apartamento, casa, cobertura, terreno, sala_comercial, loja, galpao),
`property_status` (pronto, na_planta, em_construcao), `development_kind` (residencial, comercial).

Índices: `properties (agency_id, published, city, neighborhood)`, `(price)`, `(created_at)`,
`(development_id)`; `property_photos (property_id, position)`; `developments (agency_id, published)`.

Migrations: `supabase/migrations/20261125000001_catalogo.sql`, `20261125000002_property_locations.sql`, `20261125000003_photo_credits.sql`, `20261125000004_agency_hero.sql`.

## 5. Segurança

| Camada | O que faz |
|---|---|
| **RLS** | Ligada em todas as tabelas. Policies só de leitura para `anon`/`authenticated`: imóveis e empreendimentos com `published = true`; fotos só de imóvel publicado; `agencies` livre. **Nenhuma policy de escrita**: só a chave de serviço grava. |
| **Chaves** | O site usa a chave pública (`server.ts`). A chave de serviço (`admin.ts`) importa `server-only` (quebra o build se entrar no navegador) e só é usada em testes/scripts. |
| **Proxy** | Garante 404 de verdade para slug não publicado. Se a checagem falhar (banco fora), deixa passar e a página trata (404 "suave"). |
| **/api/revalidate** | Exige `x-revalidate-secret` igual a `REVALIDATE_SECRET` (comparação em tempo constante); sem a variável, recusa tudo. |
| **Mapa** | Coordenadas arredondadas (~100 m) e círculo de 250 m, nunca marcador exato. |
| **URL** | `parseFilters` descarta qualquer valor inválido ou fora dos limites dos tipos do Postgres. |

## 6. Cache e atualização (Next 16 — Cache Components)

- `next.config.ts` liga `cacheComponents`. Toda leitura do banco usada por uma página precisa
  estar **cacheada** (`"use cache"`) ou dentro de **`<Suspense>`**.
- `src/lib/data/cached.ts` envolve as consultas com `"use cache"` + `cacheLife("minutes")`
  (renova a cada ~1 min) + `cacheTag("agency" | "catalog")`.
- Páginas que dependem da URL (`/imoveis`, detalhes) ficam dentro de `<Suspense>`: a casca é
  enviada na hora e o conteúdo chega em seguida (streaming).
- **Consequência importante:** depois que o streaming começa, o status HTTP já é 200. Por isso o
  404 de slug inexistente é decidido **antes**, no `src/proxy.ts`.
- `POST /api/revalidate` chama `revalidateTag(tag, { expire: 0 })`: a próxima visita busca dados novos.
- **Janelas de atraso** sem chamar a rota: páginas até ~1 min; sitemap até ~1 h; o navegador
  pode manter dados por até ~5 min durante a navegação interna.

## 7. Tema e marca

`brandCssVars(agency)` (em `src/lib/theme.ts`) gera as variáveis CSS aplicadas no `<html>`.
Cores padrão (quando a agência não define as suas): **terracota `#b4532a` + oliva `#5f6b3a`**,
com neutros quentes (fundo areia `#f6f1ea`).

**Modo claro e escuro**
- A classe `dark` no `<html>` liga o modo escuro (`@custom-variant dark` em `globals.css`). Os
  neutros (`--page`, `--surface`, `--ink`, `--ink-muted`, `--line`, `--night`) têm um valor por modo,
  então as classes `bg-page`, `text-ink` etc. se ajustam sozinhas.
- Quem decide a classe: o script `THEME_INIT_SCRIPT` (`src/lib/theme-mode.ts`), inline no `<head>`
  e executado antes da primeira pintura. Ele usa a escolha salva no `localStorage` (`tema` =
  `claro`/`escuro`) ou, sem escolha, o modo do sistema. O botão `ThemeToggle` troca a classe e
  salva a escolha. O `<html>` tem `suppressHydrationWarning` porque a classe muda antes da hidratação.
- A cor da marca usada como texto tem duas variantes calculadas no servidor:
  `--brand-text-light` (escurecida até 4,5:1 sobre o fundo claro) e `--brand-text-dark`
  (clareada até 4,5:1 sobre o fundo escuro). O CSS aponta `--brand-text` para uma ou outra
  conforme o modo. `--brand-text` não pode vir inline: o estilo inline venceria a regra do `.dark`.
- **Regra:** nunca use cores fixas (`bg-white`, `text-black`, `gray-*`) em componentes. As exceções
  são texto branco sobre foto (topo da home), sobre o rodapé escuro e sobre os botões de WhatsApp.
O Tailwind expõe classes ligadas a elas (`src/app/globals.css`):

| Classe | Uso |
|---|---|
| `bg-brand` + `text-brand-contrast` | Botões, rodapé (fundo na cor da marca, texto legível). |
| `text-brand-text` | Cor da marca como texto sobre o fundo da página (preço, links), legível nos dois modos (4,5:1). |
| `bg-brand-secondary` + `text-brand-secondary-contrast` | Selos (Na planta, Residencial…). |
| `text-brand-secondary-text` | Cor secundária como texto. |
| `bg-page`, `bg-surface`, `text-ink`, `text-ink-muted`, `border-line` / `ring-line` | Neutros da identidade visual. |
| `bg-night` | Fundo escuro neutro do rodapé. |
| `bg-whatsapp` | Botões de WhatsApp (`#15803d`, contraste 5:1 com texto branco). |

**Movimento** (utilitários próprios em `globals.css`; nenhuma biblioteca de animação):

| Classe | Efeito |
|---|---|
| `enter`, `enter-1`, `enter-2` | Entrada única ao carregar (topo da home), em sequência. |
| `lift` | Card sobe 2 px e ganha sombra no hover. |
| `zoom-media` | Foto cresce 3% dentro da moldura no hover do card (`group`). |
| `press` | Botão escurece no hover e "afunda" 2% no clique. |
| `link-draw` | Sublinhado que se desenha no hover/foco. |

Com "reduzir movimento" ligado no sistema, todas as animações e transições ficam instantâneas.

Espaço antes do rodapé: `<main>` ganha `pb-20`, exceto quando a página termina numa faixa de cor
marcada com `data-end-band`. A home usa isso.

## 8. Decisões técnicas importantes

As decisões tomadas durante a implementação, com o motivo e o custo se estiverem erradas,
estão em [04-testes-e-historico.md §5](04-testes-e-historico.md#5-decisões-tomadas-durante-a-implementação).
