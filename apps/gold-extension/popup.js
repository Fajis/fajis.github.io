const currencySelect = document.getElementById('currencySelect');
const unitSelect = document.getElementById('unitSelect');
const alertEnabled = document.getElementById('alertEnabled');
const alertPurity = document.getElementById('alertPurity');
const alertDirection = document.getElementById('alertDirection');
const targetPriceInput = document.getElementById('targetPrice');
const targetUnitCurrency = document.getElementById('targetUnitCurrency');
const alertStateEl = document.getElementById('alertState');
const sellDiscountInput = document.getElementById('sellDiscount');
const holdingsQtyInput = document.getElementById('holdingsQty');
const breakEvenInput = document.getElementById('breakEvenPrice');
const sellEstimateEl = document.getElementById('sellEstimate');
const holdingsUnitLabel = document.getElementById('holdingsUnitLabel');
const breakEvenCurrency = document.getElementById('breakEvenCurrency');
const portfolioSummary = document.getElementById('portfolioSummary');
const payoutValue = document.getElementById('payoutValue');
const breakEvenTotalWrap = document.getElementById('breakEvenTotalWrap');
const breakEvenTotal = document.getElementById('breakEvenTotal');
const netPnlWrap = document.getElementById('netPnlWrap');
const netPnlValue = document.getElementById('netPnlValue');
const spotEquivHint = document.getElementById('spotEquivHint');
const spotEquivValue = document.getElementById('spotEquivValue');
const useSpotEquivBtn = document.getElementById('useSpotEquivBtn');
const portfolioTabPill = document.getElementById('portfolioTabPill');
const statusText = document.getElementById('statusText');
const refreshBtn = document.getElementById('refreshBtn');
const errorBanner = document.getElementById('errorBanner');
const errorText = document.getElementById('errorText');
const retryBtn = document.getElementById('retryBtn');
const heroCaption = document.getElementById('heroCaption');
const unitTabs = document.querySelectorAll('#unitTabs button');

let currentQuote = null;
let isFetching = false;
let checkDebounce = null;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function fitCardText(el) {
    const sizes = el.dataset.fit === 'hero' ? ['22px', '19px', '16px'] : ['12px', '11px', '10px'];
    el.style.fontSize = '';
    for (const size of sizes) {
        if (el.scrollWidth <= el.clientWidth) return;
        el.style.fontSize = size;
    }
}

function animateNumber(el, target, formatFn, duration = 360) {
    if (!el || isNaN(target)) return;
    if (el._rafId) cancelAnimationFrame(el._rafId);
    const startVal = typeof el._numVal === 'number' ? el._numVal : target;
    if (true) {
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
    heroCaption.textContent = `${currencySelect.value} per ${unitLabel}`;
    unitTabs.forEach(btn => {
        const active = btn.dataset.unit === unitSelect.value;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
    });
    targetUnitCurrency.textContent = currencySelect.value;
    holdingsUnitLabel.textContent = unitLabel;
    breakEvenCurrency.textContent = currencySelect.value;
}

function renderQuote(quote) {
    currentQuote = quote;
    if (!quote) return;

    const purities = METALS.XAU.purities;
    const valueEls = document.querySelectorAll('#karatGrid .purity-value');

    purities.forEach((p, idx) => {
        const value = computeGoldPrice(quote.spotUsd, quote.fxRate, unitSelect.value, p.label, 'XAU');
        if (valueEls[idx]) {
            animateNumber(valueEls[idx], value, v => formatGoldValue(v));
        }
    });

    const discount = Math.min(Math.max(parseFloat(sellDiscountInput.value) || 0, 0), 99.9);
    const spot24k = computeGoldPrice(quote.spotUsd, quote.fxRate, unitSelect.value, '24K', 'XAU');
    const netSell24k = computeNetSellPrice(spot24k, discount);

    if (discount > 0) {
        const labelSpan = document.createElement('span');
        labelSpan.className = 'sell-label';
        labelSpan.textContent = `SELL −${discount.toFixed(2).replace(/\.00$/, '')}%`;
        const valSpan = document.createElement('span');
        valSpan.className = 'sell-val';
        valSpan.textContent = `${formatGoldValue(netSell24k)} ${quote.currency}`;
        sellEstimateEl.replaceChildren(labelSpan, valSpan);
        sellEstimateEl.hidden = false;
    } else {
        sellEstimateEl.hidden = true;
    }

    const holdings = Math.max(parseFloat(holdingsQtyInput.value) || 0, 0);
    const breakEvenPerUnit = Math.max(parseFloat(breakEvenInput.value) || 0, 0);
    if (holdings > 0) {
        const estPayout = netSell24k * holdings;
        payoutValue.textContent = `${formatGoldValue(estPayout)} ${quote.currency}`;
        if (breakEvenPerUnit > 0) {
            const totalCost = breakEvenPerUnit * holdings;
            const netPnl = estPayout - totalCost;
            const sign = netPnl >= 0 ? '+' : '−';
            breakEvenTotal.textContent = `${formatGoldValue(totalCost)} ${quote.currency}`;
            netPnlValue.textContent = `${sign}${formatGoldValue(Math.abs(netPnl))} ${quote.currency}`;
            netPnlValue.classList.toggle('is-gain', netPnl >= 0);
            netPnlValue.classList.toggle('is-loss', netPnl < 0);
            breakEvenTotalWrap.hidden = false;
            netPnlWrap.hidden = false;
        } else {
            breakEvenTotalWrap.hidden = true;
            netPnlWrap.hidden = true;
        }
        portfolioSummary.hidden = false;
        portfolioTabPill.textContent = `${formatGoldValue(estPayout)} ${quote.currency}`;
        portfolioTabPill.hidden = false;
    } else {
        portfolioSummary.hidden = true;
        if (discount > 0) {
            portfolioTabPill.textContent = `−${discount.toFixed(2).replace(/\.00$/, '')}%`;
            portfolioTabPill.hidden = false;
        } else {
            portfolioTabPill.hidden = true;
        }
    }

    if (discount > 0 && breakEvenPerUnit > 0) {
        const spotEquiv = computeSpotEquivalent(breakEvenPerUnit, discount);
        spotEquivValue.textContent = `${formatGoldValue(spotEquiv)} ${quote.currency}`;
        spotEquivHint.dataset.value = spotEquiv.toFixed(2);
        spotEquivHint.hidden = false;
    } else {
        spotEquivHint.hidden = true;
    }

    const target = parseFloat(targetPriceInput.value) || 0;
    const tracked = computeGoldPrice(quote.spotUsd, quote.fxRate, unitSelect.value, alertPurity.value, 'XAU');
    const hit = alertEnabled.checked && isTargetHit(tracked, target, alertDirection.value);

    alertStateEl.classList.toggle('is-active', alertEnabled.checked && !hit);
    alertStateEl.classList.toggle('is-hit', hit);
    if (!alertEnabled.checked) {
        alertStateEl.textContent = 'Off';
    } else if (hit) {
        alertStateEl.textContent = 'Target hit';
    } else {
        alertStateEl.textContent = 'Watching';
    }

    document.querySelectorAll('#karatGrid .karat-card').forEach(card => {
        card.classList.toggle('is-tracked', alertEnabled.checked && card.dataset.purity === alertPurity.value);
    });

    const time = new Date(quote.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    statusText.textContent = `Spot $${quote.spotUsd.toFixed(2)}/oz · ${time}`;
}

async function saveSettings(triggerCheck = false) {
    const settings = {
        metal: 'XAU',
        currency: currencySelect.value,
        unit: unitSelect.value,
        alertPurity: alertPurity.value,
        alertDirection: alertDirection.value,
        alertEnabled: alertEnabled.checked,
        targetPrice: parseFloat(targetPriceInput.value) || 0,
        sellDiscount: Math.min(Math.max(parseFloat(sellDiscountInput.value) || 0, 0), 99.9),
        holdingsQty: Math.max(parseFloat(holdingsQtyInput.value) || 0, 0),
        breakEvenPrice: Math.max(parseFloat(breakEvenInput.value) || 0, 0),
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
    refreshBtn.classList.add('is-loading');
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
        refreshBtn.classList.remove('is-loading');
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
    alertDirection.value = settings.alertDirection === 'above' ? 'above' : 'below';
    alertEnabled.checked = Boolean(settings.alertEnabled);
    targetPriceInput.value = settings.targetPrice > 0 ? String(settings.targetPrice) : '';
    sellDiscountInput.value = settings.sellDiscount > 0 ? String(settings.sellDiscount) : '';
    holdingsQtyInput.value = settings.holdingsQty > 0 ? String(settings.holdingsQty) : '';
    breakEvenInput.value = settings.breakEvenPrice > 0 ? String(settings.breakEvenPrice) : '';

    updateUnitLabels();
    if (localData.lastQuote && localData.lastQuote.currency === settings.currency) {
        renderQuote(localData.lastQuote);
    }

    unitTabs.forEach(btn => {
        btn.addEventListener('click', () => {
            if (unitSelect.value === btn.dataset.unit) return;
            unitSelect.value = btn.dataset.unit;
            unitSelect.dispatchEvent(new Event('change'));
        });
    });
    currencySelect.addEventListener('change', () => saveSettings(true));
    [unitSelect, alertPurity, alertDirection, alertEnabled].forEach(el => {
        el.addEventListener('change', () => {
            saveSettings(false);
            chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
        });
    });
    targetPriceInput.addEventListener('input', () => {
        saveSettings(false);
        clearTimeout(checkDebounce);
        checkDebounce = setTimeout(() => {
            chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
        }, 600);
    });
    [sellDiscountInput, holdingsQtyInput, breakEvenInput].forEach(input => {
        input.addEventListener('input', () => saveSettings(false));
    });
    useSpotEquivBtn.addEventListener('click', () => {
        const val = parseFloat(spotEquivHint.dataset.value);
        if (val > 0) {
            targetPriceInput.value = String(val);
            saveSettings(false);
            chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
        }
    });
    refreshBtn.addEventListener('click', () => refreshLive(false));
    retryBtn.addEventListener('click', () => refreshLive(false));

    await refreshLive(false);
    const liveTimer = setInterval(() => refreshLive(true), 10000);
    window.addEventListener('unload', () => clearInterval(liveTimer));
}

init();
