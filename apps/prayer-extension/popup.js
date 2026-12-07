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
        statusText.textContent = 'City not found';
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
