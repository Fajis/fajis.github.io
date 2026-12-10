(() => {
  'use strict';

  const STORAGE_KEY = 'focustab_state_v2';

  const THEMES = [
    {
      name: 'Daily Wallpaper',
      type: 'daily',
      bg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      particles: 'none',
      svg: ''
    },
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
    wallpaperIdx: 0,
    wallpaperCache: null,
    favoriteWallpapers: [],
    favoriteQuotes: [],
    customBgUrl: '',
    dim: 28,
    blur: 0,
    quoteIdx: 0,
    quoteCache: null,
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
    prayerCity: '',
    prayerCountry: '',
    prayerMethod: '4',
    prayerCache: null,
    fxFrom: 'USD',
    fxTo: 'USD',
    fxShowRate: true,
    fxCache: null,
    goldUnit: 'g',
    goldKarat: '24',
    goldCurrency: 'USD',
    goldCache: null,
    cryptoCoin: 'bitcoin',
    cryptoCache: null,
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
    showQuote: true,
    pillOrder: ['fx', 'gold', 'crypto']
  };

  let state = { ...DEFAULTS };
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
    const timeStr = `${state.use24h ? String(h).padStart(2, '0') : h}:${m}`;
    $('clock').innerHTML = suffix ? `${timeStr}<span class="clock-ampm">${suffix.trim()}</span>` : timeStr;

    const hr = now.getHours();
    $('greeting-prefix').textContent = hr < 12 ? 'Good morning,' : (hr < 17 ? 'Good afternoon,' : 'Good evening,');

    const greg = new Intl.DateTimeFormat('en-US', { weekday: 'short', day: 'numeric', month: 'short' }).format(now);
    let hijri = '';
    try {
      hijri = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'short', year: 'numeric' }).format(now);
    } catch { /* ignore */ }
    $('date-pill').textContent = hijri ? `${greg} · ${hijri}` : greg;
  }

  async function fetchDailyWallpaper(force, randomBatch) {
    const today = todayKey();
    if (!force && state.wallpaperCache && state.wallpaperCache.date === today && state.wallpaperCache.src === 'wikimedia' && Array.isArray(state.wallpaperCache.photos) && state.wallpaperCache.photos.length) {
      return;
    }
    try {
      const dayNum = Math.floor(Date.now() / 86400000);
      const prefixCode = randomBatch ? Math.floor(Math.random() * 26) : (dayNum % 26);
      const prefix = String.fromCharCode(65 + prefixCode);
      const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=Category:Featured_pictures_of_landscapes&gcmtype=file&gcmstartsortkeyprefix=${prefix}&gcmlimit=120&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=3840&format=json&origin=*`;
      const res = await fetch(apiUrl);
      if (!res.ok) return;
      const json = await res.json();
      const pages = json && json.query && json.query.pages ? Object.values(json.query.pages) : [];
      const photos = pages
        .map(p => {
          const info = p && p.imageinfo && p.imageinfo[0];
          if (!info || !info.thumburl) return null;
          if (!info.width || !info.height || info.width < 3000 || info.width <= info.height * 1.2) return null;
          if (!/\.(jpe?g|png|webp)(\?|$)/i.test(info.thumburl)) return null;
          const rawTitle = (info.extmetadata && info.extmetadata.ObjectName && info.extmetadata.ObjectName.value)
            || (p.title || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
          const cleanTitle = String(rawTitle).replace(/<[^>]*>/g, '').trim().slice(0, 64) || 'Featured Landscape';
          return { url: info.thumburl, title: cleanTitle };
        })
        .filter(Boolean);
      if (photos.length) {
        const preload = new Image();
        preload.onload = () => {
          state.wallpaperCache = { date: today, src: 'wikimedia', photos, seen: [0] };
          state.wallpaperIdx = 0;
          saveState();
          if (force) renderBackground();
        };
        preload.src = photos[0].url;
      }
    } catch { /* ignore */ }
  }

  let activeWallpaperUrl = '';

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
      if (theme.type === 'daily') {
        const photos = state.wallpaperCache && state.wallpaperCache.photos;
        if (Array.isArray(photos) && photos.length) {
          const photo = photos[(state.wallpaperIdx || 0) % photos.length];
          $('bg-label').textContent = photo.title || 'Daily Wallpaper';
          if (activeWallpaperUrl === photo.url) {
            layer.style.backgroundImage = `url("${photo.url}")`;
            art.innerHTML = '';
            setupParticles('none');
          } else {
            if (!activeWallpaperUrl) {
              layer.style.backgroundImage = `url("${photo.url}")`;
              art.innerHTML = '';
              setupParticles('none');
              activeWallpaperUrl = photo.url;
            } else {
              const img = new Image();
              img.onload = () => {
                if (THEMES[state.themeIdx % THEMES.length].type !== 'daily' || state.customBgUrl) return;
                activeWallpaperUrl = photo.url;
                layer.style.backgroundImage = `url("${photo.url}")`;
                art.innerHTML = '';
                setupParticles('none');
              };
              img.src = photo.url;
            }
          }
        } else {
          layer.style.backgroundImage = 'url("default-bg.jpg")';
          art.innerHTML = '';
          $('bg-label').textContent = 'Daily Wallpaper';
          setupParticles('none');
          activeWallpaperUrl = 'default-bg.jpg';
        }
      } else {
        activeWallpaperUrl = '';
        layer.style.backgroundImage = theme.bg;
        art.innerHTML = theme.svg;
        $('bg-label').textContent = theme.name;
        setupParticles(theme.particles);
      }
    }
    layer.style.filter = state.blur > 0 ? `blur(${state.blur}px)` : 'none';
    $('bg-dim').style.background = `rgba(10, 12, 16, ${(Number(state.dim) / 100).toFixed(2)})`;
    const isDaily = !state.customBgUrl && THEMES[state.themeIdx % THEMES.length].type === 'daily';
    if ($('bg-shuffle')) $('bg-shuffle').classList.toggle('hidden', !isDaily);
    if ($('bg-fav')) {
      $('bg-fav').classList.toggle('hidden', !isDaily && !state.customBgUrl);
      syncFavButtons();
    }
  }

  function getCurrentWallpaper() {
    if (state.customBgUrl) {
      return { url: state.customBgUrl, title: $('bg-label').textContent || 'Custom' };
    }
    const theme = THEMES[state.themeIdx % THEMES.length];
    if (theme.type === 'daily') {
      const photos = state.wallpaperCache && state.wallpaperCache.photos;
      if (Array.isArray(photos) && photos.length) {
        const photo = photos[(state.wallpaperIdx || 0) % photos.length];
        return { url: photo.url, title: photo.title || 'Featured Landscape' };
      }
      return { url: 'default-bg.jpg', title: 'Daily Wallpaper' };
    }
    return null;
  }

  function getCurrentQuote() {
    if (state.quoteCache && state.quoteCache.text) {
      return { text: state.quoteCache.text, author: state.quoteCache.author || '' };
    }
    const text = QUOTES[(state.quoteIdx || 0) % QUOTES.length];
    return { text, author: '' };
  }

  function syncFavButtons() {
    const wp = getCurrentWallpaper();
    const favWp = Array.isArray(state.favoriteWallpapers) ? state.favoriteWallpapers : [];
    if ($('bg-fav')) {
      const isWpFaved = Boolean(wp && favWp.some(f => f.url === wp.url));
      $('bg-fav').classList.toggle('is-faved', isWpFaved);
    }
    const q = getCurrentQuote();
    const favQ = Array.isArray(state.favoriteQuotes) ? state.favoriteQuotes : [];
    if ($('quote-fav')) {
      const isQFaved = Boolean(q && favQ.some(f => f.text === q.text));
      $('quote-fav').classList.toggle('is-faved', isQFaved);
    }
  }

  function renderFavoritesGallery() {
    const wpWrap = $('fav-wallpapers');
    const qList = $('fav-quotes');
    if (!wpWrap || !qList) return;
    const favWp = Array.isArray(state.favoriteWallpapers) ? state.favoriteWallpapers : [];
    const favQ = Array.isArray(state.favoriteQuotes) ? state.favoriteQuotes : [];

    wpWrap.innerHTML = '';
    if (!favWp.length) {
      wpWrap.innerHTML = '<div class="fav-empty" style="grid-column:1/-1">Click ♥ on a picture to save it here.</div>';
    } else {
      favWp.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'fav-thumb';
        card.title = item.title || 'Wallpaper';
        const img = document.createElement('img');
        img.src = item.url;
        img.alt = item.title || 'Favorite wallpaper';
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'fav-thumb-del';
        del.textContent = '×';
        del.title = 'Remove';
        del.addEventListener('click', e => {
          e.stopPropagation();
          state.favoriteWallpapers.splice(idx, 1);
          saveState();
          syncFavButtons();
          renderFavoritesGallery();
        });
        card.addEventListener('click', () => {
          state.customBgUrl = item.url;
          saveState();
          renderBackground();
          $('bg-label').textContent = item.title || 'Favorite';
        });
        card.append(img, del);
        wpWrap.appendChild(card);
      });
    }

    qList.innerHTML = '';
    if (!favQ.length) {
      const empty = document.createElement('li');
      empty.className = 'fav-empty';
      empty.textContent = 'Click ♥ on a quote to save it here.';
      qList.appendChild(empty);
    } else {
      favQ.forEach((item, idx) => {
        const li = document.createElement('li');
        li.className = 'fav-quote-item';
        const span = document.createElement('span');
        span.textContent = item.author ? `“${item.text}” — ${item.author}` : `“${item.text}”`;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'icon-btn';
        del.textContent = '×';
        del.title = 'Remove';
        del.addEventListener('click', e => {
          e.stopPropagation();
          state.favoriteQuotes.splice(idx, 1);
          saveState();
          syncFavButtons();
          renderFavoritesGallery();
        });
        li.addEventListener('click', () => {
          state.quoteCache = { date: todayKey(), text: item.text, author: item.author || '' };
          saveState();
          renderQuote();
        });
        li.append(span, del);
        qList.appendChild(li);
      });
    }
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

  function applyPillOrder() {
    const row = document.querySelector('.hero-pills-row');
    if (!row) return;
    const order = state.pillOrder || DEFAULTS.pillOrder;
    const map = { fx: $('fx-wrap'), gold: $('gold-wrap'), crypto: $('crypto-wrap') };
    order.forEach(id => {
      if (map[id]) row.appendChild(map[id]);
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
    $('quote-box').classList.toggle('hidden', !state.showQuote);

    document.querySelectorAll('[data-vis]').forEach(cb => {
      cb.checked = Boolean(state[cb.dataset.vis]);
    });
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

  function getWeatherIconSvg(code) {
    if (code === 0 || code === 1) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4" fill="#fbbf24" stroke="#fbbf24"/><g class="w-sun-rays" stroke="#fbbf24"><line x1="12" y1="2" x2="12" y2="4.2"/><line x1="12" y1="19.8" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.49" y2="6.49"/><line x1="17.51" y1="17.51" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4.2" y2="12"/><line x1="19.8" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.49" y2="17.51"/><line x1="17.51" y1="6.49" x2="19.07" y2="4.93"/></g></svg>';
    }
    if (code === 2) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g class="w-sun-peek" stroke="#fbbf24"><circle cx="8.5" cy="9" r="3" fill="#fbbf24"/><line x1="8.5" y1="3" x2="8.5" y2="4.3"/><line x1="4.3" y1="4.8" x2="5.2" y2="5.7"/><line x1="2.5" y1="9" x2="3.8" y2="9"/><line x1="12.7" y1="4.8" x2="11.8" y2="5.7"/></g><path class="w-cloud" d="M17.5 19H9.5a4.5 4.5 0 1 1 .9-8.9A5.5 5.5 0 0 1 20 13.5 3.5 3.5 0 0 1 17.5 19Z" fill="rgba(255,255,255,0.16)"/></svg>';
    }
    if (code === 95) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="w-cloud" d="M17.5 15.5H8.5a4.5 4.5 0 1 1 1-8.88A5.5 5.5 0 0 1 20 10a3.5 3.5 0 0 1-2.5 5.5Z" fill="rgba(255,255,255,0.14)"/><polyline class="w-bolt" points="13 15 10.5 19 13.5 19 11.5 22.5" stroke="#fbbf24"/></svg>';
    }
    if (code === 51 || code === 61 || code === 63 || code === 65 || code === 80) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="w-cloud" d="M17.5 15.5H8.5a4.5 4.5 0 1 1 1-8.88A5.5 5.5 0 0 1 20 10a3.5 3.5 0 0 1-2.5 5.5Z" fill="rgba(255,255,255,0.14)"/><line class="w-rain-1" x1="9" y1="18" x2="8" y2="20.5" stroke="#93c5fd"/><line class="w-rain-2" x1="13" y1="18" x2="12" y2="20.5" stroke="#93c5fd"/><line class="w-rain-3" x1="17" y1="18" x2="16" y2="20.5" stroke="#93c5fd"/></svg>';
    }
    if (code === 71) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="w-cloud" d="M17.5 15.5H8.5a4.5 4.5 0 1 1 1-8.88A5.5 5.5 0 0 1 20 10a3.5 3.5 0 0 1-2.5 5.5Z" fill="rgba(255,255,255,0.14)"/><circle class="w-rain-1" cx="9" cy="19" r="1" fill="#e0f2fe" stroke="none"/><circle class="w-rain-2" cx="13" cy="20" r="1" fill="#e0f2fe" stroke="none"/><circle class="w-rain-3" cx="17" cy="19" r="1" fill="#e0f2fe" stroke="none"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="w-cloud" d="M17.5 18H9a5 5 0 1 1 1.1-9.88A5.5 5.5 0 0 1 20.5 12a3.5 3.5 0 0 1-3 6Z" fill="rgba(255,255,255,0.14)"/></svg>';
  }

  function renderWeather() {
    $('weather-unit').value = state.weatherUnit || 'C';
    const w = state.weatherCache;
    if (!w || w.tempC === undefined) {
      $('weather-icon').innerHTML = getWeatherIconSvg(3);
      $('weather-temp').textContent = '--°';
      $('weather-meta').textContent = state.prayerCity ? state.prayerCity : 'Set city';
      $('weather-detail').textContent = 'Unavailable offline';
      return;
    }
    const isF = state.weatherUnit === 'F';
    const temp = isF ? Math.round((w.tempC * 9) / 5 + 32) : Math.round(w.tempC);
    const unit = isF ? '°F' : '°C';
    const desc = WMO_TEXT[w.code] || 'Clear';
    $('weather-icon').innerHTML = getWeatherIconSvg(w.code);
    $('weather-temp').textContent = `${temp}${unit}`;
    $('weather-meta').textContent = `${desc} · ${w.city}`;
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
    $('fx-show-rate').checked = state.fxShowRate !== false;

    if (state.fxCache && state.fxCache.rates) {
      const rFrom = state.fxCache.rates[state.fxFrom] || 1;
      const rTo = state.fxCache.rates[state.fxTo] || 1;
      const rate = rTo / rFrom;
      $('fx-result').textContent = `1 ${state.fxFrom} = ${rate.toFixed(2)} ${state.fxTo}`;
      $('fx-summary').textContent = state.fxShowRate !== false
        ? `${state.fxFrom} → ${state.fxTo}`
        : 'FX';
    } else {
      $('fx-result').textContent = 'Unavailable offline';
      $('fx-summary').textContent = 'FX';
    }

    $('gold-unit').value = state.goldUnit || 'g';
    $('gold-karat').value = state.goldKarat || '24';
    $('gold-currency').value = state.goldCurrency || 'USD';

    const curRate = (state.fxCache && state.fxCache.rates && state.fxCache.rates[state.goldCurrency]) || 1;
    const unitGramsMap = { g: 1, '8g': 8, tola: 11.6638038, '10g': 10, oz: 31.1034768, kg: 1000 };
    const unitLabelMap = { g: 'g', '8g': 'pavan', tola: 'tola', '10g': '10g', oz: 'oz', kg: 'kg' };
    const unitKey = state.goldUnit || 'g';
    const unitGrams = unitGramsMap[unitKey] || 1;
    const unitLabel = unitLabelMap[unitKey] || unitKey;
    const karatRatio = (Number(state.goldKarat) || 24) / 24;

    if (state.goldCache && state.goldCache.price) {
      const gPrice = (Number(state.goldCache.price) / 31.1034768) * unitGrams * karatRatio * curRate;
      $('gold-box').textContent = `${state.goldKarat}K Gold: ${gPrice.toFixed(2)} ${state.goldCurrency}/${unitLabel}`;
      $('gold-summary').textContent = `${state.goldKarat}K Gold`;
    } else {
      $('gold-box').textContent = 'Gold: Unavailable';
      $('gold-summary').textContent = 'Gold';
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
    renderFxAndGold();
  }

  /* Crypto */
  function renderCrypto() {
    const list = $('crypto-list');
    list.innerHTML = '';
    const active = state.cryptoCoin || (state.cryptoCoins && state.cryptoCoins[0]) || 'bitcoin';
    document.querySelectorAll('[data-coin]').forEach(el => {
      el.checked = el.dataset.coin === active;
    });

    const data = state.cryptoCache && state.cryptoCache.data;
    if (!data) {
      $('crypto-summary').textContent = 'Crypto';
      return;
    }
    const syms = { bitcoin: 'BTC', ethereum: 'ETH', solana: 'SOL', ripple: 'XRP' };
    const sym = syms[active] || 'BTC';
    const info = data[active];
    if (!info) {
      $('crypto-summary').textContent = sym;
      return;
    }
    const chg = info.usd_24h_change ? ` (${info.usd_24h_change >= 0 ? '+' : ''}${info.usd_24h_change.toFixed(1)}%)` : '';
    $('crypto-summary').textContent = `${sym} $${Number(info.usd).toLocaleString()}${chg}`;

    const li = document.createElement('li');
    const left = document.createElement('span');
    left.textContent = sym;
    const right = document.createElement('span');
    right.textContent = `$${Number(info.usd).toLocaleString()}${chg}`;
    li.append(left, right);
    list.appendChild(li);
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
    [$('guide-country')].forEach(sel => {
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
    $('guide-city').value = state.prayerCity;
    setCountrySelectValue($('guide-country'), state.prayerCountry);
  }

  function applyLocation(city, country) {
    state.prayerCity = (city || '').trim() || 'Riyadh';
    state.prayerCountry = country || 'Saudi Arabia';
    saveState();
    syncLocationInputs();
    fetchPrayerTimes(true);
    fetchWeather(true);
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

  function formatPrayerTime(hhmm) {
    const clean = String(hhmm || '').split(' ')[0];
    const [hRaw, mRaw] = clean.split(':').map(Number);
    if (!Number.isFinite(hRaw) || !Number.isFinite(mRaw)) return '--:--';
    if (state.use24h) {
      return `${String(hRaw).padStart(2, '0')}:${String(mRaw).padStart(2, '0')}`;
    }
    const suffix = hRaw >= 12 ? 'PM' : 'AM';
    const h12 = hRaw % 12 || 12;
    return `${h12}:${String(mRaw).padStart(2, '0')} ${suffix}`;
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
      timeSpan.textContent = formatPrayerTime(cache.timings[k]);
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

  function renderQuote() {
    if (state.quoteCache && state.quoteCache.text) {
      const by = state.quoteCache.author ? ` — ${state.quoteCache.author}` : '';
      $('quote-text').textContent = `“${state.quoteCache.text}”${by}`;
    } else {
      $('quote-text').textContent = `“${QUOTES[state.quoteIdx % QUOTES.length]}”`;
    }
    syncFavButtons();
  }

  async function fetchQuote(force) {
    const today = todayKey();
    if (!force && state.quoteCache && state.quoteCache.date === today && state.quoteCache.text) {
      renderQuote();
      return;
    }
    try {
      const res = await fetch('https://dummyjson.com/quotes/random');
      if (res.ok) {
        const data = await res.json();
        if (data && data.quote) {
          state.quoteCache = { date: today, text: data.quote, author: data.author || '' };
          saveState();
          renderQuote();
          return;
        }
      }
    } catch { /* offline fallback */ }
    if (force) {
      state.quoteCache = null;
      state.quoteIdx = (state.quoteIdx + 1) % QUOTES.length;
      saveState();
    }
    renderQuote();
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
        if (t.type === 'daily' && state.themeIdx === idx && !state.customBgUrl) {
          const photos = state.wallpaperCache && state.wallpaperCache.photos;
          if (Array.isArray(photos) && photos.length > 1) {
            state.wallpaperIdx = ((state.wallpaperIdx || 0) + 1) % photos.length;
          } else {
            fetchDailyWallpaper(true);
          }
        }
        state.customBgUrl = '';
        state.themeIdx = idx;
        saveState();
        renderBackground();
        renderGuideThemes();
      });
      wrap.appendChild(btn);
    });
  }

  function syncGuideClockUI() {
    document.querySelectorAll('.guide-clock-opt').forEach(btn => {
      btn.classList.toggle('active', (btn.dataset['24h'] === 'true') === Boolean(state.use24h));
    });
  }

  function openGuide() {
    $('guide-name').value = state.name === 'Friend' ? '' : state.name;
    syncGuideClockUI();
    syncLocationInputs();
    $('guide-detect-status').textContent = '';
    renderGuideThemes();
    if ($('gallery-view')) $('gallery-view').classList.add('hidden');
    $('hero-main').classList.add('hidden');
    $('guide-strip').classList.remove('hidden');
  }

  function openGallery() {
    if (!$('guide-strip').classList.contains('hidden')) $('guide-strip').classList.add('hidden');
    renderFavoritesGallery();
    $('hero-main').classList.add('hidden');
    $('gallery-view').classList.remove('hidden');
  }

  function closeGallery() {
    $('gallery-view').classList.add('hidden');
    $('hero-main').classList.remove('hidden');
  }

  function finishGuide() {
    const nameVal = $('guide-name').value.trim();
    if (nameVal) {
      state.name = nameVal;
      $('greeting-name').textContent = nameVal;
    }
    state.prayerCity = $('guide-city').value.trim() || state.prayerCity;
    state.prayerCountry = $('guide-country').value || state.prayerCountry;
    state.guideSeen = true;
    saveState();
    $('guide-strip').classList.add('hidden');
    $('hero-main').classList.remove('hidden');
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
    togglePopover('fx-btn', 'fx-popover');
    togglePopover('gold-btn', 'gold-popover');
    togglePopover('crypto-btn', 'crypto-popover');
    togglePopover('settings-btn', 'settings-popover');

    document.querySelectorAll('.popover .popover-header').forEach(header => {
      if (header.querySelector('.popover-close')) return;
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'icon-btn popover-close';
      closeBtn.title = 'Close';
      closeBtn.setAttribute('aria-label', 'Close');
      closeBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      closeBtn.addEventListener('click', e => {
        e.stopPropagation();
        const pop = closeBtn.closest('.popover');
        if (pop) pop.classList.add('hidden');
      });
      const actions = header.querySelector('.inline-row');
      (actions || header).appendChild(closeBtn);
    });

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
        const pop = btn.closest('.popover');
        if (!panel || !pop) return;
        const showSettings = panel.classList.toggle('hidden') === false;
        pop.classList.toggle('is-flipped', showSettings);
        btn.classList.toggle('active', showSettings);
        btn.textContent = showSettings ? '←' : '⚙';
        btn.title = showSettings ? 'Back' : 'Settings';
      });
    });
    document.querySelectorAll('.widget-flip-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const card = btn.closest('.widget-card');
        if (card) card.classList.toggle('flipped');
      });
    });

    $('clock').addEventListener('click', () => {
      state.use24h = !state.use24h;
      saveState();
      renderClockAndGreeting();
      renderPrayerUI();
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

    $('focus-text').addEventListener('click', () => {
      state.focusDone = !state.focusDone;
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

    $('open-all-links').addEventListener('click', () => {
      state.links.forEach(item => {
        if (!item || !item.url) return;
        if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
          chrome.tabs.create({ url: item.url, active: false });
        } else {
          window.open(item.url, '_blank', 'noopener');
        }
      });
    });

    function setAddLinkOpen(open) {
      $('add-link-form').classList.toggle('hidden', !open);
      $('add-link-toggle').classList.toggle('is-open', open);
      $('links-list').classList.toggle('hidden', open);
      $('open-all-links').classList.toggle('hidden', open);
    }
    $('add-link-toggle').addEventListener('click', () => {
      setAddLinkOpen($('add-link-form').classList.contains('hidden'));
    });
    $('add-link-cancel').addEventListener('click', () => setAddLinkOpen(false));
    $('add-link-form').addEventListener('submit', e => {
      e.preventDefault();
      const title = $('link-title').value.trim();
      const url = $('link-url').value.trim();
      if (!title || !url) return;
      state.links.push({ title, url });
      $('link-title').value = '';
      $('link-url').value = '';
      setAddLinkOpen(false);
      saveState();
      renderLinks();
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
    document.querySelectorAll('[data-coin]').forEach(el => {
      el.addEventListener('change', () => {
        if (el.checked) {
          state.cryptoCoin = el.dataset.coin;
          saveState();
          renderCrypto();
        }
      });
    });
    $('crypto-refresh').addEventListener('click', () => fetchCrypto(true));

    $('bg-next').addEventListener('click', () => {
      state.customBgUrl = '';
      state.themeIdx = (state.themeIdx + 1) % THEMES.length;
      saveState();
      renderBackground();
      renderVisibility();
    });
    $('bg-shuffle').addEventListener('click', async () => {
      const btn = $('bg-shuffle');
      const ring = $('bg-shuffle-ring');
      const cache = state.wallpaperCache;
      const photos = cache && cache.photos;
      if (!Array.isArray(photos) || photos.length <= 1 || cache.src !== 'wikimedia') {
        await fetchDailyWallpaper(true, true);
        return;
      }
      if (btn.classList.contains('is-loading')) return;
      const seen = Array.isArray(cache.seen) ? cache.seen : [state.wallpaperIdx || 0];
      let unseen = photos.map((_, i) => i).filter(i => !seen.includes(i));
      if (!unseen.length) {
        btn.classList.add('is-loading', 'is-indeterminate');
        await fetchDailyWallpaper(true, true);
        btn.classList.remove('is-loading', 'is-indeterminate');
        return;
      }
      const next = unseen[Math.floor(Math.random() * unseen.length)];
      const photo = photos[next];
      const circ = 100.53;
      btn.classList.add('is-loading');
      btn.classList.remove('is-indeterminate');
      if (ring) ring.style.strokeDashoffset = String(circ);

      const finishSwap = srcUrl => {
        const img = new Image();
        img.onload = () => {
          state.wallpaperIdx = next;
          state.wallpaperCache.seen = [...seen, next];
          saveState();
          activeWallpaperUrl = photo.url;
          $('bg-layer').style.backgroundImage = `url("${srcUrl}")`;
          $('bg-art').innerHTML = '';
          $('bg-label').textContent = photo.title || 'Featured Landscape';
          setupParticles('none');
          btn.classList.remove('is-loading', 'is-indeterminate');
          if (ring) ring.style.strokeDashoffset = String(circ);
          syncFavButtons();
        };
        img.onerror = () => btn.classList.remove('is-loading', 'is-indeterminate');
        img.src = srcUrl;
      };

      try {
        const res = await fetch(photo.url);
        const total = Number(res.headers.get('content-length')) || 0;
        if (!res.ok || !res.body || !res.body.getReader) {
          btn.classList.add('is-indeterminate');
          finishSwap(photo.url);
          return;
        }
        if (!total) btn.classList.add('is-indeterminate');
        const reader = res.body.getReader();
        const chunks = [];
        let loaded = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          loaded += value.byteLength;
          if (total && ring) {
            const pct = Math.min(1, loaded / total);
            ring.style.strokeDashoffset = (circ * (1 - pct)).toFixed(2);
          }
        }
        const blob = new Blob(chunks, { type: res.headers.get('content-type') || 'image/jpeg' });
        finishSwap(URL.createObjectURL(blob));
      } catch {
        btn.classList.add('is-indeterminate');
        finishSwap(photo.url);
      }
    });

    $('bg-fav').addEventListener('click', () => {
      const wp = getCurrentWallpaper();
      if (!wp) return;
      if (!Array.isArray(state.favoriteWallpapers)) state.favoriteWallpapers = [];
      const idx = state.favoriteWallpapers.findIndex(f => f.url === wp.url);
      if (idx >= 0) state.favoriteWallpapers.splice(idx, 1);
      else state.favoriteWallpapers.unshift(wp);
      saveState();
      syncFavButtons();
      renderFavoritesGallery();
    });

    $('quote-fav').addEventListener('click', e => {
      e.stopPropagation();
      const q = getCurrentQuote();
      if (!q || !q.text) return;
      if (!Array.isArray(state.favoriteQuotes)) state.favoriteQuotes = [];
      const idx = state.favoriteQuotes.findIndex(f => f.text === q.text);
      if (idx >= 0) state.favoriteQuotes.splice(idx, 1);
      else state.favoriteQuotes.unshift(q);
      saveState();
      syncFavButtons();
      renderFavoritesGallery();
    });

    $('quote-box').addEventListener('click', () => fetchQuote(true));

    $('prayer-method').value = state.prayerMethod || '4';
    $('prayer-method').addEventListener('change', () => {
      state.prayerMethod = $('prayer-method').value || '4';
      saveState();
      fetchPrayerTimes(true);
    });
    $('guide-detect').addEventListener('click', () => detectLocation(true, 'guide-detect-status'));
    $('prayer-refresh').addEventListener('click', () => fetchPrayerTimes(true));

    document.querySelectorAll('[data-vis]').forEach(cb => {
      cb.addEventListener('change', () => {
        state[cb.dataset.vis] = cb.checked;
        saveState();
        renderVisibility();
      });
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

    document.querySelectorAll('.pill-move-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const id = btn.dataset.pill;
        const dir = Number(btn.dataset.dir);
        const order = [...(state.pillOrder || DEFAULTS.pillOrder)];
        const idx = order.indexOf(id);
        const target = idx + dir;
        if (idx < 0 || target < 0 || target >= order.length) return;
        [order[idx], order[target]] = [order[target], order[idx]];
        state.pillOrder = order;
        saveState();
        applyPillOrder();
      });
    });

    $('open-guide-btn').addEventListener('click', () => {
      if ($('guide-strip').classList.contains('hidden')) openGuide();
      else finishGuide();
    });
    $('fav-btn').addEventListener('click', () => {
      if ($('gallery-view').classList.contains('hidden')) openGallery();
      else closeGallery();
    });
    $('gallery-done').addEventListener('click', closeGallery);
    document.querySelectorAll('.gallery-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.galleryTab;
        document.querySelectorAll('.gallery-tab').forEach(b => {
          const active = b.dataset.galleryTab === tab;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        $('gallery-pane-pictures').classList.toggle('hidden', tab !== 'pictures');
        $('gallery-pane-quotes').classList.toggle('hidden', tab !== 'quotes');
      });
    });
    $('guide-name').addEventListener('input', () => {
      const val = $('guide-name').value.trim() || 'Friend';
      state.name = val;
      $('greeting-name').textContent = val;
      saveState();
    });
    document.querySelectorAll('.guide-clock-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        state.use24h = btn.dataset['24h'] === 'true';
        syncGuideClockUI();
        saveState();
        renderClockAndGreeting();
        renderPrayerUI();
        renderVisibility();
      });
    });
    $('guide-done').addEventListener('click', finishGuide);
  }

  async function init() {
    populateCountrySelects();
    state = await loadState();
    $('greeting-name').textContent = state.name || 'Friend';
    $('search-engine').value = state.searchEngine || DEFAULTS.searchEngine;
    renderQuote();

    renderClockAndGreeting();
    renderBackground();
    renderFocus();
    renderLinks();
    renderFavoritesGallery();
    applyPillOrder();
    renderVisibility();
    renderPrayerUI();
    renderWeather();
    renderFxAndGold();
    renderCrypto();
    bindEvents();

    if (!state.prayerCity || !state.prayerCountry) {
      detectLocation(false, 'guide-detect-status');
    } else {
      fetchPrayerTimes(false);
      fetchWeather(false);
    }
    if (!state.guideSeen) {
      openGuide();
    }
    fetchDailyWallpaper(false);
    fetchFxAndGold(false);
    fetchCrypto(false);
    fetchQuote(false);

    setInterval(() => {
      renderClockAndGreeting();
      renderPrayerUI();
    }, 15000);
  }

  init();
})();
