/* ==========================================================================
   DNA CARELINKS — CORE UI, LENIS, CURSOR, MAGNETIC BUTTONS, SCROLL REVEALS
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const heroRevealCallbacks = [];
  const preloaderEl = document.getElementById('dna-preloader');
  let preloaderActive = Boolean(preloaderEl && !prefersReduced);

  /* 1. Footer Year */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* 2. Active Nav State */
  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.dna-nav .nav-link, .dna-offcanvas .nav-link').forEach((link) => {
    const href = (link.getAttribute('href') || '').toLowerCase();
    if (href === currentFile) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  /* 3. Lenis Smooth Scroll (Dermix-matched 1.3.x autoRaf + 1.5x inertia + safe fallback) */
  let lenis = null;
  if (!prefersReduced && typeof window.Lenis === 'function') {
    const isLenis13 = String(window.lenisVersion || '').startsWith('1.3');
    lenis = new window.Lenis({
      autoRaf: isLenis13,
      wheelMultiplier: 1.5,
      touchMultiplier: 1.5
    });
    window.dnaLenis = lenis;

    if (!isLenis13) {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
    }
  }

  /* CTA Modal Trigger Detector (intercepts Book Consultation, Request Demo & Assessment CTAs) */
  const isCtaTrigger = (link) => {
    if (!link) return false;
    if (link.hasAttribute('data-open-cta')) return true;
    const href = (link.getAttribute('href') || '').trim();
    if (!href) return false;
    const isContactTarget =
      href === '#contact-section' ||
      href === '#dna-contact-form' ||
      href === 'contact.html' ||
      href.startsWith('contact.html?');
    if (!isContactTarget) return false;
    if (link.closest('.dna-footer')) return false;
    return link.classList.contains('btn-dna') || href.includes('intent=demo') || link.id === 'quiz-res-cta';
  };

  /* Smooth anchor jumps (skip CTA modal triggers) */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      if (isCtaTrigger(anchor)) return;
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -72 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    });
  });

  /* 4. Navbar Scroll Behavior & Scroll Progress Helix */
  const nav = document.querySelector('.dna-nav');
  const helixFillA = document.getElementById('scroll-helix-fill-a');
  const helixFillB = document.getElementById('scroll-helix-fill-b');

  let pathLenA = 0;
  let pathLenB = 0;
  if (helixFillA && helixFillB && typeof helixFillA.getTotalLength === 'function') {
    pathLenA = helixFillA.getTotalLength();
    pathLenB = helixFillB.getTotalLength();
    helixFillA.style.strokeDasharray = pathLenA;
    helixFillB.style.strokeDasharray = pathLenB;
    helixFillA.style.strokeDashoffset = pathLenA;
    helixFillB.style.strokeDashoffset = pathLenB;
  }

  let cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  let scrollRafPending = false;
  let scrollFabEl = null;
  let scrollFabProgressEl = null;
  const SCROLL_FAB_CIRC = 2 * Math.PI * 21;

  const refreshDocHeight = () => {
    cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  };
  window.addEventListener('resize', refreshDocHeight, { passive: true });
  window.addEventListener('load', refreshDocHeight, { passive: true });

  const updateScrollUI = () => {
    scrollRafPending = false;
    const y = window.scrollY || window.pageYOffset || 0;
    const progress = Math.min(1, Math.max(0, y / cachedDocHeight));

    if (helixFillA && pathLenA) {
      helixFillA.style.strokeDashoffset = (pathLenA * (1 - progress)).toFixed(2);
    }
    if (helixFillB && pathLenB) {
      helixFillB.style.strokeDashoffset = (pathLenB * (1 - progress)).toFixed(2);
    }

    if (scrollFabProgressEl) {
      scrollFabProgressEl.style.strokeDashoffset = (SCROLL_FAB_CIRC * (1 - progress)).toFixed(2);
    }
    if (scrollFabEl) {
      const goUp = progress >= 0.4;
      scrollFabEl.classList.toggle('is-up', goUp);
      const label = goUp ? 'Back to top' : 'Scroll to bottom';
      scrollFabEl.setAttribute('aria-label', label);
      scrollFabEl.setAttribute('title', label);
    }

    if (nav) {
      if (y > 24) {
        nav.classList.add('is-scrolled');
      } else {
        nav.classList.remove('is-scrolled');
      }
      nav.classList.remove('is-hidden');
    }
  };

  window.addEventListener('scroll', () => {
    if (!scrollRafPending) {
      scrollRafPending = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  /* 5. Custom Cursor (Desktop Fine Pointer Only) */
  const cursorWrap = document.querySelector('.custom-cursor');
  if (cursorWrap && isFinePointer && !prefersReduced) {
    const dot = cursorWrap.querySelector('.custom-cursor__dot');
    const ring = cursorWrap.querySelector('.custom-cursor__ring');
    document.body.classList.add('has-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let cursorRaf = null;

    const renderRing = () => {
      ringX += (mouseX - ringX) * 0.22;
      ringY += (mouseY - ringY) * 0.22;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      if (Math.abs(mouseX - ringX) > 0.2 || Math.abs(mouseY - ringY) > 0.2) {
        cursorRaf = requestAnimationFrame(renderRing);
      } else {
        cursorRaf = null;
      }
    };

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorWrap.classList.add('is-visible');
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      if (!cursorRaf) cursorRaf = requestAnimationFrame(renderRing);
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      cursorWrap.classList.remove('is-visible');
    });

    const hoverSelector = 'a, button, [role="button"], input, select, textarea, .claim-node, .industry-row, .quiz-option';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverSelector)) cursorWrap.classList.add('is-hovering');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverSelector)) cursorWrap.classList.remove('is-hovering');
    });
  }

  /* 6. Magnetic Primary Buttons */
  if (isFinePointer && !prefersReduced) {
    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const relY = (e.clientY - rect.top - rect.height / 2) * 0.28;
        btn.style.transform = `translate3d(${relX.toFixed(1)}px, ${relY.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* 7. Page Transition Ink Wipe */
  const wipe = document.querySelector('.page-wipe');
  window.addEventListener('pageshow', () => {
    if (wipe) wipe.classList.remove('is-active');
  });

  if (wipe && !prefersReduced) {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link || isCtaTrigger(link)) return;
      const href = link.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('http') ||
        link.target === '_blank' ||
        e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
      ) {
        return;
      }
      e.preventDefault();
      wipe.classList.add('is-active');
      setTimeout(() => {
        window.location.href = href;
      }, 310);
    });
  }

  /* 8. GSAP ScrollTrigger Reveals, Medipro Text Slide, Curtain Image Wipe & Counters */
  if (!prefersReduced && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    // 8a. Medipro-style character slide headline animation (preserving <em> and responsive word wrap)
    const splitHeadline = (el) => {
      if (!el || el.dataset.dnaSplitDone === '1' || el.closest('.dna-modal-dialog')) return [];
      el.dataset.dnaSplitDone = '1';
      const chars = [];
      const walk = (node) => {
        Array.from(node.childNodes).forEach((child) => {
          if (child.nodeType === Node.TEXT_NODE) {
            const parts = child.textContent.split(/(\s+)/);
            const frag = document.createDocumentFragment();
            parts.forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) {
                frag.appendChild(document.createTextNode(' '));
              } else {
                const wordSpan = document.createElement('span');
                wordSpan.className = 'dna-split-word';
                for (const ch of part) {
                  const chSpan = document.createElement('span');
                  chSpan.className = 'dna-split-char';
                  chSpan.textContent = ch;
                  wordSpan.appendChild(chSpan);
                  chars.push(chSpan);
                }
                frag.appendChild(wordSpan);
              }
            });
            child.replaceWith(frag);
          } else if (child.nodeType === Node.ELEMENT_NODE) {
            walk(child);
          }
        });
      };
      walk(el);
      return chars;
    };

    document.querySelectorAll('.hero-h1, .display-headline, .section-headline').forEach((headline) => {
      const chars = splitHeadline(headline);
      if (!chars.length) return;
      window.gsap.set(headline, { perspective: 400 });
      window.gsap.set(chars, { opacity: 0, x: 26 });

      const inHeroFold = headline.getBoundingClientRect().top < window.innerHeight * 0.92;
      const staggerVal = Math.min(0.018, 0.72 / Math.max(chars.length, 1));
      const animConfig = {
        x: 0,
        opacity: 1,
        duration: 0.85,
        ease: 'power3.out',
        stagger: staggerVal,
        delay: inHeroFold ? 0.08 : 0
      };
      if (!inHeroFold) {
        animConfig.scrollTrigger = {
          trigger: headline,
          start: 'top 90%',
          once: true
        };
        window.gsap.to(chars, animConfig);
      } else if (preloaderActive) {
        animConfig.paused = true;
        const t = window.gsap.to(chars, animConfig);
        heroRevealCallbacks.push(() => t.play());
      } else {
        window.gsap.to(chars, animConfig);
      }
    });

    // 8b. Subtle vertical slide for hero subtitle & mission editorial paragraphs
    document.querySelectorAll('.hero-sub, .mission-statement').forEach((sub) => {
      if (sub.classList.contains('reveal-up')) return;
      const inHeroFold = sub.getBoundingClientRect().top < window.innerHeight * 0.92;
      const cfg = {
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: 'power3.out',
        delay: inHeroFold ? 0.24 : 0
      };
      if (!inHeroFold) {
        cfg.scrollTrigger = {
          trigger: sub,
          start: 'top 90%',
          once: true
        };
        window.gsap.fromTo(sub, { y: 22, opacity: 0 }, cfg);
      } else if (preloaderActive) {
        cfg.paused = true;
        const t = window.gsap.fromTo(sub, { y: 22, opacity: 0 }, cfg);
        heroRevealCallbacks.push(() => t.play());
      } else {
        window.gsap.fromTo(sub, { y: 22, opacity: 0 }, cfg);
      }
    });

    // 8c. Medipro-style curtain-mask image reveal on editorial/card photos
    document.querySelectorAll('.photo-arch, .photo-editorial, .photo-pill, .access-grid-card__media, .image-reveal').forEach((wrap) => {
      wrap.classList.add('image-anime');
      const img = wrap.querySelector('img');
      if (!img) return;
      const inView = wrap.getBoundingClientRect().top < window.innerHeight * 0.92;
      const cfg = {
        clipPath: 'inset(0 0% 0 0)',
        scale: 1,
        x: 0,
        duration: 1.05,
        ease: 'power3.out',
        clearProps: 'clipPath,transform'
      };
      if (!inView) {
        cfg.scrollTrigger = {
          trigger: wrap,
          start: 'top 88%',
          once: true
        };
        window.gsap.fromTo(img, { clipPath: 'inset(0 100% 0 0)', scale: 1.07, x: 18 }, cfg);
      } else if (preloaderActive) {
        cfg.paused = true;
        const t = window.gsap.fromTo(img, { clipPath: 'inset(0 100% 0 0)', scale: 1.07, x: 18 }, cfg);
        heroRevealCallbacks.push(() => t.play());
      } else {
        window.gsap.fromTo(img, { clipPath: 'inset(0 100% 0 0)', scale: 1.07, x: 18 }, cfg);
      }
    });

    window.gsap.utils.toArray('.reveal-up').forEach((el) => {
      window.gsap.fromTo(
        el,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        }
      );
    });

    window.gsap.utils.toArray('[data-counter]').forEach((el) => {
      const targetVal = parseFloat(el.getAttribute('data-counter') || '0');
      const suffix = el.getAttribute('data-suffix') || '';
      const prefix = el.getAttribute('data-prefix') || '';
      const obj = { val: 0 };
      window.gsap.to(obj, {
        val: targetVal,
        duration: 1.4,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        },
        onUpdate: () => {
          el.textContent = prefix + Math.round(obj.val).toLocaleString() + suffix;
        }
      });
    });
  }

  /* 9. Leadership Cards Tap Toggle on Touch */
  document.querySelectorAll('.team-card').forEach((card) => {
    card.addEventListener('click', () => {
      card.classList.toggle('is-expanded');
    });
  });

  /* 10. Mega-menu keyboard accessibility */
  const megaParent = document.querySelector('.dna-mega-parent');
  if (megaParent) {
    const trigger = megaParent.querySelector('.nav-link');
    const menu = megaParent.querySelector('.dna-mega-menu');
    if (trigger && menu) {
      trigger.addEventListener('mouseenter', () => trigger.setAttribute('aria-expanded', 'true'));
      megaParent.addEventListener('mouseleave', () => trigger.setAttribute('aria-expanded', 'false'));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          menu.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* 11. Global CTA Consultation / Assessment Modal Popup */
  const initCtaModal = () => {
    const SERVICE_MAP = {
      RCM: 'Revenue Cycle Management (RCM)',
      RPM: 'Remote Patient Monitoring (RPM)',
      CCM: 'Chronic Care Management (CCM)',
      Integrated: 'Integrated Solutions (RCM + RPM + CCM)',
      Telehealth: 'Telehealth Support',
      VA: 'Healthcare Virtual Assistance',
      CallCenter: 'Medical Call Center Services'
    };

    const backdrop = document.createElement('div');
    backdrop.id = 'dna-cta-modal';
    backdrop.className = 'dna-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'dna-modal-title');
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.setAttribute('data-lenis-prevent', '');

    backdrop.innerHTML = `
      <div class="dna-modal-dialog" role="document">
        <div class="dna-modal-header">
          <div>
            <span id="dna-modal-eyebrow" class="mono-label d-block mb-1" style="color: var(--aqua-deep);">DNA Carelinks &middot; Operations Consultation</span>
            <h2 id="dna-modal-title" class="section-headline mb-1" style="font-size: clamp(1.55rem, 2.5vw, 2.05rem);">Schedule Your <em>Consultation</em></h2>
            <p id="dna-modal-subtitle" class="small text-muted-editorial mb-0">Share your practice scope and preferred time window. No patient PHI needed.</p>
          </div>
          <button type="button" class="dna-modal-close" id="dna-modal-close" aria-label="Close consultation popup">&times;</button>
        </div>
        <div class="dna-modal-body">
          <form id="dna-modal-form" novalidate>
            <div class="visually-hidden" aria-hidden="true">
              <label for="dna-modal-hp">Leave this field empty</label>
              <input type="text" id="dna-modal-hp" name="website_url" tabindex="-1" autocomplete="off">
            </div>
            <input type="hidden" id="dna-modal-intent" name="intent" value="Book Consultation">
            <input type="hidden" id="dna-modal-slot" name="preferred_slot" value="">

            <div class="mb-3 p-3 rounded" style="background-color: var(--paper-2); border: 1px solid var(--hairline-paper);">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <span class="mono-label" style="color: var(--ink-2);">Preferred Window</span>
                <span id="dna-modal-slot-preview" class="small fw-semibold mono-num" style="color: var(--aqua-deep);"></span>
              </div>
              <div id="dna-modal-dates" class="dna-modal-slots mb-2"></div>
              <div id="dna-modal-times" class="dna-modal-slots"></div>
            </div>

            <div class="row g-3">
              <div class="col-md-6">
                <label for="dna-modal-name" class="form-label small fw-semibold">Full Name *</label>
                <input id="dna-modal-name" name="name" type="text" class="dna-input" required placeholder="Dr. Maya Lin">
              </div>
              <div class="col-md-6">
                <label for="dna-modal-email" class="form-label small fw-semibold">Work Email *</label>
                <input id="dna-modal-email" name="email" type="email" class="dna-input" required placeholder="maya.lin@clinic.org">
              </div>
              <div class="col-md-6">
                <label for="dna-modal-org" class="form-label small fw-semibold">Organisation Name *</label>
                <input id="dna-modal-org" name="organisation" type="text" class="dna-input" required placeholder="Oakridge Medical Group">
              </div>
              <div class="col-md-6">
                <label for="dna-modal-role" class="form-label small fw-semibold">Your Role</label>
                <select id="dna-modal-role" name="role" class="dna-select">
                  <option>Hospital Administrator</option>
                  <option>Practice Manager</option>
                  <option>Physician / Medical Director</option>
                  <option>Revenue Cycle Director</option>
                  <option>Telemedicine / Home Health Lead</option>
                </select>
              </div>
              <div class="col-12">
                <label for="dna-modal-service" class="form-label small fw-semibold">Primary Service Interest</label>
                <select id="dna-modal-service" name="service" class="dna-select">
                  <option>Integrated Solutions (RCM + RPM + CCM)</option>
                  <option>Revenue Cycle Management (RCM)</option>
                  <option>Remote Patient Monitoring (RPM)</option>
                  <option>Chronic Care Management (CCM)</option>
                  <option>Telehealth Support</option>
                  <option>Healthcare Virtual Assistance</option>
                  <option>Medical Call Center Services</option>
                </select>
              </div>
              <div class="col-12">
                <label for="dna-modal-notes" class="form-label small fw-semibold">Operational Notes</label>
                <textarea id="dna-modal-notes" name="message" rows="2" class="dna-textarea" placeholder="Share your EHR, current bottlenecks, or target launch window."></textarea>
              </div>
              <div class="col-12 d-flex flex-wrap align-items-center justify-content-between gap-3 pt-1">
                <span class="small text-muted-editorial">Do not include patient PHI in initial inquiries.</span>
                <div class="d-flex flex-wrap gap-2">
                  <button type="button" id="dna-modal-cancel" class="btn-dna btn-dna--ghost-paper btn-dna--sm">Cancel</button>
                  <button type="submit" id="dna-modal-submit" class="btn-dna btn-dna--coral btn-dna--sm">Confirm Consultation</button>
                </div>
              </div>
            </div>

            <div id="dna-modal-status" class="mt-3 p-3 rounded small dna-modal-status" hidden role="status" aria-live="polite"></div>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const dialog = backdrop.querySelector('.dna-modal-dialog');
    const closeBtn = backdrop.querySelector('#dna-modal-close');
    const cancelBtn = backdrop.querySelector('#dna-modal-cancel');
    const form = backdrop.querySelector('#dna-modal-form');
    const statusBox = backdrop.querySelector('#dna-modal-status');
    const titleEl = backdrop.querySelector('#dna-modal-title');
    const eyebrowEl = backdrop.querySelector('#dna-modal-eyebrow');
    const submitBtn = backdrop.querySelector('#dna-modal-submit');
    const intentInput = backdrop.querySelector('#dna-modal-intent');
    const slotHidden = backdrop.querySelector('#dna-modal-slot');
    const slotPreview = backdrop.querySelector('#dna-modal-slot-preview');
    const dateWrap = backdrop.querySelector('#dna-modal-dates');
    const timeWrap = backdrop.querySelector('#dna-modal-times');
    const serviceSel = backdrop.querySelector('#dna-modal-service');
    const orgInput = backdrop.querySelector('#dna-modal-org');
    const notesBox = backdrop.querySelector('#dna-modal-notes');
    const nameInput = backdrop.querySelector('#dna-modal-name');

    let chosenDate = '';
    let chosenTime = '';
    let lastTriggerEl = null;

    const updateModalSlot = () => {
      const combined = chosenDate && chosenTime ? `${chosenDate} at ${chosenTime}` : '';
      slotHidden.value = combined;
      slotPreview.textContent = combined || 'Flexible';
    };

    const populateSlots = () => {
      const dates = [];
      const cursor = new Date();
      while (dates.length < 4) {
        cursor.setDate(cursor.getDate() + 1);
        const day = cursor.getDay();
        if (day !== 0 && day !== 6) {
          dates.push(cursor.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));
        }
      }
      dateWrap.innerHTML = '';
      dates.forEach((label, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'slot-btn' + (idx === 0 ? ' is-selected' : '');
        b.textContent = label;
        if (idx === 0) chosenDate = label;
        b.addEventListener('click', () => {
          dateWrap.querySelectorAll('.slot-btn').forEach((x) => x.classList.remove('is-selected'));
          b.classList.add('is-selected');
          chosenDate = label;
          updateModalSlot();
        });
        dateWrap.appendChild(b);
      });

      const times = ['09:30 AM', '11:00 AM', '01:30 PM', '03:30 PM'];
      timeWrap.innerHTML = '';
      times.forEach((t, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'slot-btn' + (idx === 1 ? ' is-selected' : '');
        b.textContent = `${t} EST`;
        if (idx === 1) chosenTime = `${t} EST`;
        b.addEventListener('click', () => {
          timeWrap.querySelectorAll('.slot-btn').forEach((x) => x.classList.remove('is-selected'));
          b.classList.add('is-selected');
          chosenTime = `${t} EST`;
          updateModalSlot();
        });
        timeWrap.appendChild(b);
      });
      updateModalSlot();
    };
    populateSlots();

    const closeModal = () => {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lenis) lenis.start();
      if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
        lastTriggerEl.focus();
      }
    };

    const openModal = (triggerEl) => {
      lastTriggerEl = triggerEl || null;
      statusBox.hidden = true;
      statusBox.classList.remove('is-error');

      // Dismiss mobile offcanvas menu if open
      const offcanvasEl = document.getElementById('dnaMobileNav');
      if (offcanvasEl && offcanvasEl.classList.contains('show') && window.bootstrap?.Offcanvas) {
        const inst = window.bootstrap.Offcanvas.getInstance(offcanvasEl);
        if (inst) inst.hide();
      }

      // Context-aware intent & service pre-fill from clicked CTA link
      const href = triggerEl?.getAttribute('href') || '';
      const qIdx = href.indexOf('?');
      const urlParams = new URLSearchParams(qIdx >= 0 ? href.slice(qIdx + 1) : window.location.search);
      const rawText = (triggerEl?.textContent || '').replace(/\s+/g, ' ').trim();
      const isDemo = urlParams.get('intent') === 'demo' || /demo/i.test(rawText);
      const isAssessment = /assessment/i.test(rawText);

      if (isDemo) {
        eyebrowEl.textContent = 'DNA Carelinks · Workflow Walkthrough';
        titleEl.innerHTML = 'Request a Platform <em>Walkthrough</em>';
        submitBtn.textContent = 'Request Demo';
        intentInput.value = 'Request Demo';
      } else if (isAssessment) {
        eyebrowEl.textContent = 'DNA Carelinks · Operations Scoping';
        titleEl.innerHTML = 'Request an <em>Assessment</em>';
        submitBtn.textContent = 'Request Assessment';
        intentInput.value = 'Request Assessment';
      } else {
        eyebrowEl.textContent = 'DNA Carelinks · Operations Consultation';
        titleEl.innerHTML = 'Schedule Your <em>Consultation</em>';
        submitBtn.textContent = 'Confirm Consultation';
        intentInput.value = 'Book Consultation';
      }

      const svcParam = urlParams.get('service');
      if (svcParam && serviceSel) {
        const targetVal = SERVICE_MAP[svcParam] || svcParam;
        Array.from(serviceSel.options).forEach((opt) => {
          opt.selected = opt.value === targetVal || opt.text === targetVal;
        });
      }
      const orgParam = urlParams.get('org');
      if (orgParam && !orgInput.value) orgInput.placeholder = orgParam;
      const volParam = urlParams.get('volume');
      const ehrParam = urlParams.get('ehr');
      if ((volParam || ehrParam) && !notesBox.value) {
        const parts = [];
        if (orgParam) parts.push(`Org: ${orgParam}`);
        if (volParam) parts.push(`Volume: ${volParam}`);
        if (ehrParam) parts.push(`EHR: ${ehrParam}`);
        notesBox.value = `Assessment context — ${parts.join(' | ')}.`;
      }

      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (lenis) lenis.stop();
      setTimeout(() => nameInput.focus(), 60);
    };

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('a[href], button[data-open-cta]');
      if (!trigger || !isCtaTrigger(trigger)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      openModal(trigger);
    }, true);

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
        closeModal();
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const hp = form.querySelector('#dna-modal-hp');
      if (hp && hp.value.trim() !== '') return;

      const name = (nameInput.value || '').trim();
      const email = (form.querySelector('#dna-modal-email')?.value || '').trim();
      const org = (orgInput.value || '').trim();

      if (!name || !email || !org || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        statusBox.hidden = false;
        statusBox.classList.add('is-error');
        statusBox.textContent = 'Please provide your name, a valid work email address, and organisation name.';
        return;
      }

      statusBox.hidden = false;
      statusBox.classList.remove('is-error');
      const slot = slotHidden.value ? ` (${slotHidden.value})` : '';
      statusBox.textContent = '';
      const strongEl = document.createElement('strong');
      strongEl.textContent = `${intentInput.value} logged:`;
      statusBox.append(
        strongEl,
        ` Thank you, ${name}. Your `,
        Object.assign(document.createElement('em'), { textContent: serviceSel.value }),
        ` inquiry for `,
        Object.assign(document.createElement('em'), { textContent: org }),
        `${slot} is ready.`
      );
      form.reset();
      populateSlots();
    });

    dialog.scrollTop = 0;
  };
  initCtaModal();

  /* 12. Bottom-Right Top-to-Bottom / Back-to-Top Scroller Button */
  const initScrollFab = () => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dna-scroll-fab';
    btn.setAttribute('aria-label', 'Scroll to bottom');
    btn.setAttribute('title', 'Scroll to bottom');
    btn.innerHTML = `
      <svg class="dna-scroll-fab__ring" viewBox="0 0 46 46" aria-hidden="true">
        <circle class="dna-scroll-fab__progress" cx="23" cy="23" r="21"
          stroke-dasharray="${SCROLL_FAB_CIRC.toFixed(2)}"
          stroke-dashoffset="${SCROLL_FAB_CIRC.toFixed(2)}" />
      </svg>
      <svg class="dna-scroll-fab__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <polyline points="19 12 12 19 5 12"></polyline>
      </svg>
    `;
    document.body.appendChild(btn);

    scrollFabEl = btn;
    scrollFabProgressEl = btn.querySelector('.dna-scroll-fab__progress');
    updateScrollUI();

    btn.addEventListener('click', () => {
      const y = window.scrollY || window.pageYOffset || 0;
      const progress = Math.min(1, Math.max(0, y / cachedDocHeight));
      const targetY = progress >= 0.4
        ? 0
        : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

      if (lenis) {
        lenis.scrollTo(targetY, { duration: 1.35 });
      } else {
        window.scrollTo({ top: targetY, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    });
  };
  initScrollFab();

  /* 13. Luxury Studio Preloader Orchestration */
  const initPreloader = () => {
    const preloader = preloaderEl;
    if (!preloader) return;

    if (prefersReduced) {
      preloader.remove();
      return;
    }

    if (lenis) lenis.stop();
    const fillEl = document.getElementById('dna-preloader-fill');
    const pctEl = document.getElementById('dna-preloader-pct');

    const startTime = performance.now();
    const MIN_POISE_MS = 760;
    const MAX_FAILSAFE_MS = 2100;
    let isLoaded = document.readyState === 'complete';
    let dismissed = false;

    const setProgress = (val) => {
      const clamped = Math.min(100, Math.max(0, Math.round(val)));
      if (fillEl) fillEl.style.width = `${clamped}%`;
      if (pctEl) pctEl.textContent = `${String(clamped).padStart(2, '0')}%`;
    };

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      setProgress(100);
      setTimeout(() => {
        preloader.classList.add('is-leaving');
      }, 120);
      setTimeout(() => {
        preloader.classList.add('is-done');
        preloaderActive = false;
        if (lenis) lenis.start();
        heroRevealCallbacks.forEach((fn) => fn());
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      }, 310);
      setTimeout(() => {
        preloader.remove();
      }, 1200);
    };

    if (!isLoaded) {
      window.addEventListener('load', () => { isLoaded = true; }, { once: true });
    }

    const tick = (now) => {
      if (dismissed) return;
      const elapsed = now - startTime;
      const easeRatio = Math.min(1, elapsed / MIN_POISE_MS);
      const eased = 1 - Math.pow(1 - easeRatio, 3);
      const cap = isLoaded ? 100 : 92;
      setProgress(eased * cap);

      if ((isLoaded && elapsed >= MIN_POISE_MS) || elapsed >= MAX_FAILSAFE_MS) {
        dismiss();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  initPreloader();
})();
