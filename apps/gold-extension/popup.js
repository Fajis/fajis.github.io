const currencySelect = document.getElementById('currencySelect');
const unitSelect = document.getElementById('unitSelect');
const alertEnabled = document.getElementById('alertEnabled');
const alertPurity = document.getElementById('alertPurity');
const targetPriceInput = document.getElementById('targetPrice');
const targetUnitCurrency = document.getElementById('targetUnitCurrency');
const alertStateEl = document.getElementById('alertState');
const statusText = document.getElementById('statusText');
const refreshBtn = document.getElementById('refreshBtn');
const errorBanner = document.getElementById('errorBanner');
const errorText = document.getElementById('errorText');
const retryBtn = document.getElementById('retryBtn');

let currentQuote = null;
let isFetching = false;
let checkDebounce = null;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function fitCardText(el) {
    el.style.fontSize = '';
    if (el.scrollWidth <= el.clientWidth) return;
    el.style.fontSize = '12.5px';
    if (el.scrollWidth <= el.clientWidth) return;
    el.style.fontSize = '11px';
}

function animateNumber(el, target, formatFn, duration = 360) {
    if (!el || isNaN(target)) return;
    if (el._rafId) cancelAnimationFrame(el._rafId);
    const startVal = typeof el._numVal === 'number' ? el._numVal : target;
    if (reduceMotion || startVal === target) {
        el._numVal = target;
        el.textContent = formatFn(target);
        fitCardText(el);
        return;
    }
    const startTime = performance.now();
    function tick(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = startVal + (target - startVal) * eased;
        el._numVal = current;
        el.textContent = formatFn(current);
        fitCardText(el);
        if (t < 1) {
            el._rafId = requestAnimationFrame(tick);
        } else {
            el._numVal = target;
            el.textContent = formatFn(target);
            fitCardText(el);
        }
    }
    el._rafId = requestAnimationFrame(tick);
}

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

    const purities = METALS.XAU.purities;
    const valueEls = document.querySelectorAll('#karatGrid .purity-value');

    purities.forEach((p, idx) => {
        const value = computeGoldPrice(quote.spotUsd, quote.fxRate, unitSelect.value, p.label, 'XAU');
        if (valueEls[idx]) {
            animateNumber(valueEls[idx], value, v => `${formatGoldValue(v)} ${quote.currency}`);
        }
    });

    const target = parseFloat(targetPriceInput.value) || 0;
    const tracked = computeGoldPrice(quote.spotUsd, quote.fxRate, unitSelect.value, alertPurity.value, 'XAU');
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
        metal: 'XAU',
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
        const quote = await fetchGoldQuote(currencySelect.value, 'XAU');
        errorBanner.hidden = true;
        await chrome.storage.local.set({ lastQuote: quote });
        renderQuote(quote);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    } catch (error) {
        console.error('Popup fetch error:', error);
        errorText.textContent = 'Offline or rate unavailable.';
        errorBanner.hidden = false;
        statusText.textContent = 'Connection error';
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
    if (METALS.XAU.purities.some(p => p.label === settings.alertPurity)) {
        alertPurity.value = settings.alertPurity;
    }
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
    retryBtn.addEventListener('click', () => refreshLive(false));

    await refreshLive(false);
    const liveTimer = setInterval(() => refreshLive(true), 10000);
    window.addEventListener('unload', () => clearInterval(liveTimer));
}

init();
