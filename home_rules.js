// 흥부야 부자되자 — 흥부네 집 살림 규칙 (집 · 담장 · 땅 · 텃밭 · 가축). 그리기 없이 node에서도 돈다.
// 숫자는 모두 numbers.json의 econ에서 읽는다 (제작지침 22-9). 하루는 아침 9시에 바뀐다.
import { NUM } from './numbers.js';
import * as MT from './meta.js';
import { EPISODES } from './episodes/index.js';
const E = NUM.econ;

export const HOUSE_N = ['', '움막', '한 칸 초가', '고급 초가 한 채', '고급 초가 두 채', '기와집 한 채', '기와집 다섯 채'];
export const FENCE_N = ['', '싸리 담장', '흙담', '돌담', '기와 돌담'];
export const LAND = { garden: '텃밭', coop: '닭장', pen: '염소·돼지 우리', barn: '외양간' };
export const AN = {   // 가축: 사는 이름(숫자표의 이름), 사는 곳, 먹이, 거두는 것
  chick: { n: '닭', at: 'coop', feed: '모이', ic: 'grain', out: '달걀', oic: 'egg', act: '달걀 줍기' },
  goat: { n: '염소', at: 'pen', feed: '풀', ic: 'grass', out: '염소젖', oic: 'milk', act: '젖 짜기' },
  pig: { n: '돼지', at: 'pen', feed: '먹이', ic: 'grain', out: '새끼 돼지', oic: 'piglet', act: '새끼 팔기' },
  cow: { n: '소', at: 'barn', feed: '여물', ic: 'grass', out: '송아지', oic: 'calf', act: '송아지 팔기' },
};
export const CROP_IDS = Object.keys(E.crops);
export const crop = id => { const c = E.crops[id]; return { id, name: c[0], seed: c[1], days: c[2], sell: c[3], need: c[4] }; };
const stock = k => { const s = E.stock[AN[k].n]; return { price: s[0], day: s[1], baby: s[2], max: s[3], house: s[4] }; };
export const stockOf = stock;

// ---- 저장 ----
const dayOf = now => Math.floor((now - NUM.jipsin.giftHour * 3600000 - new Date(now).getTimezoneOffset() * 60000) / 86400000);
export function home(M, now = Date.now()) {
  if (!M.house) M.house = 1;
  const h = M.home || (M.home = {});
  const d = { fence: 1, yard: 1, land: {}, beds: Array(E.beds).fill(null), cut: {}, an: {}, fed: {}, fedN: {}, ready: {}, dog: 0, dogFed: -9, cowT: [], off: 0, seen: {} };
  for (const k in d) if (h[k] == null) h[k] = d[k];
  if (h.day == null) h.day = today(h, now);
  tick(M, now); return h;
}
export const today = (h, now = Date.now()) => dayOf(now) + (h.off || 0);   // off: 시험판 「하루 넘기기」
// 날이 바뀌면 자란다: 어제 물을 준 이랑은 하루치 자라고, 이틀 내리 물을 거르면 말라 죽는다. 다 자란 채소는 기다려 준다
function tick(M, now) {
  const h = M.home, t = today(h, now); if (t <= h.day) return;
  for (let d = h.day; d < t; d++) {
    h.beds.forEach((b, i) => { if (!b || b.dead) return; const c = crop(b.c); if (b.g >= c.days) return;
      if (b.w === d) { b.g++; b.dry = 0; } else if (++b.dry >= E.cropDry) b.dead = 1; });
    if (d - h.day > 40) break;
  }
  h.day = t; h.cowT = []; MT.save(M);
}
export function skipDay(M) { const h = home(M); h.off++; tick(M, Date.now()); }   // 개발 기간 시험용

// ---- 집 · 담장 · 땅 ----
export const deedOf = lv => { const x = E.house.find(r => r[0] === lv); return x && { lv, price: x[1], metal: lv >= E.metalHouse, eps: x[2], stamps: x[3], terms: E.termDeed[lv] || 0, life: E.lifeDeed[lv] || 0 }; };
export const epsDone = M => MT.META.episodes.filter(e => MT.epCleared(M, e.id)).length;
export function deedCheck(M, lv) {   // 집문서 조건: 마친 편 · 절기날 도장 · 살림 도장
  const d = deedOf(lv); if (!d) return null; const L = [];
  L.push({ t: `${d.eps}편 마치기`, have: epsDone(M), n: d.eps });
  if (d.stamps) L.push({ t: `이웃 도장 ${d.stamps}개`, have: M.neighbor || 0, n: d.stamps });
  if (d.terms) L.push({ t: `절기날 도장 ${d.terms}개`, have: MT.termStamps(M), n: d.terms });
  if (d.life) L.push({ t: `살림 도장 ${d.life}개`, have: lifeStamps(M), n: d.life });
  return { ...d, list: L, ok: L.every(x => x.have >= x.n) };
}
// 큰 기와집은 입동(겨울 첫 절기)이 열리는 날 활성화된다. 보이는 것만이고, 사는 것은 집문서 조건을 갖춰야 한다 (제작지침 10-4)
export const houseOpen = (M, lv) => { const ep = (E.houseOpen || {})[lv]; return !ep || MT.DEV || !!(M.ep && M.ep[ep] && M.ep[ep].unlocked); };
export const houseOpenName = lv => (EPISODES.find(e => e.id === (E.houseOpen || {})[lv]) || {}).name || '';
const DEV_COINS = 100000000;   // 개발 기간(numbers.js dev): 흥부 돈은 모자라지 않게 — 집·가축·땅·담장을 마음껏 사 보기
export const swap = (M, kind, n) => { devTopUp(M); const k = MT.swapMetal(M, kind, n); devTopUp(M); return k; };   // 객주: 엽전 ↔ 은화 · 금화
export const devTopUp = M => { if (MT.DEV && M.coins < DEV_COINS) M.coins = DEV_COINS; };
const pay = (M, n) => { devTopUp(M); if (M.coins < n) return false; MT.spend(M, n); devTopUp(M); return true; };
// 돌려주는 값: 'ok' | 'poor'(돈) | 'metal'(은화 · 금화가 모자람) | 'deed'(집문서) | 'max' | 'land' | 'house' | 'barn'(우리를 더 지어야) | 'yard'(집터를 넓혀야)
export function buyHouse(M) { const d = deedCheck(M, (M.house || 1) + 1); if (!d) return 'max'; if ((!d.ok || !houseOpen(M, d.lv)) && !MT.DEV) return 'deed'; if (d.metal ? !MT.spendMetal(M, d.price) : !pay(M, d.price)) return d.metal ? 'metal' : 'poor'; M.house = d.lv; MT.save(M); return 'ok'; }
export const fencePrice = lv => (E.fence[lv - 1] || [])[1];
export const fenceRisk = lv => Math.round(E.fence[lv - 1][0] * 100);
export function buyFence(M) { const h = home(M), p = fencePrice(h.fence + 1); if (p == null) return 'max'; if (!pay(M, p)) return 'poor'; h.fence++; MT.save(M); return 'ok'; }
export function buyLand(M, k) { const h = home(M); if (h.land[k]) return 'max'; if (!pay(M, E.land[k])) return 'poor'; h.land[k] = 1; MT.save(M); return 'ok'; }
// ---- 집터 넓히기 · 우리 더 짓기 (지침 22-11) ----
// 마당에는 가축마다 3마리가 놀고, 나머지는 우리 안에 든다. 우리 한 채에 닭 30 · 염소 10 · 돼지 20 · 소 10.
// 집터를 넓히면(기와집 한 채 · 큰 기와집부터) 뒷마당에 우리를 더 지을 수 있다. 우리 안 가축도 마당 가축과 같이 번다(insideYield)
export const YARD_N = ['', '마당', '뒷마당', '넓은 뒷마당'];
export const yardNext = M => { const h = home(M), x = E.yard[h.yard]; return x && { lv: h.yard + 1, house: x[0], price: x[1] }; };
export function buyYard(M) { const n = yardNext(M); if (!n) return 'max'; if ((M.house || 1) < n.house && !MT.DEV) return 'house'; if (!pay(M, n.price)) return 'poor'; home(M).yard = n.lv; MT.save(M); return 'ok'; }
export const barns = (M, at) => home(M).land[at] || 0;                               // 지은 채 수
export const barnsMax = (M, at) => E.barns[at][home(M).yard - 1];                  // 지금 집터에서 지을 수 있는 채 수
export const morePrice = at => E.moreLand[at];
export function buyMore(M, at) { const h = home(M), n = barns(M, at); if (!n) return 'land'; if (n >= barnsMax(M, at)) return yardNext(M) ? 'yard' : 'max'; if (!pay(M, E.moreLand[at])) return 'poor'; h.land[at] = n + 1; MT.save(M); return 'ok'; }
export const capOf = (M, k) => stock(k).max + (E.inside[AN[k].n] || 0) * barns(M, AN[k].at);   // 마당 + 우리 안
export const outside = (M, k) => Math.min(count(M, k), stock(k).max);                          // 마당에서 노는 수
export const inside = (M, k) => Math.max(0, count(M, k) - stock(k).max);
export const insideCap = (M, k) => (E.inside[AN[k].n] || 0) * barns(M, AN[k].at);
export const worth = (M, k) => outside(M, k) + inside(M, k) * E.insideYield;                  // 버는 몫: 마당 + 우리 안 × insideYield
export const fill = (M, at) => {   // 우리 한 채가 얼마나 찼나(0 빔 · 1 반 · 2 가득) — 앞 채부터 채운다
  const ks = Object.keys(AN).filter(k => AN[k].at === at), cap = ks.reduce((s, k) => s + (E.inside[AN[k].n] || 0), 0), n = ks.reduce((s, k) => s + inside(M, k), 0);
  return Array.from({ length: barns(M, at) }, (_, i) => { const f = Math.max(0, Math.min(1, n / cap - i)); return f <= 0 ? 0 : f < 0.6 ? 1 : 2; });
};
export const dogPrice = E.dog;
export function buyDog(M) { const h = home(M); if (h.dog) return 'max'; if (!pay(M, E.dog)) return 'poor'; h.dog = 1; MT.save(M); return 'ok'; }

// ---- 텃밭 ----
export function cropOpen(M, id) { const i = CROP_IDS.indexOf(id); return i === 0 || (home(M).cut[CROP_IDS[i - 1]] || 0) >= crop(id).need; }
export function bedState(M, i) {   // 'empty' | 'dead' | 'ripe' | 'dry'(물 줘야 함) | 'wet'
  const h = home(M), b = h.beds[i]; if (!b) return 'empty'; if (b.dead) return 'dead';
  if (b.g >= crop(b.c).days) return 'ripe'; return b.w === today(h) ? 'wet' : 'dry';
}
export const bedStage = b => { const n = crop(b.c).days; return b.g >= n ? 3 : Math.min(2, Math.floor(b.g / n * 3)); };
export function plant(M, i, id) { const h = home(M); if (h.beds[i]) return 'max'; if (!cropOpen(M, id)) return 'lock'; if (!pay(M, crop(id).seed)) return 'poor'; h.beds[i] = { c: id, g: 0, w: -1, dry: 0 }; MT.save(M); return 'ok'; }
export function water(M, i) { const h = home(M), b = h.beds[i]; if (bedState(M, i) !== 'dry') return false; b.w = today(h); lifeMark(M); MT.save(M); return true; }
export function clearBed(M, i) { home(M).beds[i] = null; MT.save(M); }
export function harvest(M, i) {   // 거두어 바로 장에 판다. 흥부 주머니로
  const h = home(M), b = h.beds[i]; if (bedState(M, i) !== 'ripe') return null; const c = crop(b.c), before = CROP_IDS.filter(x => cropOpen(M, x));
  h.beds[i] = null; h.cut[c.id] = (h.cut[c.id] || 0) + 1; const got = MT.earn(M, c.sell); lifeMark(M); MT.save(M);
  return { c, got, opened: CROP_IDS.find(x => cropOpen(M, x) && !before.includes(x)) };
}

// ---- 가축 ----
export const count = (M, k) => home(M).an[k] || 0;
export function buyAnimal(M, k) {
  const h = home(M), s = stock(k); if (!h.land[AN[k].at]) return 'land';
  if ((h.an[k] || 0) >= capOf(M, k)) return barns(M, AN[k].at) < barnsMax(M, AN[k].at) ? 'barn' : yardNext(M) ? 'yard' : 'max';
  if ((M.house || 1) < s.house && !MT.DEV) return 'house'; if (!pay(M, s.price)) return 'poor'; h.an[k] = (h.an[k] || 0) + 1; MT.save(M); return 'ok';
}
export const sellBack = k => Math.round(stock(k).price * E.sellBack / 10) * 10;
export function sellAnimal(M, k) { const h = home(M); if (!h.an[k]) return 0; h.an[k]--; if (!h.an[k]) { h.ready[k] = 0; h.fedN[k] = 0; } const n = sellBack(k); M.coins += n; MT.save(M); return n; }
export const needFeed = (M, k) => count(M, k) > 0 && home(M).fed[k] !== today(home(M));
export function feed(M, k) {   // 먹이를 준 날만 자란다. 닭 · 염소는 그날 거두고, 돼지 7일 · 소 14일째 먹인 날 새끼가 나온다
  const h = home(M), s = stock(k); if (!needFeed(M, k)) return false; h.fed[k] = today(h); h.fedN[k] = (h.fedN[k] || 0) + 1; lifeMark(M); let baby = false;
  if (k === 'chick' || k === 'goat') h.ready[k] = Math.round(s.day * worth(M, k));
  else if (h.fedN[k] % s.baby[0] === 0) { h.ready[k] = (h.ready[k] || 0) + Math.round(s.baby[1] * worth(M, k)); baby = true; }
  MT.save(M); return { baby };
}
export const babyLeft = (M, k) => { const s = stock(k), n = home(M).fedN[k] || 0; return s.baby[0] - n % s.baby[0]; };
export const ready = (M, k) => count(M, k) ? home(M).ready[k] || 0 : 0;
export function collect(M, k) { const h = home(M), n = ready(M, k); if (!n) return 0; h.ready[k] = 0; const got = MT.earn(M, n); lifeMark(M); MT.save(M); return got; }
// 소 일 시키기: 먹이를 준 날 4시간마다 눌러 한 마리에 cowTap[0]냥, 하루 5번
export function cowWork(M, now = Date.now()) { const h = home(M), [amt, max, hrs] = E.cowTap; if (!count(M, 'cow') || needFeed(M, 'cow')) return { ok: false, why: 'feed' };
  if (h.cowT.length >= max) return { ok: false, why: 'day' }; const last = h.cowT[h.cowT.length - 1], wait = last ? last + hrs * 3600000 - now : 0; return wait > 0 ? { ok: false, why: 'wait', wait } : { ok: true, amt: Math.round(amt * worth(M, 'cow')), left: max - h.cowT.length }; }
export function cowTap(M, now = Date.now()) { const c = cowWork(M, now); if (!c.ok) return 0; home(M).cowT.push(now); const got = MT.earn(M, c.amt); lifeMark(M); MT.save(M); return got; }
export const needDog = M => { const h = home(M); return !!h.dog && h.dogFed !== today(h); };
export function feedDog(M) { const h = home(M); if (!needDog(M)) return false; h.dogFed = today(h); MT.save(M); return true; }

// ---- 살림 도장 (12-25 아강님, 지침 9-4): 한 주(월요일부터)에 사흘 살림하면 하나. 살림 = 텃밭 · 가축 · 장날 · 가게 ----
export function lifeMark(M) {
  const h = home(M), t = today(h), w = Math.floor((t + 3) / 7), l = h.life && h.life.w === w ? h.life : (h.life = { w, d: [], ok: 0 });
  if (!l.d.includes(t)) l.d.push(t); if (!l.ok && l.d.length >= E.lifeDays) { l.ok = 1; h.lifeN = (h.lifeN || 0) + 1; }
}
export const lifeStamps = M => home(M).lifeN || 0;
export const lifeWeek = M => { const h = home(M), l = h.life; return { have: l && l.w === Math.floor((today(h) + 3) / 7) ? Math.min(l.d.length, E.lifeDays) : 0, n: E.lifeDays }; };

// ---- 장날 (12-25 아강님, 지침 9-7): 닷새마다 서는 장. 시세가 밑값의 100 ± swing%로 오르내려, 쌀 때 사 두었다가 비쌀 때 판다 ----
const K = E.market;
export const GOODS = { grain: { n: '쌀', u: '가마', ic: 'grain' }, chicks: { n: '병아리', u: '마리', ic: 'chicks' }, piglet: { n: '새끼 돼지', u: '마리', ic: 'piglet' }, calf: { n: '송아지', u: '마리', ic: 'calf' } };
const rnd = (a, b) => { let x = (a * 374761393 + b * 668265263) >>> 0; x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0; x = Math.imul(x ^ (x >>> 16), 2246822519) >>> 0; return ((x ^ (x >>> 13)) >>> 0) / 4294967296; };
export const marketNo = M => Math.floor(today(home(M)) / K.every);
export const marketDay = M => today(home(M)) % K.every === 0;
export const marketLeft = M => (K.every - today(home(M)) % K.every) % K.every;                 // 다음 장날까지 며칠
export const rateAt = (no, k) => Math.round(100 - K.swing + 2 * K.swing * rnd(no, Object.keys(GOODS).indexOf(k) + 1));   // 시세(%): 모두에게 같다
export const goodPrice = (no, k) => Math.round(K.goods[GOODS[k].n] * rateAt(no, k) / 100);
export const rumor = M => { const no = marketNo(M), ks = Object.keys(GOODS), up = ks.reduce((a, b) => rateAt(no + 1, b) > rateAt(no + 1, a) ? b : a); return rnd(no, 77) < K.rumor ? up : ks[Math.floor(rnd(no, 78) * ks.length)]; };   // 다음 장에 오른다는 소문(맞을 확률 rumor)
const goods = M => { const h = home(M); return h.goods || (h.goods = {}); };
export const held = (M, k) => goods(M)[k] || { n: 0, cost: 0 };
export const marketLimit = M => K.limit * MT.gameMul(M);
export const marketRoom = M => Math.max(0, marketLimit(M) - Object.keys(GOODS).reduce((s, k) => s + held(M, k).cost, 0));   // 사 둘 수 있는 돈
export const canBuyN = (M, k) => Math.floor(Math.min(marketRoom(M), M.coins) / goodPrice(marketNo(M), k));
export function buyGood(M, k, n) { devTopUp(M); n = Math.min(n, canBuyN(M, k)); if (!marketDay(M) || n < 1) return 0; const c = n * goodPrice(marketNo(M), k); if (!pay(M, c)) return 0; const g = held(M, k); goods(M)[k] = { n: g.n + n, cost: g.cost + c }; lifeMark(M); MT.save(M); return n; }
export function sellGood(M, k) {   // 모두 판다. 본전은 그대로 돌아오고, 남긴 돈은 벌이(집 덤 · 정식판 2배)로 센다
  const g = held(M, k); if (!marketDay(M) || !g.n) return null; const val = g.n * goodPrice(marketNo(M), k), win = val - g.cost; M.coins += Math.min(val, g.cost); const got = win > 0 ? MT.earn(M, win) : win; delete goods(M)[k]; lifeMark(M); MT.save(M); return { n: g.n, got };
}
// ---- 방앗간 · 옷가게 (지침 9-7): 주문 하나를 지어 준다. 모아 둔 재료를 내면 남는 돈이 온전하고, 재료를 사서 지으면 noMat 만큼만 남는다 ----
export const SHOP = { mill: { n: '방앗간' }, tailor: { n: '옷가게' } };
export function order(M, s) { const h = home(M), x = E[s], no = Math.floor(today(h) / x.every), [n, mat, need] = x.items[no % x.items.length], have = M.mat[mat] || 0, full = x.gain * MT.gameMul(M);
  return { no, n, mat, need, have, own: have >= need, full, pay: have >= need ? full : full * E.noMat, open: (h.ord || {})[s] !== no, next: x.every - today(h) % x.every }; }
export function makeOrder(M, s) { const o = order(M, s), h = home(M); if (!o.open) return 0; if (o.own) M.mat[o.mat] -= o.need; (h.ord || (h.ord = {}))[s] = o.no; const got = MT.earn(M, o.pay); lifeMark(M); MT.save(M); return got; }

// ---- 오늘 할 일 (큰 단추 하나와 마을 지도의 붉은 점) ----
export function todo(M) {
  const h = home(M), L = [];
  for (const k of Object.keys(AN)) if (ready(M, k)) L.push({ k: 'collect', a: k, t: AN[k].act });
  if (h.land.garden) { const st = h.beds.map((b, i) => bedState(M, i));
    if (st.includes('ripe')) L.push({ k: 'garden', t: '채소 거두기' });
    if (st.includes('dry')) L.push({ k: 'garden', t: '밭에 물 주기' });
    if (st.includes('dead') || (st.includes('empty') && M.coins >= crop(CROP_IDS[0]).seed)) L.push({ k: 'garden', t: '씨앗 심기', soft: 1 }); }
  for (const k of Object.keys(AN)) if (needFeed(M, k)) L.push({ k: 'feed', a: k, t: `${AN[k].n}에게 ${AN[k].feed} 주기` });
  if (needDog(M)) L.push({ k: 'dog', t: '개 밥 주기' });
  if (cowWork(M).ok) L.push({ k: 'cow', t: '소 일 시키기' });
  if (marketDay(M) && h.mkSeen !== today(h)) L.push({ k: 'market', t: '오늘은 장날!' });
  for (const s of Object.keys(SHOP)) if (order(M, s).open) L.push({ k: 'shop', t: `${SHOP[s].n} 주문` });
  return L.sort((a, b) => (a.soft || 0) - (b.soft || 0));
}
