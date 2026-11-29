import { fetch } from 'sdk';

export const CHANNEL_ID = -1006039067184;

const COINS = [
  { id: 'bitcoin', label: 'BTC' },
  { id: 'the-open-network', label: 'GRAM' },
  { id: 'tether', label: 'USDT' },
];

export async function fetchPrices() {
  const url =
    'https://api.coingecko.com/api/v3/simple/price?vs_currencies=usd,rub&ids=' +
    COINS.map((c) => c.id).join(',');
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`CoinGecko ${res.status}`);
  return res.json();
}

function fmt(n) {
  const digits = n >= 1000 ? 0 : n >= 1 ? 2 : 4;
  return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function buildMessage(prices) {
  const rows = COINS.map(({ id, label }) => {
    const p = prices[id];
    if (!p) return `<b>${label}</b>  <code>—</code>`;
    return `<b>${label}</b>  <code>$${fmt(p.usd)}</code> · <code>${fmt(p.rub)} ₽</code>`;
  });
  return `<b>Rates</b>\n\n${rows.join('\n')}`;
}
