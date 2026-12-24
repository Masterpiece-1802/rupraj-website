(() => {
  function initWorkFilters() {
    const group = document.querySelector('[data-work-filters]');
    if (!group) return;

    const buttons = Array.from(group.querySelectorAll('[data-filter]'));
    const cards = Array.from(document.querySelectorAll('[data-project-status]'));

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') || 'all';
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        cards.forEach((card) => {
          const status = card.getAttribute('data-project-status');
          const show = filter === 'all' || status === filter;
          card.hidden = !show;
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWorkFilters);
  } else {
    initWorkFilters();
  }
})();
