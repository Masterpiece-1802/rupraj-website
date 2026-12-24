(() => {
  const TIMEOUT_MS = 18000;
  const LOAD_GRACE_MS = 550;
  const EMAIL = (window.RUPRAJ_CONFIG && window.RUPRAJ_CONFIG.CONTACT_EMAIL) || 'ruprajtech@gmail.com';

  function isEndpointConfigured(endpoint) {
    if (!endpoint || typeof endpoint !== 'string') return false;
    const trimmed = endpoint.trim();
    if (!trimmed) return false;
    if (trimmed.includes('YOUR_') || trimmed.includes('REPLACE_')) return false;
    return trimmed.startsWith('https://');
  }

  function buildMailtoHref(form, kind) {
    const subject =
      kind === 'career'
        ? '[Careers] Profile for Rupraj'
        : '[Project] New enquiry for Rupraj';
    const data = new FormData(form);
    const lines = [];
    for (const [key, val] of data.entries()) {
      if (key === '_gotcha' || key === 'form_type') continue;
      if (String(val).trim()) {
        lines.push(`${key}: ${String(val).trim()}`);
      }
    }
    return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  }

  function setError(form, fieldName, msg) {
    const errEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    if (errEl) errEl.textContent = msg;
    const input = form.querySelector(`[name="${fieldName}"]`);
    if (input) {
      if (msg) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }

  function clearErrors(form) {
    form.querySelectorAll('[data-error-for]').forEach((el) => {
      el.textContent = '';
    });
    form.querySelectorAll('[aria-invalid]').forEach((el) => {
      el.removeAttribute('aria-invalid');
    });
  }

  function validateForm(form) {
    clearErrors(form);
    let firstInvalid = null;

    function fail(fieldName, message) {
      setError(form, fieldName, message);
      if (!firstInvalid) {
        firstInvalid = form.querySelector(`[name="${fieldName}"]`);
      }
    }

    const name = (form.querySelector('[name="name"]')?.value || '').trim();
    if (!name) fail('name', 'Please enter your name.');

    const email = (form.querySelector('[name="email"]')?.value || '').trim();
    if (!email) {
      fail('email', 'Please enter your email address.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      fail('email', 'Please enter a valid email address.');
    }

    const phone = (form.querySelector('[name="phone"]')?.value || '').trim();
    const digits = phone.replace(/[^\d]/g, '');
    if (!phone) {
      fail('phone', 'Please enter a phone number.');
    } else if (digits.length < 7 || digits.length > 15) {
      fail('phone', 'Please enter a valid phone number.');
    }

    const ageEl = form.querySelector('[name="age"]');
    if (ageEl) {
      const ageVal = Number(ageEl.value);
      if (!ageEl.value.trim() || Number.isNaN(ageVal) || ageVal < 14 || ageVal > 80) {
        fail('age', 'Please enter an age between 14 and 80.');
      }
    }

    const qualEl = form.querySelector('[name="qualification"]');
    if (qualEl && !qualEl.value.trim()) {
      fail('qualification', 'Please select a qualification.');
    }

    ['city', 'state', 'country'].forEach((key) => {
      const el = form.querySelector(`[name="${key}"]`);
      if (el && !el.value.trim()) {
        fail(key, `Please enter your ${key}.`);
      }
    });

    const portfolioEl = form.querySelector('[name="portfolio"]');
    if (portfolioEl && portfolioEl.value.trim()) {
      try {
        const parsed = new URL(portfolioEl.value.trim());
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          fail('portfolio', 'Please use an http:// or https:// link.');
        }
      } catch (_) {
        fail('portfolio', 'Please enter a valid link starting with https://');
      }
    }

    const message = (form.querySelector('[name="message"]')?.value || '').trim();
    if (!message) fail('message', 'Please write a short message.');

    const consentEl = form.querySelector('[name="consent"]');
    if (consentEl && !consentEl.checked) {
      fail('consent', 'Please tick the box to confirm consent.');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function showStatus(statusBox, variant, title, bodyHtml) {
    if (!statusBox) return;
    statusBox.className = `form-status is-${variant}`;
    statusBox.innerHTML = `<div class="form-status-title">${title}</div><div class="form-status-body">${bodyHtml}</div>`;
    statusBox.hidden = false;
    statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function finishSuccess(entry) {
    const thanksUrl = entry.kind === 'career' ? '/thanks-careers/' : '/thanks/';
    const msg =
      entry.kind === 'career'
        ? 'Thanks for sharing. I’ll keep your details on file and reach out when there’s a fit.'
        : `Got it. I’ll reply from ${EMAIL} within 2 working days.`;
    showStatus(
      entry.statusBox,
      'success',
      entry.kind === 'career' ? 'Profile received' : 'Enquiry received',
      `${msg} <a href="${thanksUrl}">View confirmation page →</a>`
    );
    entry.form.reset();
  }

  function ensureHiddenIframe(name) {
    let iframe = document.querySelector(`iframe[name="${name}"]`);
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.name = name;
      iframe.title = 'Form submission handler';
      iframe.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden;';
      document.body.appendChild(iframe);
    }
    return iframe;
  }

  function initForms() {
    const endpoint = window.RUPRAJ_CONFIG ? window.RUPRAJ_CONFIG.GAS_ENDPOINT : '';
    const endpointReady = isEndpointConfigured(endpoint);
    const forms = Array.from(document.querySelectorAll('[data-rupraj-form]'));
    if (!forms.length) return;

    const activeSubmissions = new Map();

    function settle(kind, status) {
      const entry = activeSubmissions.get(kind);
      if (!entry) return;
      window.clearTimeout(entry.timer);
      if (entry.graceTimer) window.clearTimeout(entry.graceTimer);
      activeSubmissions.delete(kind);
      entry.awaitingLoad = false;
      entry.setBusy(false);

      if (status === 'success') {
        finishSuccess(entry);
      } else {
        showStatus(
          entry.statusBox,
          'error',
          'Could not submit right now',
          `Please try again or write directly to <a href="${buildMailtoHref(entry.form, kind)}">${EMAIL}</a>.`
        );
      }
    }

    window.addEventListener('message', (event) => {
      const payload = event.data;
      if (!payload || payload.type !== 'rupraj-form') return;
      settle(payload.form, payload.status === 'error' ? 'error' : 'success');
    });

    forms.forEach((form) => {
      const kind = form.getAttribute('data-form-kind') || 'project';
      const statusBox = form.parentElement.querySelector('[data-form-status]');
      const submitBtn = form.querySelector('[data-submit-btn]');
      const hintEl = form.querySelector('[data-endpoint-hint]');
      const iframeName = `rupraj_target_${kind}`;
      let busy = false;
      let iframe = null;

      if (endpointReady) {
        form.setAttribute('action', endpoint.trim());
        iframe = ensureHiddenIframe(iframeName);
        form.setAttribute('target', iframeName);

        /*
         * Google Apps Script wraps HtmlService inside nested sandboxed frames,
         * so postMessage can occasionally be swallowed by browser frame boundaries.
         * Firing confirmation after the hidden iframe completes loading guarantees
         * visitors see instant success once the server responds.
         */
        iframe.addEventListener('load', () => {
          const entry = activeSubmissions.get(kind);
          if (!entry || !entry.awaitingLoad) return;
          entry.awaitingLoad = false;
          entry.graceTimer = window.setTimeout(() => {
            settle(kind, 'success');
          }, LOAD_GRACE_MS);
        });
      } else if (hintEl) {
        hintEl.innerHTML = `Direct email mode is active — or write to <a href="mailto:${EMAIL}">${EMAIL}</a>.`;
      }

      function setBusy(state) {
        busy = state;
        if (!submitBtn) return;
        submitBtn.disabled = state;
        const label = state
          ? submitBtn.getAttribute('data-label-busy') || 'Sending…'
          : submitBtn.getAttribute('data-label-idle') || 'Send';
        submitBtn.textContent = label;
      }

      form.addEventListener('submit', (e) => {
        if (busy) {
          e.preventDefault();
          return;
        }
        if (!validateForm(form)) {
          e.preventDefault();
          return;
        }

        if (!endpointReady) {
          e.preventDefault();
          const href = buildMailtoHref(form, kind);
          showStatus(
            statusBox,
            'success',
            'Ready to send by email',
            `The online form endpoint is not connected yet. <a href="${href}">Click here to open your draft in email</a> or send your note directly to <a href="mailto:${EMAIL}">${EMAIL}</a>.`
          );
          return;
        }

        setBusy(true);
        if (statusBox) statusBox.hidden = true;

        const timer = window.setTimeout(() => {
          if (!activeSubmissions.has(kind)) return;
          activeSubmissions.delete(kind);
          setBusy(false);
          showStatus(
            statusBox,
            'error',
            'Taking longer than expected',
            `Your submission may still have arrived. If you do not see an auto-reply shortly, please email <a href="${buildMailtoHref(form, kind)}">${EMAIL}</a>.`
          );
        }, TIMEOUT_MS);

        activeSubmissions.set(kind, {
          kind,
          form,
          statusBox,
          timer,
          graceTimer: null,
          awaitingLoad: true,
          setBusy,
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initForms);
  } else {
    initForms();
  }
})();
