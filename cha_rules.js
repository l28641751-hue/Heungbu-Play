// 정월대보름 이벤트 「차전놀이」 — 규칙만(그리기 없음). 화면과 자동 시험(tools/sim_cha.mjs)이 같은 파일을 쓴다. 2026-12-30 아강님: 맞닿으면 빠르게 눌러 버티는 힘겨루기
// 온 마을이 동채를 메고 달린다. 대장(흥부 · 놀부)이 위에 탄다. 상대 동채를 땅에 닿게 하면 이긴다. 세 판 두 승
// 단추는 하나이고 형편에 따라 바뀐다: 달릴 때 [돌격] → 맞붙으면 [버텨!](빠르게 누르기) → 결판 [내리꽂기!] · [막기!](고리가 겹칠 때 한 번)
//  돌격: 빠르게 받을수록 힘겨루기를 앞서 시작한다. 옆구리를 받으면 그 자리에서 힘을 빼고 앞서 시작한다
//  힘겨루기: 누르는 빠르기로 민다. 상대는 내 빠르기를 어느 만큼 따라오므로(MIX) 손이 느려도 겨룰 만하다. 놀부네가 한 번 몰아치고(surge), 우리는 「월사 덜사」가 터질 때(chant) 더 세다
//  결판: 연타하던 손이 새지 않게 처음 LOCK초는 받지 않는다. 그 뒤 한 번만 누를 수 있고, 고리가 겹치는 때(HIT ± WIN)면 성공
//  대롱대롱: 버티는 힘이 30 아래면 대장이 줄에 매달린다. 이때 제대로 내리꽂히거나 옆구리를 받히면 바로 진다
export const W = 1760, H = 230, STEP = 1 / 60, ROUND = 60, REACH = 210, NEED = 2, EDGE = 330;   // REACH: 가운데에서 앞머리까지 · EDGE: 동채가 더 못 나가는 끝(단추에 가리지 않게)
export const DUEL = 3.5, LOCK = .45, HIT = 1.0, WIN = .15, STRIKE = 1.3, DANG = 30, CAP = 6, TAU = .6;
// base 상대가 누르는 빠르기(초당) · mix 내 빠르기를 따라오는 정도 · hit 결판을 맞출 확률 · guard 막을 확률 · spd 달리기 · wit 돌격할 확률(생각할 때마다)
export const LV = { easy: { base: 3.6, mix: .9, hit: .58, guard: .18, spd: .9, wit: .35 }, normal: { base: 3.95, mix: .9, hit: .74, guard: .34, spd: .95, wit: .45 }, hard: { base: 4.2, mix: .9, hit: .82, guard: .45, spd: 1, wit: .65 } };
export const DMG = { press: 38, weak: 9, slip: 11, guard: 6, side: 14, luck: 1.6 };                   // slip: 헛친 쪽이 휘청하며 잃는 힘
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), d = t => t.s ? -1 : 1, ev = (G, n, q = {}) => G.ev.push({ n, ...q });
export const head = t => t.x + d(t) * REACH, other = (G, t) => G.T[1 - t.s], gap = G => head(G.T[1]) - head(G.T[0]), side = G => Math.abs(G.T[0].z - G.T[1].z), hung = t => t.bal > 0 && t.bal <= DANG;
export function newGame(level = 'normal', rnd = Math.random) { const G = { t: 0, level, rnd, round: 0, wins: [0, 0], T: [], phase: 'ready', pt: 0, left: ROUND, over: false, winner: null, ev: [], ai: { th: 0, mode: 'go' }, duel: null, strike: null }; for (const s of [0, 1]) G.T.push({ s, human: !s, in: { mx: 0, mz: 0, tap: false } }); start(G); return G; }
function start(G) { G.round++; G.phase = 'ready'; G.pt = 0; G.left = ROUND; G.duel = G.strike = null; G.hurry = 0; G.need = 0; for (const t of G.T) Object.assign(t, { x: t.s ? W / 2 + 480 : W / 2 - 480, z: H / 2, vx: 0, vz: 0, lift: .12, bal: 100, wob: 0, dash: 0, breath: 1, stun: 0, dist: 0, cd: 0, pile: 0 }); ev(G, 'round', { k: G.round }); }
function hurt(G, t, n, why) {
  const was = hung(t); t.bal = Math.max(0, t.bal - n); t.wob = 1; ev(G, 'hurt', { t, k: n, why }); if (!was && hung(t)) ev(G, 'hang', { t });
  if (t.bal <= 0) { G.wins[1 - t.s]++; G.phase = 'fall'; G.pt = 0; G.lost = t; G.duel = null; ev(G, 'fall', { t }); }
}
function part(G, win, push = 1) { const lose = other(G, win); win.vx = -d(win) * 190; lose.vx = d(win) * 520 * push; win.cd = lose.cd = .5; lose.stun = Math.max(lose.stun, .7); G.need = 1; }   // 떨어뜨린다. need: 한 번 벌어진 뒤에야 다시 맞붙는다
function move(G, t, dt) {
  const I = t.in; t.cd = Math.max(0, t.cd - dt); t.stun = Math.max(0, t.stun - dt); t.dash = Math.max(0, t.dash - dt); t.breath = Math.min(1, t.breath + dt * .3);
  const on = t.stun <= 0, sp = 270 * (t.human ? 1 : LV[G.level].spd) * (hung(t) ? .88 : 1) * (t.dash > 0 ? 2.1 : 1), k = Math.min(1, dt * (t.dash > 0 ? 7 : 3.4)); let mx = on ? I.mx : 0; const mz = on ? I.mz : 0;
  if (on && I.tap && t.breath >= .5 && t.dash <= 0) { t.dash = .6; t.breath -= .5; ev(G, 'dash', { t }); } I.tap = false; if (t.dash > 0) mx = d(t);
  t.vx += (mx * sp - t.vx) * k; t.vz += (mz * sp * .6 - t.vz) * k; t.x = cl(t.x + t.vx * dt, EDGE, W - EDGE); t.z = cl(t.z + t.vz * dt, 0, H); t.dist += Math.hypot(t.vx, t.vz) * dt; t.lift += ((t.dash > 0 ? .06 : .16) - t.lift) * Math.min(1, dt * 6);
}
function meet(G) {
  const [a, b] = G.T, g = gap(G), dz = side(G); if (g > 120 || dz > 130) G.need = 0;
  if (dz >= 62 && dz < 118 && g < 40 && g > -300 && !G.need) for (const t of [a, b]) { const o = other(G, t); if (t.cd || (o.z - t.z) * t.vz <= 0 || Math.abs(t.vz) < Math.abs(o.vz) + 14) continue; const die = hung(o); G.edge = d(t) * .34; hurt(G, o, die ? 100 : DMG.side, 'side'); if (G.phase !== 'play') return; o.stun = 1; o.vz = Math.sign(t.vz) * 60; t.vz *= .5; t.cd = o.cd = .6; return; }
  if (dz < 62 && g < 46 && !G.need) {                                          // 앞머리가 맞물린다 → 힘겨루기
    const va = Math.max(0, a.vx), vb = Math.max(0, -b.vx), m = cl((va - vb) / 560, -1, 1) * .3 + (G.edge || 0) + (hung(a) ? .12 : 0) - (hung(b) ? .12 : 0); G.edge = 0; const push = 46 - g; a.x -= push / 2; b.x += push / 2;
    G.phase = 'duel'; G.pt = 0; G.duel = { t: 0, m: cl(m, -.55, .55), rate: 0, last: -1, taps: 0, sg: .8 + G.rnd() * .8, ch: 1.9 + G.rnd() * .6, luck: (G.rnd() - .5) * DMG.luck, lead: 0 }; for (const t of G.T) { t.dash = 0; t.wob = 1; t.vx = t.vz = 0; } ev(G, 'clash', { v: va + vb, m, first: va > vb + 60 ? 0 : vb > va + 60 ? 1 : -1 });
  }
  if (g < -330) { const m = (g + 330) * .5; a.x += m; b.x -= m; }              // 엇갈려 지나갈 때 서로 뚫고 나가지 않게
}
function duel(G, dt) {
  const D = G.duel, [a, b] = G.T, L = LV[G.level], I = a.in; D.t += dt; D.rate *= Math.exp(-dt / TAU);
  if (I.tap) { I.tap = false; D.taps++; if (D.t - D.last >= 1 / (CAP + 1)) { D.rate += 1 / TAU; D.last = D.t; } ev(G, 'tap', { n2: D.taps }); }
  const warm = 1 - Math.exp(-D.t / TAU), my = Math.min(CAP, D.rate / Math.max(.25, warm)), sg = D.t > D.sg && D.t < D.sg + .65, ch = D.t > D.ch && D.t < D.ch + .65; if (sg && !D.s1) { D.s1 = true; ev(G, 'surge'); } if (ch && !D.c1) { D.c1 = true; ev(G, 'chant'); }
  const foe = Math.max(.8, L.base + (D.t > .35 ? L.mix * (my - 3.6) : 0)) * (1 + D.luck * .5), v = my * (ch ? 1.5 : 1) - foe * (sg ? 1.5 : 1); D.v = v; D.m += v * .5 * warm * dt * (1 - .45 * Math.max(0, D.m * Math.sign(v)));   // 앞선 쪽은 더 밀기 어렵다 → 뒤집힌다
  const l = Math.abs(D.m) > .1 ? Math.sign(D.m) : D.lead; if (l !== D.lead) { if (D.lead) ev(G, 'flip', { s: l > 0 ? 0 : 1 }); D.lead = l; }
  const up = cl(D.t / 1.8, .12, 1); a.lift += (up - a.lift) * Math.min(1, dt * 5); b.lift += (up - b.lift) * Math.min(1, dt * 5); const vx = D.m * 95; for (const t of G.T) { t.vx = vx; t.x += vx * dt; t.z += (other(G, t).z - t.z) * dt * 2; t.wob = .5; t.dist += Math.abs(vx) * dt; }
  { const over = a.x < EDGE + 60 ? EDGE + 60 - a.x : b.x > W - EDGE - 60 ? W - EDGE - 60 - b.x : 0; a.x += over; b.x += over; }
  if (Math.abs(D.m) >= 1 || D.t >= DUEL) { const w = D.m > 0 ? 0 : 1; G.phase = 'strike'; G.pt = 0; G.strike = { w, t: 0, done: false, ok: false, foe: G.rnd() < (w ? L.hit : L.guard) }; for (const t of G.T) t.vx = 0; ev(G, 'strike', { s: w }); }
}
function strike(G, dt) {                                                       // 결판: 이긴 쪽은 내리꽂고, 진 쪽은 막는다
  const S = G.strike, [a] = G.T, I = a.in; S.t += dt; for (const t of G.T) { t.wob = Math.max(.3, t.wob); t.dist += 0; } if (I.tap) { I.tap = false; if (S.t > LOCK && !S.done) { S.done = true; S.at = S.t; S.ok = Math.abs(S.t - HIT) <= WIN; ev(G, S.ok ? 'good' : 'bad', { s: S.w, early: S.t < HIT }); } }
  const end = S.done ? S.t > S.at + .1 : S.t >= STRIKE; if (!end) return;
  const win = G.T[S.w], lose = G.T[1 - S.w], press = S.w === 0 ? S.ok : S.foe && !S.ok, stop = S.w === 0 ? false : S.ok; G.phase = 'play'; G.strike = G.duel = null;
  if (stop) { hurt(G, win, DMG.guard, 'guard'); if (G.phase === 'play') { part(G, lose, .8); win.lift = lose.lift = .3; } }
  else if (press) { lose.pile = 1.1; lose.lift = 0; hurt(G, lose, DMG.press, 'press'); part(G, win); lose.stun = 1; }
  else { hurt(G, lose, DMG.weak, 'weak'); if (G.phase === 'play') { hurt(G, win, Math.min(DMG.slip, win.bal - 1), 'slip'); part(G, win, .5); } }
}
// 컴퓨터가 모는 동채의 달리기(자동 시험의 사람 자리도 쓴다)
export function think(G, t, dt, wit = LV[G.level].wit) {
  const I = t.in, o = other(G, t), A = t.human ? (G.ai2 = G.ai2 || { th: 0, mode: 'go' }) : G.ai, g = gap(G), dz = o.z - t.z; A.th -= dt;
  if (A.th <= 0) { A.th = .5 + G.rnd() * .5; A.mode = hung(o) && G.rnd() < .5 ? 'flank' : G.rnd() < .16 ? 'flank' : 'go'; A.go = G.rnd() < wit; }
  I.mx = d(t); I.mz = cl(dz / 40, -1, 1); if (G.need) I.mx = g < 150 ? -d(t) * .7 : 0; if (A.mode === 'flank' && !G.need) { const up = o.z > H / 2 ? -1 : 1; if (g > 0) { I.mz = Math.abs(dz) < 96 ? up : 0; } else I.mz = Math.sign(dz); }
  else if (A.go && g < 300 && g > 60 && t.breath >= .5 && !G.need) { I.tap = true; A.go = false; }
}
export function step(G, dt) {
  if (G.over) return; G.t += dt; G.pt += dt; const [a, b] = G.T; for (const t of G.T) { t.wob = Math.max(0, t.wob - dt * .8); t.pile = Math.max(0, t.pile - dt); }
  if (G.phase === 'ready') { a.in.tap = false; if (G.pt > 1.7) { G.phase = 'play'; G.pt = 0; ev(G, 'go'); } return; }
  if (G.phase === 'fall') { a.in.tap = false; for (const t of G.T) { t.lift += (.16 - t.lift) * Math.min(1, dt * 3.5); t.vx *= .92; t.vz *= .9; t.x = cl(t.x + t.vx * dt, EDGE, W - EDGE); } if (G.pt > 2.8) { if (Math.max(...G.wins) >= NEED) { G.over = true; G.winner = G.wins[0] > G.wins[1] ? 0 : 1; ev(G, 'over', { side: G.winner }); } else start(G); } return; }
  G.left -= dt; if (G.phase === 'duel') duel(G, dt); else if (G.phase === 'strike') strike(G, dt); else { think(G, b, dt); move(G, a, dt); move(G, b, dt); meet(G); }
  if (G.left < 10.02 && !G.hurry) { G.hurry = 1; ev(G, 'hurry'); }
  if (G.phase === 'play' && G.left <= 0) { const l = a.bal === b.bal ? G.T[G.rnd() < .5 ? 0 : 1] : a.bal > b.bal ? b : a; hurt(G, l, 200, 'time'); }
}
// 시험용 손: 초당 rate번 누르고, 결판은 때에서 sd만큼 흔들린다. mash 면 때를 안 보고 계속 누른다
export function hand(G, dt, P) {
  const a = G.T[0], I = a.in, M = G.hnd = G.hnd || { n: 0, at: null };
  if (G.phase === 'play') { if (P.run === false) { I.mx = I.mz = 0; } else think(G, a, dt, P.wit); M.at = null; }
  else if (G.phase === 'duel') { M.n += P.rate * dt * (.7 + G.rnd() * .6); if (M.n >= 1) { M.n--; I.tap = true; } M.at = null; }
  else if (G.phase === 'strike') { if (P.mash) { M.n += P.rate * dt; if (M.n >= 1) { M.n--; I.tap = true; } } else if (P.sd != null) { if (M.at == null) { const g = (G.rnd() + G.rnd() + G.rnd() + G.rnd() + G.rnd() + G.rnd() - 3) / .707; M.at = HIT + g * P.sd; } if (G.strike.t >= M.at && !G.strike.done) I.tap = true; } }
}
