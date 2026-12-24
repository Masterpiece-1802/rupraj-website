(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Optional cookieless Cloudflare Web Analytics (only when token is configured) */
  function loadAnalytics() {
    const token = window.RUPRAJ_CONFIG && window.RUPRAJ_CONFIG.CF_ANALYTICS_TOKEN;
    if (!token || token.includes('YOUR_')) return;
    const script = document.createElement('script');
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', JSON.stringify({ token }));
    document.body.appendChild(script);
  }

  /* 2. Mobile drawer with focus trap, Escape close, body scroll lock */
  function initMobileMenu() {
    const toggle = document.querySelector('[data-menu-toggle]');
    const drawer = document.getElementById('mobile-menu');
    if (!toggle || !drawer) return;

    const closeTriggers = drawer.querySelectorAll('[data-menu-close]');
    let lastFocused = null;

    function getFocusable() {
      return Array.from(
        drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
    }

    function openMenu() {
      lastFocused = document.activeElement;
      drawer.hidden = false;
      document.body.classList.add('menu-open');
      toggle.setAttribute('aria-expanded', 'true');
      const closeBtn = drawer.querySelector('.menu-close-btn');
      if (closeBtn) closeBtn.focus();
    }

    function closeMenu() {
      drawer.hidden = true;
      document.body.classList.remove('menu-open');
      toggle.setAttribute('aria-expanded', 'false');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    toggle.addEventListener('click', () => {
      if (drawer.hidden) openMenu();
      else closeMenu();
    });

    closeTriggers.forEach((el) => {
      el.addEventListener('click', closeMenu);
    });

    drawer.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key === 'Tab') {
        const items = getFocusable();
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* 3. Scroll reveals via IntersectionObserver */
  function initReveals() {
    const targets = document.querySelectorAll('[data-reveal], [data-clip-reveal], [data-rise-reveal]');
    if (!targets.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* 4. Gentle magnetic primary button (fine pointer desktop only) */
  function initMagnetic() {
    if (prefersReducedMotion || !finePointer) return;
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.14;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.14;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* 5. Live Nashik IST clock in footer */
  function initClock() {
    const el = document.querySelector('[data-nashik-clock]');
    if (!el || typeof Intl === 'undefined' || !Intl.DateTimeFormat) return;

    const formatter = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    function tick() {
      el.textContent = formatter.format(new Date()).toUpperCase();
    }
    tick();
    window.setInterval(tick, 30000);
  }

  function init() {
    initMobileMenu();
    initReveals();
    initMagnetic();
    initClock();
    loadAnalytics();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
