(() => {
  function initWorkFilters() {
    const group = document.querySelector('[data-work-filters]');
    if (!group) return;

    const buttons = Array.from(group.querySelectorAll('[data-filter]'));
    const cards = Array.from(document.querySelectorAll('[data-project-group]'));
    const liveStatus = document.querySelector('[data-filter-status]');

    function applyFilter(filter) {
      let visible = 0;
      buttons.forEach((b) => {
        b.setAttribute('aria-pressed', String((b.getAttribute('data-filter') || 'all') === filter));
      });
      cards.forEach((card) => {
        const cardGroup = card.getAttribute('data-project-group');
        const show = filter === 'all' || cardGroup === filter;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (liveStatus) {
        liveStatus.textContent = `Showing ${visible} ${visible === 1 ? 'project' : 'projects'}.`;
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.getAttribute('data-filter') || 'all');
      });
    });

    // If arriving directly at a project anchor (e.g. /work/#happitude), ensure all cards are visible
    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target && target.hasAttribute('data-project-group')) {
        applyFilter('all');
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWorkFilters);
  } else {
    initWorkFilters();
  }
})();
