/* ==========================================================================
   DNA CARELINKS — BOOKING CALENDAR PICKER, VALIDATION & FORM SUBMISSION
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Pre-fill Service & Context from Quiz URL Query Params */
  const params = new URLSearchParams(window.location.search);
  const serviceParam = params.get('service');
  const orgParam = params.get('org');
  const volumeParam = params.get('volume');
  const ehrParam = params.get('ehr');

  const serviceSelect = document.getElementById('contact-service');
  const orgInput = document.getElementById('contact-org');
  const messageBox = document.getElementById('contact-message');

  if (serviceSelect && serviceParam) {
    const map = {
      RCM: 'Revenue Cycle Management (RCM)',
      RPM: 'Remote Patient Monitoring (RPM)',
      CCM: 'Chronic Care Management (CCM)',
      Integrated: 'Integrated Solutions (RCM + RPM + CCM)',
      Telehealth: 'Telehealth Support',
      VA: 'Healthcare Virtual Assistance',
      CallCenter: 'Medical Call Center Services'
    };
    const desired = map[serviceParam] || serviceParam;
    Array.from(serviceSelect.options).forEach((opt) => {
      if (opt.value === desired || opt.text === desired) opt.selected = true;
    });
  }

  if (orgInput && orgParam && !orgInput.value) {
    orgInput.placeholder = orgParam;
  }

  if (messageBox && (volumeParam || ehrParam) && !messageBox.value) {
    const notes = [];
    if (orgParam) notes.push(`Organisation type: ${orgParam}`);
    if (volumeParam) notes.push(`Monthly volume: ${volumeParam}`);
    if (ehrParam) notes.push(`Current EHR: ${ehrParam}`);
    messageBox.value = `Assessment context — ${notes.join(' | ')}.`;
  }

  /* 2. Calendar-Style Date & Time Slot Picker (Stubbed Upcoming Business Days) */
  const dateWrap = document.getElementById('booking-dates');
  const timeWrap = document.getElementById('booking-times');
  const slotHidden = document.getElementById('selected-slot-input');
  const slotPreview = document.getElementById('selected-slot-preview');

  let chosenDate = '';
  let chosenTime = '';

  const updateSlotState = () => {
    const combined = chosenDate && chosenTime ? `${chosenDate} at ${chosenTime}` : '';
    if (slotHidden) slotHidden.value = combined;
    if (slotPreview) {
      slotPreview.textContent = combined || 'Optional: choose a preferred consultation window';
    }
  };

  if (dateWrap) {
    const dates = [];
    const cursor = new Date();
    while (dates.length < 6) {
      cursor.setDate(cursor.getDate() + 1);
      const day = cursor.getDay();
      if (day !== 0 && day !== 6) {
        dates.push(cursor.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        }));
      }
    }

    dateWrap.innerHTML = '';
    dates.forEach((label, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-btn';
      btn.textContent = label;
      btn.addEventListener('click', () => {
        dateWrap.querySelectorAll('.slot-btn').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        chosenDate = label;
        updateSlotState();
      });
      if (idx === 0) {
        btn.classList.add('is-selected');
        chosenDate = label;
      }
      dateWrap.appendChild(btn);
    });
  }

  if (timeWrap) {
    const times = ['09:30 AM', '11:00 AM', '01:30 PM', '03:00 PM', '04:30 PM', '06:00 PM'];
    timeWrap.innerHTML = '';
    times.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-btn';
      btn.textContent = t + ' EST';
      btn.addEventListener('click', () => {
        timeWrap.querySelectorAll('.slot-btn').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        chosenTime = t + ' EST';
        updateSlotState();
      });
      if (idx === 1) {
        btn.classList.add('is-selected');
        chosenTime = t + ' EST';
      }
      timeWrap.appendChild(btn);
    });
    updateSlotState();
  }

  /* 3. Contact Form Validation, Honeypot & Submission Stub */
  const form = document.getElementById('dna-contact-form');
  const statusBox = document.getElementById('contact-form-status');
  const intentInput = document.getElementById('contact-intent');

  if (form) {
    form.querySelectorAll('[data-intent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (intentInput) intentInput.value = btn.getAttribute('data-intent');
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Honeypot spam check
      const hp = form.querySelector('input[name="website_url"]');
      if (hp && hp.value.trim() !== '') {
        return;
      }

      const name = (form.querySelector('#contact-name')?.value || '').trim();
      const email = (form.querySelector('#contact-email')?.value || '').trim();
      const org = (form.querySelector('#contact-org')?.value || '').trim();

      if (!name || !email || !org || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.className = 'mt-3 p-3 rounded border border-danger text-danger small';
          statusBox.textContent = 'Please provide your name, a valid work email address, and organisation name.';
        }
        return;
      }

      /* TODO: Replace this client-side confirmation stub with your production endpoint:
         fetch('https://formspree.io/f/YOUR_FORM_ID', { method: 'POST', body: new FormData(form) })
         or connect EmailJS / server PHP mailer. */
      if (statusBox) {
        const intent = intentInput ? intentInput.value : 'Book Consultation';
        const slot = slotHidden && slotHidden.value ? ` (${slotHidden.value})` : '';
        statusBox.hidden = false;
        statusBox.className = 'mt-3 p-3 rounded';
        statusBox.style.backgroundColor = 'var(--tint-aqua-14)';
        statusBox.style.border = '1px solid var(--aqua-deep)';
        statusBox.style.color = 'var(--ink)';
        statusBox.innerHTML = `<strong>Request logged (${intent}):</strong> Thank you, ${name}. Your inquiry for <em>${org}</em>${slot} has been prepared. Note: Connect a live Formspree/EmailJS/PHP endpoint in <code>js/forms.js</code> before production launch.`;
      }

      form.reset();
      updateSlotState();
    });
  }
})();
