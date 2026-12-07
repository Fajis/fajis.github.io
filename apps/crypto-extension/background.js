importScripts('shared.js');

const ALARM_NAME = 'checkCryptoPrice';

async function checkCryptoAndNotify() {
    const settings = { ...DEFAULT_CRYPTO_SETTINGS, ...(await chrome.storage.local.get(DEFAULT_CRYPTO_SETTINGS)) };
    try {
        const quote = await fetchCoinPrice(settings.coinId, settings.currency);
        await chrome.storage.local.set({ lastQuote: quote });

        await chrome.action.setBadgeText({ text: formatCryptoBadge(quote.price) });
        const hit = settings.alertEnabled && settings.targetPrice > 0 && (
            settings.alertDirection === 'above'
                ? quote.price >= settings.targetPrice
                : quote.price <= settings.targetPrice
        );
        await chrome.action.setBadgeBackgroundColor({ color: hit ? '#16a34a' : '#ffb000' });

        if (settings.alertEnabled && settings.targetPrice > 0) {
            if (hit && !settings.alertTriggered) {
                const coin = COINS.find(c => c.id === settings.coinId) || COINS[0];
                chrome.notifications.create(`crypto-alert-${Date.now()}`, {
                    type: 'basic',
                    iconUrl: chrome.runtime.getURL('icon.png'),
                    title: `${coin.symbol} Price Alert`,
                    message: `${coin.name} is ${formatCryptoPrice(quote.price)} ${quote.currency} (${settings.alertDirection} ${formatCryptoPrice(settings.targetPrice)}).`,
                    priority: 2
                });
                await chrome.storage.local.set({ alertTriggered: true });
            } else if (!hit && settings.alertTriggered) {
                await chrome.storage.local.set({ alertTriggered: false });
            }
        }
    } catch (error) {
        console.error('Crypto background check failed:', error);
    }
}

function ensureAlarm() {
    chrome.alarms.create(ALARM_NAME, { periodInMinutes: 1 });
}

chrome.runtime.onInstalled.addListener(() => {
    ensureAlarm();
    checkCryptoAndNotify();
});

chrome.runtime.onStartup.addListener(() => {
    ensureAlarm();
    checkCryptoAndNotify();
});

chrome.alarms.onAlarm.addListener(alarm => {
    if (alarm.name === ALARM_NAME) checkCryptoAndNotify();
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'CHECK_NOW') {
        checkCryptoAndNotify().then(() => sendResponse({ ok: true }));
        return true;
    }
    return false;
});
