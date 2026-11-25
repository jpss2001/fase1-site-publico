# Modelo de site para imobiliárias — Fase 1 (site público)

Site público de imobiliária: home, busca com filtros na URL, página do imóvel com galeria e mapa
aproximado, lançamentos, páginas institucionais, SEO (sitemap/robots) e modo claro/escuro. Cada imobiliária recebe
sua própria instalação; nome, cores, contatos e textos vêm da tabela `agencies` — nada fica fixo
no código.

Stack: Next.js 16 (App Router, Cache Components) · Supabase (Postgres + RLS, Storage) ·
Tailwind CSS 4 · Vitest · Playwright · Leaflet/OpenStreetMap.

**Documentação completa:** [docs/](docs/README.md) — requisitos, casos de uso, arquitetura,
testes e histórico de correções, guia de manutenção.

## Pré-requisitos

- Node.js 26 LTS
- Docker Desktop rodando (para o Supabase local)

## Rodar localmente

```bash
npm install
npx supabase start          # sobe o Supabase local (1ª vez baixa as imagens)
cp .env.example .env.local  # preencha com os valores impressos pelo comando acima
npm run db:reset            # aplica as migrations do zero (ou: npm run db:push para só as novas)
npm run seed                # cria a imobiliária "demo" com ~200 imóveis e fotos de demonstração
npm run dev                 # http://localhost:3000
```

### Variáveis de ambiente (`.env.local`)

| Variável | Para que serve |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do Supabase (local: `http://127.0.0.1:54321`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | chave pública (anon). A RLS só deixa ler o que está publicado |
| `SUPABASE_SERVICE_ROLE_KEY` | chave de serviço — **só servidor e scripts**, nunca com prefixo `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_SITE_URL` | URL pública do site (sitemap, metatags, link no WhatsApp) |
| `AGENCY_SLUG` | qual linha de `agencies` esta instalação usa |
| `REVALIDATE_SECRET` | segredo da rota que limpa o cache (veja abaixo) |

### Editar dados e cache

Na fase 1 o catálogo é editado pelo Supabase Studio (local: http://127.0.0.1:54323). Sem
nenhuma ação, as mudanças aparecem em até ~1 minuto nas páginas e em até ~1 hora no
`sitemap.xml` (quem já está navegando pode ver a versão anterior por alguns minutos). Para ver
a mudança na hora:

```bash
curl -X POST "$NEXT_PUBLIC_SITE_URL/api/revalidate" -H "x-revalidate-secret: $REVALIDATE_SECRET"
```

Fotos: suba no bucket `property-photos` e crie a linha em `property_photos` (`storage_path`,
`position`). Só imóveis com `published = true` aparecem no site. Fotos de terceiros levam
`credit` e `credit_url` (aparecem como crédito no site); fotos próprias deixam os dois vazios.

> As fotos de demonstração (`scripts/demo-photos/`) são do Wikimedia Commons, com licenças CC.
> Servem só para demonstrar o modelo; cada imobiliária usa as próprias fotos.

## Testes

```bash
npm test            # unitários (Vitest + Testing Library)
npm run test:int    # integração com o Supabase local (RLS, seed, camada de dados, sitemap)
npm run test:e2e    # ponta a ponta (Playwright; faz build e sobe o site na porta 3100)
npm run lint
npm run typecheck   # tipa tudo, inclusive testes e scripts
```

Os testes de integração e E2E usam o Supabase local com o seed (`npm run seed`).
No Windows, `npm test` passa por `scripts/vitest.mjs`, que corrige a letra da unidade do diretório
(com `c:\` minúsculo o Vitest falha com "failed to find the current suite").

## Publicar uma nova instalação (Vercel + Supabase)

1. **Supabase:** crie um projeto em supabase.com. Em *Project Settings → API*, copie a URL, a
   chave `anon` e a `service_role`.
2. **Banco:** neste repositório, rode `npx supabase link --project-ref <ref-do-projeto>` e depois
   `npx supabase db push` (aplica as migrations de `supabase/migrations`).
3. **Imobiliária:** no Studio do projeto, insira a linha em `agencies` com `slug`, `name`,
   cores (`primary_color`, `secondary_color` em hex; sem elas, terracota + oliva), contatos,
   `logo_url`, a foto do topo da home (`hero_image_url`; crédito em `hero_image_credit` se for de
   terceiros) e, se quiser, os textos `about_text`, `privacy_text`, `terms_text` (`{nome}` vira o
   nome da imobiliária).
   Para uma demonstração, rode `npm run seed` com o `.env.local` apontando para o projeto.
4. **Vercel:** importe o repositório, defina *Root Directory* = `Imobiliaria` e cadastre as
   variáveis da tabela acima (`AGENCY_SLUG` = slug do passo 3, `NEXT_PUBLIC_SITE_URL` = domínio
   final, `REVALIDATE_SECRET` = um valor aleatório longo). Faça o deploy.
5. **Domínio:** em *Vercel → Domains*, adicione o domínio da imobiliária e atualize
   `NEXT_PUBLIC_SITE_URL`.

> Os textos padrão de privacidade (LGPD) e termos são um modelo neutro. Peça para o jurídico da
> imobiliária revisar e, se necessário, grave a versão final em `agencies`.

## Limitações conhecidas da fase 1

- Não há painel admin nem login (fase 2): o catálogo é mantido pelo Studio/seed.
- A página do imóvel mostra os contatos da imobiliária (corretores entram na fase 2).
- "Agendar visita" está desligado (`src/lib/features.ts`) até a fase 3.
