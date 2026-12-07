const COINS = [
    { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
    { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
    { id: 'solana', symbol: 'SOL', name: 'Solana' },
    { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
    { id: 'ripple', symbol: 'XRP', name: 'XRP' },
    { id: 'the-open-network', symbol: 'TON', name: 'Toncoin' },
    { id: 'cardano', symbol: 'ADA', name: 'Cardano' },
    { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin' }
];

const CRYPTO_CURRENCIES = ['USD', 'BHD', 'INR', 'AED', 'SAR', 'EUR', 'GBP'];

const DEFAULT_CRYPTO_SETTINGS = {
    coinId: 'bitcoin',
    currency: 'USD',
    alertEnabled: false,
    alertDirection: 'below',
    targetPrice: 0,
    alertTriggered: false
};

async function fetchCoinPrice(coinId, currencyCode) {
    const vs = currencyCode.toLowerCase();
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coinId)}&vs_currencies=${encodeURIComponent(vs)}&include_24hr_change=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`CoinGecko HTTP ${res.status}`);
    const data = await res.json();
    const entry = data[coinId];
    if (!entry || typeof entry[vs] !== 'number') throw new Error('Missing coin price');
    return {
        coinId,
        currency: currencyCode.toUpperCase(),
        price: entry[vs],
        change24h: entry[`${vs}_24h_change`] ?? 0,
        fetchedAt: Date.now()
    };
}

function formatCryptoPrice(value) {
    if (isNaN(value)) return '0.00';
    const digits = value >= 100 ? 2 : (value >= 1 ? 3 : 4);
    return value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function formatCryptoBadge(value) {
    if (isNaN(value) || value <= 0) return '';
    if (value >= 100000) return `${Math.round(value / 1000)}k`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
    if (value >= 100) return String(Math.round(value));
    return value.toFixed(1);
}
