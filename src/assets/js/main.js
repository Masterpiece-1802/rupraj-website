(() => {
  const THEME_KEY = 'rupraj_theme';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 1. Optional Analytics (Cloudflare Web Analytics + Google Analytics 4) */
  function loadAnalytics() {
    const cfg = window.RUPRAJ_CONFIG || {};

    const cfToken = cfg.CF_ANALYTICS_TOKEN;
    if (cfToken && !cfToken.includes('YOUR_')) {
      const cf = document.createElement('script');
      cf.defer = true;
      cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
      cf.setAttribute('data-cf-beacon', JSON.stringify({ token: cfToken }));
      document.body.appendChild(cf);
    }

    const gaId = String(cfg.GA_MEASUREMENT_ID || '').trim();
    if (/^G-[A-Z0-9]+$/i.test(gaId)) {
      const ga = document.createElement('script');
      ga.async = true;
      ga.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(ga);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', gaId);
    }

    if (cfg.INSTAGRAM_URL) {
      document.querySelectorAll('[data-ig-link]').forEach((a) => a.setAttribute('href', cfg.INSTAGRAM_URL));
    }
    if (cfg.FACEBOOK_URL) {
      document.querySelectorAll('[data-fb-link]').forEach((a) => a.setAttribute('href', cfg.FACEBOOK_URL));
    }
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
      const color = theme === 'dark' ? '#0B0B0D' : '#F4EFE6';
      const metas = document.querySelectorAll('meta[name="theme-color"]');
      metas.forEach((m) => {
        if (!m.hasAttribute('data-manual-theme') && m.hasAttribute('media')) return;
        m.setAttribute('content', color);
      });
    }

    function applyTheme(theme) {
      const next = theme === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      let manual = document.querySelector('meta[name="theme-color"][data-manual-theme]');
      if (!manual) {
        manual = document.createElement('meta');
        manual.setAttribute('name', 'theme-color');
        manual.setAttribute('data-manual-theme', 'true');
        document.head.appendChild(manual);
      }
      document.querySelectorAll('meta[name="theme-color"][media]').forEach((m) => m.remove());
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

  /* 3. Sticky header scroll-progress hairline, elevation, floating top & % rail */
  function initScrollProgress() {
    const bar = document.querySelector('[data-scroll-progress]');
    const header = document.querySelector('[data-header]');
    const floatBtn = document.querySelector('[data-floating-top]');
    const pctEl = document.querySelector('[data-scroll-pct]');
    if (!bar && !header && !floatBtn && !pctEl) return;

    let ticking = false;
    function update() {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (bar) {
        bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (header) {
        header.classList.toggle('is-scrolled', y > 12);
      }
      if (floatBtn) {
        floatBtn.hidden = y < 560;
      }
      if (pctEl) {
        const showPct = max > 1200 && y > 220;
        pctEl.hidden = !showPct;
        if (showPct) pctEl.textContent = `${Math.round(ratio * 100)}%`;
      }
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
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight + 220) {
            reveal(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px 0px 220px 0px' }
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

  /* 8. Subtle royal golden constellation canvas in Hero (pauses offscreen & on reduced motion) */
  function initHeroCanvas() {
    const canvas = document.querySelector('[data-hero-canvas]');
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let rafId = null;
    let visible = true;
    const particles = [];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles.length = 0;
      const count = w < 640 ? 18 : 34;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.20,
          r: 1.2 + Math.random() * 1.9,
          gold: Math.random() > 0.28,
        });
      }
    }

    function draw() {
      if (!visible) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, w, h);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const lineRgb = isDark ? '224,185,101' : '169,124,40';
      const dotGold = isDark ? 'rgba(242,213,139,0.58)' : 'rgba(169,124,40,0.46)';
      const dotRed = isDark ? 'rgba(255,94,66,0.52)' : 'rgba(180,40,18,0.34)';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d = Math.hypot(dx, dy);
          if (d < 135) {
            const alpha = (1 - d / 135) * (isDark ? 0.16 : 0.14);
            ctx.strokeStyle = `rgba(${lineRgb},${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = p.gold ? dotGold : dotRed;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && rafId === null) draw();
      }).observe(canvas);
    }
    draw();
  }

  /* 9. Subtle 3D perspective tilt on Hero deck cards (no cursor spotlight) */
  function initHeroTilt() {
    if (prefersReducedMotion || !finePointer) return;

    document.querySelectorAll('[data-tilt-card]').forEach((card) => {
      const baseY = card.classList.contains('deck-left')
        ? 8
        : card.classList.contains('deck-right')
        ? -8
        : 0;

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-py * 6).toFixed(2);
        const ry = (px * 8 + baseY * 0.2).toFixed(2);
        card.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* 10. Prevent redundant same-page reloads that abort View Transitions */
  function initSamePageLinks() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link || link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      let targetUrl;
      try {
        targetUrl = new URL(link.href, window.location.href);
      } catch (_) {
        return;
      }
      if (
        targetUrl.origin === window.location.origin &&
        targetUrl.pathname === window.location.pathname &&
        targetUrl.search === window.location.search &&
        !targetUrl.hash
      ) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  }

  /* 11. Live Nashik IST clock in footer */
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

  /* 12. Back to top controls (footer button + floating pill) */
  function initBackToTop() {
    document.querySelectorAll('[data-back-top], [data-floating-top]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    });
  }

  /* 13. Privacy-first session-deduplicated D1 visitor counter (auto-hidden below 500) */
  function initVisitorCounter() {
    const pill = document.querySelector('[data-visitor-counter]');
    const numEl = document.querySelector('[data-visitor-count]');
    if (!pill || !numEl || typeof fetch !== 'function') return;

    function render(data) {
      if (!data || !data.visible || !(Number(data.count) >= Number(data.threshold || 500))) return;
      numEl.textContent = Number(data.count).toLocaleString('en-IN');
      pill.hidden = false;
    }

    const SESSION_KEY = 'rupraj_visit_counted';
    let alreadyCounted = false;
    try {
      alreadyCounted = sessionStorage.getItem(SESSION_KEY) === '1';
    } catch (_) {
      alreadyCounted = false;
    }

    if (alreadyCounted) {
      fetch('/api/visitors', { headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : null))
        .then(render)
        .catch(() => {});
      return;
    }

    fetch('/api/visit', { method: 'POST', headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.ok) {
          try {
            sessionStorage.setItem(SESSION_KEY, '1');
          } catch (_) {}
        }
        render(data);
      })
      .catch(() => {});
  }

  function init() {
    initTheme();
    initScrollProgress();
    initMobileMenu();
    initReveals();
    initMagnetic();
    initHeroCanvas();
    initHeroTilt();
    initProcessTheatre();
    initSamePageLinks();
    initClock();
    initBackToTop();
    initVisitorCounter();
    loadAnalytics();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
