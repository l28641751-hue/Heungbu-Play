// 설날 이벤트 「가족 윷놀이」 — 규칙만(그리기 없음). 브라우저와 node 시뮬레이션이 같은 파일을 쓴다.
// 말은 두 집 아이 넷씩이다. 넷이 먼저 모두 돌아오는 집이 이긴다(2026-12-27 아강님)
// 한 바퀴 돌아 참먹이(출발한 자리)에 닿으면 그 자리에서 바로 난다: 지나가도 난다. 닿은 채 한 걸음을 더 기다리면 다 끝났는데 안 끝난 것으로 보인다(12-27)
// 말판 자리: 0 = 아직 안 나온 말, 1~19 바깥 길, 21·22 = 모에서 꺾는 길, 23 = 방(한가운데),
//            24·25 = 방에서 찌모로, 26·27 = 뒷모에서 꺾는 길, 28·29 = 방에서 참먹이로, 99 = 돌아온 말
export const NAME = ['', '도', '개', '걸', '윷', '모'];
export const PCS = 4;                       // 한 집의 말 수
export const SIDE = { me: '놀부네', foe: '흥부네' };

function next(c, prev, first) {
  if (first) { if (c === 5) return 21; if (c === 10) return 26; if (c === 23) return 28; }
  if (c < 19) return c + 1; if (c === 19) return 99;
  return { 21: 22, 22: 23, 23: prev === 22 ? 24 : 28, 24: 25, 25: 15, 26: 27, 27: 23, 28: 29, 29: 99 }[c];
}
export function path(from, n) {             // 지나가는 자리들. 끝이 99 이면 난다
  const out = []; let c = from, prev = -1;
  for (let i = 0; i < n; i++) { const nx = next(c, prev, i === 0); out.push(nx); if (nx === 99) break; prev = c; c = nx; }
  return out;
}
// 그 자리에서 나기까지 남은 가장 짧은 걸음 수(셈하는 쪽이 쓰는 값)
const LEFT = (() => { const d = { 99: 0 }; const f = c => { if (d[c] != null) return d[c]; let best = 99; for (const nx of new Set([next(c, -1, true), next(c, -1, false), next(c, 22, false)])) if (nx != null) best = Math.min(best, 1 + f(nx)); return (d[c] = best); }; for (let c = 29; c >= 0; c--) f(c); return d; })();
export const left = c => LEFT[c];

// 도 · 개 · 걸 · 윷 · 모는 오로지 운이다(2026-12-27 아강님): 윷가락 넷이 저마다 반반으로 엎어지거나 자빠진다. 당긴 힘은 윷이 얼마나 높이 뜨는지만 바꾼다. 두 집의 운은 똑같다
// 흥부네(상대)가 아무 말이나 옮기는 비율(수준마다)
const DULL = { easy: .6, normal: .3, hard: 0 };

export function newGame(level = 'normal', rnd = Math.random) {
  const mk = s => Array.from({ length: PCS }, (_, i) => ({ s, i, pos: 0 }));
  return { t: 0, level, rnd, turn: 'me', phase: 'aim', pt: 0, pow: 0, dir: 1, moves: [], bonus: 0, pcs: { me: mk('me'), foe: mk('foe') }, last: null, anim: null, foeAt: 1.1, foePow: null, winner: null, over: false, ev: [], throws: { me: 0, foe: 0 }, caught: { me: 0, foe: 0 }, turns: 0 };
}
const ev = (G, n, d = {}) => G.ev.push({ n, ...d });
const other = s => s === 'me' ? 'foe' : 'me';
export const outs = (G, s) => G.pcs[s].filter(p => p.pos === 99).length;
// 지금 움직일 수 있는 묶음들: 업힌 말은 함께 간다. 안 나온 말은 하나만
export function groups(G, s) {
  const g = [], seen = new Set();
  for (const p of G.pcs[s]) { if (p.pos === 99) continue; const k = p.pos === 0 ? 'w' : p.pos; if (seen.has(k)) continue; seen.add(k); g.push({ pos: p.pos, ids: p.pos === 0 ? [p.i] : G.pcs[s].filter(q => q.pos === p.pos).map(q => q.i) }); }
  return g;
}
export function options(G) {                // 이번 걸음(G.moves[0])으로 둘 수 있는 수
  const n = G.moves[0], s = G.turn; if (!n) return [];
  return groups(G, s).map(g => { const pa = path(g.pos, n), to = pa[pa.length - 1]; return { ...g, n, path: pa, to, hit: to === 99 ? 0 : G.pcs[other(s)].filter(q => q.pos === to).length, join: to === 99 ? 0 : G.pcs[s].filter(q => q.pos === to && !g.ids.includes(q.i)).length }; });
}

function setPhase(G, p) { G.phase = p; G.pt = 0; if (p === 'pick' && G.turn === 'me' && options(G).length > 1) ev(G, 'ask', { s: 'me' }); }   // 아이들이 손을 든다: 저요!
function startAim(G) { setPhase(G, 'aim'); G.pow = 0; G.dir = 1; if (G.turn === 'foe') { G.foeAt = 0.55 + G.rnd() * 0.5; G.foePow = .3 + G.rnd() * .7; } }
function endTurn(G) { G.turn = other(G.turn); G.turns++; G.moves = []; G.bonus = 0; ev(G, 'turn', { s: G.turn }); startAim(G); }
function afterMove(G) {
  if (G.pcs[G.turn].every(p => p.pos === 99)) { G.over = true; G.winner = G.turn; setPhase(G, 'over'); ev(G, 'win', { s: G.turn }); return; }
  if (G.moves.length) { setPhase(G, 'pick'); return; }
  if (G.bonus > 0) { G.bonus--; ev(G, 'again', { s: G.turn, why: 'catch' }); startAim(G); return; }
  endTurn(G);
}

export function throwYut(G, pow) {          // 힘(0~1)으로 윷을 던진다
  if (G.phase !== 'aim' || G.over) return;
  const s = G.turn, st = [0, 1, 2, 3].map(() => G.rnd() < .5), belly = st.filter(x => x).length, res = belly || 5; G.throws[s]++;   // 배(평평한 쪽)가 위로 온 수 = 도1 개2 걸3 윷4, 넷 다 엎어지면 모
  G.last = { s, res, pow, sticks: st }; setPhase(G, 'fly'); ev(G, 'throw', { s, res, sticks: st });
}
export function choose(G, k) {              // 묶음 k 를 이번 걸음만큼 옮긴다
  if (G.phase !== 'pick') return; const o = options(G)[k]; if (!o) return;
  G.moves.shift(); G.anim = { s: G.turn, ids: o.ids, from: o.pos, path: o.path, k: 0, t: 0, n: o.n }; setPhase(G, 'move'); ev(G, 'go', { s: G.turn, o });
}
// 흥부네(상대)가 수를 고른다: 잡기 > 나기 > 지름길 > 업기 > 많이 남은 말
export function think(G) {
  const os = options(G), foe = G.pcs[other(G.turn)]; if (G.turn === 'foe' && G.rnd() < DULL[G.level]) return Math.floor(G.rnd() * os.length); let best = 0, top = -1e9;
  os.forEach((o, i) => { let v = G.rnd() * 6; if (o.to === 99) v += 55 * o.ids.length; else { v += o.hit * 90 + o.join * 14 + (o.to === 5 || o.to === 10 ? 22 : 0) + (o.to === 23 ? 28 : 0) + (left(o.pos) - left(o.to)) * 2 * o.ids.length;
      for (const q of foe) if (q.pos > 0 && q.pos < 99) for (let n = 1; n <= 3; n++) { const pa = path(q.pos, n); if (pa[pa.length - 1] === o.to) v -= 9 * o.ids.length; } }   // 바로 뒤에 상대 말이 있으면 잡히기 쉽다
    if (v > top) { top = v; best = i; } });
  return best;
}

export const FLY = 1.3, HOP = 0.19, CATCH = 1.0;   // 윷이 날아가 멎는 시간, 아이가 한 칸 뛰는 시간, 잡힌 아이가 엎어지는 것을 보는 시간
export function step(G, dt) {
  G.t += dt; G.pt += dt; if (G.over) return;
  if (G.phase === 'aim') {
    if (G.turn === 'foe' && G.pt >= G.foeAt) throwYut(G, G.foePow);
  } else if (G.phase === 'fly') {
    if (G.pt < FLY) return; const { res } = G.last;
    G.moves.push(res);
    if (res >= 4) { ev(G, 'again', { s: G.turn, why: NAME[res] }); startAim(G); } else setPhase(G, 'pick');
  } else if (G.phase === 'pick') {
    const os = options(G);
    if (os.length === 1 && G.pt > 0.25) choose(G, 0);                      // 둘 수가 하나뿐이면 바로 둔다
    else if (G.turn === 'foe' && G.pt > 0.5) choose(G, think(G));
  } else if (G.phase === 'move') {
    const a = G.anim; a.t += dt;
    while (a.t >= HOP && a.k < a.path.length) { a.t -= HOP; const to = a.path[a.k++]; for (const i of a.ids) G.pcs[a.s][i].pos = to; ev(G, 'hop', { s: a.s, to, ids: a.ids, k: a.k, lastHop: a.k === a.path.length }); }
    if (a.k < a.path.length) return;
    const to = a.path[a.path.length - 1], s = a.s;
    if (!a.done) {                                                         // 다 뛰었다: 그 자리에 상대 아이가 있으면 잡는다
      a.done = true; const h = to === 99 ? [] : G.pcs[other(s)].filter(q => q.pos === to); a.hit = h.length;
      if (h.length) { for (const q of h) q.pos = 0; G.caught[s] += h.length; G.bonus++; ev(G, 'catch', { s, k: h.length, at: to, ids: h.map(q => q.i) }); }
    }
    if (a.t < (a.hit ? CATCH : 0.12)) return;
    G.anim = null;
    if (to === 99) ev(G, 'home', { s, k: a.ids.length });
    else if (!a.hit && G.pcs[s].filter(q => q.pos === to).length > a.ids.length) ev(G, 'join', { s, at: to });
    afterMove(G);
  }
}
// 내가 던진다(당긴 힘) · 옮길 아이를 고른다(묶음 번호)
export function toss(G, pow) { if (!G.over && G.turn === 'me' && G.phase === 'aim' && G.pt > 0.1) throwYut(G, pow); }
export function pickKid(G, k) { if (!G.over && G.turn === 'me' && G.phase === 'pick') choose(G, k); }
