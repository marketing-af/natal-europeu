import dados from '../data/programacao.json';
import { agora, movimentoReduzido } from './agora.js';
import { estadoDoEvento } from './countdown.js';

const CATEGORIAS = {
  cultura: 'Cultura e apresentações',
  palestras: 'Palestras e oficinas',
  idiomas: 'Idiomas',
  ateliers: 'Ateliês criativos',
  gastronomia: 'Gastronomia e feira',
};
const PAISES = { franca: 'França', italia: 'Itália', espanha: 'Espanha', todos: 'Todos os países' };

const atividades = dados.atividades
  .map((a) => ({ ...a, inicioMs: Date.parse(a.inicio), fimMs: a.fim ? Date.parse(a.fim) : null }))
  .sort((a, b) => a.inicioMs - b.inicioMs || (a.fimMs ?? Infinity) - (b.fimMs ?? Infinity));

/** "2026-12-12T11:30:00-03:00" → "11h30"; hora cheia → "12h". Usa a hora local do evento. */
function hora(iso) {
  const [h, m] = iso.slice(11, 16).split(':');
  return `${Number(h)}h${m === '00' ? '' : m}`;
}

function el(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto != null) no.textContent = texto;
  return no;
}

function montaAtividade(a) {
  const item = el('li', 'atividade');
  item.dataset.id = a.id;
  const pendentes = a.aConfirmar ?? [];

  // horário
  const quando = el('p', 'atividade__hora');
  const inicio = el('time', null, hora(a.inicio));
  inicio.dateTime = a.inicio;
  quando.append(inicio);
  if (a.fim) {
    const fim = el('time', null, hora(a.fim));
    fim.dateTime = a.fim;
    quando.append('–', fim);
  }
  if (pendentes.includes('inicio') || pendentes.includes('fim')) {
    quando.append(el('span', 'etiqueta etiqueta--pendente', 'a confirmar'));
  }
  quando.append(el('span', 'etiqueta etiqueta--agora', 'Agora'));

  // corpo
  const corpo = el('div', 'atividade__corpo');
  corpo.append(el('p', 'atividade__categoria', CATEGORIAS[a.categoria]));
  const titulo = el('h3', 'atividade__titulo', a.titulo);
  if (a.tituloLang) titulo.lang = a.tituloLang;
  corpo.append(titulo);
  if (a.subtitulo) corpo.append(el('p', 'atividade__sub', a.subtitulo));

  const meta = el('p', 'atividade__meta');
  meta.append(a.local);
  if (pendentes.includes('local')) meta.append(' ', el('span', 'etiqueta etiqueta--pendente', 'a confirmar'));
  meta.append(' · ', el('span', `pais pais--${a.pais}`, PAISES[a.pais]));
  corpo.append(meta);

  const publico = [a.publico, a.vagas && `Vagas limitadas: ${a.vagas}`].filter(Boolean).join(' · ');
  if (publico) corpo.append(el('p', 'atividade__publico', publico));

  if (a.descricao || a.com) {
    const mais = el('details', 'atividade__mais');
    mais.append(el('summary', null, 'Saiba mais'));
    if (a.descricao) mais.append(el('p', null, a.descricao));
    if (a.com) mais.append(el('p', 'atividade__com', `Com ${a.com}`));
    corpo.append(mais);
  }

  item.append(quando, corpo);
  return item;
}

function montaExpositores(lista, itens) {
  if (!lista) return;
  for (const { nome, detalhe } of itens) {
    const li = el('li');
    li.append(el('strong', null, nome));
    if (detalhe) li.append(el('span', null, detalhe));
    lista.append(li);
  }
}

export function iniciaProgramacao(raiz) {
  if (!raiz) return;
  const lista = raiz.querySelector('[data-lista]');
  const contador = raiz.querySelector('[data-contador]');
  const vazio = raiz.querySelector('[data-vazio]');
  const filtro = { categoria: 'todas', pais: 'todos' };

  function marcaAndamento() {
    const t = agora();
    const durante = estadoDoEvento(t) === 'durante';
    for (const item of lista.children) {
      const a = atividades.find((x) => x.id === item.dataset.id);
      const fim = a.fimMs ?? a.inicioMs + 60 * 60_000;
      item.classList.toggle('atividade--agora', durante && a.inicioMs <= t && t < fim);
      item.classList.toggle('atividade--encerrada', durante && t >= fim);
    }
  }

  function pinta() {
    const visiveis = atividades.filter(
      (a) =>
        (filtro.categoria === 'todas' || a.categoria === filtro.categoria) &&
        (filtro.pais === 'todos' || a.pais === filtro.pais || a.pais === 'todos'),
    );
    lista.replaceChildren(...visiveis.map(montaAtividade));
    vazio.hidden = visiveis.length > 0;
    contador.textContent =
      visiveis.length === 1 ? '1 atividade' : `${visiveis.length} atividades`;
    marcaAndamento();
  }

  function aplica(novo) {
    Object.assign(filtro, novo);
    for (const botao of raiz.querySelectorAll('[data-filtro]')) {
      botao.setAttribute('aria-pressed', String(filtro[botao.dataset.filtro] === botao.value));
    }
    if (document.startViewTransition && !movimentoReduzido.matches && !document.hidden) {
      document.startViewTransition(pinta);
    } else {
      pinta();
    }
  }

  raiz.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-filtro]');
    if (botao) aplica({ [botao.dataset.filtro]: botao.value });
  });
  raiz.querySelector('[data-limpar]')?.addEventListener('click', () => {
    aplica({ categoria: 'todas', pais: 'todos' });
  });
  // atalhos fora da seção (cards de "O que vai ter"): já chegam com o filtro aplicado
  document.addEventListener('click', (evento) => {
    const atalho = evento.target.closest('[data-ir-filtro]');
    if (atalho) aplica({ categoria: atalho.dataset.irFiltro, pais: 'todos' });
  });

  montaExpositores(raiz.querySelector('[data-expositores="artesanato"]'), dados.expositores.artesanato);
  montaExpositores(raiz.querySelector('[data-expositores="gastronomia"]'), dados.expositores.gastronomia);

  pinta();
  raiz.hidden = false;

  // no dia do evento, atualiza "Agora" a cada 30 s
  document.addEventListener('evento:estado', marcaAndamento);
  setInterval(() => {
    if (!document.hidden && estadoDoEvento() === 'durante') marcaAndamento();
  }, 30_000);
}
