const PRAYER_NAMES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const DEFAULT_PRAYER_SETTINGS = {
    city: 'Manama',
    country: 'Bahrain',
    timeFormat: '24h',
    notifyEnabled: false,
    lastNotifiedKey: ''
};

function todayDateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function getTimings(city, country, force = false) {
    const dateKey = todayDateKey();
    const cached = await chrome.storage.local.get('prayerCache');
    const c = cached.prayerCache;
    if (!force && c && c.dateKey === dateKey && c.city.toLowerCase() === city.toLowerCase() && c.country.toLowerCase() === country.toLowerCase()) {
        return c;
    }

    const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Aladhan HTTP ${res.status}`);
    const json = await res.json();
    const raw = json?.data?.timings;
    if (!raw) throw new Error('Missing timings');

    const timings = {};
    PRAYER_NAMES.forEach(name => {
        timings[name] = String(raw[name] || '').split(' ')[0];
    });

    const entry = { dateKey, city, country, timings, readable: json.data.date?.readable || dateKey };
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
