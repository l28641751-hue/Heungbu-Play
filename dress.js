// 캐릭터 꾸미기 — 놀부·놀부 부인·흥부·흥부 부인·흥부네 아이 넷의 옷·얼굴(화장)·장신구 (제작지침 19-14)
// 화면은 main.js의 'dress' 장면, 저장은 M.look[인물] = { body, face, head, neck, hand, feet }.
// 옷을 얻는 길 세 가지: 짓기(make: 재료 + 돈) · 사기(buy: 돈) · 해낸 일(event: 조건을 채우면 선물).
// 돈 주머니: 놀부네(놀부·놀부 부인)는 놀부 주머니(M.nolbu), 흥부네는 흥부 주머니(M.coins). 값은 모두 냥(놀부네 옷은 한 판 놀부 몫 4냥 안팎에 맞춰 6~36냥, 제작지침 19-34). 출시 때 다시 정하는 초안이다(19-10).
// 놀부의 옷·장신구 id는 예전 옷장(META.outfits·M.wear)과 같다 — 게임 속 효과(반짝이·발자국)가 M.wear를 보기 때문에 놀부는 M.wear와 맞춰 둔다.
import { NUM } from './numbers.js';

export const DEV = !!NUM.dev;

export const PEOPLE = [
  { id: 'nolbu', name: '놀부', home: 'nolbu', sex: 'm', age: 'adult' },
  { id: 'nwife', name: '놀부 부인', home: 'nolbu', sex: 'f', age: 'adult' },
  { id: 'heungbu', name: '흥부', home: 'heungbu', sex: 'm', age: 'adult' },
  { id: 'hwife', name: '흥부 부인', home: 'heungbu', sex: 'f', age: 'adult' },
  { id: 'kid1', name: '첫째 아들', home: 'heungbu', sex: 'm', age: 'kid' },
  { id: 'kid2', name: '둘째 딸', home: 'heungbu', sex: 'f', age: 'kid' },
  { id: 'kid3', name: '셋째 딸', home: 'heungbu', sex: 'f', age: 'kid' },
  { id: 'kid4', name: '막내 아들', home: 'heungbu', sex: 'm', age: 'kid' },
];
export const PERSON = id => PEOPLE.find(p => p.id === id);

// 옷 — img는 assets/img/dress/<img>.webp (같은 자세의 전신 그림)
// get: { k:'base' } | { k:'make', cost:{재료..., coins} } | { k:'buy', coins } | { k:'event', u:{k, n, text} }
export const CLOTHES = [
  { id: 'base', who: 'nolbu', name: '초록 비단옷', img: 'd_nolbu_base', get: { k: 'base' }, desc: '놀부의 기본 옷' },
  { id: 'seolbim', who: 'nolbu', name: '설빔 색동 두루마기', img: 'd_nolbu_seolbim', get: { k: 'event', u: { k: 'miniStars', n: 3, text: '입춘 · 붓글씨 별 3개' } }, desc: '입춘 한정 · 걸을 때 색동 반짝' },
  { id: 'vest', who: 'nolbu', name: '장사꾼 조끼', img: 'd_nolbu_vest', get: { k: 'make', cost: { silk: 1, jip: 4, coins: 6 } }, desc: '엽전 주울 때 주판 소리' },
  { id: 'dopo', who: 'nolbu', name: '양반 도포', img: 'd_nolbu_dopo', get: { k: 'make', cost: { silk: 2, bead: 1, coins: 12 } }, desc: '팔자걸음, 덮치기 전 헛기침' },
  { id: 'magoja', who: 'nolbu', name: '부자 영감 마고자', img: 'd_nolbu_magoja', get: { k: 'buy', coins: 36 }, desc: '챙길 때 "내 것이다!"' },
  { id: 'dorongi', who: 'nolbu', name: '도롱이와 삿갓', img: 'd_nolbu_dorongi', get: { k: 'event', u: { k: 'fixed', n: 30, text: '우수 · 터진 곳 30곳 막기' } }, desc: '우수 한정 · 봄비에도 젖지 않는 옷' },

  { id: 'nw_base', who: 'nwife', name: '노랑 저고리 남색 치마', img: 'd_nwife_base', get: { k: 'base' }, desc: '놀부 부인의 기본 옷' },
  { id: 'nw_flower', who: 'nwife', name: '꽃분홍 나들이옷', img: 'd_nwife_flower', get: { k: 'make', cost: { silk: 2, dallae: 1, coins: 8 } }, desc: '봄나들이 꽃수 치마' },
  { id: 'nw_seolbim', who: 'nwife', name: '색동 설빔', img: 'd_nwife_seolbim', get: { k: 'event', u: { k: 'miniStars', n: 2, text: '입춘 · 붓글씨 별 2개' } }, desc: '입춘 한정 설빔' },
  { id: 'nw_dangui', who: 'nwife', name: '자주 비단 당의', img: 'd_nwife_dangui', get: { k: 'buy', coins: 32 }, desc: '잔칫날 입는 금박 당의' },

  { id: 'hb_base', who: 'heungbu', name: '기운 삼베옷', img: 'd_heungbu_base', get: { k: 'base' }, desc: '흥부의 기본 옷 · 기운 자리가 많다' },
  { id: 'hb_white', who: 'heungbu', name: '흰 무명옷', img: 'd_heungbu_white', get: { k: 'make', cost: { jip: 6, memil: 2, coins: 60 } }, desc: '깨끗이 지은 새 무명옷' },
  { id: 'hb_dopo', who: 'heungbu', name: '옥색 도포', img: 'd_heungbu_dopo', get: { k: 'buy', coins: 600 }, desc: '서당 갈 때 입는 도포' },
  { id: 'hb_gwan', who: 'heungbu', name: '남색 관복', img: 'd_heungbu_gwan', get: { k: 'event', u: { k: 'plays', n: 40, text: '본게임 40판' } }, desc: '부지런함의 상 · 언젠가 벼슬길' },

  { id: 'hw_base', who: 'hwife', name: '기운 치마저고리', img: 'd_hwife_base', get: { k: 'base' }, desc: '흥부 부인의 기본 옷' },
  { id: 'hw_apron', who: 'hwife', name: '앞치마 무명옷', img: 'd_hwife_apron', get: { k: 'make', cost: { jip: 4, memil: 3, coins: 50 } }, desc: '살림 잘하는 앞치마' },
  { id: 'hw_silk', who: 'hwife', name: '연두 비단옷', img: 'd_hwife_silk', get: { k: 'buy', coins: 700 }, desc: '분홍 저고리에 연두 비단 치마' },
  { id: 'hw_feast', who: 'hwife', name: '잔치 비단옷', img: 'd_hwife_feast', get: { k: 'event', u: { k: 'attend', n: 14, text: '출석 14일' } }, desc: '금박 수놓은 잔치옷' },

  { id: 'k1_base', who: 'kid1', name: '기운 삼베옷', img: 'd_kid1_base', get: { k: 'base' }, desc: '첫째의 기본 옷' },
  { id: 'k1_saek', who: 'kid1', name: '색동 설빔', img: 'd_kid1_saek', get: { k: 'make', cost: { silk: 1, feather: 1, coins: 40 } }, desc: '색동저고리' },
  { id: 'k1_silk', who: 'kid1', name: '쾌자 나들이옷', img: 'd_kid1_silk', get: { k: 'event', u: { k: 'dex', n: 10, text: '변명 도감 10개' } }, desc: '수놓은 쾌자에 복건' },
  { id: 'k2_base', who: 'kid2', name: '기운 치마저고리', img: 'd_kid2_base', get: { k: 'base' }, desc: '둘째의 기본 옷' },
  { id: 'k2_saek', who: 'kid2', name: '색동 설빔', img: 'd_kid2_saek', get: { k: 'make', cost: { silk: 1, feather: 1, coins: 40 } }, desc: '색동저고리 다홍치마' },
  { id: 'k2_silk', who: 'kid2', name: '꽃수 비단옷', img: 'd_kid2_silk', get: { k: 'buy', coins: 400 }, desc: '금꽃 수놓은 비단 치마' },
  { id: 'k3_base', who: 'kid3', name: '노랑 저고리', img: 'd_kid3_base', get: { k: 'base' }, desc: '셋째의 기본 옷' },
  { id: 'k3_saek', who: 'kid3', name: '색동 설빔', img: 'd_kid3_saek', get: { k: 'make', cost: { silk: 1, feather: 1, coins: 40 } }, desc: '색동저고리 빨강 치마' },
  { id: 'k3_silk', who: 'kid3', name: '조바위 잔치옷', img: 'd_kid3_silk', get: { k: 'event', u: { k: 'miniStars', n: 3, text: '입춘 · 붓글씨 별 3개' } }, desc: '조바위 쓰고 잔치 나들이' },
  { id: 'k4_base', who: 'kid4', name: '기운 삼베옷', img: 'd_kid4_base', get: { k: 'base' }, desc: '막내의 기본 옷' },
  { id: 'k4_saek', who: 'kid4', name: '색동 설빔', img: 'd_kid4_saek', get: { k: 'make', cost: { silk: 1, feather: 1, coins: 40 } }, desc: '색동저고리' },
  { id: 'k4_silk', who: 'kid4', name: '돌잔치 금박옷', img: 'd_kid4_silk', get: { k: 'buy', coins: 300 }, desc: '금박 쾌자와 호건' },
];
export const CLOTH = id => CLOTHES.find(c => c.id === id);

// 장신구 — slot: head(머리) · neck(목·허리) · hand(손) · feet(발). who: 입을 수 있는 사람
const WOMEN = ['nwife', 'hwife', 'kid2', 'kid3'], KIDS = ['kid1', 'kid2', 'kid3', 'kid4'], ALL = PEOPLE.map(p => p.id);
export const ACCS = [
  { id: 'gat', name: '비단 갓', icon: 'ic_gat', slot: 'head', who: ['nolbu'], get: { k: 'event', u: { k: 'miniStars', n: 1, text: '붓글씨 별 1개' } }, desc: '달릴 때 금빛 발자국' },
  { id: 'gatkkeun', name: '갓끈 구슬줄', icon: 'a_gatkkeun', slot: 'head', who: ['nolbu'], get: { k: 'event', u: { k: 'dex', n: 8, text: '변명 도감 8개' } }, desc: '고개 돌릴 때 구슬 반짝' },
  { id: 'fan', name: '합죽선', icon: 'a_fan', slot: 'hand', who: ['nolbu', 'heungbu'], get: { k: 'event', u: { k: 'plays', n: 3, text: '본게임 3판' } }, desc: '멈춰 있으면 부채질' },
  { id: 'coinneck', name: '엽전 꾸러미', icon: 'a_coins', slot: 'neck', who: ['nolbu'], get: { k: 'event', u: { k: 'best', n: 7000, text: '한 판에 70냥 벌기' } }, desc: '걸을 때 짤랑' },
  { id: 'amber', name: '호박 단추', icon: 'a_amber', slot: 'neck', who: ['nolbu', 'nwife'], get: { k: 'event', u: { k: 'attend', n: 7, text: '출석 7일' } }, desc: '햇빛에 노랗게 반짝' },
  { id: 'norigae', name: '노리개', icon: 'a_norigae', slot: 'neck', who: WOMEN, get: { k: 'make', cost: { silk: 1, bead: 1, coins: 30 } }, desc: '치마끈에 다는 술 장식' },
  { id: 'ttoljam', name: '떨잠', icon: 'a_ttoljam', slot: 'head', who: ['nwife', 'hwife'], get: { k: 'buy', coins: 350 }, desc: '걸으면 파르르 떠는 머리 장식' },
  { id: 'kkotsin', name: '꽃신', icon: 'a_kkotsin', slot: 'feet', who: WOMEN, get: { k: 'make', cost: { silk: 1, jip: 2, coins: 30 } }, desc: '수놓은 비단 꽃신' },
  { id: 'bokjumeoni', name: '복주머니', icon: 'a_bokjumeoni', slot: 'hand', who: ALL, get: { k: 'make', cost: { silk: 1, pat: 2, coins: 20 } }, desc: '복을 담는 주머니' },
  { id: 'daenggi', name: '빨간 댕기', icon: 'a_daenggi', slot: 'head', who: ['kid2', 'kid3'], get: { k: 'make', cost: { silk: 1, coins: 10 } }, desc: '땋은 머리 끝에 다는 댕기' },
  { id: 'jokduri', name: '족두리', icon: 'a_jokduri', slot: 'head', who: ['nwife', 'hwife'], get: { k: 'event', u: { k: 'attend', n: 10, text: '출석 10일' } }, desc: '잔칫날 쓰는 족두리' },
  { id: 'pinwheel', name: '바람개비', icon: 'a_pinwheel', slot: 'hand', who: KIDS, get: { k: 'make', cost: { jip: 2, coins: 5 } }, desc: '뛰면 뱅글뱅글' },
  { id: 'gulle', name: '굴레', icon: 'a_gulle', slot: 'head', who: ['kid3', 'kid4'], get: { k: 'buy', coins: 250 }, desc: '아기가 쓰는 오색 모자' },
  { id: 'garakji', name: '은가락지', icon: 'a_garakji', slot: 'hand', who: ['nwife', 'hwife'], get: { k: 'buy', coins: 500 }, desc: '한 쌍의 은반지' },
  { id: 'jobawi', name: '조바위', icon: 'a_jobawi', slot: 'head', who: WOMEN, get: { k: 'make', cost: { silk: 1, memil: 2, coins: 40 } }, desc: '겨울에 쓰는 털 모자' },
  { id: 'paengi', name: '팽이', icon: 'a_paengi', slot: 'hand', who: KIDS, get: { k: 'make', cost: { dotori: 2, coins: 5 } }, desc: '팽이채로 탁탁' },
  { id: 'kite', name: '방패연', icon: 'a_kite', slot: 'hand', who: KIDS, get: { k: 'event', u: { k: 'plays', n: 20, text: '본게임 20판' } }, desc: '정월 대보름 연날리기' },
];
export const ACC = id => ACCS.find(a => a.id === id);
export const SLOTS = [['head', '머리'], ['neck', '목·허리'], ['hand', '손'], ['feet', '발']];

// 얼굴·화장 — 그림 위에 붓으로 살짝 그린다 (main.js drawFace)
export const FACES = [
  { id: 'none', name: '맨얼굴' },
  { id: 'blush', name: '볼연지' },
  { id: 'yeonji', name: '연지곤지', who: WOMEN.concat(['kid4']) },
  { id: 'powder', name: '분 바르기' },
  { id: 'tan', name: '햇볕에 그을림' },
  { id: 'freckle', name: '주근깨', who: KIDS.concat(['heungbu']) },
];
export const facesFor = who => FACES.filter(f => !f.who || f.who.includes(who));
export const clothesFor = who => CLOTHES.filter(c => c.who === who);
export const accsFor = (who, slot) => ACCS.filter(a => a.who.includes(who) && (!slot || a.slot === slot));

// ---- 저장 ----
export function ensureLook(M) {
  if (!M.look) M.look = {};
  for (const p of PEOPLE) {
    const base = CLOTHES.find(c => c.who === p.id && c.get.k === 'base').id;
    M.look[p.id] = Object.assign({ body: base, face: 'none', head: null, neck: null, hand: null, feet: null }, M.look[p.id] || {});
    if (!M.owned.includes(base)) M.owned.push(base);
  }
  // 놀부는 예전 옷장(M.wear)과 맞춘다
  const n = M.look.nolbu, w = M.wear || {};
  if (w.body && CLOTH(w.body)) n.body = w.body;
  if (w.head && ACC(w.head)) n.head = w.head;
  if (w.hand && ACC(w.hand)) n.hand = w.hand;
  if (w.waist && ACC(w.waist)) n.neck = w.waist;
  if (M.nolbuName == null) M.nolbuName = '놀부';
  return M.look;
}
function syncWear(M) { const n = M.look.nolbu; M.wear = { body: n.body, head: n.head, hand: n.hand, waist: n.neck }; }

// ---- 얻기 ----
const purseKey = who => (PERSON(who) || {}).home === 'nolbu' ? 'nolbu' : 'coins';
const perYang = who => purseKey(who) === 'nolbu' ? 100 : 1;   // 값은 모두 냥. 놀부 주머니는 닢으로 세므로 100을 곱한다 (12-15: 150냥이라 적고 150닢만 나가던 것을 고침)
export const purseName = who => purseKey(who) === 'nolbu' ? '놀부 주머니' : '흥부 주머니';
function costOf(item, who) { const g = item.get; if (g.k === 'make') return g.cost; if (g.k === 'buy') return { coins: g.coins }; return null; }
function haveOf(M, k, who) { return k === 'coins' ? Math.floor((M[purseKey(who)] || 0) / perYang(who)) : (M.mat[k] || 0); }
export function progress(M, u) {
  const have = u.k === 'miniStars' ? Math.max(...Object.values(M.ep).map(e => e.stars || 0)) : u.k === 'plays' ? Object.values(M.ep).reduce((a, e) => a + (e.plays || 0), 0)
    : u.k === 'dex' ? M.dex.length : u.k === 'best' ? M.bestPurse : u.k === 'attend' ? (M.attendN || 0) : u.k === 'fixed' ? (M.fixedTotal || 0) : 0;
  return { ok: have >= u.n, have: Math.min(have, u.n), n: u.n };
}
// 지금 얻을 수 있나: { ok, why, cost }
export function canGet(M, item, who) {
  if (M.owned.includes(item.id)) return { ok: false, why: '이미 있어요' };
  const g = item.get;
  if (g.k === 'event') { const p = progress(M, g.u); return { ok: p.ok, why: p.ok ? '' : `${g.u.text} (${p.have}/${p.n})` }; }
  const cost = costOf(item, who), miss = Object.entries(cost).filter(([k, v]) => haveOf(M, k, who) < v);
  return { ok: !miss.length, cost, miss };
}
export function getItem(M, item, who) {
  const c = canGet(M, item, who); if (!c.ok) return false;
  if (c.cost) for (const [k, v] of Object.entries(c.cost)) { if (k === 'coins') M[purseKey(who)] -= v * perYang(who); else M.mat[k] -= v; }
  M.owned.push(item.id); if (item.id === 'gat') M.gat = 1;
  return true;
}
// 되팔기 (12-26 아강님, 놀부네에서): 짓거나 산 것만, 든 돈의 1/3을 그 사람 주머니로. 해낸 일로 받은 것과 기본 옷은 팔지 않는다
export const sellBack = item => { const g = item.get || {}, c = g.k === 'make' ? g.cost.coins || 0 : g.k === 'buy' ? g.coins : 0; return c ? Math.max(1, Math.round(c * NUM.econ.sellBack)) : 0; };
export function sellItem(M, item, who) {
  const n = sellBack(item); if (!n || !M.owned.includes(item.id)) return 0; M.owned = M.owned.filter(x => x !== item.id);
  for (const p of PEOPLE) { const L = M.look[p.id]; if (L.body === item.id) L.body = CLOTHES.find(c => c.who === p.id && c.get.k === 'base').id; for (const s of ['head', 'neck', 'hand', 'feet']) if (L[s] === item.id) L[s] = null; }
  syncWear(M); M[purseKey(who)] = (M[purseKey(who)] || 0) + n * perYang(who); return n;
}
// 입기 — 개발 기간에는 없는 것도 입어 볼 수 있다(19-10)
export function canWear(M, id) { return DEV || M.owned.includes(id); }
export function wear(M, who, slot, id) {
  ensureLook(M); const L = M.look[who];
  if (slot === 'body') { if (!canWear(M, id)) return false; L.body = id; }
  else if (slot === 'face') L.face = id;
  else { if (id && !canWear(M, id)) return false; L[slot] = L[slot] === id ? null : id; }
  if (who === 'nolbu') syncWear(M);
  return true;
}
export const lookName = (M, who) => who === 'nolbu' ? (M.nolbuName || '놀부') : PERSON(who).name;
export const ownedCount = M => CLOTHES.filter(c => M.owned.includes(c.id)).length + ACCS.filter(a => M.owned.includes(a.id)).length;
export const totalCount = () => CLOTHES.length + ACCS.length;
