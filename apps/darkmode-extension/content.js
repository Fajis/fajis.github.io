const STYLE_ID = 'fajis-smart-dark-mode';

const DEFAULTS = {
    globalEnabled: false,
    siteOverrides: {},
    brightness: 100,
    contrast: 100,
    sepia: 0
};

let observer = null;
let isEnabled = false;

function parseRgb(str) {
    const m = str && str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) return null;
    const a = m[4] !== undefined ? parseFloat(m[4]) : 1;
    if (a === 0) return null;
    const r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return { r, g, b, a, lum };
}

function darkenElement(el) {
    if (!el || el.nodeType !== 1) return;
    const tag = el.tagName;
    if (tag === 'IMG' || tag === 'VIDEO' || tag === 'SVG' || tag === 'CANVAS' || tag === 'PICTURE') return;

    const cs = getComputedStyle(el);
    const bg = parseRgb(cs.backgroundColor);
    const hasGradient = cs.backgroundImage && cs.backgroundImage.includes('gradient(');

    if (hasGradient) {
        if (!el.hasAttribute('data-dm-bgimg')) {
            el.setAttribute('data-dm-bgimg', el.style.getPropertyValue('background-image'));
        }
        el.style.setProperty('background-image', 'none', 'important');
        if (!bg || bg.lum > 0.45) {
            if (!el.hasAttribute('data-dm-bg')) {
                el.setAttribute('data-dm-bg', el.style.getPropertyValue('background-color'));
            }
            el.style.setProperty('background-color', '#161616', 'important');
        }
    } else if (bg && bg.lum > 0.5) {
        if (!el.hasAttribute('data-dm-bg')) {
            el.setAttribute('data-dm-bg', el.style.getPropertyValue('background-color'));
        }
        const shade = bg.lum > 0.85 ? '#121212' : '#1a1a1a';
        el.style.setProperty('background-color', shade, 'important');
    }

    const fg = parseRgb(cs.color);
    if (fg && fg.lum < 0.55) {
        if (!el.hasAttribute('data-dm-fg')) {
            el.setAttribute('data-dm-fg', el.style.getPropertyValue('color'));
        }
        el.style.setProperty('color', tag === 'A' ? '#ffb000' : '#e5e5e5', 'important');
    }

    const border = parseRgb(cs.borderTopColor);
    if (border && border.lum > 0.6) {
        if (!el.hasAttribute('data-dm-bd')) {
            el.setAttribute('data-dm-bd', el.style.getPropertyValue('border-color'));
        }
        el.style.setProperty('border-color', '#2c2c2c', 'important');
    }
}

function darkenTree(root) {
    if (!root) return;
    if (root === document.documentElement || root === document.body) {
        darkenElement(document.documentElement);
        darkenElement(document.body);
    } else {
        darkenElement(root);
    }
    const nodes = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (let i = 0; i < nodes.length; i++) {
        darkenElement(nodes[i]);
    }
}

function restoreTree() {
    document.querySelectorAll('[data-dm-bgimg]').forEach(el => {
        const prev = el.getAttribute('data-dm-bgimg');
        if (prev) el.style.setProperty('background-image', prev);
        else el.style.removeProperty('background-image');
        el.removeAttribute('data-dm-bgimg');
    });
    document.querySelectorAll('[data-dm-bg]').forEach(el => {
        const prev = el.getAttribute('data-dm-bg');
        if (prev) el.style.setProperty('background-color', prev);
        else el.style.removeProperty('background-color');
        el.removeAttribute('data-dm-bg');
    });
    document.querySelectorAll('[data-dm-fg]').forEach(el => {
        const prev = el.getAttribute('data-dm-fg');
        if (prev) el.style.setProperty('color', prev);
        else el.style.removeProperty('color');
        el.removeAttribute('data-dm-fg');
    });
    document.querySelectorAll('[data-dm-bd]').forEach(el => {
        const prev = el.getAttribute('data-dm-bd');
        if (prev) el.style.setProperty('border-color', prev);
        else el.style.removeProperty('border-color');
        el.removeAttribute('data-dm-bd');
    });
}

function updateBaseStyle(enabled, settings) {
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
    const b = settings.brightness ?? 100;
    const c = settings.contrast ?? 100;
    const s = settings.sepia ?? 0;
    style.textContent = `
        html {
            color-scheme: dark !important;
            background-color: #0e0e0e !important;
            filter: brightness(${b}%) contrast(${c}%) sepia(${s}%) !important;
        }
        input, textarea, select {
            background-color: #181818 !important;
            color: #e5e5e5 !important;
            border-color: #333 !important;
        }
    `;
}

function applySettings(settings) {
    const host = location.hostname;
    const overrides = settings.siteOverrides || {};
    const nextEnabled = Object.prototype.hasOwnProperty.call(overrides, host)
        ? Boolean(overrides[host])
        : Boolean(settings.globalEnabled);

    updateBaseStyle(nextEnabled, settings);

    if (nextEnabled) {
        isEnabled = true;
        if (document.body) darkenTree(document.body);
        if (!observer) {
            observer = new MutationObserver(mutations => {
                if (!isEnabled) return;
                for (const m of mutations) {
                    for (const node of m.addedNodes) {
                        if (node.nodeType === 1) darkenTree(node);
                    }
                }
            });
            observer.observe(document.documentElement, { childList: true, subtree: true });
        }
    } else {
        isEnabled = false;
        if (observer) {
            observer.disconnect();
            observer = null;
        }
        restoreTree();
    }
}

chrome.storage.local.get(DEFAULTS, applySettings);

document.addEventListener('DOMContentLoaded', () => {
    chrome.storage.local.get(DEFAULTS, applySettings);
});

chrome.storage.onChanged.addListener((_changes, area) => {
    if (area !== 'local') return;
    chrome.storage.local.get(DEFAULTS, applySettings);
});
