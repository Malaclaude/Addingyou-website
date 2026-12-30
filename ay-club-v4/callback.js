(() => {
  'use strict';
  const dialog = document.getElementById('ay-callback');
  const config = window.AY_VENUE_FORM;
  if (!dialog?.showModal || !config?.enabled || !config.endpoint || !window.crypto?.randomUUID) return;
  const endpoint = new URL(config.endpoint, location.origin);
  if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password) return;

  const form = dialog.querySelector('form');
  const fields = form.querySelector('fieldset');
  const send = form.querySelector('[type="submit"]');
  const status = dialog.querySelector('[role="status"]');
  const heading = dialog.querySelector('h2');
  const startedAt = Date.now();
  let busy = false;
  let closed = false;
  let fingerprint = '';
  let payload;

  function report(text, problem = false) {
    status.textContent = text;
    status.classList.toggle('is-error', problem);
    status.hidden = false;
    if (dialog.open) status.focus();
  }
  function end(text, problem = false) {
    closed = true;
    form.reset();
    fields.hidden = true;
    dialog.querySelector('[data-callback-intro]').hidden = true;
    heading.textContent = problem ? 'Please check with us.' : 'Thanks for getting in touch.';
    payload = null;
    fingerprint = '';
    report(text, problem);
  }
  for (const trigger of document.querySelectorAll('[data-ay-callback]')) {
    trigger.hidden = false;
    trigger.addEventListener('click', () => {
      if (dialog.open) return;
      dialog.showModal();
      heading.focus({preventScroll: true});
    });
  }
  dialog.querySelector('[data-callback-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  for (const input of form.querySelectorAll('input[required]')) {
    input.addEventListener('input', () => input.setCustomValidity(''));
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || closed) return;
    status.hidden = true;
    const data = Object.fromEntries(new FormData(form));
    for (const name of Object.keys(data)) data[name] = data[name].trim();
    for (const input of form.querySelectorAll('input[required]')) {
      const value = data[input.name];
      let error = '';
      if (!value) error = 'Please complete this field.';
      else if (input.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Enter your email address, including the domain.';
      else if (input.name === 'phone') {
        const digits = value.replace(/\D/g, '').length;
        if (!/^\+?[\d\s().-]{7,30}$/.test(value) || digits < 7 || digits > 15) error = 'Enter a phone number with the dialling code.';
      }
      input.setCustomValidity(error);
      if (!input.reportValidity()) return;
    }
    const current = JSON.stringify(data);
    // Only changed answers start a new request. A timeout must not create a second alert.
    let attribution = {};
    try { attribution = window.ayAttribution?.() || {}; } catch { /* Optional measurement. */ }
    if (current !== fingerprint) {
      payload = { ...data, form_type: 'callback', page_path: form.dataset.pagePath,
        attribution, submission_id: crypto.randomUUID(), started_at: startedAt };
      fingerprint = current;
    } else if (JSON.stringify(payload.attribution) !== JSON.stringify(attribution)) {
      // If consent expired or was withdrawn, never resend old labels. Reuse the ID
      // so the relay can prevent a duplicate even if the first request went through.
      payload.attribution = {};
    }
    busy = true;
    fields.disabled = true;
    send.textContent = 'Sending…';
    try {
      const response = await fetch(endpoint.href, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
        signal: AbortSignal.timeout(18000), credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer'
      });
      const result = await response.json();
      if (response.ok && result.status === 'accepted' && result.submission_id === payload.submission_id) {
        end('We’ve received your request for a call with Malachi.');
        window.dispatchEvent(new CustomEvent('ay:enquiry-success'));
      } else if (['pending', 'uncertain', 'conflict'].includes(result.code)) {
        end('We couldn’t confirm delivery. Please email us with reference ' + payload.submission_id.slice(0, 8) + ' before sending another request.', true);
      } else if (result.code === 'rate_limited') {
        report('Too many attempts. Try again later or email us below.', true);
      } else if (result.code === 'validation') {
        report('Please check all four details and try again, or email us below.', true);
      } else {
        report('We couldn’t send your request. Try again or email us below.', true);
      }
    } catch {
      report('We couldn’t confirm delivery. Retry with the same details or email us with reference ' + payload.submission_id.slice(0, 8) + '.', true);
    } finally {
      busy = false;
      fields.disabled = closed;
      send.textContent = 'Request my callback';
    }
  });
})();
