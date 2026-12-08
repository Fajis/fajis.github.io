const baseSelect = document.getElementById('baseSelect');
const targetSelect = document.getElementById('targetSelect');
const swapBtn = document.getElementById('swapBtn');
const refreshBtn = document.getElementById('refreshBtn');
const pairLabel = document.getElementById('pairLabel');
const rateValue = document.getElementById('rateValue');
const amountInput = document.getElementById('amountInput');
const amountBaseLabel = document.getElementById('amountBaseLabel');
const convertedTargetLabel = document.getElementById('convertedTargetLabel');
const convertedValue = document.getElementById('convertedValue');
const alertEnabled = document.getElementById('alertEnabled');
const alertState = document.getElementById('alertState');
const targetRateInput = document.getElementById('targetRateInput');
const targetPairHint = document.getElementById('targetPairHint');
const statusText = document.getElementById('statusText');
const errorBanner = document.getElementById('errorBanner');
const errorText = document.getElementById('errorText');
const retryBtn = document.getElementById('retryBtn');

let currentQuote = null;
let debounceTimer = null;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animateNumber(el, target, formatFn, duration = 360) {
    if (!el || isNaN(target)) return;
    if (el._rafId) cancelAnimationFrame(el._rafId);
    const startVal = typeof el._numVal === 'number' ? el._numVal : target;
    if (reduceMotion || startVal === target) {
        el._numVal = target;
        el.textContent = formatFn(target);
        return;
    }
    const startTime = performance.now();
    function tick(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = startVal + (target - startVal) * eased;
        el._numVal = current;
        el.textContent = formatFn(current);
        if (t < 1) {
            el._rafId = requestAnimationFrame(tick);
        } else {
            el._numVal = target;
            el.textContent = formatFn(target);
        }
    }
    el._rafId = requestAnimationFrame(tick);
}

function fillSelects() {
    const makeOpts = () => FX_CURRENCIES.map(c => new Option(`${c.code} — ${c.country}`, c.code));
    baseSelect.replaceChildren(...makeOpts());
    targetSelect.replaceChildren(...makeOpts());
}

function updateLabels() {
    pairLabel.textContent = `1 ${baseSelect.value} =`;
    amountBaseLabel.textContent = baseSelect.value;
    convertedTargetLabel.textContent = targetSelect.value;
    targetPairHint.textContent = `${baseSelect.value} → ${targetSelect.value}`;
}

function renderQuote(quote) {
    currentQuote = quote;
    if (!quote) return;

    animateNumber(rateValue, quote.rate, v => `${v.toFixed(4)} ${quote.target}`);
    const amt = parseFloat(amountInput.value) || 0;
    animateNumber(
        convertedValue,
        amt * quote.rate,
        v => `${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${quote.target}`
    );

    const target = parseFloat(targetRateInput.value) || 0;
    const hit = alertEnabled.checked && target > 0 && quote.rate >= target;
    alertState.classList.toggle('is-active', alertEnabled.checked && !hit);
    alertState.classList.toggle('is-hit', hit);
    alertState.textContent = !alertEnabled.checked ? 'Off' : (hit ? 'Target hit' : 'Watching');

    const time = new Date(quote.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    statusText.textContent = `Updated ${time}`;
}

async function save(fetchNow = false) {
    await chrome.storage.local.set({
        base: baseSelect.value,
        target: targetSelect.value,
        amount: parseFloat(amountInput.value) || 0,
        alertEnabled: alertEnabled.checked,
        targetRate: parseFloat(targetRateInput.value) || 0,
        alertTriggered: false
    });
    updateLabels();
    if (fetchNow) {
        await refreshLive();
    } else if (currentQuote) {
        renderQuote(currentQuote);
    }
}

async function refreshLive() {
    statusText.textContent = 'Updating…';
    try {
        const quote = await fetchPairRate(baseSelect.value, targetSelect.value);
        errorBanner.hidden = true;
        await chrome.storage.local.set({ lastQuote: quote });
        renderQuote(quote);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    } catch (error) {
        console.error('FX error:', error);
        errorText.textContent = 'Offline or rate unavailable.';
        errorBanner.hidden = false;
        statusText.textContent = 'Connection error';
    }
}

async function init() {
    fillSelects();
    const data = await chrome.storage.local.get({ ...DEFAULT_FX_SETTINGS, lastQuote: null });
    baseSelect.value = data.base;
    targetSelect.value = data.target;
    amountInput.value = String(data.amount ?? 100);
    alertEnabled.checked = Boolean(data.alertEnabled);
    targetRateInput.value = data.targetRate > 0 ? String(data.targetRate) : '';

    updateLabels();
    if (data.lastQuote && data.lastQuote.base === data.base && data.lastQuote.target === data.target) {
        renderQuote(data.lastQuote);
    }

    baseSelect.addEventListener('change', () => save(true));
    targetSelect.addEventListener('change', () => save(true));
    swapBtn.addEventListener('click', () => {
        const prev = baseSelect.value;
        baseSelect.value = targetSelect.value;
        targetSelect.value = prev;
        save(true);
    });
    amountInput.addEventListener('input', () => save(false));
    alertEnabled.addEventListener('change', () => {
        save(false);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    });
    targetRateInput.addEventListener('input', () => {
        save(false);
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {}), 500);
    });
    refreshBtn.addEventListener('click', refreshLive);
    retryBtn.addEventListener('click', refreshLive);

    await refreshLive();
}

init();
