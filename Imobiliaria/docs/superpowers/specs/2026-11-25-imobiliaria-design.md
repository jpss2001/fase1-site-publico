# Sistema para Imobiliárias (modelo) — Design

Data: 2026-11-25
Status: aprovado em 2026-11-25

## 1. Intenção

Um **modelo de sistema imobiliário** para ser vendido a várias imobiliárias. Cada imobiliária recebe
sua própria instalação, com sua marca, contendo:

- um **site público** onde visitantes pesquisam entre muitos imóveis;
- uma **área logada do cliente** onde ele acompanha suas compras em andamento (pipeline), seus
  investimentos em imóveis na planta/em construção, conversa com o corretor e agenda visitas;
- **painéis do corretor e do administrador** para operar tudo isso;
- um **log de auditoria** imutável de tudo que corretores e administradores alteram.

Segurança dos dados é requisito central: o cliente só enxerga o que é dele, e nada que um corretor
faça fica sem registro.

## 2. Usuários e papéis

| Papel | Quem é | Como entra |
|---|---|---|
| Visitante | qualquer pessoa no site público | sem login |
| Cliente | comprador / investidor | cadastro próprio (e-mail + senha, com confirmação de e-mail) **ou** convite enviado por corretor/admin |
| Corretor | vendedor da imobiliária | criado pelo admin |
| Admin | gestor da imobiliária | criado na instalação; pode criar outros admins |

**Vínculo cliente ↔ corretor (decisão do usuário: "corretor de referência"):**
- Cada cliente tem **um corretor de referência**, definido no primeiro contato (o corretor do
  imóvel da primeira visita/negociação, ou quem enviou o convite) ou escolhido pelo admin.
- Se o cliente negociar um imóvel de outro corretor, esse corretor passa a ver **apenas aquela
  negociação** (e as visitas/conversa ligadas a ela), não o restante do cliente.
- O corretor de referência vê todo o relacionamento do cliente (negociações, visitas, contratos,
  conversas). O admin vê tudo e pode trocar o corretor de referência; a troca não muda o corretor
  responsável por negociações já em andamento (o admin reatribui cada uma, se quiser). Trocas são auditadas.

**Mais de um comprador (decisão do usuário: sim):** uma negociação e um contrato de investimento
podem ter **vários compradores** (ex.: casal, sócios), cada um com seu login. Todos veem a mesma
negociação/obra/documentos e recebem as notificações; cada um vê apenas as próprias conversas.
Modelado com tabelas de ligação (`deal_buyers`, `contract_buyers`), não com um campo único.

## 3. Objetivos

1. Busca pública de imóveis com filtros, que funcione bem com centenas/milhares de imóveis.
2. Cliente acompanha cada compra numa pipeline de etapas.
3. Cliente acompanha o andamento da obra dos imóveis em construção que comprou/reservou.
4. Chat em tempo real cliente ↔ corretor.
5. Agendamento e visualização de visitas (cliente e corretor).
6. Login seguro e isolamento de dados por usuário.
7. Log de auditoria imutável das ações de corretores e admins.
8. Fácil de replicar para uma nova imobiliária (marca, cores, contatos configuráveis; script de setup).

## 4. Não-objetivos (por enquanto)

- **Aluguel** — foco é venda.
- **Financeiro dos investimentos** (valor pago, parcelas a vencer, saldo, valorização) — apenas
  *espaço reservado* no modelo de dados e no layout (ver §7.5).
- Pagamentos online, assinatura eletrônica de contratos.
- Integração com portais (ZAP, OLX, VivaReal) ou CRMs externos.
- App nativo — o site é responsivo e funciona bem no celular.
- WhatsApp via API — no site público há apenas link `wa.me` para o contato da imobiliária.
- Plataforma multi-imobiliária (SaaS) — ver §6; preparado, não construído.
- Idiomas além de pt-BR.

## 5. Anti-objetivos (seria fracasso mesmo funcionando)

- Um cliente conseguir ver qualquer dado de outro cliente (negociações, obras, mensagens, documentos, visitas).
- Um corretor conseguir alterar algo sem deixar registro, ou conseguir apagar/editar o log.
- Documentos privados (contratos, memoriais) acessíveis por URL pública.
- O modelo ficar "amarrado" a uma imobiliária (nome, cores, textos fixos no código).
- Financeiro entrar depois exigindo reescrever a área de investimentos.

## 6. Abordagens consideradas

| Abordagem | Prós | Contras |
|---|---|---|
| **A) Uma instalação por imobiliária** ✅ escolhida | isolamento total entre clientes; mais simples; personalização fácil; primeira venda mais rápida | atualizações precisam ser publicadas em cada instalação |
| B) Plataforma única multi-imobiliária (SaaS) | atualização única; mensalidade; escala | muito mais complexo; erro de isolamento expõe dados entre concorrentes; mais tempo até vender |
| Laravel/Django tradicional (qualquer modelo) | controle total de hospedagem | chat em tempo real, login seguro e storage dão mais trabalho, sem ganho para o caso |

**Escolha do usuário:** A, mantendo o caminho aberto para B ("gostei da ideia").
**Como deixamos o caminho aberto (decisão minha):** toda tabela de negócio tem `agency_id`
(em A sempre há uma única imobiliária); nada de marca/texto da imobiliária fica no código — tudo
vem da configuração da instalação.

## 7. Funcionalidades

### 7.1 Site público
- **Home:** busca rápida, imóveis em destaque, lançamentos, contato (telefone, WhatsApp, endereço).
- **Busca:** filtros por cidade, bairro, tipo (apartamento, casa, terreno, sala/loja comercial…),
  faixa de preço, quartos, banheiros, vagas, área, status (pronto / na planta / em construção);
  ordenação (preço, mais recentes, área); paginação; filtros refletidos na URL (compartilhável).
- **Página do imóvel:** galeria de fotos, descrição, características, mapa aproximado, corretor
  responsável, botões "Agendar visita" (pede login) e "Falar no WhatsApp".
- **Lançamentos/empreendimentos:** página do empreendimento com unidades disponíveis e status da obra (público, sem dados de compradores).
- Páginas institucionais: sobre, contato, política de privacidade (LGPD), termos.
- SEO básico (metadados, URLs amigáveis, sitemap).

### 7.2 Login e perfis
- Cliente: cadastro com e-mail + senha, confirmação de e-mail, recuperação de senha, perfil (nome, telefone, CPF opcional).
- *Decisão minha:* corretor/admin também pode **cadastrar um cliente e enviar convite** por e-mail
  (necessário para vincular compradores que já têm contrato antes de usarem o sistema). E-mail é
  único; CPF é opcional, mas único quando informado.
- Corretor/Admin: convite por e-mail feito pelo admin; **2FA (TOTP) obrigatório** para esses papéis (decisão minha — são as contas com mais poder).
- Limite de tentativas de login; sessão expira por inatividade nos painéis internos.

### 7.3 Agenda de visitas
- Corretor define sua disponibilidade (dias/horários recorrentes + bloqueios).
- Cliente logado escolhe um horário livre na página do imóvel → visita fica **solicitada**.
- Corretor **confirma**, **recusa** ou **propõe outro horário**; cliente pode cancelar.
- Estados: solicitada → confirmada → realizada / cancelada / não compareceu.
- Visualização em calendário (mês/semana) e lista, para cliente e corretor; admin vê de todos.
- Notificações por e-mail e na área logada (confirmação, alteração, lembrete 24h antes).
- Visita marcada como realizada pode abrir uma negociação (pipeline) com um clique.

### 7.4 Pipeline de compra (imóveis prontos)
- **Negociação** = comprador(es) + imóvel + corretor responsável.
- Etapas padrão: **Visita → Proposta → Documentação → Financiamento → Escritura**; o admin pode
  renomear, reordenar, adicionar ou remover etapas (vale para negociações novas).
- Corretor move a etapa; cliente é notificado (e-mail + aviso na área logada).
- Cada negociação tem **pendências** ("enviar comprovante de renda até 02/12") com responsável
  (cliente ou corretor), prazo e status, e um **histórico** cronológico visível ao cliente.
- Negociação pode ser encerrada como *concluída* ou *cancelada* (com motivo).
- Um cliente pode ter várias negociações simultâneas.
- *Decisão minha:* **cliente envia arquivos** pelas pendências (ex.: comprovante de renda) e o
  corretor também anexa documentos à negociação. Armazenamento privado, só PDF/imagem, limite de
  tamanho; upload e download são eventos auditados. Uma tabela única de documentos serve
  negociações e contratos de investimento.

Esboço da tela do cliente:
```
Meus Imóveis > Apartamento Rua das Flores, 120
 ✔ Visita  ✔ Proposta  ● Documentação  ○ Financiamento  ○ Escritura
 Corretor: Ana Souza   [Enviar mensagem]
 Pendências: enviar comprovante de renda até 02/12
 Histórico: 18/11 proposta aceita · 12/11 visita realizada
```

### 7.5 Investimentos (imóveis na planta / em construção)
- **Empreendimento** (residencial ou comercial) com unidades; cada unidade pode ser vinculada a um ou mais compradores (**contrato de investimento**: compradores + unidade + corretor + data).
- *Decisão minha:* cada **unidade à venda é também um imóvel do catálogo** (status "na planta" ou
  "em construção") e aparece na busca normal, ligada ao seu empreendimento. A compra de uma
  unidade pode passar pela pipeline; quando a negociação é concluída, o contrato de investimento é
  criado automaticamente. Admin/corretor também pode criar o contrato direto (compradores antigos).
- **Andamento da obra por empreendimento:** % concluído, fases (padrão: Fundação → Estrutura →
  Alvenaria → Acabamento → Entrega, configuráveis), previsão de entrega.
- **Atualizações da obra:** publicações com texto + fotos, datadas, feitas por admin ou corretor;
  aparecem para **todos** os compradores daquele empreendimento; compradores são notificados.
- **Documentos por contrato** (contrato, memorial descritivo, plantas): armazenamento privado,
  acesso só por link temporário assinado.
- **Espaço reservado para financeiro:** a tela é organizada em abas (*Obra* | *Documentos*), de
  modo que uma aba *Financeiro* entre depois; o contrato de investimento é a entidade à qual as
  futuras tabelas (pagamentos, parcelas, avaliações de valor) vão se ligar. Nenhuma tabela ou
  tela financeira é criada agora.

Esboço:
```
Meus Investimentos > Edifício Horizonte · Unid. 804
 [Obra] [Documentos]                         (futuro: [Financeiro])
 Obra: ████████████░░░░░░░░ 62%     Entrega prevista: jun/2028
 Fases: ✔ Fundação  ✔ Estrutura  ● Alvenaria  ○ Acabamento  ○ Entrega
 15/11 – Concluída laje do 12º andar  [fotos]
 Corretor: Ana Souza   [Enviar mensagem]
```

### 7.6 Chat cliente ↔ corretor
- Uma conversa por par cliente–corretor, com mensagens em tempo real, histórico, anexos (imagens/PDF, armazenamento privado) e indicação de lida.
- Mensagens podem referenciar um imóvel/negociação (ex.: "sobre: Apto Rua das Flores").
- Aviso de nova mensagem na área logada; e-mail se a mensagem não for lida em X minutos (configurável).
- Mensagens não podem ser editadas nem apagadas depois de enviadas (decisão minha — dá segurança jurídica às conversas).

### 7.7 Painel do corretor
Meus clientes · minhas negociações (quadro por etapa) · agenda · chat · disponibilidade ·
publicar atualização de obra · cadastrar/editar imóveis atribuídos a ele (se o admin permitir).

### 7.8 Painel do admin
Imóveis (CRUD, fotos, publicar/despublicar) · empreendimentos, unidades e obra · corretores
(convidar, desativar, reatribuir clientes) · clientes · etapas da pipeline e fases de obra ·
configuração da marca · **log de auditoria**.

### 7.9 Log de auditoria
- Registra automaticamente (no banco, por triggers — não depende do código do site) toda
  inserção/alteração/exclusão feita por corretor ou admin nas tabelas de negócio, além de eventos
  sensíveis: login, falha de login, 2FA, convite/desativação de usuário, mudança de papel,
  download de documento privado.
- Campos: data/hora, autor (id, nome, papel), ação, entidade e id, valores **antes** e **depois**
  (JSON), IP e navegador.
- **Imutável:** nenhum papel — nem admin — pode alterar ou apagar registros (sem permissão de
  UPDATE/DELETE na tabela).
- Tela no painel do admin com filtros por autor, cliente, entidade, ação e período, e exportação CSV.
- Exemplo: *"Ana Souza moveu a negociação #213 de Proposta → Documentação — 25/11 14:32 — IP 200.x.x.x"*.

## 8. Arquitetura e tecnologia (decisões minhas)

- **Next.js (App Router, TypeScript)** para site público e painéis num único projeto; Tailwind para estilo.
- **Supabase** (uma instância por imobiliária): PostgreSQL, Auth (inclui 2FA TOTP), Realtime (chat
  e notificações), Storage (fotos públicas em bucket público; documentos e anexos em bucket privado).
- **Hospedagem:** Vercel + Supabase, um projeto de cada por imobiliária; domínio próprio do cliente.
- **E-mail transacional:** provedor SMTP configurável (ex.: Resend).
- **Configuração da instalação:** nome, logo, cores, contatos, WhatsApp, endereço, textos
  institucionais — numa tabela de configuração editável pelo admin + variáveis de ambiente.
- **Setup de nova imobiliária:** script/roteiro que cria o banco (migrations), o primeiro admin e
  dados de exemplo opcionais para demonstração.

### 8.1 Modelo de dados (esboço)
`agencies` (config) · `profiles` (usuário + papel) · `properties` + `property_photos` ·
`developments` (empreendimentos) + `units` · `construction_phases` · `construction_updates` +
fotos · `investment_contracts` (compradores + unidade) · `pipeline_stages` ·
`client_broker` (corretor de referência) · `deal_buyers` · `contract_buyers` · `documents` ·
`deals` (negociações) + `deal_tasks` (pendências) + `deal_events` (histórico) ·
`broker_availability` · `visits` · `conversations` + `messages` + anexos · `notifications` ·
`audit_log`.
Todas as tabelas de negócio têm `agency_id`.

## 9. Segurança e LGPD

- **Row Level Security em todas as tabelas**: as regras de quem vê o quê ficam no banco, então
  valem mesmo que haja bug no site.
- Corretor/admin com 2FA obrigatório; limite de tentativas de login.
- Arquivos privados só via URL assinada de curta duração.
- Chaves de serviço só no servidor, nunca no navegador.
- LGPD: consentimento no cadastro, política de privacidade, cliente pode baixar seus dados e
  pedir exclusão da conta.
- *Decisão minha — exclusão de conta x log imutável:* o log guarda **referências** (ids), nunca
  nome/CPF/telefone; mudanças em campos pessoais do perfil são registradas só como "campo X
  alterado", sem os valores. Assim, ao excluir a conta, basta anonimizar o perfil (nome →
  "Cliente removido", contatos apagados) e o log continua intacto sem conter dados pessoais.
  Mensagens, negociações e contratos são mantidos pelo prazo legal (base: obrigação legal /
  exercício de direitos, LGPD art. 16), exibidos com o autor anonimizado; arquivos pessoais
  enviados pelo cliente são apagados quando não houver obrigação de guarda.
- Backups diários (recurso do Supabase).

## 10. Ordem de construção

Cada fase entrega algo demonstrável a um potencial comprador do modelo:

1. **Base + site público:** projeto, configuração da marca, cadastro de imóveis pelo admin, busca e página do imóvel.
2. **Login e papéis:** cadastro de cliente, convite de corretor/admin, 2FA, RLS, **log de auditoria**.
3. **Agenda de visitas.**
4. **Pipeline de compra.**
5. **Investimentos / andamento de obra.**
6. **Chat.**
7. **Kit de replicação:** script de setup, dados de demonstração, documentação para nova instalação.

O log de auditoria entra na fase 2 para que tudo construído depois já nasça auditado.

## 11. Fica a critério de quem construir

- **Não** fica a critério do construtor: design visual e estética (estilo, paleta, tipografia,
  tom, referências visuais). Antes de construir qualquer tela, **perguntar ao usuário** as
  questões não funcionais de design/estética para adequar ao cliente (pedido do usuário).
- Biblioteca de calendário, componentes de UI, mapa (ex.: Leaflet/OpenStreetMap).
- Estratégia de testes e ferramentas de CI.
- Detalhes de paginação/índices da busca.
