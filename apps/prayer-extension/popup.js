const dateLabel = document.getElementById('dateLabel');
const nextTitle = document.getElementById('nextTitle');
const cityInput = document.getElementById('cityInput');
const countryInput = document.getElementById('countryInput');
const timingsList = document.getElementById('timingsList');
const notifyEnabled = document.getElementById('notifyEnabled');
const statusText = document.getElementById('statusText');
const formatBtn = document.getElementById('formatBtn');
const refreshBtn = document.getElementById('refreshBtn');

let currentCache = null;
let currentFormat = '24h';
let debounceTimer = null;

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
    const city = cityInput.value.trim() || DEFAULT_PRAYER_SETTINGS.city;
    const country = countryInput.value.trim() || DEFAULT_PRAYER_SETTINGS.country;
    statusText.textContent = 'Updating…';
    try {
        const cache = await getTimings(city, country, force);
        render(cache);
        statusText.textContent = `${city}, ${country}`;
        chrome.runtime.sendMessage({ type: 'REFRESH_PRAYER', force }).catch(() => {});
    } catch (error) {
        console.error('Prayer fetch error:', error);
        statusText.textContent = 'City not found or offline';
        renderError('Could not load timings. Check city/country or connection.');
    }
}

async function saveAndRefresh() {
    await chrome.storage.local.set({
        city: cityInput.value.trim() || DEFAULT_PRAYER_SETTINGS.city,
        country: countryInput.value.trim() || DEFAULT_PRAYER_SETTINGS.country,
        notifyEnabled: notifyEnabled.checked
    });
    await refresh(true);
}

async function init() {
    const settings = { ...DEFAULT_PRAYER_SETTINGS, ...(await chrome.storage.local.get(DEFAULT_PRAYER_SETTINGS)) };
    cityInput.value = settings.city;
    countryInput.value = settings.country;
    currentFormat = settings.timeFormat === '12h' ? '12h' : '24h';
    formatBtn.textContent = currentFormat;
    notifyEnabled.checked = Boolean(settings.notifyEnabled);

    formatBtn.addEventListener('click', async () => {
        currentFormat = currentFormat === '24h' ? '12h' : '24h';
        formatBtn.textContent = currentFormat;
        await chrome.storage.local.set({ timeFormat: currentFormat });
        if (currentCache) render(currentCache);
    });

    const onLocationInput = () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(saveAndRefresh, 600);
    };
    cityInput.addEventListener('input', onLocationInput);
    countryInput.addEventListener('input', onLocationInput);
    notifyEnabled.addEventListener('change', async () => {
        await chrome.storage.local.set({ notifyEnabled: notifyEnabled.checked });
    });
    refreshBtn.addEventListener('click', () => refresh(true));

    await refresh(false);
}

init();
