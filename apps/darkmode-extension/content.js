const STYLE_ID = 'fajis-smart-dark-mode';

const DEFAULTS = {
    globalEnabled: false,
    siteOverrides: {},
    brightness: 100,
    contrast: 100,
    sepia: 0
};

function buildCss(brightness, contrast, sepia) {
    return `
        html {
            filter: invert(0.92) hue-rotate(180deg) brightness(${brightness}%) contrast(${contrast}%) sepia(${sepia}%) !important;
            background-color: #111 !important;
        }
        img, video, picture, canvas, iframe, svg image, [style*="background-image"] {
            filter: invert(1) hue-rotate(180deg) !important;
        }
    `;
}

function applySettings(settings) {
    const host = location.hostname;
    const overrides = settings.siteOverrides || {};
    const enabled = Object.prototype.hasOwnProperty.call(overrides, host)
        ? Boolean(overrides[host])
        : Boolean(settings.globalEnabled);

    let style = document.getElementById(STYLE_ID);
    if (!enabled) {
        if (style) style.remove();
        return;
    }

    if (!style) {
        style = document.createElement('style');
        style.id = STYLE_ID;
        (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = buildCss(settings.brightness ?? 100, settings.contrast ?? 100, settings.sepia ?? 0);
}

chrome.storage.local.get(DEFAULTS, applySettings);

chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    chrome.storage.local.get(DEFAULTS, applySettings);
});
