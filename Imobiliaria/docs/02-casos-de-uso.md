# Casos de Uso — Fase 1 (site público)

Requisitos referenciados: [01-requisitos.md](01-requisitos.md).

## Atores

| Ator | Descrição |
|---|---|
| **Visitante** | Qualquer pessoa no site público, sem login. |
| **Operador da imobiliária** | Funcionário que mantém o catálogo. Na fase 1 usa o Supabase Studio; na fase 2 terá o painel admin. |
| **Implantador** | Quem instala o modelo para uma nova imobiliária (desenvolvedor ou o fornecedor do modelo). |
| **Fornecedor do modelo** | Quem vende o sistema e faz demonstrações. |
| **Buscador** (Google etc.) | Robô que indexa o site. |

## Diagrama de visão geral

```
                    ┌──────────────────────── Site público ────────────────────────┐
                    │  UC-01 Conhecer a imobiliária pela home                       │
                    │  UC-02 Fazer busca rápida                                     │
   Visitante ──────►│  UC-03 Buscar e filtrar imóveis                               │
                    │  UC-04 Ver detalhes do imóvel e falar com a imobiliária       │
                    │  UC-05 Explorar lançamentos                                   │
                    │  UC-06 Entrar em contato                                      │
                    │  UC-07 Ler políticas (privacidade, termos, sobre)             │
   Buscador ───────►│  UC-08 Indexar o site (sitemap/robots)                        │
                    └───────────────────────────────────────────────────────────────┘
   Operador ───────► UC-09 Manter o catálogo e atualizar o site
   Implantador ────► UC-10 Configurar uma nova instalação
   Fornecedor ─────► UC-11 Preparar uma demonstração
```

---

### UC-01 — Conhecer a imobiliária pela home
**Ator:** Visitante · **Requisitos:** RF-01, RF-14, RF-15

**Pré-condição:** a instalação tem a linha da imobiliária em `agencies`.

**Fluxo principal**
1. O visitante abre `/`.
2. O sistema mostra o cabeçalho com a **logo** da imobiliária e o menu.
3. O sistema mostra a faixa de busca rápida sobre a foto do primeiro imóvel em destaque.
4. O sistema lista até 8 **imóveis em destaque**, os **lançamentos** e o bloco **"Fale com a gente"**.
5. O visitante clica num card e vai para UC-04, ou usa a busca rápida (UC-02).

**Fluxos alternativos**
- **A1. Sem logo configurada:** o nome da imobiliária aparece em texto no lugar da logo.
- **A2. Sem WhatsApp configurado:** o botão flutuante de WhatsApp não aparece.
- **A3. Sem destaques ou sem lançamentos:** a seção correspondente não aparece.
- **A4. Sem nenhum canal de contato:** o bloco de contato fica sem lista.

---

### UC-02 — Fazer busca rápida
**Ator:** Visitante · **Requisitos:** RF-02, RF-04

1. Na home, o visitante escolhe a **cidade**.
2. O sistema habilita o campo **bairro** só com os bairros daquela cidade.
3. O visitante escolhe, se quiser, bairro, tipo e preço máximo e clica **Buscar**.
4. O sistema leva a `/imoveis?cidade=...&...` (UC-03), com os filtros na URL.

**Alternativo**
- **A1. Nenhum campo preenchido:** leva a `/imoveis` sem filtros.
- **A2. Trocar a cidade:** o bairro escolhido é limpo.

---

### UC-03 — Buscar e filtrar imóveis
**Ator:** Visitante · **Requisitos:** RF-03 a RF-07, RNF-05

1. O visitante abre `/imoveis` (direto, pelo menu ou por UC-02).
2. O sistema lê os filtros da URL, mostra o **total encontrado**, os **12 primeiros** cards e a paginação.
3. O visitante ajusta os filtros no painel lateral e clica **Aplicar filtros**.
4. O sistema atualiza a URL e os resultados (volta para a página 1).
5. O visitante troca **Ordenar por**; a lista é reordenada, voltando à página 1.
6. O visitante navega pelas páginas (**Anterior / números / Próxima**).
7. O visitante copia o link e o envia a alguém; quem abre vê os mesmos filtros e resultados.

**Alternativos**
- **A1. Nenhum resultado:** mensagem "Nenhum imóvel encontrado" com dica e botão **Limpar filtros**.
- **A2. Página além da última** (ex.: link antigo): mesmo estado vazio, informando que a página não existe.
- **A3. URL com valores inválidos ou absurdos** (`precoMin=abc`, `tipo=xyz`, `pagina=-3`, `quartos=10000000000`): os valores são ignorados e a página carrega normalmente.
- **A4. Preço mínimo maior que o máximo:** os valores são trocados automaticamente.

---

### UC-04 — Ver detalhes do imóvel e falar com a imobiliária
**Ator:** Visitante · **Requisitos:** RF-08 a RF-11, RNF-02

1. O visitante abre `/imoveis/<slug>` (clicando num card ou por link).
2. O sistema mostra a trilha (Imóveis › cidade › bairro), a galeria, título, bairro/cidade, **preço**, situação, características, descrição e o **mapa da região aproximada**.
3. O visitante troca a foto principal clicando nas miniaturas.
4. O visitante clica **Falar no WhatsApp**: abre o WhatsApp com a mensagem "Olá! Tenho interesse no imóvel "<título>" (<link>)…".
   Ou clica **Ligar** (telefone da imobiliária).

**Alternativos**
- **A1. Imóvel sem fotos:** a galeria mostra a imagem padrão "Sem foto".
- **A2. Sem coordenadas:** a seção de mapa não aparece.
- **A3. Unidade de empreendimento:** aparece o link "Ver empreendimento <nome>" (UC-05).
- **A4. Imóvel não publicado ou inexistente:** resposta **404** "Imóvel não encontrado" com link para a busca. Nenhum dado do imóvel aparece.
- **A5. Imobiliária sem WhatsApp/telefone:** o botão correspondente não aparece.

---

### UC-05 — Explorar lançamentos
**Ator:** Visitante · **Requisito:** RF-12

1. O visitante abre `/lancamentos`.
2. O sistema lista os empreendimentos publicados com tipo (Residencial/Comercial), local, **entrega prevista** e número de unidades disponíveis.
3. O visitante abre um empreendimento (`/lancamentos/<slug>`).
4. O sistema mostra os dados do empreendimento e as **unidades publicadas** como cards (UC-04).

**Alternativos**
- **A1. Nenhum lançamento:** mensagem "Nenhum lançamento disponível no momento".
- **A2. Empreendimento sem unidades disponíveis:** mensagem convidando a falar com a equipe.
- **A3. Empreendimento não publicado ou inexistente:** 404 "Empreendimento não encontrado".

---

### UC-06 — Entrar em contato
**Ator:** Visitante · **Requisito:** RF-14

1. O visitante abre `/contato` (ou vê o rodapé ou o bloco da home).
2. O sistema mostra apenas os canais configurados: telefone (link `tel:`), WhatsApp (`wa.me`), e-mail (`mailto:`) e endereço.
3. O visitante escolhe um canal.

**Alternativo**
- **A1. Nenhum canal configurado:** aviso de que os canais ainda não foram configurados.

---

### UC-07 — Ler políticas e informações institucionais
**Ator:** Visitante · **Requisitos:** RF-13, RNF-07

1. O visitante segue um link do rodapé: Sobre, Política de privacidade ou Termos de uso.
2. O sistema mostra o texto configurado pela imobiliária, ou o **modelo neutro** com o nome dela (a privacidade cita a LGPD e os direitos do titular).

---

### UC-08 — Indexar o site
**Ator:** Buscador · **Requisito:** RF-16

1. O buscador lê `/robots.txt`, que libera o site, bloqueia `/api/` e aponta para o sitemap.
2. O buscador lê `/sitemap.xml`: páginas fixas, todos os imóveis e lançamentos **publicados**, com URLs absolutas.
3. Cada página tem título e descrição próprios; o imóvel tem imagem Open Graph (aparece ao compartilhar o link).

**Regra:** imóveis não publicados nunca entram no sitemap. Mudanças aparecem no sitemap em até 1 hora, ou na hora com UC-09 passo 4.

---

### UC-09 — Manter o catálogo e atualizar o site (fase 1)
**Ator:** Operador · **Requisitos:** RF-18, RN-01, RN-02

1. O operador abre o Supabase Studio do projeto.
2. Cadastra ou edita linhas em `properties` (marca `published = true` para aparecer) e, para fotos, envia os arquivos ao bucket `property-photos` e cria as linhas em `property_photos`.
3. O site passa a mostrar a mudança em até ~1 minuto.
4. Para ver na hora, o operador (ou um webhook) chama `POST /api/revalidate` com o segredo.

**Alternativo**
- **A1. Segredo ausente ou errado:** a rota responde 401 e nada muda.

> Na fase 2 este caso de uso será substituído pelo painel admin.

---

### UC-10 — Configurar uma nova instalação
**Ator:** Implantador · **Requisitos:** RF-15, RNF-08, RNF-13

1. Cria um projeto no Supabase e aplica as migrations (`npx supabase db push`).
2. Insere a linha da imobiliária em `agencies` (slug, nome, cores, contatos, logo, textos).
3. Cria o projeto na Vercel apontando para a pasta `Imobiliaria` e define as variáveis de ambiente (incluindo `AGENCY_SLUG` e `REVALIDATE_SECRET`).
4. Faz o deploy e configura o domínio.

**Alternativo**
- **A1. `AGENCY_SLUG` não corresponde a nenhuma imobiliária:** o build falha com a mensagem
  "AGENCY_SLUG=… não existe na tabela agencies", em vez de publicar um site vazio.

Passo a passo detalhado: [README](../README.md#publicar-uma-nova-instalação-vercel--supabase).

---

### UC-11 — Preparar uma demonstração
**Ator:** Fornecedor do modelo · **Requisito:** RF-17

1. Com o `.env.local` apontando para o Supabase desejado, roda `npm run seed`.
2. O sistema cria ou atualiza a "Imobiliária Demonstração", 3 lançamentos, ~200 imóveis em 3 cidades e as fotos ilustrativas.
3. O fornecedor mostra o site ao cliente e troca cores e logo em `agencies` para simular a marca dele.

**Regra:** rodar o seed de novo não duplica dados (atualiza pelo slug).
