// 설날 미니게임 「하늘 널뛰기」 — 규칙만(그리기 없음). 화면과 자동 시험(tools/sim_neol.mjs)이 같은 파일을 쓴다. 2026-12-27 아강님: 재미의 기준은 절기의 본게임
// 두 집이 널 하나씩에 둘이 올라 번갈아 솟는다. 나는 늘 「떠 있는 사람」을 움직인다. 하늘의 복을 모으고 제 널 끝으로 내려서야 짝이 다시 솟는다
// 세게 내려설수록 짝이 높이 솟고, 높을수록 귀한 복이 있다. 하늘에서 상대를 만나면 위에 있는 쪽이 밟고 더 솟는다. 눈뭉치는 흥부와 놀부가 반반 확률로 상대 집에 던지고, 까치도 반반으로 한 집을 노린다(2026-12-28 아강님)
export const TIME = 60, HALF = 165, EDGE = 760, G0 = 900, STEP = 1 / 60;
export const KIND = { bok: { v: 1, r: 40 }, coin: { v: 2, r: 42 }, kite: { v: 3, r: 48 }, gold: { v: 5, r: 46 } };
const BAND = [['bok', 190, 640], ['bok', 260, 760], ['coin', 700, 1080], ['kite', 1080, 1480], ['gold', 1480, 1820]], COUNT = [6, 5, 7, 5, 3];
export const LV = { easy: { err: 58, dive: .25, see: .5, spd: .8 }, normal: { err: 44, dive: .45, see: .72, spd: .9 }, hard: { err: 28, dive: .65, see: .95, spd: 1 } };
export const AID = { pull: 2.5, wide: 50 }, WIND = .75;   // 나에게만 주는 착지 도움 · 눈뭉치를 치켜들고 던지기까지
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
export const boardX = s => s ? 320 : -320;
export function newGame(level = 'normal', rnd = Math.random) {
  const T = s => ({ s, bx: boardX(s), up: 0, score: 0, best: 0, snow: 0, land: 9, chain: 0, m: [0, 1].map(i => ({ s, i, x: boardX(s) + (i ? 1 : -1) * 130, y: 0, vx: 0, vy: 0, dir: i ? -1 : 1, st: i ? 'wait' : 'air', hurt: 0, spin: 0, dive: false, fall: 0 })) });
  const G = { t: 0, left: TIME, level, rnd, T: [T(0), T(1)], items: [], birds: [], balls: [], birdIn: 5, ballIn: 5, thrower: rnd() < .5 ? 0 : 1, over: false, winner: null, ev: [], in: { mx: 0, a: false }, ai: { th: 0, tx: null, dive: false, off: 0 } };
  BAND.forEach((b, i) => { for (let k = 0; k < COUNT[i]; k++) spawn(G, i, k / COUNT[i]); }); G.T[0].m[0].vy = G.T[1].m[0].vy = 860; return G;
}
const ev = (G, n, d = {}) => G.ev.push({ n, ...d });
function spawn(G, i, u = G.rnd()) { const [k, a, b] = BAND[i]; G.items.push({ k, band: i, x: -EDGE + 90 + ((u + G.rnd() * .14) % 1) * (EDGE - 90) * 2, y: a + G.rnd() * (b - a), ph: G.rnd() * 6, dead: 0, drift: (G.rnd() - .5) * 26 }); }
export const flyer = t => t.m[t.up], tip = (t, i) => t.bx + (i ? 1 : -1) * 130;
function launch(G, t, v) { const o = 1 - t.up, w = t.m[o]; t.up = o; t.land = 0; w.st = 'air'; w.y = 0; w.vy = v; w.vx = 0; w.x = tip(t, o); w.dive = false; w.hurt = 0; }
function drop(G, m, n) { const t = G.T[m.s], k = Math.min(n, t.score); t.score -= k; for (let i = 0; i < k; i++) G.items.push({ k: 'bok', band: -1, x: m.x + (G.rnd() - .5) * 150, y: m.y + 40 + G.rnd() * 90, ph: G.rnd() * 6, dead: 0, drift: 0, vy: 160 + G.rnd() * 120, age: 0 }); return k; }
export function flight(m) { const g = G0 * (m.dive && m.vy < 0 ? 2.5 : 1); return (m.vy + Math.sqrt(Math.max(0, m.vy * m.vy + 2 * g * m.y))) / g; }   // 땅에 닿기까지 남은 시간
function man(G, m, I, dt, sp) {
  const t = G.T[m.s]; m.hurt = Math.max(0, m.hurt - dt); if (m.st !== 'air') return;
  const mx = m.hurt > 0 ? 0 : I.mx; m.vx += (mx * 470 * sp - m.vx) * Math.min(1, dt * (m.hurt > 0 ? 1 : 7)); if (Math.abs(mx) > .15) m.dir = mx > 0 ? 1 : -1;
  const dv = I.a && !m.hurt; if (dv && !m.dive) ev(G, 'dive', { m }); m.dive = dv; m.vy -= G0 * (m.dive ? (m.vy > 0 ? 2.2 : 2.5) : 1) * dt; m.vy = Math.max(m.vy, -1900); m.x = cl(m.x + m.vx * dt, -EDGE, EDGE); m.y += m.vy * dt;
  if (!m.s && m.vy < 0 && !m.hurt && flight(m) < .8) { const e = tip(t, m.i) - m.x; if (Math.abs(e) < 280) m.x += e * Math.min(1, dt * AID.pull); }   // 착지 도움: 널 끝 가까이 내려오면 살짝 끌어당긴다
  t.best = Math.max(t.best, m.y);
  for (const q of G.items) if (!q.dead && hyp(q.x - m.x, q.y - (m.y + 80)) < KIND[q.k].r + 46 && !(q.age < .35)) { q.dead = .001; t.score += KIND[q.k].v; ev(G, 'get', { m, q, v: KIND[q.k].v }); }
  if (m.y > 0) return; m.y = 0;
  const d = Math.abs(m.x - tip(t, m.i)), on = Math.abs(m.x - t.bx) < HALF + 34 + (m.s ? 0 : AID.wide);
  if (!on) { m.st = 'snow'; m.fall = 1.5; m.vx = m.vy = 0; t.chain = 0; ev(G, 'miss', { m }); return; }
  const perfect = d < 36, imp = Math.min(1900, -m.vy), wrong = (m.x - t.bx) * (m.i ? 1 : -1) < -20, v = cl((imp * .78 + 225) * (perfect ? 1.1 : d < 95 ? 1 : wrong ? .66 : .84), 620, 1790);
  t.chain = perfect ? t.chain + 1 : 0; m.st = 'wait'; m.x = tip(t, m.i); m.vx = m.vy = 0; m.dive = false; m.dir = m.i ? -1 : 1; launch(G, t, v); ev(G, 'land', { m, perfect, wrong, v, imp, chain: t.chain });
}
export function think(G, dt) {                                                // 흥부네(상대) 떠 있는 사람
  const t = G.T[1], m = flyer(t), A = G.ai, lead = cl((t.score - G.T[0].score) / 45, 0, 1), L0 = LV[G.level], L = { err: L0.err * (1 + lead * .7), dive: L0.dive * (1 - lead * .8), see: L0.see * (1 - lead * .65), spd: L0.spd * (1 - lead * .15) }, I = { mx: 0, a: false }; if (m.st !== 'air') return I; const left = flight(m), home = tip(t, m.i) + A.off, need = Math.abs(home - m.x) / (400 * L.spd);
  if (m.vy > 200 && A.new !== m) { A.new = m; A.off = (G.rnd() + G.rnd() - 1) * 2 * L.err; A.dive = G.rnd() < L.dive; A.th = 0; }
  A.th -= dt; if (A.th <= 0) { A.th = .22 + G.rnd() * .2; A.tx = null; if (left > need + .45 && G.rnd() < L.see) { let b = null, bs = 1e9; for (const q of G.items) if (!q.dead) { const dy = q.y - m.y - 80, tt = m.vy > 0 && dy > 0 ? dy / Math.max(200, m.vy * .7) : dy < 0 ? Math.sqrt(-2 * dy / G0) : 9, dx = Math.abs(q.x - m.x); if (dx > 400 * tt + 40) continue; const s = dx + tt * 120 - KIND[q.k].v * 60; if (s < bs) { bs = s; b = q; } } if (b) A.tx = b.x; } }
  const go = left < need + .4 || A.tx == null ? home : A.tx, dx = go - m.x; I.mx = cl(dx / 55, -1, 1) * L.spd; if (A.dive && m.vy < -120 && Math.abs(home - m.x) < 70) I.a = true; return I;
}
export function step(G, dt) {
  if (G.over) return; G.t += dt; G.left -= dt; for (const t of G.T) t.land += dt;
  const I1 = think(G, dt); man(G, flyer(G.T[0]), G.in, dt, 1); man(G, flyer(G.T[1]), I1, dt, 1);
  for (const t of G.T) for (const m of t.m) if (m.st === 'snow') { m.fall -= dt; if (m.fall <= 0) { m.x = tip(t, m.i); m.st = 'wait'; launch(G, t, 700); ev(G, 'back', { m }); } }
  // 하늘에서 만남: 위에 있는 쪽이 밟고 솟는다
  const a = flyer(G.T[0]), b = flyer(G.T[1]); G.hitCd = Math.max(0, (G.hitCd || 0) - dt);
  if (!G.hitCd && a.st === 'air' && b.st === 'air' && a.y > 60 && b.y > 60 && Math.abs(a.x - b.x) < 84 && Math.abs(a.y - b.y) < 120) { const [u, w] = a.y + a.vy * .02 >= b.y + b.vy * .02 ? [a, b] : [b, a]; u.vy = Math.max(u.vy, 0) * .4 + 640; u.dive = false; w.vy = Math.min(w.vy, 0) - 160; w.hurt = .75; w.vx = (w.x >= u.x ? 1 : -1) * 260; G.hitCd = .8; const k = drop(G, w, 2); ev(G, 'stomp', { m: u, w, k }); }
  // 까치 떼: 가로질러 난다. 부딪히면 복을 하나 흘린다
  G.birdIn -= dt; if (G.birdIn <= 0) { const d = G.rnd() < .5 ? 1 : -1; G.birds.push({ to: G.rnd() < .5 ? 0 : 1, x: -d * (EDGE + 240), y: 420 + G.rnd() * 800, d, v: 210 + G.rnd() * 90, ph: G.rnd() * 6, hit: 0 }); G.birdIn = 3.2 + G.rnd() * 3; ev(G, 'bird'); }
  for (const q of G.birds) { q.x += q.d * q.v * dt; q.y += Math.sin(G.t * 3 + q.ph) * 40 * dt; { const m = q.to ? b : a; if (!q.hit && m.st === 'air' && m.y > 160 && (m.x - q.x) * q.d > 0) q.y += cl(m.y + 80 - q.y, -1, 1) * 190 * dt; } if (q.hit) { q.hit += dt; q.y += 260 * dt; continue; } for (const m of [a, b]) if (m.st === 'air' && hyp(q.x - m.x, q.y - m.y - 80) < 76) { q.hit = .01; if (m.dive || m.vy > 1000) { ev(G, 'shoo', { m, q }); continue; } m.hurt = .5; m.vx = q.d * 260; m.vy *= .55; ev(G, 'peck', { m, q, k: drop(G, m, 1) }); break; } } G.birds = G.birds.filter(q => Math.abs(q.x) < EDGE + 320 && q.hit < 1.5);
  // 눈뭉치: 던질 때마다 흥부와 놀부가 반반. 겨누는 쪽 · 빠르기 · 맞았을 때의 벌은 두 집이 똑같다
  const F = [a, b], foe = F[1 - G.thrower]; G.ballIn = Math.max(0, G.ballIn - dt);
  if (G.ballIn <= 0 && foe.st === 'air' && foe.y > 200) { const s = G.thrower, tt = .85, tx = foe.x + foe.vx * tt * .7, ty = Math.max(160, foe.y + foe.vy * tt - G0 * tt * tt / 2 + 80), x0 = s ? 62 : -62, y0 = 230; G.balls.push({ by: s, x: x0, y: y0, vx: (tx - x0) / tt, vy: (ty - y0) / tt + 300 * tt, t: 0 }); ev(G, 'throw', { by: s }); G.lastThrow = { by: s, t: G.t }; G.thrower = G.rnd() < .5 ? 0 : 1; G.ballIn = 4 + G.rnd() * 2; }
  for (const q of G.balls) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= 600 * dt; for (const s of [1 - q.by, q.by]) { const m = F[s], own = s === q.by; if (q.dead || m.st !== 'air' || (own && q.t < .15) || hyp(q.x - m.x, q.y - m.y - 80) >= (own ? 60 : 66)) continue; q.dead = true; m.hurt = .55; m.vx = Math.sign(q.vx) * 300; m.vy = Math.min(m.vy, 200); ev(G, own ? 'own' : 'splat', { m, by: q.by, k: drop(G, m, 2) }); } } G.balls = G.balls.filter(q => !q.dead && q.y > -20 && q.t < 4);
  for (const q of G.items) { if (q.dead) q.dead += dt; q.x += q.drift * dt; if (Math.abs(q.x) > EDGE - 30) q.drift *= -1; if (q.age != null) { q.age += dt; q.vy -= 260 * dt; q.vy = Math.max(q.vy, -150); q.y += q.vy * dt; if (q.y < 20) q.gone = true; } }
  for (const q of G.items) if (q.dead > .3 && !q.gone) { q.gone = true; if (q.band >= 0) spawn(G, q.band); } G.items = G.items.filter(q => !q.gone);
  if (G.left < 10.02 && !G.hurry) { G.hurry = true; ev(G, 'hurry'); }
  if (G.left <= 0) { G.left = 0; G.over = true; const [x, y] = G.T.map(t => t.score); G.winner = x > y ? 0 : y > x ? 1 : -1; ev(G, 'over', { side: G.winner }); }
}
export const stars = G => { const [a, b] = G.T.map(t => t.score); return a >= b + 25 ? 3 : a >= b ? 2 : a >= 30 ? 1 : 0; };
