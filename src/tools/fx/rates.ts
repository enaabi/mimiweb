export interface RateTable {
  base: string;
  rates: Record<string, number>; // 1 base = rates[code] code
  updatedAt: Date; // 제공처가 환율을 갱신한 시각
  source: string;
  sourceUrl: string;
}

const CACHE_TTL_MS = 60 * 60 * 1000;
const cacheKey = (base: string) => `fx-rates:${base}`;
const CODE_RE = /^[A-Z]{3}$/;

function sanitize(raw: Record<string, unknown>, upper: boolean) {
  const rates: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    const code = upper ? k.toUpperCase() : k;
    if (CODE_RE.test(code) && typeof v === 'number' && Number.isFinite(v) && v > 0) rates[code] = v;
  }
  if (Object.keys(rates).length < 30) throw new Error('rate table too small');
  return rates;
}

async function getJson(url: string) {
  const res = await fetch(url, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// 1순위: ExchangeRate-API (open access, 160+ 통화, 매일 갱신)
async function fromExchangeRateApi(base: string): Promise<RateTable> {
  const j = await getJson(`https://open.er-api.com/v6/latest/${base}`);
  if (j?.result !== 'success' || j.base_code !== base) throw new Error('bad response');
  return {
    base,
    rates: sanitize(j.rates, false),
    updatedAt: new Date(j.time_last_update_unix * 1000),
    source: 'ExchangeRate-API',
    sourceUrl: 'https://www.exchangerate-api.com',
  };
}

// 2순위: fawazahmed0/exchange-api (여러 출처 집계, 매일 갱신)
async function fromCurrencyApi(base: string): Promise<RateTable> {
  const b = base.toLowerCase();
  const urls = [
    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${b}.min.json`,
    `https://latest.currency-api.pages.dev/v1/currencies/${b}.min.json`,
  ];
  let lastErr: unknown;
  for (const url of urls) {
    try {
      const j = await getJson(url);
      if (!j?.[b] || typeof j.date !== 'string') throw new Error('bad response');
      return {
        base,
        rates: sanitize(j[b], true),
        updatedAt: new Date(`${j.date}T00:00:00Z`),
        source: 'Currency API',
        sourceUrl: 'https://github.com/fawazahmed0/exchange-api',
      };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

function readCache(base: string): RateTable | null {
  try {
    const raw = localStorage.getItem(cacheKey(base));
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (Date.now() - c.fetchedAt > CACHE_TTL_MS) return null;
    return { ...c.table, updatedAt: new Date(c.table.updatedAt) };
  } catch {
    return null;
  }
}

function writeCache(table: RateTable) {
  try {
    localStorage.setItem(cacheKey(table.base), JSON.stringify({ fetchedAt: Date.now(), table }));
  } catch {
    /* 저장 불가 환경은 무시 */
  }
}

export async function loadRates(base: string, force = false): Promise<RateTable> {
  if (!CODE_RE.test(base)) throw new Error('invalid base');
  if (!force) {
    const cached = readCache(base);
    if (cached) return cached;
  }
  let table: RateTable;
  try {
    table = await fromExchangeRateApi(base);
  } catch {
    table = await fromCurrencyApi(base);
  }
  table.rates[base] = 1;
  writeCache(table);
  return table;
}
