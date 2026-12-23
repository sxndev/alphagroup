/* main.js: inicialização geral (ícones, rolagem suave, cabeçalho e navegação ativa) */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.getElementById('header');

  window.SST = window.SST || {};
  window.SST.reduceMotion = reduceMotion;

  // Ícones Lucide
  if (window.lucide) {
    lucide.createIcons();
  }

  // Rolagem suave com Lenis (desativada para quem prefere movimento reduzido)
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.SST.lenis = lenis;

    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  // Âncoras internas com compensação do cabeçalho fixo
  const scrollToTarget = (target) => {
    const offset = -(header.offsetHeight + 8);
    if (lenis) {
      lenis.scrollTo(target, { offset, duration: 1.2 });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const id = link.getAttribute('href').slice(1);
    const target = id && document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    scrollToTarget(target);
    history.replaceState(null, '', '#' + id);
  });

  // Cabeçalho com transição ao rolar
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Destaca no menu a seção visível
  const navLinks = document.querySelectorAll('.main-nav a[href^="#"]:not(.nav-cta)');
  const sections = [...navLinks]
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach((section) => observer.observe(section));

  // Ano atual no rodapé
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
