/* animations.js: animações GSAP e ScrollTrigger */
(function () {
  'use strict';

  const SST = window.SST || {};
  if (!window.gsap || SST.reduceMotion) {
    // Sem GSAP ou com movimento reduzido: mostra os números finais diretamente
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // 1. Sequência de entrada da hero (a única animação orquestrada da página)
  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro
    .from('.hero-title .line > span', { yPercent: 105, duration: 1.1, stagger: 0.12 })
    .from('.hero-lead', { y: 24, opacity: 0, duration: 0.9 }, '-=0.7')
    .from('.hero-actions .btn', { y: 16, opacity: 0, duration: 0.7, stagger: 0.1 }, '-=0.6')
    .from('.hero-media', {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 1.3,
      ease: 'power4.inOut'
    }, '-=1.1')
    .from('.hero-media img', { scale: 1.12, duration: 1.8, ease: 'power2.out' }, '<');

  // 2. Parallax suave da imagem da hero ao rolar
  gsap.to('.hero-media img', {
    yPercent: 10,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top', 
      end: 'bottom top',
      scrub: true
    }
  });

  // 3. Revelação discreta de blocos ao entrar na tela
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 30,
      opacity: 0,
      duration: 0.9,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  // 4. Revelação em sequência para grupos (serviços, diferenciais, estatísticas)
  gsap.utils.toArray('[data-reveal-group]').forEach((group) => {
    gsap.from(group.children, {
      y: 28,
      opacity: 0,
      duration: 0.8,
      stagger: 0.08,
      ease: 'power2.out',
      scrollTrigger: { trigger: group, start: 'top 85%', once: true }
    });
  });

  // 5. Contadores progressivos
  document.querySelectorAll('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const counter = { value: 0 };
    el.textContent = '0';

    gsap.to(counter, {
      value: end,
      duration: 2.2,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      onUpdate: () => {
        el.textContent = Math.round(counter.value).toLocaleString('pt-BR');
      }
    });
  });

  // Recalcula posições após carregar fontes e imagens
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
