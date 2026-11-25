# Contexto para a próxima sessão

Atualizado em 25/11/2026, ao fim do dia. Leia isto primeiro para retomar o trabalho.

## Onde estamos

- **Fase 1 (site público) concluída** e revisada, no branch `fase1-site-publico`. O `main` ainda não
  tem commits: **o merge não foi feito** e falta a sua decisão.
- Depois da fase 1, no mesmo branch:
  1. **Documentação completa** em `docs/` (requisitos, casos de uso, arquitetura, testes e
     histórico, guia de manutenção) e a versão em PDF (`docs/documentacao-fase1.pdf`, gerada com
     `npm run docs:pdf`).
  2. **Revisão de design** com os plugins taste-skill e react-bits: topo da home em tela quase cheia, seção
     "Onde atuamos", cards e botões com micro-animações, cabeçalho fixo e faixas de cor.
  3. **Fotos reais de demonstração** (Wikimedia Commons, licenças CC) com **crédito**:
     `property_photos.credit/credit_url`, crédito na galeria e no topo, página `/creditos`.
  4. **Nova paleta terracota + oliva**, **foto do topo configurável** por imobiliária
     (`agencies.hero_image_url` + crédito) e **modo escuro**: segue o sistema e tem um botão sol/lua.
- **Testes:** 146, todos passando (50 unitários, 47 de integração, 49 E2E), mais lint e tipos limpos.

## Como subir o ambiente

```bash
cd Imobiliaria
# Docker Desktop aberto
npx supabase start
npm run db:push        # aplica migrations novas, se houver
npm run seed           # dados e fotos de demonstração
npm run dev            # http://localhost:3000
```

Verificação completa:
`npm run lint && npm run typecheck && npm test && npm run test:int && npm run test:e2e`

## Decisões em aberto (perguntar ao usuário)

1. **Merge** de `fase1-site-publico` no `main`, e se haverá push para um GitHub remoto (ainda não existe remoto).
2. **Pendências menores** da revisão (detalhes em `docs/04-testes-e-historico.md` §6), P-02 a P-08:
   - P-02: busca por cidade inexistente gera página indexável;
   - P-03: a lista de lançamentos baixa dados demais;
   - P-04: a rota de revalidação aceita corpo nulo;
   - P-05: o sitemap demora até 1 h para atualizar;
   - P-06: os filtros vão só até 4+;
   - P-07: aviso quando `NEXT_PUBLIC_SITE_URL` está vazio;
   - P-08: o bucket de fotos tem caminhos previsíveis.
   A P-01 (contraste do WhatsApp) já foi resolvida.
3. **Próxima fase (2):** login, papéis (cliente, corretor, admin), convite, 2FA, painel admin com
   CRUD de imóveis e log de auditoria. Precisa de um **plano novo** (superpowers:writing-plans) a
   partir da spec `docs/superpowers/specs/2026-11-25-imobiliaria-design.md`.
   **Antes de criar telas novas, pergunte sobre o visual** (preferência registrada do usuário).

## Fatos técnicos que não são óbvios

- **Next.js 16.4** com Cache Components: leituras do banco precisam de `"use cache"`
  (`src/lib/data/cached.ts`) ou de `<Suspense>`. Consulte `node_modules/next/dist/docs/` antes de
  usar APIs do Next. O 404 de slug não publicado é decidido em `src/proxy.ts`.
- **Vitest no Windows:** rode sempre por `npm test` ou `npm run test:int` (`scripts/vitest.mjs`
  corrige a letra da unidade). `npx vitest` direto quebra.
- **Tema:** `src/lib/theme.ts` gera as cores da marca, com variantes legíveis para os modos claro
  e escuro. Os neutros ficam em `globals.css` (`:root` e `:root.dark`). Nunca use cores fixas em
  componentes. O modo escuro é decidido por um script no `<head>` (`src/lib/theme-mode.ts`).
- **Fotos de terceiros exigem crédito visível.** Fotos próprias deixam `credit` vazio.
- **Heredocs no Bash** com crases às vezes quebram neste ambiente: prefira escrever arquivos com a
  ferramenta Write.
- O ledger da execução da fase 1 (com todas as decisões) está em
  `Sites_Vendas/.superpowers/sdd/2026-11-25-fase1-site-publico/progress.md`. É ignorado pelo git;
  pode ser apagado depois do merge.

## Onde está cada coisa

| Assunto | Arquivo |
|---|---|
| Visão do produto (7 fases) | `docs/superpowers/specs/2026-11-25-imobiliaria-design.md` |
| Plano executado da fase 1 | `docs/superpowers/plans/2026-11-25-fase1-site-publico.md` |
| Identidade visual e suas mudanças | `docs/superpowers/specs/2026-11-25-identidade-visual.md` |
| Erros, correções e decisões (ERR-01..35, D-01..23) | `docs/04-testes-e-historico.md` |
| Receitas de manutenção | `docs/05-guia-de-manutencao.md` |
