if (!window.__fajisDarkModeInit) {
window.__fajisDarkModeInit = true;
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
const savedRootVars = new Map();

function parseColor(str) {
    if (!str) return null;
    const s = str.trim();
    const rgb = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
    if (rgb) {
        const a = rgb[4] !== undefined ? parseFloat(rgb[4]) : 1;
        if (a <= 0.02) return null;
        const r = Number(rgb[1]), g = Number(rgb[2]), b = Number(rgb[3]);
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        return { r, g, b, a, chroma, lum: (0.299 * r + 0.587 * g + 0.114 * b) / 255 };
    }
    const hex = s.match(/^#([0-9a-f]{3,8})$/i);
    if (hex) {
        let h = hex[1];
        if (h.length === 3 || h.length === 4) {
            h = h.split('').map(c => c + c).join('');
        }
        if (h.length >= 6) {
            const r = parseInt(h.slice(0, 2), 16);
            const g = parseInt(h.slice(2, 4), 16);
            const b = parseInt(h.slice(4, 6), 16);
            const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
            if (a <= 0.02) return null;
            const chroma = Math.max(r, g, b) - Math.min(r, g, b);
            return { r, g, b, a, chroma, lum: (0.299 * r + 0.587 * g + 0.114 * b) / 255 };
        }
    }
    return null;
}

function getEffectiveBg(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
        const bg = parseColor(getComputedStyle(cur).backgroundColor);
        if (bg && bg.a > 0.25) return bg;
        cur = cur.parentElement;
    }
    return { r: 36, g: 39, b: 44, a: 1, chroma: 8, lum: 0.15 };
}

function isNeutralSurface(c) {
    return c && c.chroma < 32;
}

function rewriteRootCssVars() {
    const root = document.documentElement;
    if (!root) return;
    const rootStyle = getComputedStyle(root);
    const seen = new Set();

    for (const sheet of document.styleSheets) {
        let rules;
        try {
            rules = sheet.cssRules;
        } catch {
            continue;
        }
        if (!rules) continue;
        for (const rule of rules) {
            if (rule.type !== 1 || !rule.style) continue;
            for (let i = 0; i < rule.style.length; i++) {
                const prop = rule.style[i];
                if (!prop.startsWith('--') || seen.has(prop)) continue;
                seen.add(prop);

                const c = parseColor(rootStyle.getPropertyValue(prop));
                if (!c || !isNeutralSurface(c)) continue;

                const lower = prop.toLowerCase();
                const isTextVar = /text|fg|font|ink|heading|title|label|muted/.test(lower);
                const isBgVar = /bg|background|surface|card|panel|sidebar|header|nav|body/.test(lower);

                if (!savedRootVars.has(prop)) {
                    savedRootVars.set(prop, root.style.getPropertyValue(prop));
                }

                if (isTextVar && c.lum < 0.5) {
                    root.style.setProperty(prop, '#eceef1', 'important');
                } else if (isBgVar && c.lum < 0.09) {
                    root.style.setProperty(prop, '#2a2e34', 'important');
                } else if ((isBgVar || c.lum > 0.72) && c.lum > 0.52) {
                    const shade = c.a < 0.95 ? 'rgba(42, 46, 52, 0.92)' : (c.lum > 0.85 ? '#2a2e34' : '#31363d');
                    root.style.setProperty(prop, shade, 'important');
                }
            }
        }
    }
}

function restoreRootCssVars() {
    const root = document.documentElement;
    if (!root) return;
    for (const [prop, prev] of savedRootVars.entries()) {
        if (prev) root.style.setProperty(prop, prev);
        else root.style.removeProperty(prop);
    }
    savedRootVars.clear();
}

function hasLightShadow(shadowStr) {
    if (!shadowStr || shadowStr === 'none') return false;
    const matches = shadowStr.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/gi) || [];
    return matches.some(m => {
        const c = parseColor(m);
        return c && c.lum > 0.45;
    });
}

function darkenElement(el) {
    if (!el || el.nodeType !== 1) return;
    const tag = el.tagName;
    if (tag === 'IMG' || tag === 'VIDEO' || tag === 'SVG' || tag === 'CANVAS' || tag === 'PICTURE' || tag === 'IFRAME') return;

    const cs = getComputedStyle(el);
    const bg = parseColor(cs.backgroundColor);
    const hasGradient = cs.backgroundImage && cs.backgroundImage.includes('gradient(');
    const isCardLevel = tag === 'ARTICLE' || tag === 'FORM' || tag === 'TABLE' ||
        (cs.borderRadius !== '0px' && el.offsetHeight >= 48);

    // Only transform neutral (grey/white/black) gradients & backgrounds; preserve brand/status colors
    if (hasGradient && (!bg || isNeutralSurface(bg))) {
        if (!el.hasAttribute('data-dm-bgimg')) {
            el.setAttribute('data-dm-bgimg', el.style.getPropertyValue('background-image'));
        }
        el.style.setProperty('background-image', 'none', 'important');
        if (!bg || bg.lum > 0.48 || bg.lum < 0.09) {
            if (!el.hasAttribute('data-dm-bg')) {
                el.setAttribute('data-dm-bg', el.style.getPropertyValue('background-color'));
            }
            el.style.setProperty('background-color', isCardLevel ? '#31363d' : '#2a2e34', 'important');
        }
    } else if (bg && isNeutralSurface(bg) && (bg.lum > 0.5 || bg.lum < 0.09)) {
        if (!el.hasAttribute('data-dm-bg')) {
            el.setAttribute('data-dm-bg', el.style.getPropertyValue('background-color'));
        }
        let shade;
        if (bg.a < 0.95) {
            shade = 'rgba(42, 46, 52, 0.92)';
        } else if (el === document.body || el === document.documentElement) {
            shade = '#24272c';
        } else if (isCardLevel) {
            shade = '#31363d';
        } else {
            shade = bg.lum > 0.85 ? '#2a2e34' : '#2e3239';
        }
        el.style.setProperty('background-color', shade, 'important');
    }

    // Content-aware text contrast based on effective background luminance
    const effBg = getEffectiveBg(el);
    const fg = parseColor(cs.color);
    if (fg && isNeutralSurface(fg)) {
        if (effBg.lum < 0.45 && fg.lum < 0.52) {
            if (!el.hasAttribute('data-dm-fg')) {
                el.setAttribute('data-dm-fg', el.style.getPropertyValue('color'));
            }
            el.style.setProperty('color', tag === 'A' ? '#ffb000' : '#eceef1', 'important');
        } else if (effBg.lum >= 0.55 && fg.lum > 0.65) {
            if (!el.hasAttribute('data-dm-fg')) {
                el.setAttribute('data-dm-fg', el.style.getPropertyValue('color'));
            }
            el.style.setProperty('color', '#111827', 'important');
        }
    }

    const border = parseColor(cs.borderTopColor);
    if (border && isNeutralSurface(border) && border.lum > 0.6) {
        if (!el.hasAttribute('data-dm-bd')) {
            el.setAttribute('data-dm-bd', el.style.getPropertyValue('border-color'));
        }
        el.style.setProperty('border-color', '#424852', 'important');
    }

    // Only strip light/white shadows or harsh inset glows; keep subtle dark elevation
    if (hasLightShadow(cs.boxShadow) || (cs.boxShadow && cs.boxShadow.includes('inset'))) {
        if (!el.hasAttribute('data-dm-shadow')) {
            el.setAttribute('data-dm-shadow', el.style.getPropertyValue('box-shadow'));
        }
        el.style.setProperty('box-shadow', 'none', 'important');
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
    restoreRootCssVars();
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
    document.querySelectorAll('[data-dm-shadow]').forEach(el => {
        const prev = el.getAttribute('data-dm-shadow');
        if (prev) el.style.setProperty('box-shadow', prev);
        else el.style.removeProperty('box-shadow');
        el.removeAttribute('data-dm-shadow');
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
            background-color: #24272c !important;
            filter: brightness(${b}%) contrast(${c}%) sepia(${s}%) !important;
        }
        input, textarea, select {
            background-color: #363b43 !important;
            color: #eceef1 !important;
            border-color: #464c56 !important;
        }
        input::placeholder, textarea::placeholder {
            color: #9aa1ad !important;
        }
        hr {
            border-color: #424852 !important;
        }
        *::before, *::after {
            background-image: none !important;
            box-shadow: none !important;
        }
        ::-webkit-scrollbar {
            width: 10px;
            height: 10px;
        }
        ::-webkit-scrollbar-track {
            background: #24272c;
        }
        ::-webkit-scrollbar-thumb {
            background: #424852;
            border-radius: 5px;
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
        rewriteRootCssVars();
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
}
