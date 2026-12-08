import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource-variable/montserrat/wght.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/sections/hero.css';
import './styles/sections/destaques.css';
import './styles/sections/inscricao.css';
import './styles/sections/programacao.css';
import './styles/sections/local.css';
import './styles/sections/rodape.css';

import { iniciaCountdown } from './modules/countdown.js';
import { iniciaNeve } from './modules/snow.js';
import { iniciaReveal, iniciaTopo } from './modules/reveal.js';
import { iniciaProgramacao } from './modules/programacao.js';
import { iniciaFormulario } from './modules/lead-form.js';

iniciaTopo(document.querySelector('[data-topo]'));
iniciaCountdown(document.querySelector('[data-contagem]'));
iniciaNeve(document.querySelector('[data-neve]'));
iniciaProgramacao(document.querySelector('[data-programacao]'));
iniciaFormulario(document.querySelector('[data-form-lead]'));
iniciaReveal();
