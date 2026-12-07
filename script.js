document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year-now');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     1. CURSOR PERSONALIZADO SUTIL
     ------------------------------------------------------------------------ */
  const cursor = document.getElementById('custom-cursor');
  const cursorDot = document.getElementById('custom-cursor-dot');
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let curX = mouseX;
  let curY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (cursorDot) {
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    }
  });

  function renderCursor() {
    curX += (mouseX - curX) * 0.16;
    curY += (mouseY - curY) * 0.16;
    if (cursor) {
      cursor.style.left = `${curX}px`;
      cursor.style.top = `${curY}px`;
    }
    requestAnimationFrame(renderCursor);
  }
  renderCursor();

  document.querySelectorAll('a, button, input, select, textarea, [data-interactive]').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor && cursor.classList.add('is-hovering'));
    el.addEventListener('mouseleave', () => cursor && cursor.classList.remove('is-hovering'));
  });

  /* ------------------------------------------------------------------------
     2. MENÚ MÓVIL
     ------------------------------------------------------------------------ */
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('icon-open');
  const iconClose = document.getElementById('icon-close');

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const hidden = mobileMenu.classList.toggle('hidden');
      iconOpen.classList.toggle('hidden', !hidden);
      iconClose.classList.toggle('hidden', hidden);
    });

    document.querySelectorAll('.mobile-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        iconOpen.classList.remove('hidden');
        iconClose.classList.add('hidden');
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. TYPEWRITER FLUIDO EN HERO ("¿Que nos mueve? __________")
     ------------------------------------------------------------------------ */
  const phrases = [
    'La música',
    'El detalle',
    'La noche',
    'Los eventos',
    'Celebrar'
  ];
  const twEl = document.getElementById('typewriter-text');
  let pIdx = 0;
  let cIdx = 0;
  let deleting = false;

  function runTypewriter() {
    if (!twEl) return;
    const current = phrases[pIdx];

    if (!deleting) {
      cIdx++;
      twEl.textContent = current.slice(0, cIdx);

      if (cIdx === current.length) {
        deleting = true;
        setTimeout(runTypewriter, 1600);
        return;
      }
      setTimeout(runTypewriter, 65);
    } else {
      cIdx--;
      twEl.textContent = current.slice(0, cIdx);

      if (cIdx === 0) {
        deleting = false;
        pIdx = (pIdx + 1) % phrases.length;
        setTimeout(runTypewriter, 250);
        return;
      }
      setTimeout(runTypewriter, 35);
    }
  }
  runTypewriter();

  /* ------------------------------------------------------------------------
     4. HERO CANVAS: RETÍCULA DE BLOQUES CON ONDA ORGÁNICA Y AURA PLATA
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('hero-grid-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let blocks = [];
    let pointer = { x: -9999, y: -9999, active: false };

    function drawRoundedRect(context, x, y, w, h, r) {
      context.beginPath();
      context.moveTo(x + r, y);
      context.lineTo(x + w - r, y);
      context.quadraticCurveTo(x + w, y, x + w, y + r);
      context.lineTo(x + w, y + h - r);
      context.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      context.lineTo(x + r, y + h);
      context.quadraticCurveTo(x, y + h, x, y + h - r);
      context.lineTo(x, y + r);
      context.quadraticCurveTo(x, y, x + r, y);
      context.closePath();
    }

    function initHeroGrid() {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.parentElement.clientWidth;
      height = canvas.parentElement.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const spacing = width < 640 ? 42 : 52;
      const size = width < 640 ? 28 : 34;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      blocks = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const weight = (r / rows) * 0.65 + (c / cols) * 0.25;
          const visible = Math.random() < (0.18 + weight * 0.45);
          blocks.push({
            x: c * spacing + (spacing - size) / 2,
            y: r * spacing + (spacing - size) / 2,
            size,
            r,
            c,
            visible,
            glow: 0
          });
        }
      }
    }

    initHeroGrid();
    window.addEventListener('resize', initHeroGrid);

    const setPointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
      pointer.active = true;
    };

    canvas.addEventListener('mousemove', (e) => setPointer(e.clientX, e.clientY));
    canvas.addEventListener('mouseleave', () => { pointer.active = false; });
    canvas.addEventListener('touchmove', (e) => {
      if (e.touches[0]) setPointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    canvas.addEventListener('touchend', () => { pointer.active = false; });

    let t = 0;
    function animateHeroGrid() {
      t += 0.018;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];
        const cx = b.x + b.size / 2;
        const cy = b.y + b.size / 2;

        const wave = Math.sin(b.c * 0.32 + b.r * 0.28 + t) * 0.5 + 0.5;

        let dist = 9999;
        if (pointer.active) {
          dist = Math.hypot(pointer.x - cx, pointer.y - cy);
        }

        const radius = 175;
        if (dist < radius) {
          const strength = 1 - dist / radius;
          b.glow = Math.max(b.glow, strength);
        } else {
          b.glow *= 0.93;
        }

        if (!b.visible && b.glow < 0.05) continue;

        const scale = 1 + wave * 0.06 + b.glow * 0.14;
        const drawSize = b.size * scale;
        const drawX = cx - drawSize / 2;
        const drawY = cy - drawSize / 2;

        drawRoundedRect(ctx, drawX, drawY, drawSize, drawSize, 7);

        if (b.glow > 0.05) {
          ctx.fillStyle = `rgba(255, 255, 255, ${0.04 + b.glow * 0.22})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 + b.glow * 0.55})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          const alpha = 0.025 + wave * 0.04;
          ctx.fillStyle = `rgba(154, 154, 162, ${alpha})`;
          ctx.fill();
        }
      }

      requestAnimationFrame(animateHeroGrid);
    }
    animateHeroGrid();
  }

  /* ------------------------------------------------------------------------
     5. SPOTLIGHT HOVER EFFECT EN TARJETAS GLASSMORPHISM
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
  });

  /* ------------------------------------------------------------------------
     6. EFECTO 3D TILT SUAVE EN TARJETAS DE EXPERIENCIAS & FILTROS
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -4;
      const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 4;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });

  const expFilterBtns = document.querySelectorAll('.exp-filter-btn');
  const expCards = document.querySelectorAll('.exp-card');

  expFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      expFilterBtns.forEach((b) => {
        b.classList.remove('active', 'bg-pearl', 'text-obsidian');
        b.classList.add('glass-card', 'text-silverCement');
      });
      btn.classList.add('active', 'bg-pearl', 'text-obsidian');
      btn.classList.remove('glass-card', 'text-silverCement');

      const filter = btn.getAttribute('data-filter');
      expCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        card.style.display = (filter === 'all' || cat === filter) ? 'flex' : 'none';
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. INTERSECTION OBSERVER (SCROLL REVEAL + CONTADORES ANIMADOS)
     ------------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal-up').forEach((el) => revealObserver.observe(el));

  let countersDone = false;
  const statsTrigger = document.getElementById('stats-trigger');
  const counterObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !countersDone) {
      countersDone = true;
      document.querySelectorAll('.counter-num').forEach((el) => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const duration = 1600;
        const start = performance.now();

        function step(now) {
          const p = Math.min((now - start) / duration, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.floor(ease * target);
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = target;
        }
        requestAnimationFrame(step);
      });
    }
  }, { threshold: 0.35 });

  if (statsTrigger) counterObserver.observe(statsTrigger);

  /* ------------------------------------------------------------------------
     8. ACORDEÓN DE "EL MÉTODO"
     ------------------------------------------------------------------------ */
  const methodItems = document.querySelectorAll('.method-item');
  methodItems.forEach((item) => {
    item.querySelector('.method-trigger').addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');
      methodItems.forEach((i) => i.classList.remove('is-open'));
      if (!isOpen) item.classList.add('is-open');
    });
  });

  /* ------------------------------------------------------------------------
     9. VALIDACIÓN EN TIEMPO REAL DEL FORMULARIO & MODAL VIP
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const fName = document.getElementById('f-name');
  const fEmail = document.getElementById('f-email');
  const fMessage = document.getElementById('f-message');
  const successBanner = document.getElementById('form-success-banner');

  const validateField = (input, condition) => {
    const err = input.parentElement.querySelector('.field-error');
    if (!condition) {
      err.classList.remove('hidden');
      input.classList.add('border-white/60');
      return false;
    } else {
      err.classList.add('hidden');
      input.classList.remove('border-white/60');
      return true;
    }
  };

  if (contactForm) {
    fName.addEventListener('input', () => validateField(fName, fName.value.trim().length > 1));
    fEmail.addEventListener('input', () => validateField(fEmail, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fEmail.value.trim())));
    fMessage.addEventListener('input', () => validateField(fMessage, fMessage.value.trim().length > 4));

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const v1 = validateField(fName, fName.value.trim().length > 1);
      const v2 = validateField(fEmail, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fEmail.value.trim()));
      const v3 = validateField(fMessage, fMessage.value.trim().length > 4);

      if (v1 && v2 && v3) {
        const btnText = document.getElementById('submit-btn-text');
        btnText.textContent = 'Enviando...';
        setTimeout(() => {
          btnText.textContent = 'Enviar Consulta';
          successBanner.classList.remove('hidden');
          contactForm.reset();
          setTimeout(() => successBanner.classList.add('hidden'), 5500);
        }, 550);
      }
    });
  }

  const modalForm = document.getElementById('modal-form');
  const modalConfirm = document.getElementById('modal-confirm-msg');

  if (modalForm) {
    modalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      modalConfirm.classList.remove('hidden');
      setTimeout(() => {
        modalConfirm.classList.add('hidden');
        modalForm.reset();
        closeTicketModal();
      }, 2100);
    });
  }

  const ticketModal = document.getElementById('ticket-modal');
  if (ticketModal) {
    ticketModal.addEventListener('click', (e) => {
      if (e.target.id === 'ticket-modal') closeTicketModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeTicketModal();
  });
});

/* Funciones globales invocadas desde atributos onclick en el HTML */
function openTicketModal(title, subtitle) {
  const modal = document.getElementById('ticket-modal');
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-subtitle').textContent = subtitle;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeTicketModal() {
  const modal = document.getElementById('ticket-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function copyEmail() {
  const text = document.getElementById('email-address').textContent;
  navigator.clipboard?.writeText(text).catch(() => {
    const tmp = document.createElement('input');
    tmp.value = text;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    document.body.removeChild(tmp);
  });

  const toast = document.getElementById('toast');
  toast.classList.remove('translate-y-20', 'opacity-0');
  setTimeout(() => toast.classList.add('translate-y-20', 'opacity-0'), 2500);
}