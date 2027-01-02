// 정월대보름 미니게임 「쥐불 대작전」 — 규칙만(그리기 없음). 화면(jwi.js)과 자동 시험(tools/sim_jwi.mjs)이 같은 파일을 쓴다. 2027-01-02 아강님 기획(오후에 다시 정함)
// 들판 한 곳에서 들쥐가 신호한다. 먼저 달려가 불을 던져 맞히면 들쥐와 곤충이 불에 갇혀 달아나지 못하고 그 자리에서 비명을 지르고, 둘째가 달려가 곤충채로 잡는다(나, 놀부네 첫째도 거든다). 다 잡아야 다음 신호가 울린다. 들쥐 1냥 · 곤충 1닢 · 큰불 덤 1냥 · 왕들쥐 3냥, 마지막 15초는 두 배
// 단추는 둘로만 바뀐다(act): 들쥐 곁이면 잡아라(catch), 아니면 불 키우기(fire). 잡힌 둘째는 닿으면 풀려나고, 불을 돌리며 도깨비 곁에 가면 도깨비가 쫓겨난다. 저절로 겨누지 않는다: 방향은 조이스틱, 거리와 불 크기는 누른 시간. 너무 오래 돌리면 들쥐가 숨는다. 불은 사람이 없는 곳으로만 떨어진다
// 도깨비 둘이 끝까지 부지런히 훼방한다: 물동이가 불을 끄면 들쥐와 곤충이 사라지고, 술래는 아무 데나 돌아다니다 부딪친 둘째를 잡아 출발선으로 보낸다
export const W = 1760, H = 470, MID = W / 2, TIME = 60, STEP = 1 / 60, CX = 55, CZ = 47, NX = 32, NZ = 10, ORANGE = .62, RED = 1.2, OVER = 2.3, SEE = 560, RAD = [0, 84, 132, 196], FLY = .42, SWING = .36, BIG = 100, RAT = 100, KING = 300, WAGE = 15, WET = 1.2, STAY = 12, DBL = 15, HELD = 1.9, CATCH = 140, GRAB = 76, NEAR = 130, DEN = 155, FAR = 440;
export const TEAM = [[['s', '첫째', 'fire'], ['d', '둘째', 'net']], [['k1', '첫째', 'fire'], ['k2', '둘째', 'net']]];
export const LINE = [96, W - 96], TUB = [[52, 22], [W - 52, 22]], SACK = [[52, 250], [W - 52, 250]], DAL = { x: MID, z: -6 }, DOKS = ['water', 'catch'];
// think 생각하는 사이 · miss 둘째가 헛치는 비율 · wild 흥부네 첫째의 불이 엉뚱한 데 떨어지는 비율 · greed 멀리서 큰불을 노리는 비율 · spd 빠르기 · rest 빗나간 뒤 쉬는 시간
export const LV = { easy: { think: 1, miss: .35, wild: .5, greed: .1, spd: .88, rest: 1.1 }, normal: { think: .6, miss: .22, wild: .42, greed: .25, spd: .95, rest: .7 }, hard: { think: .25, miss: .1, wild: .22, greed: .5, spd: 1, rest: .35 } };
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = (x, z) => Math.hypot(x, z * 1.25), ev = (G, n, o = {}) => G.ev.push({ n, ...o });
export const hits = (G, s) => G.nests.filter(n => hyp(n.x - s.x, n.z - s.z) < s.r + 60);   // 이 자리에 떨어지면 맞는 소굴
export const lvOf = c => c < ORANGE ? 1 : c < RED ? 2 : 3;
export function newGame(level = 'normal', rnd = Math.random) {
  const G = { t: 0, left: TIME, level, rnd, phase: 'play', pt: 0, ps: [], g: [], fly: [], c: [], dok: [], ev: [], money: [0, 0], rats: [0, 0], bugs: [0, 0], bigs: [0, 0], taken: [0, 0], doused: [0, 0], scared: 0, wind: 0, wt: 0, wIn: 7, over: false, winner: null, king: false, mine: 0, nb: 0, nests: [], sites: [], nIn: .3, nid: 0, dbl: 1, edge: 285, left0: false, saved: 0, flops: 0, netted: 0 };
  TEAM.forEach((T, s) => T.forEach(([id, name, role], i) => G.ps.push({ side: s, i, id, name, role, me: !s && !i, x: LINE[s], z: [100, 190][i], vx: 0, vz: 0, dir: s ? -1 : 1, ax: s ? -1 : 1, az: 0, c: 0, on: false, cool: 0, swing: 0, rec: 0, hit: 0, held: 0, safe: 0, boost: false, run: 0, dist: 0, thr: 0, happy: 0, armed: true, in: { mx: 0, mz: 0, fire: false }, th: .3 + rnd() * .6, goal: null, want: 0 })));
  for (let r = 0; r < NZ; r++) for (let c = 0; c < NX; c++) G.g.push({ i: G.g.length, c, r, x: 28 + c * CX + (r % 2 ? 11 : -11) + (rnd() - .5) * 18, z: 22 + r * CZ + (rnd() - .5) * 16, s: 0, t: 9, w: -1, k: rnd(), re: 0, own: 0 });
  const D = rnd() < .5 ? DOKS : [DOKS[1], DOKS[0]], s0 = rnd() * 2 | 0; G.plan = [0, 1].map(i => ({ kind: D[i], i, at: 8 + i * 5, side: (s0 + i) % 2 })); G.me = G.ps[0]; return G;
}
// 단추가 놓인 아래 구석에는 사람도 들쥐도 들어가지 않는다
function box(G, o) { const e = G.edge, z0 = 200, x = G.left0 ? o.x : W - o.x; if (x < e && o.z > z0) { if (e - x < o.z - z0) o.x = G.left0 ? e : W - e; else o.z = z0; } }
const dry = (G, x, z, r) => { let n = 0; for (const q of G.g) if (!q.s && q.w < 0 && hyp(q.x - x, q.z - z) < r) n++; return n; };
// 불이 떨어질 자리: 사람이 있으면 가장 가까운 빈 곳으로 비켜 간다. 빈 곳이 없으면 ok = false(던지지 않는다)
const clear = (G, x, z, r) => G.ps.every(p => Math.hypot(p.x - x, (p.z - z) * (p.z > z ? .8 : 1.25)) > r * .9 + 38);   // 불 앞에 선 사람은 몸이 불을 가리니 더 멀리 비킨다
// 떨어질 자리: 바라보는 쪽으로, 오래 누를수록 멀고 크게
export function spot(G, p) {
  const r = RAD[lvOf(p.c)], d = NEAR + (FAR - NEAR) * Math.min(1, p.c / RED), l = Math.hypot(p.ax, p.az) || 1, x = cl(p.x + p.ax / l * d, 30, W - 30), z = cl(p.z + p.az / l * d * .8, 40, H - 30), n = G.nests[0], on = n && hyp(n.x - x, n.z - z) < r + 60; if (clear(G, x, z, r)) return { x, z, r, ok: true, moved: false };
  let b = null, bd = 1e9; const a0 = Math.atan2(p.az, p.ax); for (let i = 0; i < 20; i++) for (let m = 40; m <= 400; m += 40) { const a = a0 + i * .314, X = cl(x + Math.cos(a) * m, 30, W - 30), Z = cl(z + Math.sin(a) * m * .8, 40, H - 30), q = hyp(X - x, Z - z) + hyp(X - p.x, Z - p.z) * .15 + (on && hyp(n.x - X, n.z - Z) > r + 60 ? 400 : 0); if (q < bd && clear(G, X, Z, r)) { bd = q; b = { x: X, z: Z, r, ok: true, moved: true }; } } return b || { x, z, r, ok: false, moved: false };
}
// 소굴은 한 번에 하나: 마른 풀이 넉넉하고 두 첫째에게서 비슷하게 먼 자리
function nest(G, king = false) {
  const R = G.rnd, F = G.ps.filter(p => p.role === 'fire'), e = G.edge + 110; let b = null, m = -1e9; for (let i = 0; i < 24; i++) { const x = e + R() * (W - e * 2), z = 180 + R() * 140, [a, c] = F.map(p => hyp(p.x - x, p.z - z)), v = Math.min(18, dry(G, x, z, 130)) * 14 - Math.abs(a - c) * .45 - Math.max(0, 380 - Math.min(a, c)) * .8 - G.ps.reduce((q, p) => q + Math.max(0, 200 - hyp(p.x - x, p.z - z)), 0) + R() * 120; if (v > m) { m = v; b = { x, z }; } }
  const r = R(), n = { id: G.nid++, ...b, rats: king ? 1 : r < .2 ? 1 : r < .7 ? 2 : 3, bugs: R() < .6 ? 1 : 2, types: [R() * 5 | 0, R() * 5 | 0], king, t: 0 }; if (king) n.rats = 0; G.nests = [n]; ev(G, 'nest', { q: n });
}
const GAG = ['hop', 'butt', 'roll'];
function critter(G, k, f, r, i, type, gag = 'hop') {   // 던진 아이 쪽 불가에 튀어나온다. 불 속이면 옆으로 밀어낸다
  const sd = (f.x0 < f.x ? -1 : 1) * (i % 3 === 2 ? -1 : 1), a = [.15, 1, .5, 1.35, .8][i % 5], R = r + 40; let z = cl(f.z + Math.sin(a) * R * .8, 165, H - 30), dz = (z - f.z) * 1.25, x = f.x + sd * (Math.sqrt(Math.max(0, R * R - dz * dz)) + (i > 2 ? 50 : 0)); if (x < 80 || x > W - 80) x = f.x - sd * Math.sqrt(Math.max(0, R * R - dz * dz)); const o = { x: cl(x, 80, W - 80), z }; box(G, o);
  const c = { k, x: f.x + sd * r * .5, z: cl(f.z + 20, 165, H - 30), tx: o.x, tz: o.z, vx: 0, vz: 0, t: 0, st: 'pop', hp: k === 'king' ? 2 : 1, type: type ?? 0, site: f.site, ph: G.rnd() * 6, dir: sd, seen: 0, gag }; G.c.push(c); return c;
}
function land(G, f) {
  const s = f.p.side, r = RAD[f.lv], hit = G.nests.filter(n => hyp(n.x - f.x, n.z - f.z) < r + 60); let n = 0; for (const q of G.g) { const d = hyp(q.x - f.x, q.z - f.z); if (d < r && (!q.s || hit.length) && q.s !== 1 && q.w < 0 && !G.ps.some(p => hyp(p.x - q.x, p.z - q.z) < 54)) { q.w = d / r * .38; q.own = s; n++; } }
  const lv = n < 3 && !hit.length ? 0 : f.lv; let rats = 0;
  if (hit.length) { const h = hit[0], S = f.site = { x: f.x, z: f.z, r: r + 50, side: s, t: 0, dead: false, n: 0 }; G.sites.push(S); G.ps.find(o => o.side === s && o.role === 'net').th = .05; G.nests = []; h.end = true; G.nIn = .6; let k = 0; for (const q of G.g) if (q.w >= 0 && hyp(q.x - f.x, q.z - f.z) < r) q.site = S;
    if (h.king) critter(G, 'king', f, r, k++); else { const m = Math.min(h.rats, lv), hug = m > 1 && G.rnd() < .45; for (let i = 0; i < m; i++) { const c = critter(G, 'rat', f, r, k++, 0, hug && i < 2 ? 'hug' : GAG[G.rnd() * 3 | 0]); if (hug && i === 1) { const a = G.c[G.c.length - 2]; c.tx = a.tx + (a.tx > f.x ? 50 : -50); c.tz = a.tz; a.dir = Math.sign(c.tx - a.tx); c.dir = -a.dir; c.pal = a; } } rats = m; } for (let i = 0; i < h.bugs; i++) critter(G, 'bug', f, r, k++, h.types[i]); if (lv === 3) { G.money[s] += BIG * G.dbl; G.bigs[s]++; } }
  ev(G, 'land', { f, lv, cells: n, s, hit: hit.length, rats }); for (const d of G.dok) if (d.st !== 'smoke' && d.st !== 'run' && d.st !== 'hold' && hyp(d.x - f.x, d.z - f.z) < r + 34) hitDok(G, d, f.p);
}
function hitDok(G, d, p) { d.st = 'run'; d.t = 0; const s = d.x > MID ? -1 : 1; d.tx = cl(d.x + s * (500 + G.rnd() * 400), 60, W - 60); d.tz = 60 + G.rnd() * (H - 120); ev(G, 'dokHit', { d, p }); }
const netDok = (G, d, p) => { d.st = 'net'; d.t = 0; d.nby = p.side; G.netted++; ev(G, 'netted', { d, p }); };
function caught(G, p, c) {
  if (c.k === 'bug') { c.end = true; G.money[p.side] += G.dbl; G.bugs[p.side]++; p.run++; if (p.run >= 5) { p.run = 0; G.ps.find(o => o.side === p.side && o.role === 'fire').boost = true; } ev(G, 'bug', { p, c }); return; }
  if (c.k === 'king' && --c.hp > 0) { c.st = 'pop'; c.t = 0; ev(G, 'kingHit', { p, c }); return; }
  const v = (c.k === 'king' ? KING : RAT) * G.dbl; c.end = true; G.money[p.side] += v; G.rats[p.side]++; p.happy = .55; ev(G, 'rat', { p, c, v });
}
// 내 단추가 지금 할 일
export function actOf(G, p) {
  let b = null, bd = CATCH; for (const c of G.c) if (!c.end && c.site.side === p.side && !(c.st === 'pop' && c.t < .2)) { const d = hyp(c.x - p.x, c.z - p.z); if (d < bd) { bd = d; b = c; } } if (b) return { k: 'catch', o: b, d: bd };
  return { k: 'fire' };
}
// 소굴은 덤불이라 밟고 들어갈 수 없다(DEN): 코앞까지 달려와도 불이 들쥐를 넘어가지 않는다
function kid(G, p, dt) {
  const I = p.in, lo = 60, hi = W - 60; for (const k of ['cool', 'rec', 'thr', 'happy', 'hit', 'safe']) p[k] = Math.max(0, p[k] - dt); const fire = I.fire; if (!fire) p.armed = true;
  if (p.held > 0) { p.held -= dt; if (p.held <= 0) { p.held = 0; p.x = LINE[p.side]; p.z = [100, 190][p.i]; p.vx = p.vz = 0; p.dir = p.side ? -1 : 1; p.safe = 2.4; p.goal = null; ev(G, 'back', { p }); } return; }
  const L = LV[p.side ? G.level : 'normal'], sp = (p.me ? 365 : p.role === 'net' ? (p.goal ? 440 : 345) * L.spd : 345 * L.spd) * (p.on ? p.me ? .7 : .5 : 1) * (p.rec > 0 || p.hit > 0 ? 0 : p.swing > 0 ? .55 : 1), k = 1 - Math.exp(-dt * 12); p.vx += (I.mx * sp - p.vx) * k; p.vz += (I.mz * sp * .82 - p.vz) * k; const m = Math.hypot(I.mx, I.mz); if (m > .25) { p.ax = I.mx / m; p.az = I.mz / m; if (Math.abs(I.mx) > .12) p.dir = I.mx > 0 ? 1 : -1; }
  if (p.me && p.swing > .16 && p.job === 'catch') { p.x += p.lx * dt; p.z += p.lz * dt; }
  p.x = cl(p.x + p.vx * dt, lo, hi); p.z = cl(p.z + p.vz * dt, 6, H - 6); { const n = G.nests[0]; if (n) { const dx = p.x - n.x, dz = p.z - n.z, d = hyp(dx, dz) || 1; if (d < DEN) { const m = Math.min(DEN - d, 620 * dt) / d; p.x += dx * m; p.z += dz * m; } } } box(G, p); p.dist += Math.hypot(p.vx, p.vz) * dt; const ok = !p.hit;
  if (p.role === 'net') { if (p.swing > 0) { const was = p.swing; p.swing = Math.max(0, p.swing - dt); if (was > .16 && p.swing <= .16) { const dk = G.dok.find(d => (d.st === 'act' || d.st === 'daze') && hyp(d.x - p.x, d.z - p.z) < 105), c = p.aim, far = c && !c.end ? hyp(c.x - p.x, c.z - p.z) : 999; if (far < 118 && !p.bad) caught(G, p, c); else { ev(G, 'miss', { p }); if (c && c.k !== 'bug') c.leap = .4; } if (dk && G.rnd() < .6) netDok(G, dk, p); } if (!p.swing) p.rec = .14; } return; }
  if (p.swing > 0) { const was = p.swing; p.swing = Math.max(0, p.swing - dt); if (was > .16 && p.swing <= .16) { const A = G.c.filter(c => !c.end && c.site.side === p.side && hyp(c.x - p.x, c.z - p.z) < GRAB); for (const c of A) caught(G, p, c); if (A.length > 1) ev(G, 'multi', { p, m: A.length }); if (!A.length) { p.hit = .7; G.flops++; ev(G, 'flop', { p }); } p.cool = .3; } return; }
  if (p.me) { if (!p.on) p.act = actOf(G, p); const o = G.ps[1]; if (o.held > 0 && o.held < HELD - .3 && hyp(o.x - p.x, o.z - p.z) < 84) { o.held = 0; o.safe = 2.4; p.happy = p.on ? 0 : .5; G.saved++; for (const d of G.dok) if (d.st === 'hold' || hyp(d.x - o.x, d.z - o.z) < 130) hitDok(G, d, p); ev(G, 'save', { p, o }); }
    if (p.on && p.c > .15) for (const d of G.dok) if (['act', 'cast', 'daze', 'net'].includes(d.st) && hyp(d.x - p.x, d.z - p.z) < 112) hitDok(G, d, p); }
  if (p.on) { const was = lvOf(p.c); p.c += dt * (p.boost && p.c < RED ? 2 : 1); if (lvOf(p.c) !== was) ev(G, 'level', { p, lv: lvOf(p.c) }); const n = G.nests.find(n => hyp(n.x - p.x, n.z - p.z) < SEE) || null; p.lock = n; if (!n || p.side) p.c = Math.min(p.c, RED + .01); else if (p.c >= OVER) { n.end = true; G.nests = []; G.scared++; G.nIn = .5; if (n.king) nest(G, true); p.c = 0; p.lock = null; ev(G, 'scare', { p, nest: n }); }
    if (!fire || !ok) { p.on = false; if (p.c > .1 && ok) { const q = spot(G, p), lv = lvOf(p.c); if (q.ok) { G.fly.push({ p, lv, x0: p.x, z0: p.z, x: q.x, z: q.z, t: 0, T: FLY + Math.hypot(q.x - p.x, q.z - p.z) / 2200 }); p.thr = .32; p.cool = .34; p.boost = false; p.dir = q.x > p.x ? 1 : -1; ev(G, 'throw', { p, lv }); } else ev(G, 'noroom', { p }); } p.c = 0; } }
  else if (fire && p.armed && ok && !p.cool) { p.armed = false; const A = p.me ? p.act : { k: 'fire' }, o = A.o;
    if (A.k !== 'catch') { p.on = true; p.c = 0; ev(G, 'spin', { p }); }
    else { const dx = o.x - p.x, dz = o.z - p.z, l = Math.hypot(dx, dz) || 1, v = Math.min(l, 78) / .2; p.lx = dx / l * v; p.lz = dz / l * v; p.job = 'catch'; p.swing = SWING; if (Math.abs(dx) > 6) p.dir = dx > 0 ? 1 : -1; ev(G, 'lunge', { p }); }
  }
}
// 겨눌 점까지의 거리를 떨어지는 셈법으로(앞뒤는 0.8로 짧게 떨어진다)
const need = (p, x, z) => { const dx = x - p.x, dz = (z - p.z) / .8, l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l, l]; };
// 흥부네 첫째(컴퓨터): 신호로 달려오지만 불은 제멋대로 떨어져 자주 빗나간다. 뒤지면 서두르고 잘 맞히며, 앞서면 느긋하고 더 빗나간다
export function thinkWild(G, p, dt, L) {
  const I = p.in, R = G.rnd, n = G.nests[0], gap = (G.money[0] - G.money[1]) / 100, k = gap > 4 ? .5 : gap < -1.5 ? 2.5 : 1; p.th -= dt; I.fire = false; I.mx = I.mz = 0;
  if (!n) { p.goal = null; p.on = false; p.c = 0; p.seen = -1; const dx = MID + 220 - p.x, dz = 220 - p.z, l = Math.hypot(dx, dz) || 1; if (l > 60) { I.mx = dx / l * .5; I.mz = dz / l * .5; } return; } if (p.seen !== n.id) { p.seen = n.id; p.goal = null; p.th = L.think * (.6 + R() * .8) * k; }
  if (!p.goal) { if (p.th > 0) return; const a = R() * 6.28, m = R() < L.wild * (gap > 4 ? .45 : gap < -1.5 ? 1.5 : 1) ? 250 + R() * 120 : R() * 50; p.goal = { x: cl(n.x + Math.cos(a) * m, 120, W - 120), z: cl(n.z + Math.sin(a) * m * .6, 60, H - 60) }; p.want = R() < L.greed ? FAR - 20 : 210 + R() * 150; }
  const [ax, az, l] = need(p, p.goal.x, p.goal.z); if (!p.on) { if (l > p.want) { I.mx = ax; I.mz = az * .8; return; } p.ax = ax; p.az = az; I.fire = !p.cool; return; }
  p.ax = ax; p.az = az; I.fire = p.want > 400 ? p.c < RED + .005 : NEAR + (FAR - NEAR) * Math.min(1, p.c / RED) < l - 4 && p.c < RED; if (!I.fire) { p.goal = null; p.th = L.rest * (.7 + R() * .6) * k; }
}
// 자동 시험에서 내 손 노릇: L.aim 겨눔이 어긋나는 정도 · early 너무 멀리서 덮치는 비율 · big 멀리서 던지는 비율 · lazy 안 잡고 구경하는 비율
export function thinkFire(G, p, dt, L) {
  const I = p.in, R = G.rnd; p.th -= dt; I.mx = I.mz = 0; const go = (x, z, v = 1) => { const dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz) || 1; I.mx = dx / l * v; I.mz = dz / l * v; };
  const n = G.nests[0], held = G.ps[1].held > 0; if (p.on) { if (!p.goal) { I.fire = false; return; } const [ax, az, l] = need(p, p.goal.x, p.goal.z); p.ax = ax; p.az = az; I.fire = p.slow ? true : p.want === FAR ? p.c < RED + .08 : NEAR + (FAR - NEAR) * Math.min(1, p.c / RED) < l && p.c < RED + .1; if (p.slow && p.c < .05 && p.old > 1) { p.slow = false; I.fire = false; } p.old = p.c; if (!I.fire) { p.goal = null; p.th = L.think * (.6 + R() * .8); } return; }
  I.fire = false; if (p.th > 0) return; const C = G.c.filter(c => !c.end && c.site.side === 0).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z))[0], A = p.act || { k: 'fire' };
  if (held && hyp(G.ps[1].x - p.x, G.ps[1].z - p.z) < 420 && !(L.lazy > .2)) { go(G.ps[1].x, G.ps[1].z); return; } if (C && !p.skip) { const d = hyp(C.x - p.x, C.z - p.z); go(C.x, C.z); if (p.reach == null) p.reach = R() < L.early ? 160 : 60 + R() * 70; if (d < p.reach && A.k === 'catch' && p.armed) { I.fire = true; p.reach = null; p.th = L.think * .4; } return; }
  if (!C) p.skip = R() < L.lazy; if (!n) { go(MID - 200, 220, .6); return; }
  if (!p.goal || p.goal.id !== n.id) { const a = R() * 6.28, m = R() * L.aim; p.goal = { id: n.id, x: n.x + Math.cos(a) * m, z: n.z + Math.sin(a) * m * .6 }; p.want = R() < L.big ? FAR : 200 + R() * 160; p.slow = R() < L.slip; p.th = L.think * .6; return; }
  const [, , l] = need(p, p.goal.x, p.goal.z); if (l > p.want) go(p.goal.x, p.goal.z); else if (A.k === 'fire' && !p.cool && p.armed) { const q = need(p, p.goal.x, p.goal.z); p.ax = q[0]; p.az = q[1]; I.fire = true; }
}
// 곤충채 든 둘째(두 편 모두 컴퓨터): 첫째 뒤를 졸졸 따라다니다가, 우리 첫째의 불이 소굴에 떨어지면 달려가 불가를 맴도는 들쥐와 곤충을 잡는다
export function thinkNet(G, p, dt, L) {
  const I = p.in, R = G.rnd, F = G.ps.find(o => o.side === p.side && o.role === 'fire'); p.th -= dt; I.fire = false; const mine = c => !c.end && c.site && c.site.side === p.side && !(c.st === 'pop' && c.t < .2), hunter = G.dok.find(d => d.kind === 'catch' && d.st === 'act' && hyp(d.x - p.x, d.z - p.z) < 170);
  if (p.th <= 0 || (p.goal && p.goal.end)) { p.th = L.think * (.3 + R() * .3); let b = null, bd = 1e9; for (const c of G.c) { if (!mine(c)) continue; const d = hyp(c.x - p.x, c.z - p.z) + (c.k === 'bug' ? 150 : c.k === 'king' ? -400 : 0) - (c === p.goal ? 80 : 0) + R() * 60; if (d < bd) { bd = d; b = c; } } if (b && !p.goal) ev(G, 'dash', { p }); p.goal = b; p.flee = hunter && R() < .3; }
  let mx = 0, mz = 0; const c = p.goal; if (c && !c.end) { const dx = c.x + c.vx * .22 - p.x, dz = c.z + c.vz * .22 - p.z, l = Math.hypot(dx, dz) || 1, d = hyp(c.x - p.x, c.z - p.z); mx = dx / l; mz = dz / l; if (d < 46) mx = mz = 0; if (d < 92 && !p.swing && !p.rec && !p.hit && p.held <= 0) { p.lag = (p.lag || 0) + dt; if (p.lag > L.think * .16) { p.lag = 0; p.swing = SWING; p.aim = c; p.bad = R() < L.miss * (c.k === 'bug' ? .5 : 1); if (Math.abs(c.x - p.x) > 6) p.dir = c.x > p.x ? 1 : -1; ev(G, 'swing', { p }); } } }
  else { const f = G.fly.find(f => f.p === F); let tx, tz; if (f) { const dx = p.x - f.x, dz = p.z - f.z, l = Math.hypot(dx, dz) || 1, r = RAD[f.lv] + 70; tx = f.x + dx / l * r; tz = f.z + dz / l * r; } else { const l = Math.hypot(F.ax, F.az) || 1; tx = F.x - F.ax / l * 104; tz = F.z - F.az / l * 60 + 26; } tx = cl(tx, 40, W - 40); tz = cl(tz, 20, H - 20); const dx = tx - p.x, dz = tz - p.z, l = Math.hypot(dx, dz), k = l > 130 ? 1 : l > 34 ? .7 : 0; if (k) { mx = dx / l * k; mz = dz / l * k; } }
  if (hunter && p.flee && !p.safe) { const dx = p.x - hunter.x, dz = p.z - hunter.z, l = Math.hypot(dx, dz) || 1; mx = dx / l * 1.3 + mx * .3; mz = dz / l * 1.3 + mz * .3 + (p.z > H / 2 ? -.3 : .3); }
  for (const f of G.fly) { const dx = p.x - f.x, dz = p.z - f.z, d = hyp(dx, dz); if (d < RAD[f.lv] + 50) { mx += dx / (d || 1) * 1.6; mz += dz / (d || 1) * 1.6; } } let bx = 0, bz = 0; for (const q of G.g) if (q.s === 1) { const dx = p.x + mx * 40 - q.x, dz = p.z + mz * 40 - q.z, d = hyp(dx, dz); if (d < 62) { bx += dx / (d || 1); bz += dz / (d || 1); } } const bl = Math.hypot(bx, bz); if (bl > .01) { mx += bx / bl * 1.25; mz += bz / bl * 1.25; } const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; } I.mx = mx; I.mz = mz;
}
// 들쥐와 곤충은 불에 갇혀 그 자리에서 비명만 지른다. 잡히거나 물벼락에 불이 꺼져야 사라진다
function critters(G, dt) {
  const me = G.me; if (!G.nests.length) { const busy = G.sites.some(S => !S.dead && S.t < (G.dbl > 1 ? 1.4 : STAY) && S.n); if (!busy && G.left > 2.5) { G.nIn -= dt; if (G.nIn <= 0) { G.nIn = .6; nest(G, !G.king && G.left <= DBL); if (G.nests[0].king) { G.king = true; ev(G, 'king'); } } } }
  for (const n of G.nests) { n.t += dt; n.fear = me.on && me.lock === n ? cl((me.c - RED) / (OVER - RED), 0, 1) : 0; if (n.t > 11 && !me.on && !n.king) { G.nests = []; G.nIn = .3; ev(G, 'move', { q: n }); } }
  for (const S of G.sites) S.t += dt;
  for (const c of G.c) { c.t += dt; c.seen += dt; if (c.leap > 0) c.leap -= dt;
    if (c.st === 'pop') { const k = 1 - Math.exp(-dt * 11); c.x += (c.tx - c.x) * k; c.z += (c.tz - c.z) * k; if (c.t > .4) { c.st = 'hot'; c.t = 0; c.bx = c.x; c.bz = c.z; } }
    else if (c.st === 'hot') { if (c.gag === 'roll') c.x = c.bx + Math.sin(c.t * 2.6) * 16; else if (c.gag === 'butt') { const a = c.t * 5.5; c.x = c.bx + Math.cos(a) * 12 - 12; c.z = c.bz + Math.sin(a) * 6; c.dir = Math.sin(a) > 0 ? -1 : 1; } }
  }
  G.c = G.c.filter(c => !c.end); for (const S of G.sites) S.n = G.c.reduce((a, c) => a + (c.site === S), 0); G.sites = G.sites.filter(S => S.n);
}
function doks(G, dt) {
  const q = G.plan[0]; if (q && G.t >= q.at) { G.plan.shift(); const d = { kind: q.kind, i: q.i, side: q.side, x: 420 + G.rnd() * (W - 840), z: 80 + G.rnd() * (H - 160), st: 'smoke', t: 0, dir: 1, dist: 0, cd: 1.2, tx: 0, tz: 0, go: 0 }; G.dok.push(d); ev(G, 'dok', { d }); }
  for (const d of G.dok) if (d.st === 'act' && G.left < 1.5) { d.gone = true; ev(G, 'dokOut', { d }); } G.dok = G.dok.filter(d => !d.gone);
  for (const d of G.dok) { d.t += dt; d.cd = Math.max(0, d.cd - dt); d.go -= dt; const walk = (tx, tz, v) => { const dx = tx - d.x, dz = tz - d.z, l = Math.hypot(dx, dz); if (l > 8) { d.x += dx / l * Math.min(l, v * dt); d.z += dz / l * Math.min(l, v * dt); d.dist += v * dt; if (Math.abs(dx) > 8) d.dir = dx > 0 ? 1 : -1; } return l; };
    if (d.st === 'smoke') { if (d.t > 1.2) { d.st = 'act'; d.t = 0; ev(G, 'dokIn', { d }); } continue; } if (d.st === 'run') { const l = walk(d.tx, d.tz, 430); if (l < 12 || d.t > 2.2) { d.st = 'daze'; d.t = 0; } continue; } if (d.st === 'daze' || d.st === 'net') { if (d.t > 2.6) { d.st = 'act'; d.t = 0; d.cd = 1; } continue; } if (d.st === 'cast' || d.st === 'hold') { if (d.t > (d.st === 'cast' ? .8 : HELD)) { d.st = 'act'; d.t = 0; } continue; }
    if (d.go <= 0 || (d.kind === 'catch' && Math.hypot(d.tx - d.x, d.tz - d.z) < 12)) { d.go = d.kind === 'catch' ? 5 : 1.2 + G.rnd() * 1.6; const n = G.nests[0] || G.sites[0], o = n || { x: MID, z: H / 2 }; d.tx = d.kind === 'catch' ? 120 + G.rnd() * (W - 240) : cl(o.x + (G.rnd() < .5 ? -1 : 1) * (230 + G.rnd() * 260), 90, W - 90); d.tz = 50 + G.rnd() * (H - 100); }   // 일이 벌어질 곳 둘레를 어슬렁거린다
    if (d.kind === 'water') { const S = d.cd ? null : G.sites.filter(S => !S.dead && S.t > WET).sort((a, b) => (a.side === d.side ? 0 : 900) + hyp(a.x - d.x, a.z - d.z) - (b.side === d.side ? 0 : 900) - hyp(b.x - d.x, b.z - d.z))[0];
      if (S) { const l = walk(S.x + (d.x > S.x ? 1 : -1) * 120, S.z, 235); if (l < 30 || hyp(S.x - d.x, S.z - d.z) < 150) { d.st = 'cast'; d.t = 0; d.cd = 5; d.side = 1 - S.side; d.dir = S.x > d.x ? 1 : -1; S.dead = true; for (const q of G.g) if ((q.s === 1 || q.w >= 0) && hyp(q.x - S.x, q.z - S.z) < S.r) { q.w = -1; q.s = 2; q.t = 0; q.re = 5 + G.rnd() * 4; } G.doused[S.side]++; const A = G.c.filter(c => c.site === S); for (const c of A) { c.end = true; if (c.k === 'king') G.king = false; ev(G, 'hide', { c }); } G.lost = (G.lost || 0) + (S.side ? 0 : A.length); ev(G, 'splash', { d, x: S.x, z: S.z, s: S.side, left: A.length }); } } else walk(d.tx, d.tz, 165); }
    else { walk(d.tx, d.tz, 205); const b = d.cd ? null : G.ps.find(p => p.role === 'net' && !p.safe && p.held <= 0 && hyp(p.x - d.x, p.z - d.z) < 62); if (b) { d.cd = 3; if (G.rnd() < .2) { b.swing = .2; b.aim = null; netDok(G, d, b); } else { b.held = HELD; b.swing = b.rec = 0; b.vx = b.vz = 0; d.st = 'hold'; d.who = b; d.t = 0; G.taken[b.side]++; ev(G, 'grab', { d, p: b }); } } } }   // 술래는 노리지 않는다: 아무 데나 돌아다니다 부딪친 둘째를 잡는다
}
function field(G, dt) { let n = 0; for (const q of G.g) { q.t += dt; if (q.w >= 0) { q.w -= dt; if (q.w < 0) { q.s = 1; q.t = 0; } } else if (q.s === 1) { n++; if (q.site && !q.site.dead && q.site.n && q.t > 1.6) q.t = 1.6; if (q.t > 3.2) { q.site = null; q.s = 2; q.t = 0; q.re = 7 + G.rnd() * 6; ev(G, 'ash', { q }); } } else if (q.s === 2 && q.t > (q.re || 6) && G.phase === 'play') { q.s = 0; q.t = 0; } } G.nb = n; }
const go = (G, ph) => { G.phase = ph; G.pt = 0; ev(G, ph); };
export function step(G, dt) {
  if (G.over) return; G.t += dt; G.pt += dt; G.wIn -= dt; if (G.wIn <= 0) { G.wIn = 8 + G.rnd() * 6; G.wt = (G.rnd() < .5 ? -1 : 1) * (.35 + G.rnd() * .65); ev(G, 'wind'); } G.wind += (G.wt - G.wind) * (1 - Math.exp(-dt * 1.6));
  for (const f of G.fly) { f.t += dt; if (f.t >= f.T && !f.end) { f.end = true; if (G.phase === 'play') land(G, f); } } G.fly = G.fly.filter(f => !f.end); field(G, dt);
  if (G.phase === 'play') {
    G.left = Math.max(0, TIME - G.t); for (const p of G.ps) { const L = LV[p.side ? G.level : 'normal']; if (p.role === 'net') thinkNet(G, p, dt, L); else if (!p.me) thinkWild(G, p, dt, L); kid(G, p, dt); } critters(G, dt); doks(G, dt);
    if (G.left <= DBL && G.dbl === 1) { G.dbl = 2; if (G.nests.length) { G.nests = []; G.nIn = .1; } ev(G, 'dbl'); } if (G.left <= 10 && !G.hurry) { G.hurry = true; ev(G, 'hurry'); }
    if (G.left <= 0) { const [a, b] = G.money; G.winner = a > b || (a === b && G.rats[0] >= G.rats[1]) ? 0 : 1; G.lead = G.ps.find(p => p.side === G.winner && !p.i); G.dok = []; G.nests = []; G.sites = []; for (const c of G.c) ev(G, 'hide', { c }); G.c = []; for (const p of G.ps) { p.on = false; p.c = p.swing = p.rec = p.held = p.hit = p.vx = p.vz = 0; } go(G, 'count'); } return;
  }
  const p = G.lead, sx = MID + (G.winner ? 130 : -130), sz = 66;
  for (const q of G.ps) { q.vx = q.vz = 0; if (q === p && G.phase !== 'count') continue; const tx = MID + (q.side ? 1 : -1) * (300 + q.i * 120), tz = 150 + q.i * 60, dx = tx - q.x, dz = tz - q.z, l = Math.hypot(dx, dz); if (l > 8) { const v = Math.min(l / dt, 420); q.vx = dx / l * v; q.vz = dz / l * v; q.x += q.vx * dt; q.z += q.vz * dt; q.dist += v * dt; q.dir = dx > 0 ? 1 : -1; } else q.dir = q.side ? -1 : 1; }   // 잔치 자리로 흩어져 선다
  if (G.phase === 'count') { if (G.pt > 2.5) go(G, 'run'); }
  else if (G.phase === 'run') { const dx = sx - p.x, dz = sz - p.z, l = Math.hypot(dx, dz), v = Math.max(330, l / Math.max(.15, 1.7 - G.pt)); if (l > 6) { p.x += dx / l * Math.min(l, v * dt); p.z += dz / l * Math.min(l, v * dt); p.dist += v * dt; p.dir = dx > 0 ? 1 : -1; } else { p.dir = G.winner ? -1 : 1; if (G.pt > 1.2) { p.c = 0; p.was = p.in.fire; go(G, 'light'); } } }
  else if (G.phase === 'light') { const f = p.me ? p.in.fire || (G.pt > 5 && p.c < 1.2) : p.c < 1.25; if (f && !(p.me && p.was && G.pt < 5)) { p.on = true; p.c = Math.min(1.6, p.c + dt); } else if (!f) { p.was = false; if (p.on && p.c > .25) { p.on = false; p.thr = .4; go(G, 'toss'); } else if (p.on) { p.on = false; p.c = 0; } } }
  else if (G.phase === 'toss') { p.thr = Math.max(0, p.thr - dt); if (G.pt > .75) { for (const q of G.g) { if (q.s === 1) continue; const e = Math.hypot((q.x - MID) / 480, (q.z - 92) / 150); if (e > .68 && e < 1.36) continue; q.bare = q.s === 2; q.own = G.winner; q.w = .3 + hyp(q.x - DAL.x, q.z) / 620; } go(G, 'fire'); } }   // 아이들이 도는 길에는 불이 없다
  else if (G.phase === 'fire' && G.pt > 9) { G.over = true; ev(G, 'over'); }
}
export const lead = G => (G.money[0] - G.money[1]) / 100;
export const stars = G => G.winner !== 0 ? 0 : lead(G) >= 12 ? 3 : lead(G) >= 5 ? 2 : 1;
export const wage = G => Math.min(WAGE, Math.floor(G.money[0] / 100));   // 실제로 받는 돈: 우리 편이 번 냥, 15냥까지
