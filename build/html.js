// Gera, no build, os trechos de HTML que dependem de src/data/instituicoes.json.
// Assim a lista de instituições tem uma fonte só: a seção "Quem realiza", o campo
// de interesse do formulário e a política de privacidade saem todos daqui, e a
// página continua tendo esse conteúdo mesmo sem JavaScript.

const escapa = (texto) =>
  String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const linkExterno = (url, rotulo, nome) =>
  `<a href="${escapa(url)}" target="_blank" rel="noopener">${rotulo}<span class="sr-only"> · ${escapa(nome)}</span></a>`;

/** Cartões da seção "Quem realiza": logo, nome e links de cada instituição. */
export function cartoesDasInstituicoes(instituicoes) {
  return instituicoes
    .map((i) => {
      const links = [
        i.site && linkExterno(i.site, 'Site', i.nome),
        i.instagram && linkExterno(i.instagram, 'Instagram', i.nome),
      ]
        .filter(Boolean)
        .join('');
      return `<li class="instituicao">
              <img src="/src/assets/logos/${escapa(i.logo.arquivo)}" alt="" width="${i.logo.largura}" height="${i.logo.altura}" loading="lazy" />
              <h3>${escapa(i.nome)}</h3>
              ${links ? `<p class="instituicao__links">${links}</p>` : ''}
            </li>`;
    })
    .join('\n            ');
}

/** Instituições que aparecem no campo de interesse do formulário. */
export const comInteresse = (instituicoes) => instituicoes.filter((i) => i.interesse);

/** Valores aceitos no campo `interesses` (o que vai para a planilha). */
export const valoresDeInteresse = (instituicoes) => comInteresse(instituicoes).map((i) => i.interesse.valor);

/** Opções (checkbox em pílula) do campo de interesse. */
export function opcoesDeInteresse(instituicoes) {
  return comInteresse(instituicoes)
    .map(
      (i) =>
        `<label class="opcao"><input type="checkbox" name="interesses" value="${escapa(i.interesse.valor)}" /><span>${escapa(i.interesse.rotulo)}</span></label>`,
    )
    .join('\n                  ');
}

/** Lista da política de privacidade: quem pode receber o contato, com link do site. */
export function instituicoesNaPolitica(instituicoes) {
  return comInteresse(instituicoes)
    .map((i) => {
      const nome = i.site ? `<a href="${escapa(i.site)}" target="_blank" rel="noopener">${escapa(i.nome)}</a>` : escapa(i.nome);
      return `<li>${nome}</li>`;
    })
    .join('\n          ');
}
