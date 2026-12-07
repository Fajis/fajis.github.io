importScripts('shared.js');

const ALARM_NAME = 'checkGoldPrice';

async function getSettings() {
    const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS, ...stored };
}

function showNotification(title, message) {
    return new Promise(resolve => {
        chrome.notifications.create(`gold-alert-${Date.now()}`, {
            type: 'basic',
            iconUrl: chrome.runtime.getURL('icon.png'),
            title,
            message,
            priority: 2
        }, id => {
            const err = chrome.runtime.lastError;
            if (err) {
                console.error('Notification error:', err.message);
                resolve({ ok: false, error: err.message });
            } else {
                resolve({ ok: Boolean(id), id });
            }
        });
    });
}

async function checkGoldAndNotify() {
    const settings = await getSettings();
    try {
        const quote = await fetchGoldQuote(settings.currency);
        await chrome.storage.local.set({ lastQuote: quote });

        const trackedPrice = computeGoldPrice(
            quote.spotUsd,
            quote.fxRate,
            settings.unit,
            settings.alertKarat
        );

        await chrome.action.setBadgeText({ text: formatBadgeValue(trackedPrice) });
        const belowTarget = settings.alertEnabled && settings.targetPrice > 0 && trackedPrice <= settings.targetPrice;
        await chrome.action.setBadgeBackgroundColor({
            color: belowTarget ? '#16a34a' : '#ffb000'
        });

        if (settings.alertEnabled && settings.targetPrice > 0) {
            if (belowTarget && !settings.alertTriggered) {
                const unitLabel = (GOLD_UNITS[settings.unit] || GOLD_UNITS.gram).label;
                await showNotification(
                    'Gold Price Target Reached',
                    `${settings.alertKarat}K ${unitLabel} is ${formatGoldValue(trackedPrice)} ${quote.currency} (target: ${formatGoldValue(settings.targetPrice)} ${quote.currency}).`
                );
                await chrome.storage.local.set({ alertTriggered: true });
            } else if (!belowTarget && settings.alertTriggered) {
                await chrome.storage.local.set({ alertTriggered: false });
            }
        }
    } catch (error) {
        console.error('Background gold check failed:', error);
    }
}

function ensureAlarm() {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: 1 });
}

chrome.runtime.onInstalled.addListener(() => {
    ensureAlarm();
    checkGoldAndNotify();
});

chrome.runtime.onStartup.addListener(() => {
    ensureAlarm();
    checkGoldAndNotify();
});

chrome.alarms.onAlarm.addListener(alarm => {
    if (alarm.name === ALARM_NAME) {
        checkGoldAndNotify();
    }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'CHECK_NOW') {
        checkGoldAndNotify().then(() => sendResponse({ ok: true }));
        return true;
    }
    if (message?.type === 'TEST_NOTIFICATION') {
        showNotification(
            'Gold Price Tracker',
            'Notifications are working! You will be alerted when gold drops below your target.'
        ).then(result => sendResponse(result));
        return true;
    }
    return false;
});
