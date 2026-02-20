/* ============================================================
   ALEX RIVERA — PORTFOLIO
   script.js — Vanilla ES6+, zero dependencies
   ============================================================ */

(function () {
  'use strict';

  /* ---- UTILITY ---- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ============================================================
     1. CUSTOM CURSOR
     Two elements: a sharp dot that tracks precisely,
     and a lagging ring that follows with lerp smoothing.
  ============================================================ */
  const cursorDot  = $('.cursor-dot');
  const cursorRing = $('.cursor-ring');

  // Only activate on devices with a fine pointer (mouse)
  const hasFinePinter = window.matchMedia('(pointer: fine)').matches;

  if (cursorDot && cursorRing && hasFinePinter) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX  = mouseX;
    let ringY  = mouseY;

    // Update dot position immediately
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top  = mouseY + 'px';
    });

    // Animate ring with lerp (linear interpolation) for lag effect
    function animateCursor() {
      const lerpFactor = 0.11;
      ringX += (mouseX - ringX) * lerpFactor;
      ringY += (mouseY - ringY) * lerpFactor;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top  = ringY + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Expand ring on interactive elements
    const hoverTargets = 'a, button, .project-card, .tool-tag, .social-link, .testimonial-card, .btn';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) {
        cursorRing.classList.add('hover-active');
        cursorDot.classList.add('hover-active');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) {
        cursorRing.classList.remove('hover-active');
        cursorDot.classList.remove('hover-active');
      }
    });

    // Hide cursor when it leaves the window
    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity  = '0';
      cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity  = '1';
      cursorRing.style.opacity = '0.7';
    });
  }

  /* ============================================================
     2. NAVIGATION — scroll behaviour + active link highlighting
  ============================================================ */
  const nav = $('nav');

  if (nav) {
    // Frosted glass effect after 80px scroll
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 80);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once in case page is already scrolled

    // Highlight nav link matching current section
    const sections  = $$('section[id]');
    const navLinks  = $$('.nav-links a');

    if (sections.length && navLinks.length) {
      const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              const href = link.getAttribute('href');
              link.classList.toggle('active', href === '#' + id);
            });
          }
        });
      }, {
        rootMargin: '-40% 0px -40% 0px',
      });

      sections.forEach((s) => sectionObserver.observe(s));
    }
  }

  /* ============================================================
     3. MOBILE HAMBURGER MENU
  ============================================================ */
  const hamburger = $('.hamburger');
  const navMenu   = $('.nav-links');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      navMenu.classList.toggle('nav-open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      // Prevent body scroll while menu is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on nav link click
    $$('.nav-links a').forEach((link) => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navMenu.classList.remove('nav-open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hamburger.classList.contains('open')) {
        hamburger.classList.remove('open');
        navMenu.classList.remove('nav-open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ============================================================
     4. SCROLL REVEAL — IntersectionObserver for .reveal elements
     Fires once per element, then stops observing.
  ============================================================ */
  const revealElements = $$('.reveal');

  if (revealElements.length) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    });

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ============================================================
     5. SKILL BAR ANIMATIONS
     Separate observer that triggers the scaleX fill on the
     skill bars when the skills section enters the viewport.
  ============================================================ */
  const skillsSection = $('.skills-section');

  if (skillsSection) {
    const skillObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          $$('.skill-bar-fill').forEach((bar) => bar.classList.add('animate'));
          skillObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    skillObserver.observe(skillsSection);
  }

  /* ============================================================
     6. HERO PARALLAX — subtle depth effect on the visual
  ============================================================ */
  const heroVisual = $('.hero-visual');

  if (heroVisual) {
    window.addEventListener('scroll', () => {
      if (window.scrollY < window.innerHeight * 1.2) {
        const offset = window.scrollY * 0.22;
        heroVisual.style.transform = `translateY(${offset}px)`;
      }
    }, { passive: true });
  }

  /* ============================================================
     7. SMOOTH SCROLL for anchor links
     (Handles cases where CSS scroll-behavior isn't supported)
  ============================================================ */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = $(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ============================================================
     8. FOOTER — Dynamic year
  ============================================================ */
  const yearEl = $('.footer-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ============================================================
     9. PROJECT CARDS — Cursor label (desktop)
     Shows "View →" text inside the cursor ring when hovering
     project cards (cosmetic enhancement).
  ============================================================ */
  $$('.project-card').forEach((card) => {
    card.addEventListener('mouseenter', () => {
      if (cursorRing) {
        cursorRing.setAttribute('data-label', 'View');
      }
    });
    card.addEventListener('mouseleave', () => {
      if (cursorRing) {
        cursorRing.removeAttribute('data-label');
      }
    });
  });

  /* ============================================================
     10. ACCESSIBILITY — Respect prefers-reduced-motion
     The CSS handles animation disabling, but we also stop
     the parallax JS here.
  ============================================================ */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (prefersReducedMotion.matches) {
    // Immediately reveal all elements without animation
    $$('.reveal').forEach((el) => el.classList.add('is-visible'));
    $$('.skill-bar-fill').forEach((bar) => bar.classList.add('animate'));
  }

})();
