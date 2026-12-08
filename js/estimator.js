/* ==========================================================================
   DNA CARELINKS — SAVINGS ESTIMATOR & CASE STUDY CHARTS (Chart.js)
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const palette = {
    ink: cssVar('--ink'),
    inkMuted: `rgba(${cssVar('--ink-rgb')}, 0.18)`,
    aqua: cssVar('--aqua'),
    aquaMid: cssVar('--aqua-mid'),
    aquaDeep: cssVar('--aqua-deep')
  };

  /* ------------------------------------------------------------------------
     1. INTERACTIVE SAVINGS ESTIMATOR (Conservative Illustrative Model)
     ------------------------------------------------------------------------ */
  const claimsInput = document.getElementById('est-claims');
  const valueInput = document.getElementById('est-value');
  const denialInput = document.getElementById('est-denial');
  const estChartCanvas = document.getElementById('estimator-chart');

  const claimsOut = document.getElementById('est-claims-val');
  const valueOut = document.getElementById('est-value-val');
  const denialOut = document.getElementById('est-denial-val');
  const recoverableOut = document.getElementById('est-recoverable-val');

  let estimatorChart = null;

  const formatCurrency = (n) => '$' + Math.round(n).toLocaleString('en-US');

  const updateEstimator = () => {
    if (!claimsInput || !valueInput || !denialInput) return;

    const claims = Number(claimsInput.value);
    const avgVal = Number(valueInput.value);
    const denialRate = Number(denialInput.value);

    if (claimsOut) claimsOut.textContent = claims.toLocaleString('en-US');
    if (valueOut) valueOut.textContent = '$' + avgVal.toLocaleString('en-US');
    if (denialOut) denialOut.textContent = denialRate.toFixed(1) + '%';

    // Conservative illustrative assumption: 35% of currently denied monthly dollar volume
    // addressed via improved front-end verification and structured AR follow-up
    const monthlyBilled = claims * avgVal;
    const currentDeniedMonthly = monthlyBilled * (denialRate / 100);
    const conservativeAnnualRecovery = currentDeniedMonthly * 0.35 * 12;
    const baselineAnnualDenied = currentDeniedMonthly * 12;

    if (recoverableOut) {
      recoverableOut.textContent = formatCurrency(conservativeAnnualRecovery);
    }

    if (estimatorChart) {
      estimatorChart.data.datasets[0].data = [
        Math.round(baselineAnnualDenied),
        Math.round(conservativeAnnualRecovery)
      ];
      estimatorChart.update();
    }
  };

  if (estChartCanvas && typeof window.Chart === 'function') {
    estimatorChart = new window.Chart(estChartCanvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Est. Annual Denied Volume', 'Illustrative Recoverable Potential (35% Model)'],
        datasets: [{
          label: 'USD / Year (Illustrative)',
          data: [0, 0],
          backgroundColor: [palette.inkMuted, palette.aquaMid],
          borderColor: [palette.ink, palette.aquaDeep],
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: prefersReduced ? false : { duration: 400 },
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (v) => '$' + (v / 1000).toFixed(0) + 'k'
            }
          }
        }
      }
    });
    updateEstimator();
  }

  [claimsInput, valueInput, denialInput].forEach((el) => {
    if (el) el.addEventListener('input', updateEstimator);
  });

  /* ------------------------------------------------------------------------
     2. CASE STUDIES ILLUSTRATIVE BEFORE/AFTER CHARTS
     ------------------------------------------------------------------------ */
  const caseConfigs = [
    {
      id: 'case-chart-denials',
      labels: ['Baseline', 'With Structured Ops'],
      data: [11.4, 5.2],
      unit: '%',
      colors: [palette.inkMuted, palette.aquaMid]
    },
    {
      id: 'case-chart-collections',
      labels: ['Baseline Index', 'Illustrative Target'],
      data: [100, 118],
      unit: ' idx',
      colors: [palette.inkMuted, palette.ink]
    },
    {
      id: 'case-chart-engagement',
      labels: ['Baseline Outreach', 'Structured CCM'],
      data: [44, 79],
      unit: '%',
      colors: [palette.inkMuted, palette.aqua]
    },
    {
      id: 'case-chart-rpm',
      labels: ['Initial Adherence', '90-Day Adherence'],
      data: [52, 81],
      unit: '%',
      colors: [palette.inkMuted, palette.aquaDeep]
    }
  ];

  if (typeof window.Chart === 'function') {
    caseConfigs.forEach((cfg) => {
      const el = document.getElementById(cfg.id);
      if (!el) return;
      new window.Chart(el.getContext('2d'), {
        type: 'bar',
        data: {
          labels: cfg.labels,
          datasets: [{
            data: cfg.data,
            backgroundColor: cfg.colors,
            borderRadius: 6,
            barPercentage: 0.56
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: prefersReduced ? false : { duration: 650 },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => ctx.parsed.y + cfg.unit + ' (Illustrative)'
              }
            }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });
    });
  }
})();
