(() => {
  const THEME_KEY = 'rupraj_theme';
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

  /* 2. Light / Dark theme toggle (localStorage, zero cookies) */
  function initTheme() {
    const toggleBtn = document.querySelector('[data-theme-toggle]');
    const mobileBtns = Array.from(document.querySelectorAll('[data-theme-set]'));

    function currentTheme() {
      return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    function syncUI(theme) {
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(theme === 'dark'));
        toggleBtn.setAttribute(
          'aria-label',
          theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
        );
      }
      mobileBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-theme-set') === theme));
      });
    }

    function applyTheme(theme) {
      const next = theme === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      syncUI(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (_) {
        /* Ignore storage restrictions */
      }
    }

    syncUI(currentTheme());

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
      });
    }

    mobileBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTheme(btn.getAttribute('data-theme-set'));
      });
    });
  }

  /* 3. Sticky header scroll-progress hairline */
  function initScrollProgress() {
    const bar = document.querySelector('[data-scroll-progress]');
    if (!bar) return;

    let ticking = false;
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* 4. Mobile drawer with focus trap, Escape close, body scroll lock */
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

  /* 5. Scroll reveals via IntersectionObserver */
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
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* 6. Gentle magnetic primary button (fine pointer desktop only) */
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

  /* 7. Live Nashik IST clock in footer */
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
    initTheme();
    initScrollProgress();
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
