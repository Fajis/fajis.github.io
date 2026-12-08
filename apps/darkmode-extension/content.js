const STYLE_ID = 'fajis-smart-dark-mode';

const DEFAULTS = {
    globalEnabled: false,
    siteOverrides: {},
    brightness: 100,
    contrast: 100,
    sepia: 0
};

function isPageAlreadyDark() {
    const target = document.body || document.documentElement;
    if (!target) return false;
    const bg = getComputedStyle(target).backgroundColor;
    const match = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) return false;
    const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
    if (alpha === 0) return false;
    const lum = (0.299 * Number(match[1]) + 0.587 * Number(match[2]) + 0.114 * Number(match[3])) / 255;
    return lum < 0.42;
}

function buildCss(brightness, contrast, sepia, skipInvert) {
    if (skipInvert) {
        return `
            html {
                color-scheme: dark !important;
                filter: brightness(${brightness}%) contrast(${contrast}%) sepia(${sepia}%) !important;
            }
        `;
    }
    return `
        html {
            color-scheme: dark !important;
            filter: invert(0.9) hue-rotate(180deg) brightness(${brightness}%) contrast(${contrast}%) sepia(${sepia}%) !important;
            background-color: #121212 !important;
        }
        img, video, picture, canvas, iframe, svg, [style*="background-image"] {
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

    // Temporarily disable our style while checking the page's natural background
    if (style) style.disabled = true;
    const alreadyDark = isPageAlreadyDark();
    if (style) style.disabled = false;

    if (!style) {
        style = document.createElement('style');
        style.id = STYLE_ID;
        (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = buildCss(
        settings.brightness ?? 100,
        settings.contrast ?? 100,
        settings.sepia ?? 0,
        alreadyDark
    );
}

chrome.storage.local.get(DEFAULTS, applySettings);

document.addEventListener('DOMContentLoaded', () => {
    chrome.storage.local.get(DEFAULTS, applySettings);
});

chrome.storage.onChanged.addListener((_changes, area) => {
    if (area !== 'local') return;
    chrome.storage.local.get(DEFAULTS, applySettings);
});
