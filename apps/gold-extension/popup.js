const metalSelect = document.getElementById('metalSelect');
const metalEyebrow = document.getElementById('metalEyebrow');
const metalTitle = document.getElementById('metalTitle');
const currencySelect = document.getElementById('currencySelect');
const unitSelect = document.getElementById('unitSelect');
const alertEnabled = document.getElementById('alertEnabled');
const alertPurity = document.getElementById('alertPurity');
const targetPriceInput = document.getElementById('targetPrice');
const targetUnitCurrency = document.getElementById('targetUnitCurrency');
const alertStateEl = document.getElementById('alertState');
const statusText = document.getElementById('statusText');
const refreshBtn = document.getElementById('refreshBtn');

let currentQuote = null;
let isFetching = false;
let checkDebounce = null;

function populateCurrencies() {
    const options = GOLD_CURRENCIES.map(item =>
        new Option(`${item.country} — ${item.code}`, item.code)
    );
    currencySelect.replaceChildren(...options);
}

function populatePurities(preferred) {
    const metal = METALS[metalSelect.value] || METALS.XAU;
    metalEyebrow.textContent = `${metalSelect.value} LIVE`;
    metalTitle.textContent = `${metal.name} Price`;

    const options = metal.purities.map(p => new Option(p.label, p.label));
    alertPurity.replaceChildren(...options);
    if (preferred && metal.purities.some(p => p.label === preferred)) {
        alertPurity.value = preferred;
    }

    const nameEls = document.querySelectorAll('#karatGrid .purity-name');
    metal.purities.forEach((p, idx) => {
        if (nameEls[idx]) nameEls[idx].textContent = p.label;
    });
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

    const metalKey = quote.metal || metalSelect.value;
    const metal = METALS[metalKey] || METALS.XAU;
    const valueEls = document.querySelectorAll('#karatGrid .purity-value');

    metal.purities.forEach((p, idx) => {
        const value = computeGoldPrice(quote.spotUsd, quote.fxRate, unitSelect.value, p.label, metalKey);
        if (valueEls[idx]) valueEls[idx].textContent = `${formatGoldValue(value)} ${quote.currency}`;
    });

    const target = parseFloat(targetPriceInput.value) || 0;
    const tracked = computeGoldPrice(quote.spotUsd, quote.fxRate, unitSelect.value, alertPurity.value, metalKey);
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
        metal: metalSelect.value,
        currency: currencySelect.value,
        unit: unitSelect.value,
        alertPurity: alertPurity.value,
        alertEnabled: alertEnabled.checked,
        targetPrice: parseFloat(targetPriceInput.value) || 0,
        alertTriggered: false
    };
    await chrome.storage.local.set(settings);
    updateUnitLabels();

    if (triggerCheck) {
        await refreshLive(false);
    } else if (currentQuote) {
        renderQuote(currentQuote);
    }
}

async function refreshLive(silent = false) {
    if (isFetching) return;
    isFetching = true;
    if (!silent) statusText.textContent = 'Updating…';
    try {
        const quote = await fetchGoldQuote(currencySelect.value, metalSelect.value);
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

    metalSelect.value = METALS[settings.metal] ? settings.metal : 'XAU';
    currencySelect.value = settings.currency;
    unitSelect.value = settings.unit;
    populatePurities(settings.alertPurity);
    alertEnabled.checked = Boolean(settings.alertEnabled);
    targetPriceInput.value = settings.targetPrice > 0 ? String(settings.targetPrice) : '';

    updateUnitLabels();
    if (localData.lastQuote && localData.lastQuote.currency === settings.currency && localData.lastQuote.metal === metalSelect.value) {
        renderQuote(localData.lastQuote);
    }

    metalSelect.addEventListener('change', () => {
        populatePurities();
        saveSettings(true);
    });
    currencySelect.addEventListener('change', () => saveSettings(true));
    unitSelect.addEventListener('change', () => {
        saveSettings(false);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    });
    alertPurity.addEventListener('change', () => {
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
    refreshBtn.addEventListener('click', () => refreshLive(false));

    await refreshLive(false);
    const liveTimer = setInterval(() => refreshLive(true), 10000);
    window.addEventListener('unload', () => clearInterval(liveTimer));
}

init();
