// Vercel Serverless: GET /api/quote?symbols=005930.KS,NVDA,TSLA
// Yahoo Finance chart API를 먼저 쓰고, 실패하면 Stooq로 폴백합니다.
// 무료 시세는 지연될 수 있습니다. 실시간이라고 표시하지 않습니다.
// 60초 메모리 캐시를 씁니다. API 키는 필요 없습니다.

const CACHE = new Map();
const TTL_MS = 60 * 1000;

function cacheGet(key) {
  const hit = CACHE.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > TTL_MS) { CACHE.delete(key); return null; }
  return hit.value;
}
function cacheSet(key, value) {
  CACHE.set(key, { at: Date.now(), value });
  if (CACHE.size > 200) {
    const first = CACHE.keys().next().value;
    CACHE.delete(first);
  }
}

function toStooqSymbol(yahooSymbol) {
  // 005930.KS -> 005930.KS, NVDA -> nvda.us, BRK-B -> brk-b.us
  const s = String(yahooSymbol || "").trim();
  if (!s) return "";
  if (s.includes(".")) return s.toLowerCase();
  return s.toLowerCase() + ".us";
}

async function fetchYahoo(symbols) {
  // Yahoo는 한 번에 여러 종목을 주지 않으므로 종목별로 호출합니다.
  const out = {};
  await Promise.all(symbols.map(async (sym) => {
    try {
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=5d&interval=1d&includePrePost=false`;
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" } });
      if (!r.ok) return;
      const j = await r.json();
      const result = j?.chart?.result?.[0];
      const meta = result?.meta;
      if (!meta || typeof meta.regularMarketPrice !== "number") return;
      out[sym] = {
        symbol: sym,
        price: meta.regularMarketPrice,
        prevClose: typeof meta.chartPreviousClose === "number" ? meta.chartPreviousClose : null,
        currency: meta.currency || null,
        exchange: meta.exchangeName || null,
        source: "yahoo",
      };
      if (out[sym].prevClose) {
        out[sym].change = out[sym].price - out[sym].prevClose;
        out[sym].changePct = (out[sym].change / out[sym].prevClose) * 100;
      }
    } catch (e) { /* 폴백으로 넘김 */ }
  }));
  return out;
}

async function fetchStooq(symbols) {
  const out = {};
  await Promise.all(symbols.map(async (sym) => {
    try {
      const st = toStooqSymbol(sym);
      const url = `https://stooq.com/q/l/?s=${encodeURIComponent(st)}&f=sd2t2ohlcv&h&e=csv`;
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!r.ok) return;
      const text = await r.text();
      const lines = text.trim().split("\n");
      if (lines.length < 2) return;
      const cols = lines[1].split(",");
      // Symbol,Date,Time,Open,High,Low,Close,Volume
      const close = parseFloat(cols[6]);
      if (!Number.isFinite(close)) return;
      out[sym] = {
        symbol: sym,
        price: close,
        prevClose: null,
        currency: sym.includes(".KS") || sym.includes(".KQ") ? "KRW" : "USD",
        exchange: null,
        source: "stooq",
      };
    } catch (e) { /* 없음으로 둠 */ }
  }));
  return out;
}

async function fetchFx() {
  const cached = cacheGet("fx:USDKRW");
  if (cached) return cached;
  try {
    const r = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/USDKRW=X?range=5d&interval=1d", { headers: { "User-Agent": "Mozilla/5.0" } });
    if (r.ok) {
      const j = await r.json();
      const price = j?.chart?.result?.[0]?.meta?.regularMarketPrice;
      if (typeof price === "number") {
        cacheSet("fx:USDKRW", price);
        return price;
      }
    }
  } catch (e) {}
  try {
    const r2 = await fetch("https://open.er-api.com/v6/latest/USD");
    if (r2.ok) {
      const j2 = await r2.json();
      const krw = j2?.rates?.KRW;
      if (typeof krw === "number") {
        cacheSet("fx:USDKRW", krw);
        return krw;
      }
    }
  } catch (e) {}
  return null;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=30");
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") return res.status(200).end();

  const raw = req.query.symbols || req.query.symbol || "";
  const symbols = String(raw).split(",").map((s) => s.trim()).filter(Boolean).slice(0, 40);
  if (symbols.length === 0) {
    return res.status(400).json({ ok: false, error: "symbols가 필요합니다. 예: ?symbols=005930.KS,NVDA" });
  }

  const cacheKey = "quote:" + symbols.join(",");
  const cached = cacheGet(cacheKey);
  if (cached) return res.status(200).json(cached);

  const [yahoo, fx] = await Promise.all([fetchYahoo(symbols), fetchFx()]);
  const missing = symbols.filter((s) => !yahoo[s]);
  let stooq = {};
  if (missing.length) stooq = await fetchStooq(missing);

  const quotes = symbols.map((sym) => {
    const q = yahoo[sym] || stooq[sym] || null;
    if (!q) return { symbol: sym, price: null, prevClose: null, change: null, changePct: null, currency: null, source: null, ok: false };
    return { ...q, ok: true };
  });

  const payload = {
    ok: true,
    asOf: new Date().toISOString(),
    asOfKST: new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
    fx: fx, // USD 1달러 = ?원. null이면 프론트에서 표시만 달리 합니다.
    note: "무료 시세는 지연될 수 있습니다. 실시간이 아닙니다.",
    quotes,
  };
  cacheSet(cacheKey, payload);
  return res.status(200).json(payload);
}
