(() => {
  const USERNAME = 'nancy-abduallh';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Ambient particle constellation canvas */
  const canvas = document.getElementById('bg-canvas');
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    let w, h, pts;
    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(68, Math.floor((w * h) / 22000));
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.5,
      }));
    };
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.fillStyle = 'rgba(148, 210, 255, 0.45)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dist / 130) * 0.14})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(tick);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(tick);
  }

  /* 2. Global ambient cursor spotlight + per-card spotlight */
  const cursorGlow = document.getElementById('cursor-glow');
  if (cursorGlow && !reducedMotion) {
    document.addEventListener('pointermove', (e) => {
      cursorGlow.style.opacity = '1';
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    }, { passive: true });
  }
  document.querySelectorAll('.glass-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* 3. Interactive 3D tilt on hero HUD */
  const hud = document.getElementById('hud-tilt');
  if (hud && !reducedMotion) {
    hud.addEventListener('pointermove', (e) => {
      const r = hud.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      hud.style.transform = `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg)`;
    });
    hud.addEventListener('pointerleave', () => {
      hud.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    });
  }

  /* 4. Rotating typed role */
  const roleEl = document.getElementById('typed-role');
  const roles = [
    'TypeScript & Next.js Engineer',
    'Full-Stack Laravel Architect',
    'Applied AI & ML Engineer',
    '3D Web & Interactive Builder',
  ];
  if (roleEl && !reducedMotion) {
    let ri = 0, ci = roles[0].length, deleting = true;
    const step = () => {
      const target = roles[ri];
      if (!deleting) {
        ci++;
        roleEl.textContent = target.slice(0, ci);
        if (ci === target.length) { deleting = true; return setTimeout(step, 1800); }
        return setTimeout(step, 48);
      }
      ci--;
      roleEl.textContent = target.slice(0, ci);
      if (ci === 0) { deleting = false; ri = (ri + 1) % roles.length; return setTimeout(step, 260); }
      setTimeout(step, 28);
    };
    setTimeout(step, 2000);
  }

  /* 5. Mobile menu toggle */
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const open = mobileMenu.hasAttribute('hidden');
      mobileMenu.toggleAttribute('hidden', !open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        mobileMenu.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      })
    );
  }

  /* 6. Progressive scroll reveal + KPI count-up */
  const runCount = (scope) => {
    scope.querySelectorAll('[data-count]').forEach((el) => {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      const end = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const t0 = performance.now();
      const dur = 900;
      const anim = (now) => {
        if (el.dataset.live) return;
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.round(end * eased)}${suffix}`;
        if (p < 1) requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
    });
  };

  if ('IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          runCount(entry.target);
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll('.reveal').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.96) {
        el.classList.add('will-reveal');
        io.observe(el);
      } else {
        runCount(el);
      }
    });
  } else {
    document.querySelectorAll('.reveal').forEach(runCount);
  }

  /* 7. Project filter buttons */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projCards = document.querySelectorAll('.proj-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      projCards.forEach((card) => {
        const tags = (card.dataset.tags || '').split(/\s+/);
        card.classList.toggle('is-hidden', f !== 'all' && !tags.includes(f));
      });
    });
  });

  /* 8. Copy email button with toast */
  const copyBtn = document.getElementById('copy-email');
  const toast = document.getElementById('toast');
  if (copyBtn && toast) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copyBtn.dataset.email);
        toast.textContent = 'Copied: ' + copyBtn.dataset.email;
      } catch {
        toast.textContent = copyBtn.dataset.email;
      }
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2400);
    });
  }

  /* 9. Live GitHub API hydration (graceful static fallback) */
  const fallbackRepos = [
    { name: 'saud_tourism_platform', description: 'Full-stack luxury travel & experiences platform built with Next.js 16, React 19, TypeScript, Express, Prisma, MySQL, and Capacitor.', language: 'TypeScript', html_url: 'https://github.com/nancy-abduallh/saud_tourism_platform' },
    { name: 'My-Portfolio', description: 'Personal developer portfolio showcasing full-stack web, 3D, e-commerce, and applied AI projects.', language: 'CSS', html_url: 'https://github.com/nancy-abduallh/My-Portfolio' },
    { name: 'DB-Question-Bank', description: 'Interactive database concepts revision and question-bank web application.', language: 'JavaScript', html_url: 'https://github.com/nancy-abduallh/DB-Question-Bank' },
    { name: 'Pharaohs-project', description: 'Interactive 360-degree Virtual Pharaohs Museum built with React, TypeScript & Three.js.', language: 'TypeScript', html_url: 'https://github.com/nancy-abduallh/Pharaohs-project' },
    { name: 'DEPI_GP', description: 'Synthetic-data-augmented IEEE-CIS fraud detection pipeline using TVAE, XGBoost & SHAP.', language: 'Jupyter Notebook', html_url: 'https://github.com/nancy-abduallh/DEPI_GP' },
    { name: 'eduplay-ai', description: 'AI-powered educational YouTube playlist discovery platform built with Laravel 11 & Gemini API.', language: 'Blade', html_url: 'https://github.com/nancy-abduallh/eduplay-ai' },
  ];

  const langColors = {
    TypeScript: '#3178c6', JavaScript: '#f7df1e', PHP: '#777bb4', Blade: '#f7523f',
    Python: '#3572a5', Dart: '#00b4ab', HTML: '#e34c26', CSS: '#663399',
    'Jupyter Notebook': '#da5b0b',
  };

  function renderRepos(list) {
    const grid = document.getElementById('live-repos-grid');
    if (!grid) return;
    grid.innerHTML = '';
    list.slice(0, 6).forEach((r) => {
      const a = document.createElement('a');
      a.className = 'mini-repo';
      a.href = r.html_url;
      a.target = '_blank';
      a.rel = 'noreferrer';
      const title = document.createElement('strong');
      title.textContent = r.name;
      const desc = document.createElement('p');
      desc.textContent = r.description || 'Public repository by Nancy Abdullah Fathy.';
      const meta = document.createElement('div');
      meta.className = 'mini-repo-meta';
      if (r.language) {
        const dot = document.createElement('span');
        dot.style.cssText = `width:8px;height:8px;border-radius:50%;background:${langColors[r.language] || '#94a3b8'};display:inline-block;`;
        meta.appendChild(dot);
        const lang = document.createElement('span');
        lang.textContent = r.language;
        meta.appendChild(lang);
      }
      if (r.forks_count > 0) {
        const fk = document.createElement('span');
        fk.textContent = `⑂ ${r.forks_count}`;
        meta.appendChild(fk);
      }
      const go = document.createElement('span');
      go.style.marginLeft = 'auto';
      go.style.color = '#22d3ee';
      go.textContent = '↗';
      meta.appendChild(go);
      a.append(title, desc, meta);
      grid.appendChild(a);
    });
  }

  fetch(`https://api.github.com/users/${USERNAME}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((u) => {
      if (!u) return;
      const hudRepos = document.getElementById('hud-repos');
      const kpiRepos = document.getElementById('kpi-repos');
      if (hudRepos && typeof u.public_repos === 'number') hudRepos.textContent = `${u.public_repos}`;
      if (kpiRepos && typeof u.public_repos === 'number') {
        kpiRepos.dataset.live = '1';
        kpiRepos.dataset.count = String(u.public_repos);
        kpiRepos.dataset.suffix = '';
        kpiRepos.textContent = String(u.public_repos);
      }
    })
    .catch(() => {});

  fetch(`https://api.github.com/users/${USERNAME}/repos?sort=pushed&per_page=10`)
    .then((r) => (r.ok ? r.json() : null))
    .then((repos) => {
      if (!Array.isArray(repos)) return renderRepos(fallbackRepos);
      const filtered = repos.filter(
        (r) => !r.fork && r.name !== USERNAME && r.name !== `${USERNAME}.github.io`
      );
      renderRepos(filtered.length ? filtered : fallbackRepos);
    })
    .catch(() => renderRepos(fallbackRepos));
})();
