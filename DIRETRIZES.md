# Diretrizes do projeto: Natal Europeu 2026

Regras de trabalho para quem mexer neste repositório (pessoas e agentes). O que construir está em [SPEC.md](SPEC.md); aqui fica o **como**.

---

## 1. Git e GitHub

### Conta
- **Tudo sobe na conta GitHub `marketing-af`.** Nenhum push, repo, PR ou issue deste projeto sai de outra conta.
- A conta ativa global do `gh` nesta máquina é outra (`leonardomoura-create`). Não troque a conta global com `gh auth switch`. Para comandos `gh` deste projeto, use o token da marketing-af só no comando:
  ```bash
  GH_TOKEN=$(gh auth token --user marketing-af) gh <comando>
  ```
- A identidade de commit já está configurada **localmente** no repo:
  - `user.name = marketing-af`
  - `user.email = 288129268+marketing-af@users.noreply.github.com`
- Repositório: [marketing-af/natal-europeu](https://github.com/marketing-af/natal-europeu) (público, por causa do GitHub Pages gratuito).
- Publicação: **Vercel** da conta do marketing, conectada ao repositório (sem GitHub Actions).
- Remote: `https://marketing-af@github.com/marketing-af/natal-europeu.git`
- **Credencial:** o helper padrão do `gh` só entrega o token da conta ativa global, então o push falha. Este repo tem um helper **local** que busca o token da `marketing-af` no keyring do `gh`. Num clone novo, configure assim:
  ```bash
  git config --local credential.https://github.com.helper ''
  git config --local --add credential.https://github.com.helper '!f() { test "$1" = get && echo username=marketing-af && echo "password=$(gh auth token --user marketing-af)"; }; f'
  ```
  A primeira linha (valor vazio) zera os helpers globais só neste repo. O token nunca fica gravado no `.git/config`.

### Branches
| Branch | Papel | Regra |
|---|---|---|
| `main` | Produção: o que está publicado | Só recebe merge de `dev`. Sem commit nem push direto. |
| `dev` | Integração: trabalho do dia a dia | Branch padrão de trabalho. |
| `feat/*`, `fix/*` | Opcional, para mudanças maiores | Saem de `dev` e voltam para `dev`. |

- Deploy = merge `dev` → `main`: a Vercel publica sozinha. Cada push na `dev` gera um preview para conferir antes. Sem `VITE_LEADS_ENDPOINT`, o build de produção falha e a versão anterior continua no ar.
- Antes do merge em `main`, rodar o checklist da §7.

### Commits
- [Conventional Commits](https://www.conventionalcommits.org/pt-br/), mensagem em PT-BR, no imperativo:
  - `feat: adiciona countdown no hero`
  - `fix: corrige máscara do WhatsApp no iOS`
  - `content: atualiza sala das aulas de espanhol`: mudança só de texto ou dados de programação
  - `style:`, `refactor:`, `chore:`, `docs:`
- Um assunto por commit. Mudança de programação não se mistura com mudança de código.
- Nunca commitar: `.env`, dados de leads (CSV/XLSX exportados), credenciais. O `.gitignore` já bloqueia os casos comuns.

---

## 2. Fontes de verdade

| Assunto | Fonte | Onde vive na LP |
|---|---|---|
| Programação, horários, salas, expositores | Planilha [RELAÇÃO DE ATIVIDADES \| NATAL 2026.xlsx](https://docs.google.com/spreadsheets/d/1_Sk_nY1S5VoAarVA4P8ACDQXUj4E6XEx/edit) (aba "Programação completa") + Canva | `src/data/programacao.json` |
| Identidade visual, textos de campanha | Canva [Natal Europeu 2026 \| Materiais](https://www.canva.com/design/DAHdDZEOT7k/OdEbgDdtq4RcCZRgoS_AOQ/edit) | `src/styles/tokens.css`, `src/assets/` |
| Leads | Planilha **nova** "Leads — Natal Europeu 2026" (não é a planilha de atividades) | Apps Script em `apps-script/` |

- **`programacao.json` é o único lugar com horários.** Nada de horário ou sala escrito direto no HTML.
- **Conflito entre fontes: não escolha sozinho.** Registre na tabela de pendências da SPEC (§13) e pergunte ao marketing. Na LP, o item conflitante fica com o valor-base da SPEC até a resposta.
- Tudo que o Canva marca como "a confirmar" continua "a confirmar" na LP. Nada de inventar sala, horário ou sinopse.

---

## 3. Idioma, tom e padrões de texto

- **PT-BR em tudo**: interface, código comentado, commits, PRs.
- Nomes próprios de atividades mantêm a língua original: *Girotondo di Natale*, *Noël en famille… ou pas !*, *San Gregorio Armeno*.
- Tom caloroso, festivo e convidativo, com frases curtas. Evite o vocabulário de anúncio ("imperdível", "incrível", "experiência única"). O evento é gratuito e para famílias, e o texto deve soar como convite.
- Padrões (iguais aos do Canva):
  - Data: **Sábado, 12 de dezembro**
  - Horário do evento: **11h às 18h**
  - Faixa de atividade: **11h30–12h** (meia-risca, sem espaços)
  - Separador de metadados: ` · ` (ponto médio com espaços): `Teatro Fabrika · Espanha`
  - Selo: **ENTRADA GRATUITA**
- Nome do local: o Canva alterna entre "A Fabrika", "Espaço A Fabrika", "FABRIKA" e "A Fábrika". Até haver confirmação, use **"Espaço A Fabrika"** na primeira menção e **"A Fabrika"** nas demais.
- Nomes de instituição por extenso na primeira menção: Aliança Francesa de Curitiba, Centro di Cultura Italiana, Instituto Cervantes. Depois, as siglas do Canva (AF, CCI, IC) podem aparecer nos locais das salas.

---

## 4. Código

- **Stack:** Vite + HTML/CSS/JS vanilla (módulos ES). Sem framework, sem jQuery, sem biblioteca de animação no MVP. Dependência nova só com justificativa escrita no PR.
- **Estrutura:**
  ```
  index.html                # todo o conteúdo fixo da página
  vite.config.js            # build + simulador local do formulário
  src/
    main.js                 # inicializa os módulos
    config.js               # datas, endereço, versão do consentimento
    modules/                # um arquivo por feature
      agora.js              # relógio da página (aceita ?now= em localhost)
      countdown.js          # contagem e estado do evento (antes | durante | depois)
      snow.js
      reveal.js
      programacao.js
      lead-form.js
      validacao-lead.js     # regras do formulário (espelhadas no Code.gs)
    data/programacao.json
    styles/
      tokens.css            # cores, fontes, espaçamentos (custom properties)
      base.css
      sections/*.css
    assets/                 # imagens exportadas do Canva
  public/                   # favicon, og-image, .ics da agenda, robots.txt
  apps-script/              # backend do formulário (cópia versionada) + passo a passo
  build/html.js             # gera no build os trechos que vêm de instituicoes.json
  privacidade.html          # política de privacidade
  tests/                    # npm test
  ```
- **Estado do evento:** o `countdown.js` grava `data-estado` no `<html>`. Conteúdo que só vale em um momento leva `data-so-estado="antes"` (ou `durante`, `depois`, ou mais de um) no HTML, e o CSS cuida de mostrar e esconder. Nada de `if` de estado espalhado pelo JS.
- **Regras do formulário em dois lugares:** `validacao-lead.js` (página e simulador) e `apps-script/Code.gs` (planilha). Mudou um, mude o outro e publique nova versão do script.
- **CSS:** mobile-first; tokens em custom properties; nada de cor ou fonte "solta" fora de `tokens.css`.
- **Datas e horários:** sempre ISO 8601 com offset explícito `-03:00` (Curitiba, sem horário de verão). Nunca `new Date('2026-12-12 11:00')` sem offset.
- **Animações:**
  - Só `transform` e `opacity`. Nada que anime `top/left/width/height`.
  - Todo efeito respeita `prefers-reduced-motion: reduce` (desliga ou troca por fade simples).
  - Canvas (neve) pausa fora da viewport e com a aba oculta (`visibilitychange`).
- **Acessibilidade (obrigatória, não é "nice to have"):** HTML semântico, `label` em todo campo, erros ligados por `aria-describedby`, foco visível, navegação completa por teclado, contraste AA, `alt` descritivo (logos: nome da instituição).
- **Imagens:** AVIF/WebP com fallback, `width`/`height` sempre definidos, `loading="lazy"` fora do hero, hero com `fetchpriority="high"`.
- **Instituições:** `src/data/instituicoes.json` é a fonte única (cartões, campo de interesse, política). **Nenhuma instituição ganha destaque sobre as outras.** Mudou a lista de interesse, mude `INTERESSES` no `Code.gs` (o `npm test` acusa).
- **Config:** `VITE_LEADS_ENDPOINT` vem do painel da Vercel ou de `.env.local` (fora do git; modelo em `.env.example`). Sem ela, dev e preview local usam o simulador, que não grava nada.

---

## 5. Dados pessoais (LGPD)

- Coletar **só** os campos definidos na SPEC (§7). Nada de CPF, data de nascimento ou qualquer dado sensível.
- Checkbox de consentimento **nunca vem marcado**. Cada lead grava a versão do texto de consentimento que aceitou.
- Planilha de leads: acesso restrito ao marketing/comercial da AF. Sem link público, sem "qualquer pessoa com o link".
- Nunca commitar dado de lead no repo, nem como fixture de teste.
- Testes de envio: e-mails `teste+<algo>@…` e `utm_source=teste`. **Limpar as linhas de teste antes de passar a planilha ao comercial.**
- Pixel ou analytics que use cookie de marketing só entra com banner de consentimento (decisão em aberto na SPEC §14).

---

## 6. Fluxo de trabalho

1. Mudança de escopo, texto de consentimento ou estrutura de dados: **atualize a SPEC primeiro** (commit `docs:`), depois o código.
2. Trabalhe em `dev`. Commits pequenos.
3. Pendência de conteúdo resolvida: atualize `programacao.json` (commit `content:`) e risque a linha na SPEC §13.
4. Pronto para publicar: checklist da §7, depois merge em `main`.

---

## 7. Checklist antes de publicar (merge em `main`)

- [ ] `npm test` passando
- [ ] Critérios de aceite da SPEC (§12) passando
- [ ] Os 3 estados do countdown conferidos com `?now=` (antes, durante, depois)
- [ ] Envio real do formulário **no ambiente publicado** gravou na planilha (e a linha de teste foi apagada)
- [ ] Lighthouse mobile ≥ 90 em Performance, Acessibilidade, Boas práticas e SEO
- [ ] Teste em iPhone (Safari) e Android (Chrome), reais ou emulados
- [ ] `prefers-reduced-motion` ligado: nenhuma animação de movimento
- [ ] Sem `console.error`; sem link quebrado; OG image aparece no preview do WhatsApp
- [ ] Nenhum "a confirmar" exibido que já tenha sido confirmado (conferir SPEC §13)
