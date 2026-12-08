import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cartoesDasInstituicoes, instituicoesNaPolitica, opcoesDeInteresse, valoresDeInteresse } from '../build/html.js';

const lista = [
  { id: 'a', nome: 'Casa <A> & "Cia"', logo: { arquivo: 'a.webp', largura: 10, altura: 5 }, site: 'https://a.example/?x=1&y=2', instagram: 'https://www.instagram.com/a/', interesse: { valor: 'Casa A', rotulo: 'País · Casa A' } },
  { id: 'b', nome: 'Casa B', logo: { arquivo: 'b.webp', largura: 10, altura: 5 }, site: 'https://b.example/', instagram: '' },
];

test('cartões: um por instituição, com o texto escapado e só os links que existem', () => {
  const html = cartoesDasInstituicoes(lista);
  assert.equal(html.match(/<li class="instituicao">/g).length, 2);
  assert.ok(html.includes('Casa &lt;A&gt; &amp; &quot;Cia&quot;'));
  assert.ok(!html.includes('Casa <A>'));
  assert.ok(html.includes('href="https://a.example/?x=1&amp;y=2"'));
  assert.equal(html.match(/>Instagram</g).length, 1, 'Casa B não tem Instagram');
  assert.equal(html.match(/rel="noopener"/g).length, 3);
});

test('interesse: só entram as instituições marcadas para o formulário', () => {
  assert.deepEqual(valoresDeInteresse(lista), ['Casa A']);
  const html = opcoesDeInteresse(lista);
  assert.equal(html.match(/type="checkbox"/g).length, 1);
  assert.ok(html.includes('name="interesses" value="Casa A"'));
  assert.ok(html.includes('País · Casa A'));
});

test('política: lista só quem pode receber o contato', () => {
  const html = instituicoesNaPolitica(lista);
  assert.equal(html.match(/<li>/g).length, 1);
  assert.ok(html.includes('Casa &lt;A&gt;'));
});
