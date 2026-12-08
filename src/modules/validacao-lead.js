// Regras de validação do lead (SPEC §7.2). Módulo puro: usado pelo formulário,
// pelo simulador local e pelos testes. O apps-script/Code.gs repete as mesmas
// regras, porque o Apps Script não importa módulos. Mudou aqui, mude lá
// (o `npm test` acusa se as duas cópias divergirem).
//
// As instituições aceitas no campo `interesses` não ficam aqui: vêm de
// src/data/instituicoes.json.

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function soDigitos(valor) {
  return String(valor ?? '').replace(/\D/g, '');
}

/** Normaliza o WhatsApp para dígitos com DDI 55. Devolve '' se vazio, null se inválido. */
export function normalizaWhatsapp(valor) {
  let d = soDigitos(valor);
  if (!d) return '';
  if (d.length >= 12 && d.startsWith('55')) d = d.slice(2);
  if (d.length < 10 || d.length > 11) return null;
  return '55' + d;
}

/** Uma regra por campo. Cada uma devolve a mensagem de erro ou ''. */
export const REGRAS = {
  nome(d) {
    const nome = String(d.nome ?? '').trim();
    if (nome.length < 2) return 'Conte pra gente o seu nome.';
    if (nome.length > 80) return 'O nome pode ter até 80 caracteres.';
    return '';
  },
  email(d) {
    const email = String(d.email ?? '').trim();
    if (!email) return 'Informe seu e-mail.';
    if (email.length > 120 || !RE_EMAIL.test(email)) return 'Confira o e-mail: parece incompleto.';
    return '';
  },
  whatsapp(d) {
    const numero = normalizaWhatsapp(d.whatsapp);
    if (numero === '') return 'Informe seu WhatsApp com DDD.';
    return numero === null
      ? 'Informe o WhatsApp com DDD, como (41) 99999-9999.'
      : '';
  },
  // Na página o campo é obrigatório: sem instituição marcada, o contato não vai
  // para ninguém. O Code.gs aceita vazio (grava sem repasse), por isso esta regra
  // não está espelhada lá.
  interesses(d) {
    return d.interesses && d.interesses.length ? '' : 'Marque pelo menos uma instituição.';
  },
  consentimento(d) {
    return d.consentimento ? '' : 'Precisamos da sua autorização para entrar em contato.';
  },
};

/** Todos os erros do lead: { campo: mensagem }. Objeto vazio = válido. */
export function errosDoLead(dados) {
  const erros = {};
  for (const campo of Object.keys(REGRAS)) {
    const erro = REGRAS[campo](dados);
    if (erro) erros[campo] = erro;
  }
  return erros;
}

/** Primeiro erro no formato da resposta do servidor, ou null. */
export function validaLead(dados) {
  const erros = errosDoLead(dados);
  const campo = Object.keys(erros)[0];
  return campo ? { campo, erro: erros[campo] } : null;
}
