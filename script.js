/**
 * ================================================================
 *  SCRIPT.JS – NexaCode Institute Landing Page
 *  Vanilla JS | No dependencies
 * ================================================================
 *  Sections:
 *    1.  Sticky Header
 *    2.  Mobile Nav Toggle
 *    3.  Smooth Scroll for Anchor Links
 *    4.  Scroll-Triggered Fade-in (Intersection Observer)
 *    5.  Animated Counter (Stats)
 *    6.  Testimonial Slider
 *    7.  Contact Form Validation + Toast
 *    8.  Brochure Download Simulation
 *    9.  Active Nav Link on Scroll
 *   10.  Init
 * ================================================================
 */

'use strict';

/* ── Helpers ─────────────────────────────────────────────────── */
const qs  = (sel, scope = document) => scope.querySelector(sel);
const qsa = (sel, scope = document) => [...scope.querySelectorAll(sel)];

/* ================================================================
   1. STICKY HEADER
   ================================================================ */
function initStickyHeader() {
  const header = qs('#site-header');
  if (!header) return;

  const THRESHOLD = 60;

  const update = () => {
    header.classList.toggle('scrolled', window.scrollY > THRESHOLD);
  };

  window.addEventListener('scroll', update, { passive: true });
  update(); // run on load
}

/* ================================================================
   2. MOBILE NAV TOGGLE
   ================================================================ */
function initMobileNav() {
  const toggle = qs('#navToggle');
  const menu   = qs('#navMenu');
  if (!toggle || !menu) return;

  const open = () => {
    menu.classList.add('open');
    toggle.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    menu.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    menu.classList.contains('open') ? close() : open();
  });

  // Close on nav link click
  qsa('.nav-link', menu).forEach(link => {
    link.addEventListener('click', close);
  });

  // Close on outside click / ESC
  document.addEventListener('click', e => {
    if (menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target)) {
      close();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) close();
  });
}

/* ================================================================
   3. SMOOTH SCROLL FOR ANCHOR LINKS
   ================================================================ */
function initSmoothScroll() {
  const HEADER_OFFSET = 80;

  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const targetId = anchor.getAttribute('href').slice(1);
    if (!targetId) return;

    const target = document.getElementById(targetId);
    if (!target) return;

    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;

    window.scrollTo({ top, behavior: 'smooth' });
  });
}

/* ================================================================
   4. SCROLL-TRIGGERED FADE-IN  (Intersection Observer)
   ================================================================ */
function initScrollAnimations() {
  const elements = qsa('.fade-in, .fade-up');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // animate only once
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  // Stagger children within the same parent grid / flex container
  const grids = qsa('.courses-grid, .why-benefits, .stats-grid');
  grids.forEach(grid => {
    const children = qsa('.fade-in', grid);
    children.forEach((child, i) => {
      child.style.transitionDelay = `${i * 0.1}s`;
    });
  });

  elements.forEach(el => observer.observe(el));
}

/* ================================================================
   5. ANIMATED COUNTER  (Stats Section)
   ================================================================ */
function initCounters() {
  const counters = qsa('.stat-number[data-target]');
  if (!counters.length) return;

  const formatNum = (n, target) => {
    if (target >= 1000) return (n / 1000).toFixed(n % 1000 === 0 ? 0 : 0) + (n >= 1000 ? ',000' : '');
    return Math.round(n).toString();
  };

  const animateCounter = (el) => {
    const target    = parseInt(el.dataset.target, 10);
    const duration  = 2000; // ms
    const steps     = 60;
    const step      = duration / steps;
    let current     = 0;
    let frame       = 0;

    // Ease-out quad
    const ease = t => t * (2 - t);

    const tick = () => {
      frame++;
      const progress = ease(Math.min(frame / steps, 1));
      current = target * progress;

      // Custom formatting for 10000
      if (target === 10000) {
        el.textContent = Math.round(current).toLocaleString('en-IN');
      } else {
        el.textContent = Math.round(current);
      }

      if (frame < steps) {
        setTimeout(tick, step);
      } else {
        // Ensure final value is exact
        el.textContent = target === 10000
          ? target.toLocaleString('en-IN')
          : target;
      }
    };

    tick();
  };

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(c => observer.observe(c));
}

/* ================================================================
   6. TESTIMONIAL SLIDER
   ================================================================ */
function initSlider() {
  const track     = qs('#sliderTrack');
  const prevBtn   = qs('#sliderPrev');
  const nextBtn   = qs('#sliderNext');
  const dotsWrap  = qs('#sliderDots');

  if (!track || !prevBtn || !nextBtn) return;

  const slides    = qsa('.testimonial-card', track);
  const total     = slides.length;
  let current     = 0;
  let autoTimer   = null;
  let isAnimating = false;

  /* How many slides visible at once? */
  const getVisible = () => {
    if (window.innerWidth >= 1100) return 3;
    if (window.innerWidth >= 700)  return 2;
    return 1;
  };

  const maxIndex = () => Math.max(0, total - getVisible());

  /* Build dots */
  const buildDots = () => {
    dotsWrap.innerHTML = '';
    const count = maxIndex() + 1;
    for (let i = 0; i < count; i++) {
      const btn = document.createElement('button');
      btn.className = 'dot' + (i === 0 ? ' active' : '');
      btn.setAttribute('aria-label', `Go to slide ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(btn);
    }
  };

  const updateDots = () => {
    qsa('.dot', dotsWrap).forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  };

  const getSlideWidth = () => {
    const gap = 24;
    const visible = getVisible();
    const trackWidth = track.parentElement.offsetWidth;
    return (trackWidth - gap * (visible - 1)) / visible + gap;
  };

  const goTo = (index, animate = true) => {
    if (isAnimating) return;
    isAnimating = true;

    current = Math.max(0, Math.min(index, maxIndex()));
    const offset = current * getSlideWidth();

    track.style.transition = animate
      ? 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none';
    track.style.transform = `translateX(-${offset}px)`;

    updateDots();
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current >= maxIndex();

    setTimeout(() => { isAnimating = false; }, 580);
  };

  const next = () => goTo(current >= maxIndex() ? 0 : current + 1);
  const prev = () => goTo(current <= 0 ? maxIndex() : current - 1);

  /* Auto-play */
  const startAuto = () => {
    stopAuto();
    autoTimer = setInterval(next, 5000);
  };
  const stopAuto  = () => clearInterval(autoTimer);

  /* Events */
  nextBtn.addEventListener('click', () => { next(); startAuto(); });
  prevBtn.addEventListener('click', () => { prev(); startAuto(); });

  /* Pause on hover */
  track.addEventListener('mouseenter', stopAuto);
  track.addEventListener('mouseleave', startAuto);
  track.addEventListener('focusin',    stopAuto);
  track.addEventListener('focusout',   startAuto);

  /* Touch / Swipe */
  let touchStartX = 0;
  let touchDeltaX = 0;

  track.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    stopAuto();
    track.style.transition = 'none';
  }, { passive: true });

  track.addEventListener('touchmove', e => {
    touchDeltaX = e.touches[0].clientX - touchStartX;
    const offset = current * getSlideWidth() - touchDeltaX;
    track.style.transform = `translateX(-${offset}px)`;
  }, { passive: true });

  track.addEventListener('touchend', () => {
    const threshold = 50;
    if      (touchDeltaX < -threshold) next();
    else if (touchDeltaX >  threshold) prev();
    else goTo(current);
    touchDeltaX = 0;
    startAuto();
  });

  /* Keyboard */
  document.addEventListener('keydown', e => {
    const section = qs('#testimonials');
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (!inView) return;

    if (e.key === 'ArrowRight') { next(); startAuto(); }
    if (e.key === 'ArrowLeft')  { prev(); startAuto(); }
  });

  /* Recalculate on resize */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildDots();
      goTo(Math.min(current, maxIndex()), false);
    }, 180);
  });

  /* Init */
  buildDots();
  goTo(0, false);
  startAuto();
}

/* ================================================================
   7. CONTACT FORM VALIDATION + TOAST
   ================================================================ */
function initContactForm() {
  const form  = qs('#contactForm');
  const toast = qs('#toast');
  if (!form || !toast) return;

  const showToast = (msg, isError = false) => {
    toast.textContent = msg;
    toast.className = 'toast visible' + (isError ? ' error' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      toast.className = 'toast';
    }, 4500);
  };

  const validate = () => {
    let valid = true;

    const name  = qs('#fullName',  form);
    const email = qs('#email',     form);

    [name, email].forEach(field => {
      if (field) field.classList.remove('error');
    });

    if (!name || name.value.trim().length < 2) {
      if (name) name.classList.add('error');
      valid = false;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      if (email) email.classList.add('error');
      valid = false;
    }

    return valid;
  };

  // Real-time field validation
  ['fullName', 'email'].forEach(id => {
    const field = qs(`#${id}`, form);
    if (field) {
      field.addEventListener('input', () => field.classList.remove('error'));
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    if (!validate()) {
      showToast('⚠️ Please fill in required fields correctly.', true);
      return;
    }

    // Simulate async submission
    const btn = form.querySelector('button[type="submit"]');
    const origText = btn.textContent;
    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = origText;
      btn.disabled = false;
      form.reset();
      showToast('✅ Thank you! We\'ll contact you within 24 hours.');
    }, 1600);
  });
}

/* ================================================================
   8. BROCHURE DOWNLOAD SIMULATION
   ================================================================ */
function initBrochureBtn() {
  const btn   = qs('#brochureBtn');
  const toast = qs('#toast');
  if (!btn || !toast) return;

  btn.addEventListener('click', e => {
    e.preventDefault();

    const origHTML = btn.innerHTML;
    btn.style.pointerEvents = 'none';
    btn.style.opacity = '0.7';

    const showToast = (msg, isError = false) => {
      toast.textContent = msg;
      toast.className = 'toast visible' + (isError ? ' error' : '');
      clearTimeout(toast._t);
      toast._t = setTimeout(() => { toast.className = 'toast'; }, 4000);
    };

    setTimeout(() => {
      btn.innerHTML = origHTML;
      btn.style.pointerEvents = '';
      btn.style.opacity = '';
      showToast('📄 Brochure is ready! Downloading now…');
    }, 1200);
  });
}

/* ================================================================
   9. ACTIVE NAV LINK ON SCROLL
   ================================================================ */
function initActiveNav() {
  const sections = qsa('section[id], main > section[id]');
  const navLinks = qsa('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const OFFSET = 120;

  const update = () => {
    let currentId = '';

    sections.forEach(sec => {
      const top = sec.getBoundingClientRect().top;
      if (top <= OFFSET) currentId = sec.id;
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentId}`);
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* Style for active nav link */
const activeNavStyle = document.createElement('style');
activeNavStyle.textContent = `
  .nav-link.active {
    color: var(--accent) !important;
    background: rgba(245,166,35,0.1);
  }
`;
document.head.appendChild(activeNavStyle);

/* ================================================================
   10. INIT
   ================================================================ */
function init() {
  initStickyHeader();
  initMobileNav();
  initSmoothScroll();
  initScrollAnimations();
  initCounters();
  initSlider();
  initContactForm();
  initBrochureBtn();
  initActiveNav();

  // Mark hero elements visible immediately (above fold)
  qsa('.hero-text, .hero-image').forEach(el => {
    setTimeout(() => el.classList.add('visible'), 100);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
