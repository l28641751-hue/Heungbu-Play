// 대서 이벤트 「씨암탉 열 마리 먼저 잡기」 — 규칙만(그리기 없음). 화면 hen.js · 자동 시험 tools/sim_hen.mjs · 시험판 tools/trial/hen 이 같은 파일을 쓴다. 2026-12-28 아강님
// 길이: m, 시간: 초. x = 길 좌우(-3~3), z = 앞쪽. 놀부(me)와 흥부(foe)는 똑같은 몸 규칙을 쓰고, 조작 {mx, go, dive, jump}만 다르게 받는다.
export const GOAL = 10, TIME = 100, HALF = 2.8, STEP = 1 / 60;
// 질주(go 1): dash배 빠르고 좌우가 둔해지며 낮은 것에 걸려도 크게 넘어진다. 숨은 breath초, 다 쓰면 다시 찰 때까지(rest초의 60%) 못 달린다. 살금(go -1): 닭보다 느려 지나친 닭이 따라 나온다
export const K = { dash: 1.2, dashSide: .6, breath: 2.5, rest: 4, slow: 3.2, run: 7, side: 5.2, henMin: 3.9, henMax: 4.9, flock: 7, diveT: .46, missT: .85, catchT: .22, fallT: 1.15, trip: .6, see: 3.4 };
export const FOE = { easy: { react: .62, miss: .62, clumsy: .58, aim: .7 }, normal: { react: .45, miss: .43, clumsy: .48, aim: .54 }, hard: { react: .34, miss: .3, clumsy: .34, aim: .36 } };
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ab = Math.abs;
const man = (id, x, z) => ({ id, x, z, y: 0, vy: 0, v: 0, vx: 0, st: 'run', t: 0, n: 0, safe: 0, blind: 0, hop: 0, diveX: 0, got: null, falls: 0, tries: 0, k: {}, air: 1, puff: false, dash: false, slow: false });
// 길에 있을 만한 것만 놓는다(2026-12-28 아강님). 낮은 것은 뛰어넘고(돌부리 · 떨어진 통나무 · 볏단), 큰 것은 비켜 간다. w = 부딪히는 반너비 m
export const LOW = { rock: 1, log: 1.05, sheaf: 1 }, HIGH = { cart: .7, onggi: .6, yeot: .62, stall: .55, cow: .7, sack: .55, man: .34 };
const pickOb = (G, low) => { const T = low ? LOW : HIGH, L = Object.keys(T).filter(k => k !== G.lastOb), k = L[G.rnd() * L.length | 0]; G.lastOb = k; return { k, w: T[k] }; };
export function newGame(level = 'normal', rnd = Math.random) {
  const G = { rnd, level, t: 0, clock: TIME, over: false, win: null, fin: false, extra: false, hens: [], obs: [], fly: [], mel: [], pud: [], cock: null, ev: [], nextObs: 22, nextCha: 9, lastCha: '', hid: 0 };
  G.me = man('me', -.9, 0); G.foe = man('foe', 1.2, 2.2);
  for (let i = 0; i < K.flock; i++) hen(G, 7 + i * 3.2);
  return G;
}
const ev = (G, n, d = {}) => G.ev.push({ n, ...d });
const pace = r => K.henMin + r() * (K.henMax - K.henMin);   // 닭의 평소 빠르기. 사람(7)보다 늘 느려야 따라잡는다
function hen(G, ahead, o = {}) {
  const r = G.rnd, lead = Math.max(G.me.z, G.foe.z); let kind = o.kind ?? (G.t < 14 ? 0 : [0, 0, 1, 2][r() * 4 | 0]); if (G.fin) kind = 3;
  const h = { id: ++G.hid, kind, x: o.x ?? (r() * 2 - 1) * 2.2, z: o.z ?? lead + ahead, y: 0, vy: 0, v: kind === 3 ? 5.6 : pace(r), st: 'run', t: r() * .6, sig: 0, tx: 0, cd: .3 + r(), out: 0, born: G.t }; h.tx = h.x; G.hens.push(h); return h;
}
export function drop(G, p) {                       // 넘어지면 잡은 닭 한 마리가 달아난다. 빠른 것은 처음 1.2초(out)뿐이고 그 뒤로는 평소 빠르기
  if (p.n > 0) { p.n--; const h = hen(G, 0, { x: cl(p.x + (G.rnd() - .5), -2.4, 2.4), z: p.z + 1.6, kind: 0 }); h.out = 1.2; h.cd = 1.4; ev(G, 'lost', { p }); }
}
function fall(G, p, why) { if (p.safe > 0 || p.st === 'fall') return; p.st = 'fall'; p.t = 0; p.falls++; p.safe = K.fallT + 1.3; p.y = 0; p.vy = 0; ev(G, 'fall', { p, why }); drop(G, p); }
function trip(G, p, why) { if (p.safe > 0 || p.st !== 'run') return; p.st = 'trip'; p.t = 0; p.safe = K.trip + .7; ev(G, 'trip', { p, why }); }
export const free = p => p.st === 'run' && p.y <= .01;
function body(G, p, I, dt) {
  p.t += dt; p.safe = Math.max(0, p.safe - dt); p.blind = Math.max(0, p.blind - dt); p.hop = Math.max(0, p.hop - dt);
  const other = p === G.me ? G.foe : G.me; let want = K.run, mx = cl(I.mx || 0, -1, 1);
  const go = p.st === 'run' && p.blind <= 0 && p.hop <= 0 ? I.go || 0 : 0, was = p.dash; p.dash = go > 0 && !p.puff; p.slow = go < 0;
  if (p.dash) { want *= K.dash; p.air -= dt / K.breath; if (!was) ev(G, 'dash', { p }); if (p.air <= 0) { p.air = 0; p.puff = true; p.dash = false; ev(G, 'puff', { p }); } } else { p.air = Math.min(1, p.air + dt / K.rest); if (p.puff && p.air >= .6) p.puff = false; if (p.slow) want = K.slow; else if (p.puff) want *= .9; }
  if (p.k.v) want *= p.k.v; if (p.hop > 0) want = 9;
  if (p.blind > 0) { mx = mx * .45 + Math.sin(G.t * 9) * .35; want *= .86; }
  if (p.st === 'run') {
    if (I.jump && p.y <= .01) { p.vy = 5; p.y = .02; ev(G, 'jump', { p }); }
    if (I.dive) { p.st = 'dive'; p.t = 0; p.got = null; p.tries++; if (p.y <= .01) p.vy = 2.1; p.y = Math.max(p.y, .02); const h = near(G, p, K.see, 1.5); p.diveX = h ? cl((h.x - p.x) * 1.5 + (h.sig > 0 ? h.tx - h.x : 0) * .6, -2.6, 2.6) : mx * 2; ev(G, 'dive', { p }); }
  }
  if (p.st === 'dive') {
    want = 10.2; p.vx = p.diveX; if (!p.got && p.t > .06) for (const h of G.hens) { const dz = h.z - p.z; if (dz > -.5 && dz < 1.4 && ab(h.x - p.x) < .95 && ab(h.y - p.y) < .95) { take(G, p, h); break; } }
    if (p.t > K.diveT && p.y <= .01) { p.st = p.got ? 'up' : 'flat'; p.t = 0; if (!p.got) ev(G, 'miss', { p }); }
  } else if (p.st === 'up') { want = 5.5; p.vx = 0; if (p.t > K.catchT) p.st = 'run'; }
  else if (p.st === 'flat') { want = 1.2; p.vx = 0; if (p.t > K.missT) { p.st = 'run'; p.safe = Math.max(p.safe, .35); } }
  else if (p.st === 'fall') { want = p.t < .5 ? 4.5 : .4; p.vx *= .9; if (p.t > K.fallT) p.st = 'run'; }
  else if (p.st === 'trip') { want = 3.4; p.vx = Math.sin(p.t * 16) * 1.6; if (p.t > K.trip) p.st = 'run'; }
  else p.vx += (mx * K.side * (p.dash ? K.dashSide : 1) - p.vx) * Math.min(1, dt * 12);
  p.v += (want - p.v) * Math.min(1, dt * (p.st === 'run' ? 5 : 11)); p.x = cl(p.x + p.vx * dt, -HALF, HALF); p.z += p.v * dt;
  if (p.y > 0 || p.vy > 0) { p.y += p.vy * dt; p.vy -= 13 * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; } }
  const dx = p.x - other.x, dz = p.z - other.z; if (ab(dx) < .85 && ab(dz) < .8 && p === G.me) { const s = Math.sign(dx) || 1; if (!G.bump || G.t - G.bump > .7) { ev(G, 'bump', { p }); G.bump = G.t; } p.x = cl(p.x + s * 2.6 * dt, -HALF, HALF); other.x = cl(other.x - s * 2.6 * dt, -HALF, HALF); }
}
function take(G, p, h) { p.got = h; p.n++; G.hens.splice(G.hens.indexOf(h), 1); ev(G, 'catch', { p, h }); if (p.n >= GOAL || G.extra) end(G, p); }
function end(G, p) { if (G.over) return; G.over = true; G.win = p; ev(G, 'end', { p }); }
export function near(G, p, see, wide) { let b = null, bd = 9; for (const h of G.hens) { const dz = h.z - p.z; if (dz < -.3 || dz > see || ab(h.x - p.x) > wide) continue; const d = dz + ab(h.x - p.x) * .8; if (d < bd) { bd = d; b = h; } } return b; }
function hens(G, dt) {
  const men = [G.me, G.foe], back = Math.min(G.me.z, G.foe.z), lead = Math.max(G.me.z, G.foe.z);
  for (const h of G.hens) {
    h.t += dt; h.cd -= dt; h.out = Math.max(0, h.out - dt); let v = h.v, q = null, qd = 9; for (const p of men) { const dz = h.z - p.z; if (dz > -.6 && dz < 3.3 && ab(h.x - p.x) < 2.2 && dz < qd) { qd = dz; q = p; } }
    if (h.z - lead > 17 && !(G.fin && h.kind !== 3)) v = Math.min(v, 3.9); if (h.kind === 3 && h.z - lead > 5) v = 4.2; if (h.out > 0) v = 8.6;
    if (h.sig > 0) { h.sig -= dt; if (h.sig <= 0) { if (h.kind === 1) { h.vy = 4.6; h.y = .02; ev(G, 'flap', { h }); } else if (h.kind === 2) { h.st = 'back'; h.t = 0; } else ev(G, 'dodge', { h }); } }
    else if (q && h.cd <= 0 && h.st === 'run' && h.y <= 0) {                // 고개를 먼저 돌리고(예고), 그다음 튄다
      h.sig = h.kind === 3 ? .34 : .5; h.cd = h.kind === 3 ? 1.15 : 1.9 + G.rnd() * .9; const side = h.x > 1.5 ? -1 : h.x < -1.5 ? 1 : G.rnd() < .5 ? -1 : 1; h.tx = h.kind === 1 ? h.x : cl(h.x + side * (1.3 + G.rnd() * .7), -2.5, 2.5); if (h.kind === 2) h.tx = h.x; h.dir = side; ev(G, 'sig', { h });
    }
    if (h.sig <= 0) h.x += cl(h.tx - h.x, -5.4 * dt, 5.4 * dt);
    if (h.st === 'back') { v = -1.5; if (h.t > .8) { h.st = 'run'; h.cd = 2.5; } }
    if (h.y > 0) { h.y += h.vy * dt; h.vy -= 7.2 * dt; v = 7; if (h.y <= 0) { h.y = 0; h.vy = 0; } }
    if (h.kind === 0 && h.sig <= 0 && !q) h.tx = cl(h.tx + Math.sin(h.t * 1.7 + h.id) * dt * .9, -2.5, 2.5);
    h.z += v * dt;
  }
  G.hens = G.hens.filter(h => h.z > back - 3.5 && h.z < lead + 60);
  const nine = Math.max(G.me.n, G.foe.n) >= GOAL - 1; if (nine && !G.fin) { G.fin = true; ev(G, 'final'); }
  if (!nine && G.fin) { G.fin = false; G.hens = G.hens.filter(h => h.kind === 3 || h.z < lead + 22); for (const h of G.hens) if (h.kind !== 3) { h.cd = .5; h.v = pace(G.rnd); } for (let i = 0; i < 3; i++) hen(G, 7 + i * 4); }   // 넘어져 8마리로 떨어지면 다시 닭 떼
  const cnt = G.fin ? G.hens.filter(h => h.kind === 3 && h.z > lead - 1).length : G.hens.length;
  if (cnt < (G.fin ? 1 : K.flock)) hen(G, G.fin ? 9 : 9 + G.rnd() * 9);
  if (G.fin) for (const h of G.hens) if (h.kind !== 3) { h.v = 13; h.cd = 9; }   // 왕씨암탉 때 나머지는 멀리 달아나 사라진다(못 잡는 닭이 앞에 남아 있지 않게)
}
const hitX = (p, o, w) => ab(p.x - o.x) < w;
function world(G, dt) {
  const men = [G.me, G.foe], back = Math.min(G.me.z, G.foe.z), lead = Math.max(G.me.z, G.foe.z), r = G.rnd;
  while (G.nextObs < lead + 46) { const low = r() < .42; G.obs.push({ x: (r() * 2 - 1) * 2.3, z: G.nextObs, low, ...pickOb(G, low), hit: 0, v: r() }); G.nextObs += (2.3 - .6 * Math.min(1, G.t / 80)) * K.run * (.85 + r() * .3); }
  for (const o of G.obs) for (const p of men) if (!o.hit && ab(p.z - o.z) < .35 && hitX(p, o, o.w + .22)) { if (o.low ? p.y > .32 : p.y > 1.2) continue; if (p.safe > 0) continue; o.hit = 1; o.ht = G.t; ev(G, 'crash', { p, o }); o.low && !p.dash ? trip(G, p, o.k) : fall(G, p, o.k); if (p.st === 'dive') fall(G, p, o.k); }
  G.obs = G.obs.filter(o => o.z > back - 5);
  // 난장판: 한 번에 하나, 6~8초마다
  G.nextCha -= dt; if (G.nextCha <= 0) { const L = ['fly', 'soy', 'cart', 'cock'].filter(k => k !== G.lastCha), k = L[r() * L.length | 0]; G.lastCha = k; G.nextCha = 6 + r() * 2; const z = lead;
    if (k === 'fly') { const n = 4, skip = r() * 5 | 0; for (let i = 0, j = 0; i < 5; i++) if (i !== skip && j++ < n) G.fly.push({ x: -2.3 + i * 1.15, z: z + 24 + r() * 9, y: .9 + r() * .5, v: -3.4, k: ['cloth', 'basket', 'hat'][r() * 3 | 0], rot: r() * 6 }); }
    if (k === 'soy') { const s = r() < .5 ? -1 : 1; G.pud.push({ x: s * 1.1, z: z + 19, w: 1.75, d: 1.5, t: 0, side: s, used: {} }); }
    if (k === 'cart') { const s = r() < .5 ? -1 : 1; for (let i = 0; i < 6; i++) G.mel.push({ x: s * (3.4 + i * .8), z: z + 17 + i * 1.1 + r(), v: -s * (1.6 + r() * .9), rot: 0, used: {} }); G.cart = { x: s * 4, z: z + 19, s, t: G.t }; }
    if (k === 'cock') { const T = G.me.n > G.foe.n ? G.me : G.foe.n > G.me.n ? G.foe : r() < .5 ? G.me : G.foe; G.cock = { T, x: T.x, z: T.z - 9, wait: 1.5, t: 0, hit: false }; }
    ev(G, 'chaos', { k }); }
  for (const f of G.fly) { f.z += f.v * dt; f.rot += dt * 7; f.y += Math.sin(G.t * 5 + f.x) * dt * .4; for (const p of men) if (!f.hit && ab(p.z - f.z) < .4 && hitX(p, f, .6) && p.safe <= 0) { f.hit = 1; p.blind = f.k === 'cloth' || p.blind > 0 ? 1.15 : .8; p.mask = f.k; p.safe = .5; ev(G, 'mask', { p, f }); } }
  G.fly = G.fly.filter(f => !f.hit && f.z > back - 4);
  for (const q of G.pud) { q.t += dt; for (const p of men) if (!q.used[p.id] && ab(p.z - q.z) < q.d * .5 && hitX(p, q, q.w) && p.y < .12 && p.safe <= 0) { q.used[p.id] = 1; trip(G, p, 'soy'); } } G.pud = G.pud.filter(q => q.z > back - 5);
  for (const m of G.mel) { m.x += m.v * dt; m.rot += m.v * dt * 3; for (const p of men) if (!m.used[p.id] && ab(p.z - m.z) < .38 && hitX(p, m, .5) && p.y < .3 && p.safe <= 0) { m.used[p.id] = 1; m.v *= -1.5; fall(G, p, 'melon'); } } G.mel = G.mel.filter(m => m.z > back - 5 && ab(m.x) < 9);
  const c = G.cock; if (c) { c.t += dt; if (c.wait > 0) { c.wait -= dt; c.z = c.T.z - 6; c.x += cl(c.T.x - c.x, -2.6 * dt, 2.6 * dt); if (c.wait <= 0) ev(G, 'cockgo', {}); } else { c.z += 13 * dt; for (const p of men) if (!c['h' + p.id] && ab(p.z - c.z) < .5 && hitX(p, c, .7) && p.y < .5) { c['h' + p.id] = 1; p.hop = .9; p.vy = 4.4; p.y = .05; if (p.st !== 'fall') { p.st = 'run'; } ev(G, 'peck', { p }); } if (c.z > lead + 26) G.cock = null; } }
}
// 흥부와 시험 봇의 손: 사람처럼 늦게 보고, 가끔 못 보고, 조금 빗나간다
export function think(G, p, s, dt) {
  const m = p.ai || (p.ai = { t: 0, mx: 0, seen: {}, off: 0, last: 0 }), r = G.rnd, I = { mx: 0, dive: false, jump: false }; m.t -= dt;
  let goal = null; const h = near(G, p, 15, 6); if (h && (!m.h || !G.hens.includes(m.h) || m.h.z - p.z < -.4 || r() < dt * .5)) { m.h = h; m.off = (r() - .5) * s.aim * 2; } if (m.h) goal = m.h.x + m.off + (m.h.sig > 0 && m.h.sig < .5 - s.react * .7 ? (m.h.tx - m.h.x) * .7 : 0);
  const look = (o, w, low, id) => { const dz = o.z - p.z; if (dz < .1 || dz > 4.6) return; const key = id; if (m.seen[key] === undefined) m.seen[key] = r() > s.clumsy; if (!m.seen[key]) return; if (ab(o.x - p.x) < w + .45) { if (low) { if (dz < 1.9) I.jump = true; } else goal = o.x + (p.x >= o.x ? 1 : -1) * (w + .8) * (ab(o.x) > 1.9 ? -Math.sign(o.x) * Math.sign(p.x >= o.x ? 1 : -1) : 1); } };
  for (const o of G.obs) if (!o.hit) look(o, o.w, o.low, 'o' + o.z); for (const f of G.fly) look(f, .5, false, 'f' + f.x + f.rot.toFixed(0).length); for (const q of G.pud) look({ x: q.x, z: q.z - .6 }, q.w, true, 'p' + q.z); for (const q of G.mel) look(q, .4, true, 'm' + q.v);
  if (G.cock && G.cock.T === p && G.cock.wait > 0 && G.cock.wait < 1.2 - s.react) goal = p.x > 0 ? p.x - 2 : p.x + 2;
  if (goal != null) I.mx = cl((goal - p.x) * 2.4, -1, 1);
  if (m.h && free(p) && G.t - m.last > s.react + .25) { const dz = m.h.z - p.z, dx = ab(m.h.x - p.x); if (dz > .5 && dz < 2.4 && dx < 1.0) { if (m.h.y > .7) { if (r() < .5) I.jump = true; } else if (m.h.sig <= 0 || r() < .12) { m.last = G.t; if (r() > s.miss) I.dive = true; else if (r() < .5) { I.dive = true; m.h.x += (r() < .5 ? -1 : 1) * 0; p.whiff = 1; } } } }
  return I;
}
export function step(G, I, dt = STEP) {
  if (G.over) { G.t += dt; return; } G.t += dt; if (!G.extra) { G.clock -= dt; if (G.clock <= 0) { G.clock = 0; if (G.me.n !== G.foe.n) end(G, G.me.n > G.foe.n ? G.me : G.foe); else { G.extra = true; ev(G, 'extra'); } } }
  const gap = G.foe.z - G.me.z, s = FOE[G.level]; if (G.me.slow && (gap > 10 || (gap > 7.5 && !near(G, G.foe, 7, 4)))) G.foe.wait = true; else if (gap < 3.2 || G.me.dash) G.foe.wait = false; G.foe.k.v = G.foe.wait ? .15 : G.me.slow && gap > 0 ? .92 : gap > 4 ? .8 : gap > 2.2 ? .92 : gap < -1 ? 1.24 : gap < .5 ? 1.08 : 1;   // 흥부는 늘 내 옆이나 조금 앞. 내가 늦추면 앞에 잡을 닭이 없을 때 7m쯤 앞에 멈춰 두리번거리며 기다린다
  const F = think(G, G.foe, s, dt); if (G.foe.wait) F.dive = false; body(G, G.me, I, dt); if (!G.over) body(G, G.foe, F, dt); if (!G.over) { hens(G, dt); world(G, dt); }
}
