const DEFAULTS = {
    globalEnabled: false,
    siteOverrides: {},
    brightness: 100,
    contrast: 100,
    sepia: 0
};

const restrictedScreen = document.getElementById('restrictedScreen');
const siteCard = document.getElementById('siteCard');
const hostLabel = document.getElementById('hostLabel');
const savedBadge = document.getElementById('savedBadge');
const siteToggle = document.getElementById('siteToggle');
const globalToggle = document.getElementById('globalToggle');
const brightnessRange = document.getElementById('brightnessRange');
const contrastRange = document.getElementById('contrastRange');
const sepiaRange = document.getElementById('sepiaRange');
const brightnessVal = document.getElementById('brightnessVal');
const contrastVal = document.getElementById('contrastVal');
const sepiaVal = document.getElementById('sepiaVal');
const resetBtn = document.getElementById('resetBtn');

let currentHost = null;
let currentTabId = null;

async function ensureInjected() {
    if (!currentTabId) return;
    try {
        await chrome.scripting.executeScript({
            target: { tabId: currentTabId },
            files: ['content.js']
        });
    } catch { /* restricted or already injected */ }
}

function updateRangeLabels() {
    brightnessVal.textContent = `${brightnessRange.value}%`;
    contrastVal.textContent = `${contrastRange.value}%`;
    sepiaVal.textContent = `${sepiaRange.value}%`;
}

async function getActiveHost() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url) return null;
    currentTabId = tab.id;
    try {
        const url = new URL(tab.url);
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
        return url.hostname;
    } catch {
        return null;
    }
}

async function init() {
    const [host, settings] = await Promise.all([
        getActiveHost(),
        chrome.storage.local.get(DEFAULTS)
    ]);
    currentHost = host;

    if (!host) {
        restrictedScreen.hidden = false;
        siteCard.hidden = true;
    } else {
        restrictedScreen.hidden = true;
        siteCard.hidden = false;
        hostLabel.textContent = host;
        const overrides = settings.siteOverrides || {};
        const hasSaved = Object.prototype.hasOwnProperty.call(overrides, host);
        savedBadge.hidden = !hasSaved;
        siteToggle.checked = hasSaved ? Boolean(overrides[host]) : Boolean(settings.globalEnabled);
    }

    globalToggle.checked = Boolean(settings.globalEnabled);
    brightnessRange.value = String(settings.brightness ?? 100);
    contrastRange.value = String(settings.contrast ?? 100);
    sepiaRange.value = String(settings.sepia ?? 0);
    updateRangeLabels();

    siteToggle.addEventListener('change', async () => {
        if (!currentHost) return;
        const data = await chrome.storage.local.get({ siteOverrides: {} });
        const overrides = { ...(data.siteOverrides || {}), [currentHost]: siteToggle.checked };
        await chrome.storage.local.set({ siteOverrides: overrides });
        savedBadge.hidden = false;
        await ensureInjected();
    });

    globalToggle.addEventListener('change', async () => {
        await chrome.storage.local.set({ globalEnabled: globalToggle.checked });
        if (currentHost) {
            const data = await chrome.storage.local.get({ siteOverrides: {} });
            if (!Object.prototype.hasOwnProperty.call(data.siteOverrides || {}, currentHost)) {
                siteToggle.checked = globalToggle.checked;
            }
        }
        await ensureInjected();
    });

    const saveSliders = () => {
        updateRangeLabels();
        chrome.storage.local.set({
            brightness: Number(brightnessRange.value),
            contrast: Number(contrastRange.value),
            sepia: Number(sepiaRange.value)
        });
    };
    brightnessRange.addEventListener('input', saveSliders);
    contrastRange.addEventListener('input', saveSliders);
    sepiaRange.addEventListener('input', saveSliders);

    resetBtn.addEventListener('click', async () => {
        brightnessRange.value = '100';
        contrastRange.value = '100';
        sepiaRange.value = '0';
        updateRangeLabels();
        await chrome.storage.local.set({ brightness: 100, contrast: 100, sepia: 0 });
    });
}

init();
