(() => {
  const CURRENCIES = {
    INR: {
      symbol: '₹',
      placeholder: 'e.g. 2,50,000',
      ranges: [
        'Under ₹10,000',
        '₹10,000–₹25,000',
        '₹25,000–₹50,000',
        '₹50,000–₹1,00,000',
        'Above ₹1,00,000',
      ],
    },
    USD: {
      symbol: '$',
      placeholder: 'e.g. 2,500',
      ranges: [
        'Under $150',
        '$150–$350',
        '$350–$700',
        '$700–$1,500',
        'Above $1,500',
      ],
    },
    EUR: {
      symbol: '€',
      placeholder: 'e.g. 2,200',
      ranges: [
        'Under €150',
        '€150–€350',
        '€350–€650',
        '€650–€1,400',
        'Above €1,400',
      ],
    },
    GBP: {
      symbol: '£',
      placeholder: 'e.g. 1,800',
      ranges: [
        'Under £120',
        '£120–£280',
        '£280–£550',
        '£550–£1,200',
        'Above £1,200',
      ],
    },
    AED: {
      symbol: 'AED ',
      placeholder: 'e.g. 8,500',
      ranges: [
        'Under AED 500',
        'AED 500–1,200',
        'AED 1,200–2,500',
        'AED 2,500–5,500',
        'Above AED 5,500',
      ],
    },
  };

  function initBriefBuilder() {
    const builder = document.querySelector('[data-brief-builder]');
    const form = document.getElementById('project-form');
    if (!form) return;

    const serviceSelect = form.querySelector('#p-service');
    const budgetSelect = form.querySelector('[data-budget-select]') || form.querySelector('#p-budget');
    const currencySelect = form.querySelector('[data-currency-select]');
    const customWrap = form.querySelector('[data-custom-budget-wrap]');
    const customInput = form.querySelector('[data-custom-budget-input]');
    const currencySym = form.querySelector('[data-currency-symbol]');
    const messageEl = form.querySelector('#p-message');
    const featureBoxes = Array.from(form.querySelectorAll('input[name="features"]'));

    const applyBtn = builder?.querySelector('[data-brief-apply]');
    const clearBtn = builder?.querySelector('[data-brief-clear]');
    const feedback = builder?.querySelector('[data-brief-feedback]');
    const countPill = builder?.querySelector('[data-brief-count]');
    const budgetChipsContainer = builder?.querySelector('[data-budget-chips]');
    const currencyBtns = Array.from(builder?.querySelectorAll('[data-currency]') || []);

    const state = {
      currency: 'INR',
      service: '',
      budget: '',
      customBudget: '',
      features: new Set(),
      timeline: '',
    };

    function formatCustomBudget() {
      const cfg = CURRENCIES[state.currency] || CURRENCIES.INR;
      const amt = (customInput?.value || state.customBudget || '').trim();
      if (!amt) return `${state.currency} (custom amount)`;
      return `${state.currency} ${cfg.symbol}${amt} (custom)`;
    }

    function updateCustomVisibility() {
      const isCustom = state.budget === 'Custom' || (budgetSelect && budgetSelect.value === 'Custom');
      if (customWrap) customWrap.hidden = !isCustom;
      if (currencySym) {
        const cfg = CURRENCIES[state.currency] || CURRENCIES.INR;
        currencySym.textContent = cfg.symbol.trim();
      }
      if (customInput) {
        const cfg = CURRENCIES[state.currency] || CURRENCIES.INR;
        customInput.placeholder = cfg.placeholder;
      }
    }

    function updateCount() {
      if (!countPill) return;
      const total =
        (state.service ? 1 : 0) +
        (state.budget ? 1 : 0) +
        (state.timeline ? 1 : 0) +
        state.features.size;
      countPill.textContent = `${total} selected`;
    }

    function syncFormInputs() {
      if (state.service && serviceSelect) {
        serviceSelect.value = state.service;
      }
      if (currencySelect) currencySelect.value = state.currency;
      if (state.budget && budgetSelect) {
        budgetSelect.value = state.budget;
      }
      featureBoxes.forEach((box) => {
        if (state.features.has(box.value)) {
          box.checked = true;
        }
      });
      updateCustomVisibility();
    }

    function bindBudgetChips() {
      if (!budgetChipsContainer) return;
      const buttons = Array.from(budgetChipsContainer.querySelectorAll('.brief-chip'));
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-value');
          const pressed = btn.getAttribute('aria-pressed') === 'true';
          buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
          if (pressed) {
            state.budget = '';
          } else {
            btn.setAttribute('aria-pressed', 'true');
            state.budget = val;
            if (val === 'Custom' && customInput) {
              updateCustomVisibility();
              customInput.focus();
            }
          }
          syncFormInputs();
          updateCount();
          if (feedback) feedback.textContent = '';
        });
      });
    }

    function renderCurrency(code) {
      const safe = CURRENCIES[code] ? code : 'INR';
      state.currency = safe;
      const cfg = CURRENCIES[safe];

      currencyBtns.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-currency') === safe));
      });
      if (currencySelect) currencySelect.value = safe;

      if (budgetSelect) {
        const keepCustom = budgetSelect.value === 'Custom';
        const keepUnsure = budgetSelect.value === 'Not sure yet';
        budgetSelect.innerHTML =
          '<option value="Not sure yet">Not sure yet</option>' +
          cfg.ranges.map((r) => `<option value="${r}">${r}</option>`).join('') +
          '<option value="Custom">Custom amount (enter below)</option>';
        if (keepCustom) budgetSelect.value = 'Custom';
        else if (keepUnsure) budgetSelect.value = 'Not sure yet';
      }

      if (budgetChipsContainer) {
        budgetChipsContainer.innerHTML =
          cfg.ranges
            .map((r) => `<button type="button" class="brief-chip" aria-pressed="false" data-value="${r}">${r}</button>`)
            .join('') +
          '<button type="button" class="brief-chip" aria-pressed="false" data-value="Custom">Custom amount</button>' +
          '<button type="button" class="brief-chip" aria-pressed="false" data-value="Not sure yet">Not sure yet</button>';
        bindBudgetChips();
      }

      state.budget = budgetSelect?.value === 'Custom' ? 'Custom' : '';
      updateCustomVisibility();
      updateCount();
    }

    function composeText() {
      const parts = [];
      if (state.service) parts.push(`Looking for: ${state.service}`);
      if (state.budget === 'Custom') parts.push(`Budget range: ${formatCustomBudget()}`);
      else if (state.budget) parts.push(`Budget range: ${state.budget} (${state.currency})`);
      if (state.features.size > 0) parts.push(`Features needed: ${Array.from(state.features).join(', ')}`);
      if (state.timeline) parts.push(`Preferred timeline: ${state.timeline}`);
      if (!parts.length) return '';
      return `${parts.join('\n')}\n\nMore about the project:\n`;
    }

    currencyBtns.forEach((btn) => {
      btn.addEventListener('click', () => renderCurrency(btn.getAttribute('data-currency')));
    });

    if (currencySelect) {
      currencySelect.addEventListener('change', () => renderCurrency(currencySelect.value));
    }

    if (budgetSelect) {
      budgetSelect.addEventListener('change', () => {
        state.budget = budgetSelect.value === 'Not sure yet' ? '' : budgetSelect.value;
        updateCustomVisibility();
        updateCount();
      });
    }

    if (customInput) {
      customInput.addEventListener('input', () => {
        state.customBudget = customInput.value;
      });
    }

    // Before submit, fold custom amount + currency into budget_range select/hidden field cleanly
    form.addEventListener('submit', (e) => {
      if (e.defaultPrevented || !budgetSelect) return;
      let existingHidden = form.querySelector('input[data-budget-override]');
      if (budgetSelect.value === 'Custom') {
        const formatted = formatCustomBudget();
        if (!existingHidden) {
          existingHidden = document.createElement('input');
          existingHidden.type = 'hidden';
          existingHidden.name = 'budget_range';
          existingHidden.setAttribute('data-budget-override', 'true');
          form.appendChild(existingHidden);
        }
        existingHidden.value = formatted;
        budgetSelect.disabled = true;
        window.setTimeout(() => {
          budgetSelect.disabled = false;
        }, 400);
      } else if (existingHidden) {
        existingHidden.remove();
      }
    });

    function resetBuilderUI() {
      state.service = '';
      state.budget = '';
      state.customBudget = '';
      state.timeline = '';
      state.features.clear();
      if (customInput) customInput.value = '';
      const existingHidden = form.querySelector('input[data-budget-override]');
      if (existingHidden) existingHidden.remove();
      if (builder) {
        builder.querySelectorAll('.brief-chip').forEach((btn) => {
          btn.setAttribute('aria-pressed', 'false');
        });
      }
      if (budgetSelect) {
        budgetSelect.disabled = false;
        budgetSelect.value = 'Not sure yet';
      }
      renderCurrency('INR');
      state.budget = '';
      updateCustomVisibility();
      updateCount();
    }

    form.addEventListener('reset', () => {
      window.setTimeout(resetBuilderUI, 0);
    });

    if (builder) {
      builder.querySelectorAll('[data-brief-group]:not([data-budget-chips])').forEach((group) => {
        const key = group.getAttribute('data-brief-group');
        const mode = group.getAttribute('data-mode') || 'single';
        const buttons = Array.from(group.querySelectorAll('.brief-chip'));

        buttons.forEach((btn) => {
          btn.addEventListener('click', () => {
            const val = btn.getAttribute('data-value');
            const pressed = btn.getAttribute('aria-pressed') === 'true';

            if (mode === 'single') {
              buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
              if (pressed) state[key] = '';
              else {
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
    }

    bindBudgetChips();
    updateCustomVisibility();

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
        resetBuilderUI();
        if (serviceSelect) serviceSelect.selectedIndex = 0;
        featureBoxes.forEach((box) => {
          box.checked = false;
        });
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
