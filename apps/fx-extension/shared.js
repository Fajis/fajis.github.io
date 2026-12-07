const FX_CURRENCIES = [
    { code: 'BHD', country: 'Bahrain' },
    { code: 'INR', country: 'India' },
    { code: 'USD', country: 'United States' },
    { code: 'AED', country: 'UAE' },
    { code: 'SAR', country: 'Saudi Arabia' },
    { code: 'KWD', country: 'Kuwait' },
    { code: 'OMR', country: 'Oman' },
    { code: 'QAR', country: 'Qatar' },
    { code: 'EUR', country: 'Eurozone' },
    { code: 'GBP', country: 'United Kingdom' },
    { code: 'JPY', country: 'Japan' },
    { code: 'AUD', country: 'Australia' },
    { code: 'CAD', country: 'Canada' },
    { code: 'CHF', country: 'Switzerland' },
    { code: 'SGD', country: 'Singapore' },
    { code: 'MYR', country: 'Malaysia' },
    { code: 'PHP', country: 'Philippines' },
    { code: 'PKR', country: 'Pakistan' },
    { code: 'BDT', country: 'Bangladesh' },
    { code: 'LKR', country: 'Sri Lanka' }
];

const DEFAULT_FX_SETTINGS = {
    base: 'BHD',
    target: 'INR',
    amount: 100,
    alertEnabled: false,
    targetRate: 0,
    alertTriggered: false
};

async function fetchPairRate(baseCode, targetCode) {
    const base = baseCode.toUpperCase();
    const target = targetCode.toUpperCase();
    if (base === target) return { base, target, rate: 1, fetchedAt: Date.now() };

    let rate = NaN;
    try {
        const res = await fetch(`https://www.floatrates.com/daily/${base.toLowerCase()}.json`);
        if (res.ok) {
            const data = await res.json();
            rate = parseFloat(data[target.toLowerCase()]?.rate);
        }
    } catch (e) { /* fall through */ }

    if (isNaN(rate)) {
        const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
        if (!res.ok) throw new Error(`FX HTTP ${res.status}`);
        const data = await res.json();
        rate = parseFloat(data.rates?.[target]);
    }

    if (isNaN(rate)) throw new Error(`Missing rate for ${base}/${target}`);
    return { base, target, rate, fetchedAt: Date.now() };
}

function formatFxBadge(rate) {
    if (isNaN(rate) || rate <= 0) return '';
    if (rate >= 1000) return `${Math.round(rate / 1000)}k`;
    if (rate >= 100) return String(Math.round(rate));
    if (rate >= 10) return rate.toFixed(1);
    return rate.toFixed(2);
}
