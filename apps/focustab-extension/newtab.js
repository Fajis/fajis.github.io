(() => {
  'use strict';

  const STORAGE_KEY = 'focustab_state_v2';

  const THEMES = [
    {
      name: 'Alpine Aurora',
      bg: 'linear-gradient(180deg, #07111e 0%, #0d2136 52%, #0a1420 100%)',
      particles: 'stars',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="none">
        <defs>
          <radialGradient id="au1" cx="35%" cy="22%" r="48%"><stop offset="0%" stop-color="#34d399" stop-opacity="0.34"/><stop offset="100%" stop-color="#34d399" stop-opacity="0"/></radialGradient>
          <radialGradient id="au2" cx="68%" cy="28%" r="45%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.28"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
        </defs>
        <ellipse class="aurora-blob" cx="500" cy="210" rx="540" ry="210" fill="url(#au1)"/>
        <ellipse class="aurora-blob" cx="980" cy="250" rx="500" ry="190" fill="url(#au2)" style="animation-delay:-7s"/>
        <path d="M0 680 L210 520 L420 630 L690 460 L960 600 L1210 490 L1440 610 L1440 900 L0 900 Z" fill="#0d1b2a" opacity="0.72"/>
        <path d="M0 740 L180 620 L380 710 L620 560 L890 690 L1140 585 L1440 700 L1440 900 L0 900 Z" fill="#08111b" opacity="0.9"/>
      </svg>`
    },
    {
      name: 'Desert Dusk',
      bg: 'linear-gradient(180deg, #1b1224 0%, #3d2138 48%, #1d141c 100%)',
      particles: 'stars',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="none">
        <circle cx="1140" cy="180" r="34" fill="#fde68a" opacity="0.22"/>
        <circle cx="1152" cy="172" r="30" fill="#27172d"/>
        <path d="M0 640 Q360 560 720 635 T1440 610 L1440 900 L0 900 Z" fill="#2a1826" opacity="0.8"/>
        <path d="M0 720 Q420 645 840 720 T1440 690 L1440 900 L0 900 Z" fill="#170d16" opacity="0.95"/>
      </svg>`
    },
    {
      name: 'Midnight Ocean',
      bg: 'linear-gradient(180deg, #07131d 0%, #0f293a 55%, #07141e 100%)',
      particles: 'snow',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="none">
        <radialGradient id="mo1" cx="50%" cy="48%" r="40%"><stop offset="0%" stop-color="#7dd3fc" stop-opacity="0.24"/><stop offset="100%" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient>
        <rect width="1440" height="900" fill="url(#mo1)"/>
        <path d="M0 640 Q240 615 480 640 T960 640 T1440 640 L1440 900 L0 900 Z" fill="#081c28" opacity="0.82"/>
        <path d="M0 715 Q300 695 600 718 T1200 715 T1440 718 L1440 900 L0 900 Z" fill="#051119" opacity="0.95"/>
      </svg>`
    },
    {
      name: 'Emerald Valley',
      bg: 'linear-gradient(180deg, #0a1916 0%, #14322a 54%, #091310 100%)',
      particles: 'fireflies',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="none">
        <path d="M0 610 Q320 510 680 600 T1440 570 L1440 900 L0 900 Z" fill="#0e241e" opacity="0.75"/>
        <path d="M0 700 Q410 610 820 695 T1440 670 L1440 900 L0 900 Z" fill="#081713" opacity="0.92"/>
      </svg>`
    },
    {
      name: 'Cosmic Nebula',
      bg: 'radial-gradient(circle at 28% 25%, #271b42 0%, #131326 52%, #090a12 100%)',
      particles: 'stars',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="none">
        <radialGradient id="neb1" cx="65%" cy="35%" r="45%"><stop offset="0%" stop-color="#818cf8" stop-opacity="0.28"/><stop offset="100%" stop-color="#818cf8" stop-opacity="0"/></radialGradient>
        <ellipse class="aurora-blob" cx="920" cy="320" rx="520" ry="260" fill="url(#neb1)"/>
      </svg>`
    },
    {
      name: 'Obsidian Minimal',
      bg: 'radial-gradient(circle at 50% 0%, #272c36 0%, #14171d 60%, #0c0e12 100%)',
      particles: 'none',
      svg: ''
    }
  ];

  const QUOTES = [
    'Simplicity is about subtracting the obvious and adding the meaningful.',
    'Focus on being productive instead of busy.',
    'Small daily improvements over time lead to stunning results.',
    'Do the most important thing first, every single day.',
    'Clarity precedes mastery.',
    'Discipline is choosing between what you want now and what you want most.',
    'Quiet the mind, and the work becomes effortless.',
    'Start where you are. Use what you have. Do what you can.'
  ];

  const COUNTRIES = [
    'Afghanistan', 'Albania', 'Algeria', 'Argentina', 'Australia', 'Austria',
    'Bahrain', 'Bangladesh', 'Belgium', 'Bosnia and Herzegovina', 'Brazil', 'Brunei',
    'Canada', 'China', 'Denmark', 'Egypt', 'Finland', 'France', 'Germany',
    'Greece', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Italy',
    'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kuwait', 'Lebanon', 'Libya',
    'Malaysia', 'Maldives', 'Morocco', 'Netherlands', 'New Zealand', 'Nigeria',
    'Norway', 'Oman', 'Pakistan', 'Palestine', 'Philippines', 'Poland', 'Portugal',
    'Qatar', 'Russia', 'Saudi Arabia', 'Senegal', 'Singapore', 'Somalia',
    'South Africa', 'South Korea', 'Spain', 'Sudan', 'Sweden', 'Switzerland',
    'Syria', 'Thailand', 'Tunisia', 'Turkey', 'United Arab Emirates',
    'United Kingdom', 'United States', 'Uzbekistan', 'Yemen'
  ];

  const TIMEZONE_FALLBACKS = {
    'Asia/Riyadh': ['Riyadh', 'Saudi Arabia'],
    'Asia/Bahrain': ['Manama', 'Bahrain'],
    'Asia/Dubai': ['Dubai', 'United Arab Emirates'],
    'Asia/Qatar': ['Doha', 'Qatar'],
    'Asia/Kuwait': ['Kuwait City', 'Kuwait'],
    'Asia/Muscat': ['Muscat', 'Oman'],
    'Africa/Cairo': ['Cairo', 'Egypt'],
    'Asia/Amman': ['Amman', 'Jordan'],
    'Asia/Beirut': ['Beirut', 'Lebanon'],
    'Europe/Istanbul': ['Istanbul', 'Turkey'],
    'Europe/London': ['London', 'United Kingdom'],
    'Asia/Karachi': ['Karachi', 'Pakistan'],
    'Asia/Kolkata': ['New Delhi', 'India'],
    'Asia/Dhaka': ['Dhaka', 'Bangladesh'],
    'Asia/Jakarta': ['Jakarta', 'Indonesia'],
    'Asia/Kuala_Lumpur': ['Kuala Lumpur', 'Malaysia'],
    'America/New_York': ['New York', 'United States'],
    'America/Los_Angeles': ['Los Angeles', 'United States'],
    'America/Toronto': ['Toronto', 'Canada']
  };

  const DEFAULTS = {
    guideSeen: false,
    name: 'Friend',
    use24h: true,
    themeIdx: 0,
    customBgUrl: '',
    dim: 28,
    blur: 0,
    quoteIdx: 0,
    focusText: '',
    focusDone: false,
    focusDate: '',
    searchEngine: 'https://www.google.com/search?q=',
    links: [
      { title: 'Google', url: 'https://www.google.com' },
      { title: 'YouTube', url: 'https://www.youtube.com' },
      { title: 'GitHub', url: 'https://github.com' },
      { title: 'ChatGPT', url: 'https://chatgpt.com' }
    ],
    tasks: [],
    prayerCity: '',
    prayerCountry: '',
    prayerMethod: '4',
    prayerCache: null,
    fxFrom: 'USD',
    fxTo: 'USD',
    fxAmount: 100,
    fxShowRate: true,
    fxCache: null,
    goldUnit: 'g',
    goldKarat: '24',
    goldCurrency: 'USD',
    goldCache: null,
    silverCache: null,
    cryptoCoins: ['bitcoin', 'ethereum', 'solana'],
    cryptoCache: null,
    tasksHideDone: false,
    dmBrightness: 100,
    dmContrast: 100,
    dmSepia: 0,
    showWeather: true,
    weatherUnit: 'C',
    weatherCache: null,
    showSearch: true,
    showLinks: true,
    showDate: true,
    showPrayer: true,
    showFocus: true,
    showFx: true,
    showGold: true,
    showCrypto: true,
    showTasks: true,
    showDarkMode: true,
    showQuote: true,
    widgetLayout: {
      tl: ['links', 'search'],
      tr: ['date', 'prayer'],
      bl: ['fx', 'gold'],
      br: ['crypto', 'tasks', 'darkmode']
    }
  };

  let state = { ...DEFAULTS };
  let guideStep = 0;
  let particles = [];
  let ripples = [];
  let particleMode = 'stars';
  let animFrameId = null;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };

  const $ = id => document.getElementById(id);

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadState() {
    return new Promise(resolve => {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        try {
          chrome.storage.local.get(DEFAULTS, data => resolve({ ...DEFAULTS, ...data }));
          return;
        } catch { /* fallback below */ }
      }
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        resolve(raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS });
      } catch {
        resolve({ ...DEFAULTS });
      }
    });
  }

  function saveState() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      try {
        chrome.storage.local.set(state);
      } catch { /* ignore */ }
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore */ }
  }

  /* Interactive Animated Canvas Particles & Parallax */
  function setupParticles(mode) {
    particleMode = mode;
    const canvas = $('bg-canvas');
    const ctx = canvas.getContext('2d');
    const art = $('bg-art');
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    if (!canvas.dataset.bound) {
      window.addEventListener('resize', resize);
      window.addEventListener('mousemove', e => {
        pointer.tx = e.clientX;
        pointer.ty = e.clientY;
        pointer.active = true;
      });
      window.addEventListener('mouseleave', () => {
        pointer.active = false;
      });
      document.addEventListener('click', e => {
        if (e.target.closest('button, a, input, select, .popover, .guide-card, .quote-box, .clock, .editable-name')) return;
        ripples.push({ x: e.clientX, y: e.clientY, r: 4, maxR: 130, alpha: 0.5 });
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
          const spd = 1.2 + Math.random() * 1.4;
          particles.push({
            x: e.clientX,
            y: e.clientY,
            r: 1.6,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            a: 0.85,
            phase: 0,
            temp: 55
          });
        }
      });
      canvas.dataset.bound = '1';
    }
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
    if (mode === 'none') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (art) art.style.transform = 'none';
      return;
    }
    const count = mode === 'stars' ? 80 : 42;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: mode === 'fireflies' ? 1.5 + Math.random() * 2.2 : 0.8 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * (mode === 'fireflies' ? 0.35 : 0.1),
      vy: mode === 'snow' ? 0.2 + Math.random() * 0.28 : (Math.random() - 0.5) * 0.22,
      a: 0.25 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (pointer.active) {
        pointer.x += (pointer.tx - pointer.x) * 0.08;
        pointer.y += (pointer.ty - pointer.y) * 0.08;
        const px = ((pointer.x / canvas.width) - 0.5) * -18;
        const py = ((pointer.y / canvas.height) - 0.5) * -12;
        if (art) art.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(1.04)`;

        const grad = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 160);
        grad.addColorStop(0, mode === 'fireflies' ? 'rgba(110, 231, 183, 0.09)' : 'rgba(147, 197, 253, 0.08)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (art) {
        art.style.transform = 'translate3d(0, 0, 0) scale(1.02)';
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (p.temp !== undefined) {
          p.temp -= 1;
          p.a *= 0.96;
          if (p.temp <= 0) {
            particles.splice(i, 1);
            continue;
          }
        }
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            const force = (130 - dist) / 130;
            p.x += (dx / dist) * force * 0.9;
            p.y += (dy / dist) * force * 0.9;
            ctx.strokeStyle = `rgba(255, 255, 255, ${(force * 0.14).toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }
        }
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.025;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        const alpha = p.a * (0.65 + 0.35 * Math.sin(p.phase));
        ctx.fillStyle = mode === 'fireflies'
          ? `rgba(167, 243, 208, ${alpha.toFixed(2)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 3.2;
        rp.alpha *= 0.94;
        if (rp.r >= rp.maxR || rp.alpha <= 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255, 255, 255, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      animFrameId = requestAnimationFrame(tick);
    };
    tick();
  }

  function renderClockAndGreeting() {
    const now = new Date();
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const suffix = state.use24h ? '' : (h >= 12 ? ' PM' : ' AM');
    if (!state.use24h) h = h % 12 || 12;
    $('clock').textContent = `${state.use24h ? String(h).padStart(2, '0') : h}:${m}${suffix}`;

    const hr = now.getHours();
    $('greeting-prefix').textContent = hr < 12 ? 'Good morning,' : (hr < 17 ? 'Good afternoon,' : 'Good evening,');

    const greg = new Intl.DateTimeFormat('en-US', { weekday: 'short', day: 'numeric', month: 'short' }).format(now);
    let hijri = '';
    try {
      hijri = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'short', year: 'numeric' }).format(now);
    } catch { /* ignore */ }
    $('date-pill').textContent = hijri ? `${greg} · ${hijri}` : greg;
  }

  function renderBackground() {
    const layer = $('bg-layer');
    const art = $('bg-art');
    if (state.customBgUrl) {
      layer.style.backgroundImage = `url("${state.customBgUrl.replace(/"/g, '')}")`;
      art.innerHTML = '';
      $('bg-label').textContent = 'Custom';
      setupParticles('none');
    } else {
      const theme = THEMES[state.themeIdx % THEMES.length];
      layer.style.backgroundImage = theme.bg;
      art.innerHTML = theme.svg;
      $('bg-label').textContent = theme.name;
      setupParticles(theme.particles);
    }
    layer.style.filter = state.blur > 0 ? `blur(${state.blur}px)` : 'none';
    $('bg-dim').style.background = `rgba(10, 12, 16, ${(Number(state.dim) / 100).toFixed(2)})`;
  }

  function renderFocus() {
    const today = todayKey();
    if (state.focusDate && state.focusDate !== today) {
      state.focusText = '';
      state.focusDone = false;
      state.focusDate = today;
      saveState();
    }
    const hasFocus = Boolean(state.focusText);
    $('focus-form').classList.toggle('hidden', hasFocus);
    $('focus-active').classList.toggle('hidden', !hasFocus);
    $('focus-text').textContent = state.focusText;
    $('focus-text').classList.toggle('done', Boolean(state.focusDone));
    $('focus-check').checked = Boolean(state.focusDone);
  }

  function renderLinks() {
    const list = $('links-list');
    list.innerHTML = '';
    state.links.forEach((item, idx) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = item.url;
      a.textContent = item.title;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-btn';
      del.textContent = '×';
      del.addEventListener('click', () => {
        state.links.splice(idx, 1);
        saveState();
        renderLinks();
      });
      li.append(a, del);
      list.appendChild(li);
    });
  }

  function renderTasks() {
    const list = $('tasks-list');
    list.innerHTML = '';
    const pendingCount = state.tasks.filter(t => !t.done).length;
    $('tasks-summary').textContent = pendingCount > 0 ? `Tasks (${pendingCount})` : 'Tasks';
    $('tasks-hide-done').checked = Boolean(state.tasksHideDone);

    state.tasks.forEach((task, idx) => {
      if (state.tasksHideDone && task.done) return;
      const li = document.createElement('li');
      const label = document.createElement('label');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(task.done);
      cb.addEventListener('change', () => {
        state.tasks[idx].done = cb.checked;
        saveState();
        renderTasks();
      });
      const span = document.createElement('span');
      span.textContent = task.text;
      if (task.done) span.classList.add('done');
      label.append(cb, span);

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-btn';
      del.textContent = '×';
      del.addEventListener('click', () => {
        state.tasks.splice(idx, 1);
        saveState();
        renderTasks();
      });
      li.append(label, del);
      list.appendChild(li);
    });
  }

  function applyWidgetLayout() {
    const layout = state.widgetLayout || DEFAULTS.widgetLayout;
    if (layout.dock && layout.dock.length) {
      layout.bl = [...new Set([...(layout.bl || []), ...layout.dock.filter(w => w === 'fx' || w === 'gold')])];
      layout.br = [...new Set([...(layout.br || []), ...layout.dock.filter(w => w !== 'fx' && w !== 'gold')])];
      delete layout.dock;
    }
    const zones = {
      tl: $('zone-tl'),
      tr: $('zone-tr'),
      bl: $('zone-bl'),
      br: $('zone-br')
    };
    const items = {};
    document.querySelectorAll('.widget-item[data-widget]').forEach(el => {
      items[el.dataset.widget] = el;
    });
    for (const [zKey, ids] of Object.entries(layout)) {
      const zoneEl = zones[zKey];
      if (!zoneEl || !Array.isArray(ids)) continue;
      ids.forEach(id => {
        if (items[id]) {
          if (zKey === 'bl') {
            zoneEl.insertBefore(items[id], $('bg-next'));
          } else if (zKey === 'br') {
            zoneEl.insertBefore(items[id], $('open-guide-btn'));
          } else {
            zoneEl.appendChild(items[id]);
          }
          delete items[id];
        }
      });
    }
    Object.values(items).forEach(el => zones.br && zones.br.insertBefore(el, $('open-guide-btn')));
  }

  function setupDragAndDrop() {
    let draggedId = null;
    const allZones = document.querySelectorAll('.drop-zone[data-zone]');

    document.querySelectorAll('.widget-item[data-widget]').forEach(item => {
      item.addEventListener('dragstart', e => {
        if (e.target.closest('input, select')) {
          e.preventDefault();
          return;
        }
        draggedId = item.dataset.widget;
        item.classList.add('dragging');
        closeAllPopovers(null);
        allZones.forEach(z => z.classList.add('drag-active'));
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', draggedId);
      });

      item.addEventListener('dragend', () => {
        item.classList.remove('dragging');
        allZones.forEach(z => z.classList.remove('drag-active', 'drag-over'));
        draggedId = null;
      });
    });

    allZones.forEach(zone => {
      zone.addEventListener('dragover', e => {
        if (!draggedId) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        zone.classList.add('drag-over');
      });

      zone.addEventListener('dragleave', e => {
        if (!zone.contains(e.relatedTarget)) {
          zone.classList.remove('drag-over');
        }
      });

      zone.addEventListener('drop', e => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        const id = draggedId || e.dataTransfer.getData('text/plain');
        const targetZone = zone.dataset.zone;
        if (!id || !targetZone) return;

        const nextLayout = JSON.parse(JSON.stringify(state.widgetLayout || DEFAULTS.widgetLayout));
        for (const key of Object.keys(nextLayout)) {
          nextLayout[key] = (nextLayout[key] || []).filter(w => w !== id);
        }
        if (!nextLayout[targetZone]) nextLayout[targetZone] = [];
        nextLayout[targetZone].push(id);

        state.widgetLayout = nextLayout;
        saveState();
        applyWidgetLayout();
      });
    });
  }

  function renderVisibility() {
    $('search-form').classList.toggle('hidden', !state.showSearch);
    $('links-wrap').classList.toggle('hidden', !state.showLinks);
    $('date-pill').classList.toggle('hidden', !state.showDate);
    $('prayer-wrap').classList.toggle('hidden', !state.showPrayer);
    $('weather-wrap').classList.toggle('hidden', !state.showWeather);
    $('focus-block').classList.toggle('hidden', !state.showFocus);
    $('fx-wrap').classList.toggle('hidden', !state.showFx);
    $('gold-wrap').classList.toggle('hidden', !state.showGold);
    $('crypto-wrap').classList.toggle('hidden', !state.showCrypto);
    $('tasks-wrap').classList.toggle('hidden', !state.showTasks);
    $('darkmode-wrap').classList.toggle('hidden', !state.showDarkMode);
    $('quote-box').classList.toggle('hidden', !state.showQuote);

    document.querySelectorAll('[data-vis]').forEach(cb => {
      cb.checked = Boolean(state[cb.dataset.vis]);
    });
    $('toggle-24h').checked = Boolean(state.use24h);
    $('dim-range').value = state.dim;
    $('blur-range').value = state.blur;
    $('custom-bg-url').value = state.customBgUrl && !state.customBgUrl.startsWith('data:') ? state.customBgUrl : '';
  }

  /* Weather in Center */
  const WMO_TEXT = {
    0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Cloudy',
    45: 'Fog', 48: 'Fog', 51: 'Drizzle', 61: 'Rain', 63: 'Rain', 65: 'Heavy rain',
    71: 'Snow', 80: 'Showers', 95: 'Thunderstorm'
  };

  function renderWeather() {
    $('weather-unit').value = state.weatherUnit || 'C';
    const w = state.weatherCache;
    if (!w || w.tempC === undefined) {
      $('weather-summary').textContent = state.prayerCity ? `${state.prayerCity} · --°` : 'Set city for weather';
      $('weather-detail').textContent = 'Unavailable offline';
      return;
    }
    const isF = state.weatherUnit === 'F';
    const temp = isF ? Math.round((w.tempC * 9) / 5 + 32) : Math.round(w.tempC);
    const unit = isF ? '°F' : '°C';
    const desc = WMO_TEXT[w.code] || 'Clear';
    $('weather-summary').textContent = `${temp}${unit} · ${desc} · ${w.city}`;
    $('weather-detail').textContent = `${w.city}: ${temp}${unit}, ${desc}`;
  }

  async function fetchWeather(force) {
    const city = state.prayerCity;
    if (!city) {
      renderWeather();
      return;
    }
    const now = Date.now();
    if (!force && state.weatherCache && state.weatherCache.city === city && now - state.weatherCache.ts < 1800000) {
      renderWeather();
      return;
    }
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
      if (geoRes.ok) {
        const geo = await geoRes.json();
        const place = geo && geo.results && geo.results[0];
        if (place) {
          const wRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,weather_code`);
          if (wRes.ok) {
            const wJson = await wRes.json();
            if (wJson && wJson.current) {
              state.weatherCache = {
                ts: now,
                city,
                tempC: wJson.current.temperature_2m,
                code: wJson.current.weather_code
              };
              saveState();
            }
          }
        }
      }
    } catch { /* offline */ }
    renderWeather();
  }

  /* FX & Gold */
  function renderFxAndGold() {
    $('fx-from').value = state.fxFrom;
    $('fx-to').value = state.fxTo;
    $('fx-amount').value = state.fxAmount;
    $('fx-show-rate').checked = state.fxShowRate !== false;

    if (state.fxCache && state.fxCache.rates) {
      const rFrom = state.fxCache.rates[state.fxFrom] || 1;
      const rTo = state.fxCache.rates[state.fxTo] || 1;
      const rate = rTo / rFrom;
      const amt = Number(state.fxAmount) || 0;
      const converted = amt * rate;
      $('fx-result').textContent = `1 ${state.fxFrom} = ${rate.toFixed(2)} ${state.fxTo}`;
      $('fx-sub').textContent = `${amt} ${state.fxFrom} = ${converted.toFixed(2)} ${state.fxTo}`;
      $('fx-summary').textContent = state.fxShowRate !== false
        ? `${state.fxFrom} → ${state.fxTo}`
        : 'FX';
    } else {
      $('fx-result').textContent = 'Unavailable offline';
      $('fx-sub').textContent = '--';
      $('fx-summary').textContent = 'FX';
    }

    $('gold-unit').value = state.goldUnit || 'g';
    $('gold-karat').value = state.goldKarat || '24';
    $('gold-currency').value = state.goldCurrency || 'USD';

    const curRate = (state.fxCache && state.fxCache.rates && state.fxCache.rates[state.goldCurrency]) || 1;
    const divUnit = state.goldUnit === 'g' ? 31.1034768 : 1;
    const karatRatio = (Number(state.goldKarat) || 24) / 24;

    if (state.goldCache && state.goldCache.price) {
      const gPrice = (Number(state.goldCache.price) / divUnit) * karatRatio * curRate;
      $('gold-box').textContent = `${state.goldKarat}K Gold (${state.goldUnit}): ${gPrice.toFixed(2)} ${state.goldCurrency}`;
      $('gold-summary').textContent = `Gold ${gPrice.toFixed(0)} ${state.goldCurrency}/${state.goldUnit}`;
    } else {
      $('gold-box').textContent = 'Gold: Unavailable';
      $('gold-summary').textContent = 'Gold';
    }

    if (state.silverCache && state.silverCache.price) {
      const sPrice = (Number(state.silverCache.price) / divUnit) * curRate;
      $('silver-box').textContent = `Silver (${state.goldUnit}): ${sPrice.toFixed(2)} ${state.goldCurrency}`;
    }
  }

  async function fetchFxAndGold(force) {
    const now = Date.now();
    if (force || !state.fxCache || now - state.fxCache.ts >= 3600000) {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        if (res.ok) {
          const json = await res.json();
          if (json && json.rates) {
            state.fxCache = { ts: now, rates: json.rates };
            saveState();
          }
        }
      } catch { /* offline fallback */ }
    }

    if (force || !state.goldCache || now - state.goldCache.ts >= 3600000) {
      try {
        const res = await fetch('https://api.gold-api.com/price/XAU');
        if (res.ok) {
          const json = await res.json();
          if (json && json.price) {
            state.goldCache = { ts: now, price: json.price };
            saveState();
          }
        }
      } catch { /* offline fallback */ }
    }

    if (force || !state.silverCache || now - state.silverCache.ts >= 3600000) {
      try {
        const res = await fetch('https://api.gold-api.com/price/XAG');
        if (res.ok) {
          const json = await res.json();
          if (json && json.price) {
            state.silverCache = { ts: now, price: json.price };
            saveState();
          }
        }
      } catch { /* offline fallback */ }
    }
    renderFxAndGold();
  }

  /* Crypto */
  function renderCrypto() {
    const list = $('crypto-list');
    list.innerHTML = '';
    const active = state.cryptoCoins || ['bitcoin', 'ethereum', 'solana'];
    document.querySelectorAll('[data-coin]').forEach(cb => {
      cb.checked = active.includes(cb.dataset.coin);
    });

    const data = state.cryptoCache && state.cryptoCache.data;
    if (!data) {
      $('crypto-summary').textContent = 'Crypto';
      return;
    }
    const coins = [
      { id: 'bitcoin', sym: 'BTC' },
      { id: 'ethereum', sym: 'ETH' },
      { id: 'solana', sym: 'SOL' },
      { id: 'ripple', sym: 'XRP' }
    ].filter(c => active.includes(c.id));

    const first = coins[0] && data[coins[0].id];
    $('crypto-summary').textContent = first
      ? `${coins[0].sym} $${Number(first.usd).toLocaleString()}`
      : 'Crypto';

    coins.forEach(c => {
      const info = data[c.id];
      if (!info) return;
      const li = document.createElement('li');
      const left = document.createElement('span');
      left.textContent = c.sym;
      const right = document.createElement('span');
      const chg = info.usd_24h_change ? ` (${info.usd_24h_change >= 0 ? '+' : ''}${info.usd_24h_change.toFixed(1)}%)` : '';
      right.textContent = `$${Number(info.usd).toLocaleString()}${chg}`;
      li.append(left, right);
      list.appendChild(li);
    });
  }

  async function fetchCrypto(force) {
    const now = Date.now();
    if (!force && state.cryptoCache && now - state.cryptoCache.ts < 300000) {
      renderCrypto();
      return;
    }
    try {
      const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,ripple&vs_currencies=usd&include_24hr_change=true');
      if (res.ok) {
        const json = await res.json();
        state.cryptoCache = { ts: now, data: json };
        saveState();
      }
    } catch { /* offline fallback */ }
    renderCrypto();
  }

  /* Prayer Times */
  function parseMinutes(hhmm) {
    const clean = String(hhmm || '').split(' ')[0];
    const [h, m] = clean.split(':').map(Number);
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
  }

  function setCountrySelectValue(sel, country) {
    if (!sel || !country) return;
    const norm = country.trim().toLowerCase();
    const match = Array.from(sel.options).find(o => o.value.toLowerCase() === norm);
    if (match) {
      sel.value = match.value;
    } else {
      const opt = document.createElement('option');
      opt.value = country.trim();
      opt.textContent = country.trim();
      sel.appendChild(opt);
      sel.value = opt.value;
    }
  }

  function populateCountrySelects() {
    [$('prayer-country'), $('guide-country')].forEach(sel => {
      if (!sel) return;
      sel.innerHTML = '';
      COUNTRIES.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        sel.appendChild(opt);
      });
    });
  }

  function syncLocationInputs() {
    $('prayer-city').value = state.prayerCity;
    $('guide-city').value = state.prayerCity;
    setCountrySelectValue($('prayer-country'), state.prayerCountry);
    setCountrySelectValue($('guide-country'), state.prayerCountry);
  }

  const COUNTRY_CURRENCY = {
    'Bahrain': 'BHD',
    'Saudi Arabia': 'SAR',
    'United Arab Emirates': 'AED',
    'United Kingdom': 'GBP',
    'India': 'INR',
    'Germany': 'EUR',
    'France': 'EUR',
    'Italy': 'EUR',
    'Spain': 'EUR',
    'Netherlands': 'EUR'
  };

  async function detectLocation(useGeo, statusId) {
    const statusEl = statusId ? $(statusId) : null;
    if (statusEl) statusEl.textContent = 'Checking your location...';

    let city = '';
    let country = '';

    if (useGeo && typeof navigator !== 'undefined' && navigator.geolocation) {
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 6000, maximumAge: 300000 });
        });
        const { latitude, longitude } = pos.coords;
        const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
        if (res.ok) {
          const data = await res.json();
          city = data.city || data.locality || data.principalSubdivision || '';
          country = data.countryName || '';
        }
      } catch { /* fallback to IP */ }
    }

    if (!city || !country) {
      try {
        const res = await fetch('https://ipapi.co/json/');
        if (res.ok) {
          const data = await res.json();
          city = city || data.city || '';
          country = country || data.country_name || '';
        }
      } catch { /* fallback to timezone */ }
    }

    if (!city || !country) {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (TIMEZONE_FALLBACKS[tz]) {
          [city, country] = TIMEZONE_FALLBACKS[tz];
        }
      } catch { /* ignore */ }
    }

    if (city && country) {
      state.prayerCity = city;
      state.prayerCountry = country;
      if (COUNTRY_CURRENCY[country] && state.fxTo === 'USD' && state.goldCurrency === 'USD') {
        state.fxTo = COUNTRY_CURRENCY[country];
        state.goldCurrency = COUNTRY_CURRENCY[country];
      }
      saveState();
      syncLocationInputs();
      renderFxAndGold();
      fetchPrayerTimes(true);
      fetchWeather(true);
      if (statusEl) statusEl.textContent = `Saved: ${city}, ${country}`;
    } else if (statusEl) {
      statusEl.textContent = 'Could not detect automatically — please pick your country.';
    }
  }

  function renderPrayerUI() {
    const cache = state.prayerCache;
    syncLocationInputs();
    $('prayer-location-label').textContent = state.prayerCity || 'Prayer Times';

    const list = $('prayer-list');
    list.innerHTML = '';
    if (!cache || !cache.timings) {
      $('prayer-summary').textContent = 'Prayer: Set city';
      return;
    }

    const keys = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    let nextName = null;
    let diffMins = null;

    for (const k of keys) {
      const mins = parseMinutes(cache.timings[k]);
      if (mins !== null && mins > nowMins) {
        nextName = k;
        diffMins = mins - nowMins;
        break;
      }
    }
    if (!nextName) {
      const fajr = parseMinutes(cache.timings.Fajr);
      if (fajr !== null) {
        nextName = 'Fajr';
        diffMins = (24 * 60 - nowMins) + fajr;
      }
    }

    if (nextName && diffMins !== null) {
      const h = Math.floor(diffMins / 60);
      const m = diffMins % 60;
      $('prayer-summary').textContent = h > 0 ? `${nextName} in ${h}h ${m}m` : `${nextName} in ${m}m`;
    }

    keys.forEach(k => {
      const li = document.createElement('li');
      if (k === nextName) li.classList.add('next-prayer');
      const nameSpan = document.createElement('span');
      nameSpan.textContent = k;
      const timeSpan = document.createElement('span');
      timeSpan.textContent = String(cache.timings[k] || '--:--').split(' ')[0];
      li.append(nameSpan, timeSpan);
      list.appendChild(li);
    });
  }

  async function fetchPrayerTimes(force) {
    const today = todayKey();
    const method = state.prayerMethod || '4';
    if (!force && state.prayerCache && state.prayerCache.date === today && state.prayerCache.city === state.prayerCity && state.prayerCache.country === state.prayerCountry && state.prayerCache.method === method) {
      renderPrayerUI();
      return;
    }
    if (!state.prayerCity || !state.prayerCountry) {
      renderPrayerUI();
      return;
    }
    try {
      const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(state.prayerCity)}&country=${encodeURIComponent(state.prayerCountry)}&method=${encodeURIComponent(method)}`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        if (json && json.data && json.data.timings) {
          state.prayerCache = { date: today, city: state.prayerCity, country: state.prayerCountry, method, timings: json.data.timings };
          saveState();
        }
      }
    } catch { /* offline */ }
    renderPrayerUI();
  }

  function renderDarkModeFilter() {
    const b = state.dmBrightness ?? 100;
    const c = state.dmContrast ?? 100;
    const s = state.dmSepia ?? 0;
    document.documentElement.style.filter = (b === 100 && c === 100 && s === 0)
      ? ''
      : `brightness(${b}%) contrast(${c}%) sepia(${s}%)`;
    $('dm-brightness').value = b;
    $('dm-contrast').value = c;
    $('dm-sepia').value = s;
    $('dm-b-val').textContent = b;
    $('dm-c-val').textContent = c;
    $('dm-s-val').textContent = s;
  }

  /* Non-modal Floating Guide Strip */
  function renderGuideThemes() {
    const wrap = $('guide-themes');
    wrap.innerHTML = '';
    THEMES.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'guide-swatch' + (state.themeIdx === idx && !state.customBgUrl ? ' active' : '');
      btn.style.background = t.bg;
      btn.textContent = t.name;
      btn.addEventListener('click', () => {
        state.customBgUrl = '';
        state.themeIdx = idx;
        saveState();
        renderBackground();
        renderGuideThemes();
      });
      wrap.appendChild(btn);
    });
  }

  function showGuideStep(step) {
    guideStep = Math.max(0, Math.min(3, step));
    document.querySelectorAll('.guide-tab').forEach(el => {
      el.classList.toggle('active', Number(el.dataset.tab) === guideStep);
    });
    document.querySelectorAll('.guide-pane').forEach(el => {
      el.classList.toggle('hidden', Number(el.dataset.pane) !== guideStep);
    });
  }

  function openGuide() {
    $('guide-name').value = state.name === 'Friend' ? '' : state.name;
    $('guide-24h').checked = Boolean(state.use24h);
    syncLocationInputs();
    $('guide-detect-status').textContent = '';
    renderGuideThemes();
    showGuideStep(0);
    $('guide-strip').classList.remove('hidden');
  }

  function finishGuide() {
    const nameVal = $('guide-name').value.trim();
    if (nameVal) {
      state.name = nameVal;
      $('greeting-name').textContent = nameVal;
    }
    state.use24h = $('guide-24h').checked;
    state.prayerCity = $('guide-city').value.trim() || state.prayerCity;
    state.prayerCountry = $('guide-country').value || state.prayerCountry;
    state.guideSeen = true;
    saveState();
    $('guide-strip').classList.add('hidden');
    syncLocationInputs();
    renderClockAndGreeting();
    renderVisibility();
    fetchPrayerTimes(true);
  }

  /* Popovers & Events */
  function closeAllPopovers(exceptId) {
    document.querySelectorAll('.popover').forEach(p => {
      if (p.id !== exceptId) p.classList.add('hidden');
    });
  }

  function togglePopover(btnId, popId) {
    $(btnId).addEventListener('click', e => {
      e.stopPropagation();
      const pop = $(popId);
      const willOpen = pop.classList.contains('hidden');
      closeAllPopovers(popId);
      pop.classList.toggle('hidden', !willOpen);
    });
  }

  function bindEvents() {
    togglePopover('links-btn', 'links-popover');
    togglePopover('prayer-btn', 'prayer-popover');
    togglePopover('weather-btn', 'weather-popover');
    togglePopover('settings-btn', 'settings-popover');

    $('weather-unit').addEventListener('change', () => {
      state.weatherUnit = $('weather-unit').value;
      saveState();
      renderWeather();
    });
    $('weather-refresh').addEventListener('click', () => fetchWeather(true));

    document.querySelectorAll('.widget-gear-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const panel = $(btn.dataset.gear);
        if (panel) panel.classList.toggle('hidden');
      });
    });
    document.querySelectorAll('.widget-flip-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const card = btn.closest('.widget-card');
        if (card) card.classList.toggle('flipped');
      });
    });

    document.addEventListener('click', e => {
      if (!e.target.closest('.popover-anchor')) closeAllPopovers(null);
    });

    $('clock').addEventListener('click', () => {
      state.use24h = !state.use24h;
      saveState();
      renderClockAndGreeting();
      renderVisibility();
    });

    $('greeting-name').addEventListener('blur', () => {
      const val = $('greeting-name').textContent.trim() || 'Friend';
      $('greeting-name').textContent = val;
      state.name = val;
      saveState();
    });
    $('greeting-name').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        $('greeting-name').blur();
      }
    });

    $('focus-form').addEventListener('submit', e => {
      e.preventDefault();
      const val = $('focus-input').value.trim();
      if (!val) return;
      state.focusText = val;
      state.focusDone = false;
      state.focusDate = todayKey();
      $('focus-input').value = '';
      saveState();
      renderFocus();
    });

    $('focus-check').addEventListener('change', () => {
      state.focusDone = $('focus-check').checked;
      saveState();
      renderFocus();
    });

    $('focus-clear').addEventListener('click', e => {
      e.preventDefault();
      state.focusText = '';
      state.focusDone = false;
      saveState();
      renderFocus();
    });

    $('search-engine').addEventListener('change', () => {
      state.searchEngine = $('search-engine').value;
      saveState();
    });

    $('search-form').addEventListener('submit', e => {
      e.preventDefault();
      const q = $('search-input').value.trim();
      if (!q) return;
      location.href = `${$('search-engine').value}${encodeURIComponent(q)}`;
    });

    $('add-link-toggle').addEventListener('click', () => $('add-link-form').classList.toggle('hidden'));
    $('add-link-form').addEventListener('submit', e => {
      e.preventDefault();
      const title = $('link-title').value.trim();
      const url = $('link-url').value.trim();
      if (!title || !url) return;
      state.links.push({ title, url });
      $('link-title').value = '';
      $('link-url').value = '';
      $('add-link-form').classList.add('hidden');
      saveState();
      renderLinks();
    });

    $('fx-amount').addEventListener('input', () => {
      state.fxAmount = Number($('fx-amount').value) || 0;
      saveState();
      renderFxAndGold();
    });
    $('fx-from').addEventListener('change', () => {
      state.fxFrom = $('fx-from').value;
      saveState();
      renderFxAndGold();
    });
    $('fx-to').addEventListener('change', () => {
      state.fxTo = $('fx-to').value;
      saveState();
      renderFxAndGold();
    });
    $('fx-show-rate').addEventListener('change', () => {
      state.fxShowRate = $('fx-show-rate').checked;
      saveState();
      renderFxAndGold();
    });
    $('fx-refresh').addEventListener('click', () => fetchFxAndGold(true));
    $('gold-refresh').addEventListener('click', () => fetchFxAndGold(true));
    $('gold-unit').addEventListener('change', () => {
      state.goldUnit = $('gold-unit').value;
      saveState();
      renderFxAndGold();
    });
    $('gold-karat').addEventListener('change', () => {
      state.goldKarat = $('gold-karat').value;
      saveState();
      renderFxAndGold();
    });
    $('gold-currency').addEventListener('change', () => {
      state.goldCurrency = $('gold-currency').value;
      saveState();
      renderFxAndGold();
    });
    document.querySelectorAll('[data-coin]').forEach(cb => {
      cb.addEventListener('change', () => {
        const list = Array.from(document.querySelectorAll('[data-coin]:checked')).map(el => el.dataset.coin);
        state.cryptoCoins = list.length ? list : ['bitcoin'];
        saveState();
        renderCrypto();
      });
    });
    $('crypto-refresh').addEventListener('click', () => fetchCrypto(true));
    $('tasks-hide-done').addEventListener('change', () => {
      state.tasksHideDone = $('tasks-hide-done').checked;
      saveState();
      renderTasks();
    });

    $('task-form').addEventListener('submit', e => {
      e.preventDefault();
      const text = $('task-input').value.trim();
      if (!text) return;
      state.tasks.push({ text, done: false });
      $('task-input').value = '';
      saveState();
      renderTasks();
    });
    $('tasks-clear-done').addEventListener('click', () => {
      state.tasks = state.tasks.filter(t => !t.done);
      saveState();
      renderTasks();
    });

    $('bg-next').addEventListener('click', () => {
      state.customBgUrl = '';
      state.themeIdx = (state.themeIdx + 1) % THEMES.length;
      saveState();
      renderBackground();
      renderVisibility();
    });

    $('quote-box').addEventListener('click', () => {
      state.quoteIdx = (state.quoteIdx + 1) % QUOTES.length;
      saveState();
      $('quote-text').textContent = `“${QUOTES[state.quoteIdx]}”`;
    });

    $('prayer-method').value = state.prayerMethod || '4';
    $('prayer-save').addEventListener('click', () => {
      state.prayerCity = $('prayer-city').value.trim() || 'Riyadh';
      state.prayerCountry = $('prayer-country').value || 'Saudi Arabia';
      state.prayerMethod = $('prayer-method').value || '4';
      saveState();
      syncLocationInputs();
      fetchPrayerTimes(true);
    });
    $('prayer-detect').addEventListener('click', () => detectLocation(true, 'prayer-detect-status'));
    $('guide-detect').addEventListener('click', () => detectLocation(true, 'guide-detect-status'));
    $('prayer-refresh').addEventListener('click', () => fetchPrayerTimes(true));

    document.querySelectorAll('[data-vis]').forEach(cb => {
      cb.addEventListener('change', () => {
        state[cb.dataset.vis] = cb.checked;
        saveState();
        renderVisibility();
      });
    });

    $('toggle-24h').addEventListener('change', () => {
      state.use24h = $('toggle-24h').checked;
      saveState();
      renderClockAndGreeting();
    });

    $('dim-range').addEventListener('input', () => {
      state.dim = Number($('dim-range').value);
      saveState();
      renderBackground();
    });

    $('blur-range').addEventListener('input', () => {
      state.blur = Number($('blur-range').value);
      saveState();
      renderBackground();
    });

    $('apply-bg-url').addEventListener('click', () => {
      state.customBgUrl = $('custom-bg-url').value.trim();
      saveState();
      renderBackground();
    });

    $('custom-bg-file').addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.customBgUrl = String(reader.result || '');
        saveState();
        renderBackground();
      };
      reader.readAsDataURL(file);
    });

    $('dm-brightness').addEventListener('input', () => {
      state.dmBrightness = Number($('dm-brightness').value);
      saveState();
      renderDarkModeFilter();
    });
    $('dm-contrast').addEventListener('input', () => {
      state.dmContrast = Number($('dm-contrast').value);
      saveState();
      renderDarkModeFilter();
    });
    $('dm-sepia').addEventListener('input', () => {
      state.dmSepia = Number($('dm-sepia').value);
      saveState();
      renderDarkModeFilter();
    });
    $('dm-reset').addEventListener('click', () => {
      state.dmBrightness = 100;
      state.dmContrast = 100;
      state.dmSepia = 0;
      saveState();
      renderDarkModeFilter();
    });

    $('open-guide-btn').addEventListener('click', () => {
      if ($('guide-strip').classList.contains('hidden')) openGuide();
      else $('guide-strip').classList.add('hidden');
    });
    document.querySelectorAll('.guide-tab').forEach(btn => {
      btn.addEventListener('click', () => showGuideStep(Number(btn.dataset.tab)));
    });
    $('guide-name').addEventListener('input', () => {
      const val = $('guide-name').value.trim() || 'Friend';
      state.name = val;
      $('greeting-name').textContent = val;
      saveState();
    });
    $('guide-24h').addEventListener('change', () => {
      state.use24h = $('guide-24h').checked;
      saveState();
      renderClockAndGreeting();
      renderVisibility();
    });
    $('guide-done').addEventListener('click', finishGuide);
    $('reset-layout-btn').addEventListener('click', () => {
      state.widgetLayout = JSON.parse(JSON.stringify(DEFAULTS.widgetLayout));
      saveState();
      applyWidgetLayout();
    });
  }

  async function init() {
    populateCountrySelects();
    state = await loadState();
    $('greeting-name').textContent = state.name || 'Friend';
    $('search-engine').value = state.searchEngine || DEFAULTS.searchEngine;
    $('quote-text').textContent = `“${QUOTES[state.quoteIdx % QUOTES.length]}”`;

    renderClockAndGreeting();
    renderBackground();
    renderDarkModeFilter();
    renderFocus();
    renderLinks();
    renderTasks();
    applyWidgetLayout();
    renderVisibility();
    setupDragAndDrop();
    renderPrayerUI();
    renderWeather();
    renderFxAndGold();
    renderCrypto();
    bindEvents();

    if (!state.prayerCity || !state.prayerCountry) {
      detectLocation(false, !state.guideSeen ? 'guide-detect-status' : 'prayer-detect-status');
    } else {
      fetchPrayerTimes(false);
      fetchWeather(false);
    }
    if (!state.guideSeen) {
      openGuide();
    }
    fetchFxAndGold(false);
    fetchCrypto(false);

    setInterval(() => {
      renderClockAndGreeting();
      renderPrayerUI();
    }, 15000);
  }

  init();
})();
