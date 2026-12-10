if (!window.__fajisDarkModeInit) {
window.__fajisDarkModeInit = true;
const STYLE_ID = 'fajis-smart-dark-mode';
const FAST_KEY = '__fajis_dm';

// Synchronous pre-paint guard to prevent white flash before async chrome.storage resolves
try {
    if (localStorage.getItem(FAST_KEY) === '1' && !document.getElementById(STYLE_ID)) {
        const pre = document.createElement('style');
        pre.id = STYLE_ID;
        pre.textContent = 'html, body { background-color: #16181c !important; color-scheme: dark !important; }';
        (document.head || document.documentElement).appendChild(pre);
    }
} catch { /* ignore restricted storage */ }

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
const pendingNodes = new Set();
let rafScheduled = false;
let activeHoverEl = null;

const INTERACTIVE_SEL = 'a, button, [role="button"], [role="option"], [role="menuitem"], [role="tab"], summary, .nav-link, .menu-item, [class*="menu-item"], [class*="dropdown-item"], [class*="select-item"]';

function resolveHoverTarget(raw) {
    const target = raw && raw.closest ? raw.closest(INTERACTIVE_SEL) : null;
    if (!target) return null;
    const cs = getComputedStyle(target);
    const parent = target.parentElement;
    if (cs.borderRadius === '0px' && parent && getComputedStyle(parent).borderRadius !== '0px') {
        return parent;
    }
    return target;
}

function onPointerOver(e) {
    if (!isEnabled) return;
    let target = resolveHoverTarget(e.target);
    if (!target && e.target && e.target.nodeType === 1) {
        let cur = e.target;
        for (let i = 0; i < 4 && cur && cur !== document.body; i++, cur = cur.parentElement) {
            const c = parseColor(getComputedStyle(cur).backgroundColor);
            if (c && c.lum > 0.45) {
                target = cur;
                break;
            }
        }
    }
    if (!target || target === activeHoverEl) return;
    if (activeHoverEl) resetHover(activeHoverEl);

    const cs = getComputedStyle(target);
    const hasImageBg = cs.backgroundImage && cs.backgroundImage.includes('url(');
    const isMediaOnly = Boolean(target.querySelector('img, picture, video')) && !target.textContent.trim();
    if (hasImageBg || isMediaOnly) return;

    const hasSurface = Boolean(parseColor(cs.backgroundColor)) ||
        (cs.backgroundImage && cs.backgroundImage !== 'none') ||
        parseFloat(cs.borderTopWidth) > 0;
    if (!hasSurface) return;

    activeHoverEl = target;
    target.setAttribute('data-dm-pre-hover-bg', target.style.getPropertyValue('background-color'));
    target.setAttribute('data-dm-pre-hover-bgimg', target.style.getPropertyValue('background-image'));
    target.setAttribute('data-dm-pre-hover-fg', target.style.getPropertyValue('color'));
    target.setAttribute('data-dm-pre-hover-shadow', target.style.getPropertyValue('box-shadow'));
    target.style.setProperty('background-image', 'none', 'important');
    target.style.setProperty('background-color', '#3e4450', 'important');
    target.style.setProperty('color', '#ffffff', 'important');
    requestAnimationFrame(() => {
        if (activeHoverEl === target) {
            target.querySelectorAll('*').forEach(darkenElement);
        }
    });
}

function resetHover(el) {
    if (!el || !el.hasAttribute('data-dm-pre-hover-bg')) return;
    const prevBg = el.getAttribute('data-dm-pre-hover-bg');
    const prevBgImg = el.getAttribute('data-dm-pre-hover-bgimg');
    const prevFg = el.getAttribute('data-dm-pre-hover-fg');
    if (prevBg) el.style.setProperty('background-color', prevBg, 'important');
    else el.style.removeProperty('background-color');
    if (prevBgImg) el.style.setProperty('background-image', prevBgImg, 'important');
    else el.style.removeProperty('background-image');
    if (prevFg) el.style.setProperty('color', prevFg, 'important');
    else el.style.removeProperty('color');
    const prevShadow = el.getAttribute('data-dm-pre-hover-shadow');
    if (prevShadow) el.style.setProperty('box-shadow', prevShadow, 'important');
    else el.style.removeProperty('box-shadow');
    el.removeAttribute('data-dm-pre-hover-shadow');
    el.removeAttribute('data-dm-pre-hover-bg');
    el.removeAttribute('data-dm-pre-hover-bgimg');
    el.removeAttribute('data-dm-pre-hover-fg');
}

function onPointerOut(e) {
    if (!activeHoverEl) return;
    if (e.relatedTarget && activeHoverEl.contains(e.relatedTarget)) return;
    resetHover(activeHoverEl);
    activeHoverEl = null;
}

function onPointerDown(e) {
    if (!isEnabled) return;
    const target = resolveHoverTarget(e.target);
    if (target && target === activeHoverEl) {
        target.style.setProperty('background-color', '#4a5160', 'important');
        target.style.setProperty('box-shadow', '0 0 0 2px rgba(255, 255, 255, 0.14)', 'important');
    }
}

function onPointerUp() {
    if (!isEnabled || !activeHoverEl) return;
    activeHoverEl.style.setProperty('background-color', '#3e4450', 'important');
    activeHoverEl.style.setProperty('box-shadow', 'none', 'important');
}

const DM_RESET_MAP = [
    ['data-dm-bgimg', 'background-image'],
    ['data-dm-bg', 'background-color'],
    ['data-dm-fg', 'color'],
    ['data-dm-tfill', '-webkit-text-fill-color'],
    ['data-dm-bd', 'border-color'],
    ['data-dm-shadow', 'box-shadow'],
    ['data-dm-filter', 'filter']
];

// When the page flips a class (e.g. the active tab changes) our old inline overrides would mask
// the page's new styling and leave stale "active" looks behind. Drop them and recolour fresh,
// with transitions paused so we read the final colours, not mid-animation ones.
function refreshSubtree(root) {
    const els = [root, ...Array.from(root.querySelectorAll('*')).slice(0, 300)];
    const prevTransition = els.map(el => el.style.getPropertyValue('transition'));
    els.forEach(el => el.style.setProperty('transition', 'none', 'important'));
    els.forEach(el => {
        DM_RESET_MAP.forEach(([attr, prop]) => {
            if (!el.hasAttribute(attr)) return;
            const prev = el.getAttribute(attr);
            if (prev) el.style.setProperty(prop, prev);
            else el.style.removeProperty(prop);
            el.removeAttribute(attr);
        });
    });
    darkenTree(root);
    requestAnimationFrame(() => requestAnimationFrame(() => {
        els.forEach((el, i) => {
            if (prevTransition[i]) el.style.setProperty('transition', prevTransition[i]);
            else el.style.removeProperty('transition');
        });
    }));
}

function scheduleDarken(node) {
    if (!isEnabled || !node || node.nodeType !== 1) return;
    pendingNodes.add(node);
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(() => {
        rafScheduled = false;
        if (!isEnabled) {
            pendingNodes.clear();
            return;
        }
        const batch = Array.from(pendingNodes);
        pendingNodes.clear();
        for (const el of batch) {
            darkenTree(el);
        }
    });
}

function parseColor(str) {
    if (!str) return null;
    const s = str.trim();
    const rgb = s.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
    if (rgb) {
        let a = 1;
        if (rgb[4] !== undefined) {
            a = rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
        }
        if (a <= 0.02) return null;
        const r = Number(rgb[1]), g = Number(rgb[2]), b = Number(rgb[3]);
        return { r, g, b, a, lum: (0.299 * r + 0.587 * g + 0.114 * b) / 255 };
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
            return { r, g, b, a, lum: (0.299 * r + 0.587 * g + 0.114 * b) / 255 };
        }
    }
    const srgb = s.match(/^color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/i);
    if (srgb) {
        let a = 1;
        if (srgb[4] !== undefined) {
            a = srgb[4].endsWith('%') ? parseFloat(srgb[4]) / 100 : parseFloat(srgb[4]);
        }
        if (a <= 0.02) return null;
        const r = Math.round(parseFloat(srgb[1]) * 255);
        const g = Math.round(parseFloat(srgb[2]) * 255);
        const b = Math.round(parseFloat(srgb[3]) * 255);
        return { r, g, b, a, lum: (0.299 * r + 0.587 * g + 0.114 * b) / 255 };
    }
    const ok = s.match(/^(oklch|oklab|lch|lab)\(\s*([\d.]+%?)(?:\s+[^/)]+)*(?:\s*\/\s*([\d.]+%?))?\s*\)$/i);
    if (ok) {
        let a = 1;
        if (ok[3] !== undefined) {
            a = ok[3].endsWith('%') ? parseFloat(ok[3]) / 100 : parseFloat(ok[3]);
        }
        if (a <= 0.02) return null;
        let lum = parseFloat(ok[2]);
        if (ok[2].endsWith('%')) lum /= 100;
        else if (/^(?:lch|lab)$/i.test(ok[1])) lum /= 100;
        lum = Math.max(0, Math.min(1, lum));
        const v = Math.round(lum * 255);
        return { r: v, g: v, b: v, a, lum };
    }
    return null;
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
                if (!c) continue;

                const lower = prop.toLowerCase();
                const isTextVar = /text|fg|font|ink|heading|title|label|muted/.test(lower);
                const isBgVar = /bg|background|surface|card|panel|sidebar|header|nav|body/.test(lower);

                if (!savedRootVars.has(prop)) {
                    savedRootVars.set(prop, root.style.getPropertyValue(prop));
                }

                if (isTextVar) {
                    root.style.setProperty(prop, c.lum > 0.7 ? '#ffffff' : '#d4d8df', 'important');
                } else if (isBgVar || c.lum > 0.5) {
                    const shade = c.a < 0.95 ? 'rgba(31, 34, 40, 0.94)' : (c.lum > 0.8 ? '#1f2228' : '#2a2e36');
                    root.style.setProperty(prop, shade, 'important');
                } else {
                    root.style.setProperty(prop, '#353a44', 'important');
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

function findAncestorBg(el) {
    let cur = el ? el.parentElement : null;
    for (let i = 0; i < 6 && cur; i++, cur = cur.parentElement) {
        if (cur.hasAttribute && cur.hasAttribute('data-dm-bg')) {
            const c = parseColor(getComputedStyle(cur).backgroundColor);
            if (c && c.a >= 0.85) return getComputedStyle(cur).backgroundColor;
        }
    }
    return '#16181c';
}

function recolorGradient(bgImage, fadeTarget) {
    const isFade = /transparent|,\s*0(?:\.0+)?\s*\)|\/\s*0(?:\.0+)?%?\s*\)/i.test(bgImage);
    let out = bgImage.replace(/color-mix\((?:[^()]|\([^()]*\))*\)/gi, match => {
        if (/transparent/i.test(match)) {
            return /\b0(?:\.0+)?%/.test(match) ? 'rgba(0, 0, 0, 0)' : 'rgba(22, 24, 28, 0.45)';
        }
        return isFade ? fadeTarget : '#2a2e36';
    });
    let idx = 0;
    const palette = isFade ? [fadeTarget] : ['#22252a', '#2c3037', '#353a44'];
    return out.replace(/color\([^)]+\)|rgba?\([^)]+\)|hsla?\([^)]+\)|oklch\([^)]+\)|oklab\([^)]+\)|#[0-9a-f]{3,8}/gi, match => {
        if (/,\s*0(?:\.0+)?\s*\)$|\/\s*0(?:\.0+)?%?\s*\)$/i.test(match)) {
            return 'rgba(0, 0, 0, 0)';
        }
        const c = parseColor(match);
        if (!c) return palette[idx++ % palette.length];
        if (c.a < 0.95) return `rgba(22, 24, 28, ${c.a.toFixed(2)})`;
        if (isFade) return fadeTarget;
        if (c.lum > 0.75) return '#22252a';
        if (c.lum > 0.45) return '#2a2e36';
        return '#363b45';
    });
}

function recolorShadow(shadowStr) {
    return shadowStr.replace(/color-mix\((?:[^()]|\([^()]*\))*\)|color\([^)]+\)|rgba?\([^)]+\)|hsla?\([^)]+\)|oklch\([^)]+\)|oklab\([^)]+\)|#[0-9a-f]{3,8}/gi, match => {
        const c = parseColor(match);
        if (!c) return 'rgba(0, 0, 0, 0.32)';
        if (c.lum > 0.7) return `rgba(255, 255, 255, ${Math.min(0.08, c.a * 0.25).toFixed(2)})`;
        return `rgba(0, 0, 0, ${Math.max(0.25, Math.min(0.45, c.a)).toFixed(2)})`;
    });
}

function darkenElement(el) {
    if (!el || el.nodeType !== 1) return;
    const tag = el.tagName ? el.tagName.toUpperCase() : '';
    if (tag === 'IMG' || tag === 'VIDEO' || tag === 'CANVAS' || tag === 'PICTURE' || tag === 'IFRAME') return;
    if (typeof SVGElement !== 'undefined' && el instanceof SVGElement && tag !== 'SVG') return;

    if (tag === 'SVG') {
        const w = el.clientWidth || parseFloat(el.getAttribute('width')) || 0;
        const h = el.clientHeight || parseFloat(el.getAttribute('height')) || 0;
        if (w > 0 && w <= 64 && h > 0 && h <= 64) {
            const csSvg = getComputedStyle(el);
            const cSvg = parseColor(csSvg.color);
            if (cSvg && cSvg.lum < 0.45) {
                if (!el.hasAttribute('data-dm-fg')) {
                    el.setAttribute('data-dm-fg', el.style.getPropertyValue('color'));
                }
                el.style.setProperty('color', '#e2e5ea', 'important');
            }
            el.querySelectorAll('path, circle, rect, line, polyline, polygon').forEach(shape => {
                const sCs = getComputedStyle(shape);
                const f = parseColor(sCs.fill);
                if (f && f.lum < 0.45) {
                    if (!shape.hasAttribute('data-dm-fill')) {
                        shape.setAttribute('data-dm-fill', shape.style.getPropertyValue('fill'));
                    }
                    shape.style.setProperty('fill', '#e2e5ea', 'important');
                }
                const st = parseColor(sCs.stroke);
                if (st && st.lum < 0.45) {
                    if (!shape.hasAttribute('data-dm-stroke')) {
                        shape.setAttribute('data-dm-stroke', shape.style.getPropertyValue('stroke'));
                    }
                    shape.style.setProperty('stroke', '#e2e5ea', 'important');
                }
            });
        }
        return;
    }

    const cs = getComputedStyle(el);
    const bg = parseColor(cs.backgroundColor);
    if (
        cs.backgroundImage &&
        cs.backgroundImage.includes('data:image/svg+xml') &&
        !bg && !(parseFloat(cs.borderTopWidth) > 0) &&
        tag !== 'SELECT' && tag !== 'INPUT' && tag !== 'TEXTAREA' &&
        el.offsetWidth <= 36 && el.offsetHeight <= 36 &&
        !el.textContent.trim()
    ) {
        if (!el.hasAttribute('data-dm-filter')) {
            el.setAttribute('data-dm-filter', el.style.getPropertyValue('filter'));
        }
        el.style.setProperty('filter', 'brightness(0) invert(0.9)', 'important');
    }
    const hasImageBg = (cs.backgroundImage && cs.backgroundImage.includes('url(') && !cs.backgroundImage.includes('data:image/svg+xml')) || tag === 'FIGURE';
    const hasGradient = !hasImageBg && cs.backgroundImage && cs.backgroundImage.includes('gradient(');
    const isLayout = tag === 'ASIDE' || tag === 'HEADER' || tag === 'NAV' || tag === 'MAIN' || tag === 'FOOTER' || tag === 'SECTION';
    const parentCs = el.parentElement ? getComputedStyle(el.parentElement) : null;
    const isUnstyledInnerBtn = (tag === 'BUTTON' || el.getAttribute('role') === 'button') &&
        cs.borderRadius === '0px' && !(parseFloat(cs.borderTopWidth) > 0) &&
        (!el.textContent.trim() || (parentCs && parentCs.borderRadius !== '0px'));
    const isInteractive = (tag === 'BUTTON' || el.getAttribute('role') === 'button') && !isUnstyledInnerBtn;
    const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    const isCardLevel = !isLayout && (tag === 'ARTICLE' || tag === 'FORM' || tag === 'TABLE' ||
        (cs.borderRadius !== '0px' && el.offsetHeight >= 48));

    const fg = parseColor(cs.color);
    const isHiddenOverlayInput = tag === 'INPUT' && !fg;
    const isOverlayOverMedia = (cs.position === 'absolute' || cs.position === 'fixed') &&
        el.parentElement && Boolean(el.parentElement.querySelector('img, picture, video'));

    if (hasImageBg) {
        // Leave elements with real background photos/posters untouched
    } else if (isHiddenOverlayInput) {
        if (bg) {
            if (!el.hasAttribute('data-dm-bg')) {
                el.setAttribute('data-dm-bg', el.style.getPropertyValue('background-color'));
            }
            el.style.setProperty('background-color', 'transparent', 'important');
        }
    } else if (hasGradient) {
        if (!el.hasAttribute('data-dm-bgimg')) {
            el.setAttribute('data-dm-bgimg', el.style.getPropertyValue('background-image'));
        }
        el.style.setProperty('background-image', recolorGradient(cs.backgroundImage, findAncestorBg(el)), 'important');
        if (bg && bg.a >= 0.35 && !isOverlayOverMedia) {
            if (!el.hasAttribute('data-dm-bg')) {
                el.setAttribute('data-dm-bg', el.style.getPropertyValue('background-color'));
            }
            const gShade = isInteractive ? '#353a44' : (isCardLevel ? '#2a2e36' : '#1f2228');
            el.style.setProperty('background-color', gShade, 'important');
        }
    } else if (bg && !isUnstyledInnerBtn && !(isOverlayOverMedia && bg.a < 0.85)) {
        if (bg.a < 0.35) {
            if (!el.hasAttribute('data-dm-bg')) {
                el.setAttribute('data-dm-bg', el.style.getPropertyValue('background-color'));
            }
            el.style.setProperty('background-color', `rgba(255, 255, 255, ${Math.min(0.12, bg.a).toFixed(2)})`, 'important');
        } else {
            if (!el.hasAttribute('data-dm-bg')) {
                el.setAttribute('data-dm-bg', el.style.getPropertyValue('background-color'));
            }
            let shade;
            if (bg.lum < 0.4 && el.offsetWidth > 0 && el.offsetHeight > 0 &&
                Math.min(el.offsetWidth, el.offsetHeight) <= 16 &&
                Math.max(el.offsetWidth, el.offsetHeight) <= 80 && !el.textContent.trim()) {
                shade = `rgba(226, 229, 234, ${Math.max(0.45, bg.a).toFixed(2)})`;
            } else if (bg.a < 0.95) {
                shade = `rgba(31, 34, 40, ${bg.a.toFixed(2)})`;
            } else if (el === document.body || el === document.documentElement) {
                shade = '#16181c';
            } else if (isInteractive || (cs.borderRadius !== '0px' && el.closest && el.closest('button, [role="button"]'))) {
                shade = '#353a44';
            } else if (isInput || isCardLevel) {
                shade = '#2a2e36';
            } else if (isLayout) {
                shade = '#1f2228';
            } else {
                shade = bg.lum > 0.7 ? '#23272e' : (bg.lum < 0.25 ? '#1c1f24' : '#2a2e36');
            }
            el.style.setProperty('background-color', shade, 'important');
        }
    }

    if (fg) {
        if (!el.hasAttribute('data-dm-fg')) {
            el.setAttribute('data-dm-fg', el.style.getPropertyValue('color'));
        }
        const textShade = tag === 'A' || tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'STRONG'
            ? '#f3f4f6'
            : (fg.lum > 0.45 && fg.lum < 0.7 ? '#b8bec8' : '#e2e5ea');
        el.style.setProperty('color', textShade, 'important');
        // Some pages colour text via -webkit-text-fill-color, which overrides `color`
        // and leaves the label dim or invisible on the new dark background.
        const fill = getComputedStyle(el).webkitTextFillColor;
        const fillC = parseColor(fill);
        if (fill && fill !== getComputedStyle(el).color && (!fillC || fillC.a < 0.05 || fillC.lum < 0.45)) {
            if (!el.hasAttribute('data-dm-tfill')) {
                el.setAttribute('data-dm-tfill', el.style.getPropertyValue('-webkit-text-fill-color'));
            }
            el.style.setProperty('-webkit-text-fill-color', textShade, 'important');
        }
    }

    const topW = parseFloat(cs.borderTopWidth) || 0;
    const botW = parseFloat(cs.borderBottomWidth) || 0;
    const leftW = parseFloat(cs.borderLeftWidth) || 0;
    const rightW = parseFloat(cs.borderRightWidth) || 0;
    const borderColors = [
        topW > 0 ? parseColor(cs.borderTopColor) : null,
        botW > 0 ? parseColor(cs.borderBottomColor) : null,
        leftW > 0 ? parseColor(cs.borderLeftColor) : null,
        rightW > 0 ? parseColor(cs.borderRightColor) : null
    ].filter(Boolean);
    if (borderColors.length > 0) {
        if (!el.hasAttribute('data-dm-bd')) {
            el.setAttribute('data-dm-bd', el.style.getPropertyValue('border-color'));
        }
        const maxAlpha = Math.max(...borderColors.map(c => c.a));
        const bdShade = maxAlpha < 0.3
            ? `rgba(255, 255, 255, ${Math.min(0.14, maxAlpha).toFixed(2)})`
            : '#464d59';
        el.style.setProperty('border-color', bdShade, 'important');
        if ((isInteractive || (tag === 'A' && cs.borderRadius !== '0px')) && !bg && !hasImageBg && !hasGradient) {
            if (!el.hasAttribute('data-dm-bg')) {
                el.setAttribute('data-dm-bg', el.style.getPropertyValue('background-color'));
            }
            el.style.setProperty('background-color', 'rgba(31, 34, 40, 0.82)', 'important');
        }
    }

    if (cs.boxShadow && cs.boxShadow !== 'none') {
        if (!el.hasAttribute('data-dm-shadow')) {
            el.setAttribute('data-dm-shadow', el.style.getPropertyValue('box-shadow'));
        }
        el.style.setProperty('box-shadow', recolorShadow(cs.boxShadow), 'important');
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
        if (nodes[i].shadowRoot) darkenTree(nodes[i].shadowRoot);
    }
}

function restoreTree() {
    if (activeHoverEl) {
        resetHover(activeHoverEl);
        activeHoverEl = null;
    }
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
    document.querySelectorAll('[data-dm-tfill]').forEach(el => {
        const prev = el.getAttribute('data-dm-tfill');
        if (prev) el.style.setProperty('-webkit-text-fill-color', prev);
        else el.style.removeProperty('-webkit-text-fill-color');
        el.removeAttribute('data-dm-tfill');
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
    document.querySelectorAll('[data-dm-filter]').forEach(el => {
        const prev = el.getAttribute('data-dm-filter');
        if (prev) el.style.setProperty('filter', prev);
        else el.style.removeProperty('filter');
        el.removeAttribute('data-dm-filter');
    });
    document.querySelectorAll('[data-dm-fill]').forEach(el => {
        const prev = el.getAttribute('data-dm-fill');
        if (prev) el.style.setProperty('fill', prev);
        else el.style.removeProperty('fill');
        el.removeAttribute('data-dm-fill');
    });
    document.querySelectorAll('[data-dm-stroke]').forEach(el => {
        const prev = el.getAttribute('data-dm-stroke');
        if (prev) el.style.setProperty('stroke', prev);
        else el.style.removeProperty('stroke');
        el.removeAttribute('data-dm-stroke');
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
            background-color: #16181c !important;
            filter: brightness(${b}%) contrast(${c}%) sepia(${s}%) !important;
        }
        a {
            color: #f3f4f6 !important;
        }
        img, picture, video {
            mix-blend-mode: normal !important;
        }
        *:focus, *:focus-visible {
            outline-color: #6b7280 !important;
        }
        input, textarea, select {
            caret-color: #f3f4f6 !important;
        }
        select option {
            background-color: #2a2e36 !important;
            color: #e2e5ea !important;
        }
        input::placeholder, textarea::placeholder {
            color: #9ca3af !important;
        }
        hr {
            border-color: #464d59 !important;
        }
        *::before, *::after {
            color: inherit !important;
            border-color: #464d59 !important;
        }
        ::-webkit-scrollbar {
            width: 10px;
            height: 10px;
        }
        ::-webkit-scrollbar-track {
            background: #16181c;
        }
        ::-webkit-scrollbar-thumb {
            background: #464d59;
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

    try {
        localStorage.setItem(FAST_KEY, nextEnabled ? '1' : '0');
    } catch { /* ignore restricted storage */ }

    updateBaseStyle(nextEnabled, settings);

    if (nextEnabled) {
        isEnabled = true;
        rewriteRootCssVars();
        if (document.body) darkenTree(document.body);
        if (!observer) {
            observer = new MutationObserver(mutations => {
                if (!isEnabled) return;
                const classTargets = new Set();
                for (const m of mutations) {
                    if (m.type === 'attributes') {
                        if (m.target === document.documentElement || m.target === document.body) {
                            rewriteRootCssVars();
                        }
                        if (m.attributeName === 'style' &&
                            m.target.hasAttribute('data-dm-fg') &&
                            m.target.style.getPropertyPriority('color') === 'important' &&
                            (!m.target.hasAttribute('data-dm-bg') || m.target.style.getPropertyPriority('background-color') === 'important')) {
                            continue;
                        }
                        if (m.attributeName === 'class' && m.target.nodeType === 1 &&
                            m.target !== document.documentElement && m.target !== document.body) {
                            classTargets.add(m.target);
                            continue;
                        }
                        scheduleDarken(m.target);
                    } else {
                        for (const node of m.addedNodes) {
                            if (node.nodeType === 1) scheduleDarken(node);
                        }
                    }
                }
                // Class flips: refresh small subtrees in place; big ones use the normal batched path.
                classTargets.forEach(t => {
                    if (!t.isConnected) return;
                    let skip = false;
                    for (let p = t.parentElement; p; p = p.parentElement) {
                        if (classTargets.has(p)) { skip = true; break; }
                    }
                    if (skip) return;
                    if (t.querySelectorAll('*').length <= 300) refreshSubtree(t);
                    else scheduleDarken(t);
                });
            });
            observer.observe(document.documentElement, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['class', 'style', 'data-theme', 'data-bs-theme']
            });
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

document.addEventListener('mouseover', onPointerOver, true);
document.addEventListener('mouseout', onPointerOut, true);
document.addEventListener('mousedown', onPointerDown, true);
document.addEventListener('mouseup', onPointerUp, true);

chrome.storage.local.get(DEFAULTS, applySettings);

document.addEventListener('DOMContentLoaded', () => {
    document.addEventListener('mouseover', onPointerOver, true);
document.addEventListener('mouseout', onPointerOut, true);
document.addEventListener('mousedown', onPointerDown, true);
document.addEventListener('mouseup', onPointerUp, true);

chrome.storage.local.get(DEFAULTS, applySettings);
});

window.addEventListener('load', () => {
    document.addEventListener('mouseover', onPointerOver, true);
document.addEventListener('mouseout', onPointerOut, true);
document.addEventListener('mousedown', onPointerDown, true);
document.addEventListener('mouseup', onPointerUp, true);

chrome.storage.local.get(DEFAULTS, applySettings);
});

chrome.storage.onChanged.addListener((_changes, area) => {
    if (area !== 'local') return;
    document.addEventListener('mouseover', onPointerOver, true);
document.addEventListener('mouseout', onPointerOut, true);
document.addEventListener('mousedown', onPointerDown, true);
document.addEventListener('mouseup', onPointerUp, true);

chrome.storage.local.get(DEFAULTS, applySettings);
});
}
