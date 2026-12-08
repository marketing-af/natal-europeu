import { PERMITE_SIMULAR_AGORA } from '../config.js';

// Relógio da página. No computador de quem desenvolve e nos deploys de preview,
// ?now=2026-12-12T14:30:00-03:00 simula outro "agora" (o relógio continua andando
// a partir dele). Em produção o parâmetro é ignorado.
let desvio = 0;

if (PERMITE_SIMULAR_AGORA) {
  const parametro = new URLSearchParams(location.search).get('now');
  const simulado = parametro ? Date.parse(parametro) : NaN;
  if (!Number.isNaN(simulado)) desvio = simulado - Date.now();
}

export const agora = () => Date.now() + desvio;

export const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
