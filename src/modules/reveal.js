// Entrada suave dos blocos ao rolar. O CSS só esconde [data-reveal] depois que
// este módulo põe .reveal-pronto no <html>: se o JS não carregar, tudo aparece.
export function iniciaReveal() {
  const alvos = document.querySelectorAll('[data-reveal]');
  if (!alvos.length) return;

  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('reveal-pronto');

  // escalona irmãos: cada um entra 80 ms depois do anterior
  const ordem = new Map();
  alvos.forEach((el) => {
    const n = ordem.get(el.parentElement) ?? 0;
    el.style.setProperty('--atraso', `${Math.min(n, 6) * 80}ms`);
    ordem.set(el.parentElement, n + 1);
  });

  const observador = new IntersectionObserver(
    (entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        // aba em segundo plano: o navegador congela transições, então mostra direto
        if (document.hidden) entrada.target.classList.add('sem-transicao');
        entrada.target.classList.add('visivel');
        observador.unobserve(entrada.target);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  alvos.forEach((el) => observador.observe(el));
}

// Barra do topo: ganha fundo quando a página rola.
export function iniciaTopo(topo) {
  if (!topo) return;
  const atualiza = () => topo.classList.toggle('rolou', window.scrollY > 24);
  window.addEventListener('scroll', atualiza, { passive: true });
  atualiza();
}
