// Roda o apps-script/Code.gs fora do Google, com substitutos dos serviços
// (planilha, trava, datas), para conferir as regras antes de colar no Apps Script.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import { valoresDeInteresse } from '../build/html.js';

const fonte = readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8');
const { instituicoes } = JSON.parse(readFileSync(new URL('../src/data/instituicoes.json', import.meta.url), 'utf8'));

let linhas;
let travas;

function carrega() {
  linhas = [['cabeçalho']];
  travas = { pegou: 0, soltou: 0 };
  const aba = {
    getLastRow: () => linhas.length,
    getRange: (linha, coluna) => ({
      createTextFinder: (texto) => ({
        matchEntireCell: () => ({
          findNext: () => (linhas.slice(linha - 1).some((l) => l[coluna - 1] === texto) ? {} : null),
        }),
      }),
    }),
    appendRow: (linha) => linhas.push(linha),
  };
  const servicos = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (nome) => (nome === 'leads' ? aba : null) }) },
    LockService: { getScriptLock: () => ({ waitLock: () => travas.pegou++, releaseLock: () => travas.soltou++ }) },
    Utilities: { formatDate: () => '2026-12-08 15:00:00' },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (texto) => ({ setMimeType: () => JSON.parse(texto) }) },
    console: { error() {} },
  };
  const fabrica = new Function(
    ...Object.keys(servicos),
    `${fonte}; return { doPost, doGet, COLUNAS, INTERESSES };`,
  );
  return fabrica(...Object.values(servicos));
}

let gs;
beforeEach(() => {
  gs = carrega();
});

const aceitos = valoresDeInteresse(instituicoes);
const base = () => ({
  nome: 'Ana Teste',
  email: 'Teste+1@Exemplo.com',
  whatsapp: '(41) 99999-0000',
  interesses: aceitos.slice(0, 2).join('; '),
  consentimento: 'on',
  consentimento_versao: 'v2',
  t_preenchimento: '12',
  utm_source: 'teste',
});
const envia = (mudancas = {}) => gs.doPost({ parameter: { ...base(), ...mudancas } });
const ultima = () => Object.fromEntries(gs.COLUNAS.map((coluna, i) => [coluna, linhas.at(-1)[i]]));

test('a lista de instituições do script é a mesma da página, na mesma ordem', () => {
  assert.deepEqual(gs.INTERESSES, aceitos, 'INTERESSES do Code.gs ≠ src/data/instituicoes.json');
});

test('lead válido grava uma linha com todas as colunas', () => {
  assert.deepEqual(envia(), { ok: true });
  assert.equal(linhas.length, 2);
  assert.equal(linhas[1].length, gs.COLUNAS.length);
  assert.deepEqual(ultima(), {
    recebido_em: '2026-12-08 15:00:00',
    nome: 'Ana Teste',
    email: 'teste+1@exemplo.com',
    whatsapp: "'5541999990000",
    interesses: aceitos.slice(0, 2).join('; '),
    consentimento: true,
    consentimento_versao: 'v2',
    utm_source: 'teste',
    utm_medium: '',
    utm_campaign: '',
    utm_content: '',
    utm_term: '',
    referrer: '',
    origem: 'lp-natal-europeu-2026',
    duplicado: false,
  });
  assert.deepEqual(travas, { pegou: 1, soltou: 1 });
});

test('mesmo e-mail de novo: grava e marca duplicado', () => {
  envia();
  envia({ email: 'TESTE+1@exemplo.com ' });
  assert.equal(linhas.length, 3);
  assert.equal(ultima().duplicado, true);
});

test('robôs: responde ok e não grava', () => {
  assert.deepEqual(envia({ empresa: 'ACME' }), { ok: true }, 'campo-isca preenchido');
  assert.deepEqual(envia({ t_preenchimento: '1' }), { ok: true }, 'rápido demais');
  assert.deepEqual(envia({ t_preenchimento: undefined }), { ok: true }, 'sem tempo de preenchimento');
  assert.deepEqual(envia({ t_preenchimento: 'abc' }), { ok: true }, 'tempo inválido');
  assert.equal(linhas.length, 1);
});

test('dados inválidos: devolve o campo e a mensagem, sem gravar', () => {
  assert.equal(envia({ nome: 'A' }).campo, 'nome');
  assert.equal(envia({ email: 'ana@' }).campo, 'email');
  assert.equal(envia({ whatsapp: '4199' }).campo, 'whatsapp');
  assert.equal(envia({ consentimento: '' }).campo, 'consentimento');
  assert.equal(envia({ consentimento: 'true' }).campo, 'consentimento');
  assert.equal(linhas.length, 1);
});

test('as mensagens de erro são as mesmas da página', async () => {
  const { validaLead } = await import('../src/modules/validacao-lead.js');
  const casos = [{ nome: 'A' }, { nome: 'x'.repeat(81) }, { email: '' }, { email: 'ana@' }, { whatsapp: '4199' }, { whatsapp: '' }, { consentimento: '' }];
  for (const caso of casos) {
    const dados = { ...base(), ...caso };
    const pagina = validaLead({ ...dados, consentimento: dados.consentimento === 'on' });
    const { ok, ...planilha } = envia(caso);
    assert.equal(ok, false);
    assert.deepEqual(planilha, pagina, JSON.stringify(caso));
  }
});

test('instituições fora da lista são descartadas', () => {
  envia({ interesses: `${aceitos[0]}; Instituição Inventada; =1+1` });
  assert.equal(ultima().interesses, aceitos[0]);
});

test('sem instituição marcada, a coluna interesses fica vazia (nenhum repasse)', () => {
  envia({ interesses: '' });
  assert.equal(ultima().interesses, '');
});

test('WhatsApp é obrigatório', () => {
  assert.equal(envia({ whatsapp: '' }).campo, 'whatsapp');
  assert.equal(envia({ whatsapp: undefined }).campo, 'whatsapp');
  assert.equal(linhas.length, 1);
});

test('texto que começa com = + - @ não vira fórmula', () => {
  for (const [i, perigoso] of ['=HYPERLINK("x")', '+55', '-1', '@cmd'].entries()) {
    envia({ nome: `${perigoso} x`, email: `f${i}@x.com`, utm_source: perigoso });
    assert.equal(ultima().nome, `'${perigoso} x`);
    assert.equal(ultima().utm_source, `'${perigoso}`);
  }
});

test('campos livres são cortados para não estourar a planilha', () => {
  envia({ utm_campaign: 'c'.repeat(500), referrer: 'r'.repeat(900) });
  assert.equal(ultima().utm_campaign.length, 200);
  assert.equal(ultima().referrer.length, 100);
});

test('se a aba não existir, responde erro amigável e solta a trava', () => {
  const semAba = new Function(
    'SpreadsheetApp', 'LockService', 'Utilities', 'ContentService', 'console',
    `${fonte}; return doPost;`,
  )(
    { getActiveSpreadsheet: () => ({ getSheetByName: () => null }) },
    { getScriptLock: () => ({ waitLock: () => travas.pegou++, releaseLock: () => travas.soltou++ }) },
    { formatDate: () => '' },
    { MimeType: { JSON: 'json' }, createTextOutput: (texto) => ({ setMimeType: () => JSON.parse(texto) }) },
    { error() {} },
  );
  const resposta = semAba({ parameter: base() });
  assert.equal(resposta.ok, false);
  assert.ok(resposta.erro);
  assert.equal(resposta.campo, undefined);
  assert.deepEqual(travas, { pegou: 1, soltou: 1 });
});

test('doGet responde o teste de saúde', () => {
  assert.deepEqual(gs.doGet(), { ok: true, servico: 'lp-natal-europeu-2026' });
});
