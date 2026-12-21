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
      bg: 'linear-gradient(180deg, #050b18 0%, #0b1f3a 46%, #123a52 72%, #0a1620 100%)',
      particles: 'stars',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="au1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34d399" stop-opacity="0"/><stop offset="55%" stop-color="#34d399" stop-opacity="0.38"/><stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/></linearGradient>
          <linearGradient id="au2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a78bfa" stop-opacity="0"/><stop offset="55%" stop-color="#818cf8" stop-opacity="0.3"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></linearGradient>
          <linearGradient id="au3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#475569"/></linearGradient>
        </defs>
        <path class="aurora-blob" d="M-80 330 C200 120 420 380 700 210 C980 40 1180 300 1520 140 L1520 420 C1180 520 980 280 700 440 C420 600 200 380 -80 560 Z" fill="url(#au1)"/>
        <path class="aurora-blob" style="animation-delay:-7s" d="M-80 430 C240 250 460 470 760 320 C1040 180 1240 400 1520 280 L1520 520 C1240 600 1040 400 760 540 C460 680 240 500 -80 640 Z" fill="url(#au2)"/>
        <path d="M0 700 L180 520 L300 610 L520 400 L700 590 L860 470 L1080 620 L1260 500 L1440 640 L1440 900 L0 900 Z" fill="#0f2236"/>
        <path d="M520 400 L575 462 L548 458 L520 490 L492 456 L470 462 Z M180 520 L222 568 L196 566 L180 585 L160 566 L140 570 Z M1260 500 L1305 552 L1280 550 L1260 575 L1238 550 L1215 556 Z" fill="url(#au3)" opacity="0.8"/>
        <path d="M0 780 L220 660 L420 740 L650 620 L900 740 L1140 650 L1440 760 L1440 900 L0 900 Z" fill="#081521"/>
      </svg>`
    },
    {
      name: 'Desert Dusk',
      bg: 'linear-gradient(180deg, #1e1b4b 0%, #6d28d9 30%, #db2777 58%, #fb923c 76%, #fbbf24 88%)',
      particles: 'stars',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="dd1" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef3c7" stop-opacity="0.85"/><stop offset="45%" stop-color="#fdba74" stop-opacity="0.35"/><stop offset="100%" stop-color="#fb923c" stop-opacity="0"/></radialGradient>
        </defs>
        <circle cx="1080" cy="700" r="300" fill="url(#dd1)"/>
        <circle cx="1080" cy="700" r="64" fill="#fff7ed" opacity="0.96"/>
        <path d="M0 690 Q240 640 480 680 T960 670 T1440 660 L1440 900 L0 900 Z" fill="#9a3412" opacity="0.62"/>
        <path d="M0 740 Q300 680 620 735 T1240 720 T1440 715 L1440 900 L0 900 Z" fill="#7c2d12" opacity="0.82"/>
        <path d="M0 800 Q360 745 760 800 T1440 785 L1440 900 L0 900 Z" fill="#431407" opacity="0.94"/>
        <g fill="#2a0c04" opacity="0.92">
          <rect x="1130" y="700" width="14" height="110" rx="7"/>
          <rect x="1104" y="735" width="10" height="44" rx="5"/><rect x="1104" y="770" width="36" height="9" rx="4"/>
          <rect x="1160" y="720" width="10" height="38" rx="5"/><rect x="1136" y="750" width="32" height="9" rx="4"/>
        </g>
      </svg>`
    },
    {
      name: 'Midnight Ocean',
      bg: 'linear-gradient(180deg, #02070f 0%, #071a30 40%, #0f4666 60%, #04111e 100%)',
      particles: 'stars',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="mo1" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.65"/><stop offset="45%" stop-color="#7dd3fc" stop-opacity="0.18"/><stop offset="100%" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient>
          <radialGradient id="mo4" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.5"/><stop offset="100%" stop-color="#e0f2fe" stop-opacity="0"/></radialGradient>
          <linearGradient id="mo2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#14597d"/><stop offset="35%" stop-color="#0a3250"/><stop offset="100%" stop-color="#030d18"/></linearGradient>
          <linearGradient id="mo3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0c2740"/><stop offset="100%" stop-color="#050f1b"/></linearGradient>
          <linearGradient id="mo5" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#cfe9fb" stop-opacity="0"/><stop offset="50%" stop-color="#cfe9fb" stop-opacity="0.5"/><stop offset="100%" stop-color="#cfe9fb" stop-opacity="0"/></linearGradient>
        </defs>
        <circle cx="1020" cy="270" r="280" fill="url(#mo1)"/>
        <circle cx="1020" cy="270" r="60" fill="#f4faff"/>
        <circle cx="1002" cy="256" r="10" fill="#cfe6f6" opacity="0.7"/><circle cx="1040" cy="288" r="14" fill="#cfe6f6" opacity="0.55"/><circle cx="1034" cy="246" r="6" fill="#cfe6f6" opacity="0.6"/>
        <g class="aurora-blob" fill="url(#mo5)">
          <ellipse cx="850" cy="250" rx="230" ry="9"/>
          <ellipse cx="1200" cy="330" rx="260" ry="10" style="opacity:.8"/>
          <ellipse cx="520" cy="360" rx="300" ry="11" style="opacity:.55"/>
          <ellipse cx="1060" cy="420" rx="340" ry="12" style="opacity:.45"/>
        </g>
        <path d="M0 585 L70 566 L140 578 L230 546 L320 574 L400 590 L400 600 L0 600 Z" fill="#06182a"/>
        <rect x="0" y="588" width="1440" height="312" fill="url(#mo2)"/>
        <ellipse cx="1020" cy="594" rx="420" ry="12" fill="url(#mo4)"/>
        <g class="aurora-blob" fill="#e8f6ff">
          <rect x="990" y="600" width="60" height="4" rx="2" opacity="0.8"/>
          <rect x="968" y="614" width="104" height="4" rx="2" opacity="0.62"/>
          <rect x="948" y="630" width="144" height="5" rx="2.5" opacity="0.5"/>
          <rect x="930" y="650" width="180" height="5" rx="2.5" opacity="0.38"/>
          <rect x="912" y="672" width="216" height="6" rx="3" opacity="0.26"/>
          <rect x="896" y="698" width="248" height="6" rx="3" opacity="0.16"/>
          <rect x="880" y="728" width="280" height="7" rx="3.5" opacity="0.1"/>
        </g>
        <g fill="#04101c">
          <path d="M610 598 L650 598 L640 606 L620 606 Z"/>
          <path d="M630 598 L630 560 L654 596 Z"/>
          <path d="M628 598 L628 570 L614 596 Z"/>
        </g>
        <path d="M0 650 Q180 634 360 650 T720 650 T1080 650 T1440 650 L1440 900 L0 900 Z" fill="#0b2c46" opacity="0.5"/>
        <path d="M0 724 Q240 704 480 726 T960 724 T1440 726 L1440 900 L0 900 Z" fill="url(#mo3)" opacity="0.9"/>
        <path d="M0 742 Q240 722 480 744 T960 742 T1440 744" fill="none" stroke="#9fd4f5" stroke-opacity="0.25" stroke-width="2"/>
        <path d="M0 812 Q300 790 600 814 T1200 812 T1440 814 L1440 900 L0 900 Z" fill="#030c16"/>
        <path d="M0 826 Q300 804 600 828 T1200 826 T1440 828" fill="none" stroke="#9fd4f5" stroke-opacity="0.18" stroke-width="2"/>
      </svg>`
    },
    {
      name: 'Emerald Valley',
      bg: 'linear-gradient(180deg, #0c2230 0%, #1b4f55 34%, #5f9c7a 58%, #cfe3a2 76%, #f5e6a8 88%)',
      particles: 'fireflies',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="ev1" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fffbe0" stop-opacity="0.95"/><stop offset="40%" stop-color="#fde68a" stop-opacity="0.4"/><stop offset="100%" stop-color="#fde047" stop-opacity="0"/></radialGradient>
          <linearGradient id="ev2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a9cf9c"/><stop offset="100%" stop-color="#78b090"/></linearGradient>
          <linearGradient id="ev3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4f9a7a"/><stop offset="100%" stop-color="#2f7a62"/></linearGradient>
          <linearGradient id="ev4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a7459"/><stop offset="100%" stop-color="#175240"/></linearGradient>
          <linearGradient id="ev5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#17503f"/><stop offset="100%" stop-color="#0a2f25"/></linearGradient>
        </defs>
        <circle cx="430" cy="520" r="340" fill="url(#ev1)"/>
        <circle cx="430" cy="520" r="52" fill="#fffdf0"/>
        <path d="M0 600 L120 520 L240 590 L380 500 L520 600 L700 480 L880 590 L1040 510 L1200 600 L1340 530 L1440 580 L1440 900 L0 900 Z" fill="url(#ev2)"/>
        <path d="M0 650 Q220 570 480 630 T940 600 T1440 630 L1440 900 L0 900 Z" fill="url(#ev3)"/>
        <ellipse class="aurora-blob" cx="720" cy="660" rx="760" ry="30" fill="#e8f5d0" opacity="0.12"/>
        <path d="M0 720 Q300 640 640 710 T1240 690 T1440 700 L1440 900 L0 900 Z" fill="url(#ev4)"/>
        <path d="M0 800 Q360 730 740 795 T1440 775 L1440 900 L0 900 Z" fill="url(#ev5)"/>
        <g fill="#0a2f25">
          <path d="M1180 800 L1200 730 L1220 800 Z M1204 800 L1228 716 L1252 800 Z M1240 800 L1258 744 L1276 800 Z"/>
          <path d="M120 820 L140 760 L160 820 Z M148 820 L170 748 L192 820 Z"/>
        </g>
      </svg>`
    },
    {
      name: 'Cosmic Nebula',
      bg: 'radial-gradient(circle at 30% 25%, #2a1a52 0%, #130f2e 50%, #05050f 100%)',
      particles: 'stars',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="neb1" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#c084fc" stop-opacity="0.5"/><stop offset="100%" stop-color="#c084fc" stop-opacity="0"/></radialGradient>
          <radialGradient id="neb2" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.42"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
          <radialGradient id="neb3" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#f472b6" stop-opacity="0.38"/><stop offset="100%" stop-color="#f472b6" stop-opacity="0"/></radialGradient>
          <radialGradient id="pl" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#fde68a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#7c2d12"/></radialGradient>
        </defs>
        <ellipse class="aurora-blob" cx="420" cy="300" rx="520" ry="300" fill="url(#neb1)"/>
        <ellipse class="aurora-blob" style="animation-delay:-6s" cx="1060" cy="380" rx="560" ry="280" fill="url(#neb2)"/>
        <ellipse class="aurora-blob" style="animation-delay:-11s" cx="760" cy="640" rx="620" ry="240" fill="url(#neb3)"/>
        <circle cx="1220" cy="190" r="46" fill="url(#pl)"/>
        <ellipse cx="1220" cy="190" rx="86" ry="14" fill="none" stroke="#fde68a" stroke-opacity="0.55" stroke-width="3" transform="rotate(-18 1220 190)"/>
      </svg>`
    },
    {
      name: 'Obsidian Minimal',
      bg: 'radial-gradient(ellipse at 50% 0%, #2d333f 0%, #161a21 58%, #0a0c10 100%)',
      particles: 'none',
      svg: `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="ob1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.07"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
        </defs>
        <path d="M0 900 L0 520 L720 0 L1060 0 L240 900 Z" fill="url(#ob1)"/>
        <path d="M520 900 L1440 120 L1440 420 L900 900 Z" fill="url(#ob1)" opacity="0.7"/>
      </svg>`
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
    wallpaperSeenIds: [],
    bgTransition: 'wipe',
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
    goldMode: 'global',
    goldCache: null,
    keralaGoldCache: null,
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

  const WALLPAPER_CATEGORIES = [
    'Featured_pictures_of_landscapes',
    'Featured_pictures_of_mountains',
    'Featured_pictures_of_lakes',
    'Featured_pictures_of_forests',
    'Featured_pictures_of_sunsets',
    'Featured_pictures_of_beaches',
    'Featured_pictures_of_waterfalls'
  ];

  async function fetchDailyWallpaper(force, randomBatch) {
    const today = todayKey();
    if (!force && state.wallpaperCache && state.wallpaperCache.date === today && state.wallpaperCache.src === 'wikimedia' && Array.isArray(state.wallpaperCache.photos) && state.wallpaperCache.photos.length) {
      return;
    }
    try {
      const dayNum = Math.floor(Date.now() / 86400000);
      let seenIds = Array.isArray(state.wallpaperSeenIds) ? state.wallpaperSeenIds : [];
      let photos = [];
      for (let attempt = 0; attempt < 4 && !photos.length; attempt++) {
        const pick = (randomBatch || attempt > 0) ? Math.floor(Math.random() * 1000) : dayNum;
        const category = WALLPAPER_CATEGORIES[pick % WALLPAPER_CATEGORIES.length];
        const prefix = String.fromCharCode(65 + ((randomBatch || attempt > 0) ? Math.floor(Math.random() * 26) : (dayNum % 26)));
        const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=Category:${category}&gcmtype=file&gcmstartsortkeyprefix=${prefix}&gcmlimit=120&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=3840&format=json&origin=*`;
        const res = await fetch(apiUrl);
        if (!res.ok) continue;
        const json = await res.json();
        const pages = json && json.query && json.query.pages ? Object.values(json.query.pages) : [];
        const batch = pages
          .map(p => {
            const info = p && p.imageinfo && p.imageinfo[0];
            if (!info || !info.thumburl || !p.title) return null;
            if (!info.width || !info.height || info.width < 3000 || info.width <= info.height * 1.2) return null;
            if (!/\.(jpe?g|png|webp)(\?|$)/i.test(info.thumburl)) return null;
            const rawTitle = (info.extmetadata && info.extmetadata.ObjectName && info.extmetadata.ObjectName.value)
              || (p.title || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
            const cleanTitle = String(rawTitle).replace(/<[^>]*>/g, '').trim().slice(0, 64) || 'Featured Landscape';
            return { id: p.title, url: info.thumburl, title: cleanTitle };
          })
          .filter(Boolean);
        photos = batch.filter(ph => !seenIds.includes(ph.id));
        // Shuffle so each batch starts with a different photo
        for (let i = photos.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [photos[i], photos[j]] = [photos[j], photos[i]];
        }
      }
      if (!photos.length && seenIds.length) {
        // Everything fetched was already shown: start the history over
        state.wallpaperSeenIds = [];
        saveState();
        await fetchDailyWallpaper(true, true);
        return;
      }
      if (photos.length) {
        const preload = new Image();
        preload.onload = () => {
          state.wallpaperCache = { date: today, src: 'wikimedia', photos, seen: [0] };
          state.wallpaperIdx = 0;
          markWallpaperSeen(photos[0]);
          saveState();
          if (force) renderBackground();
        };
        preload.src = photos[0].url;
      }
    } catch { /* ignore */ }
  }

  function markWallpaperSeen(photo) {
    if (!photo || !photo.id) return;
    const ids = Array.isArray(state.wallpaperSeenIds) ? state.wallpaperSeenIds : [];
    if (ids.includes(photo.id)) return;
    state.wallpaperSeenIds = [...ids, photo.id].slice(-800);
  }

  let activeWallpaperUrl = '';
  let lastBgKey = null;

  let bgSnap = null;
  let lastPointer = null;
  document.addEventListener('pointerdown', e => { lastPointer = { x: e.clientX, y: e.clientY }; }, true);

  function applyTransitionMode() {
    document.body.dataset.bgt = state.bgTransition || 'wipe';
  }


  function snapBg() {
    bgSnap = { image: $('bg-layer').style.backgroundImage, art: $('bg-art').innerHTML };
  }

  // Cross-fade: the previous background lingers as a "ghost" and dissolves while
  // the new one settles in with a slow zoom-out.
  function playBgEnter() {
    const prev = bgSnap;
    snapBg();
    const layer = $('bg-layer');
    const art = $('bg-art');
    if (prev && (prev.image || prev.art) && !(prev.image === bgSnap.image && prev.art === bgSnap.art)
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const ghost = document.createElement('div');
      ghost.className = 'bg-ghost';
      ghost.style.backgroundImage = prev.image;
      ghost.innerHTML = prev.art ? '<div class="bg-ghost-art">' + prev.art + '</div>' : '';
      // Reveal modes keep the old scene underneath the new one; fade/blur put it on top.
      const under = ['wipe', 'circle', 'slide'].includes(state.bgTransition || 'wipe');
      document.body.insertBefore(ghost, under ? layer : $('bg-canvas'));
      ghost.addEventListener('animationend', () => ghost.remove());
      setTimeout(() => ghost.remove(), 2200);
    }
    applyTransitionMode();
    const ox = lastPointer ? lastPointer.x : window.innerWidth * 0.5;
    const oy = lastPointer ? lastPointer.y : window.innerHeight - 40;
    [layer, art].forEach(el => {
      el.style.setProperty('--tx', ox + 'px');
      el.style.setProperty('--ty', oy + 'px');
      el.classList.remove('bg-enter');
      void el.offsetWidth;
      el.classList.add('bg-enter');
    });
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
                lastBgKey = 'i:' + state.themeIdx + ':' + photo.url;
                playBgEnter();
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
    const bgKey = state.customBgUrl ? 'c:' + state.customBgUrl : 'i:' + state.themeIdx + ':' + activeWallpaperUrl;
    if (lastBgKey !== null && lastBgKey !== bgKey) playBgEnter();
    lastBgKey = bgKey;
    if (!bgSnap) snapBg();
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
    $('bg-transition').value = state.bgTransition || 'wipe';
    applyTransitionMode();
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
  const CURRENCIES = [
    'USD', 'EUR', 'GBP', 'BHD', 'SAR', 'AED', 'KWD', 'OMR', 'QAR',
    'INR', 'PKR', 'BDT', 'LKR', 'EGP', 'JOD', 'TRY', 'JPY', 'CNY',
    'CHF', 'CAD', 'AUD', 'SGD', 'MYR', 'THB', 'IDR', 'PHP', 'KRW'
  ];

  function populateCurrencySelects() {
    ['fx-from', 'fx-to', 'gold-currency'].forEach(id => {
      const sel = $(id);
      if (!sel) return;
      sel.replaceChildren(...CURRENCIES.map(code => new Option(code, code)));
    });
  }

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

    const isKerala = state.goldMode === 'kerala';
    const gGlobalBtn = $('gold-mode-global');
    const gKeralaBtn = $('gold-mode-kerala');
    if (gGlobalBtn && gKeralaBtn) {
      gGlobalBtn.classList.toggle('is-active', !isKerala);
      gGlobalBtn.setAttribute('aria-selected', String(!isKerala));
      gKeralaBtn.classList.toggle('is-active', isKerala);
      gKeralaBtn.setAttribute('aria-selected', String(isKerala));
    }

    $('gold-unit').value = state.goldUnit || 'g';
    $('gold-karat').value = state.goldKarat || '24';
    $('gold-currency').value = isKerala ? 'INR' : (state.goldCurrency || 'USD');
    $('gold-currency').disabled = isKerala;

    const goldCurr = isKerala ? 'INR' : (state.goldCurrency || 'USD');
    const fxRates = state.fxCache && state.fxCache.rates;
    const hasFx = goldCurr === 'USD' || (fxRates && typeof fxRates[goldCurr] === 'number');
    const curRate = goldCurr === 'USD' ? 1 : (hasFx ? fxRates[goldCurr] : 0);
    const unitGramsMap = { g: 1, '8g': 8, tola: 11.6638038, '10g': 10, oz: 31.1034768, kg: 1000 };
    const unitLabelMap = { g: 'g', '8g': 'pavan', tola: 'tola', '10g': '10g', oz: 'oz', kg: 'kg' };
    const unitKey = state.goldUnit || 'g';
    const unitGrams = unitGramsMap[unitKey] || 1;
    const unitLabel = unitLabelMap[unitKey] || unitKey;
    const karatKey = state.goldKarat || '24';
    const karatRatio = (Number(karatKey) || 24) / 24;
    const kRates = isKerala && state.keralaGoldCache && state.keralaGoldCache.rates;

    if (kRates) {
      let gPrice = null;
      const direct = kRates[`k${karatKey}`];
      if (direct && typeof direct.per_gram === 'number') {
        gPrice = unitKey === '8g' && typeof direct.per_pavan === 'number'
          ? direct.per_pavan
          : direct.per_gram * unitGrams;
      } else if (kRates.k24 && typeof kRates.k24.per_gram === 'number') {
        gPrice = kRates.k24.per_gram * karatRatio * unitGrams;
      }
      if (gPrice !== null) {
        const digits = gPrice >= 10000 ? 0 : (gPrice >= 100 ? 2 : 3);
        $('gold-box').textContent = `${karatKey}K Gold: ${gPrice.toFixed(digits)} INR/${unitLabel}`;
        $('gold-summary').textContent = `${karatKey}K Gold (Kerala)`;
        return;
      }
    }

    if (state.goldCache && state.goldCache.price && hasFx) {
      const gPrice = (Number(state.goldCache.price) / 31.1034768) * unitGrams * karatRatio * curRate;
      const digits = gPrice >= 10000 ? 0 : (gPrice >= 100 ? 2 : 3);
      $('gold-box').textContent = `${karatKey}K Gold: ${gPrice.toFixed(digits)} ${goldCurr}/${unitLabel}`;
      $('gold-summary').textContent = `${karatKey}K Gold`;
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

    if (force || !state.goldCache || now - state.goldCache.ts >= 60000) {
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

    if (state.goldMode === 'kerala' && (force || !state.keralaGoldCache || now - state.keralaGoldCache.ts >= 300000)) {
      const todayIst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
      let chosen = null;
      try {
        const res = await fetch(`https://fajis.is-a.dev/assets/data/kerala-gold.json?t=${now}`);
        if (res.ok) {
          const json = await res.json();
          if (json && json.rates) chosen = json;
        }
      } catch { /* try fallback */ }

      if (!chosen || chosen.rate_date !== todayIst) {
        try {
          const res = await fetch('https://ponn.in/kerala_gold_rate_today.json');
          if (res.ok) {
            const json = await res.json();
            if (json && json.rates) chosen = json;
          }
        } catch { /* keep chosen if any */ }
      }

      if (chosen && chosen.rates) {
        state.keralaGoldCache = { ts: now, rates: chosen.rates };
        saveState();
      }
    }
    renderFxAndGold();
  }

  /* Crypto */
  const CRYPTO_COINS = [
    { id: 'bitcoin', sym: 'BTC' },
    { id: 'ethereum', sym: 'ETH' },
    { id: 'binancecoin', sym: 'BNB' },
    { id: 'solana', sym: 'SOL' },
    { id: 'ripple', sym: 'XRP' },
    { id: 'the-open-network', sym: 'TON' },
    { id: 'cardano', sym: 'ADA' },
    { id: 'dogecoin', sym: 'DOGE' },
    { id: 'avalanche-2', sym: 'AVAX' },
    { id: 'litecoin', sym: 'LTC' }
  ];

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
    const coinObj = CRYPTO_COINS.find(c => c.id === active) || CRYPTO_COINS[0];
    const sym = coinObj.sym;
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
    const active = state.cryptoCoin || 'bitcoin';
    const hasActive = state.cryptoCache && state.cryptoCache.data && state.cryptoCache.data[active];
    if (!force && hasActive && state.cryptoCache && now - state.cryptoCache.ts < 300000) {
      renderCrypto();
      return;
    }
    try {
      const ids = CRYPTO_COINS.map(c => c.id).join(',');
      const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`);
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
    document.querySelectorAll('[data-gold-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.goldMode = btn.dataset.goldMode === 'kerala' ? 'kerala' : 'global';
        saveState();
        if (state.goldMode === 'kerala') {
          fetchFxAndGold(false);
        } else {
          renderFxAndGold();
        }
      });
    });
    document.querySelectorAll('[data-coin]').forEach(el => {
      el.addEventListener('change', () => {
        if (el.checked) {
          state.cryptoCoin = el.dataset.coin;
          saveState();
          const hasCached = state.cryptoCache && state.cryptoCache.data && state.cryptoCache.data[state.cryptoCoin];
          if (hasCached) {
            renderCrypto();
          } else {
            fetchCrypto(true);
          }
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
          markWallpaperSeen(photo);
          saveState();
          activeWallpaperUrl = photo.url;
          $('bg-layer').style.backgroundImage = `url("${srcUrl}")`;
          $('bg-art').innerHTML = '';
          $('bg-label').textContent = photo.title || 'Featured Landscape';
          setupParticles('none');
          lastBgKey = 'i:' + state.themeIdx + ':' + photo.url;
          playBgEnter();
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

    $('bg-transition').addEventListener('change', () => {
      state.bgTransition = $('bg-transition').value;
      applyTransitionMode();
      saveState();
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
    populateCurrencySelects();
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

    let clockTimer = null;
    function scheduleClockTick() {
      clearTimeout(clockTimer);
      const now = new Date();
      const msToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 20;
      clockTimer = setTimeout(() => {
        renderClockAndGreeting();
        renderPrayerUI();
        scheduleClockTick();
      }, msToNextMinute);
    }

    function syncClockNow() {
      if (document.hidden) return;
      renderClockAndGreeting();
      renderPrayerUI();
      fetchFxAndGold(false);
      scheduleClockTick();
    }

    document.addEventListener('visibilitychange', syncClockNow);
    window.addEventListener('focus', syncClockNow);
    scheduleClockTick();
  }

  init();
})();
