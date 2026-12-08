// Dados fixos do evento. Horários sempre em ISO 8601 com offset -03:00 (Curitiba).
export const EVENTO = {
  nome: 'Natal Europeu 2026',
  inicio: '2026-12-12T11:00:00-03:00',
  fim: '2026-12-12T18:00:00-03:00',
  local: 'Espaço A Fabrika',
  // Fonte: afabrika.com.br/contato (conferido em 08/12/2026). Confirmar com a organização.
  endereco: 'Rua Fernando Amaro, 154 · Alto da XV · Curitiba',
  enderecoAgenda: 'Espaço A Fabrika, Rua Fernando Amaro, 154, Alto da XV, Curitiba - PR',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=A+Fabrika%2C+Rua+Fernando+Amaro%2C+154%2C+Curitiba',
  descricaoAgenda:
    'Feirinha gastronômica e criativa, teatro, corais, música, aulas experimentais de idiomas e ateliês para crianças e adultos. Entrada gratuita.',
};

export const INICIO_MS = Date.parse(EVENTO.inicio);
export const FIM_MS = Date.parse(EVENTO.fim);

// Versão do texto de consentimento exibido no formulário. Mudou o texto, mude a versão.
export const CONSENTIMENTO_VERSAO = 'v1';

// Endpoint do Apps Script. Vazio em dev/preview local: usa o simulador do vite.config.js.
export const LEADS_ENDPOINT = import.meta.env.VITE_LEADS_ENDPOINT || '';
export const LEADS_MOCK = '/__mock/leads';

export const EH_LOCAL =
  import.meta.env.DEV || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
