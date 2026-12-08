/* ==========================================================================
   DNA CARELINKS — 4-STEP "FIND YOUR FIT" INTERACTIVE QUIZ
   ========================================================================== */

(function () {
  'use strict';

  const container = document.getElementById('fit-quiz-container');
  if (!container) return;

  const steps = [
    {
      key: 'org',
      question: 'What type of healthcare organisation do you operate?',
      options: [
        { label: 'Hospital or Health System', value: 'Hospital / Health System' },
        { label: 'Multi-Specialty or Primary Care Clinic', value: 'Multi-Specialty / Primary Clinic' },
        { label: 'Independent Physician Practice', value: 'Independent Physician' },
        { label: 'Telemedicine or Home Healthcare Agency', value: 'Telemedicine / Home Health' }
      ]
    },
    {
      key: 'challenge',
      question: 'Where is your operational team feeling the most friction today?',
      options: [
        { label: 'Claim denials, coding backlogs, or aging AR', value: 'RCM' },
        { label: 'Patient vitals tracking and between-visit adherence', value: 'RPM' },
        { label: 'Chronic care outreach, medication checks, and care plans', value: 'CCM' },
        { label: 'Front-desk volume, telehealth intake, and combined workflows', value: 'Integrated' }
      ]
    },
    {
      key: 'volume',
      question: 'Roughly how many monthly patient encounters or claims do you manage?',
      options: [
        { label: 'Under 1,000 monthly encounters', value: 'Under 1,000 / mo' },
        { label: '1,000 to 5,000 monthly encounters', value: '1,000–5,000 / mo' },
        { label: '5,000 to 20,000 monthly encounters', value: '5,000–20,000 / mo' },
        { label: '20,000+ monthly encounters', value: '20,000+ / mo' }
      ]
    },
    {
      key: 'ehr',
      question: 'Which EHR or practice management platform is your team using?',
      options: [
        { label: 'Athenahealth / eClinicalWorks / Kareo', value: 'Athenahealth / eCW / Kareo' },
        { label: 'Epic / Cerner', value: 'Epic / Cerner' },
        { label: 'AdvancedMD / NextGen', value: 'AdvancedMD / NextGen' },
        { label: 'Other or evaluating integration options', value: 'Other / Evaluating' }
      ]
    }
  ];

  const state = {
    stepIndex: 0,
    answers: {}
  };

  const progressBar = document.getElementById('quiz-progress-bar');
  const stepLabel = document.getElementById('quiz-step-label');
  const questionEl = document.getElementById('quiz-question');
  const optionsWrap = document.getElementById('quiz-options');
  const backBtn = document.getElementById('quiz-back-btn');
  const resultWrap = document.getElementById('quiz-result');
  const questionWrap = document.getElementById('quiz-question-stage');

  const recommendations = {
    RCM: {
      title: 'Revenue Cycle Management + Prior Authorization',
      strands: ['RCM (Primary Strand)', 'Front-End Eligibility'],
      summary: 'Focus on eligibility checks, documentation and coding review, claim scrubbing, and structured AR follow-up with clear reporting.'
    },
    RPM: {
      title: 'Remote Patient Monitoring + Patient Adherence Desk',
      strands: ['RPM (Primary Strand)', 'Medical Call Center'],
      summary: 'Organize device onboarding, daily reading monitoring, threshold alert routing under clinical protocols, and missing-reading outreach.'
    },
    CCM: {
      title: 'Chronic Care Management + Care Coordination',
      strands: ['CCM (Primary Strand)', 'Virtual Care Coordinators'],
      summary: 'Establish individualized care plans, monthly patient outreach, medication-list reviews, and referral tracking between clinic visits.'
    },
    Integrated: {
      title: 'Integrated Operations: RCM + RPM/CCM + Patient Access',
      strands: ['RCM Strand', 'RPM Strand', 'CCM Strand'],
      summary: 'Link front-desk scheduling and telehealth intake with chronic care continuity and downstream claims workflows under strict role-based separation.'
    }
  };

  const renderStep = () => {
    if (resultWrap) resultWrap.hidden = true;
    if (questionWrap) questionWrap.hidden = false;

    const current = steps[state.stepIndex];
    const pct = ((state.stepIndex + 1) / steps.length) * 100;
    if (progressBar) progressBar.style.width = pct + '%';
    if (stepLabel) stepLabel.textContent = `Step 0${state.stepIndex + 1} of 0${steps.length}`;
    if (questionEl) questionEl.textContent = current.question;
    if (backBtn) backBtn.disabled = state.stepIndex === 0;

    if (optionsWrap) {
      optionsWrap.innerHTML = '';
      current.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-option';
        if (state.answers[current.key] === opt.value) {
          btn.classList.add('is-selected');
        }
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
          state.answers[current.key] = opt.value;
          if (state.stepIndex < steps.length - 1) {
            state.stepIndex++;
            renderStep();
          } else {
            renderResult();
          }
        });
        optionsWrap.appendChild(btn);
      });
    }
  };

  const renderResult = () => {
    if (questionWrap) questionWrap.hidden = true;
    if (resultWrap) resultWrap.hidden = false;
    if (progressBar) progressBar.style.width = '100%';

    const ch = state.answers.challenge || 'Integrated';
    const rec = recommendations[ch] || recommendations.Integrated;

    const resTitle = document.getElementById('quiz-res-title');
    const resSummary = document.getElementById('quiz-res-summary');
    const resStrands = document.getElementById('quiz-res-strands');
    const resCta = document.getElementById('quiz-res-cta');

    if (resTitle) resTitle.textContent = rec.title;
    if (resSummary) resSummary.textContent = rec.summary;
    if (resStrands) {
      resStrands.innerHTML = rec.strands
        .map((s) => `<span class="capability-pill me-2 mb-2">${s}</span>`)
        .join('');
    }
    if (resCta) {
      const params = new URLSearchParams({
        service: ch,
        org: state.answers.org || '',
        volume: state.answers.volume || '',
        ehr: state.answers.ehr || ''
      });
      resCta.setAttribute('href', `contact.html?${params.toString()}`);
    }
  };

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (state.stepIndex > 0) {
        state.stepIndex--;
        renderStep();
      }
    });
  }

  const restartBtn = document.getElementById('quiz-restart-btn');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      state.stepIndex = 0;
      state.answers = {};
      renderStep();
    });
  }

  renderStep();
})();
