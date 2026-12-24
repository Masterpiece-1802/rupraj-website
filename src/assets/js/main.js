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

  /* 5. Safe progressive scroll reveals (never hides content above fold or on jump scroll) */
  function initReveals() {
    const targets = Array.from(
      document.querySelectorAll('[data-reveal], [data-clip-reveal], [data-rise-reveal]')
    );
    if (!targets.length) return;

    function reveal(el) {
      el.classList.add('is-visible');
    }

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach(reveal);
      return;
    }

    const viewportLimit = window.innerHeight * 1.05;
    const belowFold = [];

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportLimit) {
        reveal(el);
      } else {
        if (!el.hasAttribute('data-reveal')) {
          el.classList.add('will-reveal');
        }
        belowFold.push(el);
      }
    });

    if (!belowFold.length) return;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            reveal(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px 0px 96px 0px' }
    );

    belowFold.forEach((el) => observer.observe(el));

    // Scroll sweep safety net so rapid scroll jumps never strand an element hidden
    let sweepPending = false;
    function sweep() {
      sweepPending = false;
      belowFold.forEach((el) => {
        if (el.classList.contains('is-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 96) {
          reveal(el);
          observer.unobserve(el);
        }
      });
    }
    window.addEventListener(
      'scroll',
      () => {
        if (!sweepPending) {
          sweepPending = true;
          window.requestAnimationFrame(sweep);
        }
      },
      { passive: true }
    );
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

  /* 7. Interactive Process Theatre tabs (click, tap, keyboard) */
  function initProcessTheatre() {
    const root = document.querySelector('[data-process-theatre]');
    if (!root) return;
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
    const progressFill = document.querySelector('[data-theatre-progress]');

    function activate(tab, moveFocus) {
      tabs.forEach((t, i) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
        if (selected && progressFill) {
          progressFill.style.width = `${((i + 1) / tabs.length) * 100}%`;
        }
      });
      const targetId = tab.getAttribute('aria-controls');
      panels.forEach((p) => {
        p.hidden = p.id !== targetId;
      });
      if (moveFocus) tab.focus();
    }

    tabs.forEach((tab, idx) => {
      tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
      tab.addEventListener('click', () => activate(tab, false));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          e.preventDefault();
          activate(tabs[(idx + 1) % tabs.length], true);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          e.preventDefault();
          activate(tabs[(idx - 1 + tabs.length) % tabs.length], true);
        }
      });
    });
  }

  /* 8. Liquid cursor spotlight & gentle 3D tilt (fine pointer desktop only) */
  function initSpotlightAndTilt() {
    if (prefersReducedMotion || !finePointer) return;

    document.querySelectorAll('[data-spotlight]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
        el.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
      });
    });

    document.querySelectorAll('[data-tilt-card]').forEach((card) => {
      const baseAngle = card.classList.contains('hero-win-primary')
        ? -1.8
        : card.classList.contains('hero-win-secondary')
        ? 2.2
        : 0;

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-py * 7).toFixed(2);
        const ry = (px * 8).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${(baseAngle * 0.2).toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* 9. Live Nashik IST clock in footer */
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
    initSpotlightAndTilt();
    initProcessTheatre();
    initClock();
    loadAnalytics();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
