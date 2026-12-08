import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const le = (caminho) => JSON.parse(readFileSync(new URL(`../${caminho}`, import.meta.url), 'utf8'));
const { atividades, expositores } = le('src/data/programacao.json');
const { instituicoes, privacidade } = le('src/data/instituicoes.json');

const INICIO = Date.parse('2026-12-12T11:00:00-03:00');
const FIM = Date.parse('2026-12-12T18:00:00-03:00');
const CATEGORIAS = ['cultura', 'palestras', 'idiomas', 'ateliers', 'gastronomia'];
const PAISES = ['franca', 'italia', 'espanha', 'todos'];
const ISO_CURITIBA = /^2026-12-12T\d{2}:\d{2}:00-03:00$/;

test('programação: ids únicos', () => {
  const ids = atividades.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('programação: toda atividade tem título, local, categoria e país válidos', () => {
  for (const a of atividades) {
    assert.ok(a.titulo?.trim(), `${a.id}: título`);
    assert.ok(a.local?.trim(), `${a.id}: local`);
    assert.ok(CATEGORIAS.includes(a.categoria), `${a.id}: categoria "${a.categoria}"`);
    assert.ok(PAISES.includes(a.pais), `${a.id}: país "${a.pais}"`);
  }
});

test('programação: horários em ISO com -03:00, dentro do evento, início antes do fim', () => {
  for (const a of atividades) {
    assert.match(a.inicio, ISO_CURITIBA, `${a.id}: início`);
    const inicio = Date.parse(a.inicio);
    assert.ok(inicio >= INICIO && inicio < FIM, `${a.id}: começa fora do evento`);
    if (a.fim != null) {
      assert.match(a.fim, ISO_CURITIBA, `${a.id}: fim`);
      const fim = Date.parse(a.fim);
      assert.ok(fim > inicio, `${a.id}: termina antes de começar`);
      assert.ok(fim <= FIM, `${a.id}: termina depois do evento`);
    }
  }
});

test('programação: aConfirmar só cita campos que a página sabe marcar', () => {
  for (const a of atividades) {
    for (const campo of a.aConfirmar ?? []) {
      assert.ok(['inicio', 'fim', 'local'].includes(campo), `${a.id}: aConfirmar "${campo}"`);
    }
  }
});

test('expositores: as duas listas existem e todo item tem nome', () => {
  for (const grupo of ['artesanato', 'gastronomia']) {
    assert.ok(expositores[grupo].length > 0, grupo);
    for (const e of expositores[grupo]) assert.ok(e.nome?.trim(), `${grupo}: nome`);
  }
});

test('instituições: ids únicos, nome e logo existente', () => {
  const ids = instituicoes.map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const i of instituicoes) {
    assert.ok(i.nome?.trim(), `${i.id}: nome`);
    assert.ok(existsSync(new URL(`../src/assets/logos/${i.logo.arquivo}`, import.meta.url)), `${i.id}: logo ${i.logo.arquivo}`);
    assert.ok(i.logo.largura > 0 && i.logo.altura > 0, `${i.id}: medidas do logo`);
  }
});

test('instituições: toda uma tem pelo menos um link, e todos são https', () => {
  for (const i of instituicoes) {
    const links = [i.site, i.instagram].filter(Boolean);
    assert.ok(links.length > 0, `${i.id}: sem nenhum link`);
    // http só é aceito quando a nota da instituição explica o motivo (site sem https)
    for (const url of links) assert.match(url, i.nota ? /^https?:\/\/[^\s]+$/ : /^https:\/\/[^\s]+$/, `${i.id}: ${url}`);
    if (i.instagram) assert.match(i.instagram, /^https:\/\/www\.instagram\.com\/[^/]+\/$/, `${i.id}: Instagram`);
  }
});

test('instituições: opções de interesse têm valor e rótulo, sem repetição e sem ";"', () => {
  const comInteresse = instituicoes.filter((i) => i.interesse);
  assert.ok(comInteresse.length >= 2, 'o formulário precisa oferecer mais de uma instituição');
  const valores = comInteresse.map((i) => i.interesse.valor);
  assert.equal(new Set(valores).size, valores.length);
  for (const i of comInteresse) {
    assert.ok(i.interesse.rotulo?.trim(), `${i.id}: rótulo`);
    assert.ok(i.interesse.valor?.trim(), `${i.id}: valor`);
    assert.ok(!i.interesse.valor.includes(';'), `${i.id}: ";" quebraria a coluna da planilha`);
  }
});

test('política de privacidade: versão, data, administradora, contato e prazo preenchidos', () => {
  for (const campo of ['versao', 'data', 'administradora', 'contato', 'apagarAte']) {
    assert.ok(privacidade[campo]?.trim(), `privacidade.${campo}`);
  }
  assert.match(privacidade.contato, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/);
});
