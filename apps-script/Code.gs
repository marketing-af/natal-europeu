/**
 * Natal Europeu 2026 — recebe os leads da landing page e grava na planilha.
 *
 * Este script fica VINCULADO à planilha "Leads — Natal Europeu 2026"
 * (na planilha: Extensões → Apps Script). Passo a passo em apps-script/README.md.
 *
 * As regras de validação repetem as de src/modules/validacao-lead.js, e a lista
 * INTERESSES repete a de src/data/instituicoes.json. Mudou lá, mude aqui (e
 * publique uma nova versão da implantação). O `npm test` do projeto acusa se as
 * cópias divergirem.
 */

const ABA = 'leads';
const ORIGEM = 'lp-natal-europeu-2026';
const FUSO = 'America/Sao_Paulo';
const COLUNAS = [
  'recebido_em', 'nome', 'email', 'whatsapp', 'interesses',
  'consentimento', 'consentimento_versao',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'referrer', 'origem', 'duplicado',
];
const COLUNA_EMAIL = COLUNAS.indexOf('email') + 1;
// Instituições que a pessoa pode marcar no formulário (mesma lista e mesma ordem
// de src/data/instituicoes.json). Marcar uma instituição é o que autoriza o
// repasse do contato a ela: o contato de uma linha só pode ser repassado às
// instituições que aparecem na coluna `interesses` daquela linha.
const INTERESSES = [
  'Instituto Cervantes',
  'Aliança Francesa',
  'Centro di Cultura Italiana',
  'Consulado da Polônia',
  'Consulado de Portugal',
];
const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Rode UMA vez, pelo editor, para criar a aba "leads" com o cabeçalho. */
function configurar() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  const aba = planilha.getSheetByName(ABA) || planilha.insertSheet(ABA);
  aba.getRange(1, 1, 1, COLUNAS.length).setValues([COLUNAS]).setFontWeight('bold');
  aba.setFrozenRows(1);
  planilha.setSpreadsheetTimeZone(FUSO);
}

/** Teste rápido no navegador: abrir a URL /exec deve mostrar {"ok":true,...}. */
function doGet() {
  return json_({ ok: true, servico: ORIGEM });
}

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // Antispam: campo-isca preenchido, ou envio rápido demais para ser humano.
    // Responde "ok" sem gravar, para o robô não saber que foi barrado.
    if (p.empresa || !(Number(p.t_preenchimento) >= 3)) return json_({ ok: true });

    const erro = valida_(p);
    if (erro) return json_({ ok: false, campo: erro.campo, erro: erro.erro });

    const email = String(p.email).trim().toLowerCase();
    const whatsapp = normalizaWhatsapp_(p.whatsapp);

    const trava = LockService.getScriptLock();
    trava.waitLock(10000);
    try {
      const aba = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ABA);
      if (!aba) throw new Error('Aba "' + ABA + '" não existe. Rode a função configurar().');

      const linhas = aba.getLastRow() - 1;
      const duplicado =
        linhas > 0 &&
        aba.getRange(2, COLUNA_EMAIL, linhas, 1).createTextFinder(email).matchEntireCell(true).findNext() !== null;

      aba.appendRow(
        [
          Utilities.formatDate(new Date(), FUSO, 'yyyy-MM-dd HH:mm:ss'),
          String(p.nome).trim(),
          email,
          whatsapp ? "'" + whatsapp : '', // apóstrofo: guarda como texto, sem virar número
          filtra_(String(p.interesses || '').split(';'), INTERESSES).join('; '),
          true,
          corta_(p.consentimento_versao, 10),
          corta_(p.utm_source, 200),
          corta_(p.utm_medium, 200),
          corta_(p.utm_campaign, 200),
          corta_(p.utm_content, 200),
          corta_(p.utm_term, 200),
          corta_(p.referrer, 100),
          ORIGEM,
          duplicado,
        ].map(semFormula_),
      );
    } finally {
      trava.releaseLock();
    }
    return json_({ ok: true });
  } catch (falha) {
    console.error(falha);
    return json_({ ok: false, erro: 'Não conseguimos registrar agora. Tente de novo em instantes.' });
  }
}

// --- regras (iguais às de src/modules/validacao-lead.js) ---------------------

function valida_(p) {
  const nome = String(p.nome || '').trim();
  if (nome.length < 2) return { campo: 'nome', erro: 'Conte pra gente o seu nome.' };
  if (nome.length > 80) return { campo: 'nome', erro: 'O nome pode ter até 80 caracteres.' };

  const email = String(p.email || '').trim();
  if (!email) return { campo: 'email', erro: 'Informe seu e-mail.' };
  if (email.length > 120 || !RE_EMAIL.test(email)) {
    return { campo: 'email', erro: 'Confira o e-mail: parece incompleto.' };
  }

  const whatsapp = normalizaWhatsapp_(p.whatsapp);
  if (whatsapp === '') return { campo: 'whatsapp', erro: 'Informe seu WhatsApp com DDD.' };
  if (whatsapp === null) {
    return { campo: 'whatsapp', erro: 'Informe o WhatsApp com DDD, como (41) 99999-9999.' };
  }

  if (p.consentimento !== 'on') {
    return { campo: 'consentimento', erro: 'Precisamos da sua autorização para entrar em contato.' };
  }
  return null;
}

/** Dígitos com DDI 55. '' se vazio, null se inválido. */
function normalizaWhatsapp_(valor) {
  var d = String(valor || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.length >= 12 && d.indexOf('55') === 0) d = d.slice(2);
  if (d.length < 10 || d.length > 11) return null;
  return '55' + d;
}

// --- utilitários -----------------------------------------------------------------

function filtra_(valores, permitidos) {
  return valores
    .map(function (v) { return v.trim(); })
    .filter(function (v) { return permitidos.indexOf(v) >= 0; });
}

function corta_(valor, tamanho) {
  return String(valor || '').slice(0, tamanho);
}

/** Impede que um texto começando com = + - @ vire fórmula na planilha. */
function semFormula_(valor) {
  return typeof valor === 'string' && /^[=+\-@\t\r]/.test(valor) ? "'" + valor : valor;
}

function json_(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}
