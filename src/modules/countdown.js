import { INICIO_MS, FIM_MS } from '../config.js';
import { agora, movimentoReduzido } from './agora.js';

/** 'antes' | 'durante' | 'depois' (SPEC §6) */
export function estadoDoEvento(t = agora()) {
  if (t < INICIO_MS) return 'antes';
  return t < FIM_MS ? 'durante' : 'depois';
}

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function textoFalado(dias, horas, minutos) {
  const partes = [];
  if (dias) partes.push(plural(dias, 'dia', 'dias'));
  if (dias || horas) partes.push(plural(horas, 'hora', 'horas'));
  partes.push(plural(minutos, 'minuto', 'minutos'));
  const fim = partes.pop();
  const lista = partes.length ? `${partes.join(', ')} e ${fim}` : fim;
  return `Faltam ${lista} para o Natal Europeu.`;
}

export function iniciaCountdown(raiz) {
  if (!raiz) return;

  const unidades = Object.fromEntries(
    [...raiz.querySelectorAll('[data-unidade]')].map((el) => [
      el.dataset.unidade,
      { el, digitos: [...el.querySelectorAll('.digito')] },
    ]),
  );
  const falado = raiz.querySelector('[data-contagem-sr]');

  let estado = null;
  let timer = 0;
  let primeiraPintura = true;
  let minutoFalado = -1;

  function trocaDigito(slot, novo) {
    const atual = slot.lastElementChild;
    if (atual.textContent === novo) return;
    if (primeiraPintura || movimentoReduzido.matches) {
      atual.textContent = novo;
      return;
    }
    // remove faces antigas que sobraram de uma troca interrompida
    while (slot.children.length > 1) slot.firstElementChild.remove();
    const entra = document.createElement('span');
    entra.className = 'digito__face digito__face--entra';
    entra.textContent = novo;
    atual.className = 'digito__face digito__face--sai';
    atual.addEventListener('animationend', () => atual.remove(), { once: true });
    slot.append(entra);
  }

  function pinta(segundosRestantes) {
    const dias = Math.floor(segundosRestantes / 86400);
    const horas = Math.floor((segundosRestantes % 86400) / 3600);
    const minutos = Math.floor((segundosRestantes % 3600) / 60);
    const segundos = segundosRestantes % 60;
    const valores = { dias, horas, minutos, segundos };

    unidades.dias.el.hidden = dias === 0;
    for (const [nome, { digitos }] of Object.entries(unidades)) {
      const texto = String(valores[nome]).padStart(2, '0');
      digitos.forEach((slot, i) => trocaDigito(slot, texto[i]));
    }
    primeiraPintura = false;

    // leitor de tela: uma atualização por minuto, não por segundo
    const minutoAbsoluto = Math.floor(segundosRestantes / 60);
    if (minutoAbsoluto !== minutoFalado) {
      minutoFalado = minutoAbsoluto;
      falado.textContent = textoFalado(dias, horas, minutos);
    }
  }

  function aplicaEstado(novo) {
    estado = novo;
    document.documentElement.dataset.estado = novo;
    if (novo !== 'antes') falado.textContent = '';
    document.dispatchEvent(new CustomEvent('evento:estado', { detail: { estado: novo } }));
  }

  function agenda() {
    clearTimeout(timer);
    if (document.hidden || estado === 'depois') return;
    const t = agora();
    const espera =
      estado === 'antes'
        ? 1000 - (t % 1000) + 4 // alinha à virada do segundo
        : Math.min(FIM_MS - t, 30_000) + 4;
    timer = setTimeout(tique, espera);
  }

  function tique() {
    const t = agora();
    const novo = estadoDoEvento(t);
    if (novo !== estado) aplicaEstado(novo);
    if (novo === 'antes') pinta(Math.ceil((INICIO_MS - t) / 1000));
    agenda();
  }

  // aba oculta: pausa. Ao voltar, recalcula na hora (sem animar o salto).
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(timer);
    } else {
      primeiraPintura = true;
      tique();
    }
  });

  raiz.hidden = false;
  tique();
}
