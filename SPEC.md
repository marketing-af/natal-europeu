# SPEC: Landing page Natal Europeu 2026

| | |
|---|---|
| **Status** | v0.3 · Fase 1 na `dev`; todas as instituições com o mesmo peso; deploy na Vercel; planilha ligada |
| **Data** | 08/12/2026 (terça) |
| **Dono** | Marketing, Aliança Francesa de Curitiba |
| **Branch** | `dev` |
| **Fontes** | Planilha [RELAÇÃO DE ATIVIDADES \| NATAL 2026](https://docs.google.com/spreadsheets/d/1_Sk_nY1S5VoAarVA4P8ACDQXUj4E6XEx/edit) · Canva [Natal Europeu 2026 \| Materiais](https://www.canva.com/design/DAHdDZEOT7k/OdEbgDdtq4RcCZRgoS_AOQ/edit) |

Regras de trabalho (git, código, LGPD, tom): [DIRETRIZES.md](DIRETRIZES.md).

---

## 1. Contexto

O **Natal Europeu 2026** é um evento gratuito realizado pelo cluster **EUNIC Brasil** em Curitiba, com Aliança Francesa, Centro di Cultura Italiana, Instituto Cervantes, consulados e parceiros.

- **Quando:** sábado, 12 de dezembro de 2026, das 11h às 18h
- **Onde:** Espaço A Fabrika, Rua Fernando Amaro, 60, Alto da XV
- **O quê:** feirinha gastronômica e criativa; teatro, corais e música; aulas experimentais de idiomas; ateliês de vinho e de trabalhos manuais para crianças e adultos
- **Entrada:** gratuita, sem inscrição

**Prazo:** o evento é daqui a 4 dias. A LP precisa estar no ar até **quarta, 09/12**, para ter 3 dias de captação e para o QR code dos impressos poder apontar para ela (o Canva ainda marca "QR A CONFIRMAR"). O que não couber nesse prazo vai para a Fase 2 ou sai.

---

## 2. Objetivos e métricas

| | Objetivo | Métrica |
|---|---|---|
| **Primário** | Captar leads para todas as instituições: cada pessoa escolhe de quais quer receber novidades | Nº de leads na planilha · taxa visita→lead |
| **Secundário** | Informar programação, local e horário e levar público ao evento | Cliques em "Como chegar" e "Adicionar à agenda" · uso dos filtros da programação |
| **Qualificação** | Saber o interesse por instituição | Leads por instituição marcada |

Metas numéricas: a definir pelo marketing.

---

## 3. Público

- **Famílias de Curitiba**, com crianças de 7 a 10 anos (ateliês infantis)
- **Adultos interessados em cultura europeia e idiomas**: aulas demonstrativas a partir de 15 anos, ateliê de vinho a partir de 18
- **Alunos e ex-alunos** das instituições organizadoras

O tráfego deve chegar principalmente pelo celular (Instagram, WhatsApp, QR code nos impressos), então a página é **mobile-first**.

---

## 4. Escopo

### 4.1 Fase 1: MVP (no ar até 09/12)
1. Hero com identidade do Canva, countdown e CTAs
2. Bloco "O que vai ter" (4 destaques)
3. Formulário de lead gravando em Google Sheets
4. Programação interativa com filtros
5. Onde acontece: espaços, "Como chegar" e "Adicionar à agenda"
6. Realização e parceiros (logos)
7. Rodapé com política de privacidade
8. Animações base: neve, estrelas, entrada escalonada, flip do countdown, reveal on scroll
9. SEO + OG image + JSON-LD `Event`

### 4.2 Fase 2 (se der tempo até 11/12)
- Modo **"Acontecendo agora"** no dia (§6), com as atividades em andamento e as próximas
- Parallax em camadas da ilustração do hero
- Mapa ilustrado e clicável dos espaços
- Botão "Compartilhar no WhatsApp" depois do envio do formulário
- E-mail automático de confirmação via Apps Script (`MailApp`)

### 4.3 Fora do escopo
- Inscrição ou reserva de vagas nos ateliês (eles têm vagas limitadas, mas a gestão fica presencial)
- Versões em outros idiomas da LP
- CMS ou painel administrativo
- Integração com CRM: a planilha é o destino final nesta campanha

---

## 5. Estrutura da página

Ordem das seções, de cima para baixo. A navegação é uma barra fixa compacta com âncoras para Programação, Local e o CTA "Quero receber".

### S1: Hero
- **Conteúdo:** "Natal" (script, creme) + "EUROPEU" (serif caixa-alta, dourado), os dois como imagem recortada do próprio Canva para manter o lettering exato · ornamento divisor · "Sábado, 12 de dezembro" · "11h às 18h · Espaço A Fabrika" · selo **ENTRADA GRATUITA** · countdown (§6)
- **CTAs:** primário "Quero receber a programação" (âncora para o formulário, S3); secundário "Ver programação" (âncora para S4)
- **Visual:** fundo vinho com textura sutil; ilustração do mercado de Natal nas laterais (barracas, casas europeias, árvore iluminada), igual à arte 1920×1080 do Canva; estrelas ✦ douradas
- **Animação:** entrada escalonada (script → EUROPEU → data → selo → countdown), neve em canvas por cima da ilustração, estrelas piscando
- **Mobile:** ilustração vira faixa inferior (como no story 1080×2160 do Canva); countdown cabe em 1 linha a partir de 360px

### S2: O que vai ter
Quatro cards com ícone de traço dourado, mesmos textos do post 1080×1350:
1. Feirinha gastronômica e criativa
2. Teatro, corais, música e atrações para todos os públicos
3. Aulas experimentais de idiomas
4. Ateliês de vinhos e de trabalhos manuais para crianças e adultos

Reveal escalonado ao entrar na viewport; hover/toque com leve elevação e brilho dourado. Cada card leva à programação já filtrada (o da feirinha leva aos expositores).

### S3: Formulário de lead
Especificação completa na §7. Fica **antes** da programação para pegar quem decide rápido, e é repetido como CTA no fim da programação.

### S4: Programação
- Fundo creme (como o cartaz "Programação geral"), cabeçalho vinho
- **Filtros por chips:** Todas · Cultura e apresentações · Palestras e oficinas · Idiomas · Ateliês criativos · Gastronomia e feira
- **Filtro secundário por país:** Todos · França · Itália · Espanha
- **Item:** horário (destaque) · título · local · país (tag colorida discreta, sem emoji de bandeira) · público/faixa etária quando houver
- Ordenação por horário de início, em duas colunas no desktop
- No dia do evento, a atividade em andamento ganha o selo "Agora" e as encerradas ficam esmaecidas
- Transição entre filtros com View Transitions API (fallback: fade)
- Subseção **Expositores da feira** (Artesanato / Gastronomia)
- Dados em `src/data/programacao.json`, com o schema abaixo. Conteúdo-base no Anexo A.

```jsonc
{
  "id": "coral-italiano",
  "titulo": "Coral Italiano de Santa Felicidade",
  "categoria": "cultura",          // cultura | palestras | idiomas | ateliers | gastronomia
  "pais": "italia",                // franca | italia | espanha | todos
  "inicio": "2026-12-12T13:00:00-03:00",
  "fim": "2026-12-12T13:30:00-03:00",   // null se "fim a confirmar"
  "local": "Teatro Fabrika",
  "publico": "Família",            // opcional
  "vagas": null,                   // opcional, texto: "até 6 crianças"
  "descricao": "",                 // opcional
  "aConfirmar": ["inicio"]         // campos exibidos com selo "a confirmar"
}
```

### S5: Onde acontece
- Endereço: Rua Fernando Amaro, 154 · Alto da XV · Curitiba (fonte: site da A Fabrika; confirmar, §13) + botão **Como chegar** (link do Google Maps)
- Lista dos espaços (Canva, "Onde acontece"):
  - Teatro Fabrika: música, corais e teatro
  - Feira: gastronomia, artesanato e DJ
  - Biblioteca AF: oficinas criativas
  - Sala 3 AF: aulas de francês e ateliê de vinho
  - Sala 10 AF: palestras
  - Sala 4 Itália: oficina de enfeites
  - Sala 5 Itália: idioma e cultura italiana
  - Sala do Instituto Cervantes: aulas de espanhol
- Botão **Adicionar à agenda**: Google Calendar (link `render?action=TEMPLATE`) + arquivo `.ics` estático em `public/` (Apple/Outlook)

### S6: Quem realiza
**Nenhuma instituição tem destaque.** As 11 aparecem em cartões iguais (logo, nome, links para site e Instagram oficiais), gerados no build a partir de `src/data/instituicoes.json`. Ordem: EUNIC, depois por país em ordem alfabética, depois as instituições de Curitiba. Links levantados e verificados em 08/12 (ver notas no JSON: EUNIC só tem site global; APIPR só Instagram; A Fábrika só site em http; site do Consulado de Portugal estava fora do ar).

### S7: Rodapé
"Natal Europeu 2026 · EUNIC Brasil" · Quem realiza · Política de privacidade (`/privacidade.html`, página própria do evento)

---

## 6. Countdown

**Alvo:** abertura, `2026-12-12T11:00:00-03:00`. **Fim do evento:** `2026-12-12T18:00:00-03:00`.
Curitiba não tem horário de verão; o offset `-03:00` é fixo.

| Estado | Quando | O que mostra |
|---|---|---|
| `antes` | agora < 11h do dia 12 | "Faltam" + **dias · horas · min · seg**. No último dia, a casa de dias some. |
| `durante` | 11h ≤ agora < 18h | "Está acontecendo agora!" + CTA "Como chegar". Fase 2: lista "Agora" (atividades em andamento) e "A seguir" (próximos 60 min), lida do `programacao.json`. |
| `depois` | agora ≥ 18h do dia 12 | "Obrigado por celebrar com a gente!" O formulário passa a dizer "Quer saber do próximo evento e das turmas de 2027?" |

**Regras:**
- O cálculo usa `Date.now()` contra o timestamp absoluto (UTC), então funciona para visitante em qualquer fuso.
- O tick é alinhado à virada do segundo (um `setTimeout` reagendado a cada segundo, para não acumular atraso). Com a aba oculta ele pausa e, ao voltar, recalcula na hora.
- O tempo restante é arredondado para cima: a contagem mostra 1 s até o instante da abertura.
- **Animação:** flip/slide vertical só no dígito que mudou. Com `prefers-reduced-motion`, a troca é direta.
- **Acessibilidade:** os dígitos visuais ficam com `aria-hidden="true"`. Um texto `sr-only` com `aria-live="polite"` é atualizado **uma vez por minuto** ("Faltam 3 dias, 4 horas e 12 minutos"), para não inundar o leitor de tela.
- **Teste:** o parâmetro `?now=2026-12-12T14:30:00-03:00` força o "agora". Funciona só em `localhost` (dev e preview); no site publicado é ignorado.
- **Fallback sem JS:** o HTML já vem com "Sábado, 12 de dezembro · 11h às 18h"; o countdown é melhoria progressiva.

---

## 7. Formulário de lead

### 7.1 Texto (proposta, a aprovar)
- **Título:** Quer aprender um dos idiomas do Natal Europeu?
- **Subtítulo:** Deixe seu contato e marque as instituições que te interessam. Elas entram em contato com você para contar sobre os cursos e as próximas atividades.
- **Decisão (09/12):** o cadastro **não promete enviar nada** (nem programação nem lembrete). Serve só para as instituições marcadas entrarem em contato. O formulário fica aberto também depois do evento.
- **Botão:** Quero que entrem em contato
- **Nota abaixo do botão:** A entrada é gratuita e não precisa de inscrição.

> ⚠️ O texto promete **programação + lembrete na véspera**. Isso só vale se o marketing for mesmo enviar (sugestão: disparo na sexta, 11/12, a partir da planilha). Se não for, troque por "receba novidades do evento e das aulas de idiomas". Decisão na §14.

### 7.2 Campos

| Campo (`name`) | Rótulo | Tipo | Obrig. | Validação / observação |
|---|---|---|---|---|
| `nome` | Seu nome | text | sim | 2–80 caracteres, trim |
| `email` | E-mail | email | sim | formato válido, trim, minúsculas |
| `whatsapp` | WhatsApp | tel | **sim** | máscara `(41) 99999-9999`; 10–11 dígitos; guarda só os dígitos com DDI `55` |
| `interesses` | Quais instituições você quer que entrem em contato? | checkbox múltiplo | **sim (ao menos 1)** | Uma opção por instituição que oferece cursos ou atendimento ao público (Instituto Cervantes, Aliança Francesa, Centro di Cultura Italiana, Consulado da Polônia, Consulado de Portugal), vindas de `instituicoes.json`. Marcar = autorizar o repasse do contato àquela instituição. |
| `consentimento` | (texto abaixo) | checkbox | **sim** | nunca pré-marcado |
| `empresa` | — | text oculto | — | **honeypot**: invisível (fora da tela, `tabindex="-1"`, `autocomplete="off"`). Se vier preenchido, é bot. |

**Campos ocultos preenchidos pelo JS:** `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` (da URL, persistidos em `sessionStorage`), `referrer`, `t_preenchimento` (segundos entre abrir a página e enviar), `consentimento_versao`.

**Consentimento v5 (LGPD art. 7º, I e § 5º):** um aceite obrigatório que nomeia o repasse: "Tenho 18 anos ou mais e autorizo o repasse do meu nome, e-mail e WhatsApp às instituições que marquei, para que entrem em contato comigo sobre seus cursos e atividades. Posso cancelar quando quiser." Marcar **ao menos uma** instituição é obrigatório na página (o `Code.gs` aceita vazio e simplesmente não repassa). Opções por idioma: Espanhol · Instituto Cervantes, Francês · Aliança Francesa, Italiano · Centro di Cultura Italiana, Polonês · Consulado Geral da Polônia, Português de Portugal · Consulado.

Removido o campo "já estudou" (minimização de dados). Do referrer, só o domínio.

### 7.3 Comportamento
1. **Validação no cliente:** HTML5 + JS, mensagens em PT-BR embaixo do campo (`aria-describedby`), validação no `blur` e no envio. O foco vai para o primeiro campo inválido.
2. **Enviando:** botão desabilitado com spinner e "Enviando…". Duplo clique não gera dois envios.
3. **Requisição:** `POST` com `Content-Type: application/x-www-form-urlencoded` (corpo `URLSearchParams`) para `VITE_LEADS_ENDPOINT`. É um content type "simples", então não há preflight CORS. O Apps Script responde JSON lido normalmente pelo `fetch`. Timeout de 15 s com `AbortController`.
4. **Sucesso (`{ ok: true }`):** o form é substituído por um estado de sucesso animado (explosão de estrelinhas douradas) com "Pronto, {primeiro nome}! Nos vemos no sábado.", botões **Adicionar à agenda** e (Fase 2) **Compartilhar no WhatsApp**. Dispara o evento de analytics `generate_lead`.
5. **Erro de validação do servidor (`{ ok: false, campo, erro }`):** mostra a mensagem no campo.
6. **Erro de rede ou timeout:** uma nova tentativa automática após 2 s. Se falhar de novo: "Não conseguimos enviar agora. Tente de novo em instantes." Os dados digitados continuam no form.

### 7.4 Backend: Google Apps Script → Google Sheets

**Planilha:** criar uma planilha **nova**, "Leads — Natal Europeu 2026", no Google da conta do marketing AF. Não usar a planilha de atividades: ela é um `.xlsx`, e o Apps Script não grava nesse formato. Aba `leads`, cabeçalho na linha 1:

| Coluna | Origem |
|---|---|
| `recebido_em` | servidor, `America/Sao_Paulo` |
| `nome` | form |
| `email` | form |
| `whatsapp` | form (dígitos com 55) |
| `interesses` | form (separados por `; `): **só estas instituições podem receber o contato** |
| `consentimento` | form (`TRUE`) |
| `consentimento_versao` | form (`v2`) |
| `utm_source` … `utm_term` | form (5 colunas) |
| `referrer` | form |
| `origem` | fixo `lp-natal-europeu-2026` |
| `duplicado` | servidor: `TRUE` se o e-mail já existe na aba |

**`doPost(e)` (versionado em `apps-script/Code.gs`):**
1. Lê `e.parameter`.
2. **Antispam:** honeypot `empresa` preenchido, ou `t_preenchimento` ausente ou menor que 3 s → responde `{ ok: true }` **sem gravar** (o bot não fica sabendo).
3. **Valida de novo no servidor** as mesmas regras da §7.2. Se falhar: `{ ok: false, campo, erro }`.
4. **Proteção contra fórmula:** valor que começa com `=`, `+`, `-` ou `@` recebe o prefixo `'` antes de gravar.
5. `LockService.getScriptLock().waitLock(10000)` → verifica duplicidade (`TextFinder` na coluna `email`) → `appendRow` → libera o lock.
6. Responde `ContentService.createTextOutput(JSON.stringify(...)).setMimeType(ContentService.MimeType.JSON)`.

**Implantação:** App da Web · Executar como: **eu** (conta do marketing) · Quem pode acessar: **qualquer pessoa**. Ao alterar o script, use "Gerenciar implantações → Editar → Nova versão" para **manter a mesma URL** `/exec`.

**Acesso à planilha:** só a equipe que administra a base. Repasse a cada instituição apenas das linhas que a marcaram. Base apagada até 12/03/2027 (política, item 6).

---

## 8. Identidade visual

Origem: Canva "Natal Europeu 2026 | Materiais", principalmente a arte 1920×1080 (pág. 28), o story 1080×2160 (pág. 29), o post (pág. 1) e o cartaz de programação (pág. 3).

### 8.1 Paleta
Cores medidas nas artes exportadas do Canva em resolução cheia. O creme `#F4E3C5` e o ouro `#D09E42` são exatamente os do lettering.

| Token | Hex | Uso |
|---|---|---|
| `--vinho-900` | `#3B0306` | fundo do hero e das seções escuras |
| `--vinho-700` | `#7A0D0E` | cabeçalho da programação, títulos sobre creme |
| `--vinho-600` | `#8E1A1C` | hover/realce (derivado) |
| `--ouro-500` | `#D09E42` | "EUROPEU", números do countdown, ornamentos |
| `--ouro-300` | `#DCB277` | textos dourados secundários, bordas |
| `--creme-100` | `#FFF7E9` | fundo da programação |
| `--creme-200` | `#F4E3C5` | "Natal" script, texto claro sobre vinho |
| `--abeto-800` | `#2A3015` | selo "ENTRADA GRATUITA" (com borda `--ouro-300`) |
| `--tinta` | `#2A1A14` | texto corrido sobre creme |

**Contraste:** ouro-500 sobre vinho-900 dá cerca de 7:1 (AAA). Vinho-700 sobre creme-100 dá cerca de 10:1 (AAA). **Ouro sobre creme dá cerca de 2,3:1 e reprova:** dourado sobre fundo claro só como ornamento, nunca em texto.

### 8.2 Tipografia
| Papel | Onde aparece | Solução |
|---|---|---|
| Script | "Natal" | Imagem recortada do Canva. Nenhuma fonte livre do Google bate com o lettering. |
| Serif de título | "EUROPEU" | Imagem recortada do Canva |
| Serif de texto | "Sábado, 12 de dezembro", títulos de seção, selo, números da contagem | *Cormorant Garamond* 500/600 (bate com o Canva) |
| Sans | horários, locais, botões, corpo | *Montserrat* variável (bate com o Canva) |

As fontes são servidas pelo próprio site (pacotes `@fontsource`), sem chamada ao Google Fonts. Carregamento com `font-display: swap`.

### 8.3 Elementos gráficos
- Estrelas ✦ douradas de 4 pontas (SVG)
- Divisor: linha fina dourada com ornamento floral central
- Selo: retângulo verde-abeto com borda dourada dupla e ornamentos nas pontas
- Ilustração: mercado de Natal europeu pintado (barracas com luzes, casas enxaimel com neve, árvore iluminada, chão de pedra)
- Textura: padrão sutil no vinho (tipo damasco/listras)

### 8.4 Assets a exportar do Canva
| Asset | Origem | Formato |
|---|---|---|
| Ilustração do hero **sem textos**, desktop | pág. 28 | AVIF + WebP, 1920 px e 960 px |
| Ilustração do hero sem textos, mobile | pág. 29 | AVIF + WebP, 1080 px e 540 px |
| Camadas para parallax (Fase 2): fundo, barracas esq., barracas dir. | pág. 28 (ferramenta de separar camadas do Canva) | WebP com transparência |
| Logos dos parceiros | pág. 2 | SVG (ou PNG transparente 2x) |
| OG image | adaptar pág. 28 | 1200×630 JPG |
| Favicon | estrela ✦ dourada em vinho | SVG + PNG 32/180 |

---

## 9. Animação e interatividade

Princípio: **festivo, mas leve.** A neve e as estrelas criam o clima, e o resto é movimento discreto que guia o olho. Nada pode atrasar o formulário.

| Elemento | Efeito | Gatilho | Com `reduced-motion` |
|---|---|---|---|
| Neve | Canvas 2D: ~120 flocos no desktop e ~50 no mobile, com tamanho, velocidade e deriva variados | Sempre, só no hero; pausa fora de vista | Desligada |
| Estrelas ✦ | Twinkle (opacity + scale) com delays aleatórios | Sempre | Estáticas |
| Hero | Entrada escalonada (fade-up de 12 px, 80 ms entre itens) | Load | Aparece direto |
| Ilustração | Parallax leve (translateY ≤ 40 px) | Scroll | Estática |
| Countdown | Flip do dígito que mudou | Tick | Troca direta |
| CTA primário | Faixa de brilho dourado atravessando o botão a cada ~6 s | Sempre | Sem brilho |
| Cards e títulos | Reveal (fade-up) via `IntersectionObserver` | Entrar na viewport | Aparece direto |
| Filtros da programação | View Transition entre listas | Clique no chip | Troca direta |
| Sucesso do form | Explosão de estrelinhas douradas (~600 ms) | `ok: true` | Só o texto de sucesso |

Regras técnicas: só `transform`/`opacity`; `will-change` apenas durante a animação; nenhum efeito pode causar layout shift (CLS < 0,1).

---

## 10. Requisitos não funcionais

- **Responsivo:** mobile-first; testar em 360, 390, 768, 1024, 1440 px. Sem rolagem horizontal.
- **Performance (4G, mobile médio):** LCP < 2,5 s · CLS < 0,1 · INP < 200 ms · JS total < 50 KB gzip · imagem do hero < 250 KB · Lighthouse ≥ 90 nas 4 categorias.
- **Acessibilidade:** WCAG 2.1 AA (ver DIRETRIZES §4).
- **SEO:**
  - `<title>`: Natal Europeu 2026 · 12 de dezembro em Curitiba · Entrada gratuita
  - meta description, Open Graph, Twitter Card, `lang="pt-BR"`, canonical
  - JSON-LD `schema.org/Event`: `name`, `startDate`, `endDate`, `eventStatus: EventScheduled`, `eventAttendanceMode: OfflineEventAttendanceMode`, `location` (Place + endereço), `isAccessibleForFree: true`, `organizer` (EUNIC Brasil), `image`
- **Navegadores:** as 2 últimas versões de Chrome, Safari, Firefox e Edge; iOS Safari 15+; Android Chrome.
- **LGPD:** ver DIRETRIZES §5.

---

## 11. Stack, hospedagem e deploy

- **Build:** Vite, HTML/CSS/JS vanilla. Saída estática em `dist/`.
- **Hospedagem:** Vercel (conta do marketing), conectada ao repo `marketing-af/natal-europeu`. `main` = produção; cada push na `dev` gera um preview (onde o `?now=` funciona).
- **Páginas:** `index.html` e `privacidade.html` (build multipágina). `vercel.json` fixa o preset Vite e o Content-Type do `.ics`.
- **Variáveis (Settings → Environment Variables):** `VITE_LEADS_ENDPOINT` (obrigatória: sem ela o build de produção **falha de propósito** e a versão anterior continua no ar). `VITE_SITE_URL` só se o domínio final não for o de produção da Vercel (o canonical usa `VERCEL_PROJECT_PRODUCTION_URL` sozinho). Sem GA4: a política diz que a página não usa medição de terceiros.
- **Node:** `engines.node = 24.x`. **Testes:** `npm test` (32 testes: validação, dados, Apps Script com substitutos, gerador de HTML).

---

## 12. Critérios de aceite (Fase 1)

**Countdown**
- [ ] Com `?now=2026-12-10T09:00:00-03:00` mostra 2 d 2 h 0 min
- [ ] Com `?now=2026-12-12T10:59:30-03:00` mostra 0 h 0 min 30 s, sem a casa de dias; aos 11h00 muda sozinho para o estado `durante`
- [ ] Com `?now=2026-12-12T14:00:00-03:00` mostra "Está acontecendo agora!"
- [ ] Com `?now=2026-12-12T18:00:00-03:00` mostra o estado `depois`, e o texto do form muda
- [ ] Com o fuso do computador em Lisboa, mostra o mesmo tempo restante que em Curitiba

**Formulário**
- [ ] Enviar vazio aponta erro em nome, e-mail e consentimento; o foco vai para "nome"
- [ ] Envio válido grava 1 linha na planilha com todas as colunas da §7.4, `recebido_em` no horário de Brasília
- [ ] UTMs da URL de entrada chegam à planilha mesmo depois de navegar por âncoras
- [ ] Honeypot preenchido (via devtools) → front mostra sucesso e **nenhuma** linha é gravada
- [ ] Mesmo e-mail enviado 2× → 2ª linha com `duplicado = TRUE`
- [ ] Nome `=HYPERLINK("x")` é gravado como texto, não como fórmula
- [ ] Endpoint fora do ar → mensagem de erro e dados preservados no form
- [ ] Clique duplo no botão gera uma linha só

**Programação**
- [ ] Os chips filtram por categoria e por país, combinados
- [ ] Itens com `aConfirmar` mostram o selo "a confirmar" no campo certo
- [ ] Nenhum horário escrito direto no HTML (tudo vem do JSON)

**Geral**
- [ ] "Adicionar à agenda" abre o Google Calendar com o evento preenchido, e o `.ics` importa no Apple Calendar
- [ ] "Como chegar" abre o Maps no endereço certo
- [ ] Preview do link no WhatsApp mostra a OG image e o título
- [ ] Checklist de publicação de DIRETRIZES §7 completo

---

## 13. Pendências de conteúdo

As fontes divergem entre si. **Valor-base** é o que a LP usa até a confirmação: vem do cartaz "Programação geral" do Canva (pág. 3) e da aba "Programação completa" da planilha, que batem entre si. Os itens marcados como **bloqueia** precisam de resposta antes da publicação.

| # | Item | Valor-base | Divergência encontrada | Bloqueia? |
|---|---|---|---|---|
| 1 | Endereço do Espaço A Fabrika | Rua Fernando Amaro, 60 · Alto da XV | É o que AF e Cervantes publicam na programação (07/12). O site antigo do espaço traz 154. | não |
| 2 | Política de privacidade | `/privacidade.html` | Resolvido: política própria do evento, cobrindo todas as instituições. **Confirmar** administradora, e-mail de contato e data de exclusão em `instituicoes.json` → `privacidade`. Recomendável revisão jurídica. | não |
| 3 | **Domínio / URL final da LP** | — | Vercel. Impressos com "QR A CONFIRMAR" dependem da URL de produção | **sim** |
| 4 | Coral Italiano: horário | 13h–13h30 | 13h30 (aba Itália) · 13h (grade do auditório) · "Horário a confirmar" (outra versão do Canva) | não (selo) |
| 5 | O Pequeno Príncipe: sala | Sala 10 AF | Sala 3 AF (aba França e outra versão do Canva) | não |
| 6 | Aulas demonstrativas de francês: sala | Sala 3 AF | Sala 10 AF (aba França e outra versão do Canva) | não |
| 7 | Aulas demonstrativas de espanhol: sala | Sala 5 Instituto Cervantes | "Sala a confirmar" (outra versão do Canva) | não |
| 8 | Ateliê de vinho: horário | 16h30–17h30 | 16h–17h (aba França, card "Gastronomia e feira" do Canva) | não |
| 9 | Montagem de enfeites: fim | 15h30 | 16h (planilha completa) · "fim a confirmar" (Canva) | não |
| 10 | DJ: nome | DJ Selecta Manzana | "DJ Maça" (planilha e card do Canva) | não |
| 11 | Teatro da AF: título e sinopse | *Noël en famille… ou pas !* | "Teatro da Aliança Francesa · título, sinopse e ficha a confirmar com o Cultural" | não |
| 12 | Girotondo di Natale: categoria | Palestras e oficinas | "Idiomas" em outra versão do Canva | não |
| 13 | Expositores | lista do Anexo A | "Bolachas" × "Biscoitos" Vovó Elza · Paisa Café e Bistrô só no Canva · Petit Pavé (planilha: indicado pela Espanha) aparece em artesanato com Tisa Kastrup | não |
| 14 | Nome do local | "Espaço A Fabrika" / "A Fabrika" | "FABRIKA", "A Fábrika" (logo) | não |
| 15 | ~~Fontes e hex exatos~~ | §8 | Resolvido em 08/12: cores medidas nas artes exportadas; lettering usado como imagem | — |
| 16 | Planilha de leads + Apps Script | URL `/exec` recebida em 08/12, teste de saúde ok | Colar a versão **atual** do `Code.gs` (nova lista de instituições, sem `ja_aluno_af`) e publicar nova versão da implantação | **sim** |

---

## 14. Decisões em aberto

| # | Decisão | Opções | Impacto |
|---|---|---|---|
| D1 | ~~Controlador dos leads~~ | Decidido em 08/12: todas as instituições; repasse só às marcadas pela pessoa | Base única administrada por uma instituição (provisório: AF), contato único na política |
| D2 | **O que o form promete?** | (a) programação + lembrete na véspera · (b) "novidades do evento e das aulas" | (a) converte mais, mas exige o disparo na sexta 11/12. Quem envia, e por qual canal (e-mail/WhatsApp)? |
| D3 | **Domínio** | (a) domínio próprio apontado para a Vercel · (b) `*.vercel.app` | (a) exige acesso ao DNS hoje ou amanhã. Bloqueia o QR dos impressos. |
| D4 | ~~Analytics~~ | Decidido: nenhum nesta edição | Ligar algum exige atualizar a política e, para pixel, banner de cookies |
| D5 | **Retenção dos leads** | ex.: 12 meses sem conversão → excluir | Política de privacidade |
| D6 | **E-mail automático de confirmação** (Fase 2) | sim / não | O remetente seria a conta do marketing, com cota diária do Apps Script |

---

## 15. Cronograma

| Dia | Entrega |
|---|---|
| **Ter 08/12** | SPEC e diretrizes aprovadas · D1–D3 decididas · planilha de leads + Apps Script criados · assets exportados do Canva |
| **Qua 09/12** | **MVP (Fase 1) no ar** · URL liberada para o QR dos impressos · divulgação começa |
| **Qui 10/12 – Sex 11/12** | Fase 2 · pendências de conteúdo resolvidas · disparo do lembrete na sexta (se D2 = a) |
| **Sáb 12/12** | Estado `durante` · monitorar a planilha |
| **Dom 13/12 →** | Estado `depois` · limpar linhas de teste · exportar leads para o comercial |

---

## Anexo A: Programação (valor-base)

Sábado, 12 de dezembro de 2026 · Espaço A Fabrika. ⚠️ indica pendência da §13.

### Cultura e apresentações
| Horário | Atividade | Local | País | Público |
|---|---|---|---|---|
| 11h30–12h | Grupo de Sopros Bosque Mananciais | Teatro Fabrika | Espanha | Família |
| 12h–17h | DJ Selecta Manzana ⚠️10 | Feira | Todos | — |
| 13h–13h30 | Coral Italiano de Santa Felicidade ⚠️4 | Teatro Fabrika | Itália | Família |
| 14h–15h | *Noël en famille… ou pas !*: espetáculo teatral ⚠️11 | Teatro Fabrika | França | — |
| 15h–15h40 | Natal Regina Vogue: animação musical | Vários espaços da A Fabrika | Espanha | Família |
| 15h30–16h | Coral Bosque Mananciais: canções natalinas em espanhol | Teatro Fabrika | Espanha | Família |
| 16h30–17h30 | Música instrumental: Ladies Ensemble | Teatro Fabrika | Espanha | Família |

### Palestras e oficinas
| Horário | Atividade | Local | País | Público |
|---|---|---|---|---|
| 11h–12h | O Pequeno Príncipe: de conto de Natal a clássico atemporal ⚠️5 | Sala 10 AF | França | Livre |
| 11h–11h40 | *Girotondo di Natale* ⚠️12 | Sala 5 Centro di Cultura Italiana | Itália | Família e crianças |
| 13h30–14h30 | História dos franceses no Brasil | Sala 10 AF | França | — |
| 14h–14h40 | *San Gregorio Armeno*: a arte do presépio em Nápoles | Sala 5 Centro di Cultura Italiana | Itália | Adulto |
| 14h50–15h20 | Festas de fim de ano italianas: do Natal à Epifania | Sala 5 Centro di Cultura Italiana | Itália | Adulto |

### Idiomas
| Horário | Atividade | Local | País | Público |
|---|---|---|---|---|
| 11h30–12h30 | Aula demonstrativa de francês ⚠️6 | Sala 3 AF | França | A partir de 15 anos |
| 11h30–12h30 | Aula demonstrativa de espanhol ⚠️7 | Sala 5 Instituto Cervantes | Espanha | A partir de 15 anos |
| 15h–16h | Aula demonstrativa de francês ⚠️6 | Sala 3 AF | França | A partir de 15 anos |
| 15h–16h | Aula demonstrativa de espanhol ⚠️7 | Sala 5 Instituto Cervantes | Espanha | A partir de 15 anos |

### Ateliês criativos
| Horário | Atividade | Local | País | Público / vagas |
|---|---|---|---|---|
| 11h30–13h30 | Criação de cartões natalinos | Biblioteca AF | França | Família, a partir de 7–8 anos · 6 a 8 crianças |
| 14h–15h30 | Montagem de enfeites natalinos ⚠️9 | Sala 4 Centro di Cultura Italiana | Itália | 7 a 9 anos |
| 15h30–17h | Bricolagem para crianças: bonecos natalinos | Biblioteca AF | França | 7 a 10 anos · até 6 crianças |

### Gastronomia e feira
| Horário | Atividade | Local | País | Público |
|---|---|---|---|---|
| 16h30–17h30 | Ateliê de vinhos ⚠️8 | Sala 3 AF | França | A partir de 18 anos |

**Expositores da feira** ⚠️13
- **Artesanato:** Glau Artes (talheres bordados) · Lucy Artigos (decorativos de pano feitos à mão) · Diorgia Carla Wons (mosaicos) · Mara Antunes (bijuterias) · Paloma Rabello (encadernação) · Petit Pavé · Tisa Kastrup
- **Gastronomia:** Paisa Café e Bistrô · Amabile Orgânicos · Francesca · Doce Fado · Bolachas Vovó Elza · Gelateria Leopoldina

### Descrições disponíveis (para cards expandidos)
- **O Pequeno Príncipe:** o livro foi encomendado originalmente como um conto de Natal, e a primeira publicação saiu nos EUA, não na França. O atelier conta a história por trás do clássico e as homenagens de 2026 pelos 80 anos de publicação na França. Com Mariana Teixeira Fantini, professora da AF Curitiba desde 2023.
- **Criação de cartões natalinos:** oficina de cartões e envelopes de Natal (dobrar, recortar, colar, desenhar) para se divertir em família e aprender vocabulário em francês. Com Lucie Le Goff, artesã e designer francesa.
- **Bricolagem:** maquetes e bonecos natalinos, aprendendo em francês os nomes dos símbolos de Natal e dos materiais. Com Fabi Barbosa.
- **Girotondo di Natale:** aula em italiano sobre as tradições de Natal pelo mundo, com a canção *Auguri di buon Natale* em várias línguas e as semelhanças entre Brasil e Itália. Com a Prof.ª Dra. Luciana Lanhi Balthazar e Matheus Ferreira.
- **Aulas demonstrativas de francês:** com Lúcia Moutinho, professora de francês desde 2006 e ex-aluna da Aliança.
- Demais atividades: sem descrição nas fontes. Mostrar só título, horário e local.
