const GOLD_SPOT_URL = 'https://api.gold-api.com/price/XAU';
const FX_RATES_URL = 'https://www.floatrates.com/daily/usd.json';
const FX_FALLBACK_URL = 'https://open.er-api.com/v6/latest/USD';
const TROY_OUNCE_GRAMS = 31.1034768;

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
    currency: 'BHD',
    unit: 'pavan',
    alertKarat: 22,
    alertEnabled: false,
    targetPrice: 0,
    alertTriggered: false
};

async function fetchGoldQuote(currencyCode) {
    const target = (currencyCode || 'USD').toUpperCase();
    const spotRes = await fetch(GOLD_SPOT_URL);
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

    return { spotUsd, fxRate, currency: target, fetchedAt: Date.now() };
}

function computeGoldPrice(spotUsd, fxRate, unitKey, karat) {
    const unit = GOLD_UNITS[unitKey] || GOLD_UNITS.gram;
    const perGram24 = (spotUsd * fxRate) / TROY_OUNCE_GRAMS;
    return perGram24 * unit.grams * (Number(karat) / 24);
}

function formatGoldValue(value) {
    if (isNaN(value)) return '0.000';
    return value.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

function formatBadgeValue(value) {
    if (isNaN(value) || value <= 0) return '';
    if (value >= 10000) return `${Math.round(value / 1000)}k`;
    if (value >= 100) return String(Math.round(value));
    return value.toFixed(1);
}
