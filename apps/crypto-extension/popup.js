const coinSelect = document.getElementById('coinSelect');
const currencySelect = document.getElementById('currencySelect');
const coinSymbol = document.getElementById('coinSymbol');
const coinTitle = document.getElementById('coinTitle');
const priceValue = document.getElementById('priceValue');
const changeValue = document.getElementById('changeValue');
const alertEnabled = document.getElementById('alertEnabled');
const alertDirection = document.getElementById('alertDirection');
const targetPrice = document.getElementById('targetPrice');
const targetCurrency = document.getElementById('targetCurrency');
const alertState = document.getElementById('alertState');
const statusText = document.getElementById('statusText');
const refreshBtn = document.getElementById('refreshBtn');
const errorBanner = document.getElementById('errorBanner');
const errorText = document.getElementById('errorText');
const retryBtn = document.getElementById('retryBtn');

let currentQuote = null;
let isFetching = false;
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
    coinSelect.replaceChildren(...COINS.map(c => new Option(`${c.name} (${c.symbol})`, c.id)));
    currencySelect.replaceChildren(...CRYPTO_CURRENCIES.map(c => new Option(c, c)));
}

function updateHeader() {
    const coin = COINS.find(c => c.id === coinSelect.value) || COINS[0];
    coinSymbol.textContent = `${coin.symbol} LIVE`;
    coinTitle.textContent = coin.name;
    targetCurrency.textContent = currencySelect.value;
}

function renderQuote(quote) {
    currentQuote = quote;
    if (!quote) return;

    animateNumber(priceValue, quote.price, v => `${formatCryptoPrice(v)} ${quote.currency}`);
    const chg = Number(quote.change24h) || 0;
    changeValue.textContent = `${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%`;
    changeValue.classList.toggle('is-up', chg >= 0);
    changeValue.classList.toggle('is-down', chg < 0);

    const target = parseFloat(targetPrice.value) || 0;
    const hit = alertEnabled.checked && target > 0 && (
        alertDirection.value === 'above' ? quote.price >= target : quote.price <= target
    );
    alertState.classList.toggle('is-active', alertEnabled.checked && !hit);
    alertState.classList.toggle('is-hit', hit);
    alertState.textContent = !alertEnabled.checked ? 'Off' : (hit ? 'Target hit' : 'Watching');

    const time = new Date(quote.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    statusText.textContent = `Updated ${time}`;
}

async function save(fetchNow = false) {
    await chrome.storage.local.set({
        coinId: coinSelect.value,
        currency: currencySelect.value,
        alertEnabled: alertEnabled.checked,
        alertDirection: alertDirection.value,
        targetPrice: parseFloat(targetPrice.value) || 0,
        alertTriggered: false
    });
    updateHeader();
    if (fetchNow) {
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
        const quote = await fetchCoinPrice(coinSelect.value, currencySelect.value);
        errorBanner.hidden = true;
        await chrome.storage.local.set({ lastQuote: quote });
        renderQuote(quote);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    } catch (error) {
        console.error('Crypto fetch error:', error);
        errorText.textContent = 'CoinGecko rate limit or offline.';
        errorBanner.hidden = false;
        statusText.textContent = 'Connection error';
    } finally {
        isFetching = false;
    }
}

async function init() {
    fillSelects();
    const data = await chrome.storage.local.get({ ...DEFAULT_CRYPTO_SETTINGS, lastQuote: null });
    coinSelect.value = data.coinId;
    currencySelect.value = data.currency;
    alertEnabled.checked = Boolean(data.alertEnabled);
    alertDirection.value = data.alertDirection || 'below';
    targetPrice.value = data.targetPrice > 0 ? String(data.targetPrice) : '';

    updateHeader();
    if (data.lastQuote && data.lastQuote.coinId === data.coinId && data.lastQuote.currency === data.currency) {
        renderQuote(data.lastQuote);
    }

    coinSelect.addEventListener('change', () => save(true));
    currencySelect.addEventListener('change', () => save(true));
    alertDirection.addEventListener('change', () => {
        save(false);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    });
    alertEnabled.addEventListener('change', () => {
        save(false);
        chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {});
    });
    targetPrice.addEventListener('input', () => {
        save(false);
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => chrome.runtime.sendMessage({ type: 'CHECK_NOW' }).catch(() => {}), 500);
    });
    refreshBtn.addEventListener('click', () => refreshLive(false));
    retryBtn.addEventListener('click', () => refreshLive(false));

    await refreshLive(false);
    const timer = setInterval(() => refreshLive(true), 15000);
    window.addEventListener('unload', () => clearInterval(timer));
}

init();
