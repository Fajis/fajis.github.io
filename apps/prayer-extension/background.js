importScripts('shared.js');

const ALARM_NAME = 'checkPrayerTime';

async function updatePrayerBadge(force = false) {
    const settings = { ...DEFAULT_PRAYER_SETTINGS, ...(await chrome.storage.local.get(DEFAULT_PRAYER_SETTINGS)) };
    try {
        const cache = await getTimings(settings.city, settings.country, force);
        const next = getNextPrayer(cache.timings);

        await chrome.action.setBadgeText({ text: formatCountdownBadge(next.diffMinutes) });
        await chrome.action.setBadgeBackgroundColor({
            color: next.diffMinutes <= 10 ? '#16a34a' : '#ffb000'
        });

        if (settings.notifyEnabled && next.diffMinutes === 0) {
            const key = `${cache.dateKey}:${next.name}`;
            if (settings.lastNotifiedKey !== key) {
                chrome.notifications.create(`prayer-${key}`, {
                    type: 'basic',
                    iconUrl: chrome.runtime.getURL('icon.png'),
                    title: `${next.name} Prayer Time`,
                    message: `${next.name} (${formatPrayerTime(next.time, settings.timeFormat)}) in ${settings.city}, ${settings.country}.`,
                    priority: 2
                });
                await chrome.storage.local.set({ lastNotifiedKey: key });
            }
        }
    } catch (error) {
        console.error('Prayer background check failed:', error);
    }
}

function ensureAlarm() {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: 1 });
}

chrome.runtime.onInstalled.addListener(() => {
    ensureAlarm();
    updatePrayerBadge(true);
});

chrome.runtime.onStartup.addListener(() => {
    ensureAlarm();
    updatePrayerBadge(false);
});

chrome.alarms.onAlarm.addListener(alarm => {
    if (alarm.name === ALARM_NAME) updatePrayerBadge(false);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'REFRESH_PRAYER') {
        updatePrayerBadge(Boolean(message.force)).then(() => sendResponse({ ok: true }));
        return true;
    }
    return false;
});
