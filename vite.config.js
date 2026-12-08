import { defineConfig, loadEnv } from 'vite';
import { validaLead, normalizaWhatsapp } from './src/modules/validacao-lead.js';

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

      const email = p.email.trim().toLowerCase();
      const duplicado = emails.has(email);
      emails.add(email);
      console.log('[leads simulados] linha que iria para a planilha:', {
        nome: p.nome.trim(),
        email,
        whatsapp: normalizaWhatsapp(p.whatsapp),
        interesses: p.interesses || '',
        ja_aluno_af: p.ja_aluno_af || '',
        consentimento_versao: p.consentimento_versao,
        utm_source: p.utm_source || '',
        utm_medium: p.utm_medium || '',
        utm_campaign: p.utm_campaign || '',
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
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = (env.VITE_SITE_URL || 'https://marketing-af.github.io/natal-europeu/').replace(/\/?$/, '/');
  const ga4 = env.VITE_GA4_ID || '';
  const politicaUrl = env.VITE_POLITICA_URL || '';

  // `npm run deploy` define PUBLICAR=1: não deixa publicar sem o que é obrigatório.
  const faltando = ['VITE_LEADS_ENDPOINT', 'VITE_POLITICA_URL'].filter((nome) => !env[nome]);
  if (faltando.length && process.env.PUBLICAR) {
    throw new Error(`Não dá para publicar sem ${faltando.join(' e ')}. Defina em .env.production.local (modelo em .env.example).`);
  }
  if (faltando.length && mode === 'production') {
    console.warn(`\n[aviso] Build sem ${faltando.join(' e ')}: serve para conferir, não para publicar.\n`);
  }

  return {
    // Caminhos relativos: o mesmo build serve em /natal-europeu/ (GitHub Pages) ou em domínio próprio.
    base: './',
    plugins: [
      simuladorDeLeads(),
      {
        name: 'variaveis-no-html',
        transformIndexHtml(html) {
          const tagGa4 = ga4
            ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4}"></script>
    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4}');</script>`
            : '';
          return html
            .replaceAll('%SITE_URL%', siteUrl)
            .replaceAll('%POLITICA_URL%', politicaUrl || '#politica-de-privacidade-pendente')
            .replace('<!-- %GA4% -->', tagGa4);
        },
      },
    ],
    build: { target: 'es2020', assetsInlineLimit: 2048 },
    server: { port: 5173, strictPort: false },
  };
});
