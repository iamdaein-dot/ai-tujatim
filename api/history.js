// Vercel Serverless: GET /api/history?symbol=005930.KS&range=60d
// Yahoo Finance chart API로 60일 종가를 가져옵니다. 실패하면 Stooq 일봉을 시도합니다.
// 무료 시세는 지연될 수 있습니다. 60초 메모리 캐시를 씁니다. API 키는 필요 없습니다.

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

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=30");
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") return res.status(200).end();

  const symbol = String(req.query.symbol || "").trim();
  const range = String(req.query.range || "60d").trim();
  if (!symbol) {
    return res.status(400).json({ ok: false, error: "symbol이 필요합니다. 예: ?symbol=005930.KS" });
  }

  const cacheKey = `history:${symbol}:${range}`;
  const cached = cacheGet(cacheKey);
  if (cached) return res.status(200).json(cached);

  // 1) Yahoo
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${encodeURIComponent(range)}&interval=1d&includePrePost=false`;
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json" } });
    if (r.ok) {
      const j = await r.json();
      const result = j?.chart?.result?.[0];
      const ts = result?.timestamp || [];
      const closes = result?.indicators?.quote?.[0]?.close || [];
      const prices = [];
      for (let i = 0; i < ts.length; i++) {
        const c = closes[i];
        if (typeof c !== "number") continue;
        prices.push({ date: new Date(ts[i] * 1000).toISOString().slice(0, 10), close: c });
      }
      if (prices.length > 0) {
        const payload = {
          ok: true,
          symbol,
          asOf: new Date().toISOString(),
          source: "yahoo",
          note: "무료 시세는 지연될 수 있습니다.",
          prices,
        };
        cacheSet(cacheKey, payload);
        return res.status(200).json(payload);
      }
    }
  } catch (e) { /* Stooq로 폴백 */ }

  // 2) Stooq 일봉 CSV: https://stooq.com/q/d/l/?s=...&i=d
  try {
    const st = symbol.includes(".") ? symbol.toLowerCase() : symbol.toLowerCase() + ".us";
    const url = `https://stooq.com/q/d/l/?s=${encodeURIComponent(st)}&i=d`;
    const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (r.ok) {
      const text = await r.text();
      const lines = text.trim().split("\n").slice(1);
      const prices = lines.map((line) => {
        const cols = line.split(",");
        return { date: cols[0], close: parseFloat(cols[4]) };
      }).filter((p) => p.date && Number.isFinite(p.close));
      const sliced = prices.slice(-60);
      if (sliced.length > 0) {
        const payload = {
          ok: true,
          symbol,
          asOf: new Date().toISOString(),
          source: "stooq",
          note: "무료 시세는 지연될 수 있습니다.",
          prices: sliced,
        };
        cacheSet(cacheKey, payload);
        return res.status(200).json(payload);
      }
    }
  } catch (e) {}

  return res.status(200).json({
    ok: false,
    symbol,
    asOf: new Date().toISOString(),
    source: null,
    note: "기록을 가져오지 못했습니다. 프론트에서 데모 차트로 표시합니다.",
    prices: [],
  });
}
