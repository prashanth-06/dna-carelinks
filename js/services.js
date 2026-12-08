/* ==========================================================================
   DNA CARELINKS — SERVICES INTERACTIVE WIDGETS
   1. RCM 8-Node Claim Journey (scroll token + clickable detail panel)
   2. RPM "A Patient's Day" Chart.js Sparklines + Live Amber Alert Queue
   3. Secondary Services Drag/Snap Carousel
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. RCM CLAIM JOURNEY (8 Linked Nodes)
     ------------------------------------------------------------------------ */
  const claimData = [
    {
      step: '01 / Registration',
      title: 'Registration & Insurance Checks',
      body: 'Verify patient demographics, guarantor details, active coverage, copayments, deductibles, and coordination of benefits before the visit.',
      output: 'Clean front-end intake record'
    },
    {
      step: '02 / Authorization',
      title: 'Authorization & Referral',
      body: 'Confirm payer prior authorization and specialist referral requirements, submit clinical packet requests, and track expiration windows.',
      output: 'Verified authorization number'
    },
    {
      step: '03 / Coding Review',
      title: 'Documentation & Coding Review',
      body: 'Review clinical notes against payer guidelines to support accurate ICD-10 and CPT selection. Qualified coding staff make final coding decisions.',
      output: 'Validated code alignment'
    },
    {
      step: '04 / Charge Capture',
      title: 'Charge Capture',
      body: 'Reconcile rendered encounters against entered charges so documented services are neither omitted nor duplicated.',
      output: 'Complete charge batch'
    },
    {
      step: '05 / Scrubbing',
      title: 'Claim Edits & Submission',
      body: 'Scrub claims against NCCI edits, modifier rules, and payer-specific formatting checks prior to electronic clearinghouse transmission.',
      output: 'Clean claim submission'
    },
    {
      step: '06 / Remittance',
      title: 'Payer Response & Payment Posting',
      body: 'Post ERAs and patient payments accurately, apply contractual adjustments, and flag underpayments or variance against fee schedules.',
      output: 'Reconciled ERA ledger'
    },
    {
      step: '07 / Recovery',
      title: 'Denial & AR Follow-up',
      body: 'Categorize rejections and denials by root cause, prioritize aging AR by filing deadline and value, and submit documented appeals when authorized.',
      output: 'Resolved AR & appeal tracking'
    },
    {
      step: '08 / Visibility',
      title: 'Reconciliation & Reporting',
      body: 'Deliver structured reporting on claim status, denial trends, AR aging buckets, days in AR, payment variance, and collection patterns.',
      output: 'Monthly executive RCM pack'
    }
  ];

  const nodes = document.querySelectorAll('.claim-node, .claim-step-btn');
  const detailStep = document.getElementById('claim-detail-step');
  const detailTitle = document.getElementById('claim-detail-title');
  const detailBody = document.getElementById('claim-detail-body');
  const detailOutput = document.getElementById('claim-detail-output');

  const selectClaimNode = (idx) => {
    const item = claimData[idx];
    if (!item) return;
    nodes.forEach((n, i) => {
      const active = i === idx;
      n.classList.toggle('is-active', active);
      n.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (detailStep) detailStep.textContent = item.step;
    if (detailTitle) detailTitle.textContent = item.title;
    if (detailBody) detailBody.textContent = item.body;
    if (detailOutput) detailOutput.textContent = item.output;
  };

  if (nodes.length) {
    nodes.forEach((btn, idx) => {
      btn.addEventListener('click', () => selectClaimNode(idx));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const next = (idx + 1) % nodes.length;
          nodes[next].focus();
          selectClaimNode(next);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev = (idx - 1 + nodes.length) % nodes.length;
          nodes[prev].focus();
          selectClaimNode(prev);
        }
      });
    });
    selectClaimNode(0);

    // Scroll-driven glowing claim token across the 8 nodes
    const chainEl = document.querySelector('.claim-chain');
    if (chainEl && window.gsap && window.ScrollTrigger && !prefersReduced) {
      window.ScrollTrigger.create({
        trigger: chainEl,
        start: 'top 78%',
        end: 'bottom 32%',
        scrub: true,
        onUpdate: (self) => {
          const activeTokenIdx = Math.min(nodes.length - 1, Math.floor(self.progress * nodes.length));
          nodes.forEach((n, i) => n.classList.toggle('has-token', i === activeTokenIdx));
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     0. SERVICES TABBED SHOWCASE + HELIX STRAND SYNC
     ------------------------------------------------------------------------ */
  const serviceTabTriggers = document.querySelectorAll('[data-service-tab]');
  const servicePanels = document.querySelectorAll('.service-tab-panel');

  const activateServiceTab = (tabKey) => {
    if (!servicePanels.length) return;
    servicePanels.forEach((panel) => {
      const match = panel.getAttribute('data-tab-panel') === tabKey;
      panel.hidden = !match;
    });
    serviceTabTriggers.forEach((btn) => {
      const isMatch = btn.getAttribute('data-service-tab') === tabKey;
      btn.classList.toggle('is-active', isMatch);
      if (btn.hasAttribute('aria-selected')) {
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      }
    });
    if (typeof window.dnaSetActiveStrand === 'function') {
      window.dnaSetActiveStrand(tabKey === 'access' ? 'all' : tabKey);
    }
    if (tabKey === 'rpm') {
      Object.values(sparkCharts).forEach((ch) => {
        if (ch && typeof ch.resize === 'function') ch.resize();
      });
    }
  };

  if (serviceTabTriggers.length) {
    serviceTabTriggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        activateServiceTab(btn.getAttribute('data-service-tab'));
      });
    });
  }

  /* ------------------------------------------------------------------------
     2b. INTERACTIVE CCM CARE PLAN SHEET (01-06)
     ------------------------------------------------------------------------ */
  const ccmSteps = [
    {
      step: '01 · Patient Profile',
      title: 'Baseline Conditions, Allergies & Barriers',
      goals: 'Consolidate active chronic conditions, medical history, and care-team contacts.',
      barriers: 'Flag transportation, coverage, or language needs early.',
      next: 'Confirm program eligibility and documented patient consent.'
    },
    {
      step: '02 · Individualized Care Plan',
      title: 'Measurable Targets & Team Ownership',
      goals: 'Document clinician-approved BP, A1c, or symptom-management targets.',
      barriers: 'Align conflicting instructions across primary and specialty clinics.',
      next: 'Share versioned care-plan copy with patient and authorized care team.'
    },
    {
      step: '03 · Monthly Outreach',
      title: 'Structured Between-Visit Check-Ins',
      goals: 'Complete scheduled monthly outreach and record symptom changes.',
      barriers: 'Missed calls or shifting family caregiver availability.',
      next: 'Log outreach outcome and route clinical questions for review.'
    },
    {
      step: '04 · Medication Adherence & Education',
      title: 'Reconciling Lists & Reinforcing Guidance',
      goals: 'Verify current pharmacy refills and patient understanding of dosing.',
      barriers: 'Out-of-pocket medication costs or reported side effects.',
      next: 'Route prescription discrepancies to the prescribing clinician.'
    },
    {
      step: '05 · Care Coordination',
      title: 'Referrals, Labs & Specialist Loops',
      goals: 'Close open referrals and confirm post-discharge follow-up visits.',
      barriers: 'Unreceived diagnostic imaging or pending specialist records.',
      next: 'Assign callback owner and due date inside coordination tracker.'
    },
    {
      step: '06 · Plan Review',
      title: 'Monthly Documentation & Clinical Sign-Off',
      goals: 'Update care goals as patient health status evolves.',
      barriers: 'Incomplete time logs across participating team roles.',
      next: 'Compile monthly packet for authorized clinical & compliance review.'
    }
  ];

  const ccmBtns = document.querySelectorAll('.ccm-selector-btn');
  const ccmStepEl = document.getElementById('ccm-sheet-step');
  const ccmTitleEl = document.getElementById('ccm-sheet-title');
  const ccmGoalsEl = document.getElementById('ccm-sheet-goals');
  const ccmBarriersEl = document.getElementById('ccm-sheet-barriers');
  const ccmNextEl = document.getElementById('ccm-sheet-next');

  if (ccmBtns.length) {
    const selectCcm = (idx) => {
      const d = ccmSteps[idx];
      if (!d) return;
      ccmBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
      if (ccmStepEl) ccmStepEl.textContent = d.step;
      if (ccmTitleEl) ccmTitleEl.textContent = d.title;
      if (ccmGoalsEl) ccmGoalsEl.textContent = d.goals;
      if (ccmBarriersEl) ccmBarriersEl.textContent = d.barriers;
      if (ccmNextEl) ccmNextEl.textContent = d.next;
    };
    ccmBtns.forEach((btn, idx) => btn.addEventListener('click', () => selectCcm(idx)));
    selectCcm(0);
  }

  /* ------------------------------------------------------------------------
     2. RPM "A PATIENT'S DAY" CHART.JS SPARKLINES + ALERT QUEUE
     ------------------------------------------------------------------------ */
  const isLightRpm = !!document.getElementById('rpm-chart-bp')?.closest('.surface-paper');
  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const cInk = cssVar('--ink');
  const cSage = cssVar('--sage');
  const cAqua = cssVar('--aqua');
  const cAquaMid = cssVar('--aqua-mid');
  const cAquaDeep = cssVar('--aqua-deep');
  const cGold = cssVar('--gold');
  const rpmConfigs = {
    all: {
      bp: { label: '124/78', unit: 'mmHg', data: [128, 126, 130, 125, 124, 127, 124], color: isLightRpm ? cAquaMid : cAqua },
      glucose: { label: '138', unit: 'mg/dL', data: [132, 141, 136, 149, 135, 142, 138], color: isLightRpm ? cInk : cSage },
      weight: { label: '174.2', unit: 'lbs', data: [175.0, 174.8, 174.6, 174.5, 174.4, 174.3, 174.2], color: cGold },
      spo2: { label: '97', unit: '%', data: [97, 98, 97, 96, 97, 98, 97], color: isLightRpm ? cAquaDeep : cAquaMid }
    },
    bp: {
      bp: { label: '146/92', unit: 'mmHg (Flag)', data: [132, 136, 138, 141, 144, 148, 146], color: cGold },
      glucose: { label: '126', unit: 'mg/dL', data: [122, 125, 128, 124, 127, 125, 126], color: isLightRpm ? cAquaMid : cAqua },
      weight: { label: '174.4', unit: 'lbs', data: [174.6, 174.5, 174.5, 174.4, 174.4, 174.4, 174.4], color: isLightRpm ? cInk : cSage },
      spo2: { label: '97', unit: '%', data: [97, 97, 96, 97, 97, 98, 97], color: isLightRpm ? cAquaDeep : cAquaMid }
    },
    diabetes: {
      bp: { label: '122/76', unit: 'mmHg', data: [124, 122, 121, 123, 120, 122, 122], color: isLightRpm ? cAquaMid : cAqua },
      glucose: { label: '198', unit: 'mg/dL (Flag)', data: [148, 156, 165, 174, 186, 192, 198], color: cGold },
      weight: { label: '181.0', unit: 'lbs', data: [181.4, 181.2, 181.3, 181.1, 181.1, 181.0, 181.0], color: isLightRpm ? cInk : cSage },
      spo2: { label: '98', unit: '%', data: [98, 97, 98, 98, 97, 98, 98], color: isLightRpm ? cAquaDeep : cAquaMid }
    },
    weight: {
      bp: { label: '126/80', unit: 'mmHg', data: [125, 126, 128, 127, 125, 126, 126], color: isLightRpm ? cAquaMid : cAqua },
      glucose: { label: '130', unit: 'mg/dL', data: [131, 129, 132, 130, 128, 131, 130], color: isLightRpm ? cInk : cSage },
      weight: { label: '+3.4', unit: 'lbs / 48h (Flag)', data: [171.0, 171.3, 171.8, 172.5, 173.4, 174.0, 174.4], color: cGold },
      spo2: { label: '95', unit: '%', data: [97, 97, 96, 96, 95, 96, 95], color: isLightRpm ? cAquaDeep : cAqua }
    }
  };

  const sparkIds = ['bp', 'glucose', 'weight', 'spo2'];
  const sparkCharts = {};

  const initRpmSparklines = () => {
    if (typeof window.Chart !== 'function') return;
    sparkIds.forEach((key) => {
      const canvas = document.getElementById(`rpm-chart-${key}`);
      if (!canvas) return;
      const cfg = rpmConfigs.all[key];
      sparkCharts[key] = new window.Chart(canvas.getContext('2d'), {
        type: 'line',
        data: {
          labels: ['6a', '9a', '12p', '3p', '6p', '8p', 'Now'],
          datasets: [{
            data: [...cfg.data],
            borderColor: cfg.color,
            borderWidth: 2,
            pointRadius: 2,
            pointBackgroundColor: cfg.color,
            tension: 0.35,
            fill: false
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: prefersReduced ? false : { duration: 450 },
          plugins: { legend: { display: false }, tooltip: { enabled: true } },
          scales: {
            x: { display: false },
            y: { display: false }
          }
        }
      });
    });
  };

  const updateRpmMode = (mode) => {
    const set = rpmConfigs[mode] || rpmConfigs.all;
    sparkIds.forEach((key) => {
      const valEl = document.getElementById(`rpm-val-${key}`);
      const unitEl = document.getElementById(`rpm-unit-${key}`);
      const tileEl = document.getElementById(`rpm-tile-${key}`);
      if (valEl) valEl.textContent = set[key].label;
      if (unitEl) unitEl.textContent = set[key].unit;
      if (tileEl) tileEl.classList.toggle('is-alert', set[key].unit.includes('Flag'));
      if (sparkCharts[key]) {
        sparkCharts[key].data.datasets[0].data = [...set[key].data];
        sparkCharts[key].data.datasets[0].borderColor = set[key].color;
        sparkCharts[key].data.datasets[0].pointBackgroundColor = set[key].color;
        sparkCharts[key].update();
      }
    });
  };

  if (document.getElementById('rpm-chart-bp')) {
    initRpmSparklines();

    const rpmTabs = document.querySelectorAll('.rpm-tab-btn');
    rpmTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        rpmTabs.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        updateRpmMode(btn.getAttribute('data-rpm-mode'));
      });
    });

    // Periodic illustrative alert routing flash (respects reduced motion)
    if (!prefersReduced) {
      const alertRow = document.getElementById('rpm-live-alert');
      const alertStatus = document.getElementById('rpm-live-status');
      const bpTile = document.getElementById('rpm-tile-bp');
      let tick = 0;
      setInterval(() => {
        tick++;
        const isAmber = tick % 2 === 1;
        if (alertRow && alertStatus && bpTile) {
          alertRow.classList.toggle('is-amber', isAmber);
          bpTile.classList.toggle('is-alert', isAmber);
          alertStatus.textContent = isAmber
            ? 'Threshold check -> Routed to Care team review'
            : 'Reviewed & documented in patient log';
        }
      }, 4200);
    }
  }

  /* ------------------------------------------------------------------------
     3. SECONDARY SERVICES DRAG-SCROLLABLE SNAP CAROUSEL
     ------------------------------------------------------------------------ */
  const carousel = document.querySelector('.secondary-carousel');
  if (carousel) {
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    carousel.addEventListener('mousedown', (e) => {
      isDown = true;
      startX = e.pageX - carousel.offsetLeft;
      scrollLeft = carousel.scrollLeft;
    });
    carousel.addEventListener('mouseleave', () => { isDown = false; });
    carousel.addEventListener('mouseup', () => { isDown = false; });
    carousel.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - carousel.offsetLeft;
      const walk = (x - startX) * 1.4;
      carousel.scrollLeft = scrollLeft - walk;
    });

    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        carousel.scrollBy({ left: -420, behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        carousel.scrollBy({ left: 420, behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. INTEGRATED SOLUTIONS INTERACTIVE NEED CHIPS & INDUSTRY HOVER
     ------------------------------------------------------------------------ */
  const needChips = document.querySelectorAll('.need-chip');
  const strandCards = document.querySelectorAll('.strand-card');
  const needSummary = document.getElementById('need-summary-text');

  const needCopy = {
    all: 'When aligned together, CCM organizes care plans and outreach, RPM tracks readings and alerts, and RCM manages eligibility, claims, and AR—with clinical and financial access separated by role-based permissions.',
    denials: 'RCM prioritizes clean front-end verification, coding alignment, claim scrubbing, and structured AR follow-up to reduce avoidable rejections and clarify payer patterns.',
    rpm: 'RPM configures approved home devices, tracks daily reading transmission, flags threshold exceptions for clinician review, and handles missing-reading outreach.',
    ccm: 'CCM builds an individualized care plan, schedules monthly patient check-ins, reviews medication adherence, and coordinates referrals between office visits.'
  };

  if (needChips.length && strandCards.length) {
    needChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const target = chip.getAttribute('data-need');
        needChips.forEach((c) => c.classList.toggle('is-active', c === chip));
        if (needSummary && needCopy[target]) {
          needSummary.textContent = needCopy[target];
        }
        strandCards.forEach((card) => {
          const cardStrand = card.getAttribute('data-strand-card');
          const highlight = target === 'all' || cardStrand === target;
          card.classList.toggle('is-highlighted', highlight);
          card.classList.toggle('is-dimmed', !highlight);
        });
      });
    });
  }

  /* Industries Served Hover/Tap Photo Switcher */
  const industryRows = document.querySelectorAll('.industry-row');
  const industryImg = document.getElementById('industry-preview-img');
  const industryCaption = document.getElementById('industry-preview-caption');

  if (industryRows.length && industryImg) {
    const activateIndustry = (row) => {
      industryRows.forEach((r) => r.classList.remove('is-active'));
      row.classList.add('is-active');
      const src = row.getAttribute('data-img');
      const alt = row.getAttribute('data-alt');
      const cap = row.getAttribute('data-cap');
      if (src && industryImg.getAttribute('src') !== src) {
        industryImg.style.opacity = '0.35';
        setTimeout(() => {
          industryImg.setAttribute('src', src);
          if (alt) industryImg.setAttribute('alt', alt);
          industryImg.style.opacity = '1';
        }, 120);
      }
      if (industryCaption && cap) industryCaption.textContent = cap;
    };

    industryRows.forEach((row) => {
      row.addEventListener('mouseenter', () => activateIndustry(row));
      row.addEventListener('focus', () => activateIndustry(row));
      row.addEventListener('click', () => activateIndustry(row));
    });
  }
})();
