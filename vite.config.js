import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import { normalizaWhatsapp, validaLead } from './src/modules/validacao-lead.js';
import {
  cartoesDasInstituicoes,
  instituicoesNaPolitica,
  opcoesDeInteresse,
  valoresDeInteresse,
} from './build/html.js';

const RAIZ = process.cwd();
const leDados = () => JSON.parse(readFileSync(resolve(RAIZ, 'src/data/instituicoes.json'), 'utf8'));
const leInstituicoes = () => leDados().instituicoes;

/**
 * Simulador local do Apps Script (dev e preview). Aplica as mesmas regras do
 * backend real e NÃO grava nada: os leads de teste vivem só na memória do processo.
 */
function simuladorDeLeads() {
  const emails = new Set();

  const middleware = (req, res, next) => {
    if (!req.url.startsWith('/__mock/leads')) return next();
    if (req.method !== 'POST') {
      res.statusCode = 405;
      return res.end();
    }
    let corpo = '';
    req.on('data', (parte) => (corpo += parte));
    req.on('end', () => {
      const p = Object.fromEntries(new URLSearchParams(corpo));
      const responde = (obj) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify(obj));
      };

      // Antispam: finge sucesso, não "grava"
      if (p.empresa || !(Number(p.t_preenchimento) >= 3)) {
        console.log('[leads simulados] descartado (antispam)');
        return responde({ ok: true });
      }

      const erro = validaLead({ ...p, consentimento: p.consentimento === 'on' });
      if (erro) return responde({ ok: false, ...erro });

      const aceitos = valoresDeInteresse(leInstituicoes());
      const email = p.email.trim().toLowerCase();
      const duplicado = emails.has(email);
      emails.add(email);
      console.log('[leads simulados] linha que iria para a planilha:', {
        nome: p.nome.trim(),
        email,
        whatsapp: normalizaWhatsapp(p.whatsapp),
        interesses: String(p.interesses || '')
          .split(';')
          .map((v) => v.trim())
          .filter((v) => aceitos.includes(v))
          .join('; '),
        consentimento_versao: p.consentimento_versao,
        utm_source: p.utm_source || '',
        utm_medium: p.utm_medium || '',
        utm_campaign: p.utm_campaign || '',
        referrer: p.referrer || '',
        duplicado,
      });
      setTimeout(() => responde({ ok: true }), 600);
    });
  };

  return {
    name: 'simulador-de-leads',
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, RAIZ, 'VITE_');

  // A Vercel define estas variáveis sozinha durante o build.
  const ambienteVercel = process.env.VERCEL_ENV || ''; // production | preview | development
  const dominioVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || '';

  const siteUrl = (
    env.VITE_SITE_URL ||
    (dominioVercel ? `https://${dominioVercel}` : 'http://localhost:5173')
  ).replace(/\/?$/, '/');

  // Produção sem endpoint = formulário que não grava. Melhor o build falhar:
  // a Vercel mantém no ar a versão anterior e mostra esta mensagem no log.
  if (!env.VITE_LEADS_ENDPOINT) {
    const aviso =
      'VITE_LEADS_ENDPOINT não está definida: o formulário não tem para onde enviar os cadastros. ' +
      'Na Vercel: Settings → Environment Variables. Passo a passo em apps-script/README.md.';
    // CI=1 cobre o caso de as variáveis de sistema da Vercel estarem desligadas no projeto.
    const publicando = ambienteVercel === 'production' || (process.env.CI && ambienteVercel !== 'preview');
    if (publicando) throw new Error(aviso);
    if (mode === 'production') console.warn(`\n[aviso] ${aviso}\n`);
  }

  return {
    // Caminhos relativos: o mesmo build serve na raiz de um domínio ou em uma subpasta.
    base: './',
    define: {
      // Em deploy de preview da Vercel, libera o ?now= para testar os estados do evento.
      __PREVIA__: JSON.stringify(ambienteVercel === 'preview'),
    },
    plugins: [
      simuladorDeLeads(),
      {
        name: 'conteudo-gerado-no-html',
        transformIndexHtml: {
          order: 'pre', // antes do Vite, para ele processar as imagens dos trechos gerados
          handler(html) {
            const { instituicoes, privacidade } = leDados();
            const contato = `<a href="mailto:${privacidade.contato}">${privacidade.contato}</a>`;
            const pronto = html
              .replaceAll('%SITE_URL%', siteUrl)
              .replace('<!-- %INSTITUICOES% -->', cartoesDasInstituicoes(instituicoes))
              .replace('<!-- %INTERESSES% -->', opcoesDeInteresse(instituicoes))
              .replace('<!-- %INSTITUICOES_DA_POLITICA% -->', instituicoesNaPolitica(instituicoes))
              .replaceAll('%POLITICA_VERSAO%', privacidade.versao)
              .replaceAll('%POLITICA_DATA%', privacidade.data)
              .replaceAll('%POLITICA_ADMINISTRADORA%', privacidade.administradora)
              .replaceAll('%POLITICA_CONTATO%', contato)
              .replaceAll('%POLITICA_APAGAR_ATE%', privacidade.apagarAte);

            const sobrou = pronto.match(/<!-- %[A-Z_]+% -->|%(?!VITE_)[A-Z][A-Z_]+%/);
            if (sobrou) throw new Error(`Marcador sem conteúdo no HTML: ${sobrou[0]}`);
            return pronto;
          },
        },
      },
    ],
    build: {
      target: 'es2020',
      assetsInlineLimit: 2048,
      rollupOptions: {
        input: {
          index: resolve(RAIZ, 'index.html'),
          privacidade: resolve(RAIZ, 'privacidade.html'),
        },
      },
    },
    server: { port: 5173, strictPort: false },
  };
});
