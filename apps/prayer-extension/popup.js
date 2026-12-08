const dateLabel = document.getElementById('dateLabel');
const nextTitle = document.getElementById('nextTitle');
const cityInput = document.getElementById('cityInput');
const countrySelect = document.getElementById('countrySelect');
const timingsList = document.getElementById('timingsList');
const notifyEnabled = document.getElementById('notifyEnabled');
const statusText = document.getElementById('statusText');
const detectBtn = document.getElementById('detectBtn');
const formatBtn = document.getElementById('formatBtn');
const refreshBtn = document.getElementById('refreshBtn');

let currentCache = null;
let currentFormat = '24h';
let debounceTimer = null;

function populateCountries() {
    countrySelect.replaceChildren(
        ...PRAYER_COUNTRIES.map(item => new Option(item.country, item.country))
    );
}

function render(cache) {
    currentCache = cache;
    dateLabel.textContent = cache.readable || cache.dateKey;
    const next = getNextPrayer(cache.timings);
    nextTitle.textContent = `${next.name} in ${formatCountdownLong(next.diffMinutes)}`;

    timingsList.replaceChildren(...PRAYER_NAMES.map(name => {
        const li = document.createElement('li');
        li.className = 'timing-row';
        li.classList.toggle('is-next', name === next.name);
        const label = document.createElement('span');
        label.textContent = name;
        const time = document.createElement('span');
        time.textContent = formatPrayerTime(cache.timings[name], currentFormat);
        li.append(label, time);
        return li;
    }));
}

function renderError(message) {
    nextTitle.textContent = 'Unavailable';
    const li = document.createElement('li');
    li.className = 'prayer-empty';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '26');
    svg.setAttribute('height', '26');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', '12');
    c.setAttribute('cy', '12');
    c.setAttribute('r', '10');
    const l1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l1.setAttribute('x1', '12');
    l1.setAttribute('y1', '8');
    l1.setAttribute('x2', '12');
    l1.setAttribute('y2', '12');
    const l2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    l2.setAttribute('x1', '12');
    l2.setAttribute('y1', '16');
    l2.setAttribute('x2', '12.01');
    l2.setAttribute('y2', '16');
    svg.append(c, l1, l2);

    const text = document.createElement('span');
    text.textContent = message;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn-retry';
    retry.textContent = 'Retry';
    retry.addEventListener('click', () => refresh(true));

    li.append(svg, text, retry);
    timingsList.replaceChildren(li);
}

async function refresh(force = false) {
    const settings = { ...DEFAULT_PRAYER_SETTINGS, ...(await chrome.storage.local.get(DEFAULT_PRAYER_SETTINGS)) };
    statusText.textContent = 'Updating…';
    try {
        const cache = await getTimings(settings, force);
        render(cache);
        statusText.textContent = cache.label;
        chrome.runtime.sendMessage({ type: 'REFRESH_PRAYER', force }).catch(() => {});
    } catch (error) {
        console.error('Prayer fetch error:', error);
        statusText.textContent = 'City not found or offline';
        renderError('Could not load timings. Check city/country or connection.');
    }
}

async function saveCityAndRefresh() {
    const city = cityInput.value.trim() || DEFAULT_PRAYER_SETTINGS.city;
    const country = countrySelect.value || DEFAULT_PRAYER_SETTINGS.country;
    await chrome.storage.local.set({
        mode: 'city',
        city,
        country,
        notifyEnabled: notifyEnabled.checked
    });
    await refresh(true);
}

async function detectByIp() {
    const res = await fetch('https://ipwho.is/');
    if (!res.ok) throw new Error(`IP HTTP ${res.status}`);
    const data = await res.json();
    if (!data.success || data.latitude == null || data.longitude == null) {
        throw new Error('IP lookup failed');
    }
    if (data.city) cityInput.value = data.city;
    if (data.country && PRAYER_COUNTRIES.some(c => c.country === data.country)) {
        countrySelect.value = data.country;
    }
    await chrome.storage.local.set({
        mode: 'coords',
        city: data.city || cityInput.value,
        country: data.country || countrySelect.value,
        lat: Number(Number(data.latitude).toFixed(4)),
        lon: Number(Number(data.longitude).toFixed(4))
    });
    await refresh(true);
}

function detectLocation() {
    statusText.textContent = 'Detecting location…';
    if (!navigator.geolocation) {
        detectByIp().catch(() => {
            statusText.textContent = 'Could not detect location';
        });
        return;
    }
    navigator.geolocation.getCurrentPosition(
        async pos => {
            await chrome.storage.local.set({
                mode: 'coords',
                lat: Number(pos.coords.latitude.toFixed(4)),
                lon: Number(pos.coords.longitude.toFixed(4))
            });
            await refresh(true);
        },
        () => {
            // Chrome popups don't show permission prompts; fall back to IP location
            detectByIp().catch(() => {
                statusText.textContent = 'Location permission denied';
            });
        },
        { timeout: 6000 }
    );
}

async function init() {
    populateCountries();
    const settings = { ...DEFAULT_PRAYER_SETTINGS, ...(await chrome.storage.local.get(DEFAULT_PRAYER_SETTINGS)) };
    cityInput.value = settings.city;
    if (PRAYER_COUNTRIES.some(c => c.country === settings.country)) {
        countrySelect.value = settings.country;
    }
    currentFormat = settings.timeFormat === '12h' ? '12h' : '24h';
    formatBtn.textContent = currentFormat;
    notifyEnabled.checked = Boolean(settings.notifyEnabled);

    formatBtn.addEventListener('click', async () => {
        currentFormat = currentFormat === '24h' ? '12h' : '24h';
        formatBtn.textContent = currentFormat;
        await chrome.storage.local.set({ timeFormat: currentFormat });
        if (currentCache) render(currentCache);
    });

    countrySelect.addEventListener('change', () => {
        const match = PRAYER_COUNTRIES.find(c => c.country === countrySelect.value);
        if (match) cityInput.value = match.defaultCity;
        saveCityAndRefresh();
    });

    cityInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(saveCityAndRefresh, 600);
    });

    detectBtn.addEventListener('click', detectLocation);

    notifyEnabled.addEventListener('change', async () => {
        await chrome.storage.local.set({ notifyEnabled: notifyEnabled.checked });
    });
    refreshBtn.addEventListener('click', () => refresh(true));

    await refresh(false);
}

init();
