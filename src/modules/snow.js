import { movimentoReduzido } from './agora.js';

// Neve em canvas 2D, só no hero. Pausa fora da viewport e com a aba oculta.
// Com prefers-reduced-motion, não roda.
export function iniciaNeve(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let largura = 0;
  let altura = 0;
  let flocos = [];
  let quadro = 0;
  let anterior = 0;
  let naTela = true;

  const sorteia = (min, max) => min + Math.random() * (max - min);

  // inicio: a neve começa a cair do alto (parte dos flocos já espalhada na tela,
  // o resto acima dela), em vez de surgir toda de uma vez.
  function novoFloco(inicio) {
    const raio = sorteia(0.7, 3);
    return {
      x: sorteia(0, largura),
      y: inicio ? sorteia(-altura * 0.7, altura) : -raio * 2,
      raio,
      queda: sorteia(14, 26) * (0.5 + raio / 2.2), // px/s: floco maior cai mais rápido
      balanco: sorteia(6, 22),
      fase: sorteia(0, Math.PI * 2),
      ritmo: sorteia(0.4, 1.1),
      alfa: sorteia(0.35, 0.9),
    };
  }

  function redimensiona() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const [larguraAntes, alturaAntes] = [largura, altura];
    largura = canvas.clientWidth;
    altura = canvas.clientHeight;
    if (!largura || !altura) return;

    // a área mudou (fontes, barra do navegador no celular): redistribui os flocos
    // na nova área, para não ficarem amontoados onde a área antiga terminava
    if (larguraAntes && alturaAntes) {
      for (const f of flocos) {
        f.x *= largura / larguraAntes;
        f.y *= altura / alturaAntes;
      }
    }
    canvas.width = Math.round(largura * dpr);
    canvas.height = Math.round(altura * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // densidade pela área: ~35 flocos num celular, até 120 num monitor grande
    const alvo = Math.round(Math.min(120, Math.max(30, (largura * altura) / 8500)));
    while (flocos.length < alvo) flocos.push(novoFloco(true));
    flocos.length = alvo;
  }

  function desenha(t) {
    const dt = Math.min((t - anterior) / 1000, 0.05);
    anterior = t;
    ctx.clearRect(0, 0, largura, altura);
    ctx.fillStyle = '#FFF7E9';

    for (let i = 0; i < flocos.length; i++) {
      const f = flocos[i];
      f.y += f.queda * dt;
      f.fase += f.ritmo * dt;
      if (f.y - f.raio > altura) flocos[i] = novoFloco(false);
      ctx.globalAlpha = f.alfa;
      ctx.beginPath();
      ctx.arc(f.x + Math.sin(f.fase) * f.balanco, f.y, f.raio, 0, Math.PI * 2);
      ctx.fill();
    }
    quadro = requestAnimationFrame(desenha);
  }

  function atualiza() {
    const deveRodar = naTela && !document.hidden && !movimentoReduzido.matches;
    if (deveRodar && !quadro) {
      anterior = performance.now();
      quadro = requestAnimationFrame(desenha);
    } else if (!deveRodar && quadro) {
      cancelAnimationFrame(quadro);
      quadro = 0;
      if (movimentoReduzido.matches) ctx.clearRect(0, 0, largura, altura);
    }
  }

  new ResizeObserver(redimensiona).observe(canvas);
  new IntersectionObserver(([entrada]) => {
    naTela = entrada.isIntersecting;
    atualiza();
  }).observe(canvas);
  document.addEventListener('visibilitychange', atualiza);
  movimentoReduzido.addEventListener('change', atualiza);

  redimensiona();
  atualiza();
}
