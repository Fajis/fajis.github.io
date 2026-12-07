const currencySelect = document.getElementById('currencySelect');
const unitSelect = document.getElementById('unitSelect');
const alertEnabled = document.getElementById('alertEnabled');
const alertKarat = document.getElementById('alertKarat');
const targetPriceInput = document.getElementById('targetPrice');
const targetUnitCurrency = document.getElementById('targetUnitCurrency');
const alertStateEl = document.getElementById('alertState');
const statusText = document.getElementById('statusText');
const refreshBtn = document.getElementById('refreshBtn');
const testAlertBtn = document.getElementById('testAlertBtn');

let currentQuote = null;
let isFetching = false;
let checkDebounce = null;

function populateCurrencies() {
    const options = GOLD_CURRENCIES.map(item =>
        new Option(`${item.country} — ${item.code}`, item.code)
    );
    currencySelect.replaceChildren(...options);
}

function updateUnitLabels() {
    const unitLabel = (GOLD_UNITS[unitSelect.value] || GOLD_UNITS.gram).label;
    document.querySelectorAll('.unit-tag').forEach(el => {
        el.textContent = `per ${unitLabel}`;
    });
    targetUnitCurrency.textContent = `${unitLabel} · ${currencySelect.value}`;
}

function renderQuote(quote) {
    currentQuote = quote;
    if (!quote) return;

    GOLD_KARATS.forEach(karat => {
        const value = computeGoldPrice(quote.spotUsd, quote.fxRate, unitSelect.value, karat);
        const el = document.getElementById(`price${karat}k`);
        if (el) el.textContent = `${formatGoldValue(value)} ${quote.currency}`;
    });

    const target = parseFloat(targetPriceInput.value) || 0;
    const tracked = computeGoldPrice(quote.spotUsd, quote.fxRate, unitSelect.value, alertKarat.value);
    const hit = alertEnabled.checked && target > 0 && tracked <= target;

    alertStateEl.classList.toggle('is-active', alertEnabled.checked && !hit);
    alertStateEl.classList.toggle('is-hit', hit);
    if (!alertEnabled.checked) {
        alertStateEl.textContent = 'Off';
    } else if (hit) {
        alertStateEl.textContent = 'Target hit';
    } else {
        alertStateEl.textContent = 'Watching';
    }

    const time = new Date(quote.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    statusText.textContent = `Spot $${quote.spotUsd.toFixed(2)}/oz · ${time}`;
}

async function saveSettings(triggerCheck = false) {
    const settings = {
        currency: currencySelect.value,
        unit: unitSelect.value,
        alertKarat: Number(alertKarat.value),
        alertEnabled: alertEnabled.checked,
        targetPrice: parseFloat(targetPriceInput.value) || 0,
        alertTriggered: false
    };
    await chrome.storage.local.set(settings);
    updateUnitLabels();

    if (triggerCheck) {
        await refreshLive();
    } else if (currentQuote) {
        renderQuote(currentQuote);
    }
}

async function refreshLive(silent = false) {
    if (isFetching) return;
    isFetching = true;
    if (!silent) statusText.textContent = 'Updating…';
    try {
        const quote = await fetchGoldQuote(currencySelect.value);
        await chrome.storage.local.set({ lastQuote: quote });
        renderQuote(quote);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    } catch (error) {
        console.error('Popup fetch error:', error);
        statusText.textContent = 'Offline or rate error';
    } finally {
        isFetching = false;
    }
}

async function init() {
    populateCurrencies();
    const localData = await chrome.storage.local.get({ ...DEFAULT_SETTINGS, lastQuote: null });

    const settings = { ...DEFAULT_SETTINGS, ...localData };
    currencySelect.value = settings.currency;
    unitSelect.value = settings.unit;
    alertKarat.value = String(settings.alertKarat);
    alertEnabled.checked = Boolean(settings.alertEnabled);
    targetPriceInput.value = settings.targetPrice > 0 ? String(settings.targetPrice) : '';

    updateUnitLabels();
    if (localData.lastQuote && localData.lastQuote.currency === settings.currency) {
        renderQuote(localData.lastQuote);
    }

    currencySelect.addEventListener('change', () => saveSettings(true));
    unitSelect.addEventListener('change', () => {
        saveSettings(false);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    });
    alertKarat.addEventListener('change', () => {
        saveSettings(false);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    });
    alertEnabled.addEventListener('change', () => {
        saveSettings(false);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    });
    targetPriceInput.addEventListener('input', () => {
        saveSettings(false);
        clearTimeout(checkDebounce);
        checkDebounce = setTimeout(() => {
            chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
        }, 600);
    });
    testAlertBtn.addEventListener('click', () => {
        chrome.notifications.getPermissionLevel(level => {
            if (level !== 'granted') {
                statusText.textContent = `Notifications blocked (${level})`;
                return;
            }
            chrome.runtime.sendMessage({ type: 'TEST_NOTIFICATION' }, response => {
                if (chrome.runtime.lastError) {
                    statusText.textContent = `Error: ${chrome.runtime.lastError.message}`;
                } else if (response?.ok) {
                    statusText.textContent = 'Test sent (check macOS Notifications)';
                } else {
                    statusText.textContent = `Failed: ${response?.error || 'unknown'}`;
                }
            });
        });
    });
    refreshBtn.addEventListener('click', () => refreshLive(false));

    await refreshLive(false);
    const liveTimer = setInterval(() => refreshLive(true), 10000);
    window.addEventListener('unload', () => clearInterval(liveTimer));
}

init();
