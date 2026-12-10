/* AI 투자팀 - 프론트엔드 (빌드 단계 없음)
 * 설정: 아래 SUPABASE_URL / SUPABASE_ANON_KEY 를 자기 값으로 바꾸세요.
 * 설정이 안 된 상태에서는 둘러보기만 됩니다. 로그인과 저장은 안 됩니다.
 * 시세는 /api/quote, /api/history 를 씁니다. 실패하면 데모 시세로 표시합니다.
 * 무료 시세는 지연될 수 있습니다. 실시간이라고 표시하지 않습니다.
 */
const CONFIG = {
  SUPABASE_URL: "https://zhjevixoturrahycskmo.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoamV2aXhvdHVycmFoeWNza21vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4OTI3NTksImV4cCI6MjExMjQ2ODc1OX0.w68dNhRdYixoIWrx8GtaN1S0GXAifVMwwHp6jKTr1SA",
};

const isConfigured = () => {
  return CONFIG.SUPABASE_URL && !CONFIG.SUPABASE_URL.includes("YOUR-PROJECT")
    && CONFIG.SUPABASE_ANON_KEY && !CONFIG.SUPABASE_ANON_KEY.includes("YOUR-ANON-KEY");
};

// ---------- 40개 카탈로그 ----------
// yahoo: Yahoo Finance용 티커. KR은 .KS, 코스닥은 .KQ.
// demoPrice: API가 안 될 때만 쓰는 기준가. 실제 시세가 아닙니다.
// per/pbr/roe 등은 카탈로그 기준 출발 수치입니다. 실제 재무 연동 전에는 예시로 보세요.
const CATALOG = [
  { symbol: "005930", yahoo: "005930.KS", name: "삼성전자", market: "KR", currency: "KRW", sector: "반도체", demoPrice: 78900, per: 14.2, pbr: 1.4, roe: 9.8, div: 1.8, growth: 62, value: 78, momentum: 64, quality: 82 },
  { symbol: "000660", yahoo: "000660.KS", name: "SK하이닉스", market: "KR", currency: "KRW", sector: "반도체", demoPrice: 214000, per: 9.8, pbr: 2.1, roe: 21.5, div: 0.7, growth: 88, value: 66, momentum: 82, quality: 78 },
  { symbol: "005380", yahoo: "005380.KS", name: "현대차", market: "KR", currency: "KRW", sector: "자동차", demoPrice: 268000, per: 7.4, pbr: 0.9, roe: 12.4, div: 4.1, growth: 58, value: 84, momentum: 55, quality: 74 },
  { symbol: "000270", yahoo: "000270.KS", name: "기아", market: "KR", currency: "KRW", sector: "자동차", demoPrice: 118000, per: 6.1, pbr: 0.8, roe: 15.2, div: 4.8, growth: 60, value: 88, momentum: 58, quality: 76 },
  { symbol: "035420", yahoo: "035420.KS", name: "NAVER", market: "KR", currency: "KRW", sector: "인터넷", demoPrice: 198000, per: 22.5, pbr: 2.4, roe: 10.1, div: 0.6, growth: 72, value: 52, momentum: 60, quality: 80 },
  { symbol: "035720", yahoo: "035720.KS", name: "카카오", market: "KR", currency: "KRW", sector: "인터넷", demoPrice: 52000, per: 31.0, pbr: 2.0, roe: 6.2, div: 0.4, growth: 64, value: 44, momentum: 52, quality: 68 },
  { symbol: "373220", yahoo: "373220.KS", name: "LG에너지솔루션", market: "KR", currency: "KRW", sector: "2차전지", demoPrice: 402000, per: 38.0, pbr: 3.1, roe: 8.4, div: 0.0, growth: 78, value: 38, momentum: 58, quality: 72 },
  { symbol: "105560", yahoo: "105560.KS", name: "KB금융", market: "KR", currency: "KRW", sector: "금융", demoPrice: 98500, per: 8.9, pbr: 0.7, roe: 9.5, div: 5.2, growth: 52, value: 86, momentum: 62, quality: 78 },
  { symbol: "207940", yahoo: "207940.KS", name: "삼성바이오로직스", market: "KR", currency: "KRW", sector: "바이오", demoPrice: 1080000, per: 42.0, pbr: 5.2, roe: 13.1, div: 0.0, growth: 84, value: 36, momentum: 68, quality: 84 },
  { symbol: "068270", yahoo: "068270.KS", name: "셀트리온", market: "KR", currency: "KRW", sector: "바이오", demoPrice: 182000, per: 28.0, pbr: 3.4, roe: 11.8, div: 0.5, growth: 74, value: 48, momentum: 56, quality: 76 },
  { symbol: "012450", yahoo: "012450.KS", name: "한화에어로스페이스", market: "KR", currency: "KRW", sector: "방산", demoPrice: 682000, per: 24.0, pbr: 4.1, roe: 18.2, div: 0.3, growth: 90, value: 42, momentum: 86, quality: 74 },
  { symbol: "005490", yahoo: "005490.KS", name: "POSCO홀딩스", market: "KR", currency: "KRW", sector: "철강", demoPrice: 312000, per: 11.2, pbr: 0.6, roe: 6.8, div: 3.4, growth: 48, value: 82, momentum: 50, quality: 70 },
  { symbol: "051910", yahoo: "051910.KS", name: "LG화학", market: "KR", currency: "KRW", sector: "화학", demoPrice: 298000, per: 18.0, pbr: 1.1, roe: 7.2, div: 2.1, growth: 56, value: 68, momentum: 48, quality: 72 },
  { symbol: "006400", yahoo: "006400.KS", name: "삼성SDI", market: "KR", currency: "KRW", sector: "2차전지", demoPrice: 312000, per: 21.0, pbr: 1.8, roe: 8.9, div: 0.4, growth: 70, value: 54, momentum: 52, quality: 74 },
  { symbol: "012330", yahoo: "012330.KS", name: "현대모비스", market: "KR", currency: "KRW", sector: "자동차부품", demoPrice: 242000, per: 8.2, pbr: 0.8, roe: 10.4, div: 2.8, growth: 54, value: 82, momentum: 54, quality: 76 },
  { symbol: "323410", yahoo: "323410.KS", name: "카카오뱅크", market: "KR", currency: "KRW", sector: "금융", demoPrice: 24800, per: 19.0, pbr: 1.9, roe: 9.8, div: 0.8, growth: 68, value: 50, momentum: 58, quality: 70 },
  { symbol: "259960", yahoo: "259960.KS", name: "크래프톤", market: "KR", currency: "KRW", sector: "게임", demoPrice: 342000, per: 16.5, pbr: 2.2, roe: 14.2, div: 0.0, growth: 72, value: 58, momentum: 66, quality: 78 },
  { symbol: "247540", yahoo: "247540.KQ", name: "에코프로비엠", market: "KR", currency: "KRW", sector: "2차전지", demoPrice: 148000, per: 45.0, pbr: 3.8, roe: 7.5, div: 0.0, growth: 76, value: 34, momentum: 48, quality: 62 },
  { symbol: "352820", yahoo: "352820.KS", name: "하이브", market: "KR", currency: "KRW", sector: "엔터", demoPrice: 268000, per: 26.0, pbr: 3.0, roe: 11.2, div: 0.0, growth: 70, value: 46, momentum: 60, quality: 72 },
  { symbol: "035900", yahoo: "035900.KQ", name: "JYP Ent.", market: "KR", currency: "KRW", sector: "엔터", demoPrice: 68500, per: 18.5, pbr: 2.6, roe: 13.8, div: 0.9, growth: 66, value: 52, momentum: 54, quality: 74 },
  { symbol: "NVDA", yahoo: "NVDA", name: "엔비디아", market: "US", currency: "USD", sector: "반도체", demoPrice: 182, per: 52.0, pbr: 18.2, roe: 32.5, div: 0.1, growth: 94, value: 32, momentum: 88, quality: 88 },
  { symbol: "AAPL", yahoo: "AAPL", name: "애플", market: "US", currency: "USD", sector: "IT", demoPrice: 248, per: 32.0, pbr: 28.5, roe: 38.2, div: 0.5, growth: 68, value: 44, momentum: 66, quality: 92 },
  { symbol: "MSFT", yahoo: "MSFT", name: "마이크로소프트", market: "US", currency: "USD", sector: "IT", demoPrice: 428, per: 34.0, pbr: 11.2, roe: 28.4, div: 0.7, growth: 74, value: 42, momentum: 68, quality: 92 },
  { symbol: "TSLA", yahoo: "TSLA", name: "테슬라", market: "US", currency: "USD", sector: "전기차", demoPrice: 342, per: 68.0, pbr: 12.4, roe: 12.8, div: 0.0, growth: 82, value: 28, momentum: 78, quality: 72 },
  { symbol: "AMZN", yahoo: "AMZN", name: "아마존", market: "US", currency: "USD", sector: "이커머스", demoPrice: 212, per: 42.0, pbr: 8.4, roe: 18.2, div: 0.0, growth: 76, value: 38, momentum: 70, quality: 86 },
  { symbol: "GOOGL", yahoo: "GOOGL", name: "알파벳", market: "US", currency: "USD", sector: "인터넷", demoPrice: 178, per: 24.0, pbr: 6.2, roe: 22.4, div: 0.5, growth: 74, value: 52, momentum: 66, quality: 90 },
  { symbol: "META", yahoo: "META", name: "메타", market: "US", currency: "USD", sector: "인터넷", demoPrice: 612, per: 28.0, pbr: 7.8, roe: 24.6, div: 0.4, growth: 78, value: 48, momentum: 72, quality: 86 },
  { symbol: "NFLX", yahoo: "NFLX", name: "넷플릭스", market: "US", currency: "USD", sector: "미디어", demoPrice: 928, per: 44.0, pbr: 14.2, roe: 26.8, div: 0.0, growth: 80, value: 34, momentum: 74, quality: 84 },
  { symbol: "AMD", yahoo: "AMD", name: "AMD", market: "US", currency: "USD", sector: "반도체", demoPrice: 128, per: 38.0, pbr: 5.4, roe: 8.2, div: 0.0, growth: 76, value: 40, momentum: 68, quality: 76 },
  { symbol: "AVGO", yahoo: "AVGO", name: "브로드컴", market: "US", currency: "USD", sector: "반도체", demoPrice: 178, per: 36.0, pbr: 12.8, roe: 28.2, div: 1.4, growth: 82, value: 40, momentum: 76, quality: 86 },
  { symbol: "PLTR", yahoo: "PLTR", name: "팔란티어", market: "US", currency: "USD", sector: "소프트웨어", demoPrice: 68, per: 92.0, pbr: 22.4, roe: 8.4, div: 0.0, growth: 92, value: 22, momentum: 86, quality: 68 },
  { symbol: "COIN", yahoo: "COIN", name: "코인베이스", market: "US", currency: "USD", sector: "핀테크", demoPrice: 288, per: 48.0, pbr: 8.2, roe: 14.2, div: 0.0, growth: 84, value: 30, momentum: 82, quality: 64 },
  { symbol: "BRK-B", yahoo: "BRK-B", name: "버크셔 해서웨이 B", market: "US", currency: "USD", sector: "지주", demoPrice: 462, per: 12.0, pbr: 1.6, roe: 10.8, div: 0.0, growth: 52, value: 84, momentum: 54, quality: 90 },
  { symbol: "JNJ", yahoo: "JNJ", name: "존슨앤드존슨", market: "US", currency: "USD", sector: "헬스케어", demoPrice: 152, per: 18.0, pbr: 4.2, roe: 18.4, div: 3.1, growth: 48, value: 72, momentum: 48, quality: 88 },
  { symbol: "KO", yahoo: "KO", name: "코카콜라", market: "US", currency: "USD", sector: "음료", demoPrice: 64, per: 24.0, pbr: 10.4, roe: 28.2, div: 3.0, growth: 46, value: 62, momentum: 46, quality: 90 },
  { symbol: "MCD", yahoo: "MCD", name: "맥도날드", market: "US", currency: "USD", sector: "외식", demoPrice: 298, per: 26.0, pbr: 16.2, roe: 32.4, div: 2.3, growth: 52, value: 56, momentum: 52, quality: 88 },
  { symbol: "SBUX", yahoo: "SBUX", name: "스타벅스", market: "US", currency: "USD", sector: "외식", demoPrice: 98, per: 28.0, pbr: 12.4, roe: 22.4, div: 2.2, growth: 54, value: 52, momentum: 50, quality: 80 },
  { symbol: "NKE", yahoo: "NKE", name: "나이키", market: "US", currency: "USD", sector: "소비재", demoPrice: 82, per: 26.0, pbr: 8.2, roe: 18.2, div: 2.0, growth: 50, value: 58, momentum: 46, quality: 80 },
  { symbol: "DIS", yahoo: "DIS", name: "디즈니", market: "US", currency: "USD", sector: "미디어", demoPrice: 112, per: 32.0, pbr: 2.4, roe: 8.4, div: 0.8, growth: 58, value: 52, momentum: 54, quality: 80 },
  { symbol: "INTC", yahoo: "INTC", name: "인텔", market: "US", currency: "USD", sector: "반도체", demoPrice: 24, per: 28.0, pbr: 1.1, roe: 4.2, div: 1.8, growth: 38, value: 68, momentum: 42, quality: 62 },
];

// ---------- 12명 전문가 ----------
// w: 가중치. value/growth/momentum/quality/div. bias: 성향 보정. risk: 1(안정)~5(공격)
const EXPERTS = [
  { id: "buffett", name: "워런 버핏", style: "가치 · 장기 보유", period: "10년+", risk: 2, tags: ["해자", "현금흐름", "싼 가격"], w: { value: .38, growth: .12, momentum: .05, quality: .35, div: .10 }, bias: 4, lines: { buy: "좋은 기업을 적당한 가격에 살 때다. 서두르지 말고, 해자를 확인해라.", hold: "이미 좋은 기업을 갖고 있다. 팔 이유가 없다.", watch: "좋은 기업이지만, 가격이 아직 내 몫이 아니다.", sell: "해자가 무너지고 있다. 미련 두지 마라." } },
  { id: "munger", name: "찰리 멍거", style: "합리 · 역발상", period: "장기", risk: 2, tags: ["상식", "역발상", "인내"], w: { value: .34, growth: .10, momentum: .04, quality: .38, div: .14 }, bias: 2, lines: { buy: "바보도 이해할 수 있는 사업이 싸게 나왔다.", hold: "앉아서 기다리는 것도 일이다.", watch: "모르면 건드리지 마라. 아는 것만 해라.", sell: "틀렸으면 빨리 인정해라. 고집이 제일 비싸다." } },
  { id: "graham", name: "벤저민 그레이엄", style: "안전마진 · 가치", period: "중장기", risk: 1, tags: ["안전마진", "저평가", "방어"], w: { value: .48, growth: .06, momentum: .02, quality: .28, div: .16 }, bias: 0, lines: { buy: "안전마진이 있다. 이 가격은 시장이 실수한 거다.", hold: "가치는 결국 따라온다. 버텨라.", watch: "싸 보이지만, 아직 안전하지 않다.", sell: "안전마진이 사라졌다. 나가라." } },
  { id: "lynch", name: "피터 린치", style: "성장 · 생활 속 발견", period: "3~5년", risk: 3, tags: ["성장", "일상", "10배"], w: { value: .18, growth: .42, momentum: .14, quality: .20, div: .06 }, bias: 3, lines: { buy: "일상에서 먼저 봤지? 성장이 가격을 따라올 거다.", hold: "성장 스토리가 살아있다. 흔들리지 마라.", watch: "좋은 이야기지만, 숫자가 아직 안 따라온다.", sell: "성장이 꺾였다. 이야기는 끝났다." } },
  { id: "soros", name: "조지 소로스", style: "반사성 · 큰 베팅", period: "단기~중기", risk: 5, tags: ["추세", "반사", "베팅"], w: { value: .08, growth: .22, momentum: .48, quality: .12, div: .10 }, bias: 2, lines: { buy: "추세가 뒤집히고 있다. 크게 가라.", hold: "흐름을 타고 있어. 내리지 마라.", watch: "판이 아직 안 섰다. 총알을 아껴라.", sell: "추세가 꺾였다. 미련 없이 잘라라." } },
  { id: "dalio", name: "레이 달리오", style: "매크로 · 분산", period: "경기 사이클", risk: 2, tags: ["분산", "사이클", "리스크"], w: { value: .22, growth: .18, momentum: .16, quality: .28, div: .16 }, bias: 1, lines: { buy: "포트폴리오 균형에 이 종목이 맞다. 담아라.", hold: "분산이 되어 있다. 흔들려도 버텨라.", watch: "사이클이 아직 안 맞는다. 기다려라.", sell: "리스크 대비 보상이 안 맞는다. 줄여라." } },
  { id: "wood", name: "캐시 우드", style: "혁신 · 파괴적 성장", period: "5년+", risk: 5, tags: ["혁신", "미래", "파괴"], w: { value: .04, growth: .52, momentum: .22, quality: .16, div: .06 }, bias: 6, lines: { buy: "5년 뒤를 봐라. 지금이 제일 싸다.", hold: "혁신은 직선이 아니다. 흔들려도 가라.", watch: "미래는 맞는데, 타이밍이 아직이다.", sell: "혁신 스토리가 깨졌다. 다음으로 가라." } },
  { id: "simons", name: "제임스 사이먼스", style: "퀀트 · 데이터", period: "단기~중기", risk: 3, tags: ["데이터", "패턴", "시스템"], w: { value: .16, growth: .22, momentum: .38, quality: .18, div: .06 }, bias: 0, lines: { buy: "데이터가 사라고 말한다. 감정은 빼라.", hold: "시스템은 아직 보유 신호다.", watch: "신호가 약하다. 데이터가 쌓일 때까지 기다려라.", sell: "신호가 매도로 바뀌었다. 시스템대로 해라." } },
  { id: "bogle", name: "존 보글", style: "인덱스 · 저비용", period: "초장기", risk: 1, tags: ["저비용", "분산", "인내"], w: { value: .26, growth: .14, momentum: .06, quality: .34, div: .20 }, bias: -2, lines: { buy: "개별 종목보다 싸게, 꾸준히 담는 게 답이다.", hold: "팔지 마라. 시간이 이긴다.", watch: "비싸게 사느니 기다리는 게 낫다.", sell: "비용이 성과를 먹는다. 정리해라." } },
  { id: "marks", name: "하워드 막스", style: "리스크 · 사이클", period: "사이클", risk: 2, tags: ["리스크", "사이클", "절제"], w: { value: .30, growth: .12, momentum: .10, quality: .32, div: .16 }, bias: 0, lines: { buy: "리스크 대비 가격이 매력적이다. 조심스럽게 담아라.", hold: "지금은 버티는 구간이다. 무리하지 마라.", watch: "사이클이 과열 쪽이다. 서두르지 마라.", sell: "리스크가 가격에 안 들어 있다. 빠져라." } },
  { id: "druckenmiller", name: "스탠리 드러켄밀러", style: "매크로 · 모멘텀", period: "중기", risk: 4, tags: ["매크로", "모멘텀", "집중"], w: { value: .12, growth: .26, momentum: .42, quality: .14, div: .06 }, bias: 3, lines: { buy: "유동성과 모멘텀이 붙었다. 집중해서 가라.", hold: "흐름이 살아있다. 타라.", watch: "확신이 설 때까지 기다려라.", sell: "모멘텀이 꺾였다. 빠져나와라." } },
  { id: "livermore", name: "제시 리버모어", style: "추세 · 타이밍", period: "단기", risk: 5, tags: ["추세", "타이밍", "손절"], w: { value: .06, growth: .18, momentum: .56, quality: .12, div: .08 }, bias: 1, lines: { buy: "추세가 확인됐다. 지금 타라.", hold: "추세 안에 있어. 흔들리지 마라.", watch: "추세가 아직 안 나왔다. 손대지 마라.", sell: "추세가 무너졌다. 손절이 답이다." } },
];

// ---------- 상태 ----------
let supabaseClient = null;
let user = null;
let holdings = []; // {symbol,name,market,currency,quantity,avg_price}
let watchlist = []; // {symbol,name,market}
let quotes = new Map(); // yahoo -> {price,changePct,...}
let fx = null;
let priceLive = false;
let priceAsOf = null;
let selectedSymbol = "005930";
let currentTab = "chart";
let currentHistory = [];
let historyLive = false;

const $ = (id) => document.getElementById(id);
const fmtKRW = (n) => (n == null || !isFinite(n) ? "—" : Math.round(n).toLocaleString("ko-KR") + "원");
const fmtUSD = (n) => (n == null || !isFinite(n) ? "—" : "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 }));
const fmtMoney = (currency, n) => currency === "USD" ? fmtUSD(n) : fmtKRW(n);
const fmtPct = (n) => (n == null || !isFinite(n) ? "—" : (n >= 0 ? "+" : "") + n.toFixed(2) + "%");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function catalogBySymbol(symbol) {
  return CATALOG.find((c) => c.symbol === symbol) || null;
}
function catalogByYahoo(yahoo) {
  return CATALOG.find((c) => c.yahoo === yahoo) || null;
}
function priceKRW(entry, quote) {
  if (!quote || quote.price == null) return entry.demoPrice;
  if (entry.currency === "USD" && fx) return quote.price * fx;
  if (entry.currency === "USD") return quote.price * 1380;
  return quote.price;
}
function priceDisplay(entry) {
  const q = quotes.get(entry.yahoo);
  if (q && q.price != null) return fmtMoney(entry.currency, q.price);
  return fmtMoney(entry.currency, entry.demoPrice) + " (데모)";
}

// ---------- Supabase ----------
function initSupabase() {
  if (!isConfigured()) return;
  if (!window.supabase) return;
  try {
    supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  } catch (e) { supabaseClient = null; }
}

async function loadSession() {
  if (!supabaseClient) return;
  const { data } = await supabaseClient.auth.getSession();
  user = data?.session?.user || null;
  renderAuth();
  if (user) {
    await loadHoldings();
    await loadWatchlist();
  } else {
    holdings = [];
    watchlist = [];
  }
}

async function loadHoldings() {
  if (!supabaseClient || !user) return;
  const { data, error } = await supabaseClient.from("holdings").select("*").order("created_at");
  if (error) { console.warn(error); return; }
  holdings = (data || []).map((r) => ({ symbol: r.symbol, name: r.name, market: r.market, currency: r.currency, quantity: Number(r.quantity), avg_price: Number(r.avg_price) }));
}
async function loadWatchlist() {
  if (!supabaseClient || !user) return;
  const { data, error } = await supabaseClient.from("watchlist").select("*").order("created_at");
  if (error) { console.warn(error); return; }
  watchlist = (data || []).map((r) => ({ symbol: r.symbol, name: r.name, market: r.market }));
}

async function saveHolding(entry) {
  if (!supabaseClient || !user) return false;
  const { error } = await supabaseClient.from("holdings").upsert(
    { user_id: user.id, symbol: entry.symbol, name: entry.name, market: entry.market, currency: entry.currency, quantity: entry.quantity, avg_price: entry.avg_price },
    { onConflict: "user_id,symbol" }
  );
  if (error) { alert("저장에 실패했습니다: " + error.message); return false; }
  return true;
}
async function deleteHolding(symbol) {
  if (supabaseClient && user) {
    await supabaseClient.from("holdings").delete().eq("user_id", user.id).eq("symbol", symbol);
  }
}

// ---------- 시세 ----------
async function refreshQuotes() {
  const yahoos = [...new Set([...CATALOG.map((c) => c.yahoo), ...holdings.map((h) => {
    const c = catalogBySymbol(h.symbol);
    return c ? c.yahoo : h.symbol;
  })])];
  try {
    const r = await fetch("/api/quote?symbols=" + encodeURIComponent(yahoos.join(",")));
    if (!r.ok) throw new Error("quote api " + r.status);
    const j = await r.json();
    if (j.fx) fx = j.fx;
    if (j.asOf) priceAsOf = j.asOf;
    let liveCount = 0;
    (j.quotes || []).forEach((q) => {
      if (q && q.ok && q.price != null) { quotes.set(q.symbol, q); liveCount++; }
    });
    priceLive = liveCount > 0;
  } catch (e) {
    priceLive = false;
  }
  const badge = $("priceBadge");
  if (priceLive) {
    badge.textContent = "시세 반영됨 · 지연될 수 있음";
    badge.className = "badge live";
  } else {
    badge.textContent = "데모 시세 · API 연결 안 됨";
    badge.className = "badge demo";
  }
  $("fxBadge").textContent = fx ? `환율 $${"1"} = ${Math.round(fx).toLocaleString()}원` : "환율 확인 안 됨";
  $("asOfBadge").textContent = priceAsOf ? `기준 ${new Date(priceAsOf).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}` : "기준시각 없음";
}

async function loadHistory(symbol) {
  const entry = catalogBySymbol(symbol);
  const yahoo = entry ? entry.yahoo : symbol;
  currentHistory = [];
  historyLive = false;
  try {
    const r = await fetch("/api/history?symbol=" + encodeURIComponent(yahoo) + "&range=60d");
    if (!r.ok) throw new Error("history " + r.status);
    const j = await r.json();
    if (j.ok && Array.isArray(j.prices) && j.prices.length > 3) {
      currentHistory = j.prices;
      historyLive = true;
    }
  } catch (e) {}
  if (!historyLive) {
    // 합성 데모 차트 (시드 기반, 표시용)
    let seed = 0;
    for (const ch of symbol) seed = (seed * 31 + ch.charCodeAt(0)) % 100000;
    let v = entry ? entry.demoPrice : 100;
    const pts = [];
    for (let i = 59; i >= 0; i--) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      const drift = ((seed % 100) - 48) / 1000;
      v = v * (1 + drift);
      const d = new Date(Date.now() - i * 86400000);
      pts.push({ date: d.toISOString().slice(0, 10), close: v });
    }
    currentHistory = pts;
  }
  drawChart();
  $("chartNote").textContent = historyLive
    ? "60일 실제 기록입니다. 무료 시세라 지연될 수 있습니다."
    : "60일 데모 차트입니다. API 연결이 안 될 때 표시됩니다.";
}

function drawChart() {
  const svg = $("chartSvg");
  if (!svg || currentHistory.length < 2) { svg.innerHTML = ""; return; }
  const vals = currentHistory.map((p) => p.close);
  const min = Math.min(...vals), max = Math.max(...vals);
  const W = 600, H = 180, pad = 8;
  const pts = vals.map((v, i) => {
    const x = pad + (i / (vals.length - 1)) * (W - pad * 2);
    const y = H - pad - ((v - min) / (max - min || 1)) * (H - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const last = vals[vals.length - 1];
  const first = vals[0];
  const color = last >= first ? "#2fbf71" : "#ff5a5a";
  svg.innerHTML = `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" />`
    + `<text x="10" y="18" fill="#9aa8c0" font-size="12">최고 ${fmtMoney("KRW", max)}</text>`
    + `<text x="10" y="170" fill="#9aa8c0" font-size="12">최저 ${fmtMoney("KRW", min)}</text>`;
}

// ---------- 전문가 판정 ----------
function scoreFor(expert, entry) {
  const m = entry;
  // 모멘텀은 실시간 등락을 반영합니다.
  const q = quotes.get(entry.yahoo);
  const liveMom = q && typeof q.changePct === "number"
    ? Math.max(0, Math.min(100, 50 + q.changePct * 4))
    : m.momentum;
  const s = m.value * expert.w.value + m.growth * expert.w.growth
    + liveMom * expert.w.momentum + m.quality * expert.w.quality
    + (m.div * 10) * expert.w.div + expert.bias;
  return Math.max(3, Math.min(97, Math.round(s)));
}
function verdictFor(score) {
  if (score >= 70) return "buy";
  if (score >= 56) return "hold";
  if (score >= 43) return "watch";
  return "sell";
}
const VERDICT_LABEL = { buy: "매수", hold: "보유", watch: "관망", sell: "매도" };

function fieldScores(entry) {
  const q = quotes.get(entry.yahoo);
  const mom = q && typeof q.changePct === "number" ? Math.max(0, Math.min(100, 50 + q.changePct * 4)) : entry.momentum;
  return [
    { name: "차트", score: Math.round(mom), text: `60일 흐름 기준 모멘텀 ${Math.round(mom)}점. 추세가 살아있는지 먼저 봅니다.` },
    { name: "기업", score: Math.round(entry.quality), text: `${esc(entry.sector)} 업종, 기업 퀄리티 ${entry.quality}점. 해자와 현금흐름이 핵심입니다.` },
    { name: "재무", score: Math.round((entry.value + entry.quality) / 2), text: `PER ${entry.per}배, PBR ${entry.pbr}배, ROE ${entry.roe}%. 카탈로그 기준 출발 수치입니다.` },
    { name: "뉴스", score: 55, text: "뉴스는 데모 탭에 예시로 표시됩니다. 실제 뉴스 연동은 README를 참고하세요." },
    { name: "리스크", score: Math.round(100 - Math.min(90, entry.per)), text: `PER ${entry.per}배 기준 변동성 주의. 비쌀수록 리스크 점수가 낮아집니다.` },
  ];
}

// ---------- 렌더 ----------
function renderAuth() {
  const loggedIn = !!user;
  $("authLoggedIn").classList.toggle("hidden", !loggedIn);
  $("authLoggedOut").classList.toggle("hidden", loggedIn);
  $("authState").textContent = loggedIn
    ? `로그인됨: ${user.email || ""} — 자기 포트폴리오가 저장됩니다.`
    : "로그인하면 자기 포트폴리오가 저장됩니다. 로그인하지 않아도 둘러볼 수 있습니다.";
  if (loggedIn) $("userEmail").textContent = user.email || "";
  $("saveHint").textContent = loggedIn
    ? "로그인됨 — 추가·삭제가 바로 저장됩니다."
    : "로그인하지 않아서 저장되지 않습니다. 추가한 종목은 새로고침하면 사라집니다.";
}

function renderPortfolio() {
  const body = $("holdingsBody");
  body.innerHTML = "";
  let total = 0, cost = 0;
  const rows = holdings.map((h) => {
    const entry = catalogBySymbol(h.symbol) || { symbol: h.symbol, yahoo: h.symbol, name: h.name, market: h.market, currency: h.currency, demoPrice: h.avg_price, per: 0, pbr: 0, roe: 0, growth: 50, value: 50, momentum: 50, quality: 50, div: 0 };
    const q = quotes.get(entry.yahoo);
    const cur = q && q.price != null ? q.price : entry.demoPrice;
    const curKRW = priceKRW(entry, q);
    const valueKRW = curKRW * h.quantity;
    const costKRW = (h.currency === "USD" && fx ? h.avg_price * fx : h.avg_price) * h.quantity;
    // USD 평단은 원으로 환산해 비교합니다. 환율은 기준시각 환율을 씁니다.
    total += valueKRW; cost += costKRW;
    return { h, entry, cur, valueKRW, costKRW };
  });
  rows.forEach(({ h, entry, cur, valueKRW, costKRW }) => {
    const pl = valueKRW - costKRW;
    const pct = costKRW ? (pl / costKRW) * 100 : 0;
    const weight = total ? (valueKRW / total) * 100 : 0;
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><strong>${esc(entry.name || h.symbol)}</strong><br><span class="small">${esc(h.symbol)} · ${esc(h.market)}</span></td>`
      + `<td>${fmtMoney(entry.currency, cur)}<br><span class="small">${priceLive ? "실제 시세" : "데모 시세"}</span></td>`
      + `<td>${h.quantity}주<br><span class="small">평단 ${fmtMoney(h.currency, h.avg_price)}</span></td>`
      + `<td>${fmtKRW(valueKRW)}<br><span class="${pl >= 0 ? "up" : "down"}">${pl >= 0 ? "+" : ""}${fmtKRW(pl)} (${fmtPct(pct)})</span></td>`
      + `<td>${weight.toFixed(1)}%</td>`
      + `<td><button class="btn ghost" data-del="${esc(h.symbol)}" type="button">삭제</button></td>`;
    tr.addEventListener("click", (e) => {
      if (e.target.dataset.del) return;
      selectStock(h.symbol);
    });
    body.appendChild(tr);
  });
  body.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const sym = btn.dataset.del;
      holdings = holdings.filter((x) => x.symbol !== sym);
      await deleteHolding(sym);
      renderAll();
    });
  });
  $("totalValue").textContent = holdings.length ? fmtKRW(total) : "—";
  $("totalCost").textContent = holdings.length ? `매수금액 ${fmtKRW(cost)}` : "보유 종목이 없습니다.";
  const pl = total - cost;
  $("totalPl").textContent = holdings.length ? `${pl >= 0 ? "+" : ""}${fmtKRW(pl)}` : "—";
  $("totalPl").className = "value " + (pl >= 0 ? "up" : "down");
  $("totalPlPct").textContent = holdings.length && cost ? `수익률 ${fmtPct((pl / cost) * 100)}` : "";
  $("emptyMsg").style.display = holdings.length ? "none" : "block";
}

function renderCatalog() {
  const q = ($("searchInput").value || "").trim().toLowerCase();
  const box = $("catalogBox");
  box.innerHTML = "";
  CATALOG.filter((c) => !q || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q) || c.sector.includes(q))
    .forEach((c) => {
      const b = document.createElement("button");
      b.className = "stock-chip";
      b.type = "button";
      b.innerHTML = `<div class="nm">${esc(c.name)}</div><div class="sym">${esc(c.symbol)} · ${esc(c.sector)}</div><div class="pr">${priceDisplay(c)}</div>`;
      b.addEventListener("click", () => selectStock(c.symbol));
      box.appendChild(b);
    });
  const sel = $("stockSelect");
  const cur = sel.value;
  sel.innerHTML = CATALOG.map((c) => `<option value="${esc(c.symbol)}">${esc(c.name)} (${esc(c.symbol)})</option>`).join("");
  if (cur) sel.value = cur;
}

function renderWatchlist() {
  const box = $("watchlistBox");
  box.innerHTML = "";
  watchlist.forEach((w) => {
    const entry = catalogBySymbol(w.symbol);
    const chip = document.createElement("button");
    chip.className = "btn ghost";
    chip.type = "button";
    chip.textContent = `${w.name || w.symbol} ✕`;
    chip.addEventListener("click", async () => {
      watchlist = watchlist.filter((x) => x.symbol !== w.symbol);
      if (supabaseClient && user) await supabaseClient.from("watchlist").delete().eq("user_id", user.id).eq("symbol", w.symbol);
      renderWatchlist();
    });
    box.appendChild(chip);
    if (entry) {
      const view = document.createElement("button");
      view.className = "btn ghost";
      view.type = "button";
      view.textContent = "보기";
      view.addEventListener("click", () => selectStock(w.symbol));
      box.appendChild(view);
    }
  });
  $("watchEmpty").style.display = watchlist.length ? "none" : "block";
}

function renderDetail() {
  const entry = catalogBySymbol(selectedSymbol);
  if (!entry) {
    $("detailTitle").textContent = "종목 상세";
    $("detailMeta").textContent = "종목을 선택하면 60일 차트와 분석이 나옵니다.";
    $("tabBody").innerHTML = "";
    $("fieldBox").innerHTML = "";
    $("expertGrid").innerHTML = "";
    return;
  }
  $("detailTitle").textContent = `${entry.name} (${entry.symbol})`;
  $("detailMeta").textContent = `${entry.sector} · ${entry.market === "KR" ? "한국" : "미국"} · 현재가 ${priceDisplay(entry)} · PER ${entry.per}배 · PBR ${entry.pbr}배 · ROE ${entry.roe}%`;
  $("watchToggleBtn").textContent = watchlist.some((w) => w.symbol === entry.symbol) ? "관심종목에서 빼기" : "관심종목에 추가";
  renderTabs(entry);
  renderFields(entry);
  renderExperts(entry);
}

function renderTabs(entry) {
  const body = $("tabBody");
  if (currentTab === "chart") {
    body.innerHTML = `<p>60일 차트 기준: 최고·최저와 최근 흐름을 위 차트에서 확인하세요. ${historyLive ? "실제 기록입니다." : "데모 차트입니다."}</p><p class="muted">모멘텀 ${entry.momentum}점 · 성장 ${entry.growth}점 · 가치 ${entry.value}점 · 퀄리티 ${entry.quality}점 (카탈로그 기준)</p>`;
  } else if (currentTab === "company") {
    body.innerHTML = `<p><strong>${esc(entry.name)}</strong> · ${esc(entry.sector)} 업종입니다.</p><p class="muted">기업정보는 카탈로그 기준 요약입니다. 실제 공시·사업보고서는 거래소 공시에서 확인하세요.</p>`;
  } else if (currentTab === "finance") {
    body.innerHTML = `<p>PER ${entry.per}배 · PBR ${entry.pbr}배 · ROE ${entry.roe}% · 배당수익률 ${entry.div}%</p><p class="muted">재무 수치는 카탈로그 기준 출발 수치입니다. 실제 재무 연동은 README의 확장 방법을 참고하세요.</p>`;
  } else {
    body.innerHTML = `<p><strong>뉴스 (예시)</strong></p><ul><li>${esc(entry.name)} 관련 시장 소식 — 데모 뉴스입니다. 실제 뉴스가 아닙니다.</li><li>${esc(entry.sector)} 업종 흐름 점검 — 데모 뉴스입니다.</li></ul><p class="muted">실제 뉴스 연동은 뉴스 API 키를 추가하면 됩니다. 지금은 예시 문구만 표시합니다.</p>`;
  }
}

function renderFields(entry) {
  const box = $("fieldBox");
  box.innerHTML = "";
  fieldScores(entry).forEach((f) => {
    const d = document.createElement("div");
    d.innerHTML = `<div class="row" style="justify-content:space-between;"><strong>${esc(f.name)}</strong><span>${f.score}점</span></div><div class="bar"><span style="width:${f.score}%"></span></div><p class="small">${esc(f.text)}</p>`;
    box.appendChild(d);
  });
}

function renderExperts(entry) {
  const filter = $("verdictFilter").value;
  const sort = $("expertSort").value;
  const list = EXPERTS.map((ex) => {
    const score = scoreFor(ex, entry);
    const verdict = verdictFor(score);
    return { ex, score, verdict };
  }).filter((x) => filter === "all" || x.verdict === filter)
    .sort((a, b) => sort === "name" ? a.ex.name.localeCompare(b.ex.name, "ko") : b.score - a.score);

  const counts = { buy: 0, hold: 0, watch: 0, sell: 0 };
  EXPERTS.forEach((ex) => { counts[verdictFor(scoreFor(ex, entry))]++; });
  $("verdictSummary").textContent = `매수 ${counts.buy} · 보유 ${counts.hold} · 관망 ${counts.watch} · 매도 ${counts.sell}`;

  const grid = $("expertGrid");
  grid.innerHTML = "";
  list.forEach(({ ex, score, verdict }) => {
    const d = document.createElement("div");
    d.className = "expert";
    d.innerHTML = `<div class="row" style="justify-content:space-between;"><span class="name">${esc(ex.name)}</span><span class="pill ${verdict}">${VERDICT_LABEL[verdict]} · ${score}점</span></div>`
      + `<div class="quote">“${esc(ex.lines[verdict])}”</div>`
      + `<div class="meta">${esc(ex.style)} · 기간 ${esc(ex.period)} · 위험 ${"●".repeat(ex.risk)}${"○".repeat(5 - ex.risk)}</div>`
      + `<div>${ex.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>`;
    grid.appendChild(d);
  });
  if (!list.length) grid.innerHTML = `<p class="muted">해당 판정의 전문가가 없습니다.</p>`;
}

function renderAll() {
  renderAuth();
  renderPortfolio();
  renderCatalog();
  renderWatchlist();
  renderDetail();
}

async function selectStock(symbol) {
  selectedSymbol = symbol;
  await loadHistory(symbol);
  renderDetail();
  document.querySelector(".card h2#detailTitle")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------- 이벤트 ----------
function bindEvents() {
  $("magicBtn").addEventListener("click", async () => {
    const email = $("emailInput").value.trim();
    if (!email) { $("authMsg").textContent = "이메일을 입력해 주세요."; return; }
    if (!supabaseClient) { $("authMsg").textContent = "Supabase 설정이 안 됐습니다. README 1단계를 먼저 해주세요."; return; }
    const { error } = await supabaseClient.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.href } });
    $("authMsg").textContent = error ? "전송 실패: " + error.message : "로그인 링크를 이메일로 보냈습니다. 메일함을 확인해 주세요.";
  });
  $("googleBtn").addEventListener("click", async () => {
    if (!supabaseClient) { $("authMsg").textContent = "Supabase 설정이 안 됐습니다. Google 로그인은 Supabase에서 Google 제공자를 켠 뒤에 쓸 수 있습니다."; return; }
    const { error } = await supabaseClient.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.href } });
    if (error) $("authMsg").textContent = "구글 로그인 실패: " + error.message + " — Supabase에서 Google 제공자를 켰는지 확인해 주세요.";
  });
  $("logoutBtn").addEventListener("click", async () => {
    if (supabaseClient) await supabaseClient.auth.signOut();
    user = null; holdings = []; watchlist = [];
    renderAll();
  });

  $("addForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const symbol = $("stockSelect").value;
    const entry = catalogBySymbol(symbol);
    if (!entry) return;
    const quantity = parseFloat($("qtyInput").value);
    const avg = parseFloat($("avgInput").value);
    if (!isFinite(quantity) || quantity <= 0 || !isFinite(avg) || avg < 0) {
      alert("수량과 평균 매수가를 확인해 주세요.");
      return;
    }
    const existing = holdings.find((h) => h.symbol === symbol);
    let next;
    if (existing) {
      const totalQty = existing.quantity + quantity;
      const newAvg = (existing.avg_price * existing.quantity + avg * quantity) / totalQty;
      next = { ...existing, quantity: totalQty, avg_price: Math.round(newAvg * 100) / 100 };
      holdings = holdings.map((h) => h.symbol === symbol ? next : h);
    } else {
      next = { symbol: entry.symbol, name: entry.name, market: entry.market, currency: entry.currency, quantity, avg_price: avg };
      holdings = [...holdings, next];
    }
    if (user) {
      const ok = await saveHolding(next);
      if (!ok) { renderAll(); return; }
    } else {
      alert("로그인하지 않아서 저장되지 않습니다. 이 화면에서만 보입니다. 저장하려면 로그인해 주세요.");
    }
    $("qtyInput").value = ""; $("avgInput").value = "";
    await refreshQuotes();
    renderAll();
  });

  $("clearAllBtn").addEventListener("click", async () => {
    if (!holdings.length) return;
    if (!confirm("보유 종목을 전부 지울까요? 빈 상태 그대로 유지됩니다.")) return;
    if (supabaseClient && user) {
      await supabaseClient.from("holdings").delete().eq("user_id", user.id);
    }
    holdings = [];
    renderAll();
  });

  $("sampleBtn").addEventListener("click", async () => {
    // 예시는 화면에서만 봅니다. 로그인 상태면 저장하지 않고, 저장하려면 각 종목을 추가해 주세요.
    // 이미 보유가 있으면 예시를 덮지 않습니다.
    if (holdings.length) { alert("이미 보유 종목이 있습니다. 예시는 빈 상태에서만 불러옵니다."); return; }
    holdings = [
      { symbol: "005930", name: "삼성전자", market: "KR", currency: "KRW", quantity: 10, avg_price: 68000 },
      { symbol: "000660", name: "SK하이닉스", market: "KR", currency: "KRW", quantity: 5, avg_price: 172000 },
      { symbol: "NVDA", name: "엔비디아", market: "US", currency: "USD", quantity: 5, avg_price: 121 },
    ];
    await refreshQuotes();
    renderAll();
    alert("예시 포트폴리오입니다. 저장되지 않았습니다. 저장하려면 로그인하고 종목을 추가해 주세요.");
  });

  $("watchToggleBtn").addEventListener("click", () => toggleWatch(selectedSymbol));

  $("tickerBtn").addEventListener("click", async () => {
    const raw = $("tickerInput").value.trim().toUpperCase();
    if (!raw) return;
    $("tickerMsg").textContent = "조회 중…";
    // 카탈로그에 있으면 바로 선택, 없으면 API로 확인
    const found = CATALOG.find((c) => c.symbol === raw || c.yahoo === raw || c.yahoo === raw + ".KS" || c.yahoo === raw + ".KQ");
    if (found) {
      $("tickerMsg").textContent = `${found.name}을(를) 찾았습니다. 위에서 수량·평단을 입력해 추가하세요.`;
      $("stockSelect").value = found.symbol;
      selectStock(found.symbol);
      return;
    }
    try {
      const yahoo = /^[0-9]{6}$/.test(raw) ? raw + ".KS" : raw;
      const r = await fetch("/api/quote?symbols=" + encodeURIComponent(yahoo));
      const j = await r.json();
      const q = j.quotes && j.quotes[0];
      if (q && q.ok && q.price != null) {
        // 카탈로그에 동적 추가: 직접 조회한 종목도 등록할 수 있게 합니다.
        const isKR = /\.KS$|\.KQ$/.test(yahoo);
        const entry = { symbol: raw, yahoo, name: raw, market: isKR ? "KR" : "US", currency: isKR ? "KRW" : "USD", sector: "직접 조회", demoPrice: q.price, per: 20, pbr: 2, roe: 10, div: 0, growth: 55, value: 55, momentum: 55, quality: 60 };
        CATALOG.push(entry);
        renderCatalog();
        $("stockSelect").value = raw;
        $("tickerMsg").textContent = `${raw} 현재가 ${q.price} (${q.source || "api"}) — 목록에 추가했습니다. 위에서 수량·평단을 입력해 추가하세요.`;
        selectStock(raw);
      } else {
        $("tickerMsg").textContent = "티커를 찾지 못했습니다. 티커를 확인해 주세요. 예: NVDA, 005930";
      }
    } catch (e) {
      $("tickerMsg").textContent = "조회에 실패했습니다. 네트워크와 배포 상태를 확인해 주세요.";
    }
  });

  $("searchInput").addEventListener("input", renderCatalog);
  $("verdictFilter").addEventListener("change", () => renderDetail());
  $("expertSort").addEventListener("change", () => renderDetail());
  $("detailTabs").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tab]");
    if (!btn) return;
    currentTab = btn.dataset.tab;
    document.querySelectorAll("#detailTabs button").forEach((b) => b.classList.toggle("active", b === btn));
    const entry = catalogBySymbol(selectedSymbol);
    if (entry) renderTabs(entry);
  });

  // 관심종목: 카탈로그에서 별표로 추가하려면 상세에서 처리합니다.
  // 여기서는 선택한 종목을 관심종목에 넣는 단축키를 제공합니다.
  document.addEventListener("keydown", (e) => {
    if (e.key === "w" && e.target.tagName !== "INPUT" && e.target.tagName !== "SELECT") {
      toggleWatch(selectedSymbol);
    }
  });
}

async function toggleWatch(symbol) {
  const entry = catalogBySymbol(symbol);
  if (!entry) return;
  const exists = watchlist.find((w) => w.symbol === symbol);
  if (exists) {
    watchlist = watchlist.filter((w) => w.symbol !== symbol);
    if (supabaseClient && user) await supabaseClient.from("watchlist").delete().eq("user_id", user.id).eq("symbol", symbol);
  } else {
    const item = { symbol: entry.symbol, name: entry.name, market: entry.market };
    watchlist = [...watchlist, item];
    if (supabaseClient && user) {
      const { error } = await supabaseClient.from("watchlist").insert({ user_id: user.id, ...item });
      if (error) alert("관심종목 저장 실패: " + error.message);
    } else {
      alert("로그인하지 않아서 관심종목이 저장되지 않습니다.");
    }
  }
  renderWatchlist();
  const btn = $("watchToggleBtn");
  if (btn) btn.textContent = watchlist.some((w) => w.symbol === symbol) ? "관심종목에서 빼기" : "관심종목에 추가";
}

// ---------- 시작 ----------
async function init() {
  initSupabase();
  bindEvents();
  renderAll();
  await refreshQuotes();
  await loadHistory(selectedSymbol);
  renderAll();
  if (supabaseClient) {
    await loadSession();
    renderAll();
    supabaseClient.auth.onAuthStateChange(async (_event, session) => {
      user = session?.user || null;
      if (user) { await loadHoldings(); await loadWatchlist(); }
      else { holdings = []; watchlist = []; }
      renderAll();
    });
  }
  // 60초마다 시세 새로고침 (무료 시세, 지연될 수 있음)
  setInterval(async () => { await refreshQuotes(); renderPortfolio(); renderCatalog(); renderDetail(); }, 60000);
}

document.addEventListener("DOMContentLoaded", init);
