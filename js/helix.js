/* ==========================================================================
   DNA CARELINKS — THE LINKED HELIX (Canvas 2D + 3-Strand Scroll Story)
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const cInkRgb = cssVar('--ink-rgb');
  const cSageRgb = cssVar('--sage-rgb');
  const cAquaRgb = cssVar('--aqua-rgb');
  const cAquaMidRgb = cssVar('--aqua-mid-rgb');
  const cGoldRgb = cssVar('--gold-rgb');
  const cAqua = cssVar('--aqua');
  const cAquaMid = cssVar('--aqua-mid');

  /* ------------------------------------------------------------------------
     1. HERO DOUBLE HELIX (Canvas 2D, ~36 nodes, 1.8s draw-in, mouse parallax)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('hero-helix-canvas');
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    const tags = document.querySelectorAll('.helix-tag');

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodeCount = window.innerWidth < 768 ? 22 : 36;

    let phase = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let tiltX = 0;
    let tiltY = 0;
    const startTime = performance.now();
    const DRAW_DURATION = 1800; // ~1.8s strand-by-strand draw-in

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || 440;
      height = rect.height || 520;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodeCount = window.innerWidth < 768 ? 22 : 36;
    };
    resize();
    window.addEventListener('resize', resize);

    const wrap = canvas.closest('.hero-helix-wrap') || canvas;
    wrap.addEventListener('mousemove', (e) => {
      const rect = wrap.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetTiltX = nx;
      targetTiltY = ny;
    }, { passive: true });
    wrap.addEventListener('mouseleave', () => {
      targetTiltX = 0;
      targetTiltY = 0;
    });

    let isVisible = true;
    let rafId = null;

    const renderHelix = (now) => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      const elapsed = now - startTime;
      const drawProgress = Math.min(1, elapsed / DRAW_DURATION);
      const easedDraw = 1 - Math.pow(1 - drawProgress, 3);

      tiltX += (targetTiltX - tiltX) * 0.06;
      tiltY += (targetTiltY - tiltY) * 0.06;
      phase += 0.014;

      // Update floating tag parallax
      tags.forEach((tag, idx) => {
        const factor = (idx + 1) * 7;
        tag.style.transform = `translate3d(${(tiltX * factor).toFixed(1)}px, ${(tiltY * factor).toFixed(1)}px, 0)`;
      });

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5 + tiltX * 14;
      const topY = height * 0.08 + tiltY * 10;
      const spanY = height * 0.84;
      const amp = Math.min(width * 0.25, 118);

      const strandAPoints = [];
      const strandBPoints = [];
      const maxVisible = Math.max(2, Math.floor(nodeCount * easedDraw));

      for (let i = 0; i < nodeCount; i++) {
        const t = i / (nodeCount - 1);
        const y = topY + t * spanY;
        const angle = t * Math.PI * 3.4 + phase + tiltX * 0.45;
        const sinA = Math.sin(angle);
        const cosA = Math.cos(angle);

        const ax = cx + sinA * amp;
        const bx = cx - sinA * amp;
        const az = cosA;       // -1 .. 1 depth
        const bz = -cosA;

        strandAPoints.push({ x: ax, y, z: az });
        strandBPoints.push({ x: bx, y, z: bz });
      }

      const isLightHero = !!canvas.closest('.surface-paper');

      // Draw thin rungs first
      for (let i = 0; i < maxVisible; i++) {
        const a = strandAPoints[i];
        const b = strandBPoints[i];
        const depthAlpha = (isLightHero ? 0.12 : 0.14) + 0.14 * (1 - Math.abs(a.z));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = isLightHero
          ? `rgba(${cInkRgb}, ${depthAlpha.toFixed(2)})`
          : `rgba(${cSageRgb}, ${depthAlpha.toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Strand B (Logo Navy on light hero / Soft Sage on dark hero)
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < maxVisible; i++) {
        const p = strandBPoints[i];
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = isLightHero ? `rgba(${cInkRgb}, 0.45)` : `rgba(${cSageRgb}, 0.6)`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Strand A (Logo Teal with soft halo stroke)
      ctx.beginPath();
      for (let i = 0; i < maxVisible; i++) {
        const p = strandAPoints[i];
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = isLightHero ? `rgba(${cAquaMidRgb}, 0.22)` : `rgba(${cAquaRgb}, 0.18)`;
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.strokeStyle = isLightHero ? cAquaMid : cAqua;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Draw nodes sorted roughly by depth
      for (let i = 0; i < maxVisible; i++) {
        const a = strandAPoints[i];
        const b = strandBPoints[i];

        const radA = 2.6 + (a.z + 1) * 1.45;
        const alphaA = 0.55 + (a.z + 1) * 0.22;
        ctx.beginPath();
        ctx.arc(a.x, a.y, radA, 0, Math.PI * 2);
        ctx.fillStyle = isLightHero
          ? `rgba(${cAquaMidRgb}, ${alphaA.toFixed(2)})`
          : `rgba(${cAquaRgb}, ${alphaA.toFixed(2)})`;
        ctx.fill();

        const radB = 2.4 + (b.z + 1) * 1.3;
        const alphaB = 0.45 + (b.z + 1) * 0.24;
        ctx.beginPath();
        ctx.arc(b.x, b.y, radB, 0, Math.PI * 2);
        ctx.fillStyle = isLightHero
          ? (i % 3 === 0 ? `rgba(${cAquaMidRgb}, ${alphaB.toFixed(2)})` : `rgba(${cInkRgb}, ${alphaB.toFixed(2)})`)
          : (i % 3 === 0 ? `rgba(${cGoldRgb}, ${alphaB.toFixed(2)})` : `rgba(${cSageRgb}, ${alphaB.toFixed(2)})`);
        ctx.fill();
      }

      rafId = requestAnimationFrame(renderHelix);
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(renderHelix);
        }
      }, { threshold: 0.05 });
      io.observe(wrap);
    }

    rafId = requestAnimationFrame(renderHelix);
  }

  /* ------------------------------------------------------------------------
     2. SERVICES 3-STRAND SCROLL STORY (GSAP ScrollTrigger)
     ------------------------------------------------------------------------ */
  const strandRcm = document.getElementById('rail-strand-rcm');
  const strandRpm = document.getElementById('rail-strand-rpm');
  const strandCcm = document.getElementById('rail-strand-ccm');
  const indicators = document.querySelectorAll('.strand-indicator');

  const setActiveStrand = (key) => {
    const map = {
      rcm: strandRcm,
      rpm: strandRpm,
      ccm: strandCcm
    };
    Object.keys(map).forEach((k) => {
      const path = map[k];
      if (!path) return;
      if (k === key) {
        path.setAttribute('stroke-opacity', '1');
        path.setAttribute('stroke-width', '3.5');
      } else if (key === 'all') {
        path.setAttribute('stroke-opacity', '0.85');
        path.setAttribute('stroke-width', '2.5');
      } else {
        path.setAttribute('stroke-opacity', '0.28');
        path.setAttribute('stroke-width', '1.8');
      }
    });

    indicators.forEach((ind) => {
      const target = ind.getAttribute('data-strand');
      ind.classList.toggle('is-active', target === key || (key === 'all' && target === 'all'));
    });
  };
  window.dnaSetActiveStrand = setActiveStrand;

  // Support clicking left strand indicators in tabbed showcase mode
  if (document.querySelector('[data-service-tab]')) {
    setActiveStrand('rcm');
  } else if (window.gsap && window.ScrollTrigger && !prefersReduced) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    [
      { id: '#stage-rcm', key: 'rcm' },
      { id: '#stage-rpm', key: 'rpm' },
      { id: '#stage-ccm', key: 'ccm' },
      { id: '#stage-access', key: 'all' }
    ].forEach((cfg) => {
      const el = document.querySelector(cfg.id);
      if (!el) return;
      window.ScrollTrigger.create({
        trigger: el,
        start: 'top 52%',
        end: 'bottom 48%',
        onEnter: () => setActiveStrand(cfg.key),
        onEnterBack: () => setActiveStrand(cfg.key)
      });
    });

    // CCM vertical care plan timeline draw on scroll
    const ccmFill = document.querySelector('.ccm-timeline__fill');
    const ccmWrap = document.querySelector('.ccm-timeline');
    if (ccmFill && ccmWrap) {
      window.gsap.to(ccmFill, {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: ccmWrap,
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: true
        }
      });
    }
  } else {
    const ccmFill = document.querySelector('.ccm-timeline__fill');
    if (ccmFill) ccmFill.style.height = '100%';
  }

  /* ------------------------------------------------------------------------
     3. 404 PAGE BROKEN-LINK HELIX CANVAS
     ------------------------------------------------------------------------ */
  const brokenCanvas = document.getElementById('broken-helix-canvas');
  if (brokenCanvas && !prefersReduced) {
    const bctx = brokenCanvas.getContext('2d');
    let t = 0;
    const drawBroken = () => {
      t += 0.02;
      const w = brokenCanvas.width;
      const h = brokenCanvas.height;
      bctx.clearRect(0, 0, w, h);
      const cy = h / 2;

      for (let side = 0; side < 2; side++) {
        const startX = side === 0 ? 20 : w * 0.57;
        const endX = side === 0 ? w * 0.43 : w - 20;
        const gapShift = Math.sin(t) * (side === 0 ? -4 : 4);

        bctx.beginPath();
        for (let x = startX; x <= endX; x += 4) {
          const p = (x - startX) / (endX - startX);
          const y = cy + Math.sin(p * Math.PI * 2 + t) * 26;
          if (x === startX) bctx.moveTo(x + gapShift, y);
          else bctx.lineTo(x + gapShift, y);
        }
        bctx.strokeStyle = side === 0 ? cAqua : cAquaMid;
        bctx.lineWidth = 2.5;
        bctx.stroke();

        bctx.beginPath();
        for (let x = startX; x <= endX; x += 4) {
          const p = (x - startX) / (endX - startX);
          const y = cy - Math.sin(p * Math.PI * 2 + t) * 26;
          if (x === startX) bctx.moveTo(x + gapShift, y);
          else bctx.lineTo(x + gapShift, y);
        }
        bctx.strokeStyle = `rgba(${cSageRgb}, 0.5)`;
        bctx.lineWidth = 1.8;
        bctx.stroke();
      }

      // Unlinked center rings
      bctx.beginPath();
      bctx.arc(w * 0.47 - Math.abs(Math.sin(t)) * 5, cy, 11, 0, Math.PI * 2);
      bctx.strokeStyle = cAqua;
      bctx.lineWidth = 2.2;
      bctx.stroke();

      bctx.beginPath();
      bctx.arc(w * 0.53 + Math.abs(Math.sin(t)) * 5, cy, 11, 0, Math.PI * 2);
      bctx.strokeStyle = cAquaMid;
      bctx.lineWidth = 2.2;
      bctx.stroke();

      requestAnimationFrame(drawBroken);
    };
    drawBroken();
  }
})();
