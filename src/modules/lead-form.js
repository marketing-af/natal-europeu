import { CONSENTIMENTO_VERSAO, EH_LOCAL, LEADS_ENDPOINT, LEADS_MOCK } from '../config.js';
import { movimentoReduzido } from './agora.js';
import { REGRAS, errosDoLead, normalizaWhatsapp, soDigitos } from './validacao-lead.js';

const UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const CHAVE_UTMS = 'ne_utms';
const CHAVE_REFERRER = 'ne_referrer';
const TEMPO_LIMITE = 15_000;
const ESPERA_NOVA_TENTATIVA = 2_000;
const ERRO_DE_ENVIO = 'Não conseguimos enviar agora. Tente de novo em instantes.';

const aberturaDaPagina = performance.now();

// --- origem do visitante (UTMs e referrer), guardada pela sessão ---------------

// Do referrer guardamos só o domínio (ex.: "instagram.com"), nunca o endereço
// completo: é o suficiente para saber de onde a visita veio.
function dominioDeOrigem() {
  try {
    return document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : '';
  } catch {
    return '';
  }
}

let origemEmMemoria = { referrer: dominioDeOrigem() };

function capturaOrigem() {
  const query = new URLSearchParams(location.search);
  if (UTMS.some((k) => query.has(k))) {
    for (const k of UTMS) origemEmMemoria[k] = (query.get(k) || '').slice(0, 200);
  }
  try {
    if (UTMS.some((k) => query.has(k))) {
      sessionStorage.setItem(CHAVE_UTMS, JSON.stringify(origemEmMemoria));
    }
    if (sessionStorage.getItem(CHAVE_REFERRER) === null) {
      sessionStorage.setItem(CHAVE_REFERRER, origemEmMemoria.referrer);
    }
  } catch {
    // navegação privada pode bloquear o sessionStorage: segue só com a memória
  }
}

function leOrigem() {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CHAVE_UTMS) || '{}');
    const referrer = sessionStorage.getItem(CHAVE_REFERRER);
    return { ...origemEmMemoria, ...guardado, referrer: referrer ?? origemEmMemoria.referrer };
  } catch {
    return origemEmMemoria;
  }
}

// --- máscara do WhatsApp ---------------------------------------------------------

function mascaraWhatsapp(valor) {
  let d = soDigitos(valor);
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

// --- envio -------------------------------------------------------------------------

async function posta(endpoint, corpo) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), TEMPO_LIMITE);
  try {
    // URLSearchParams no body = application/x-www-form-urlencoded (sem preflight CORS)
    const resposta = await fetch(endpoint, { method: 'POST', body: corpo, signal: controle.signal });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    return await resposta.json();
  } finally {
    clearTimeout(limite);
  }
}

async function enviaComNovaTentativa(endpoint, corpo) {
  try {
    return await posta(endpoint, corpo);
  } catch {
    await new Promise((ok) => setTimeout(ok, ESPERA_NOVA_TENTATIVA));
    return posta(endpoint, corpo);
  }
}

// --- formulário --------------------------------------------------------------------

export function iniciaFormulario(form) {
  if (!form) return;
  capturaOrigem();

  const endpoint = LEADS_ENDPOINT || (EH_LOCAL ? LEADS_MOCK : '');
  const botao = form.querySelector('[type="submit"]');
  const rotuloBotao = botao.querySelector('[data-rotulo]');
  const aviso = form.querySelector('[data-aviso]');
  const sucesso = form.parentElement.querySelector('[data-sucesso]');
  let enviando = false;

  const campo = (nome) => form.elements[nome];
  const leitura = () => ({
    nome: campo('nome').value,
    email: campo('email').value,
    whatsapp: campo('whatsapp').value,
    interesses: [...form.querySelectorAll('[name="interesses"]:checked')].map((c) => c.value),
    consentimento: campo('consentimento').checked,
  });

  function mostraErro(nome, mensagem) {
    const entrada = nome === 'interesses' ? form.querySelector('[name="interesses"]') : campo(nome);
    const saida = form.querySelector(`#erro-${nome}`);
    if (!entrada || !saida) return;
    saida.textContent = mensagem;
    if (mensagem) entrada.setAttribute('aria-invalid', 'true');
    else entrada.removeAttribute('aria-invalid');
  }

  // valida ao sair do campo; depois de um erro, revalida enquanto a pessoa corrige
  for (const nome of Object.keys(REGRAS)) {
    if (nome === 'interesses') {
      form.addEventListener('change', (e) => {
        if (e.target.name === 'interesses') mostraErro(nome, REGRAS[nome](leitura()));
      });
      continue;
    }
    const entrada = campo(nome);
    const evento = entrada.type === 'checkbox' ? 'change' : 'blur';
    entrada.addEventListener(evento, () => mostraErro(nome, REGRAS[nome](leitura())));
    entrada.addEventListener('input', () => {
      if (entrada.hasAttribute('aria-invalid')) mostraErro(nome, REGRAS[nome](leitura()));
    });
  }

  campo('whatsapp').addEventListener('input', (e) => {
    e.target.value = mascaraWhatsapp(e.target.value);
  });

  function marcaEnviando(sim) {
    enviando = sim;
    botao.disabled = sim;
    botao.classList.toggle('botao--enviando', sim);
    rotuloBotao.textContent = sim ? 'Enviando…' : botao.dataset.rotuloPadrao;
  }

  function montaCorpo(dados) {
    const fd = new FormData(form);
    const origem = leOrigem();
    const corpo = new URLSearchParams({
      nome: dados.nome.trim(),
      email: dados.email.trim().toLowerCase(),
      whatsapp: normalizaWhatsapp(dados.whatsapp) || '',
      interesses: fd.getAll('interesses').join('; '),
      consentimento: 'on',
      consentimento_versao: CONSENTIMENTO_VERSAO,
      empresa: fd.get('xq7_campo') || '', // honeypot (o servidor espera o parâmetro `empresa`)
      t_preenchimento: String(Math.round((performance.now() - aberturaDaPagina) / 1000)),
      referrer: (origem.referrer || '').slice(0, 100),
    });
    for (const k of UTMS) corpo.set(k, origem[k] || '');
    return corpo;
  }

  function celebra() {
    if (movimentoReduzido.matches) return;
    const palco = sucesso.querySelector('[data-estrelas]');
    for (let i = 0; i < 14; i++) {
      const estrela = document.createElement('span');
      const angulo = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
      const distancia = 70 + Math.random() * 70;
      estrela.style.setProperty('--dx', `${Math.cos(angulo) * distancia}px`);
      estrela.style.setProperty('--dy', `${Math.sin(angulo) * distancia}px`);
      estrela.style.setProperty('--tamanho', `${8 + Math.random() * 10}px`);
      estrela.addEventListener('animationend', () => estrela.remove(), { once: true });
      palco.append(estrela);
    }
  }

  function mostraSucesso(nome) {
    const primeiroNome = nome.trim().split(/\s+/)[0];
    sucesso.querySelector('[data-primeiro-nome]').textContent = primeiroNome;
    form.hidden = true;
    sucesso.hidden = false;
    sucesso.querySelector('h3').focus();
    celebra();
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (enviando) return;
    aviso.hidden = true;

    const dados = leitura();
    const erros = errosDoLead(dados);
    for (const nome of Object.keys(REGRAS)) mostraErro(nome, erros[nome] || '');
    const primeiro = Object.keys(erros)[0];
    if (primeiro) {
      (primeiro === 'interesses' ? form.querySelector('[name="interesses"]') : campo(primeiro)).focus();
      return;
    }

    if (!endpoint) {
      console.error('VITE_LEADS_ENDPOINT não configurado: o formulário não tem para onde enviar.');
      aviso.textContent = ERRO_DE_ENVIO;
      aviso.hidden = false;
      return;
    }

    marcaEnviando(true);
    try {
      const resposta = await enviaComNovaTentativa(endpoint, montaCorpo(dados));
      if (resposta.ok) {
        mostraSucesso(dados.nome);
      } else if (resposta.campo && campo(resposta.campo)) {
        mostraErro(resposta.campo, resposta.erro || 'Confira este campo.');
        campo(resposta.campo).focus();
      } else {
        throw new Error(resposta.erro || 'resposta inesperada');
      }
    } catch {
      aviso.textContent = ERRO_DE_ENVIO;
      aviso.hidden = false;
    } finally {
      marcaEnviando(false);
    }
  });
}
