// Dados fixos do evento. Horários sempre em ISO 8601 com offset -03:00 (Curitiba).
export const EVENTO = {
  nome: 'Natal Europeu 2026',
  inicio: '2026-12-12T11:00:00-03:00',
  fim: '2026-12-12T18:00:00-03:00',
  local: 'Espaço A Fabrika',
  // Número 60: é o que as instituições divulgam na programação desta edição.
  // (O site antigo do espaço traz 154, a entrada do estacionamento do mesmo complexo.)
  endereco: 'Rua Fernando Amaro, 60 · Alto da XV · Curitiba',
  enderecoAgenda: 'Espaço A Fabrika, Rua Fernando Amaro, 60, Alto da XV, Curitiba - PR',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=A+Fabrika%2C+Rua+Fernando+Amaro%2C+60%2C+Curitiba',
  descricaoAgenda:
    'Feirinha gastronômica e criativa, teatro, corais, música, aulas experimentais de idiomas e ateliês para crianças e adultos. Entrada gratuita.',
};

export const INICIO_MS = Date.parse(EVENTO.inicio);
export const FIM_MS = Date.parse(EVENTO.fim);

// Versão do texto de consentimento exibido no formulário. Mudou o texto, mude a versão.
// v1: só a Aliança Francesa. v2 (08/12/2026): evento + instituições marcadas pela pessoa.
// v3 (08/12/2026): WhatsApp obrigatório; sem a frase sobre dados fora do Brasil.
// v4 (09/12/2026): sem a promessa de enviar a programação.
// v5 (09/12/2026): o cadastro serve só para as instituições marcadas entrarem em contato.
export const CONSENTIMENTO_VERSAO = 'v5';

// Endpoint do Apps Script. Vazio em dev/preview local: usa o simulador do vite.config.js.
export const LEADS_ENDPOINT = import.meta.env.VITE_LEADS_ENDPOINT || '';
export const LEADS_MOCK = '/__mock/leads';

export const EH_LOCAL =
  import.meta.env.DEV || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

// O ?now= (simular outro dia e hora) vale no computador de quem desenvolve e nos
// deploys de preview da Vercel. No site de produção é ignorado.
// __PREVIA__ é definido no vite.config.js.
export const PERMITE_SIMULAR_AGORA = EH_LOCAL || __PREVIA__;
