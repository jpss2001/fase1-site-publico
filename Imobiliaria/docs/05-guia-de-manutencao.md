# Guia de manutenção

Receitas para as mudanças mais comuns. Antes de mexer, leia a [arquitetura](03-arquitetura.md).

## Regras que não podem ser quebradas

1. **Nada de marca no código.** Nome, cor, contato e texto de imobiliária vêm de `agencies`.
2. **Toda tabela nova tem `agency_id` e RLS ligada**, com policies explícitas. Sem policy = ninguém lê.
3. **Chave de serviço só no servidor.** Nunca importe `src/lib/supabase/admin.ts` em componente com `"use client"`, e nunca crie variável `NEXT_PUBLIC_` com segredo.
4. **Nenhuma URL pode causar erro.** Todo parâmetro novo passa por validação em `parseFilters`.
5. **Teste primeiro.** Escreva o teste, veja-o falhar pelo motivo certo e só então implemente.
6. **Next 16 é diferente.** Consulte `node_modules/next/dist/docs/` antes de usar APIs do Next.

## Comandos do dia a dia

| Tarefa | Comando |
|---|---|
| Subir o banco local | `npx supabase start` (Docker aberto) |
| Ver o banco (Studio) | http://127.0.0.1:54323 |
| Recriar o banco do zero | `npm run db:reset` e depois `npm run seed` |
| Aplicar só migrations novas | `npm run db:push` |
| Regenerar os tipos do banco | `npm run db:types` (sempre após mudar o schema) |
| Rodar o site | `npm run dev` |
| Verificação completa | `npm run lint && npm run typecheck && npm test && npm run test:int && npm run test:e2e` |

## Receitas

### Adicionar um filtro novo na busca (ex.: "aceita pet")
1. **Banco:** nova migration em `supabase/migrations/` (`alter table properties add column ...`), `npm run db:push`, `npm run db:types`.
2. **Teste unitário** em `src/lib/search/filters.test.ts`: valor válido, inválido e ida-e-volta.
3. **`src/lib/search/filters.ts`:** campo em `PropertyFilters`, leitura em `parseFilters` (com validação/limite) e o nome em `KEYS`.
4. **Teste de integração** em `src/test/data.int.test.ts` e o filtro em `applyFilters` (`src/lib/data/properties.ts`).
5. **Interface:** campo em `src/components/SearchFilters.tsx` (com `<label htmlFor>`).
6. **E2E** em `e2e/busca.spec.ts`.
> O nome do parâmetro na URL é um contrato público (links compartilhados): não renomeie depois.

### Adicionar uma página
1. Crie `src/app/<rota>/page.tsx` e exporte `metadata` (título).
2. Dados do banco: use (ou crie) uma função em `src/lib/data/cached.ts` com `"use cache"`, `cacheLife` e `cacheTag`. Se a página depende da URL (`searchParams`/`params`), coloque o conteúdo dentro de `<Suspense>`.
3. Inclua a rota em `STATIC_PATHS` de `src/lib/seo/sitemap.ts` se ela deve ser indexada.
4. Escreva o E2E.

### Mudar cores ou fonte padrão do modelo
- Cores padrão (hoje terracota `#b4532a` + oliva `#5f6b3a`): `DEFAULT_PRIMARY` / `DEFAULT_SECONDARY` em `src/lib/theme.ts` **e** os valores de `:root` em `src/app/globals.css`, incluindo as variantes `--brand-text-light/-dark`. Mantenha iguais; rode `npx tsx -e "import {brandCssVars} from './src/lib/theme.ts'; console.log(brandCssVars({primary_color:null,secondary_color:null}))"` para obter os valores.
- Neutros dos dois modos: blocos `:root` (claro) e `:root.dark` (escuro) em `globals.css`. Se mudar o fundo, atualize também `LIGHT_PAGE_BACKGROUND` / `DARK_PAGE_BACKGROUND` em `theme.ts`.
- Fonte: `src/app/layout.tsx` (`next/font/google`).
- Registre a decisão em `docs/superpowers/specs/2026-11-25-identidade-visual.md`.
- Para **uma** imobiliária, não mexa no código: altere `primary_color`/`secondary_color` em `agencies`. O contraste é ajustado automaticamente.

### Modo escuro
- Use sempre as classes de tema (`bg-page`, `bg-surface`, `text-ink`, `text-ink-muted`, `ring-line`, `text-brand-text`...). Elas mudam sozinhas no modo escuro.
- Precisa de algo só no escuro? Use o prefixo `dark:` (ex.: `dark:opacity-80`).
- Para testar: botão sol/lua no cabeçalho, ou o modo escuro do sistema (limpe a chave `tema` do localStorage para voltar a seguir o sistema).

### Foto do topo da home
Preencha em `agencies`: `hero_image_url` (URL pública, ex.: suba em `property-photos/agency/topo.jpg`) e, se a foto for de terceiros, `hero_image_credit` e `hero_image_credit_url`. Prefira fotos horizontais de 2000 px. O texto fica sobre a parte de baixo e da esquerda da foto, que é escurecida automaticamente. Sem foto configurada, a home usa a capa de um destaque.

### Fotos e créditos
- **Fotos próprias da imobiliária:** suba no bucket e crie a linha em `property_photos` com `credit` e `credit_url` **vazios**. Nada de crédito aparece.
- **Foto de terceiros com licença livre** (ex.: Wikimedia Commons): preencha `credit` (ex.: `Fulano, CC BY-SA 4.0, via Wikimedia Commons`) e `credit_url` (página de origem). O crédito aparece sob a foto e na página `/creditos`, e o link "Créditos das fotos" aparece no rodapé.
- **Fotos de demonstração:** ficam em `scripts/demo-photos/`, com autor, licença e origem em `creditos.json`. Para trocar uma, substitua o arquivo, atualize o `creditos.json` e rode `npm run seed`. Nunca use foto com logo ou nome de empresa legível.
- **Foto do topo da home:** ver "Foto do topo da home" acima. Sem ela configurada, é a capa de um destaque (casa, depois apartamento, depois cobertura).

### Ligar o "Agendar visita" (fase 3)
`src/lib/features.ts` → `visits: true`, depois de implementar o fluxo de agendamento.

### Ver no site, na hora, uma mudança feita no Studio
```bash
curl -X POST "$NEXT_PUBLIC_SITE_URL/api/revalidate" -H "x-revalidate-secret: $REVALIDATE_SECRET"
```
Corpo opcional: `{"tags":["catalog"]}` (só imóveis) ou `{"tags":["agency"]}` (só marca/contatos).

## Problemas conhecidos e soluções

| Sintoma | Causa | Solução |
|---|---|---|
| Vitest: "failed to find the current suite" | Rodou `npx vitest` direto num terminal com `c:\` minúsculo (Windows) | Use `npm test` / `npm run test:int` (passam por `scripts/vitest.mjs`) |
| Build falha: "AGENCY_SLUG=… não existe" | A linha da imobiliária não está em `agencies` | Cadastre-a ou corrija a variável |
| Build falha ao gerar páginas | O build precisa acessar o Supabase (pré-renderiza páginas) | Verifique URL/chaves e se o banco está no ar |
| Mudança no Studio não aparece | Cache (até ~1 min; sitemap ~1 h) | Chame `/api/revalidate` |
| E2E reaproveitou um servidor antigo | `reuseExistingServer` está ligado fora de CI | Encerre o processo na porta 3100 antes |
| Tipos do banco desatualizados | Schema mudou e os tipos não foram regenerados | `npm run db:types` |
| PDF da documentação desatualizado | Os `.md` mudaram | `npm run docs:pdf` |
