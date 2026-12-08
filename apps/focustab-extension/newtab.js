(() => {
  'use strict';

  const STORAGE_KEY = 'focustab_state_v1';

  const THEMES = [
    {
      name: 'Obsidian Mist',
      bg: 'radial-gradient(circle at 20% 20%, #2a3140 0%, #171a21 48%, #0e1015 100%)'
    },
    {
      name: 'Arctic Slate',
      bg: 'linear-gradient(135deg, #1b2430 0%, #263445 50%, #11161d 100%)'
    },
    {
      name: 'Deep Forest',
      bg: 'radial-gradient(circle at 75% 25%, #1e332b 0%, #14211c 55%, #0c1210 100%)'
    },
    {
      name: 'Dusk Horizon',
      bg: 'linear-gradient(160deg, #2d2336 0%, #1f2433 52%, #13151c 100%)'
    },
    {
      name: 'Charcoal Silk',
      bg: 'radial-gradient(circle at 50% 0%, #323742 0%, #1c1f26 60%, #121418 100%)'
    },
    {
      name: 'Midnight Ocean',
      bg: 'linear-gradient(145deg, #0f2027 0%, #203a43 50%, #16222a 100%)'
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

  const DEFAULTS = {
    name: 'Friend',
    use24h: true,
    themeIdx: 0,
    customBgUrl: '',
    dim: 35,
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
    prayerCity: 'Riyadh',
    prayerCountry: 'Saudi Arabia',
    prayerCache: null,
    showSearch: true,
    showLinks: true,
    showPrayer: true,
    showFocus: true,
    showQuote: true,
    showTasks: true
  };

  let state = { ...DEFAULTS };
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

  function renderClockAndGreeting() {
    const now = new Date();
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const suffix = state.use24h ? '' : (h >= 12 ? ' PM' : ' AM');
    if (!state.use24h) {
      h = h % 12 || 12;
    }
    $('clock').textContent = `${state.use24h ? String(h).padStart(2, '0') : h}:${m}${suffix}`;

    const hr = now.getHours();
    const prefix = hr < 12 ? 'Good morning,' : (hr < 17 ? 'Good afternoon,' : 'Good evening,');
    $('greeting-prefix').textContent = prefix;

    const greg = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    }).format(now);
    let hijri = '';
    try {
      hijri = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }).format(now);
    } catch { /* ignore unsupported calendar */ }
    $('date-pill').textContent = hijri ? `${greg} · ${hijri}` : greg;
  }

  function renderBackground() {
    const layer = $('bg-layer');
    if (state.customBgUrl) {
      layer.style.backgroundImage = `url("${state.customBgUrl.replace(/"/g, '')}")`;
      $('bg-label').textContent = 'Custom';
    } else {
      const theme = THEMES[state.themeIdx % THEMES.length];
      layer.style.backgroundImage = theme.bg;
      $('bg-label').textContent = theme.name;
    }
    $('bg-dim').style.background = `rgba(12, 14, 18, ${(Number(state.dim) / 100).toFixed(2)})`;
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
      del.title = 'Remove';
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
    state.tasks.forEach((task, idx) => {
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

  function renderVisibility() {
    $('search-form').classList.toggle('hidden', !state.showSearch);
    $('links-btn').closest('.popover-anchor').classList.toggle('hidden', !state.showLinks);
    $('prayer-wrap').classList.toggle('hidden', !state.showPrayer);
    $('focus-block').classList.toggle('hidden', !state.showFocus);
    $('quote-box').classList.toggle('hidden', !state.showQuote);
    $('tasks-wrap').classList.toggle('hidden', !state.showTasks);

    document.querySelectorAll('[data-vis]').forEach(cb => {
      cb.checked = Boolean(state[cb.dataset.vis]);
    });
    $('toggle-24h').checked = Boolean(state.use24h);
    $('dim-range').value = state.dim;
    $('custom-bg-url').value = state.customBgUrl || '';
  }

  function parseMinutes(hhmm) {
    const clean = String(hhmm || '').split(' ')[0];
    const [h, m] = clean.split(':').map(Number);
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
  }

  function renderPrayerUI() {
    const cache = state.prayerCache;
    $('prayer-city').value = state.prayerCity;
    $('prayer-country').value = state.prayerCountry;
    $('prayer-location-label').textContent = `${state.prayerCity || 'Prayer Times'}`;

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
    if (
      !force &&
      state.prayerCache &&
      state.prayerCache.date === today &&
      state.prayerCache.city === state.prayerCity &&
      state.prayerCache.country === state.prayerCountry
    ) {
      renderPrayerUI();
      return;
    }
    if (!state.prayerCity || !state.prayerCountry) {
      renderPrayerUI();
      return;
    }
    try {
      const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(state.prayerCity)}&country=${encodeURIComponent(state.prayerCountry)}&method=4`;
      const res = await fetch(url);
      if (!res.ok) return;
      const json = await res.json();
      if (json && json.data && json.data.timings) {
        state.prayerCache = {
          date: today,
          city: state.prayerCity,
          country: state.prayerCountry,
          timings: json.data.timings
        };
        saveState();
        renderPrayerUI();
      }
    } catch {
      renderPrayerUI();
    }
  }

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
    togglePopover('tasks-btn', 'tasks-popover');
    togglePopover('settings-btn', 'settings-popover');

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

    $('add-link-toggle').addEventListener('click', () => {
      $('add-link-form').classList.toggle('hidden');
    });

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

    $('prayer-save').addEventListener('click', () => {
      state.prayerCity = $('prayer-city').value.trim() || 'Riyadh';
      state.prayerCountry = $('prayer-country').value.trim() || 'Saudi Arabia';
      saveState();
      fetchPrayerTimes(true);
    });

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

    $('apply-bg-url').addEventListener('click', () => {
      state.customBgUrl = $('custom-bg-url').value.trim();
      saveState();
      renderBackground();
    });
  }

  async function init() {
    state = await loadState();
    $('greeting-name').textContent = state.name || 'Friend';
    $('search-engine').value = state.searchEngine || DEFAULTS.searchEngine;
    $('quote-text').textContent = `“${QUOTES[state.quoteIdx % QUOTES.length]}”`;

    renderClockAndGreeting();
    renderBackground();
    renderFocus();
    renderLinks();
    renderTasks();
    renderVisibility();
    renderPrayerUI();
    fetchPrayerTimes(false);
    bindEvents();

    setInterval(() => {
      renderClockAndGreeting();
      renderPrayerUI();
    }, 15000);
  }

  init();
})();
