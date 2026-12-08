# Natal Europeu 2026 · Landing page

Página do evento **Natal Europeu 2026** (sábado, 12 de dezembro, 11h às 18h, Espaço A Fabrika, Curitiba), com contagem regressiva, programação filtrável e formulário de cadastro que grava em Google Sheets.

- O que a página faz e por quê: [SPEC.md](SPEC.md)
- Como trabalhar neste repositório: [DIRETRIZES.md](DIRETRIZES.md)
- Como ligar o formulário à planilha: [apps-script/README.md](apps-script/README.md)

## Rodar no computador

```bash
npm install
```

```bash
npm run dev
```

Sem `VITE_LEADS_ENDPOINT` configurado, o formulário usa um simulador local: ele aplica as mesmas regras do script real, mostra no terminal a linha que iria para a planilha e não grava nada.

Para ver a página em outro momento do evento, acrescente `?now=` ao endereço (só funciona em `localhost`):

| Endereço | O que mostra |
|---|---|
| `/?now=2026-12-10T09:00:00-03:00` | contagem: 2 dias e 2 horas |
| `/?now=2026-12-12T14:10:00-03:00` | "Está acontecendo agora!" e as atividades em andamento |
| `/?now=2026-12-12T18:00:00-03:00` | depois do evento |

## Atualizar a programação

Todos os horários, salas e expositores ficam em [src/data/programacao.json](src/data/programacao.json). Para marcar um item como "a confirmar", use `"aConfirmar": ["inicio"]` (ou `"fim"`, `"local"`).

## Instituições

Logos, links, opções do formulário e a lista da política de privacidade saem de [src/data/instituicoes.json](src/data/instituicoes.json).

## Testes

```bash
npm test
```

## Publicar

A Vercel publica sozinha: merge em `main` vai para produção; push em `dev` gera um preview. A variável `VITE_LEADS_ENDPOINT` precisa estar cadastrada no painel da Vercel.
