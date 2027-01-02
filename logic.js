// 흥부야 부자되자 — 입춘편 : 게임 규칙 (화면·소리와 분리, 봇 시뮬레이션에서도 그대로 씀)
import { spotSize } from './spots.js';
import { NUM } from './numbers.js';

export const TUNING = {
  worldW: 4720, groundTop: 528, groundBot: 702,
  roundSec: 60, rounds: 3,   // 모든 편, 모든 마당 1분으로 통일 (12-15 아강님). 난이도는 시간이 아니라 흥부와 도깨비로 맞춘다
  nolbu: { speed: 330, diveSpeed: 900, diveTime: 0.36, diveAim: 360, faceplant: 0.55, stunBonk: 1.5, touchCatch: 95 },
  heungbu: {
    slipGrace: 0.75, slipSpeed: 1.3,   // 구석에서 빠져나갈 때: 안 잡히는 시간(초) · 빠르기 배수
    wander: 150, flee: [355, 365, 380], tired: [190, 205, 220],
    drain: 0.36, recover: 0.18, reveal: 250, escapeDist: 620,
    dokRun: 270, dokFar: 1500, dokGrace: 0.8,   // 도깨비가 나온 동안 달아나는 빠르기(놀부 330보다 느림) · 이만큼 멀어지면 숨는다
    jukeMin: 0.5, jukeMax: 1.1, graceAfterBank: 1.2, spendEvery: 2.2,
  },
  work: {
    tapsPerSheet: [5, 5, 5],
  },
  dokkaebi: {
    first: [null, 10, 8], second: [null, null, 36],   // 1마당은 흥부만, 2마당부터 도깨비 (2026-12-13 단순화). 12-15 아강님: 너무 자주·겹쳐 나온다 → 늦추고 한 번에 한 마리
    soon: 3, dist: [700, 850], minDist: 650,   // 나타나기 3초 전에 화면에서 센다. 나타나는 곳은 늘 놀부에게서 이만큼 떨어진 곳 (12-15 아강님: 바로 앞에 나타나 도망칠 수도 긴장할 시간도 없다)
    ssireumPerRound: 1,    // 씨름은 마당마다 한 번만 (나머지는 바로 맞음)
    chaseMax: 7,           // 도깨비가 쫓는 최대 초 (지나면 지쳐 돌아간다 — 흥부가 숨어 기다리는 시간도 이만큼)
    speed: [190, 220, 250], cooldown: 20, eatTime: 5,   // 묵을 먹고 간 도깨비는 20초 뒤에야 다시 온다(13초였음)
    finePct: 0.1, fineMin: 25,
  },
  orders: [10, 10, 10], orderBonus: [60, 80, 100],   // 마당마다 10장 (12-15 아강님: 그래야 도깨비가 나오고 쫓기고 뺏긴다)
  // 단순한 본게임 (12-15 아강님: 너무 복잡하다, 단순하고 스릴 있게): 잡고 → 두드리고 → 튀면 또 잡고 → 도깨비가 오면 도망간다
  // 고르는 창·흥부 힘·스스로 쓰기·호통 막대가 없다. 한 장 쓸 때마다 바로 장수와 돈이 오르고, 몇 장 쓰면 흥부가 튄다. 모든 편이 이 방식이다(12-16 아강님: 우수도, 앞으로 모든 절기도). 편은 after · value만 그 일감에 맞게 고친다
  simple: { after: [[1, 3], [1, 3], [2, 3]], value: 100, fresh: 1.8, warn: [5, 5, 4] },   // 마당마다 몇 장 쓰고 튀나 · 한 장 값(닢) · 달아날 때 기운(보통 1) · 도깨비가 온 뒤 덮칠 때까지 초
  restartOnCaught: true,   // 도깨비에게 잡히면 이 마당에서 쓴 것을 다 잃고 그 마당을 처음부터 다시 (끝낸 마당은 그대로)
  bonusTime: null,   // 보너스 타임은 없앴다 (12-16 아강님: 10장을 채우면 1분과 상관없이 바로 끝나고 다음 마당으로). 예전 값 { tapPay: 1, minSec: 15 }
  refill: ['ggultteok', 'piri', 'sack'],   // 마당마다 다시 채우는 단추 아이템 (한 번이라도 쓰면 판이 끝날 때 돌려주지 않는다)
  starPct: [0.6, 0.8, 1], starBonus: NUM.starBonus,   // 별: 세 마당 목표 장수 가운데 채운 비율 60% · 80% · 100% (12-16 아강님). 별마다 흥부 몫에 덤(냥)
  //   // 목표를 채우면 마당이 끝나지 않고 보너스 타임: 남은 시간 동안 한 번 누를 때마다 엽전이 하나씩 쌓인다. 도깨비가 오면 언제든 도망갈 수 있다 (12-15 아강님. 우수처럼 터진 곳을 메우는 편은 쓰지 않는다)
  endOnGoal: false, timeBonus: 24,   // 목표를 채워 챙기면 마당이 바로 끝나고, 남은 1초마다 이만큼 닢을 준다 (12-15 아강님: 다 채웠는데 왜 계속되나)
  groundCoins: 12, coinRespawn: 4,
  mukEvery: 12, mukStart: 1, mukMax: 3,
  bak: { taps: 22, time: 9, ...NUM.bak },
  quiz: NUM.quiz, trail: NUM.trail, bagSlots: NUM.bagSlots,
  // 수집 재료 (기획서 '계산 결과'의 조정안)
  mats: {
    sparkle: [4, 5], sparkleSplit: { jip: 0.34, memil: 0.26, dotori: 0.18, pat: 0.14, silk: 0.05, bead: 0.03 }, sparkleRespawn: 0, // 땅에 떨어진 것: 마당마다 4~5개, 여섯 가지 (12-16 아강님: 줍기는 본게임의 한 축 — 주워서 장터에 판다)
    searchTime: 1.5, searchCommon: 0.11, commonSplit: { dotori: 0.6, pat: 0.4 },   // 지나가면 다 뒤지므로(판당 36곳) 한 곳의 확률을 낮춰 판당 개수는 그대로
    searchRare: 0.03, treasureRare: 0.3, rareSplit: { silk: 0.55, bead: 0.35, feather: 0.1 },
    pouch: 0.1, pouchSplit: { jip: 0.3, memil: 0.3, dotori: 0.2, pat: 0.2 },
    swallows: [1, 2], featherChance: 0.1,
  },
  // 놀이 아이템 효과 (이동·범위는 겹쳐도 +30% 상한)
  // 도깨비를 피하고 물리치는 다른 길 (묵·팥 말고)
  ssireum: { time: 1.8, need: [8, 10, 12], reward: [50, 80, 120] },   // 붙잡히면 씨름 한 판: 잡기 연타로 이기면 도깨비가 나동그라짐
  jump: { time: 0.62, height: 150, cd: 0.3, safe: 0.07, daze: 1.3 },   // 넘김당한 도깨비는 1.3초 어리둥절   // 놀부 점프: 공중에 있는 동안 도깨비에게 안 잡힘
  hide: { still: 0.45, spotR: 120, sideR: 75, minDist: 150, lostTime: 3.5, regain: 230 }, // 짚더미·장독 옆에 가만히 숨기
  sieve: { perRound: [0, 0, 0], r: 85, time: 6 },   // 마당에 깔지 않는다 — 보따리 아이템 '체'로 놀부 발밑에 건다               // 체를 걸어 두면 도깨비가 구멍을 세느라 멈춤
  items: { capUp: 0.3, ojul: 0.3, ggulBoost: 0.3, ggulTime: 8, nureongiFreeze: 2, yeotFreeze: 3, bokjori: 0.1, dorongiCarry: 0.2, sapTap: 2, gamaniLoads: 2,
    jongTap: 3, jongPour: 1, chaePay: 1.5, kkolCarry: 0.4, kkolPull: 0.2, songHelp: 0.75, songPay: 2, beotimTap: 2, kkotTail: 2, muljiCarry: 0.4, muljiPull: 0.3, muljiPour: 2, mituriWalk: 0.1 },   // 우수 전용: 도롱이·삽·가마니
};

// 저절로 줍기 범위: 멈추지 않고 지나가기만 해도 줍는다 (2026-12-13 단순화)
export const PICK = { coinX: 95, coinY: 62, mukX: 120, mukY: 80, sparkX: 100, sparkY: 70, searchX: 70 };

export const MAT_IDS = ['jip', 'memil', 'dotori', 'pat', 'silk', 'bead', 'feather', 'naengi', 'dallae', 'beodeul',   // 우수의 계절 재료
  'gorosoe', 'buchu', 'daerong', 'kkol', 'saekki', 'bukchae', 'kkotip', 'chapssal', 'kkul', 'chatip', 'byeossi', 'usan',
  'bori', 'satgat', 'sulbyeong', 'jjok', 'boriisak', 'sogeum', 'chongpa', 'multong', 'boridan', 'dssuk', 'djuksun', 'dbori', 'hangari', 'jaesang', 'sokuri', 'mangtae', 'songsari', 'doryong', 'jukbuchae', 'mulhang', 'satgat2',   // 여름 일곱 편 (셋씩)
  'oksusu', 'putkong', 'boksunga', 'cssuk', 'cnat', 'cjipsin', 'podoal', 'putgochu', 'jangdokddukkeong', 'toran', 'bam', 'beoseon', 'iusak',
  'byeotjip', 'daebaguni', 'gukhwa', 'daechu', 'eunhaeng', 'hongsi', 'danpung', 'saegeorit', 'baechusok', 'mucheong', 'ssaldog', 'gunbam', 'sirae',
  'jipsinw', 'goguma', 'bujang', 'geonmok', 'patalw', 'saealsim', 'jwiui', 'yeotgang', 'eoreumjo', 'heonjangg', 'meju', 'jibul', 'heonbogja',
  'yakgwa', 'gangjeong', 'heonjegi', 'ttangkong', 'jat', 'heonki'];   // 가을 일곱 편 · 겨울 여섯 편 · 명절 두 편 (셋씩) — 새 편의 재료는 꼭 여기에도 적는다(없으면 주워도 저장되지 않는다)
// 뒤질 곳 12곳: 앞 6곳은 흥부 숨는 곳과 같은 자리(뒤지다 흥부도 찾음), 뒤 6곳은 그 사이
export const SEARCH_SPOTS = [
  { f: 0.11, hide: 0 }, { f: 0.28, hide: 1 }, { f: 0.45, hide: 2 }, { f: 0.61, hide: 3 }, { f: 0.77, hide: 4 }, { f: 0.92, hide: 5 },
  { f: 0.04, kind: 'straw' }, { f: 0.195, kind: 'jangdok' }, { f: 0.365, kind: 'straw' }, { f: 0.53, kind: 'jangdok' }, { f: 0.69, kind: 'straw' }, { f: 0.845, kind: 'jangdok' },
];

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;

// 봄 편 전용 아이템(모두 지속): 종(깨우기 − · 물 받기 −) · 채(개구리 잡아 엽전) · 꼴 다발(소 걸음 + · 한 번에 성큼) · 송편 바구니(일꾼 도움 + · 엽전 두 배) · 버팀목(심기 −) · 꽃부채(맞바람 무시 · 등바람 두 배) · 물지게(가마니 걸음 + · 붓기 −) · 미투리(안 미끄러짐 · 걸음 +)
export const FX_ITEMS = ['jong', 'chae', 'kkolb', 'songb', 'beotim', 'kkotb', 'mulji', 'mituri', 'ssukbul'];
// 여름 편 전용 아이템(제작지침 19-61): 편마다 이름과 그림은 다르지만 효과는 둘 — walk(걸음 +40% · 따라가기 쉬움 = 꼴 다발과 같다), tap(붓기 두드리기 −2번 = 버팀목과 같다)
export const FX_ALIAS = Object.fromEntries(['deungdae', 'jokdae', 'jangwha', 'hobi', 'galkwi', 'bakgae', 'jokdae2', 'chilbuchae', 'podojige', 'jangjige', 'gamjige', 'baechujige', 'daeseolji', 'eoreumjige', 'seolpi', 'bureomjige'].map(k => [k, 'kkolb']).concat(['bandi', 'daebuchae', 'mopan', 'noribang', 'giuje', 'bamsu', 'daebuchae2', 'mogitbul', 'sutdol', 'keunsokuri', 'jangbaguni', 'saenat', 'dorikkae', 'jangdae', 'gimjangsot', 'ssukbulw', 'jjikgae', 'doki', 'juggeok', 'hwatbul', 'eoreumkkae', 'merujubeol', 'hwaroo', 'jeolbangseok', 'keungwangju'].map(k => [k, 'beotim'])   /* 겨울 여섯 편 아이템 12개: 빠져 있어 효과가 없었다(2026-12-23 검증에서 찾음) */));
export const SPOTS = [
  { id: 'straw', f: 0.11, kind: 'straw', tempt: false },
  { id: 'jang', f: 0.28, kind: 'jang', tempt: false },
  { id: 'yeot', f: 0.45, kind: 'yeot', tempt: true },
  { id: 'well', f: 0.61, kind: 'well', tempt: false },
  { id: 'straw2', f: 0.77, kind: 'straw', tempt: false },
  { id: 'tavern', f: 0.92, kind: 'tavern', tempt: true },
];
export function layoutSpots(T) { for (const s of SPOTS) s.x = Math.round(s.f * T.worldW); for (const s of SEARCH_SPOTS) s.x = Math.round(s.f * T.worldW); }
layoutSpots(TUNING);

export function createGame(T = TUNING, seed = Date.now()) {
  const rng = mulberry(seed);
  const R = (a, b) => a + (b - a) * rng();
  const S = {
    T, rng, R, seed0: seed >>> 0, t: 0,
    mode: 'title', // title, howto, roundIntro, play, roundEnd, bak, result
    modeT: 0, round: 0, roundLeft: T.roundSec,
    purse: 0, ordersDone: 0, roundOrders: 0, bursts: 0, catches: 0, totalSheets: 0, goalsMet: 0,
    stats: { escapes: 0, bonks: 0, dives: 0, misses: 0, spent: 0, maxSheets: 0, timeFree: 0 },
    events: [],
    spotY: T.groundTop + 14,
    nolbu: { x: 300, y: 600, face: 1, state: 'run', st: 0, vx: 0, vy: 0, muk: false, moving: false },
    heung: { x: 900, y: 520, face: 1, state: 'hide', st: 0, spot: 1, stamina: 1, tx: 0, ty: 0, jukeT: 0, grace: 0, spendT: 0 },
    dok: [],
    coins: [], coinQueue: [], muk: null, mukT: 0, thrown: null,
    work: null, bak: null, result: null,
  };
  return S;
}

function ev(S, t, o = {}) { S.events.push({ t, ...o }); }

export const MODS = [
  { id: 'coinrain', name: '엽전 비 오는 날', desc: '바닥 엽전이 두 배!', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
  { id: 'yeot', name: '흥부가 엿 먹은 날', desc: '흥부가 빠르지만 입춘첩 값 1.3배', f: T => { T.heungbu.flee = T.heungbu.flee.map(v => v * 1.07); T.simple.value = Math.round(T.simple.value * 1.3); } },
  { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
  { id: 'spring', name: '봄바람 솔솔', desc: '흥부가 금방 지친다 (잡기 쉬움)', f: T => { T.heungbu.drain *= 1.4; } },
  { id: 'market', name: '장날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
  { id: 'plain', name: '조용한 입춘', desc: '오늘은 별일 없겠지…', f: () => {} },
];
// ---- 편 묶음: 편마다 장터 소식·서당 문제·숫자 조정을 바꿔 끼운다 (episodes/<편>/rules.js) ----
const MODS0 = [...MODS];
let QUIZ0 = null, EP_TUNE = null;
let EP_SEASON = 'spring';   // 편의 계절(rules.js의 season). 도깨비 수와 팥 주머니 · 부적을 쓰는 때가 계절마다 다르다 (제작지침 19-53)
let EP_ID = 'ipchun'; const canHide = sp => spotSize(EP_ID, sp.kind)[1] === 1;
export function useEpisode(r, id) {
  EP_ID = id || 'ipchun';
  if (!QUIZ0) QUIZ0 = [...QUIZ];
  MODS.splice(0, MODS.length, ...((r && r.mods) || MODS0));
  QUIZ.splice(0, QUIZ.length, ...((r && r.quiz) || QUIZ0));
  EP_TUNE = (r && r.tune) || null; EP_SEASON = (r && r.season) || 'spring';
}
// 모든 절기에서 변하지 않는 것 (제작지침 19-41 · 19-43): 편의 rules.js가 바꾸려 해도 여기서 입춘 기준으로 되돌린다
export function lockCommon(T, T0) {
  for (const k of ['rounds', 'roundSec', 'restartOnCaught', 'bonusTime', 'endOnGoal', 'starPct', 'starBonus', 'refill']) T[k] = T0[k] && typeof T0[k] === 'object' ? JSON.parse(JSON.stringify(T0[k])) : T0[k];
  T.simple = { ...T0.simple, ...(T.simple || {}), warn: T0.simple.warn.slice() };   // 본게임 네 마디. 편은 몇 개 하고 튀나(after)와 한 개 값(value)만 정한다
  T.dokkaebi.first = T0.dokkaebi.first.slice(); T.dokkaebi.second = T0.dokkaebi.second.slice(); T.dokkaebi.soon = T0.dokkaebi.soon;   // 봄: 첫째 마당 없음 · 둘째 10초 · 셋째 8초 · 3초 예고
}
// 계절 규칙(19-53): 함께 나오는 도깨비 수. 첫째 마당에도 나오는 계절(가을 · 겨울)은 첫째 마당 첫 등장이 firstYard초
export function applySeason(T, season) {
  const Q = NUM.dokSeason[season] || NUM.dokSeason.spring; T.season = NUM.dokSeason[season] ? season : 'spring';
  T.dokkaebi.count = Q.count.slice(); T.dokkaebi.gap = NUM.dokRule.gap; T.dokkaebi.every = Q.every || 0;   // 가을: 한 번에 한 마리, 10초 간격으로 세 도깨비가 돌아가며(12-20 아강님, 19-53)
  T.dokkaebi.first = T.dokkaebi.first.map((v, i) => Q.count[i] > 0 ? (v ?? NUM.dokRule.firstYard) : null);
  if (Q.count.some(c => c > 1)) T.dokkaebi.second = T.dokkaebi.second.map(() => null);   // 여럿이 함께 나오는 계절에는 '한 마리 더' 예약을 쓰지 않는다
}
export const isSite = S => !!S.breaches && !S.T.breach.plow;   // 정해진 자리(터진 곳 · 고로쇠나무 · 독)에서 일하는 편
export function epOrders() { const T = JSON.parse(JSON.stringify(TUNING)); if (EP_TUNE) EP_TUNE(T); return T.orders; }   // 이 편의 마당별 목표 수 (판 밖 화면에 보여 준다)
export function startRun(S, opts = {}) {
  if (!S.T0) S.T0 = S.T;
  const T = JSON.parse(JSON.stringify(S.T0));
  if (EP_TUNE) { EP_TUNE(T); lockCommon(T, S.T0); }
  applySeason(T, opts.season || EP_SEASON);
  const mod = MODS.find(m => m.id === opts.mod) || null;
  if (mod) mod.f(T);
  S.T = T; S.mod = mod;
  S.opts = opts; S.carryMuk = opts.muk || 0; S.useSeed = !!opts.seed;
  S.jipsin = 0; S.jipsinAt = mulberry(((S.seed0 || 0) ^ 0x9e3779b9) >>> 0)() < NUM.jipsin.drop ? 1 + (S.seed0 & 1) : 0;   // 짚신: 한 판에 30% — 첫째나 둘째로 잡을 때 흥부 품에서 떨어진다 (판의 다른 운과 섞이지 않게 따로 굴린다)
  S.round = 0; S.purse = 0; S.nolbuPay = 0;   // nolbuPay: 번 돈 가운데 놀부 몫(보너스 타임 엽전·주운 엽전·마당 목표 보너스). 나머지(입춘첩 값 등)는 흥부 몫
  S.ordersDone = 0; S.bursts = 0; S.catches = 0; S.totalSheets = 0; S.goalsMet = 0; S.yardDone = 0;
  S.stats = { escapes: 0, bonks: 0, dives: 0, misses: 0, spent: 0, maxSheets: 0, timeFree: 0, thrown: 0, ground: 0, bigBanks: 0, fast: 0, searches: 0, itemsUsed: 0, selfSheets: 0, quizRight: 0, quizAsked: 0, trail: 0 };
  S.mats = Object.fromEntries(MAT_IDS.map(k => [k, 0]));
  S.treasure = opts.treasure || [];
  // 보따리: 지속 아이템은 지금 켜고, 쓰는 아이템은 횟수로 담는다
  const kinds = [...new Set(opts.bag || [])].slice(0, T.bagSlots || 1);   // 보따리 칸 수만큼만 (같은 아이템은 한 칸)
  const bag = (opts.bag || []).filter(id => kinds.includes(id)).slice(0, 2), I = T.items, seen = new Set();
  S.bag = {}; S.fx = { boostT: 0, fineHalfRound: -1 };
  let up = 0, range = 0;
  const GR = NUM.groundSeason && NUM.groundSeason[T.season];   // 가을 · 겨울 땅 (19-73)
  S.shoe = GR && (opts.jipsin || 0) > 0 ? 1 : 0;
  for (const id0 of bag) {
    const id = FX_ALIAS[id0] || id0;
    if (['ojul', 'bokjori', 'dorong', 'shovel', ...FX_ITEMS].includes(id)) { if (seen.has(id)) continue; seen.add(id); }
    if (id === 'mituri') { up += I.mituriWalk; S.fx.mituri = true; }   // 곡우: 미투리 — 웅덩이에 안 미끄러지고 걸음도 조금 빠르다
    else if (id === 'ojul') range += I.ojul;
    else if (id === 'bokjori') S.fx.bokjori = true;
    else if (id === 'dorong') S.fx.dorongi = true;   // 우수: 도롱이 — 물속에서도 걸음이 그대로, 흥부가 흙짐을 덜 미적거림
    else if (FX_ITEMS.includes(id)) S.fx[id] = true;     // 봄 편 전용 지속 아이템: 효과는 쓰는 자리에서 본다
    else if (id === 'shovel') S.fx.sap = true;           // 우수: 삽 — 한 짐 붓는 두드리기 −1
    else S.bag[id] = (S.bag[id] || 0) + 1;            // pat, bujeok, yeot, piri, sack
  }
  // 팥 주머니 · 부적은 보따리가 아니라 제 단추 자리에 든다. 그 계절에 쓸 수 있는 것만, carry개까지. 쓴 만큼 줄고 남은 것은 돌려준다 (19-53)
  S.own = {}; for (const id of ['pat', 'bujeok']) { delete S.bag[id]; const n = NUM.dokSeason[T.season].items.includes(id) ? Math.min(NUM.dokRule.carry, opts[id] || 0) : 0; if (n > 0) { S.bag[id] = n; S.own[id] = n; } }
  S.dokMat = 0; S.dokMatAt = mulberry(((S.seed0 || 0) ^ 0x51ed270b) >>> 0)() < NUM.dokRule.matDrop.chance ? 3 : 0;   // 도깨비 막이 재료(팥 · 한지): 한 판에 30%, 셋째로 잡을 때
  S.bag0 = { ...S.bag }; S.bagUsed = {};   // 단추 아이템은 마당마다 다시 채운다 (12-16: 흥부가 한 판에 열여덟 번쯤 튀니 한 판에 한두 번으로는 값을 못 한다)
  S.ground = GR && !S.shoe ? GR : null;   // 짚신이 없으면 느리고 미끄럽다
  S.fx.speedUp = Math.min(I.capUp, up); S.fx.rangeUp = Math.min(I.capUp, range);
  S.fx.baseSpeed = T.nolbu.speed;
  T.nolbu.speed = S.fx.baseSpeed * (1 + S.fx.speedUp);
  T.nolbu.catchW = 130 * (1 + S.fx.rangeUp); T.nolbu.catchH = 85 * (1 + S.fx.rangeUp); T.nolbu.diveAim *= 1 + S.fx.rangeUp;
  S.bagList = bag;
  // 제비: 한 판에 1~2마리, 마당과 시각을 미리 정함
  S.swallowPlan = [];
  const nSw = Math.round(S.R(T.mats.swallows[0], T.mats.swallows[1] + 0.49));
  for (let i = 0; i < nSw; i++) S.swallowPlan.push({ round: Math.floor(S.R(0, T.rounds - 0.01)), at: S.R(10, T.roundSec - 15) });
  startRound(S);
}

function pickW(S, split) { let r = S.rng(), acc = 0; for (const [k, p] of Object.entries(split)) { acc += p; if (r < acc) return k; } return Object.keys(split).at(-1); }
function gainMat(S, k, x, y, src) { S.mats[k]++; ev(S, 'matGet', { k, x, y, src }); }
function randSpark(S) { const T = S.T; return { x: S.R(180, T.worldW - 180), y: S.R(T.groundTop + 25, T.groundBot - 15), k: pickW(S, T.mats.sparkleSplit), bob: S.R(0, 6) }; }

function startRound(S, retry) {
  const T = S.T;
  if (!retry) S.roundSnap = { purse: S.purse, nolbuPay: S.nolbuPay || 0, muk: S.round === 0 ? 0 : Math.max(0, S.nolbu.muk) };   // 다시 할 때 돌아갈 자리
  else { S.purse = S.roundSnap.purse; S.nolbuPay = S.roundSnap.nolbuPay; S.nolbu.muk = S.roundSnap.muk; }
  if (!retry && S.bag0) for (const id of T.refill) if (S.bag0[id]) S.bag[id] = S.bag0[id];   // 마당마다 다시 채움
  S.roundLeft = secOf(S); S.yardT = 0; S.roundOrders = 0; S.water = 0; S.flooded = false;
  S.mode = 'roundIntro'; S.modeT = 0;
  const keepMuk = S.round === 0 ? (S.carryMuk || 0) : Math.max(0, S.nolbu.muk);
  Object.assign(S.nolbu, { x: 300, y: 610, face: 1, state: 'run', st: 0, muk: keepMuk + T.mukStart, invuln: 0 });
  const sp = SPOTS[1 + S.round];
  Object.assign(S.heung, { x: sp.x, y: S.spotY, state: 'hide', st: 0, spot: 1 + S.round, stamina: 1, grace: 0, spendT: 0, dokRun: 0 });
  S.roundBonus = 0;
  S.marks = []; S.dok = []; S.dokSoon = null; S.work = null; S.muk = null; S.mukT = 4; S.thrown = null;
  { const D = T.dokkaebi, c = (D.count || [0, 1, 1])[S.round], f = D.first[S.round]; S.dokMax = c;
    S.dokTurn = 0;
    if (D.every && c > 0 && f != null) S.dokPlan = Array.from({ length: Math.floor((T.roundSec - f) / D.every) + 1 }, (_, k) => f + k * D.every).filter(v => v < T.roundSec - 2);
    else S.dokPlan = c > 0 && f != null ? [...Array.from({ length: c }, (_, k) => f + k * (D.gap || 8)), ...(c === 1 && D.second[S.round] != null ? [D.second[S.round]] : [])] : []; }
  S.coins = [];
  for (let i = 0; i < T.groundCoins; i++) S.coins.push(randCoin(S));
  S.coinQueue = [];
  S.sparks = []; S.sparkQueue = [];
  const ns = Math.round(S.R(T.mats.sparkle[0], T.mats.sparkle[1] + 0.49));
  for (let i = 0; i < ns; i++) S.sparks.push(randSpark(S));
  S.searched = new Set(); S.swallow = null; S.ssireum = null; S.ssN = 0; S.nolbu.hidden = false; S.nolbu.stillT = 0;
  S.sieves = [];
  S.breaches = null; S.herbs = []; S.breachNewT = 0; S.allFixedR = false;
  if (T.breach) setupBreach(S);
  setupSpring(S);
  for (let i = 0; i < (T.sieve.perRound[S.round] || 0); i++) S.sieves.push({ x: S.R(700, T.worldW - 300), y: S.R(T.groundTop + 50, T.groundBot - 25), used: false });
  if (S.fx) { S.fx.boostT = 0; if (T.nolbu.speed !== S.fx.baseSpeed * (1 + S.fx.speedUp)) T.nolbu.speed = S.fx.baseSpeed * (1 + S.fx.speedUp); }
}

// ---- 우수 편: 터진 논둑 (T.breach 가 있을 때만) ----
// 터진 곳 자리: 숨는 곳·뒤질 곳과 겹치지 않는 열 군데
export const BREACH_F = [0.167, 0.223, 0.337, 0.393, 0.503, 0.557, 0.663, 0.717, 0.825, 0.872];   // 숨는 곳 사이를 셋으로 나눈 자리(2026-12-27: 제 크기로 키운 숨는 곳과 겹치지 않게)
function setupBreach(S) {
  const T = S.T, B = T.breach, n = B.n[S.round], pool = BREACH_F.map((_, i) => i);
  // 마당 전체에 고르게: 구간을 n개로 나눠 구간마다 하나
  const picks = [];
  for (let k = 0; k < n; k++) { const lo = Math.floor(k * pool.length / n), hi = Math.max(lo + 1, Math.floor((k + 1) * pool.length / n)); picks.push(lo + Math.floor(S.rng() * (hi - lo))); }
  if (B.pad && n * 2 <= pool.length) { const o = Math.floor(S.rng() * 2); for (let k = 0; k < n; k++) picks[k] = k * 2 + o; }   // 설날: 평상 둘이 붙으면 절하는 식구가 옆집에 가린다 — 한 자리씩 건너 앉힌다
  if (B.plow) { S.breaches = []; S.furrows = []; return; }   // 춘분: 정해진 자리가 없다 — 흥부를 잡은 데서부터 고랑을 간다
  S.breaches = picks.map(i => ({ i, x: Math.round(BREACH_F[i] * T.worldW), fill: 0, done: false }));
  if (!B.herbs) return;
  const hr = B.herbs[S.round], hn = Math.round(S.R(hr[0], hr[1] + 0.49));
  for (let k = 0; k < hn; k++) S.herbs.push({ x: S.R(250, T.worldW - 200), y: S.R(T.groundTop + 28, T.groundBot - 15), k: S.rng() < 0.6 ? 'naengi' : 'dallae', bob: S.R(0, 6) });
}
// ---- 봄 편(경칩 · 춘분 · 청명 · 곡우)의 절기 규칙: 숫자가 있을 때만 켜진다 ----
// T.herb 줍는 봄것 · T.frogs 튀어나오는 개구리 · T.feed 송편 받는 일꾼 · T.wind 봄바람 · T.puddles 빗길 웅덩이
function setupSpring(S) {
  const T = S.T, rr = S.round, at = (y0 = 28, y1 = 15) => ({ x: S.R(260, T.worldW - 220), y: S.R(T.groundTop + y0, T.groundBot - y1) });
  S.frogs = []; S.workers = []; S.puddles = []; S.wind = null; S.trees = []; S.help = 0;
  if (T.herb) { const [a, b] = T.herb.n[rr], n = Math.round(S.R(a, b + 0.49)); for (let k = 0; k < n; k++) S.herbs.push({ ...at(), k: pickW(S, T.herb.split), bob: S.R(0, 6) }); }
  if (T.frogs) for (let k = 0; k < T.frogs.n[rr]; k++) S.frogs.push({ ...at(35, 25), z: 0, dir: S.rng() < 0.5 ? -1 : 1, hopT: S.R(0.4, 2), air: 0, cool: 0 });
  if (T.feed) { const n = T.feed.n[rr]; for (let k = 0; k < n; k++) S.workers.push({ x: Math.round(T.worldW * (0.14 + 0.74 * (k + S.R(0.2, 0.8)) / n)), y: T.groundTop + 26, i: k, fed: false }); }
  if (T.puddles) { const n = T.puddles.n[rr]; for (let k = 0; k < n; k++) S.puddles.push({ x: Math.round(T.worldW * (0.1 + 0.8 * (k + S.R(0.15, 0.85)) / n)), y: S.R(T.groundTop + 55, T.groundBot - 35), w: S.R(95, 130), cool: 0 }); }
  if (T.wind) S.windT = T.wind.first;
  S.deowi = null; if (T.deowi) S.deowiT = T.deowi.first;
  S.swarm = null; if (T.swarm) S.swarmT = T.swarm.first[rr] ?? T.swarm.first[0];   // 처서: 모기 떼가 오는 때
  if (T.kkachi) S.herbs.push({ x: Math.round(T.worldW * T.kkachi.at[rr % T.kkachi.at.length]), y: T.groundTop + 34, k: 'kkachibap', bob: 0 });   // 상강: 까치밥 — 이것만은 줍지 말고 남겨 둔다
}
// 바람: 등지고 달리면 빠르고 맞서면 느리다 (놀부 · 흥부 모두)
// 꽃부채를 든 놀부는 맞바람을 안 받고 등바람은 kkotTail배로 받는다
export const windK = (S, dir, who) => { if (!S.wind) return 1; const p = S.T.wind.push * dir * S.wind.dir; return 1 + (who === 'n' && S.fx.kkotb ? Math.max(0, p) * S.T.items.kkotTail : p); };
function stepSpring(S, dt) {
  const T = S.T, n = S.nolbu, h = S.heung, air = n.jumpT > 0, run = n.state === 'run';
  if (T.wind) {
    if (S.wind) { S.wind.t -= dt; if (S.wind.t <= 0) { S.wind = null; S.windT = S.R(T.wind.every[0], T.wind.every[1]); ev(S, 'windEnd', {}); } }
    else { S.windT -= dt; if (S.windT <= 0) { S.wind = { dir: S.rng() < 0.5 ? -1 : 1, t: T.wind.dur }; S.stats.winds = (S.stats.winds || 0) + 1; ev(S, 'windStart', { dir: S.wind.dir }); } }
  }
  if (T.deowi) {   // 정월대보름 더위팔기: 달아나던 흥부가 돌아보며 「형님!」 하고 부른다. 그 소리가 끝나기 전에 [잡기]를 누르면 놀부가 먼저 「내 더위 사 가라!」 — 흥부가 느려진다. 늦으면 놀부가 대답해 버려 놀부가 느려진다
    const D = T.deowi, chase = (h.state === 'flee' || h.state === 'wander') && !S.work && run && !h.dokRun && !n.hidden;   // 숨은 놀부는 부르지 못한다
    n.hotT = Math.max(0, (n.hotT || 0) - dt); h.hotT = Math.max(0, (h.hotT || 0) - dt);
    if (S.deowi) {
      if (!chase) S.deowi = null;
      else { S.deowi.t -= dt; if (S.deowi.t <= 0) { S.deowi = null; S.deowiT = S.R(D.every[0], D.every[1]); n.hotT = D.durN; S.stats.deowiLost = (S.stats.deowiLost || 0) + 1; ev(S, 'deowiLost', { x: h.x, y: h.y, nx: n.x, ny: n.y }); } }
    } else if (chase) {
      S.deowiT -= dt; const d = Math.abs(h.x - n.x);
      if (S.deowiT <= 0 && d > D.range[0] && d < D.range[1] && h.hotT <= 0 && h.grace <= 0) { S.deowi = { t: D.call, of: D.call }; S.stats.deowi = (S.stats.deowi || 0) + 1; ev(S, 'deowiCall', { x: h.x, y: h.y }); }
    }
  }
  if (T.swarm) {   // 처서 모기: 떼가 오면 흥부가 긁느라 일손이 느려진다(두드리기 한 번이 mul 만큼만). 쑥불을 지니면 덜하다
    if (S.swarm) { S.swarm.t -= dt; if (S.swarm.t <= 0) { S.swarm = null; S.swarmT = S.R(T.swarm.every[0], T.swarm.every[1]); ev(S, 'swarmEnd', {}); } }
    else { S.swarmT -= dt; if (S.swarmT <= 0) { S.swarm = { t: T.swarm.dur }; S.stats.swarms = (S.stats.swarms || 0) + 1; ev(S, 'swarmStart', { x: S.heung.x, y: S.heung.y }); } }
  }
  for (const f of S.frogs) {   // 개구리: 폴짝폴짝 뛰어다닌다. 부딪히면 놀부가 놀라 멈칫, 뛰어넘으면 엽전
    f.cool -= dt;
    if (f.air > 0) { f.air -= dt; f.x = clamp(f.x + f.dir * 210 * dt, 120, T.worldW - 120); f.z = Math.sin(Math.max(0, f.air) / 0.5 * Math.PI) * 60; if (f.air <= 0) f.z = 0; }
    else { f.hopT -= dt; if (f.hopT <= 0) { f.hopT = S.R(T.frogs.hop[0], T.frogs.hop[1]); f.air = 0.5; if (S.rng() < 0.35) f.dir = -f.dir; ev(S, 'frogHop', { x: f.x, y: f.y }); } }
    if (f.cool > 0 || !(run || n.state === 'dive')) continue;
    if (Math.abs(f.x - n.x) < 52 && Math.abs(f.y - n.y) < 30) {
      if (air) { f.cool = 3; S.purse += T.frogs.pay; S.nolbuPay += T.frogs.pay; S.stats.frogOver = (S.stats.frogOver || 0) + 1; ev(S, 'frogOver', { x: f.x, y: f.y, pay: T.frogs.pay }); }
      else if (S.fx.chae) { const pay = Math.round(T.frogs.pay * T.items.chaePay); f.cool = 4; f.air = 0.5; S.purse += pay; S.nolbuPay += pay; ev(S, 'frogNet', { x: f.x, y: f.y, pay }); }
      else if (run && n.moving) { f.cool = 4; f.air = 0.5; n.state = 'startle'; n.st = 0; n.stillT = 0; n.hidden = false; S.stats.frogBump = (S.stats.frogBump || 0) + 1; ev(S, 'frogBump', { x: n.x, y: n.y }); }
    }
  }
  if (run) for (const w of S.workers) if (!w.fed && Math.abs(w.x - n.x) < 95) {   // 일꾼 옆을 지나가면 저절로 송편을 건넨다 → 다음 고랑을 거들어 준다
    const pay = Math.round(T.feed.pay * (S.fx.songb ? T.items.songPay : 1));
    w.fed = true; S.help++; S.purse += pay; S.nolbuPay += pay; S.stats.fed = (S.stats.fed || 0) + 1; ev(S, 'feed', { x: w.x, y: w.y, n: S.help, pay });
  }
  for (const p of S.puddles) {   // 빗길 웅덩이: 놀부는 주르륵 미끄러지고, 흥부는 꽈당 넘어진다(잡을 기회)
    p.cool -= dt; if (p.cool > 0) continue;
    const on = o => Math.abs(o.x - p.x) < p.w * 0.62 && Math.abs(o.y - p.y) < 30;
    if (run && n.moving && !air && !(n.slideT > 0) && on(n) && !S.fx.mituri) { p.cool = 4; n.slideT = T.puddles.slide; n.slideD = n.face; S.stats.slides = (S.stats.slides || 0) + 1; ev(S, 'slide', { x: n.x, y: n.y }); }
    else if (h.state === 'flee' && !(h.freezeT > 0) && !(h.grace > 0) && on(h) && S.rng() < T.puddles.heung) { p.cool = 4; h.freezeT = T.puddles.fall; S.stats.heungSlip = (S.stats.heungSlip || 0) + 1; ev(S, 'heungSlip', { x: h.x, y: h.y }); }
    else if (h.state === 'flee' && on(h)) p.cool = 1.2;
  }
}
const openBreaches = S => (S.breaches || []).filter(b => !b.done);
function nearestBreach(S, x, done = false) { let best = null, bd = 1e9; for (const b of S.breaches || []) if (b.done === done) { const d = Math.abs(b.x - x); if (d < bd) { bd = d; best = b; } } return best; }
function newBreach(S, nearX) {
  const T = S.T, used = new Set(S.breaches.map(b => b.i));
  const free = BREACH_F.map((_, i) => i).filter(i => !used.has(i));
  let b;
  if (free.length) { const i = nearX == null ? free[Math.floor(S.rng() * free.length)] : free.reduce((a, c) => Math.abs(BREACH_F[c] * T.worldW - nearX) < Math.abs(BREACH_F[a] * T.worldW - nearX) ? c : a); b = { i, x: Math.round(BREACH_F[i] * T.worldW), fill: 0, done: false }; S.breaches.push(b); }
  else { b = nearestBreach(S, nearX ?? S.nolbu.x, true); if (!b) return null; b.done = false; b.fill = 0; }   // 자리가 다 찼으면 메운 곳이 다시 터진다
  ev(S, 'breachNew', { x: b.x, i: b.i });
  return b;
}
function fixBreach(S, b) {
  const T = S.T;
  b.done = true; b.fill = T.breach.loads;
  S.roundOrders++; S.ordersDone++; S.totalSheets++; S.stats.fixed = (S.stats.fixed || 0) + 1;
  S.water = Math.max(0, S.water - T.breach.drain);
  ev(S, 'breachFixed', { x: b.x, i: b.i, n: S.roundOrders });
}
function stepBreach(S, dt) {
  const T = S.T, B = T.breach;
  // 다 메웠으면 얼마 뒤 다른 곳이 또 터진다 (일감이 끊기지 않게)
  if (!openBreaches(S).length && !S.work && S.roundLeft > 8) { S.breachNewT += dt; if (S.breachNewT >= B.newAfter) { S.breachNewT = 0; newBreach(S); } } else S.breachNewT = 0;
  // 흥부를 못 잡고 헤매는 동안에도 터진 곳이 어디인지, 물이 얼마나 찼는지 알려 준다
  if (S.work || S.ssireum) S.callT = 0;
  else { S.callT = (S.callT || 0) + dt; if (S.callT >= B.callEvery) { S.callT = 0; const b = nearestBreach(S, S.nolbu.x); if (b) ev(S, 'breachCall', { x: b.x, dir: b.x > S.nolbu.x ? 1 : -1, water: S.water }); } }
}

function randCoin(S) {
  const T = S.T;
  return { x: S.R(150, T.worldW - 150), y: S.R(T.groundTop + 25, T.groundBot - 15), bob: S.R(0, 6) };
}

export function depthScale(S, y) {
  const T = S.T;
  return 0.8 + 0.2 * clamp((y - T.groundTop) / (T.groundBot - T.groundTop), 0, 1);
}

// input: { mx, my, catch, muk, tap, flee, start }
// 설날: 평상 자리(좌우 pad.w · 깊이 pad.h)에 떨어진 것은 평상 앞으로 내놓는다 — 밑에 깔려 안 보이거나 밥상 위에 얹히지 않게
function clearPad(S) {
  const T = S.T, p = T.breach.pad, y1 = T.groundTop + p.h, f = c => { if (c.y < y1 && S.breaches.some(b => Math.abs(b.x - c.x) < p.w)) c.y = Math.min(T.groundBot - 12, y1 + 8 + (c.bob || 0) * 6); };
  S.coins.forEach(f); S.sparks.forEach(f); S.herbs.forEach(f); if (S.muk) f(S.muk);
}
export function step(S, dt, input) {
  S.t += dt; S.modeT += dt;
  const T = S.T;
  if (S.mode === 'play' && S.breaches && T.breach.pad) clearPad(S);
  if (S.mode === 'title') return;
  if (S.mode === 'howto') { if (input.start && S.modeT > 2.0) startRun(S, S.pendingOpts || {}); return; }
  if (S.mode === 'roundIntro') { if (S.modeT > 2.2 || (input.start && S.modeT > 0.5)) { S.mode = 'play'; S.modeT = 0; ev(S, 'roundStart', { round: S.round }); } return; }
  if (S.mode === 'roundRetry') { if (S.modeT > 3.6 || (input.start && S.modeT > 1.6)) startRound(S, true); return; }
  if (S.mode === 'roundEnd') {
    if (S.modeT > 3.2 || (input.start && S.modeT > 1.2)) {
      if (S.round < T.rounds - 1 && (S.stats.quizAsked || 0) < T.quiz.perRun && !S.quizDone) { startQuiz(S); return; }
      S.quizDone = false;
      S.round++;
      if (S.round >= T.rounds) { S.mode = 'bak'; S.modeT = 0; S.bak = { taps: 0, done: false, outcome: null, t: 0 }; ev(S, 'bakStart'); }
      else startRound(S);
    }
    return;
  }
  if (S.mode === 'quiz') { stepQuiz(S, dt, input); return; }
  if (S.mode === 'bak') { stepBak(S, dt, input); return; }
  if (S.mode === 'result') { if (input.start && S.modeT > 1.5) { S.mode = 'done'; S.modeT = 0; } return; }
  if (S.mode === 'done') return;

  // ---- play ----
  S.roundLeft -= dt;
  if (S.roundLeft <= 0) { endRound(S); return; }

  // 도깨비 예정 등장
  S.yardT += dt; const elapsed = S.yardT;   // 도깨비는 마당 시계가 아니라 실제로 흐른 시간으로 온다 (고르는 창에서 시계가 멈춰도 온다, 12-15)
  // 불어나는 물(우수 편): 임무를 다 채우기 전까지 차오르고, 다 차면 그 마당의 덤을 못 받는다
  if (T.water) {
    const met = S.roundOrders >= T.orders[S.round];
    if (!met && !S.flooded) { S.water = Math.min(1, S.water + dt / T.water.time[S.round]); if (S.water >= 1) { S.flooded = true; ev(S, 'flood', {}); } }
    else if (met && T.breach && S.water > 0) S.water = Math.max(0, S.water - dt * 0.12);   // 다 막으면 물이 빠진다
  }
  if (S.breaches && !T.breach.plow) stepBreach(S, dt);
  stepSpring(S, dt);
  // 도깨비는 그 계절의 수(봄 한 마리)까지만 함께 나온다: 다 나와 있으면 예정 등장을 6초 미룬다 (겹쳐 나온다는 지적)
  while (S.dokPlan.length && elapsed >= S.dokPlan[0] - T.dokkaebi.soon) { if (S.dokSoon) { S.dokPlan[0] = elapsed + T.dokkaebi.soon + 0.05; break; }   // 앞 도깨비의 예고가 끝나면 바로 다음 예고
    if (S.dok.filter(d => d.state !== 'gone').length >= S.dokMax) { S.dokPlan[0] = elapsed + 6 + T.dokkaebi.soon; break; } S.dokPlan.shift(); warnDok(S); }
  stepDokSoon(S, dt);

  if (input.useItem) useItem(S, input.useItem);
  if (S.ssireum) { // 씨름 중에는 누르는 것이 모두 씨름 힘이 된다 (흥부 붓질에 새지 않게)
    stepSsireum(S, dt, input);
    const none = { mx: 0, my: 0 };
    stepHeung(S, dt, none);
  } else {
    stepNolbu(S, dt, input);
    stepHeung(S, dt, input);
  }
  stepDok(S, dt);
  stepItems(S, dt);
  stepMats(S, dt, elapsed);
  if (S.mode !== 'play') return;   // 이 걸음에서 이미 마당이 끝났다
  if (!S.ssireum && S.roundOrders >= T.orders[S.round]) { endRound(S); return; }   // 변하지 않는 것 ④: 목표를 채우면 남은 시간과 상관없이 바로 다음 마당 (모든 편, 제작지침 19-41)
  if (S.heung.state !== 'work') S.stats.timeFree += dt;
}

function endRound(S) {
  const T = S.T;
  if (S.work) finishWork(S, 'bank');
  const goal = T.orders[S.round];
  const met = S.roundOrders >= goal;
  const bonus = met && !S.flooded ? T.orderBonus[S.round] : 0;
  const leftSec = met && T.endOnGoal ? Math.max(0, Math.floor(S.roundLeft)) : 0, timeB = Math.round(leftSec * T.timeBonus);
  if (met && simple(S) && S.round === T.rounds - 1) S.stats.bigBanks++;   // 마지막 마당 목표를 채우면 먹 하나
  if (met) { S.purse += bonus + timeB; S.nolbuPay += bonus; S.goalsMet++; }
  S.yardDone = (S.yardDone || 0) + Math.min(S.roundOrders, goal);   // 별을 매길 장수: 마당마다 목표까지만 센다
  S.roundSum = { leftSec, timeB };
  for (const d of S.dok) if (d.state !== 'gone') { d.state = 'gone'; d.st = 0; ev(S, 'dokVanish', { x: d.x, y: d.y }); }   // 마당이 끝나면 남은 도깨비도 펑 하고 빗자루로 변한다
  S.dokSoon = null;
  S.mode = 'roundEnd'; S.modeT = 0;
  ev(S, 'roundEnd', { round: S.round, met, bonus, flooded: S.flooded });
}

function stepNolbu(S, dt, input) {
  const T = S.T, n = S.nolbu;
  n.st += dt; if (n.invuln > 0) n.invuln -= dt;
  if (n.jumpT > 0) { n.jumpT -= dt; if (n.jumpT <= 0) { n.jumpT = 0; n.jumpCd = T.jump.cd; n.overDok = null; ev(S, 'land', { x: n.x, y: n.y }); } }
  else if (n.jumpCd > 0) n.jumpCd -= dt;
  // 점프는 달리는 중에만 (일·뒤지기·덮치기·씨름 중에는 안 됨)
  if (input.jump && n.state === 'run' && !(n.jumpT > 0) && !(n.jumpCd > 0)) {
    n.jumpT = T.jump.time; n.overDok = new Set(); n.stillT = 0; n.hidden = false; S.stats.jumps = (S.stats.jumps || 0) + 1;
    ev(S, 'jump', { x: n.x, y: n.y });
  }
  if (n.state === 'dive') {
    const h = S.heung;
    const chasable = h.state === 'flee' || h.state === 'wander' || h.state === 'excuse';
    if (n.aim && chasable) { // 흥부를 따라 휘어지는 덮치기
      const dx = h.x - n.x, dy = h.y - n.y, d = Math.hypot(dx, dy) || 1;
      n.x += dx / d * T.nolbu.diveSpeed * dt; n.y += dy / d * T.nolbu.diveSpeed * 0.8 * dt;
      if (Math.abs(dx) > 4) n.face = dx > 0 ? 1 : -1;
    } else n.x += n.face * T.nolbu.diveSpeed * dt;
    clampPos(S, n);
    if (chasable && h.grace <= 0 && Math.pow((h.x - n.x) / (T.nolbu.catchW || 130), 2) + Math.pow((h.y - n.y) / (T.nolbu.catchH || 85), 2) < 1) { catchHeung(S); return; }
    if (n.st >= T.nolbu.diveTime) { n.state = 'faceplant'; n.st = 0; S.stats.misses++; ev(S, 'faceplant', { x: n.x, y: n.y }); }
    return;
  }
  if (n.state === 'faceplant') { if (n.st >= T.nolbu.faceplant) { n.state = 'run'; n.st = 0; } return; }
  if (n.state === 'startle') { if (n.st >= T.frogs.stun) { n.state = 'run'; n.st = 0; } return; }   // 개구리에 깜짝
  if (n.state === 'bonked') { if (n.st >= T.nolbu.stunBonk) { n.state = 'run'; n.st = 0; } return; }
  if (n.state === 'work') { if (input.muk && n.muk > 0) throwMuk(S); return; }
  if (n.state === 'search') { finishSearch(S); return; }   // 예전 저장·시험용: 바로 끝낸다
  const air = n.jumpT > 0;
  if (n.skidT > 0) {   // 가을 · 겨울, 짚신 없이 돌아서다 주르륵 (19-73)
    n.skidT -= dt; n.moving = true; n.x += n.skidD * T.nolbu.speed * (1 - S.ground.slow) * 0.6 * dt; clampPos(S, n); if (n.skidT <= 0) n.face = -n.skidD; return;
  }
  if (n.slideT > 0) {   // 미끄러지는 동안: 손을 못 쓰고 앞으로 주르륵. 흥부와 부딪히면 그대로 잡는다
    n.slideT -= dt; n.moving = true; n.x += n.slideD * T.nolbu.speed * T.puddles.speed * dt; clampPos(S, n);
    const hh = S.heung; if ((hh.state === 'flee' || hh.state === 'wander' || hh.state === 'excuse') && hh.grace <= 0 && Math.abs(hh.x - n.x) < 80 && Math.abs(hh.y - n.y) < 60) { n.slideT = 0; S.stats.slideCatch = (S.stats.slideCatch || 0) + 1; ev(S, 'slideCatch', { x: n.x, y: n.y }); catchHeung(S); return; }
    if (n.slideT <= 0) { n.state = 'faceplant'; n.st = 0; ev(S, 'slideEnd', { x: n.x, y: n.y }); }
    return;
  }
  // 뒤지기: 멈추지 않는다 — 뒤질 곳 옆을 지나가기만 하면 그 자리에서 바로 뒤진다 (2026-12-13 단순화)
  { const i = air ? -1 : (input.search ? nearSearch(S) : autoSearch(S)); if (i >= 0) { n.searchAt = i; S.searched.add(i); S.stats.searches++; ev(S, 'searchStart', { x: n.x, y: n.y, i }); finishSearch(S); } }

  const mx = clamp(input.mx || 0, -1, 1), my = clamp(input.my || 0, -1, 1);
  const mag = Math.hypot(mx, my);
  n.moving = mag > 0.15; if (!n.moving) n.wading = false;
  if (n.moving) {
    const k = Math.min(1, mag);
    n.wading = !!(T.breach && S.water > 0.08 && n.y > T.groundBot - S.water * (T.groundBot - T.groundTop) * T.breach.floodH);   // 차오른 물에 발이 잠기면 느려진다
    const wade = (n.wading && !S.fx.dorongi ? 1 - T.breach.wade : 1) * (S.ground ? 1 - S.ground.slow : 1);   // 도롱이를 입으면 물속에서도 걸음이 그대로 · 가을 · 겨울 짚신 없으면 느림
    if (S.ground && !air && Math.abs(mx) > 0.5 && (mx > 0 ? 1 : -1) !== n.face && S.t - (n.skidAt || -9) > S.ground.cool) { n.skidAt = S.t; n.skidT = S.ground.slip; n.skidD = n.face; S.stats.skids = (S.stats.skids || 0) + 1; ev(S, 'skid', { x: n.x, y: n.y }); return; }
    const hot = n.hotT > 0 ? 1 - T.deowi.slowN : 1;   // 더위를 산 놀부는 잠깐 느리다
    n.x += (mx / mag) * k * T.nolbu.speed * wade * hot * (S.wind ? windK(S, Math.sign(mx) || 1, 'n') : 1) * dt;
    n.y += (my / mag) * k * T.nolbu.speed * 0.7 * wade * hot * dt;
    if (Math.abs(mx) > 0.2) n.face = mx > 0 ? 1 : -1;
    clampPos(S, n);
  }
  // 숨기: 짚더미·장독·우물 옆에서 가만히 있으면 도깨비 눈에 안 보인다
  { const HD = T.hide; let near = false;
    if (!n.moving && n.state === 'run' && Math.abs(n.y - (S.spotY + 30)) < 130) {
      for (const sp of SPOTS) if (canHide(sp) && Math.abs(n.x - sp.x) < HD.spotR) near = true;   // 놀부를 가릴 만큼 큰 것만(spots.js) — 상 · 평상 · 작은 볏단과 단지 옆에서는 숨지 못한다
    }
    n.stillT = near ? (n.stillT || 0) + dt : 0;
    const was = n.hidden; n.hidden = n.stillT >= HD.still;
    if (n.hidden && !was) { S.stats.hides = (S.stats.hides || 0) + 1; ev(S, 'nolbuHide', { x: n.x, y: n.y }); }
  }
  const h = S.heung;
  const chasable = h.state === 'flee' || h.state === 'wander' || h.state === 'excuse';
  // 지친 흥부는 몸만 닿아도 잡힌다
  if (chasable && h.grace <= 0 && (h.stamina < 0.3 || h.freezeT > 0) && Math.hypot(h.x - n.x, (h.y - n.y) * 1.3) < T.nolbu.touchCatch * (1 + S.fx.rangeUp)) { catchHeung(S); return; }   // 엿·누렁이에 붙들려 멈춘 흥부도 몸만 닿으면 잡히고, 오랏줄은 닿아 잡는 거리도 넓힌다(12-21 아강님, 19-72)
  if (input.catch && S.deowi) {   // 더위팔기: 먼저 외쳤다 — 덮치지 않고 소리만 친다
    S.deowi = null; S.deowiT = S.R(T.deowi.every[0], T.deowi.every[1]); h.hotT = T.deowi.durH; S.stats.deowiWon = (S.stats.deowiWon || 0) + 1; ev(S, 'deowiWon', { x: n.x, y: n.y, hx: h.x, hy: h.y }); return;
  }
  if (input.catch && !air) {
    n.state = 'dive'; n.st = 0; S.stats.dives++;
    n.aim = chasable && Math.hypot(h.x - n.x, (h.y - n.y) * 1.3) < T.nolbu.diveAim;
    if (n.aim) n.face = h.x > n.x ? 1 : -1;
    ev(S, 'dive', { x: n.x, y: n.y, aim: n.aim });
  }
  if (input.muk && n.muk > 0) throwMuk(S);
}

function clampPos(S, o) {
  o.x = clamp(o.x, 60, S.T.worldW - 60);
  o.y = clamp(o.y, S.T.groundTop + 10, S.T.groundBot);
}

// 보너스 타임: 이번 마당 목표를 이미 채워 챙겼다
export const secOf = S => S.T.roundSec;   // 이 마당은 몇 초
export const bonusOn = S => !!S.T.bonusTime && !S.breaches && S.roundOrders >= S.T.orders[S.round];
const RI = (S, [a, b]) => a + Math.floor(S.rng() * (b - a + 1));
export const simple = S => !!S.T.simple;   // 단순한 본게임 — 12-16부터 모든 편
// 흥부가 튄다. 쓴 것은 이미 다 세고 값도 받았다 — 다시 찾아 잡기만 하면 된다
// 일한 자리에 결과가 남는 편(2027-01-01 아강님 「완료 전과 완료 후가 구별되게」): 잡은 자리 옆에 일거리가 놓이고, 한 개 마칠 때마다 옆 새 자리로 옮겨 간다. [자리 폭, 흥부와 사이]
const MARK = { ipchun: [225, 190], cheoseo: [300, 250], chubun: [280, 225], hallo: [300, 190], soseol: [250, 235], dongji: [215, 190], daehan: [250, 215] };
function setMark(S) {
  const c = MARK[EP_ID], w = S.work, T = S.T, h = S.heung, n = S.nolbu; if (!c || !w || w.bonus || S.breaches) return;
  const [W, D] = c, d0 = Math.sign(h.x - n.x) || 1; let best = null;
  for (const d of [d0, -d0]) for (let x = W / 2 + 20; x <= T.worldW - W / 2 - 20; x += 10) {   // 지금 자리에서 가장 가까운 빈자리. 먼저 마친 것과 숨는 곳은 가리지 않는다
    const hx = x - d * D, nx = hx - d * 175; if (nx < 80 || nx > T.worldW - 80) continue;
    let cost = Math.abs(hx - h.x) + (d === d0 ? 0 : 120); for (const m of S.marks) { const g = W - Math.abs(m.x - x); if (g > 0) cost += g * 8; } for (const sp of SPOTS) { const g = W / 2 + 110 - Math.abs(sp.x - x); if (g > 0) cost += g * 3; }
    if (!best || cost < best.cost) best = { cost, x, hx, nx };
  }
  if (!best) return;
  w.tx = best.hx; w.tnx = best.nx; w.ty = Math.min(h.y, T.groundTop + 86); w.mk = { x: best.x, y: w.ty - 16, done: false, t: S.t }; S.marks.push(w.mk); h.face = Math.sign(best.x - best.hx);
}
function runAway(S) {
  const n = S.nolbu, h = S.heung;
  S.work = null; n.state = 'run'; n.st = 0;
  h.state = 'flee'; h.st = 0; h.stamina = S.T.simple.fresh; h.grace = 0.9; h.face = Math.sign(h.x - n.x) || 1; h.breakT = 0;   // 쉬다 달아나니 기운이 넘친다
  S.stats.runaways = (S.stats.runaways || 0) + 1; ev(S, 'runAway', { x: h.x, y: h.y });
}
function catchHeung(S) {
  S.heung.dokRun = 0; S.heung.freezeT = 0;
  const T = S.T, n = S.nolbu, h = S.heung;
  S.catches++;
  n.state = 'work'; n.st = 0; n.hidden = false; n.stillT = 0; n.face = h.x > n.x ? 1 : -1;
  h.state = 'work'; h.st = 0;
  h.y = n.y; h.x = clamp(n.x + n.face * 175, 80, T.worldW - 80); h.face = -n.face;
  S.work = { sheets: 0, taps: 0, pot: 0, phase: 'write',
    need: Math.max(2, T.work.tapsPerSheet[S.round] - (S.fx.sap ? T.items.sapTap : 0) - (S.fx.beotim ? T.items.beotimTap : 0) - (S.fx.jong ? T.items.jongPour : 0) - (S.fx.mulji ? T.items.muljiPour : 0)) };
  if (simple(S)) { S.work.n = 0; S.work.runAt = RI(S, T.simple.after[S.round]); }
  if (bonusOn(S)) { S.work.bonus = true; S.work.coins = 0; }
  if (h.x < 300 || h.x > T.worldW - 300) S.stats.wallCatch = (S.stats.wallCatch || 0) + 1;   // 구석에서 잡힌 횟수 (구석에 갇히는지 재는 잣대)
  ev(S, 'catch', { x: h.x, y: h.y, bonus: !!S.work.bonus });
  if (S.dokMatAt && S.catches === S.dokMatAt) { S.dokMat++; ev(S, 'dokMatGet', { x: h.x, y: h.y - 120 }); }
  if (S.jipsinAt && S.catches === S.jipsinAt) { S.jipsin++; ev(S, 'jipsinGet', { x: h.x, y: h.y - 120 }); }
  if (S.breaches) nextSite(S); else setMark(S);
  if (S.rng() < T.mats.pouch) gainMat(S, pickW(S, T.mats.pouchSplit), h.x, h.y - 120, 'pouch');
  if (h.revealT != null && S.t - h.revealT < 3.5) { const b = 50 + S.round * 40; S.purse += b; S.stats.fast = (S.stats.fast || 0) + 1; ev(S, 'fastCatch', { x: h.x, y: h.y, bonus: b }); }
  h.revealT = null;
}

// 흙짐을 지고 터진 곳까지 간다 — 흥부가 앞서 걷고 놀부는 화면을 두드리는 만큼만 따라간다 (12-16 아강님, 제작지침 19-44)
// 두드리기가 느리면 사이(w.gap)가 벌어지고, 멈추면 놀부가 서 버린다. 사이가 lose를 넘으면 흥부가 짐을 버리고 튄다
// 다음 일감: 경칩은 먼저 깨우고(또 잠든다), 춘분은 잡은 데서 고랑을 갈고, 나머지는 가까운 자리로 간다
function nextSite(S) {
  const w = S.work, B = S.T.breach, h = S.heung;
  if (B.plow) { startPlow(S); return; }
  const b = nearestBreach(S, h.x) || newBreach(S, h.x);
  if (B.wake) { w.br = b; w.phase = 'write'; w.wake = true; w.taps = 0; if (!w.pour) w.pour = w.need; w.need = Math.max(1, B.wake[S.round] - (S.fx.jong ? S.T.items.jongTap : 0)); ev(S, 'sleepAgain', { x: h.x, y: h.y, first: !w.n }); return; }
  startCarry(S, b);
}
function startPlow(S) {   // 소 몰아 밭 갈기: 넓은 쪽으로 한 고랑. 송편을 받은 일꾼이 거들면 그만큼 짧다
  const T = S.T, B = T.breach, h = S.heung, dir = h.x < T.worldW / 2 ? 1 : -1;
  let L = B.plow[S.round]; const help = S.help > 0; if (help) { S.help--; L *= 1 - (S.fx.songb ? T.items.songHelp : T.feed.help); S.stats.helped = (S.stats.helped || 0) + 1; }
  const F = B.field;
  if (!F) { const lane = T.groundTop + 62 + (S.furrows.length % 4) * 26; startCarry(S, { x: clamp(h.x + dir * L, 260, T.worldW - 260), y: lane, x0: h.x, plow: true, done: false, fill: 0, help }); return; }
  // 논 안에서만 간다(19-55): 잡은 데서 논까지 소를 몰고 가(그 길은 고랑이 아님) 논 안에서 이랑을 바꿔 가며 오간다. 논까지 간 거리만큼 고랑은 짧아진다
  const sx = clamp(h.x, F.x0, F.x1), legs = []; let li = (S.plowN = (S.plowN || 0)) % F.lanes.length, pos = sx, left = Math.max(F.min, L - Math.abs(h.x - sx));
  let d1 = (F.x1 - sx) >= (sx - F.x0) ? 1 : -1;
  if (Math.abs(h.x - sx) > 20 || Math.abs(h.y - F.lanes[li]) > 20) { legs.push({ x: sx, y: F.lanes[li], x0: sx, walk: true, drag: true }); ev(S, 'dragStart', { x: h.x, y: h.y }); }   // 놀부가 흥부를 논까지 끌고 간다(소는 논에서 기다린다)
  for (let g = 0; left > 30 && g < 12; g++) {
    const end = d1 > 0 ? F.x1 : F.x0, d = Math.min(left, Math.abs(end - pos));
    if (d >= 60) { legs.push({ x: pos + d1 * d, y: F.lanes[li], x0: pos }); left -= d; pos += d1 * d; S.plowN++; if (left > 30) { li = S.plowN % F.lanes.length; legs.push({ x: pos, y: F.lanes[li], x0: pos, walk: true }); } }
    d1 = -d1;
  }
  const g0 = legs[0];
  startCarry(S, { x: g0.x, y: g0.y, x0: g0.x0, walk: !!g0.walk, drag: !!g0.drag, legs, li: 0, plow: true, done: false, fill: 0, help });
}
function startCarry(S, b) {
  const w = S.work, B = S.T.breach; if (!w || !b) return;
  w.br = b; w.phase = 'carry'; w.taps = 0; w.side = S.heung.x <= b.x ? -1 : 1;   // 오던 쪽에 선다 (놀부가 터진 곳을 가리지 않게)
  w.stepT = B.talkEvery; w.pull = 0; w.goT = 0; w.lag = false;
  w.gap = B.near; w.lead = S.stats.carries ? B.lead[1] : B.lead[0]; S.stats.carries = (S.stats.carries || 0) + 1;
  w.ate = false;
  if (S.T.feed && !B.plow && S.help > 0) { S.help--; w.lead += S.T.feed.lead || 0; w.gap = Math.max(B.near * 0.5, B.near - (S.T.feed.close || 0)); S.stats.helped = (S.stats.helped || 0) + 1; ev(S, 'helpCarry', { x: S.heung.x, y: S.heung.y }); }   // 입추: 다리를 감아 준 제비가 까치를 데려와 길을 앞서 준다   // 짐을 지는 동안은 기다려 준다 (판의 첫 짐은 조금 길게)
  ev(S, 'carryStart', { x: S.heung.x, y: S.heung.y, tx: b.x, n: w.sheets });
}
export const carryFar = S => { const B = S.T.breach, w = S.work; return w && w.phase === 'carry' ? clamp((w.gap - B.near) / (B.lose - B.near), 0, 1) : 0; };   // 0 바짝 ~ 1 놓침
function stepCarry(S, dt, input) {
  const T = S.T, B = T.breach, w = S.work, n = S.nolbu, h = S.heung, b = w.br;
  if (S.ssireum) return;                       // 놀부가 씨름하는 동안은 흥부도 멈춰 선다
  if (!b || (b.done && !b.plow)) { const nb = nearestBreach(S, h.x) || newBreach(S, h.x); if (!nb) { finishWork(S, 'bank'); return; } w.br = nb; w.side = h.x <= nb.x ? -1 : 1; return; }
  const dk = S.fx.dorongi ? 1 + T.items.dorongiCarry : S.fx.kkolb ? 1 + T.items.kkolCarry : S.fx.mulji ? 1 + T.items.muljiCarry : 1;   // 도롱이: 둘 다 걸음이 빨라진다 (두드리는 빠르기는 그대로)
  const tx = b.plow ? b.x : b.x + (w.side || -1) * (T.breach.side || 175), ddx = tx - h.x; let ty = b.y ?? T.groundTop + 40, ddy = ty - h.y, dd = Math.hypot(ddx, ddy);
  if (B.pad && Math.abs(ddx) > 16) {   // 설날: 다른 집 평상을 지날 때는 그 앞길로 돌아간다(식구가 평상 뒤에 끼지 않게)
    const s = Math.sign(ddx), pass = S.breaches.some(o => o !== b && (o.x - h.x) * s > -300 && (o.x - h.x) * s < 330 && (tx - o.x) * s > 0); if (pass) ty = T.groundTop + B.pad.h + 16;
    h.y += clamp(ty - h.y, -260 * dt, 260 * dt); ddy = 0; dd = Math.abs(ddx);
  }
  if (b.plow && dd < 16 && b.legs && b.li < b.legs.length - 1) {   // 논 안에서 다음 이랑으로
    if (!b.walk) S.furrows.push({ x0: b.x0, x1: tx, y: ty });
    h.x = tx; h.y = ty; const g = b.legs[++b.li]; if (b.drag) { ev(S, 'dragEnd', { x: h.x, y: h.y }); w.lead = B.lead[1]; } b.x = g.x; b.y = g.y; b.x0 = g.x0; b.walk = !!g.walk; b.drag = !!g.drag; return;
  }
  if (b.plow && dd < 16) { b.done = true; h.x = tx; h.y = ty; if (!b.walk) S.furrows.push({ x0: b.x0, x1: tx, y: ty }); ev(S, 'furrowDone', { x: h.x, y: h.y, help: b.help }); w.phase = 'write'; pourDone(S); return; }
  if (dd < 16) { w.phase = 'write'; w.taps = 0; h.x = tx; h.y = ty; h.face = -(w.side || -1); ev(S, 'carryEnd', { x: b.x, y: ty }); return; }
  h.face = Math.sign(ddx) || 1;
  if (b.plow && b.drag) {   // 논까지는 놀부가 앞장서 흥부를 끌고 간다 — 누르지 않아도 가고, 가는 동안은 달아나지 못한다(19-55)
    const sp = Math.min(dd / dt, B.drag || 520); h.x += ddx / dd * sp * dt; h.y += ddy / dd * sp * dt;
    n.x = clamp(h.x + h.face * 96, 60, T.worldW - 60); n.y = h.y + 4; n.face = h.face; n.moving = true; w.gap = B.near; w.pull = 0; return;
  }
  const up = 1 + (S.fx.kkolb ? T.items.kkolPull : S.fx.mulji ? T.items.muljiPull : 0);   // 꼴 다발 · 물지게: 한 번 누를 때 성큼 — 걸음만 빨라지면 손이 느린 사람은 오히려 놓친다(12-16 시험)
  if (input.tap) { w.pull += B.carry * dk * up / B.pace[S.round]; w.goT = 0.55; ev(S, 'carryTap', { x: n.x, y: n.y }); }   // 한 번 누르면 놀부가 한 걸음
  w.goT = Math.max(0, w.goT - dt);
  if (w.lead > 0) { w.lead -= dt; w.pull = 0; }
  else {
    w.stepT -= dt; if (w.stepT <= 0) { w.stepT = B.talkEvery; ev(S, 'carryStep', { x: h.x, y: h.y }); }   // 가는 길에도 형제가 티격태격한다
    const sp = Math.min(dd / dt, B.carry * dk * (1 + B.push * (1 - carryFar(S))));   // 놀부가 바짝 붙으면 흥부도 걸음을 재촉한다
    h.x += ddx / dd * sp * dt; h.y += ddy / dd * sp * dt;
    const go = Math.min(w.pull, w.pull * 8 * dt + 40 * dt); w.pull -= go;
    w.gap = Math.max(B.near, w.gap + sp * dt - go); if (w.gap === B.near) w.pull = Math.min(w.pull, B.carry / B.pace[S.round]);   // 미리 많이 눌러 쌓아 둘 수는 없다
    const far = carryFar(S);
    if (!w.lag && far > B.warn) { w.lag = true; ev(S, 'carryLag', { x: h.x, y: h.y }); if (T.eat && !w.ate) { w.ate = true; S.stats.ate = (S.stats.ate || 0) + 1; ev(S, 'ate', { x: h.x, y: h.y }); } }   // 백로: 놀부가 뒤처지면 흥부가 따는 족족 먹는다 else if (w.lag && far < B.warn * 0.5) w.lag = false;
    if (far >= 1) { S.stats.carryLost = (S.stats.carryLost || 0) + 1; ev(S, 'carryLost', { x: h.x, y: h.y }); runAway(S); return; }
  }
  followNolbu(S, dt, w.gap + (B.back || 0));   // back: 흥부 뒤에 아이들이 따라붙는 편(설날)은 놀부가 그만큼 더 떨어져 따라간다(그림만 — 놓치는 거리 계산은 그대로)
  n.moving = w.goT > 0 || (w.lead > 0 && n.moving);   // 누르는 동안은 줄곧 달리는 그림(누를 때마다 깜빡이지 않게), 손을 멈추면 선다
}
// 놀부를 흥부 뒤 gap만큼 떨어진 자리로 부드럽게 옮긴다
function followNolbu(S, dt, gap) {
  const n = S.nolbu, h = S.heung, dx = h.x - h.face * gap - n.x, dy = h.y + 26 - n.y, d = Math.hypot(dx, dy);
  n.moving = d > 4; if (d > 0.5) { const s = Math.min(d, 1000 * dt); n.x += dx / d * s; n.y += dy / d * s; }
  n.face = h.x > n.x ? 1 : -1; clampPos(S, n);
}

// 한 짐(우수) 또는 한 장(입춘)을 다 했다 — 두드리기가 다 찼을 때와 가마니를 썼을 때 같이 쓴다
function pourDone(S) {
  const T = S.T, w = S.work;
  w.taps = 0;
  if (w.wake) {   // 경칩: 흥부가 깼다 — 물통을 지고 고로쇠나무로
    w.wake = false; w.need = w.pour; ev(S, 'woke', { x: S.heung.x, y: S.heung.y }); startCarry(S, w.br); return;
  }
  if (S.breaches && S.T.breach.plow) { S.roundOrders++; S.ordersDone++; S.totalSheets++; S.stats.fixed = (S.stats.fixed || 0) + 1; }
  if (T.plant) { const h = S.heung; S.trees.push({ x: h.x + h.face * 95, y: h.y, t: 0, k: S.trees.length }); S.stats.fixed = (S.stats.fixed || 0) + 1; ev(S, 'planted', { x: h.x + h.face * 95, y: h.y, n: S.roundOrders + 1 }); }
  if (S.breaches && w.br && !w.br.plow) {   // 우수: 한 짐 부었다. 짐 수를 다 채워야 한 곳이 메워진다
    w.br.fill++; ev(S, 'load', { x: w.br.x, y: S.heung.y, fill: w.br.fill, of: T.breach.loads });
    if (w.br.fill < T.breach.loads) return;
    fixBreach(S, w.br);
  }
  // 한 장(한 곳) 다 했다: 바로 세고 바로 받는다
  const val = Math.round(T.simple.value * (T.eat && w.ate ? T.eat.mul : 1)); w.ate = false;   // 백로: 먹다 남은 바구니는 값이 준다
  w.n++; S.purse += val;
  if (w.mk) { w.mk.done = true; ev(S, 'markDone', { x: w.mk.x, y: w.mk.y, i: S.marks.length - 1 }); }
  if (!S.breaches) { S.roundOrders++; S.ordersDone++; S.totalSheets++; }   // 터진 곳은 fixBreach가 이미 셌다
  ev(S, 'sheet', { n: w.n, pot: val });
  if (S.roundOrders >= T.orders[S.round]) { endRound(S); return; }   // 10장을 다 채우면 남은 시간과 상관없이 바로 마당 끝 (12-16 아강님)
  if (w.n >= w.runAt && w.dokT == null && !S.dokSoon) { runAway(S); return; }   // 도깨비가 오는 중이면 흥부도 얼어붙는다 — 더 쓸까 도망갈까는 놀부 몫
  if (S.breaches) nextSite(S); else setMark(S);   // 다음 터진 곳으로 (춘분은 다음 고랑). 일터가 없는 편은 옆 새 자리로
}

function stepWork(S, dt, input) {
  const T = S.T, w = S.work;
  if (w.dokT != null) {   // 도깨비 예고: 기다리는 도깨비가 있을 때만 줄어든다 (묵을 먹이면 멈춤·사라지면 풀림)
    const waiting = S.dok.some(d => d.state === 'chase');
    if (!S.dok.some(d => d.state === 'chase' || d.state === 'toMuk' || d.state === 'eat' || d.state === 'appear')) { w.dokT = null; ev(S, 'dokWarnEnd'); }
    else if (waiting) { w.dokT -= dt; if (w.dokT <= 0) { dokRaid(S); return; } }
  }
  if (simple(S) && !w.bonus && input.flee && (w.dokT != null || S.dokSoon)) { ev(S, 'bonusFlee', { coins: 0 }); finishWork(S, 'flee'); return; }   // 도깨비가 오면 놓고 도망간다 (한 것은 이미 내 것. 흙짐을 지고 가는 중에도 된다)
  if (w.phase === 'carry') { stepCarry(S, dt, input); return; }
  if (w.bonus) {   // 보너스 타임: 누를 때마다 엽전 하나. 도망가기를 누르면 언제든 그만둔다 (받은 엽전은 이미 내 것)
    if (input.flee) { ev(S, 'bonusFlee', { coins: w.coins }); finishWork(S, 'flee'); return; }
    if (input.tap) { w.coins++; S.roundBonus++; S.purse += T.bonusTime.tapPay; S.nolbuPay += T.bonusTime.tapPay; S.stats.bonusCoins = (S.stats.bonusCoins || 0) + 1; ev(S, 'bonusCoin', { n: w.coins }); }
    return;
  }
  if (w.phase === 'write') {
    if (w.mk) { const h = S.heung, n = S.nolbu, go = (o, x) => { o.x += clamp(x - o.x, -900 * dt, 900 * dt); o.y += clamp(w.ty - o.y, -300 * dt, 300 * dt); }; go(h, w.tx); go(n, w.tnx); n.face = h.x > n.x ? 1 : -1; }   // 일거리 옆으로 옮겨 간다
    if (S.breaches && !w.wake) followNolbu(S, dt, S.T.breach.near + (S.T.breach.back || 0) * 0.7);   // 뒤처졌던 놀부가 터진 곳까지 마저 온다
    if (input.tap) {
      w.taps += S.swarm ? (S.fx.ssukbul ? T.swarm.mulItem : T.swarm.mul) : 1; ev(S, 'brush');
      if (S.swarm) S.stats.swarmTaps = (S.stats.swarmTaps || 0) + 1;
      if (w.taps >= w.need) pourDone(S);
    }
  }
}

function finishWork(S, how) {
  const w = S.work, n = S.nolbu, h = S.heung;
  if (!w) return;
  if (how === 'bank') {
    S.purse += w.pot;
    if (!S.breaches) { S.roundOrders += w.sheets; S.ordersDone += w.sheets; S.totalSheets += w.sheets; }   // 우수는 메울 때마다 바로 센다
    S.stats.maxSheets = Math.max(S.stats.maxSheets, w.sheets);
    ev(S, 'bank', { pot: w.pot, sheets: w.sheets, x: h.x, y: h.y });
  }
  S.work = null;
  n.state = 'run'; n.st = 0;
  h.state = 'excuse'; h.st = 0; h.grace = S.T.heungbu.graceAfterBank; h.stamina = 1;
  if (how === 'bank') ev(S, 'excuse', { x: h.x, y: h.y });
}

function dokRaid(S) {   // 예고 시간 안에 못 챙김: 도깨비가 덮쳐 이번 일감이 날아간다 (놀부는 다치지 않음)
  const w = S.work, h = S.heung, n = S.nolbu;
  S.stats.raids = (S.stats.raids || 0) + 1;
  ev(S, 'dokRaid', { lost: w.pot, x: h.x, y: h.y });
  const rs = S.roundOrders + (S.breaches ? 0 : w.sheets);
  S.work = null; n.state = 'run'; n.st = 0; n.invuln = 1.5;
  h.state = 'excuse'; h.st = 0; h.grace = S.T.heungbu.graceAfterBank; h.stamina = 1;
  const d = S.dok.filter(d => d.state === 'chase').sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x))[0];
  if (d) { d.state = 'laugh'; d.st = 0; d.x = n.x + (d.x > n.x ? 90 : -90); }
  if (!(S.fx && S.fx.fineHalfRound === S.round)) { loseRound(S); if (S.retry && S.mode === 'roundRetry') S.retry.lost = rs; }
}

function stepHeung(S, dt, input) {
  const T = S.T, H = T.heungbu, h = S.heung, n = S.nolbu;
  h.st += dt; h.grace -= dt;
  const r = S.round;
  if (h.state === 'work') { stepWork(S, dt, input); return; }
  if (S.marks.length && !S.marks[S.marks.length - 1].done) S.marks.pop();   // 하다 만 것은 남기지 않는다(마친 것만 마당 끝까지)
  if (h.state === 'cry') { if (h.st > 2.0) { h.state = 'flee'; h.st = 0; h.stamina = 1; h.grace = 0.8; } return; }
  if (h.state === 'excuse') { if (h.st > 0.9) { h.state = 'flee'; h.st = 0; } }
  // 도깨비가 나오면 흥부는 이때다 하고 놀부 반대편으로 달아난다. 시계도 계속 간다 —
  // 숨으면 안전하지만 흥부가 멀어지고, 묵을 주면 바로 쫓아갈 수 있고, 뛰어넘으면 묵도 시간도 아끼지만 부딪힐 수 있다 (12-15 아강님 결정. 예전에는 제자리에 쪼그려 기다려 주어 고를 것이 없었다)
  const dokOut = S.dok.some(d => d.state === 'appear' || d.state === 'chase' || d.state === 'toMuk' || d.state === 'lost' || d.state === 'count');
  if (dokOut && !h.dokRun && (h.state === 'flee' || h.state === 'wander' || h.state === 'excuse')) {
    h.dokRun = Math.sign(h.x - n.x) || 1; h.state = 'flee'; h.st = 0; h.stamina = 1; h.freezeT = 0; h.grace = Math.max(h.grace, H.dokGrace);
    ev(S, 'heungDokRun', { x: h.x, y: h.y, dir: h.dokRun });
  }
  if (h.dokRun && (!dokOut || (h.state !== 'flee' && h.state !== 'wander'))) h.dokRun = 0;
  const dx = h.x - n.x, dy = h.y - n.y, dist = Math.hypot(dx, dy * 1.4);

  if (h.state === 'hide') {
    const sp = SPOTS[h.spot];
    h.x = sp.x + 40; h.y = S.spotY;
    if (sp.tempt) {
      h.spendT += dt;
      if (h.spendT >= H.spendEvery) { h.spendT = 0; if (S.purse > 0) { S.purse -= Math.min(S.purse, 15); S.stats.spent++; ev(S, 'spend', { x: h.x, y: h.y - 120, kind: sp.kind }); } }
    }
    if (h.st > 1.5) { h.peekT = (h.peekT || 0) - dt; if (h.peekT <= 0) { h.peekT = 3; ev(S, 'peek', { x: h.x, y: h.y }); } }
    if (dist < H.reveal + Math.min(380, Math.max(0, h.st - 2) * 45)) { h.state = 'flee'; h.st = 0; h.stamina = 1; h.revealT = S.t; ev(S, 'reveal', { x: h.x, y: h.y }); }
    return;
  }

  // 도깨비를 피하느라 놀부가 떨어져 있으면 계속 멀리 달아난다 (놀부가 가까이 쫓아오면 아래 보통 달아나기 — 지치고 잡힌다)
  if (h.dokRun && h.state === 'flee' && Math.abs(dx) > H.reveal) {
    h.stamina = clamp(h.stamina + H.recover * dt, 0, 1);
    const dir = Math.sign(dx) || h.dokRun, wall = dir < 0 ? h.x < 160 : h.x > T.worldW - 160;
    if (Math.abs(dx) < H.dokFar && !wall) { h.x += dir * H.dokRun * dt; h.y += clamp((S.spotY + 30 - h.y) * 2, -80, 80) * dt; h.face = dir; clampPos(S, h); return; }
    h.spot = SPOTS.reduce((bi, sp, i) => Math.abs(sp.x - h.x) < Math.abs(SPOTS[bi].x - h.x) ? i : bi, 0);   // 멀리 왔으면 가까운 곳에 숨는다
    h.state = 'wander'; h.st = 0; h.sneakT = 2; ev(S, 'escaped', { x: h.x, y: h.y }); return;
  }
  if (h.state === 'flee' || h.state === 'excuse') {
    if (h.freezeT > 0) { h.freezeT -= dt; return; }   // 누렁이·엿에 붙들려 멈춤
    if (h.state === 'flee') {
      h.stamina = clamp(h.stamina - H.drain * dt, 0, 2);
      // 달아나며 엽전을 흘린다: 쫓는 길에 주울 것·따라갈 단서가 생긴다
      h.trailT = (h.trailT ?? T.trail.every) - dt;
      if (h.trailT <= 0 && (h.trailN || 0) < T.trail.max) { h.trailT = T.trail.every; h.trailN = (h.trailN || 0) + 1; S.coins.push({ x: h.x, y: clamp(h.y + 10, T.groundTop + 20, T.groundBot - 10), bob: 0, trail: T.trail.life }); ev(S, 'trailDrop', { x: h.x, y: h.y }); }
    } else h.trailN = 0;
    const sp = lerp(H.tired[r], H.flee[r], h.stamina);
    // 방향: 놀부 반대쪽, 벽에 몰리면 옆으로 빠져 되돌아간다
    let dirx = Math.sign(dx) || 1;
    const nearWall = (h.x < 420 && dirx < 0) || (h.x > T.worldW - 420 && dirx > 0);
    h.jukeT -= dt;
    if (h.jukeT <= 0) {
      h.jukeT = S.R(H.jukeMin, H.jukeMax);
      h.ty = S.R(T.groundTop + 20, T.groundBot - 10);
      if (Math.abs(h.ty - n.y) < 80) h.ty = n.y < (T.groundTop + T.groundBot) / 2 ? T.groundBot - 10 : T.groundTop + 20;
    }
    // 구석에 몰리면 놀부 옆을 쏙 빠져나가 넓은 쪽으로 달아난다 (12-16 아강님: 구석에서 못 나와 시시하다). 빠져나가는 동안은 잠깐 안 잡히고 더 빠르다
    if (h.breakT > 0) { h.breakT -= dt; dirx = h.breakDir; if ((h.x - n.x) * h.breakDir > 380) h.breakT = 0; }
    else if (nearWall && h.state === 'flee') { h.breakT = 2.2; h.breakDir = -dirx; dirx = h.breakDir; h.grace = Math.max(h.grace, H.slipGrace); h.stamina = Math.max(h.stamina, 1); h.ty = n.y < (T.groundTop + T.groundBot) / 2 ? T.groundBot - 5 : T.groundTop + 15; h.jukeT = 1.2; S.stats.slips = (S.stats.slips || 0) + 1; ev(S, 'slip', { x: h.x, y: h.y }); }
    const vy = clamp((h.ty - h.y) * 3, -sp * 0.7, sp * 0.7);
    h.x += dirx * sp * (h.hotT > 0 ? 1 - T.deowi.slowH : 1) * (S.wind ? windK(S, dirx, 'h') : 1) * dt * (h.state === 'excuse' ? 0.4 : h.breakT > 0 ? H.slipSpeed : 1);
    h.y += vy * dt;
    h.face = dirx;
    clampPos(S, h);
    if (h.state === 'flee' && dist > H.escapeDist) {
      // 따돌렸다 → 놀부에게서 먼 숨는 곳으로
      S.stats.escapes++;
      h.spot = pickSpot(S);
      h.state = 'wander'; h.st = 0; h.sneakT = 1.2; ev(S, 'escaped', { x: h.x, y: h.y });
    }
    return;
  }

  if (h.state === 'wander') {
    h.stamina = clamp(h.stamina + H.recover * dt, 0, 1);
    const sp = SPOTS[h.spot];
    const tx = sp.x + 40, ty = S.spotY;
    const ddx = tx - h.x, ddy = ty - h.y, dd = Math.hypot(ddx, ddy);
    if (dd < 12) { h.state = 'hide'; h.st = 0; h.spendT = 0; h.peekT = 0; ev(S, 'hide', { spot: h.spot }); return; }
    const spd = H.wander + 60 * r;
    h.x += ddx / dd * spd * dt; h.y += ddy / dd * spd * dt; h.face = Math.sign(ddx) || 1;
    if (dist < H.reveal * 0.9) { h.state = 'flee'; h.st = 0; h.revealT = S.t; ev(S, 'reveal', { x: h.x, y: h.y }); }
    // 숨으러 가는 길에도 놀린다 (도망친 직후 빈 시간을 메움)
    h.sneakT = (h.sneakT ?? 1.2) - dt; if (h.sneakT <= 0) { h.sneakT = 3; ev(S, 'sneak', { x: h.x, y: h.y }); }
  }
}

function pickSpot(S) {
  const n = S.nolbu, h = S.heung;
  let best = 0, bestScore = -1e9;
  SPOTS.forEach((sp, i) => {
    if (i === h.spot) return;
    const away = Math.abs(sp.x - n.x);
    const near = Math.abs(sp.x - h.x);
    const score = Math.min(away, 1600) - near * 0.6 + (sp.tempt ? 250 : 0) + S.R(0, 300);
    // 놀부를 가로질러 가야 하는 곳은 피한다
    if ((sp.x - h.x) * (n.x - h.x) > 0 && Math.abs(n.x - h.x) < Math.abs(sp.x - h.x)) return;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
}

// 도깨비 예고: 3초를 세고 나서 나타난다. 어느 쪽에서 오는지 미리 알린다
const dokRoom = (S, side) => side < 0 ? S.nolbu.x - 80 : S.T.worldW - 80 - S.nolbu.x;   // 그쪽으로 남은 길
function warnDok(S, d) {   // d: 다시 올 도깨비(없으면 새로)
  if (S.dokSoon) return;
  S.dokSoon = { t: S.T.dokkaebi.soon, side: S.heung.state !== 'work' && Math.abs(S.heung.x - S.nolbu.x) > 60 ? Math.sign(S.heung.x - S.nolbu.x) : S.rng() < 0.5 ? -1 : 1, d: d || null };   // 흥부가 있는 쪽에서 나타나 길을 막는다 → 숨을까·묵을 줄까·넘어갈까
  turnDokSoon(S);
  ev(S, 'dokSoon', { side: S.dokSoon.side });
}
function turnDokSoon(S) { const q = S.dokSoon; if (dokRoom(S, q.side) < S.T.dokkaebi.minDist) q.side = -q.side; }   // 마을 끝이라 멀리 떨어질 수 없으면 반대쪽에서 온다
function stepDokSoon(S, dt) {
  const q = S.dokSoon; if (!q) return;
  turnDokSoon(S); q.t -= dt;
  if (q.t <= 0) { S.dokSoon = null; spawnDok(S, q.side, q.d); }
}
function spawnDok(S, side, old) {
  const T = S.T, [a, b] = T.dokkaebi.dist;
  const x = S.nolbu.x + side * Math.min(S.R(a, b), dokRoom(S, side));
  const d = old || { face: 1 };
  Object.assign(d, { x: clamp(x, 80, T.worldW - 80), y: S.R(T.groundTop + 30, T.groundBot - 20), face: -side, state: 'appear', st: 0, ct: 0 });
  // 함께 나온 도깨비는 서로 다른 도깨비(19-54): 0 기본 · 1 여자 도깨비 · 2 덩치 큰 도깨비(셋째로 나올 때). 나와 있는 것과 겹치지 않는 가장 앞 번호
  { const used = new Set(S.dok.filter(o => o !== d && o.state !== 'gone').map(o => o.kind)); if (T.dokkaebi.every && !old) { let k = S.dokTurn % 3, g = 0; while (used.has(k) && g++ < 3) k = (k + 1) % 3; d.kind = k; S.dokTurn = k + 1; }   // 가을: 기본 → 여자 → 덩치 큰 도깨비 차례로
    else if (d.kind == null || used.has(d.kind) || !old) { let k = 0; while (used.has(k) && k < 2) k++; d.kind = k; } }
  if (!old) S.dok.push(d);
  ev(S, 'dokAppear', { x: d.x, y: d.y, kind: d.kind });
}

function stepDok(S, dt) {
  const T = S.T, D = T.dokkaebi, n = S.nolbu;
  const spd = D.speed[S.round];
  for (const d of S.dok) {
    d.st += dt;
    if (d.state === 'appear') { if (d.st > 0.7) { d.state = 'chase'; d.st = 0;
      // 우수: 놀부를 쫓는 대신 메운 둑으로 물장난을 치러 갈 때가 있다
      if (T.breach && T.breach.dokGo && S.rng() < T.breach.dokGo) { const b = nearestBreach(S, d.x, true); if (b) { d.state = 'toBreach'; d.br = b; ev(S, 'dokToBreach', { x: d.x, y: d.y, bx: b.x }); } } } continue; }
    if (d.state === 'toBreach' || d.state === 'splash') {
      const b = d.br, near = Math.hypot(n.x - d.x, (n.y - d.y) * 1.3) < T.breach.shoo;
      if (!b || !b.done) { d.state = 'chase'; d.st = 0; continue; }
      if (near && n.state !== 'work') { d.state = 'chase'; d.st = 0; ev(S, 'dokShoo', { x: d.x, y: d.y }); continue; }   // 놀부가 다가가면 놀부를 쫓는다
      if (d.state === 'toBreach') {
        const tx = b.x + 60, ty = T.groundTop + 40, ddx = tx - d.x, ddy = ty - d.y, dd = Math.hypot(ddx, ddy);
        if (dd < 18) { d.state = 'splash'; d.st = 0; d.face = -1; ev(S, 'dokSplash', { x: d.x, y: d.y, bx: b.x }); }
        else { d.x += ddx / dd * spd * dt; d.y += ddy / dd * spd * dt; d.face = Math.sign(ddx) || 1; }
      } else if (d.st > T.breach.dokHole) {
        b.done = false; b.fill = Math.max(0, T.breach.loads - 1); S.roundOrders = Math.max(0, S.roundOrders - 1); S.stats.holes = (S.stats.holes || 0) + 1;
        d.state = 'laugh'; d.st = 0; ev(S, 'breachHole', { x: b.x, i: b.i });
      }
      continue;
    }
    if (d.state === 'gone') { if (d.st > D.cooldown - D.soon && !S.dokSoon && S.dok.filter(o => o !== d && o.state !== 'gone').length < S.dokMax) warnDok(S, d); continue; }
    if (d.state === 'laugh') { if (d.st > 1.2) { d.state = 'gone'; d.st = 0; ev(S, 'dokVanish', { x: d.x, y: d.y }); } continue; }
    if (d.state === 'eat') { if (d.st > (d.eatFor || D.eatTime)) { d.state = 'gone'; d.st = 0; ev(S, 'dokVanish', { x: d.x, y: d.y, full: true }); } continue; }   // 묵을 다 먹으면 배불러 돌아간다 (묵 = 물리치기)
    if (d.state === 'ssireum') continue;
    if (d.state === 'flip') { if (d.st > 1.0) { d.state = 'gone'; d.st = 0; ev(S, 'dokVanish', { x: d.x, y: d.y }); } continue; }
    if (d.state === 'count') { if (d.st > T.sieve.time) { d.state = 'chase'; d.st = 0; ev(S, 'dokCountEnd', { x: d.x, y: d.y }); } else if (Math.floor(d.st * 1.4) !== d.cnt) { d.cnt = Math.floor(d.st * 1.4); ev(S, 'dokCountTick', { n: d.cnt + 1, x: d.x, y: d.y }); } continue; }
    if (d.state === 'lost') { // 놀부를 놓쳐 두리번거린다
      d.x += Math.sin(d.st * 2.2 + d.y) * 80 * dt; d.face = Math.cos(d.st * 2.2 + d.y) > 0 ? 1 : -1;
      if (!n.hidden && Math.hypot(n.x - d.x, n.y - d.y) < T.hide.regain) { d.state = 'chase'; d.st = 0; ev(S, 'dokFound', { x: d.x, y: d.y }); }
      else if (d.st > T.hide.lostTime) { d.state = 'gone'; d.st = 0; ev(S, 'dokGiveUp', { x: d.x, y: d.y }); }
      continue;
    }
    if (d.state === 'toMuk') {
      const m = S.thrown;
      if (!m) { d.state = 'chase'; continue; }
      const ddx = m.x - d.x, ddy = m.y - d.y, dd = Math.hypot(ddx, ddy);
      if (dd < 20) { d.state = 'eat'; d.st = 0; d.eatFor = m.eat || D.eatTime; S.thrown = null; ev(S, 'dokEat', { x: d.x, y: d.y }); continue; }
      d.x += ddx / dd * spd * 1.3 * dt; d.y += ddy / dd * spd * 1.3 * dt; d.face = Math.sign(ddx) || 1;
      continue;
    }
    if (d.state === 'chase' && d.dazeT > 0) { d.dazeT -= dt; continue; }   // 놀부가 머리 위로 넘어가 어리둥절
    if (d.state === 'chase' && (n.state === 'work' || (S.ssireum && S.ssireum.prev === 'work'))) {   // 일하는 동안: 쫓지 않고 서서 기다린다 — 예고 시간이 지나면 덮친다 (stepWork)
      if (S.work && S.work.dokT == null) { S.work.dokT = S.T.simple.warn[S.round] ?? 5; S.work.dokOf = S.work.dokT; ev(S, 'dokWarn', { x: d.x, y: d.y, t: S.work.dokT }); }
      d.face = Math.sign(n.x - d.x) || 1;
      d.tt = (d.tt ?? 1.2) - dt; if (d.tt <= 0) { d.tt = 2.6; ev(S, 'dokTaunt', { x: d.x, y: d.y, wait: true }); }   // 기다리며 놀린다
      continue;
    }
    if (d.state === 'chase') {
      const working = false;
      d.ct = (d.ct || 0) + dt;   // 너무 오래 쫓으면 지쳐 돌아간다 — 흥부가 숨어 기다리는 시간이 끝없이 길어지지 않게
      if (d.ct > (D.chaseMax ?? 10)) { d.state = 'gone'; d.st = 0; d.ct = 0; ev(S, 'dokGiveUp', { x: d.x, y: d.y }); continue; }
      d.tt = (d.tt ?? 1.6) - dt; if (d.tt <= 0) { d.tt = 3.2; ev(S, 'dokTaunt', { x: d.x, y: d.y }); }   // 쫓는 동안 티격태격 (빈 시간을 메움)
      if (n.hidden && Math.hypot(n.x - d.x, n.y - d.y) > T.hide.minDist) { d.state = 'lost'; d.st = 0; ev(S, 'dokLost', { x: d.x, y: d.y }); continue; }
      const sv = (S.sieves || []).find(v => !v.used && Math.hypot(v.x - d.x, (v.y - d.y) * 1.4) < T.sieve.r);
      if (sv) { sv.used = true; d.state = 'count'; d.st = 0; d.cnt = -1; d.x = sv.x - 40; d.y = sv.y; ev(S, 'dokCount', { x: d.x, y: d.y }); continue; }
      const ddx = n.x - d.x, ddy = n.y - d.y, dd = Math.hypot(ddx, ddy);
      const s = spd * (working ? 0.55 : 1);
      if (dd > 1) { d.x += ddx / dd * s * dt; d.y += ddy / dd * s * 0.8 * dt; d.face = Math.sign(ddx) || 1; }
      const touch = Math.pow(ddx / 75, 2) + Math.pow(ddy / 45, 2) < 1;
      const J = T.jump, inAir = n.jumpT > J.safe && n.jumpT < J.time - J.safe;   // 뛰어오른 동안은 도깨비 머리 위로 넘어간다
      if (touch && inAir) { if (n.overDok && !n.overDok.has(d)) { n.overDok.add(d); d.dazeT = J.daze; d.face = -d.face; S.stats.jumpOver = (S.stats.jumpOver || 0) + 1; ev(S, 'jumpOver', { x: d.x, y: d.y }); } }
      else if (touch && n.state !== 'bonked' && n.state !== 'ssireum' && !S.ssireum && !(n.invuln > 0)) bonk(S, d);
    }
  }
}

function bonk(S, d) {
  const T = S.T, n = S.nolbu;
  if (T.ssireum && !S.ssireum && (S.ssN || 0) < (T.dokkaebi.ssireumPerRound ?? 1)) { // 바로 맞지 않고 씨름 한 판 (마당마다 한 번)
    S.ssN = (S.ssN || 0) + 1;
    S.ssireum = { d, t: 0, taps: 0, need: T.ssireum.need[S.round] || 10, prev: n.state === 'work' ? 'work' : 'run' };
    n.state = 'ssireum'; n.st = 0; d.state = 'ssireum'; d.st = 0; d.x = n.x + (d.x > n.x ? 70 : -70); d.y = n.y - 8;
    ev(S, 'ssireumStart', { x: n.x, y: n.y, need: S.ssireum.need });
    return;
  }
  realBonk(S, d);
}
function stepSsireum(S, dt, input) {
  const T = S.T, n = S.nolbu, g = S.ssireum, d = g.d;
  g.t += dt; n.st += dt;
  if (input.tap || input.catch) { g.taps++; ev(S, 'ssireumTap', { k: g.taps / g.need }); }
  if (g.taps >= g.need) { // 이겼다: 도깨비가 나동그라지며 방망이에서 엽전이 떨어진다
    const rw = T.ssireum.reward[S.round] || 40;
    S.purse += rw; S.stats.ssireumWin = (S.stats.ssireumWin || 0) + 1;
    d.state = 'flip'; d.st = 0; S.ssireum = null;
    n.state = g.prev; n.st = 0; n.invuln = 1.5;
    ev(S, 'ssireumWin', { x: d.x, y: d.y, reward: rw });
    return;
  }
  if (g.t >= T.ssireum.time) {
    S.ssireum = null; n.state = g.prev; S.stats.ssireumLose = (S.stats.ssireumLose || 0) + 1;
    ev(S, 'ssireumLose', { x: n.x, y: n.y });
    realBonk(S, d);
  }
}
function realBonk(S, d) {
  const T = S.T, n = S.nolbu;
  if (S.work) { // 일 시키던 중이면 흥부는 도망, 번 돈은 날아감
    ev(S, 'workLost', { lost: S.work.pot });
    S.work = null; S.heung.state = 'flee'; S.heung.st = 0; S.heung.stamina = 1; S.heung.grace = 0.8;
  }
  const half = S.fx && S.fx.fineHalfRound === S.round;
  const fine = Math.min(S.purse, Math.max(half ? 1 : T.dokkaebi.fineMin, Math.round(S.purse * T.dokkaebi.finePct * (half ? 0.5 : 1))));
  S.purse -= fine; S.stats.bonks++; S.stats.fined = (S.stats.fined || 0) + fine;   // 도깨비에게 뺏긴 닢(시험용 기록)
  n.state = 'bonked'; n.st = 0; n.invuln = T.nolbu.stunBonk + 2;
  d.state = 'laugh'; d.st = 0;
  ev(S, 'bonk', { x: n.x, y: n.y, fine });
  if (!half) loseRound(S);   // 부적을 붙인 마당은 한 번 맞아도 다시 하지 않는다
}
// 도깨비에게 잡혔다: 이 마당에서 쓴 것을 다 잃고 그 마당을 처음부터 다시 한다 (앞서 끝낸 마당은 그대로)
function loseRound(S) {
  if (!S.T.restartOnCaught || S.mode !== 'play') return;
  const lost = S.roundOrders + (S.work && !S.breaches ? S.work.sheets : 0);
  S.stats.restarts = (S.stats.restarts || 0) + 1;
  S.work = null; S.ssireum = null;
  for (const d of S.dok) if (d.state !== 'gone' && d.state !== 'laugh') { d.state = 'laugh'; d.st = 0; }
  S.mode = 'roundRetry'; S.modeT = 0; S.retry = { lost, money: Math.max(0, S.purse - (S.roundSnap ? S.roundSnap.purse : 0)) };   // 이 마당에서 번 돈도 함께 사라진다 (보너스 타임 엽전 포함)
  ev(S, 'roundRetry', { round: S.round, lost });
}

function throwMuk(S) {
  const n = S.nolbu;
  const live = S.dok.filter(d => d.state === 'chase' || d.state === 'appear' || d.state === 'toBreach' || d.state === 'splash');
  let tx = n.x + n.face * 220;
  if (live.length) { const d = live.reduce((a, b) => Math.abs(a.x - n.x) < Math.abs(b.x - n.x) ? a : b); tx = n.x + Math.sign(d.x - n.x) * 230; }
  S.thrown = { x: clamp(tx, 80, S.T.worldW - 80), y: n.y, eat: S.T.dokkaebi.eatTime };
  n.muk--;
  S.stats.thrown++;
  ev(S, 'throw', { x: n.x, y: n.y, tx: S.thrown.x });
  for (const d of S.dok) if ((d.state === 'chase' || d.state === 'appear' || d.state === 'toBreach' || d.state === 'splash') && Math.abs(d.x - S.thrown.x) < 1500) { d.state = 'toMuk'; d.st = 0; }
}

function stepItems(S, dt) {
  const T = S.T, n = S.nolbu;
  if (n.state === 'run' || n.state === 'dive') {
    for (let i = S.coins.length - 1; i >= 0; i--) {
      const c = S.coins[i];
      if (Math.abs(c.x - n.x) < PICK.coinX && Math.abs(c.y - n.y) < PICK.coinY) {
        S.coins.splice(i, 1); S.purse += 1; S.nolbuPay += 1; S.stats.ground++;
        if (c.trail != null) { S.stats.trail++; ev(S, 'trailCoin', { x: c.x, y: c.y }); } else { S.coinQueue.push(T.coinRespawn); ev(S, 'coin', { x: c.x, y: c.y }); }
      }
    }
  }
  for (let i = S.coins.length - 1; i >= 0; i--) { const c = S.coins[i]; if (c.trail != null) { c.trail -= dt; if (c.trail <= 0) S.coins.splice(i, 1); } }
  for (let i = S.coinQueue.length - 1; i >= 0; i--) { S.coinQueue[i] -= dt; if (S.coinQueue[i] <= 0) { S.coinQueue.splice(i, 1); S.coins.push(randCoin(S)); } }
  // 던진 묵: 먹으러 오는 도깨비가 없으면 3초 뒤 사라진다(땅에 계속 남지 않게, 제작지침 게임 6)
  if (S.thrown) { if (S.dok.some(d => d.state === 'toMuk')) S.thrown.idle = 0; else { S.thrown.idle = (S.thrown.idle || 0) + dt; if (S.thrown.idle > 3) { ev(S, 'mukGone', { x: S.thrown.x, y: S.thrown.y }); S.thrown = null; } } }
  if (!S.muk && n.muk < T.mukMax) {
    S.mukT -= dt;
    if (S.mukT <= 0) { S.mukT = T.mukEvery; S.muk = { x: clamp(n.x + (S.rng() < 0.5 ? -1 : 1) * S.R(300, 600), 120, T.worldW - 120), y: S.R(T.groundTop + 40, T.groundBot - 20) }; ev(S, 'mukSpawn'); }
  }
  if (S.muk && (n.state === 'run' || n.state === 'dive') && Math.abs(S.muk.x - n.x) < PICK.mukX && Math.abs(S.muk.y - n.y) < PICK.mukY) { S.muk = null; n.muk++; ev(S, 'mukGet'); }
}

export function nearSearch(S) {
  const n = S.nolbu;
  if (n.state !== 'run') return -1;
  let best = -1, bd = 110;
  SEARCH_SPOTS.forEach((sp, i) => { const d = Math.abs(sp.x + 20 - n.x); if (d < bd && !S.searched.has(i) && Math.abs(n.y - (S.spotY + 30)) < 150) { bd = d; best = i; } });
  return best;
}

function finishSearch(S) {
  const T = S.T, M = T.mats, n = S.nolbu, h = S.heung, i = n.searchAt, sp = SEARCH_SPOTS[i];
  if (n.state === 'search') { n.state = 'run'; n.st = 0; }
  // 흥부가 숨어 있던 곳이면 흥부가 튀어나와 2초 멍하니 선다 (번개 잡기 기회)
  if (sp.hide != null && h.state === 'hide' && h.spot === sp.hide) {
    h.state = 'flee'; h.st = 0; h.stamina = 1; h.revealT = S.t; h.freezeT = 2;
    ev(S, 'reveal', { x: h.x, y: h.y, bySearch: true }); return;
  }
  const rare = S.treasure.includes(i) && S.round === T.rounds - 1 ? M.treasureRare : M.searchRare, r = S.rng();   // 보물 자리는 마지막 마당에만
  if (r < rare) gainMat(S, pickW(S, M.rareSplit), sp.x, S.spotY - 60, 'search');
  else if (r < rare + M.searchCommon) gainMat(S, pickW(S, M.commonSplit), sp.x, S.spotY - 60, 'search');
  else ev(S, 'searchJunk', { x: sp.x, y: S.spotY - 60, kind: S.rng() < 0.5 ? 'dust' : 'yeot' });
}

export function useItem(S, id) {
  const T = S.T, n = S.nolbu, h = S.heung, I = T.items;
  if (S.mode !== 'play' || !S.bag[id]) return false;
  if (id === 'ggultteok') {
    if (S.fx.boostT > 0 || n.state === 'work') return false;
    S.fx.boostT = I.ggulTime; T.nolbu.speed = S.fx.baseSpeed * (1 + Math.min(I.capUp, S.fx.speedUp + I.ggulBoost));
  } else if (id === 'pat') {
    if (S.ssireum) return false;
    if (!S.dok.some(d => d.state !== 'gone')) return false;
    for (const d of S.dok) if (d.state !== 'gone') { d.state = 'gone'; d.st = 0; ev(S, 'dokVanish', { x: d.x, y: d.y, pat: true }); }
  } else if (id === 'che') {   // 체: 놀부 발밑에 걸어 두면 지나가던 도깨비가 구멍을 세느라 멈춘다
    if (n.state === 'work') return false;
    S.sieves.push({ x: n.x + n.face * 60, y: n.y, used: false });
  } else if (id === 'bujeok') {
    if (S.fx.fineHalfRound === S.round) return false;
    S.fx.fineHalfRound = S.round;
  } else if (id === 'sack') {   // 우수: 흙 가마니를 터진 곳에 던져 넣는다 — 지금 나르는 한 짐을 바로 부은 셈
    const w = S.work; if (!w || !S.breaches || !w.br || w.br.plow || w.wake || !(w.phase === 'carry' || w.phase === 'write')) return false;
    if (w.phase === 'carry') { w.phase = 'write'; const b = w.br; h.x = b.x + (w.side || -1) * (T.breach.side || 175); h.y = T.groundTop + 40; h.face = -(w.side || -1); ev(S, 'carryEnd', { x: b.x, y: h.y }); }
    S.bag[id]--; S.bagUsed[id] = 1; S.stats.itemsUsed++; ev(S, 'itemUse', { id, x: n.x, y: n.y, hx: h.x, hy: h.y });
    for (let k = 0; k < I.gamaniLoads && S.work && S.work.phase === 'write'; k++) pourDone(S);
    return true;
  } else if (id === 'nureongi' || id === 'yeot' || id === 'piri') {
    if (n.state === 'work' || h.state === 'work' || h.state === 'cry') return false;
    if (h.state === 'hide') { h.state = 'flee'; h.st = 0; h.stamina = 1; h.revealT = S.t; ev(S, 'reveal', { x: h.x, y: h.y, byItem: id }); }
    else if (h.state === 'wander') { h.state = 'flee'; h.st = 0; h.revealT = S.t; }
    h.freezeT = id === 'nureongi' ? I.nureongiFreeze : I.yeotFreeze;
  } else return false;
  S.bag[id]--; S.bagUsed[id] = 1; S.stats.itemsUsed++;
  ev(S, 'itemUse', { id, x: n.x, y: n.y, hx: h.x, hy: h.y });
  return true;
}

function stepMats(S, dt, elapsed) {
  const T = S.T, M = T.mats, n = S.nolbu;
  if (S.fx.boostT > 0) { S.fx.boostT -= dt; if (S.fx.boostT <= 0) { T.nolbu.speed = S.fx.baseSpeed * (1 + S.fx.speedUp); ev(S, 'boostEnd'); } }
  if (n.state === 'run' || n.state === 'dive') {
    for (let i = S.sparks.length - 1; i >= 0; i--) {
      const c = S.sparks[i];
      if (Math.abs(c.x - n.x) < PICK.sparkX && Math.abs(c.y - n.y) < PICK.sparkY) { S.sparks.splice(i, 1); gainMat(S, c.k, c.x, c.y - 60, 'spark'); if (M.sparkleRespawn > 0) S.sparkQueue.push(M.sparkleRespawn); }
    }
  }
  if (S.herbs && S.herbs.length && (n.state === 'run' || n.state === 'dive')) {   // 우수: 논두렁 냉이·달래는 지나가면 저절로 캔다
    for (let i = S.herbs.length - 1; i >= 0; i--) { const c = S.herbs[i]; if (Math.abs(c.x - n.x) < PICK.sparkX && Math.abs(c.y - n.y) < PICK.sparkY) { S.herbs.splice(i, 1); if (c.k === 'kkachibap') { const pen = Math.min(S.nolbuPay || 0, T.kkachi.pen); S.purse -= pen; S.nolbuPay -= pen; S.stats.kkachi = (S.stats.kkachi || 0) + 1; ev(S, 'kkachiTaken', { x: c.x, y: c.y, pen }); continue; } const hv = T.herb ? T.herb.val : T.breach.herbVal; S.purse += hv; S.nolbuPay += hv; S.stats.herbs = (S.stats.herbs || 0) + 1; gainMat(S, c.k, c.x, c.y - 60, 'herb'); } }
  }
  for (let i = S.sparkQueue.length - 1; i >= 0; i--) { S.sparkQueue[i] -= dt; if (S.sparkQueue[i] <= 0) { S.sparkQueue.splice(i, 1); S.sparks.push(randSpark(S)); } }
  // 제비가 하늘을 지나간다: 밑으로 달리면 깃털이 떨어질 때가 있다
  const plan = S.swallowPlan.find(p => p.round === S.round && !p.done && elapsed >= p.at);
  if (plan && !S.swallow) { plan.done = true; const dir = S.rng() < 0.5 ? 1 : -1; S.swallow = { x: n.x - dir * 900, y: 0, dir, t: 0, rolled: false }; ev(S, 'swallow', { dir }); }
  if (S.swallow) {
    const w = S.swallow; w.t += dt; w.x += w.dir * 320 * dt;
    if (!w.rolled && n.moving && Math.abs(w.x - n.x) < 70) { w.rolled = true; if (S.rng() < M.featherChance) gainMat(S, 'feather', n.x, n.y - 260, 'swallow'); else ev(S, 'swallowMiss', { x: n.x, y: n.y }); }
    if (w.t > 7) S.swallow = null;
  }
}

function stepBak(S, dt, input) {
  const b = S.bak, T = S.T;
  b.t += dt;
  if (!b.done) {
    if (input.tap) { b.taps++; ev(S, 'saw'); }
    if (b.taps >= T.bak.taps || b.t >= T.bak.time + 2) {
      b.done = true; b.t = 0;
      const pGold = clamp(0.45 + 0.12 * S.goalsMet - 0.15 * S.bursts + (b.taps >= T.bak.taps ? 0.1 : 0), 0.1, 0.9);
      const pDung = clamp(0.08 + 0.12 * Math.max(0, S.bursts - 1), 0, 0.5);
      const r = S.rng();
      if (S.useSeed || r < pGold) { b.outcome = 'gold'; b.amount = Math.max(T.bak.goldMin, Math.round(S.purse * T.bak.goldPct)); S.purse += b.amount; }
      else if (r < 1 - pDung) { b.outcome = 'rice'; b.amount = T.bak.rice; S.purse += T.bak.rice; }
      else { b.outcome = 'dung'; b.amount = Math.round(S.purse * T.bak.dungPct); S.purse -= b.amount; }
      ev(S, 'bakOpen', { outcome: b.outcome, amount: b.amount });
    }
  } else if (b.t > 3.0 && (input.start || b.t > (b.outcome === 'gold' ? 10 : 7))) {
    if (S.fx && S.fx.bokjori) { const add = Math.round(S.purse * T.items.bokjori); S.purse += add; ev(S, 'bokjori', { add }); }
    const pct = (S.yardDone || 0) / T.orders.slice(0, T.rounds).reduce((a, b) => a + b, 0), stars = T.starPct.filter(v => pct >= v - 1e-9).length;   // 별: 세 마당에서 채운 비율 100% 셋 · 80% 둘 · 60% 하나
    const starBonus = T.starBonus[stars] || 0;   // 별마다 흥부 몫에 덤(냥)
    const nolbuPay = Math.max(0, Math.min(S.purse, Math.round(S.nolbuPay || 0)));   // 놀부 몫(닢): 보너스 타임 엽전·주운 엽전·마당 목표 보너스 — 아이템을 산다
    const heungbuShare = Math.floor((S.purse - nolbuPay) / NUM.unit.punPerYang) + starBonus;   // 흥부 몫(냥): 일감을 해서 번 돈 (닢 ÷ 100, 나머지 버림)
    S.result = { jipsin: S.jipsin || 0, dokMat: S.dokMat || 0, own: S.own || {}, purse: S.purse, stars, starBonus, pct, heungbuShare, nolbuPay, selfSheets: S.stats.selfSheets, quizRight: S.stats.quizRight, quizAsked: S.stats.quizAsked, trail: S.stats.trail, sheets: S.totalSheets, bursts: S.bursts, catches: S.catches, wallCatch: S.stats.wallCatch || 0, carries: S.stats.carries || 0, carryLost: S.stats.carryLost || 0, goals: S.goalsMet, bak: b.outcome, rng: S.rng(), thrown: S.stats.thrown, ground: S.stats.ground, bigBanks: S.stats.bigBanks, fast: S.stats.fast, mats: { ...S.mats }, searches: S.stats.searches, itemsUsed: S.stats.itemsUsed, bag: S.bagList, bagLeft: { ...Object.fromEntries(Object.entries(S.bag).map(([k, v]) => [k, S.own && S.own[k] ? v : S.bagUsed[k] ? 0 : v])), dotori: S.fx ? S.fx.dotori : 0 }, bonks: S.stats.bonks, ssWin: S.stats.ssireumWin || 0, jumps: S.stats.jumps || 0, jumpOver: S.stats.jumpOver || 0, ssLose: S.stats.ssireumLose || 0, hides: S.stats.hides || 0, misses: S.stats.misses, escapes: S.stats.escapes, mukLeft: Math.max(0, S.nolbu.muk - 1), herbs: S.stats.herbs || 0, fixed: S.stats.fixed || 0, holes: S.stats.holes || 0, frogOver: S.stats.frogOver || 0, frogBump: S.stats.frogBump || 0, fed: S.stats.fed || 0, winds: S.stats.winds || 0, slides: S.stats.slides || 0, slideCatch: S.stats.slideCatch || 0, heungSlip: S.stats.heungSlip || 0 };
    S.mode = 'result'; S.modeT = 0; ev(S, 'result', S.result);
  }
}

// 뒤지기는 저절로: 흥부를 찾는 중(숨음·숨으러 감)에 뒤질 곳 바로 앞을 지나가면 뒤진다. 도깨비가 쫓아오면 안 뒤진다(그땐 숨기).
export function autoSearch(S) {   // 지나가면 저절로 뒤질 곳 (횟수·도깨비 제한 없음, 멈추지 않음)
  const n = S.nolbu;
  if (n.state !== 'run') return -1;
  let best = -1, bd = PICK.searchX;
  SEARCH_SPOTS.forEach((sp, i) => { const d = Math.abs(sp.x + 20 - n.x); if (d < bd && !S.searched.has(i) && Math.abs(n.y - (S.spotY + 30)) < 150) { bd = d; best = i; } });
  return best;
}

// 서당 퀴즈: 마당 사이에 훈장님이 입춘 문제를 낸다 (그림·낱말 세 개 중 하나)
export const QUIZ = [
  { q: '입춘에 대문에 붙이는 글은?', a: ['입춘대길', '만사형통', '개업축하'], ok: 0, tip: '입춘대길(立春大吉) — 봄이 오니 크게 길하라' },
  { q: '입춘은 어느 계절의 시작일까?', a: ['여름', '봄', '겨울'], ok: 1, tip: '입춘(立春)은 봄이 들어서는 날, 24절기의 첫째' },
  { q: '立 은 무슨 뜻일까?', a: ['서다', '물', '불'], ok: 0, tip: '立(설 립) — 봄이 들어선다' },
  { q: '입춘첩은 무엇으로 쓸까?', a: ['붓과 먹', '연필', '물감'], ok: 0, tip: '붓·먹·한지로 정성껏 쓴다' },
  { q: '입춘 무렵 먹는 매운 나물 다섯 가지는?', a: ['오곡밥', '오신채', '송편'], ok: 1, tip: '오신채 — 봄 기운을 깨우는 매운 나물' },
  { q: '입춘은 양력으로 언제쯤일까?', a: ['2월 4일 무렵', '5월 5일', '8월 15일'], ok: 0, tip: '해마다 2월 4일 무렵' },
];
let lastQuizOk = -1;   // 바로 앞 문제의 정답 자리
function startQuiz(S) {
  const T = S.T; S.stats.quizAsked++;
  const used = S.quizUsed || (S.quizUsed = []);
  const left = QUIZ.map((_, i) => i).filter(i => !used.includes(i));
  const i = left[Math.floor(S.rng() * left.length)]; used.push(i);
  // 보기는 낼 때마다 섞는다(문제 적은 순서대로면 정답이 거의 늘 1번이다). 앞 문제와 같은 번호가 이어지지 않게
  const q = QUIZ[i], wrong = [0, 1, 2].filter(k => k !== q.ok); if (S.rng() < 0.5) wrong.reverse();
  let ok = Math.floor(S.rng() * 3); if (ok === lastQuizOk) ok = (ok + 1 + Math.floor(S.rng() * 2)) % 3; lastQuizOk = ok; const a = []; for (let k = 0; k < 3; k++) a.push(q.a[k === ok ? q.ok : wrong.shift()]);
  S.quiz = { i, t: 0, pick: null, done: false, ...q, a, ok };
  S.mode = 'quiz'; S.modeT = 0; ev(S, 'quizStart', { i });
}
function stepQuiz(S, dt, input) {
  const T = S.T, Q = S.quiz; Q.t += dt;
  if (!Q.done) {
    if (input.quiz != null && Q.t > 0.4) { Q.pick = input.quiz; Q.done = true; Q.t = 0; const right = Q.pick === Q.ok; if (right) { S.stats.quizRight++; S.purse += T.quiz.reward; } ev(S, 'quizAnswer', { right, reward: right ? T.quiz.reward : 0 }); }
    else if (Q.t > T.quiz.time) { Q.done = true; Q.t = 0; ev(S, 'quizAnswer', { right: false, timeout: true, reward: 0 }); }
  } else if (Q.t > 2.2 || (input.start && Q.t > 0.8)) { S.quiz = null; S.quizDone = true; S.mode = 'roundEnd'; S.modeT = 99; }
}
