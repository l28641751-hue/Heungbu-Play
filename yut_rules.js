// 설날 이벤트 「두 집 윷놀이」 — 규칙만(그리기 없음). 브라우저와 node 시뮬레이션이 같은 파일을 쓴다.
// 말판 자리: 0 = 아직 안 나온 말, 1~19 바깥 길, 20 = 참먹이(한 바퀴 돈 자리), 21·22 = 모에서 꺾는 길, 23 = 방(한가운데),
//            24·25 = 방에서 찌모로, 26·27 = 뒷모에서 꺾는 길, 28·29 = 방에서 참먹이로, 99 = 난 말
export const NAME = ['', '도', '개', '걸', '윷', '모'];
export const PCS = 2;                       // 한 집의 말 수
export const SIDE = { me: '흥부네', foe: '놀부네' };

function next(c, prev, first) {
  if (c === 20) return 99;
  if (first) { if (c === 5) return 21; if (c === 10) return 26; if (c === 23) return 28; }
  if (c < 20) return c + 1;
  return { 21: 22, 22: 23, 23: prev === 22 ? 24 : 28, 24: 25, 25: 15, 26: 27, 27: 23, 28: 29, 29: 20 }[c];
}
export function path(from, n) {             // 지나가는 자리들. 끝이 99 이면 난다
  const out = []; let c = from, prev = -1;
  for (let i = 0; i < n; i++) { const nx = next(c, prev, i === 0); out.push(nx); if (nx === 99) break; prev = c; c = nx; }
  return out;
}
// 그 자리에서 나기까지 남은 가장 짧은 걸음 수(셈하는 쪽이 쓰는 값)
const LEFT = (() => { const d = { 99: 0 }; const f = c => { if (d[c] != null) return d[c]; let best = 99; for (const nx of new Set([next(c, -1, true), next(c, -1, false), next(c, 22, false)])) if (nx != null) best = Math.min(best, 1 + f(nx)); return (d[c] = best); }; for (let c = 29; c >= 0; c--) f(c); return d; })();
export const left = c => LEFT[c];

// 힘 막대: 0~1 을 오간다. 알맞은 힘(SWEET)에 던지면 윷 · 모가 잘 나오고, 너무 세면 윷이 멍석 밖으로 나가 낙이다
export const SWEET = [0.6, 0.82], OVER = 0.93, WEAK = 0.28;
const ODDS = { sweet: [.12, .29, .30, .17, .12], ok: [.20, .36, .28, .11, .05], weak: [.40, .37, .17, .05, .01] };
export const zone = p => p >= OVER ? 'nak' : p >= SWEET[0] && p <= SWEET[1] ? 'sweet' : p < WEAK ? 'weak' : 'ok';
// 놀부네가 던지는 솜씨(수준마다): [알맞게, 보통, 약하게, 낙]
const FOE = { easy: [.12, .58, .2, .1], normal: [.2, .56, .16, .08], hard: [.34, .5, .11, .05] };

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
  return groups(G, s).map(g => { const pa = path(g.pos, n), to = pa[pa.length - 1]; return { ...g, n, path: pa, to, hit: to === 99 ? 0 : G.pcs[other(s)].filter(q => q.pos === to || (to === 20 && q.pos === 20)).length, join: to === 99 ? 0 : G.pcs[s].filter(q => q.pos === to && !g.ids.includes(q.i)).length }; });
}

function setPhase(G, p) { G.phase = p; G.pt = 0; }
function startAim(G) { setPhase(G, 'aim'); G.pow = 0; G.dir = 1; if (G.turn === 'foe') { G.foeAt = 0.9 + G.rnd() * 0.7; const w = FOE[G.level]; let k = G.rnd(), z = 0; while (z < 3 && k > w[z]) k -= w[z++]; G.foePow = [0.7, 0.45, 0.15, 0.97][z]; } }
function endTurn(G) { G.turn = other(G.turn); G.turns++; G.moves = []; G.bonus = 0; ev(G, 'turn', { s: G.turn }); startAim(G); }
function afterMove(G) {
  if (G.pcs[G.turn].every(p => p.pos === 99)) { G.over = true; G.winner = G.turn; setPhase(G, 'over'); ev(G, 'win', { s: G.turn }); return; }
  if (G.moves.length) { setPhase(G, 'pick'); return; }
  if (G.bonus > 0) { G.bonus--; ev(G, 'again', { s: G.turn, why: 'catch' }); startAim(G); return; }
  endTurn(G);
}

export function throwYut(G, pow) {          // 힘(0~1)으로 윷을 던진다
  if (G.phase !== 'aim' || G.over) return;
  const z = zone(pow), s = G.turn; G.throws[s]++;
  let res = 0;
  if (z !== 'nak') { let k = G.rnd(); const o = ODDS[z]; res = 1; while (res < 5 && k > o[res - 1]) k -= o[res++ - 1]; }
  // 윷가락 넷: 배(평평한 쪽)가 위로 온 수 = 도1 개2 걸3 윷4, 모는 넷 다 등
  const belly = res === 5 ? 0 : res, st = [0, 1, 2, 3].map(i => i < belly); for (let i = 3; i > 0; i--) { const j = Math.floor(G.rnd() * (i + 1)); [st[i], st[j]] = [st[j], st[i]]; }
  G.last = { s, res, z, pow, sticks: st }; setPhase(G, 'fly'); ev(G, 'throw', { s, res, z, sticks: st });
}
export function choose(G, k) {              // 묶음 k 를 이번 걸음만큼 옮긴다
  if (G.phase !== 'pick') return; const o = options(G)[k]; if (!o) return;
  G.moves.shift(); G.anim = { s: G.turn, ids: o.ids, from: o.pos, path: o.path, k: 0, t: 0, n: o.n }; setPhase(G, 'move'); ev(G, 'go', { s: G.turn, o });
}
// 놀부네가 수를 고른다: 잡기 > 나기 > 지름길 > 업기 > 많이 남은 말
export function think(G) {
  const os = options(G), foe = G.pcs[other(G.turn)]; let best = 0, top = -1e9;
  os.forEach((o, i) => { let v = G.rnd() * 6; if (o.to === 99) v += 55 * o.ids.length; else { v += o.hit * 90 + o.join * 14 + (o.to === 5 || o.to === 10 ? 22 : 0) + (o.to === 23 ? 28 : 0) + (left(o.pos) - left(o.to)) * 2 * o.ids.length;
      for (const q of foe) if (q.pos > 0 && q.pos < 99) for (let n = 1; n <= 3; n++) { const pa = path(q.pos, n); if (pa[pa.length - 1] === o.to) v -= 9 * o.ids.length; } }   // 바로 뒤에 상대 말이 있으면 잡히기 쉽다
    if (v > top) { top = v; best = i; } });
  return best;
}

export const FLY = 1.55, HOP = 0.2;        // 윷이 날아가 멎는 시간, 말이 한 칸 뛰는 시간
export function step(G, dt) {
  G.t += dt; G.pt += dt; if (G.over) return;
  if (G.phase === 'aim') {
    G.pow += G.dir * dt * 1.45; if (G.pow >= 1) { G.pow = 1; G.dir = -1; } else if (G.pow <= 0) { G.pow = 0; G.dir = 1; }
    if (G.turn === 'foe' && G.pt >= G.foeAt) throwYut(G, G.foePow);
  } else if (G.phase === 'fly') {
    if (G.pt < FLY) return; const { res } = G.last;
    if (!res) { ev(G, 'nak', { s: G.turn }); if (G.moves.length) setPhase(G, 'pick'); else endTurn(G); return; }
    G.moves.push(res);
    if (res >= 4) { ev(G, 'again', { s: G.turn, why: NAME[res] }); startAim(G); } else setPhase(G, 'pick');
  } else if (G.phase === 'pick') {
    const os = options(G);
    if (os.length === 1 && G.pt > 0.25) choose(G, 0);                      // 둘 수가 하나뿐이면 바로 둔다
    else if (G.turn === 'foe' && G.pt > 0.7) choose(G, think(G));
  } else if (G.phase === 'move') {
    const a = G.anim; a.t += dt;
    while (a.t >= HOP && a.k < a.path.length) { a.t -= HOP; const to = a.path[a.k++]; for (const i of a.ids) G.pcs[a.s][i].pos = to; ev(G, 'hop', { s: a.s, to, ids: a.ids, k: a.k, lastHop: a.k === a.path.length }); }
    if (a.k < a.path.length || a.t < 0.12) return;
    const to = a.path[a.path.length - 1], s = a.s; G.anim = null;
    if (to === 99) ev(G, 'home', { s, k: a.ids.length });
    else {
      const hit = G.pcs[other(s)].filter(q => q.pos === to);
      if (hit.length) { for (const q of hit) q.pos = 0; G.caught[s] += hit.length; G.bonus++; ev(G, 'catch', { s, k: hit.length, at: to }); }
      else if (G.pcs[s].filter(q => q.pos === to).length > a.ids.length) ev(G, 'join', { s, at: to });
    }
    afterMove(G);
  }
}
// 내가 누른다: 던질 때는 힘 막대를 멈추고, 고를 때는 묶음 번호를 준다
export function press(G, k) { if (G.over || G.turn !== 'me') return; if (G.phase === 'aim' && G.pt > 0.15) throwYut(G, G.pow); else if (G.phase === 'pick' && k != null) choose(G, k); }
