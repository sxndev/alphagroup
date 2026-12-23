/* interactions.js: menu mobile, accordion, carrossel e formulário */
(function () {
  'use strict';

  const header = document.getElementById('header');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');

  /* ---------- Menu mobile ---------- */
  function setMenu(open) {
    header.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.documentElement.classList.toggle('menu-lock', open);

    const lenis = window.SST && window.SST.lenis;
    if (lenis) {
      if (open) lenis.stop();
      else lenis.start();
    }
  }

  menuToggle.addEventListener('click', () => {
    setMenu(!header.classList.contains('menu-open'));
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('menu-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  window.matchMedia('(min-width: 961px)').addEventListener('change', (event) => {
    if (event.matches) setMenu(false);
  });

  /* ---------- Accordion das Normas Regulamentadoras ---------- */
  document.querySelectorAll('.nr-item').forEach((item, index) => {
    const trigger = item.querySelector('.nr-trigger');
    const panel = item.querySelector('.nr-panel');
    const panelId = 'nr-panel-' + index;

    panel.id = panelId;
    panel.inert = true;
    trigger.setAttribute('aria-controls', panelId);

    trigger.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', String(open));
      panel.inert = !open;
    });
  });

  /* ---------- Carrossel de depoimentos (Swiper) ---------- */
  if (window.Swiper && document.querySelector('.testimonial-swiper')) {
    new Swiper('.testimonial-swiper', {
      loop: true,
      speed: 700,
      grabCursor: true,
      a11y: {
        prevSlideMessage: 'Depoimento anterior',
        nextSlideMessage: 'Próximo depoimento'
      },
      pagination: {
        el: '.testimonial-swiper .swiper-pagination',
        clickable: true
      },
      navigation: {
        nextEl: '.testimonial-swiper .swiper-next',
        prevEl: '.testimonial-swiper .swiper-prev'
      }
    });
  }

  /* ---------- Formulário de contato ---------- */
  const form = document.getElementById('contact-form');
  if (!form) return;

  const statusEl = form.querySelector('.form-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const submitLabel = submitBtn.textContent;

  const validators = {
    nome: (value) => {
      const v = value.trim();
      if (!v) return 'Informe seu nome.';
      if (v.length < 2) return 'Use pelo menos 2 caracteres.';
      return '';
    },
    email: (value) => {
      const v = value.trim();
      if (!v) return 'Informe seu e-mail.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        return 'Informe um e-mail válido, como nome@empresa.com.br.';
      }
      return '';
    },
    telefone: (value) => {
      const digits = value.replace(/\D/g, '');
      if (digits.length < 10) return 'Informe o telefone com DDD.';
      if (digits.length > 11) return 'O número tem dígitos demais.';
      return '';
    },
    empresa: (value) => (value.trim() ? '' : 'Informe o nome da empresa.'),
    mensagem: (value) => {
      if (value.trim().length < 20) return 'Descreva sua necessidade com pelo menos 20 caracteres.';
      return '';
    }
  };

  // Máscara simples de telefone: (00) 00000-0000
  const phone = form.elements.telefone;
  phone.addEventListener('input', () => {
    const digits = phone.value.replace(/\D/g, '').slice(0, 11);
    let masked = digits;
    if (digits.length > 2) masked = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}`;
    if (digits.length > 7) masked += `-${digits.slice(7)}`;
    phone.value = masked;
  });

  function showFieldError(field, message) {
    const wrapper = field.closest('.field');
    wrapper.querySelector('.field-error').textContent = message;
    wrapper.classList.toggle('has-error', Boolean(message));
    field.setAttribute('aria-invalid', String(Boolean(message)));
  }

  function validateField(name) {
    const field = form.elements[name];
    const message = validators[name](field.value);
    showFieldError(field, message);
    return !message;
  }

  Object.keys(validators).forEach((name) => {
    const field = form.elements[name];
    field.addEventListener('blur', () => validateField(name));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(name);
    });
  });

  function showStatus(type, message) {
    statusEl.textContent = message;
    statusEl.className = `form-status is-visible is-${type}`;
  }

  // Ponto de integração: substitua pelo envio real (endpoint, e-mail ou CRM)
  async function enviarFormulario(data) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    return data;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const fieldsValid = Object.keys(validators).map(validateField).every(Boolean);
    const consentOk = form.elements.consentimento.checked;

    if (!fieldsValid || !consentOk) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      showStatus('error', consentOk
        ? 'Revise os campos destacados e tente novamente.'
        : 'Confirme a autorização de contato para enviar a mensagem.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    try {
      await enviarFormulario(new FormData(form));
      form.reset();
      showStatus('success', 'Mensagem recebida. Retornaremos em até um dia útil.');
    } catch (error) {
      showStatus('error', 'Não foi possível enviar agora. Tente novamente ou fale pelo WhatsApp.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = submitLabel;
    }
  });
})();
