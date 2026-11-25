# Identidade visual padrão do modelo — Fase 1

Data: 2026-11-25 · Decidido pelo usuário (gate de design da Task 5)

## Respostas do usuário

| Pergunta | Resposta |
|---|---|
| Posicionamento das imobiliárias-alvo | **Médio padrão** |
| Sensação | **Sóbrio e confiável** |
| Paleta padrão | **Verde escuro + roxo** |
| Modo escuro | **Não — só tema claro** |
| Tipografia | **Sem serifa (Inter)** |
| Fotos x texto | **Equilibrado** |
| Referências visuais | Nenhuma |

## Decisões derivadas

**Cores (padrão do modelo; cada imobiliária troca `primary_color` e `secondary_color` em `agencies`):**

| Token | Valor | Uso |
|---|---|---|
| `--brand-primary` | `#1F5F4A` (verde-floresta) | cabeçalho, botões principais, links |
| `--brand-secondary` | `#5B3F8C` (roxo) | selos (lançamento, destaque), detalhes |
| `--brand-primary-contrast` | calculado (`#ffffff` / `#111111`) | texto sobre a cor primária, contraste WCAG ≥ 4.5 |
| fundo | `#F7F7F5` (off-white) | página |
| superfície | `#FFFFFF` | cards, painéis |
| texto | `#1C1C1C` | corpo |
| texto secundário | `#5F6368` | metadados (bairro, área) |
| borda | `#E3E3DF` | cards, campos |

Cores inválidas vindas do banco caem no padrão do modelo.

**Tipografia:** Inter (via `next/font`) para títulos e texto. Títulos em peso 600–700, texto 400. Sem serifas.

**Forma e ritmo (sóbrio):** cantos levemente arredondados (`8px` em cards e campos, `6px` em botões), sombras discretas só em hover de cards, largura máxima de conteúdo `1200px`, espaçamento generoso mas sem excesso de branco (médio padrão, não "revista de luxo").

**Fotos x texto (equilibrado):**
- Card de imóvel: foto 4:3 no topo; abaixo, preço em destaque, título, bairro/cidade, e linha de ícones com quartos · banheiros · vagas · área.
- Home: faixa de busca rápida sobre imagem (com sobreposição escura para legibilidade), seguida de destaques em grade.
- Página do imóvel: galeria grande no topo; dados e contato ao lado (desktop) ou abaixo (celular).

**Tom do texto:** direto e profissional, tratamento "você", sem gírias nem superlativos.

**Modo escuro:** não há; o site força o esquema claro (`color-scheme: light`).

## Revisão de design (após a fase 1)

Feita com os plugins **taste-skill** e **react-bits**. Respostas do usuário: polimento forte,
manter verde + roxo, fotos reais com licença livre, animações sutis.

- Cantos: cards 14 px, controles 10 px; selos em formato de pílula.
- Títulos maiores e com espaçamento entre letras levemente negativo; seções com 80–96 px de respiro.
- Topo da home com foto em tela quase cheia, escurecida em degradê para o texto ficar legível.
- Faixa de contato na cor primária; rodapé escuro neutro (`#15201c`).
- WhatsApp em verde escurecido `#15803d` (contraste 5:1 com branco).
- Movimento só em micro-interações (hover, clique) e na entrada do topo; respeita "reduzir movimento".
- Regras do taste-skill **não seguidas**, por decisão: o roxo foi mantido (escolha do usuário) e há
  legenda de crédito sob fotos de terceiros (as licenças exigem).

## Nova paleta, foto do topo e modo escuro

Pedido do usuário: "mais personalidade". Respostas: **terracota + oliva**, **foto do topo própria
configurável**, **modo escuro que segue o sistema, com botão**. Isso substitui o verde + roxo e o
"só claro" das respostas originais.

| Papel | Claro | Escuro |
|---|---|---|
| Primária (marca) | terracota `#b4532a` | igual; como texto: `#c06e4c` |
| Secundária (selos) | oliva `#5f6b3a` | igual; como texto: `#788259` |
| Fundo da página | areia `#f6f1ea` | café `#171310` |
| Superfícies (cards) | `#fffcf7` | `#211b17` |
| Texto / texto suave | `#2a211c` / `#6b5d52` | `#f3ece4` / `#b4a698` |
| Linhas | `#e6ddd1` | `#3a302a` |
| Rodapé | `#2a1f19` | `#0f0c0a` |

Foto do topo da demonstração: skyline de Campinas ao entardecer (tons dourados que combinam com a
terracota). Cada imobiliária configura a sua.
