import assert from 'node:assert/strict';
import { test } from 'node:test';
import { REGRAS, errosDoLead, normalizaWhatsapp, validaLead } from '../src/modules/validacao-lead.js';

const valido = { nome: 'Ana Teste', email: 'ana@exemplo.com.br', whatsapp: '(41) 99999-0000', interesses: ['Aliança Francesa'], consentimento: true };

test('lead mínimo válido não tem erros', () => {
  assert.deepEqual(errosDoLead(valido), {});
  assert.equal(validaLead(valido), null);
});

test('nome: de 2 a 80 caracteres, ignorando espaços nas pontas', () => {
  assert.ok(REGRAS.nome({ nome: ' A ' }));
  assert.ok(REGRAS.nome({ nome: '' }));
  assert.ok(REGRAS.nome({}));
  assert.equal(REGRAS.nome({ nome: 'Li' }), '');
  assert.equal(REGRAS.nome({ nome: 'x'.repeat(80) }), '');
  assert.ok(REGRAS.nome({ nome: 'x'.repeat(81) }));
});

test('e-mail: obrigatório e com formato plausível', () => {
  for (const ruim of ['', 'ana', 'ana@', 'ana@exemplo', '@exemplo.com', 'ana @exemplo.com', 'ana@exemplo.c']) {
    assert.ok(REGRAS.email({ email: ruim }), `deveria recusar "${ruim}"`);
  }
  for (const bom of ['ana@exemplo.com', 'ana.silva+natal@sub.exemplo.com.br', '  ana@exemplo.com  ']) {
    assert.equal(REGRAS.email({ email: bom }), '', `deveria aceitar "${bom}"`);
  }
  assert.ok(REGRAS.email({ email: `${'a'.repeat(115)}@x.com` }), 'mais de 120 caracteres');
});

test('WhatsApp: obrigatório; com DDD; devolve dígitos com 55', () => {
  assert.equal(normalizaWhatsapp(''), '');
  assert.equal(normalizaWhatsapp(undefined), '');
  assert.equal(normalizaWhatsapp('(41) 99999-0000'), '5541999990000');
  assert.equal(normalizaWhatsapp('41 3333-0000'), '554133330000');
  assert.equal(normalizaWhatsapp('+55 41 99999-0000'), '5541999990000');
  assert.equal(normalizaWhatsapp('5541999990000'), '5541999990000');
  assert.equal(normalizaWhatsapp('99999-0000'), null, 'sem DDD');
  assert.equal(normalizaWhatsapp('419999900001234'), null, 'dígitos demais');
  assert.ok(REGRAS.whatsapp({ whatsapp: '' }), 'vazio é erro');
  assert.ok(REGRAS.whatsapp({}), 'ausente é erro');
  assert.equal(REGRAS.whatsapp({ whatsapp: '(41) 99999-0000' }), '');
  assert.ok(REGRAS.whatsapp({ whatsapp: '4199' }));
});

test('um DDD 55 (RS) não é confundido com o código do país', () => {
  assert.equal(normalizaWhatsapp('(55) 99999-0000'), '5555999990000');
  assert.equal(normalizaWhatsapp('55 3333-0000'), '555533330000');
});

test('é preciso marcar ao menos uma instituição', () => {
  assert.ok(REGRAS.interesses({}));
  assert.ok(REGRAS.interesses({ interesses: [] }));
  assert.equal(REGRAS.interesses({ interesses: ['Instituto Cervantes'] }), '');
  assert.equal(validaLead({ ...valido, interesses: [] }).campo, 'interesses');
});

test('consentimento é obrigatório', () => {
  assert.ok(REGRAS.consentimento({ consentimento: false }));
  assert.ok(REGRAS.consentimento({}));
  assert.equal(REGRAS.consentimento({ consentimento: true }), '');
});

test('validaLead devolve o primeiro erro, na ordem dos campos', () => {
  assert.deepEqual(Object.keys(errosDoLead({})), ['nome', 'email', 'whatsapp', 'interesses', 'consentimento']);
  assert.equal(validaLead({}).campo, 'nome');
  assert.equal(validaLead({ ...valido, email: 'x' }).campo, 'email');
  assert.equal(validaLead({ ...valido, whatsapp: '12' }).campo, 'whatsapp');
  assert.equal(validaLead({ ...valido, consentimento: false }).campo, 'consentimento');
});
