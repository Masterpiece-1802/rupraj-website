(() => {
  function initBriefBuilder() {
    const builder = document.querySelector('[data-brief-builder]');
    const form = document.getElementById('project-form');
    if (!builder || !form) return;

    const serviceSelect = form.querySelector('#p-service');
    const budgetSelect = form.querySelector('#p-budget');
    const messageEl = form.querySelector('#p-message');
    const featureBoxes = Array.from(form.querySelectorAll('input[name="features"]'));
    const applyBtn = builder.querySelector('[data-brief-apply]');
    const clearBtn = builder.querySelector('[data-brief-clear]');
    const feedback = builder.querySelector('[data-brief-feedback]');
    const countPill = builder.querySelector('[data-brief-count]');

    function updateCount() {
      if (!countPill) return;
      const total =
        (state.service ? 1 : 0) +
        (state.budget ? 1 : 0) +
        (state.timeline ? 1 : 0) +
        state.features.size;
      countPill.textContent = `${total} selected`;
    }

    const state = {
      service: '',
      budget: '',
      features: new Set(),
      timeline: '',
    };

    function syncFormInputs() {
      if (state.service && serviceSelect) {
        serviceSelect.value = state.service;
      }
      if (state.budget && budgetSelect) {
        budgetSelect.value = state.budget;
      }
      featureBoxes.forEach((box) => {
        if (state.features.has(box.value)) {
          box.checked = true;
        }
      });
    }

    function composeText() {
      const parts = [];
      if (state.service) parts.push(`Looking for: ${state.service}`);
      if (state.budget) parts.push(`Budget range: ${state.budget}`);
      if (state.features.size > 0) parts.push(`Features needed: ${Array.from(state.features).join(', ')}`);
      if (state.timeline) parts.push(`Preferred timeline: ${state.timeline}`);
      if (!parts.length) return '';
      return `${parts.join('\n')}\n\nMore about the project:\n`;
    }

    builder.querySelectorAll('[data-brief-group]').forEach((group) => {
      const key = group.getAttribute('data-brief-group');
      const mode = group.getAttribute('data-mode') || 'single';
      const buttons = Array.from(group.querySelectorAll('.brief-chip'));

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-value');
          const pressed = btn.getAttribute('aria-pressed') === 'true';

          if (mode === 'single') {
            buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
            if (pressed) {
              state[key] = '';
            } else {
              btn.setAttribute('aria-pressed', 'true');
              state[key] = val;
            }
          } else {
            if (pressed) {
              btn.setAttribute('aria-pressed', 'false');
              state.features.delete(val);
            } else {
              btn.setAttribute('aria-pressed', 'true');
              state.features.add(val);
            }
          }

          syncFormInputs();
          updateCount();
          if (feedback) feedback.textContent = '';
        });
      });
    });

    if (applyBtn && messageEl) {
      applyBtn.addEventListener('click', () => {
        const draft = composeText();
        if (!draft) {
          if (feedback) feedback.textContent = 'Select at least one chip above first.';
          return;
        }
        const existing = messageEl.value.trim();
        messageEl.value = existing ? `${draft}${existing}` : draft;
        syncFormInputs();
        messageEl.focus();
        if (feedback) feedback.textContent = 'Starter brief added to message.';
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.service = '';
        state.budget = '';
        state.timeline = '';
        state.features.clear();
        builder.querySelectorAll('.brief-chip').forEach((btn) => {
          btn.setAttribute('aria-pressed', 'false');
        });
        updateCount();
        if (feedback) feedback.textContent = 'Selections cleared.';
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBriefBuilder);
  } else {
    initBriefBuilder();
  }
})();
