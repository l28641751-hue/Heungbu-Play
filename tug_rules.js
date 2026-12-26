// 정월대보름 이벤트 「줄다리기」 — 규칙만(그리기 없음). 브라우저와 node 시뮬레이션이 같은 파일을 쓴다.
// 줄 자리 pos: 0 = 한가운데, +1 = 아랫마을(흥부네)이 다 끌어옴, -1 = 윗마을(놀부네)이 다 끌어감. 세 판 가운데 두 판을 먼저 이기면 끝
export const NEED = 2, ROUND_T = 26, WIN = 0.16;          // 이길 판 수, 한 판 시간(초), 장단에 맞은 것으로 보는 폭(초)
export const P = { base: 0.14, combo: 0.035, cap: 8, band: 0.45, myBand: 0.25, moodLo: 0.6, moodW: 0.8, bad: 0.012 };   // 시험하며 맞춘 값
export const FOE = { easy: 0.115, normal: 0.13, hard: 0.145 };   // 윗마을이 한 박에 끄는 양
const MULT = { norm: 1, warn: 1, surge: 1.9, tired: 0.25 };

export function newGame(level = 'normal', rnd = Math.random) {
  const G = { t: 0, level, rnd, round: 0, wins: { me: 0, foe: 0 }, phase: 'count', pt: 0, pos: 0, rt: 0, beat: 0, beatN: 0, beatLen: 0.62, hit: -1, combo: 0, best: 0, miss: 0, good: 0, taps: 0, fall: 0, foe: 'norm', foeN: 5, foeFall: 0, mood: 1, winner: null, over: false, ev: [] };
  return G;
}
const ev = (G, n, d = {}) => G.ev.push({ n, ...d });
function startRound(G) { G.round++; G.phase = 'count'; G.pt = 0; G.pos = 0; G.rt = 0; G.beat = 0; G.beatN = 0; G.hit = -1; G.combo = 0; G.miss = 0; G.fall = 0; G.foe = 'norm'; G.foeN = 4 + Math.floor(G.rnd() * 3); G.foeFall = 0; G.mood = P.moodLo + G.rnd() * P.moodW; ev(G, 'ready', { r: G.round }); }
function endRound(G, s) {
  G.wins[s]++; G.phase = 'rest'; G.pt = 0; ev(G, 'round', { s, r: G.round });
  if (G.wins[s] >= NEED) { G.over = true; G.winner = s; G.phase = 'over'; ev(G, 'win', { s }); }
}
function foeBeat(G) {                       // 윗마을: 보통 → (예고) → 몰아 당기기 → 숨 고르기를 되풀이한다
  if (G.foeFall > 0) return;
  // 지는 쪽이 악을 쓴다: 윗마을은 끌려갈수록 세게, 끌어갈수록 느슨하게 당긴다(끝까지 엎치락뒤치락)
  G.pos -= FOE[G.level] * MULT[G.foe] * G.mood * (1 + G.pos * P.band) * (0.75 + G.rnd() * 0.5); ev(G, 'foePull', { k: G.foe });
  if (--G.foeN > 0) return;
  if (G.foe === 'norm') { G.foe = 'warn'; G.foeN = 1; ev(G, 'warn'); }
  else if (G.foe === 'warn') { G.foe = 'surge'; G.foeN = 3; ev(G, 'surge'); }
  else if (G.foe === 'surge') { G.foe = 'tired'; G.foeN = 3; if (G.rnd() < 0.3) { G.foeFall = 1.6; G.foeN = 4; ev(G, 'foeFall'); } else ev(G, 'tired'); }
  else { G.foe = 'norm'; G.foeN = 4 + Math.floor(G.rnd() * 3); }
}
export function step(G, dt) {
  G.t += dt; G.pt += dt; if (G.over) return;
  if (G.phase === 'count') { if (G.pt >= 2.4) { G.phase = 'play'; G.pt = 0; ev(G, 'go'); } return; }
  if (G.phase === 'rest') { if (G.pt >= 2.6) startRound(G); return; }
  G.rt += dt; G.fall = Math.max(0, G.fall - dt); G.foeFall = Math.max(0, G.foeFall - dt);
  G.beatLen = 0.62 - 0.12 * Math.min(1, G.rt / ROUND_T); G.beat += dt;
  if (G.beat >= G.beatLen) { G.beat -= G.beatLen; G.beatN++; ev(G, 'beat', { k: G.beatN }); if (G.hit < G.beatN - 2 && G.combo) { G.combo = 0; ev(G, 'drop'); } foeBeat(G); }
  if (G.pos >= 1) endRound(G, 'me'); else if (G.pos <= -1) endRound(G, 'foe'); else if (G.rt >= ROUND_T) { ev(G, 'time'); endRound(G, G.pos >= 0 ? 'me' : 'foe'); }
}
export function tap(G) {                    // 영차! 북 장단에 맞으면 당겨지고, 어긋나면 미끄러진다
  if (G.over || G.phase !== 'play' || G.fall > 0) return;
  G.taps++; const near = G.beat < G.beatLen / 2 ? G.beatN : G.beatN + 1, d = G.beat < G.beatLen / 2 ? G.beat : G.beat - G.beatLen;
  if (Math.abs(d) <= WIN && G.hit !== near) {
    G.hit = near; G.combo++; G.best = Math.max(G.best, G.combo); G.good++; G.miss = 0;
    const pull = P.base * (1 + Math.min(G.combo, P.cap) * P.combo) * (1 - G.pos * P.myBand); G.pos += pull; ev(G, 'good', { c: G.combo, pull });
  } else {
    G.combo = 0; G.miss++; G.pos -= P.bad; ev(G, 'bad', { early: d < 0 });
    if (G.miss >= 3) { G.miss = 0; G.fall = 1.4; ev(G, 'fall'); }                   // 세 번 내리 어긋나면 엉덩방아
  }
}
export function init(G) { startRound(G); return G; }
