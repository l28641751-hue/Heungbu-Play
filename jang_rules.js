// 입춘 이벤트 「입춘 장치기」 — 규칙만(그리기 없음). 브라우저와 자동 시험(tools/sim_jang.mjs)이 같은 파일을 쓴다. 2026-12-27 아강님
// 자리(seat)마다 똑같은 조작 { mx, mz, hit(누르고 있음. 사람 자리는 누르는 순간마다 잡기 · 치기), pass(누른 순간), dash(질주: 누른 순간) }을 받는다. human 이 아닌 자리는 think() 가 조작을 만들어 준다.
// → 나중에 친구를 부르면 그 자리의 human 만 켜고 조작을 받아 넣으면 된다.
// 2026-12-30 아강님: 뛰기와 4:4를 없앰. 사람 자리의 큰 단추는 공이 없으면 [잡기], 공을 잡으면 [치기] 하나다.
//  잡기: 누를 때마다 한 번 시도하고 60%로 잡힌다(흥부네가 몰 때도 잡기). 잡은 공은 흥부네 아이가 낚아채기 전까지 계속 몬다
//  치기: 힘 모으기가 없다. 상대 문까지의 거리로 들어갈 확률이 정해진다(운동장 길이의 10% 안 80%, 50%에서 30%)
//  주기: 우리 편은 앞에 비어 있을 때만 「여기요!」를 외친다. 그때 주면 꼭 닿고 받은 아이가 더 빠르고 잘 넣으며, 아무 때나 주면 공을 놓친다. 우리 편이 몰 때는 내가 「여기요!」로 받는다
export const W = 2000, H = 360, GZ = [84, 276], GOAL = 5, TIME = 120, EXTRA = 45, STEP = 1 / 60, GRAB = 140, CATCH = .6;   // GRAB: [잡기]가 닿는 거리, CATCH: 한 번 눌러 잡힐 확률
const TRY = .16, TURN = .75, ASK = 1.5;               // 잡기를 다시 누를 수 있는 사이 · 잡은 뒤 치기로 바뀌기까지(연달아 누르던 손이 공을 차 버리지 않게) · 여기요를 외치는 동안
// 사람이 찼을 때 들어갈 확률: d = 상대 문까지 거리 ÷ 운동장 길이
export const goalChance = d => d <= .1 ? .8 : d <= .5 ? .8 - (d - .1) / .4 * .5 : Math.max(.05, .3 - (d - .5) / .5 * .25);
// 장치기는 아이들 놀이(2026-12-27 아강님): 흥부네 아이 넷 대 놀부네 · 동네 아이 넷. [그림, 이름, 빠르기, 힘]
// 0편 = 내가 모는 놀부네, 1편 = 흥부네(2026-12-30 아강님: 둘이 겨루면 놀부 쪽을 움직인다). 빠르기와 힘은 자리의 것
const US = [['s', '놀부 아들', 330, 1], ['d', '놀부 딸', 318, 1], ['b', '땋은머리', 324, .94]];
const FOE = [['k1', '큰아이', 306, 1], ['k2', '둘째', 322, .95], ['k3', '셋째', 312, 1.1]];
// 상대 실력: steal 뺏기 성공, err 슛이 빗나가는 폭(라디안), react 생각하는 사이(초), spd 빠르기
export const LV = { easy: { steal: .3, err: .17, react: .42, spd: .9 }, normal: { steal: .42, err: .12, react: .3, spd: .98 }, hard: { steal: .55, err: .075, react: .2, spd: 1.04 } };
const AID = .3, HOLD = .8;   // 우리 편 컴퓨터가 혼자 찰 때 들어갈 확률의 곱(「여기요!」에 맞춰 받으면 이 곱 대신 +0.2) · 여럿이 할 때 내 공이 잡힐 확률의 곱. 자동 시험으로 정함(2026-12-30)
const KEEP = .3;
const EVEN = [0, { spd: 1.0, steal: 1.0 }, { spd: 1.25, steal: 1.3 }, { spd: 1.25, steal: 1.35 }];   // 사람 수마다 상대 힘 맞추기(자동 시험으로 정함)
const MATE = { steal: .4, err: .12, react: .3, spd: .98 };
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
export const goalX = side => side ? 0 : W;       // side 0(놀부네)은 오른쪽 문을 노린다

export function newGame(n = 1, level = 'normal', rnd = Math.random) {
  const G = { n, level, rnd, t: 0, clock: TIME, phase: 'toss', pt: 0, score: [0, 0], ps: [], ev: [], extra: false, over: false, winner: null, start: 0, toss: { me: null, foe: null, len: 1.7 }, shots: [0, 0], roll: null, dok: null, rollIn: 16 + rnd() * 8 };
  for (const side of [0, 1]) for (let i = 0; i < n; i++) { const d = (side ? FOE : US)[i]; G.ps.push({ id: d[0], name: d[1], base: d[2], pow: d[3], side, i, human: !side && !i, keeper: n >= 3 && i === n - 1, x: 0, z: 0, vx: 0, vz: 0, face: side ? -1 : 1, y: 0, vy: 0, dive: 0, down: 0, in: { mx: 0, mz: 0, hit: false, pass: false, dash: false }, was: false, turn: 0, fed: 0, tryT: 0, askT: 1.5, ask: 0, charge: 0, swing: 9, hitDone: true, stun: 0, dash: 0, dashCd: 0, lock: 0, call: 0, th: 0, plan: {}, sk: side ? { ...LV[level], spd: LV[level].spd * EVEN[n].spd, steal: LV[level].steal * EVEN[n].steal } : MATE, dist: 0 }); }
  G.me = G.ps[0]; G.ball = { x: W / 2, z: H / 2, y: 0, vx: 0, vz: 0, vy: 0, own: null, last: null, spin: 0, hot: 0, to: null, toT: 0, sure: 0 };
  place(G, -1); return G;
}
const ev = (G, n, d = {}) => G.ev.push({ n, ...d });
export const owner = G => G.ball.own; const b0 = owner;
const dir = p => p.side ? -1 : 1;
function place(G, kick) {                         // 자리에 선다. kick: 구멍공을 칠 편(-1 땅공)
  const b = G.ball; Object.assign(b, { x: W / 2, z: H / 2, y: 0, vx: 0, vz: 0, vy: 0, own: null, hot: 0, to: null, sure: 0 });
  for (const p of G.ps) { const d = dir(p), back = p.keeper ? W / 2 - 70 : [70, 250, 300][p.i] + (kick >= 0 && kick !== p.side ? 110 : 0); p.x = W / 2 - d * back; p.z = p.keeper ? H / 2 : [H / 2, 90, 270][p.i]; p.vx = p.vz = 0; p.face = d; p.stun = 0; p.charge = 0; p.swing = 9; p.lock = 0; p.was = false; p.turn = p.ask = p.tryT = 0; p.askT = 1 + G.rnd() * 1.5; p.dash = 0; p.call = 0; p.plan = {}; p.y = p.vy = 0; p.dive = p.down = 0; }
  G.roll = null; G.dok = null; if (G.rollIn < 7) G.rollIn = 7;
}
function give(G, p) { const b = G.ball; b.own = p; b.last = p; b.y = 0; b.vx = b.vz = b.vy = 0; b.hot = 0; p.charge = 0; b.to = null; b.sure = 0; if (p.human) p.turn = TURN; }

export function shoot(G, p, pw, tx, tz, kind = 'shot') {
  const b = G.ball, sweet = kind === 'shot' && pw > .72 && pw < .97, a0 = Math.atan2(tz - p.z, tx - b.x), er = p.human ? (sweet ? .02 : .07) : p.sk.err, a = a0 + (kind === 'shot' ? (G.rnd() + G.rnd() + G.rnd() - 1.5) * 1.3 * er : 0);
  const v = kind === 'shot' ? (520 + 640 * pw) * (sweet ? 1.12 : 1) * (.85 + .15 * p.pow) : pw;
  b.own = null; b.to = null; b.sure = 0; b.last = p; b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.vy = kind === 'shot' && pw > .8 ? 190 : 0; b.y = 8; b.hot = kind === 'shot' ? pw : 0; b.fire = sweet; p.lock = .32; p.swing = 0; p.hitDone = true; p.charge = 0; p.face = Math.cos(a) >= 0 ? 1 : -1;
  if (kind === 'shot') { G.shots[p.side]++; ev(G, 'shot', { p, pw, sweet }); } else ev(G, kind, { p });
}
const mates = (G, p) => G.ps.filter(q => q.side === p.side && q !== p), foes = (G, p) => G.ps.filter(q => q.side !== p.side);
export function passTo(G, p, ax = 0, az = 0) {    // 줄 사람: 미는 쪽에 있고, 가로막는 사람이 없는 동료
  let best = null, bs = -9; for (const q of mates(G, p)) { const dx = q.x - p.x, dz = q.z - p.z, L = hyp(dx, dz) || 1; let s = (ax || az) ? (dx * ax + dz * az) / L : dx * dir(p) / L * .6; if (q.keeper) s -= .7; if (L < 90) s -= .5; s -= L / 2600; for (const f of foes(G, p)) { const k = ((f.x - p.x) * dx + (f.z - p.z) * dz) / L / L; if (k > .08 && k < 1 && hyp(p.x + dx * k - f.x, p.z + dz * k - f.z) < 46) s -= .55; } if (s > bs) { bs = s; best = q; } } return best;
}
function pass(G, p, q, sure) { const L = hyp(q.x - p.x, q.z - p.z), v = Math.min(900, 420 + L * .72), t = L / v; shoot(G, p, v, q.x + q.vx * t * .8, cl(q.z + q.vz * t * .8, 12, H - 12), 'pass'); if (sure || q.human) { G.ball.to = q; G.ball.toT = 0; G.ball.sure = sure ? 1 : 0; } if (sure && p.human) q.fed = 3; q.ask = 0; }
// 치기: 거리로 들어갈지를 먼저 정한다. 들어갈 공은 아무도 못 막고, 안 들어갈 공은 문 옆으로 빗나가거나 문기둥 · 문지기에 막힌다
function kick(G, p) {
  const b = G.ball, g = goalX(p.side), d = Math.abs(g - p.x), q = (p.fed > 0 ? Math.min(.9, goalChance(d / W) + .2) : goalChance(d / W) * (p.human || p.side ? 1 : AID)), ok = G.rnd() < q, far = d / W, wide = !ok && G.rnd() < .5, up = G.rnd() < .5;
  const tz = ok ? cl(H / 2 + (G.rnd() - .5) * 130, GZ[0] + 26, GZ[1] - 26) : wide ? (up ? GZ[0] - 34 : GZ[1] + 34) : (up ? GZ[0] + 4 : GZ[1] - 4), dx = Math.abs(g - b.x) || 1;
  b.own = null; b.to = null; b.last = p; p.lock = .32; p.swing = 0; p.hitDone = true; p.face = dir(p); const a = Math.atan2(tz - b.z, (g - b.x) || dir(p)), v = 760 + 520 * Math.min(1, far * 1.6); b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; b.y = 8; b.vy = far > .15 ? 150 : 60; b.hot = .9; b.fire = far <= .1; b.sure = ok ? 2 : 3;
  G.shots[p.side]++; ev(G, 'shot', { p, pw: .8, sweet: b.fire, chance: q, ok });
}
function fumble(G, p) { const b = G.ball, a = G.rnd() * 6.283; b.own = null; b.to = null; b.sure = 0; b.last = p; b.vx = Math.cos(a) * 330; b.vz = Math.sin(a) * 260; b.vy = 170; b.y = 10; b.hot = 0; b.fire = false; p.lock = .7; ev(G, 'fumble', { p }); }

const rankOf = (G, p) => hyp(G.ball.x - p.x, G.ball.z - p.z);
// ---------- 컴퓨터가 앉은 자리의 생각 ----------
export function think(G, p, dt) {
  const I = p.in, b = G.ball, o = b.own, d = dir(p), P = p.plan, gx = goalX(p.side), hx = goalX(1 - p.side); I.pass = false; p.th -= dt;
  const go = (x, z, k = 1) => { const dx = x - p.x, dz = z - p.z, L = hyp(dx, dz); if (L < 10) { I.mx = I.mz = 0; return; } const s = Math.min(1, L / 40) * k; I.mx = dx / L * s; I.mz = dz / L * s; };
  if (o === p) {
    const fs = foes(G, p), near = fs.reduce((a, f) => { const L = hyp(f.x - p.x, f.z - p.z); return L < a[0] ? [L, f] : a; }, [999, null]), dg = Math.abs(gx - p.x);
    if (P.shoot) { P.shoot -= dt; I.hit = P.shoot > 0; if (P.shoot <= 0) P.shoot = 0; go(gx, p.z, .5); return; }
    I.hit = false;
    if (p.th <= 0) { p.th = p.sk.react * (.7 + G.rnd() * .6);
      if (p.fed > 0 && dg < 1000 && (dg < 620 || near[0] < 120)) { P.shoot = .2; return; }
      const me = mates(G, p).find(m => m.human && m.call > 0), q = me || passTo(G, p); if (me && G.rnd() < .9) { P.to = me; P.sure = 1; I.pass = true; return; } if (q && q.call > 0 && G.rnd() < .85) { P.to = q; I.pass = true; return; }
      if (dg < 760 && (G.rnd() < .45 + (760 - dg) / 900 || (near[0] < 90 && G.rnd() < .5))) { P.shoot = .25 + G.rnd() * .42; return; }
      if (q && near[0] < 150 && G.rnd() < .55) { P.to = q; I.pass = true; return; }
      P.z = near[1] && near[0] < 230 ? cl(p.z + (p.z >= near[1].z ? 1 : -1) * 130, 30, H - 30) : cl(H / 2 + (G.rnd() - .5) * 220, 40, H - 40);
      if (near[0] < 110 && G.rnd() < .3) I.pass = !q; }
    go(gx - d * 60, P.z ?? H / 2); return;
  }
  I.hit = false;
  if (p.keeper) { const near = Math.abs(b.x - hx) < 330 && !(o && o.side === p.side), z = cl(b.z + b.vz * .12, GZ[0] + 8, GZ[1] - 8); if (near && hyp(b.x - p.x, b.z - p.z) < 170) go(b.x, b.z); else go(hx + d * 46, z); }
  else {
    const pack = G.ps.filter(q => q.side === p.side && !q.keeper && !q.human || q === p), rank = pack.map(q => [hyp(b.x - q.x, b.z - q.z), q]).sort((x, y) => x[0] - y[0]).findIndex(x => x[1] === p);
    if (o && o.side === p.side) { const L = [[210, .22], [-190, .78], [330, .7]][p.i % 3]; go(cl(b.x + d * L[0], 90, W - 90), H * L[1]); }
    else if (rank === 0 && (p.side || hyp(b.x - p.x, b.z - p.z) < hyp(b.x - G.me.x, b.z - G.me.z) * 1.25)) { const tl = o ? .12 : .22; go(b.x + b.vx * tl + (o ? -d * 14 : 0), b.z + b.vz * tl); }
    else { const f = foes(G, p).filter(q => q !== o && !q.keeper)[(p.i + rank) % Math.max(1, foes(G, p).filter(q => q !== o && !q.keeper).length)]; if (f) go((f.x * 1.6 + hx) / 2.6, (f.z * 2 + H / 2) / 3); else go((b.x + hx) / 2, H / 2); }
  }
  if (!p.keeper) for (const q of mates(G, p)) { const dx = p.x - q.x, dz = p.z - q.z, L = hyp(dx, dz); if (L < 150 && (rankOf(G, p) > rankOf(G, q) || q.human)) { const k = (1 - L / 150) * 1.1; I.mx += (dx / (L || 1)) * k; I.mz += (L ? dz / L : 1) * k + (Math.abs(dz) < 20 ? (p.i % 2 ? .4 : -.4) * k : 0); } } { const r = G.roll; if (r && Math.abs(r.x - p.x) < 80 && (r.warn > 0 || (p.z - r.z) * r.vz > 0)) I.mx += (p.x >= r.x ? 1 : -1) * .9; }   // 굴러오는 눈덩이는 옆으로 비킨다
  { const m = hyp(I.mx, I.mz); if (m > 1) { I.mx /= m; I.mz /= m; } }   // 우리 편끼리 뭉치지 않게 벌린다
  if (o && o.side !== p.side && hyp(o.x - p.x, o.z - p.z) < 72 && p.th <= 0) { p.th = p.sk.react + .55 + G.rnd() * .5; I.hit = true; }
  else if (o && o.side !== p.side && !p.keeper && p.dashCd <= 0 && p.th <= 0 && hyp(o.x - p.x, o.z - p.z) < 190 && G.rnd() < dt * 1.1) { p.th = .8; I.hit = true; }
  else if (!o && b.y < 60 && hyp(b.x - p.x, b.z - p.z) < 70 && Math.abs(gx - p.x) < 460 && p.th <= 0) { p.th = p.sk.react + .4; I.hit = true; }
}

// ---------- 한 걸음 ----------
function act(G, p, dt) {
  const I = p.in, b = G.ball, own = b.own === p, sp = p.base * (p.human ? 1 : p.sk.spd) * (G.n === 1 && p.side ? 1 - .11 * cl(G.score[1] - G.score[0], -3, 3) : 1) * (own ? (p.human ? .97 : p.fed > 0 ? 1.08 : .9) : 1) * (p.charge > 0 ? .6 : 1) * (p.dash > 0 ? 1.55 : 1) * (p.swing < .3 ? .55 : 1);
  p.swing += dt; p.lock = Math.max(0, p.lock - dt); p.dash = Math.max(0, p.dash - dt); p.dashCd = Math.max(0, p.dashCd - dt); p.call = Math.max(0, p.call - dt); p.turn = Math.max(0, p.turn - dt); p.ask = Math.max(0, p.ask - dt); p.tryT = Math.max(0, p.tryT - dt); if (own || p.fed > 3) p.fed = Math.max(0, p.fed - dt);
  if (p.y > 0 || p.vy > 0) { p.y += p.vy * dt; p.vy -= 1500 * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; ev(G, 'land', { p }); } }
  p.down = Math.max(0, p.down - dt);
  if (p.dive > 0) {                                // 몸을 날렸다: 닿으면 뺏고, 못 닿으면 엎어진다
    p.dive -= dt; const o = b.own; let got = false;
    if (o && o.side !== p.side && o.y < 26 && hyp(o.x - p.x, o.z - p.z) < 62) { got = true; if (G.rnd() < (p.human ? .8 : p.sk.steal + .12)) { fell(G, o, .8); give(G, p); ev(G, 'steal', { p, o, dive: true }); } else ev(G, 'miss', { p }); }
    else if (!o && b.y < 70 && hyp(b.x - p.x, b.z - p.z) < 58) { got = true; give(G, p); ev(G, 'trap', { p }); }
    if (got) p.dive = 0; else if (p.dive <= 0) { fell(G, p, .5); ev(G, 'flop', { p }); } p.was = I.hit;
  } else if (p.stun > 0) { p.stun -= dt; p.vx *= .86; p.vz *= .86; p.charge = 0; p.was = I.hit; }
  else {
    const k = Math.min(1, dt * 11); p.vx += (I.mx * sp - p.vx) * k; p.vz += (I.mz * sp * .8 - p.vz) * k; if (Math.abs(I.mx) > .15) p.face = I.mx > 0 ? 1 : -1; else if (!own && !p.human && Math.abs(b.x - p.x) > 20) p.face = b.x > p.x ? 1 : -1;
    if (p.human) {                                  // 사람 자리: 단추 하나(hit)를 누르는 순간마다 한 번
      const tap = I.hit && !p.was;
      if (own) { if (tap && p.turn <= 0) kick(G, p); }
      else if (tap && p.swing > TRY) { const o = b.own, L = hyp(b.x - p.x, b.z - p.z); p.swing = 0; p.hitDone = true; if (Math.abs(b.x - p.x) > 12) p.face = b.x > p.x ? 1 : -1;
        if (!o && L < GRAB && b.y < 90 && p.lock <= 0) { if (G.rnd() < CATCH) { give(G, p); ev(G, 'grab', { p }); } else ev(G, 'slip', { p }); }
        else if (o && o.side !== p.side && hyp(o.x - p.x, o.z - p.z) < 100 && p.tryT <= 0) { p.tryT = .4; if (G.rnd() < CATCH - (o.dash > 0 ? .2 : 0)) { o.stun = .55; o.charge = 0; give(G, p); p.lock = 0; ev(G, 'steal', { p, o }); } else ev(G, 'miss', { p }); }
        else ev(G, 'swing', { p }); }
    } else if (own) { if (I.hit) p.charge = Math.min(1, p.charge + dt / .75);
      if (!I.hit && p.was && p.charge > 0) {                                     // 놓는 순간 친다
        kick(G, p);                                                               // 컴퓨터 아이도 똑같이 거리로 들어갈 확률이 정해진다
      } }
    else { p.charge = 0; if (I.hit && !p.was && p.swing > .42) { p.swing = 0; p.hitDone = false; const L = hyp(b.x - p.x, b.z - p.z);
      if (L > 80 && L < 230 && p.dashCd <= 0) { p.dive = .34; p.dashCd = 1.6; const a = Math.atan2(b.z - p.z, b.x - p.x); p.vx = Math.cos(a) * 640; p.vz = Math.sin(a) * 520; p.face = p.vx >= 0 ? 1 : -1; ev(G, 'dive', { p }); }
      else ev(G, 'swing', { p }); } }
    if (I.pass && b.own === p) {
      if (p.human) { const q = mates(G, p).filter(m => m.ask > 0).sort((u, v) => v.ask - u.ask)[0]; if (q) pass(G, p, q, true); else if (G.n > 1) fumble(G, p); }
      else { const q = p.plan.to || passTo(G, p); if (q) pass(G, p, q, p.plan.sure && q.human); else if (p.dashCd <= 0) { p.dash = .45; p.dashCd = 1.8; ev(G, 'dash', { p }); } p.plan.to = null; p.plan.sure = 0; } }
    else if (I.pass && b.own && b.own.side === p.side) { p.call = 1; ev(G, 'call', { p }); }
    else if (I.pass && p.dashCd <= 0) { p.dash = .4; p.dashCd = 1.8; ev(G, 'dash', { p }); }
    if (I.dash && p.dashCd <= 0) { p.dash = .45; p.dashCd = 1.8; ev(G, 'dash', { p }); }
    p.was = I.hit;
  }
  if (!p.hitDone && p.swing > .09) {                                             // 막대가 닿는 순간
    p.hitDone = true; const o = b.own;
    if (o && o.side !== p.side && o.y < 26 && hyp(o.x - p.x, (o.z - p.z)) < 84 && (o.x - p.x) * p.face > -34) {
      if (G.rnd() < p.sk.steal * (o.human && G.n > 1 ? HOLD : 1) - (o.dash > 0 ? .25 : 0)) { o.stun = .55; o.charge = 0; give(G, p); p.lock = 0; ev(G, 'steal', { p, o }); } else ev(G, 'miss', { p });
    } else if (!o && b.y < 90 && hyp(b.x - p.x, b.z - p.z) < 88) { const g = goalX(p.side); shoot(G, p, .7, g, cl(p.z + I.mz * 150, GZ[0] + 24, GZ[1] - 24)); }
  }
  p.x = cl(p.x + p.vx * dt, 16, W - 16); p.z = cl(p.z + p.vz * dt, 8, H - 6); p.dist += hyp(p.vx, p.vz) * dt;
}
function fell(G, p, t, keep) { p.stun = Math.max(p.stun, t); p.down = p.stun; p.charge = 0; p.dive = 0; p.vx *= .5; p.vz *= .5; if (G.ball.own === p && !keep) { const b = G.ball; b.own = null; b.to = null; b.sure = 0; b.last = p; b.vx = (G.rnd() - .5) * 360; b.vz = (G.rnd() - .5) * 300; b.vy = 170; b.y = 10; p.lock = .5; } }
// 훼방꾼: 눈 녹는 입춘 언덕에서 커다란 눈덩이가 굴러 내려와 운동장을 가로지른다. 비켜 가고, 못 비키면 나동그라진다(몰던 공은 놓치지 않는다)
// 훼방꾼 도깨비: 뛰어들어 임자 없는 공을 물고 달아난다. 아이가 몰고 있는 공은 건드리지 못한다(2026-12-30 아강님: 공은 상대 아이만 낚아챈다). 때리거나 몸을 날려 빼앗으면 펑 하고 빗자루로 변한다
function goblin(G, dt) {
  const D = G.dok, b = G.ball; if (D.warn > 0) { D.warn -= dt; if (D.warn <= 0) ev(G, 'dok', { p: D }); return; }
  D.t += dt; D.stun = Math.max(0, D.stun - dt); const has = b.own === D; if (D.had && !has || D.t > 7.5) { if (has) { b.own = null; b.last = null; b.vx = (G.rnd() - .5) * 500; b.vz = (G.rnd() - .5) * 300; b.vy = 220; b.y = 20; } G.dok = null; G.rollIn = 13 + G.rnd() * 10; ev(G, 'dokgone', { p: D, stolen: D.had && !has }); return; }
  D.hop = Math.max(0, (D.hop || 0) - dt); D.y = D.hop > 0 ? 30 + Math.abs(Math.sin(D.hop * 7)) * 34 : 0;   // 빼앗은 뒤 잠깐은 겅중겅중 뛰어 피한다
  let tx, tz; if (has) { const n = G.ps.reduce((a, p) => { const L = hyp(p.x - D.x, p.z - D.z); return L < a[0] ? [L, p] : a; }, [9999, null])[1]; if ((D.th -= dt) <= 0) { D.th = .5; D.tx = cl(D.x + (D.x >= n.x ? 1 : -1) * 420, 240, W - 240); D.tz = cl(D.z + (D.z >= n.z ? 1 : -1) * 170, 30, H - 30); if (Math.abs(D.tx - D.x) < 60) D.tx = cl(D.x + (D.x > W / 2 ? -1 : 1) * 520, 240, W - 240); } tx = D.tx; tz = D.tz; } else { tx = b.x; tz = b.z; }
  const L = hyp(tx - D.x, tz - D.z) || 1, sp = has ? (D.hop > 0 ? 430 : 285) : 390, k = Math.min(1, dt * 7); D.vx += ((tx - D.x) / L * sp - D.vx) * k; D.vz += ((tz - D.z) / L * sp - D.vz) * k; D.x += D.vx * dt; D.z += D.vz * dt; D.dist += hyp(D.vx, D.vz) * dt; if (Math.abs(D.vx) > 30) D.face = D.vx > 0 ? 1 : -1;
  if (!has && !b.to && b.sure < 2 && b.y < 60 && hyp(b.x - D.x, b.z - D.z) < 50) { if (b.own) return; b.own = D; b.vx = b.vz = b.vy = 0; b.y = 0; b.fire = false; D.had = true; D.th = 0; D.hop = .9; ev(G, 'dokgrab', { p: D }); }
}
function rolling(G, dt) {
  if (G.dok) { goblin(G, dt); return; }
  const r = G.roll; if (!r) { G.rollIn -= dt; if (G.rollIn <= 0 && G.rnd() < .5) { const k = ['d', 'd2', 'd3'][G.rnd() * 3 | 0]; G.dok = { id: k, side: 2, x: cl(G.ball.x + (G.rnd() < .5 ? -1 : 1) * 420, 200, W - 200), z: 6, y: 0, vx: 0, vz: 0, face: 1, dist: 0, dash: 0, stun: 0, charge: 0, lock: 0, down: 0, dive: 0, t: 0, th: 0, warn: .9, had: false }; ev(G, 'dokwarn', { p: G.dok }); G.rollIn = 1; return; } if (G.rollIn <= 0) { const dn = G.rnd() < .5; G.roll = { x: cl(G.ball.x + (G.rnd() - .5) * 500, 260, W - 260), z: dn ? -70 : H + 70, vz: (dn ? 1 : -1) * 270, vx: (G.rnd() - .5) * 160, warn: 1.1, on: false, hit: new Set(), a: 0 }; ev(G, 'rollwarn', { r: G.roll }); } return; }
  if (r.warn > 0) { r.warn -= dt; if (r.warn <= 0) { r.on = true; ev(G, 'roll', { r }); } return; }
  r.x += r.vx * dt; r.z += r.vz * dt; r.a += dt * 6 * Math.sign(r.vz);
  for (const p of G.ps) if (!r.hit.has(p) && hyp(p.x - r.x, p.z - r.z) < 58) { r.hit.add(p); fell(G, p, .8, true); p.vx = Math.sign(p.x - r.x || 1) * 330; ev(G, 'squash', { p }); }
  const b = G.ball; if (!b.own && b.y < 60 && hyp(b.x - r.x, b.z - r.z) < 60 && !r.hit.has(b)) { r.hit.add(b); b.vx = Math.sign(b.x - r.x || 1) * 520; b.vz += r.vz; b.vy = 200; ev(G, 'wall'); }
  if (r.z < -90 || r.z > H + 90) { G.roll = null; G.rollIn = 15 + G.rnd() * 12; ev(G, 'rollend'); }
}
function moveBall(G, dt) {
  const b = G.ball; if (b.own) { const p = b.own, w = Math.sin(p.dist * .055) * 9; const nx = p.x + p.face * (58 + w), nz = p.z + 5; b.spin += (nx - b.x) * .05; b.x = nx; b.z = nz; b.y = p.y * .8; return; }
  if (b.to) { const q = b.to; b.toT += dt; if (q.stun > 0 || b.toT > 2.2) { b.to = null; b.sure = 0; } else if (hyp(q.x - b.x, q.z - b.z) < 56) { const from = b.last; give(G, q); ev(G, 'trap', { p: q, from }); return; } else { const a = Math.atan2(q.z - b.z, q.x - b.x), v = Math.max(480, hyp(b.vx, b.vz)); b.vx = Math.cos(a) * v; b.vz = Math.sin(a) * v; } }   // 받을 사람이 정해진 공은 그 사람에게 간다
  b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; b.spin += b.vx * dt * .05;
  if (b.y !== 0 || b.vy !== 0) { b.vy -= 620 * dt; if (b.y <= 0) { b.y = 0; b.vy = b.vy < -90 ? -b.vy * .42 : 0; } }
  const v = hyp(b.vx, b.vz); if (v > 0 && b.y < 4 && b.sure < 2) { const n = Math.max(0, v - (180 + v * .32) * dt); b.vx *= n / v; b.vz *= n / v; } b.hot = v > 420 ? b.hot : 0;
  if (b.z < 6) { b.z = 6; b.vz = Math.abs(b.vz) * .7; if (v > 260) ev(G, 'wall'); } if (b.z > H - 4) { b.z = H - 4; b.vz = -Math.abs(b.vz) * .7; if (v > 260) ev(G, 'wall'); }
  for (const side of [0, 1]) { const g = goalX(side), out = side ? b.x < 4 : b.x > W - 4; if (!out) continue;
    if (b.z > GZ[0] && b.z < GZ[1] && b.y < 175 && b.sure !== 3) { goal(G, side); return; }
    const post = Math.min(Math.abs(b.z - GZ[0]), Math.abs(b.z - GZ[1])) < 16; ev(G, post || b.sure === 3 && b.z > GZ[0] && b.z < GZ[1] ? 'post' : 'wall'); b.sure = 0; b.fire = false; b.x = side ? 5 : W - 5; b.vx *= -.62; }
  if (b.sure === 1 || b.sure === 2) return;       // 주기로 했거나 들어갈 공은 가로채지 못한다. 사람 자리는 [잡기]를 눌러야 잡힌다
  for (const p of G.ps) { if (p.human || p.stun > 0 || p.lock > 0 || b.y > 62) continue; const L = hyp(b.x - p.x, b.z - p.z); if (L > (p.keeper ? 46 : 42)) continue;
    const vv = hyp(b.vx, b.vz), mate = b.last && b.last.side === p.side; if (vv > 640 && !(mate && b.hot === 0)) { if (b.last === p) continue; if (b.fire && vv > 700) { if (p.lock) continue; fell(G, p, .9); p.lock = .9; b.last = b.last; b.vx *= .82; b.vz += (G.rnd() - .5) * 60; ev(G, 'blast', { p }); continue; } if (G.rnd() < (p.keeper ? KEEP : .26) - (vv - 640) / 1500) { give(G, p); ev(G, 'block', { p }); } else { p.lock = .3; b.vx *= -.25 + G.rnd() * .9; b.vz += (G.rnd() - .5) * 420; b.last = p; b.hot = 0; ev(G, 'deflect', { p }); } }
    else { const from = b.last; give(G, p); ev(G, 'trap', { p, from }); } return; }
}
function goal(G, side) { const b = G.ball; G.score[side]++; G.phase = 'goal'; G.pt = 0; G.scorer = b.last && b.last.side === side ? b.last : null; G.own = !G.scorer; G.gside = side; b.vx *= .12; b.vz *= .12; ev(G, 'goal', { side, p: G.scorer }); if (G.score[side] >= GOAL || G.extra) { G.winner = side; } }
function push(G) { const ps = G.ps; for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const a = ps[i], b = ps[j], dx = b.x - a.x, dz = b.z - a.z, L = hyp(dx, dz) || 1; if (L < 44) { const k = (44 - L) * .25; a.x -= dx / L * k; a.z = cl(a.z - dz / L * k, 8, H - 6); b.x += dx / L * k; b.z = cl(b.z + dz / L * k, 8, H - 6); } } }

export function tapToss(G) { if (G.phase === 'toss' && G.toss.me == null && G.pt > .3) { G.toss.me = G.pt - G.toss.len; ev(G, 'tosshit', { side: 0, off: G.toss.me }); } }
export function step(G, dt = STEP) {
  G.t += dt; G.pt += dt; const T = G.toss;
  if (G.phase === 'toss') {                       // 땅공: 던져 올린 공이 떨어지는 때(len)에 가깝게 친 편이 먼저 친다
    if (T.foe == null) T.foe = (G.rnd() + G.rnd() - 1) * ({ easy: .34, normal: .24, hard: .15 })[G.level];
    if (G.pt > T.len + .4) { const m = T.me == null ? 9 : Math.abs(T.me), f = Math.abs(T.foe); G.start = m <= f ? 0 : 1; ev(G, 'tosswin', { side: G.start }); place(G, G.start); G.phase = 'hole'; G.pt = 0; } return; }
  if (G.phase === 'hole') { if (G.pt > 1.1) { const p = G.ps.find(q => q.side === G.start && !q.i); p.x = W / 2 - dir(p) * 40; p.z = H / 2 - 5; give(G, p); G.phase = 'play'; G.pt = 0; ev(G, 'hole', { p }); } return; }
  if (G.phase === 'goal') { moveBall2(G, dt); if (G.pt > 2.6) { if (G.winner != null) { finish(G); return; } G.start = 1 - G.gside; place(G, G.start); G.phase = 'hole'; G.pt = 0; } return; }
  if (G.phase === 'over') return;
  const c0 = G.clock; G.clock -= dt; if (c0 > 10 && G.clock <= 10 && !G.extra) ev(G, 'hurry');
  if (G.clock <= 0) { if (G.score[0] !== G.score[1]) { G.winner = G.score[0] > G.score[1] ? 0 : 1; finish(G); return; } if (!G.extra) { G.extra = true; G.clock = EXTRA; ev(G, 'extra'); } else { G.winner = -1; finish(G); return; } }
  for (const p of G.ps) if (!p.human) think(G, p, dt);
  if (G.n > 1 && b0(G) === G.me) { const L = mates(G, G.me).filter(m => m.stun <= 0); if (!L.some(m => m.ask > 0)) { G.askT = (G.askT ?? .9) - dt; if (G.askT <= 0) { const q = passTo(G, G.me) || L[0]; if (q && q.stun <= 0 && !q.keeper && q.x > G.me.x + 60 && !foes(G, q).some(f => hyp(f.x - q.x, f.z - q.z) < 90)) { q.ask = ASK; ev(G, 'ask', { p: q }); } G.askT = q && q.ask > 0 ? ASK + .7 + G.rnd() * 1.3 : .25; } } } else { G.askT = .5 + G.rnd() * .8; for (const p of G.ps) p.ask = 0; }
  for (const p of G.ps) act(G, p, dt); push(G); rolling(G, dt); moveBall(G, dt); for (const p of G.ps) p.in.pass = p.in.dash = false;
}
function moveBall2(G, dt) { const b = G.ball; b.x += b.vx * dt; b.z += b.vz * dt; b.y = Math.max(0, b.y - 200 * dt); }
function finish(G) { G.phase = 'over'; G.over = true; G.pt = 0; ev(G, 'over', { side: G.winner }); }
