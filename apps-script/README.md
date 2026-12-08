# Planilha de leads: passo a passo

O formulário da landing page grava cada cadastro em uma planilha do Google. Quem faz essa ponte é um script (o arquivo [Code.gs](Code.gs)) que mora dentro da própria planilha. A configuração leva uns 5 minutos e só precisa ser feita uma vez.

Faça tudo logado na **conta Google do marketing da Aliança Francesa**, porque a planilha e o script ficam no nome de quem os cria.

## 1. Criar a planilha

1. Abra [sheets.new](https://sheets.new).
2. Dê o nome **Leads — Natal Europeu 2026**.
3. Não use a planilha de atividades: ela é um arquivo Excel e o script não consegue gravar nela.

## 2. Colar o script

1. Na planilha, abra o menu **Extensões → Apps Script**.
2. Apague o conteúdo que aparece no editor.
3. Cole o conteúdo inteiro do arquivo [Code.gs](Code.gs) e salve (ícone de disquete).

## 3. Preparar a aba de leads

1. No editor, escolha a função **configurar** na lista ao lado do botão **Executar** e clique em **Executar**.
2. O Google pede autorização na primeira vez. Clique em **Revisar permissões**, escolha a conta do marketing e autorize.
3. Volte para a planilha: deve existir a aba **leads**, com o cabeçalho na primeira linha.

## 4. Publicar o script

1. No editor, clique em **Implantar → Nova implantação**.
2. Em **Selecionar tipo** (ícone de engrenagem), escolha **App da Web**.
3. Preencha:
   - **Executar como:** Eu
   - **Quem pode acessar:** Qualquer pessoa
4. Clique em **Implantar** e copie a **URL do app da Web**. Ela termina em `/exec`.

Para testar, abra essa URL no navegador. Deve aparecer `{"ok":true,"servico":"lp-natal-europeu-2026"}`.

## 5. Ligar a página à planilha

Na pasta do projeto, crie o arquivo `.env.production.local` com este conteúdo:

```
VITE_LEADS_ENDPOINT=https://script.google.com/macros/s/SEU_CODIGO/exec
VITE_POLITICA_URL=https://endereço-da-política-de-privacidade
VITE_SITE_URL=https://marketing-af.github.io/natal-europeu/
```

Esse arquivo fica só no seu computador (o git ignora). Para testar com a planilha de verdade antes de publicar, copie o mesmo conteúdo para `.env.local` e rode `npm run dev`.

## Cuidados

- **Acesso:** compartilhe a planilha só com quem precisa (marketing e comercial). Nunca use "qualquer pessoa com o link".
- **Testes:** use e-mails como `teste+algo@…` e apague as linhas de teste antes de passar a planilha adiante.
- **Mudou o script?** Use **Implantar → Gerenciar implantações → Editar (lápis) → Versão: Nova versão → Implantar**. Assim a URL `/exec` continua a mesma. Se você criar uma "Nova implantação", a URL muda e a página para de gravar.
- **Colunas:** não renomeie nem reordene as colunas da aba `leads`. Pode acrescentar colunas à direita (por exemplo, "contato feito").

## O que o script faz

- Confere de novo os dados (nome, e-mail, WhatsApp, consentimento), mesmo que a página já tenha conferido.
- Descarta robôs em silêncio: um campo invisível que só robô preenche, e envios feitos em menos de 3 segundos.
- Marca `duplicado = TRUE` quando o e-mail já está na planilha (a linha é gravada mesmo assim).
- Impede que um texto começando com `=`, `+`, `-` ou `@` vire fórmula.
- Grava a data e a hora no fuso de Brasília.
