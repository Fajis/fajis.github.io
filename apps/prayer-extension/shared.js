const PRAYER_NAMES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const PRAYER_COUNTRIES = [
    { country: 'Bahrain', defaultCity: 'Manama' },
    { country: 'India', defaultCity: 'Kochi' },
    { country: 'United Arab Emirates', defaultCity: 'Dubai' },
    { country: 'Saudi Arabia', defaultCity: 'Riyadh' },
    { country: 'Kuwait', defaultCity: 'Kuwait City' },
    { country: 'Oman', defaultCity: 'Muscat' },
    { country: 'Qatar', defaultCity: 'Doha' },
    { country: 'Malaysia', defaultCity: 'Kuala Lumpur' },
    { country: 'Indonesia', defaultCity: 'Jakarta' },
    { country: 'Singapore', defaultCity: 'Singapore' },
    { country: 'Pakistan', defaultCity: 'Karachi' },
    { country: 'Bangladesh', defaultCity: 'Dhaka' },
    { country: 'Turkey', defaultCity: 'Istanbul' },
    { country: 'Egypt', defaultCity: 'Cairo' },
    { country: 'United Kingdom', defaultCity: 'London' },
    { country: 'United States', defaultCity: 'New York' },
    { country: 'Canada', defaultCity: 'Toronto' },
    { country: 'Australia', defaultCity: 'Sydney' }
];

const DEFAULT_PRAYER_SETTINGS = {
    mode: 'city',
    city: 'Manama',
    country: 'Bahrain',
    lat: null,
    lon: null,
    timeFormat: '24h',
    notifyEnabled: false,
    lastNotifiedKey: ''
};

function todayDateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function getTimings(settings, force = false) {
    const dateKey = todayDateKey();
    const mode = settings.mode === 'coords' && settings.lat != null && settings.lon != null ? 'coords' : 'city';
    const city = settings.city || 'Manama';
    const country = settings.country || 'Bahrain';

    const cached = await chrome.storage.local.get('prayerCache');
    const c = cached.prayerCache;
    if (!force && c && c.dateKey === dateKey && c.mode === mode) {
        if (mode === 'coords' && c.lat === settings.lat && c.lon === settings.lon) return c;
        if (mode === 'city' && c.city.toLowerCase() === city.toLowerCase() && c.country.toLowerCase() === country.toLowerCase()) return c;
    }

    const url = mode === 'coords'
        ? `https://api.aladhan.com/v1/timings?latitude=${encodeURIComponent(settings.lat)}&longitude=${encodeURIComponent(settings.lon)}`
        : `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Aladhan HTTP ${res.status}`);
    const json = await res.json();
    const raw = json?.data?.timings;
    if (!raw) throw new Error('Missing timings');

    const timings = {};
    PRAYER_NAMES.forEach(name => {
        timings[name] = String(raw[name] || '').split(' ')[0];
    });

    const tz = json.data?.meta?.timezone || '';
    const entry = {
        dateKey,
        mode,
        city,
        country,
        lat: settings.lat,
        lon: settings.lon,
        label: mode === 'coords' ? (tz || `${Number(settings.lat).toFixed(2)}, ${Number(settings.lon).toFixed(2)}`) : `${city}, ${country}`,
        timings,
        readable: json.data.date?.readable || dateKey
    };
    await chrome.storage.local.set({ prayerCache: entry });
    return entry;
}

function getNextPrayer(timings, now = new Date()) {
    const nowMin = now.getHours() * 60 + now.getMinutes();
    for (const name of PRAYER_NAMES) {
        const [h, m] = (timings[name] || '').split(':').map(Number);
        if (isNaN(h) || isNaN(m)) continue;
        const pMin = h * 60 + m;
        if (pMin >= nowMin) {
            return { name, time: timings[name], diffMinutes: pMin - nowMin };
        }
    }
    const [fh, fm] = (timings.Fajr || '05:00').split(':').map(Number);
    return { name: 'Fajr', time: timings.Fajr, diffMinutes: (24 * 60 - nowMin) + (fh * 60 + fm) };
}

function formatCountdownBadge(diffMinutes) {
    if (diffMinutes <= 0) return 'NOW';
    if (diffMinutes < 60) return `${diffMinutes}m`;
    const h = Math.floor(diffMinutes / 60);
    const m = diffMinutes % 60;
    return m === 0 ? `${h}h` : `${h}h${m}`;
}

function formatCountdownLong(diffMinutes) {
    if (diffMinutes <= 0) return 'Now';
    const h = Math.floor(diffMinutes / 60);
    const m = diffMinutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function formatPrayerTime(hhmm, timeFormat = '24h') {
    const [hStr, mStr] = String(hhmm || '').split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (isNaN(h) || isNaN(m)) return hhmm || '—';
    if (timeFormat !== '12h') {
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}
