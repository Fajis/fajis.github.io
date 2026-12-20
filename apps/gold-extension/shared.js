const METAL_SPOT_URL = symbol => `https://api.gold-api.com/price/${symbol}`;
const FX_RATES_URL = 'https://www.floatrates.com/daily/usd.json';
const FX_FALLBACK_URL = 'https://open.er-api.com/v6/latest/USD';
const TROY_OUNCE_GRAMS = 31.1034768;

const METALS = {
    XAU: {
        name: 'Gold',
        purities: [
            { label: '24K', ratio: 1 },
            { label: '22K', ratio: 22 / 24 },
            { label: '21K', ratio: 21 / 24 },
            { label: '18K', ratio: 18 / 24 }
        ]
    },
    XAG: {
        name: 'Silver',
        purities: [
            { label: '999', ratio: 0.999 },
            { label: '950', ratio: 0.95 },
            { label: '925', ratio: 0.925 },
            { label: '900', ratio: 0.9 }
        ]
    },
    XPT: {
        name: 'Platinum',
        purities: [
            { label: '999', ratio: 0.999 },
            { label: '950', ratio: 0.95 },
            { label: '900', ratio: 0.9 },
            { label: '850', ratio: 0.85 }
        ]
    }
};

const GOLD_CURRENCIES = [
    { code: 'USD', country: 'United States', name: 'US Dollar' },
    { code: 'BHD', country: 'Bahrain', name: 'Bahraini Dinar' },
    { code: 'INR', country: 'India', name: 'Indian Rupee' },
    { code: 'AED', country: 'UAE', name: 'UAE Dirham' },
    { code: 'SAR', country: 'Saudi Arabia', name: 'Saudi Riyal' },
    { code: 'KWD', country: 'Kuwait', name: 'Kuwaiti Dinar' },
    { code: 'OMR', country: 'Oman', name: 'Omani Rial' },
    { code: 'QAR', country: 'Qatar', name: 'Qatari Rial' },
    { code: 'EUR', country: 'Eurozone', name: 'Euro' },
    { code: 'GBP', country: 'United Kingdom', name: 'British Pound' },
    { code: 'JPY', country: 'Japan', name: 'Japanese Yen' },
    { code: 'AUD', country: 'Australia', name: 'Australian Dollar' },
    { code: 'CAD', country: 'Canada', name: 'Canadian Dollar' },
    { code: 'CHF', country: 'Switzerland', name: 'Swiss Franc' },
    { code: 'CNY', country: 'China', name: 'Chinese Yuan' },
    { code: 'SGD', country: 'Singapore', name: 'Singapore Dollar' },
    { code: 'MYR', country: 'Malaysia', name: 'Malaysian Ringgit' },
    { code: 'THB', country: 'Thailand', name: 'Thai Baht' },
    { code: 'IDR', country: 'Indonesia', name: 'Indonesian Rupiah' },
    { code: 'PHP', country: 'Philippines', name: 'Philippine Peso' },
    { code: 'PKR', country: 'Pakistan', name: 'Pakistani Rupee' },
    { code: 'BDT', country: 'Bangladesh', name: 'Bangladeshi Taka' },
    { code: 'LKR', country: 'Sri Lanka', name: 'Sri Lankan Rupee' }
];

const GOLD_UNITS = {
    gram: { grams: 1, label: 'gram' },
    pavan: { grams: 8, label: 'pavan' },
    tola: { grams: 11.6638038, label: 'tola' },
    oz: { grams: TROY_OUNCE_GRAMS, label: 'troy oz' },
    kg: { grams: 1000, label: 'kg' }
};

const GOLD_KARATS = [24, 22, 21, 18];

const DEFAULT_SETTINGS = {
    metal: 'XAU',
    currency: 'BHD',
    unit: 'pavan',
    alertPurity: '22K',
    alertDirection: 'below',
    alertEnabled: false,
    targetPrice: 0,
    alertTriggered: false,
    sellDiscount: 0,
    holdingsQty: 0,
    breakEvenPrice: 0
};

/**
 * Evaluates whether the tracked gold price satisfies the configured target condition.
 * @param {number} price
 * @param {number} target
 * @param {'below'|'above'} direction
 * @returns {boolean}
 */
function isTargetHit(price, target, direction = 'below') {
    if (!(target > 0) || isNaN(price)) return false;
    return direction === 'above' ? price >= target : price <= target;
}

/**
 * Computes the estimated net sell price after applying a percentage spread/discount.
 * @param {number} spotPrice
 * @param {number} discountPct
 * @returns {number}
 */
function computeNetSellPrice(spotPrice, discountPct = 0) {
    if (isNaN(spotPrice)) return 0;
    const clamped = Math.min(Math.max(Number(discountPct) || 0, 0), 99.9);
    return spotPrice * (1 - clamped / 100);
}

/**
 * Computes the raw spot price required to achieve a target net sell price after discount.
 * @param {number} targetSellPrice
 * @param {number} discountPct
 * @returns {number}
 */
function computeSpotEquivalent(targetSellPrice, discountPct = 0) {
    if (!(targetSellPrice > 0)) return 0;
    const clamped = Math.min(Math.max(Number(discountPct) || 0, 0), 99.9);
    return clamped > 0 ? targetSellPrice / (1 - clamped / 100) : targetSellPrice;
}

async function fetchGoldQuote(currencyCode, metalSymbol = 'XAU') {
    const metal = METALS[metalSymbol] ? metalSymbol : 'XAU';
    const target = (currencyCode || 'USD').toUpperCase();
    const spotRes = await fetch(METAL_SPOT_URL(metal));
    if (!spotRes.ok) throw new Error(`Spot HTTP ${spotRes.status}`);
    const spotData = await spotRes.json();
    const spotUsd = parseFloat(spotData.price);
    if (isNaN(spotUsd)) throw new Error('Invalid spot price');

    let fxRate = 1;
    if (target !== 'USD') {
        fxRate = NaN;
        try {
            const fxRes = await fetch(FX_RATES_URL);
            if (fxRes.ok) {
                const rates = await fxRes.json();
                fxRate = parseFloat(rates[target.toLowerCase()]?.rate);
            }
        } catch (e) { /* fall through to backup FX API */ }

        if (isNaN(fxRate)) {
            const fallbackRes = await fetch(FX_FALLBACK_URL);
            if (!fallbackRes.ok) throw new Error(`FX HTTP ${fallbackRes.status}`);
            const fallbackData = await fallbackRes.json();
            fxRate = parseFloat(fallbackData.rates?.[target]);
        }
        if (isNaN(fxRate)) throw new Error(`Missing rate for ${target}`);
    }

    return { spotUsd, fxRate, currency: target, metal, fetchedAt: Date.now() };
}

function getPurityRatio(metalSymbol, purityLabel) {
    const metal = METALS[metalSymbol] || METALS.XAU;
    const found = metal.purities.find(p => p.label === String(purityLabel));
    return (found || metal.purities[0]).ratio;
}

function computeGoldPrice(spotUsd, fxRate, unitKey, purityLabel, metalSymbol = 'XAU') {
    const unit = GOLD_UNITS[unitKey] || GOLD_UNITS.gram;
    const perGramPure = (spotUsd * fxRate) / TROY_OUNCE_GRAMS;
    return perGramPure * unit.grams * getPurityRatio(metalSymbol, purityLabel);
}

function formatGoldValue(value) {
    if (isNaN(value)) return '0.000';
    const digits = value >= 10000 ? 0 : (value >= 100 ? 2 : 3);
    return value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function formatBadgeValue(value) {
    if (isNaN(value) || value <= 0) return '';
    if (value >= 10000) return `${Math.round(value / 1000)}k`;
    if (value >= 100) return String(Math.round(value));
    return value.toFixed(1);
}
