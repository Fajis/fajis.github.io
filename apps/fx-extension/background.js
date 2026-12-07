importScripts('shared.js');

const ALARM_NAME = 'checkFxRate';

async function checkFxAndNotify() {
    const settings = { ...DEFAULT_FX_SETTINGS, ...(await chrome.storage.local.get(DEFAULT_FX_SETTINGS)) };
    try {
        const quote = await fetchPairRate(settings.base, settings.target);
        await chrome.storage.local.set({ lastQuote: quote });

        await chrome.action.setBadgeText({ text: formatFxBadge(quote.rate) });
        const hit = settings.alertEnabled && settings.targetRate > 0 && quote.rate >= settings.targetRate;
        await chrome.action.setBadgeBackgroundColor({ color: hit ? '#16a34a' : '#ffb000' });

        if (settings.alertEnabled && settings.targetRate > 0) {
            if (hit && !settings.alertTriggered) {
                chrome.notifications.create(`fx-alert-${Date.now()}`, {
                    type: 'basic',
                    iconUrl: chrome.runtime.getURL('icon.png'),
                    title: 'FX Target Rate Reached',
                    message: `1 ${quote.base} = ${quote.rate.toFixed(4)} ${quote.target} (target: ${settings.targetRate}).`,
                    priority: 2
                });
                await chrome.storage.local.set({ alertTriggered: true });
            } else if (!hit && settings.alertTriggered) {
                await chrome.storage.local.set({ alertTriggered: false });
            }
        }
    } catch (error) {
        console.error('FX background check failed:', error);
    }
}

function ensureAlarm() {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: 1 });
}

chrome.runtime.onInstalled.addListener(() => {
    ensureAlarm();
    checkFxAndNotify();
});

chrome.runtime.onStartup.addListener(() => {
    ensureAlarm();
    checkFxAndNotify();
});

chrome.alarms.onAlarm.addListener(alarm => {
    if (alarm.name === ALARM_NAME) checkFxAndNotify();
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'CHECK_NOW') {
        checkFxAndNotify().then(() => sendResponse({ ok: true }));
        return true;
    }
    return false;
});
