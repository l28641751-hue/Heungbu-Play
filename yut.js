// 설날 이벤트 「두 집 윷놀이」 — 그리기 · 소리. 규칙은 yut_rules.js (2026-12-23 아강님: 명절 이벤트도 망종처럼 볼거리 있게)
// 화면 높이 720, 너비는 본게임이 정한다. 위 띠 · 품삯은 spring.js 가 맡는다. 그림은 assets/img/seollal/yut_* 와 evbg
import { newGame, step, press, options, NAME, SWEET, OVER, WEAK, HOP } from './yut_rules.js';
const PAPER = '#F4EAD5', INK = '#2A1C12', RED = '#C0392B', GREEN = '#2f7a5c', GOLD = '#ffe08a', VH = 720;
const COL = { me: RED, foe: GREEN }, MARK = { me: '흥', foe: '놀' };
// 말판 자리(0~1): 참먹이(20)는 오른쪽 아래, 시계 반대 방향으로 돈다
const UV = (() => { const p = { 20: [1, 1], 5: [1, 0], 10: [0, 0], 15: [0, 1], 23: [.5, .5] };
  for (let k = 1; k < 5; k++) { p[k] = [1, 1 - k / 5]; p[5 + k] = [1 - k / 5, 0]; p[10 + k] = [0, k / 5]; p[15 + k] = [k / 5, 1]; }
  p[21] = [5 / 6, 1 / 6]; p[22] = [4 / 6, 2 / 6]; p[24] = [2 / 6, 4 / 6]; p[25] = [1 / 6, 5 / 6]; p[26] = [1 / 6, 1 / 6]; p[27] = [2 / 6, 2 / 6]; p[28] = [4 / 6, 4 / 6]; p[29] = [5 / 6, 5 / 6]; return p; })();
const BIG = [20, 5, 10, 15, 23];

export function makeYut(c) {
  const { ctx: g, IMG, AU } = c;
  let VW = 1480, G = newGame(), scene = 'intro', T = 0, overT = 0, pop = [], sticks = [], shake = 0, landed = true, D = {}, mood = { me: ['idle', 0], foe: ['idle', 0] }, snow = [], cheerIn = 0;
  const sfx = (k, vol = 1, rate = 1, delay = 0) => delay ? setTimeout(() => c.sfx(k, { vol, rate }), delay * 1000) : c.sfx(k, { vol, rate });
  const S = () => Math.min(196, VW * .165), cx = () => VW / 2, cy = 378, CH = () => Math.min(1, VW / 1280 + .12);
  const xy = n => { const [u, v] = UV[n], s = S(); return [cx() - s + u * 2 * s, cy - s + v * 2 * s]; };
  const side = s => s === 'me' ? 1 : -1, chx = s => cx() + side(s) * Math.min(S() + 205, VW / 2 - 105);
  const wait = (s, i) => [cx() + side(s) * (S() + 78), cy + S() - 18 - i * 62];          // 아직 안 나온 말이 기다리는 자리
  const done = (s, i) => [chx(s) + 34 + i * 30, 612 - 300 * CH() - 30];                     // 난 말은 이름표 옆으로 간다                                     // 난 말이 놓이는 자리
  const say = (t, o = {}) => pop.push({ t, x: cx(), y: 250, c: '#fff', s: 54, a: 0, life: 1.1, ...o });
  const setMood = (s, m, dur = 2.2) => { mood[s] = [m, 0, dur]; };
  // 동네 사람 소리(망종에서 쓰던 응원 · 웃음을 그대로)
  function crowd(key, at, len, vol) { const A = AU(), AC = A.ctx, buf = A.buf && A.buf[key]; if (!AC || !buf || A.muted) return; const s = AC.createBufferSource(), v = AC.createGain(), t = AC.currentTime; s.buffer = buf; v.gain.setValueAtTime(vol, t); v.gain.setValueAtTime(vol, t + Math.max(.1, len - .4)); v.gain.linearRampToValueAtTime(0, t + len); s.connect(v).connect(A.fx); s.start(t, Math.min(at, Math.max(0, buf.duration - len)), len); }
  const CHEER = [[0, 1.09], [5.529, 1.08], [8.089, 1.43], [13.858, 1.43], [18.097, .87], [21.127, 1.4]];   // '잘한다' · '힘내라' 마디들
  const cheer = (vol = .6) => { const q = CHEER[Math.random() * CHEER.length | 0]; crowd('vil_cheer', q[0], q[1], vol); }, laugh = (vol = .6) => crowd('vil_laugh', .3 + Math.random() * 3, 2.6, vol);

  function toss(e) {                              // 윷가락 넷이 던진 사람 손에서 멍석 위로 날아간다
    const s0 = S(), nak = !e.res, from = [chx(e.s) - side(e.s) * 60, 330]; landed = false;
    sticks = e.sticks.map((belly, i) => { const off = nak && i >= 2; return { belly, v: i, x0: from[0], y0: from[1], x1: off ? cx() - side(e.s) * (s0 + 150 + i * 40) : cx() + (i - 1.5) * 66 + (Math.random() - .5) * 40, y1: off ? cy + 150 + i * 20 : cy + (Math.random() - .5) * 110, rot: (Math.random() - .5) * 1.1 + (off ? 1 : 0), spin: 5 + Math.random() * 5, dur: .82 + i * .045, t: 0, hit: false }; });
    sfx('swing', .9); setMood(e.s, 'cheer', .9);
  }
  function land() {                               // 윷이 다 멎었다: 무엇이 나왔는지 외친다
    landed = true; const { res, s } = G.last, me = s === 'me';
    if (!res) { say('낙! 멍석 밖으로!', { c: '#ffb3a1', s: 60, life: 1.4 }); sfx('boing', .7, .85); laugh(.7); setMood(s, 'sad', 1.8); setMood(me ? 'foe' : 'me', 'cheer', 1.6); return; }
    const big = res >= 4; say(res === 5 ? '모다!' : res === 4 ? '윷이야!' : NAME[res] + '!', { c: big ? GOLD : '#fff', s: big ? 92 : 70, life: big ? 1.4 : .9, y: 240 });
    if (big) { sfx('jing', .7); sfx('kkwaeng', .4, 1, .12); cheer(.8); setMood(s, 'cheer', 2); shake = .25; if (res === 5 && me) sfx('eolssu', 1, 1, .5); }
  }
  function events() {
    for (const e of G.ev) {
      if (e.n === 'throw') toss(e);
      else if (e.n === 'again') say('한 번 더!', { y: 330, s: 46, c: GOLD, life: 1 });
      else if (e.n === 'hop') { for (const i of e.ids) D[e.s + i].hop = 0; sfx(e.lastHop ? 'wood' : 'tap', e.lastHop ? .8 : .55, .9 + e.k * .07); }
      else if (e.n === 'catch') { const me = e.s === 'me'; shake = .55; sfx('bonk', .9); sfx('boing', .7, .9, .25); laugh(.8); say(me ? '잡았다! 한 번 더!' : '아이고, 잡혔다!', { c: me ? GOLD : '#ffb3a1', s: 64, life: 1.5 }); setMood(e.s, 'cheer', 2.6); setMood(me ? 'foe' : 'me', 'sad', 2.8); const [x, y] = xy(e.at); for (let i = 0; i < 16; i++) snow.push({ x, y, vx: (Math.random() - .5) * 460, vy: -Math.random() * 380 - 60, r: 4 + Math.random() * 6, t: 0, burst: true }); for (const p of G.pcs[me ? 'foe' : 'me']) if (p.pos === 0) D[p.s + p.i].spin = 1; }
      else if (e.n === 'join') { say('업었다!', { s: 46, y: 330, life: .9 }); sfx('pop2', .8); }
      else if (e.n === 'home') { say(e.s === 'me' ? '났다!' : '놀부네 말이 났다!', { c: GOLD, s: 60, life: 1.2 }); sfx('coinBig', .8); cheer(.7); setMood(e.s, 'cheer', 2.2); }
      else if (e.n === 'win') { const me = e.s === 'me'; pop = []; setMood(e.s, 'cheer', 99); setMood(me ? 'foe' : 'me', 'sad', 99); sfx('jing', .9); if (me) cheer(.9); else laugh(.7); }
    } G.ev.length = 0;
  }

  // ---------- 그리기 도구 ----------
  const F = (s, f = 'Jua') => { g.font = `${s}px ${f === 'NB' ? 'NanumBrush' : f},sans-serif`; };
  function rr(x, y, w, h, r, fill, line, lw = 3) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } }
  function tx(s, x, y, size, col = INK, al = 'center', f, ol) { F(size, f); g.textAlign = al; g.textBaseline = 'middle'; if (ol) { g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = ol; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
  function put(im, x, foot, h, flip = 1) { if (!im || !im.width) return; const w = im.width * h / im.height; g.save(); g.translate(x, foot); g.scale(flip, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); }

  function drawBack() {
    const im = IMG.evbg; if (im && im.width) { const sc = Math.max(VW / im.width, VH / im.height), w = im.width * sc, h = im.height * sc; g.drawImage(im, (VW - w) / 2, VH - h, w, h); } else { const q = g.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, '#b9c8d6'); q.addColorStop(.55, '#e9eef2'); q.addColorStop(1, '#f7f9fb'); g.fillStyle = q; g.fillRect(0, 0, VW, VH); }
    g.fillStyle = 'rgba(20,24,40,.16)'; g.fillRect(0, 0, VW, VH);
  }
  function drawMat() {                            // 멍석과 말판
    const s = S(), m = s + 58, x = cx() - m, y = cy - m;
    g.fillStyle = 'rgba(30,20,10,.28)'; g.beginPath(); g.ellipse(cx(), cy + m + 6, m * 1.02, 22, 0, 0, 7); g.fill();
    if (IMG.yut_mat && IMG.yut_mat.width) { g.drawImage(IMG.yut_mat, x - 8, y - 8, m * 2 + 16, m * 2 + 16); g.fillStyle = 'rgba(255,244,214,.16)'; g.beginPath(); g.roundRect(x + 22, y + 22, m * 2 - 44, m * 2 - 44, 30); g.fill(); }
    else { rr(x, y, m * 2, m * 2, 26, '#d8b56c', '#8f6a2c', 7); g.save(); g.beginPath(); g.roundRect(x + 4, y + 4, m * 2 - 8, m * 2 - 8, 22); g.clip();
      for (let i = 0; i < m * 2; i += 9) { g.fillStyle = i / 9 % 2 ? 'rgba(120,84,30,.16)' : 'rgba(255,240,200,.14)'; g.fillRect(x, y + i, m * 2, 4.5); }
      for (let i = 0; i < m * 2; i += 34) { g.fillStyle = 'rgba(110,76,26,.2)'; g.fillRect(x + i, y, 2.5, m * 2); } g.restore(); rr(x + 9, y + 9, m * 2 - 18, m * 2 - 18, 18, null, 'rgba(120,84,30,.55)', 2.5); }
    // 길
    g.strokeStyle = 'rgba(60,36,14,.8)'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); const P = n => xy(n);
    g.moveTo(...P(20)); for (const n of [5, 10, 15, 20]) g.lineTo(...P(n)); g.moveTo(...P(5)); g.lineTo(...P(15)); g.moveTo(...P(10)); g.lineTo(...P(20)); g.stroke();
    for (const n in UV) { const [px, py] = xy(+n), big = BIG.includes(+n), r = (big ? 21 : 12.5) * s / 200; g.beginPath(); g.arc(px, py, r, 0, 7); g.fillStyle = big ? '#fbf1d6' : '#f3e2b8'; g.fill(); g.lineWidth = big ? 4 : 3; g.strokeStyle = '#5a3a1c'; g.stroke(); if (big && +n !== 20) { g.beginPath(); g.arc(px, py, r * .55, 0, 7); g.lineWidth = 2.5; g.stroke(); } }
    { const [px, py] = xy(20); tx('출발', px, py + 1, 17 * s / 200 + 2, RED); const [ax, ay] = xy(2), [bx, by] = xy(3); tx('▲', ax + 31 * s / 200, (ay + by) / 2, 17, 'rgba(90,58,28,.7)'); }
  }
  function token(x, y, s, n, r = 25, a = 1, spin = 0) {
    g.save(); g.globalAlpha = a; g.translate(x, y); if (spin) g.rotate(spin);
    const im = IMG[s === 'me' ? 'yut_tr' : 'yut_tg'], pic = im && im.width;
    for (let k = 0; k < n; k++) { const oy = -k * 10; g.fillStyle = 'rgba(30,18,8,.3)'; g.beginPath(); g.ellipse(2, oy + r * .66, r * .98, r * .36, 0, 0, 7); g.fill();
      if (pic) { const w = r * 2.24, h = w * im.height / im.width; g.drawImage(im, -w / 2, oy - h / 2 + 2, w, h); }
      else { g.fillStyle = s === 'me' ? '#7d2218' : '#1c4f3b'; g.beginPath(); g.arc(0, oy + 5, r, 0, 7); g.fill(); g.fillStyle = COL[s]; g.beginPath(); g.arc(0, oy, r, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(0, oy, r * .74, 0, 7); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke(); } }
    tx(MARK[s], 0, -(n - 1) * 10, r * .98, '#fff', 'center', undefined, 'rgba(42,28,18,.55)'); g.restore();
    if (n > 1) { rr(x + r * .5, y - r - 20, 40, 26, 13, GOLD, INK, 2.5); tx('×' + n, x + r * .5 + 20, y - r - 6, 20); }
  }
  // 말이 지금 있어야 할 자리
  function home(p) { if (p.pos === 0) return wait(p.s, p.i); if (p.pos === 99) return done(p.s, p.i); const [x, y] = xy(p.pos); return [x, y - 6]; }
  function drawTokens(dt) {
    const moving = G.anim ? G.anim.ids.map(i => G.anim.s + i) : [];
    for (const s of ['foe', 'me']) for (const p of G.pcs[s]) { const k = s + p.i, d = D[k] || (D[k] = { x: 0, y: 0, hop: 9, spin: 0, init: false }), [hx, hy] = home(p); if (!d.init) { d.x = hx; d.y = hy; d.init = true; } const sp = Math.min(1, dt * (d.spin ? 5 : 15)); d.x += (hx - d.x) * sp; d.y += (hy - d.y) * sp; d.hop += dt; if (d.spin) { d.spin += dt * 14; if (Math.hypot(hx - d.x, hy - d.y) < 4) d.spin = 0; } }
    // 그릴 순서: 아래쪽 자리가 위에. 같은 자리의 말은 한 묶음으로
    const seen = new Set(), list = [];
    for (const s of ['foe', 'me']) for (const p of G.pcs[s]) { const onb = p.pos > 0 && p.pos < 99, key = onb ? s + '@' + p.pos : s + p.i; if (seen.has(key)) continue; seen.add(key); const n = onb ? G.pcs[s].filter(q => q.pos === p.pos).length : 1, d = D[s + p.i]; list.push({ s, p, n, d }); }
    list.sort((a, b) => a.d.y - b.d.y);
    for (const { s, p, n, d } of list) { const up = d.hop < HOP ? Math.sin(d.hop / HOP * Math.PI) * 30 : 0, r = (p.pos === 99 ? 13 : 25) * Math.min(1, S() / 190 + .05); token(d.x, d.y - up, s, n, r, 1, d.spin); }
  }
  function stickShape(belly, w, h, v = 0) {
    const im = IMG[(belly ? 'yut_sf' : 'yut_sb') + v % 2]; if (im && im.width) { const hh = w * im.height / im.width; g.drawImage(im, -w / 2, -hh / 2, w, hh); return; }              // 윷가락 하나: 등은 둥글고 검붉은 나무에 × 셋, 배는 흰 나무
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fillStyle = belly ? '#f1e3c0' : '#6b3f22'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    if (belly) { g.strokeStyle = 'rgba(150,110,60,.5)'; g.lineWidth = 2; for (const k of [-.18, .12]) { g.beginPath(); g.moveTo(-w * .4, h * k); g.quadraticCurveTo(0, h * (k + .12), w * .4, h * k); g.stroke(); } }
    else { g.fillStyle = 'rgba(255,225,170,.22)'; g.beginPath(); g.roundRect(-w / 2 + 8, -h / 2 + 4, w - 16, h * .3, h * .15); g.fill(); g.strokeStyle = '#f3dfae'; g.lineWidth = 3; for (const k of [-.27, 0, .27]) { const x = w * k, q = h * .2; g.beginPath(); g.moveTo(x - q, -q); g.lineTo(x + q, q); g.moveTo(x + q, -q); g.lineTo(x - q, q); g.stroke(); } }
  }
  function drawSticks(dt) {
    if (!sticks.length) return; const fade = G.phase === 'fly' ? 1 : Math.max(0, 1 - G.pt * 2.6); if (fade <= 0) { sticks = []; return; }
    const sc = S() / 200;
    for (const k of sticks) { k.t += dt; const u = Math.min(1, k.t / k.dur), air = u < 1, x = k.x0 + (k.x1 - k.x0) * u, base = k.y0 + (k.y1 - k.y0) * u, hgt = air ? Math.sin(u * Math.PI) * 190 : Math.max(0, Math.sin(Math.min(1, (k.t - k.dur) / .22) * Math.PI)) * 16, ang = air ? k.rot + (1 - u) * k.spin * 2.2 : k.rot, face = air ? Math.cos((1 - u) * k.spin * 3) : 1;
      if (!air && !k.hit) { k.hit = true; sfx('wood', .7, .85 + Math.random() * .4); }
      g.globalAlpha = fade * .3; g.fillStyle = '#1e1208'; g.beginPath(); g.ellipse(x, base + 8, 66 * sc, 13 * sc, ang * .3, 0, 7); g.fill(); g.globalAlpha = fade;
      g.save(); g.translate(x, base - hgt); g.rotate(ang); const z = sc * (1 + hgt / 520); g.scale(z, z * Math.max(.3, Math.abs(face))); stickShape(air ? (face > 0) === k.belly : k.belly, 158, 32, k.v); g.restore(); }
    g.globalAlpha = 1;
  }
  function drawChar(s, dt) {
    const m = mood[s]; m[1] += dt; if (m[0] !== 'idle' && m[1] > m[2]) { m[0] = 'idle'; m[1] = 0; }
    const x = chx(s), foot = 612, me = s === 'me', turn = G.turn === s && scene === 'play', f6 = n => (m[1] * 6 | 0) % n; let im, h;
    if (me) { if (m[0] === 'sad') { im = IMG['yut_hr' + f6(6)]; h = 318; } else { im = IMG['yut_hc' + (m[0] === 'cheer' ? f6(6) : 0)]; h = 296; } }
    else if (m[0] === 'sad') { im = IMG['yut_nf' + Math.min(5, m[1] * 6 | 0)]; h = 300; } else { im = IMG['yut_nc' + (m[0] === 'cheer' ? f6(5) : 0)]; h = 300; }
    const bob = m[0] === 'idle' ? Math.sin(T * 2.4 + (me ? 1 : 0)) * 3 + (turn && G.phase === 'aim' ? Math.sin(T * 16) * 2.5 : 0) : 0;
    g.fillStyle = 'rgba(30,20,10,.25)'; g.beginPath(); g.ellipse(x, foot, 80, 15, 0, 0, 7); g.fill(); put(im, x, foot + 4 + bob, h * CH());
    // 이름표: 차례인 집은 밝게
    const w = 196, y = foot - 300 * CH() - 50; rr(x - w / 2, y, w, 40, 20, turn ? COL[s] : 'rgba(244,234,213,.94)', INK); tx(`${me ? '흥부네' : '놀부네'} · 난 말`, x - w / 2 + 14, y + 21, 22, turn ? '#fff' : INK, 'left');
    if (turn) { const q = Math.sin(T * 6) * 5; tx('▼', x, y - 20 + q, 30, GOLD, 'center', undefined, INK); }
  }
  function drawPicks() {                          // 내가 고를 차례: 옮길 수 있는 말에 고리, 갈 자리에 금빛 점
    if (scene !== 'play' || G.turn !== 'me' || G.phase !== 'pick') return; const os = options(G); if (os.length < 2) return;
    const pulse = 1 + Math.sin(T * 7) * .12;
    os.forEach((o, k) => { const d = D['me' + o.ids[0]]; if (!d) return;
      g.lineWidth = 6; g.strokeStyle = GOLD; g.beginPath(); g.arc(d.x, d.y, 36 * pulse, 0, 7); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = INK; g.beginPath(); g.arc(d.x, d.y, 36 * pulse + 4, 0, 7); g.stroke();
      const to = o.to === 99 ? 20 : o.to, [tx0, ty0] = xy(to); g.setLineDash([7, 7]); g.lineWidth = 4; g.strokeStyle = 'rgba(255,224,138,.9)'; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(tx0, ty0); g.stroke(); g.setLineDash([]);
      g.fillStyle = o.hit ? RED : GOLD; g.beginPath(); g.arc(tx0, ty0, 15, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); if (o.to === 99 || o.hit) tx(o.to === 99 ? '나기!' : '잡기!', tx0, ty0 - 30, 24, '#fff', 'center', undefined, INK);
      c.tap({ x: d.x - 52, y: d.y - 58, w: 104, h: 110, silent: true, onTap: () => { if (G.turn === 'me' && G.phase === 'pick') { press(G, k); c.sfx('tap', {}); events(); } } }); });
  }
  function hud() {
    if (scene !== 'play') return; const me = G.turn === 'me';
    // 나온 윷: 아직 두지 않은 걸음
    if (G.moves.length) { const x = cx() + side(G.turn) * (S() + 78), y = cy - S() - 44; tx('나온 윷', x, y, 20, '#fff', 'center', undefined, INK); G.moves.forEach((n, i) => { rr(x - 34, y + 20 + i * 48, 68, 42, 21, i ? PAPER : GOLD, INK); tx(NAME[n], x, y + 42 + i * 48, 28); }); }
    const y = 664, line = (s2) => { F(26); const q = g.measureText(s2).width + 48; rr(cx() - q / 2, y - 6, q, 46, 23, 'rgba(42,28,18,.86)'); tx(s2, cx(), y + 18, 26, '#fff'); };
    if (G.phase === 'aim' && me) {                // 힘 막대
      const w = Math.min(440, VW * .36), x = cx() - w / 2, by = 652, h = 34; rr(x - 8, by - 8, w + 16, h + 16, 25, 'rgba(42,28,18,.86)');
      rr(x, by, w, h, 17, '#e9dcc0'); g.save(); g.beginPath(); g.roundRect(x, by, w, h, 17); g.clip(); g.fillStyle = '#b8ab94'; g.fillRect(x, by, w * WEAK, h); g.fillStyle = '#58b368'; g.fillRect(x + w * SWEET[0], by, w * (SWEET[1] - SWEET[0]), h); g.fillStyle = RED; g.fillRect(x + w * OVER, by, w * (1 - OVER), h); g.restore(); rr(x, by, w, h, 17, null, INK);
      tx('알맞은 힘', x + w * (SWEET[0] + SWEET[1]) / 2, by + h / 2 + 1, 19, '#fff'); tx('낙', x + w * (OVER + 1) / 2 - 1, by + h / 2 + 1, 17, '#fff');
      const mx = x + w * G.pow; g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(mx, by + 4); g.lineTo(mx - 14, by - 20); g.lineTo(mx + 14, by - 20); g.closePath(); g.fill(); g.stroke(); g.fillRect(mx - 2.5, by, 5, h); g.strokeRect(mx - 2.5, by, 5, h);
      tx('초록 칸에서 화면을 눌러 윷을 던지세요', cx(), by - 44, 25, '#fff', 'center', undefined, INK);
    } else if (G.phase === 'aim') line('놀부가 윷을 흔든다…');
    else if (G.phase === 'pick' && me && options(G).length > 1) line('옮길 말을 누르세요');
  }
  function draw() {
    g.save(); g.imageSmoothingQuality = 'high'; const q = shake > 0 ? Math.sin(T * 70) * shake * 12 : 0; g.translate(q, 0);
    drawBack();
    for (const f of snow) if (!f.burst) { g.fillStyle = `rgba(255,255,255,${f.a})`; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }
    drawChar('foe', dtNow); drawChar('me', dtNow); drawMat(); drawTokens(dtNow); drawPicks(); drawSticks(dtNow);
    for (const f of snow) if (f.burst) { g.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - f.t * 1.4)})`; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }
    g.restore();
    if (scene === 'end' && G.winner === 'me') for (let i = 0; i < 60; i++) { const y = (i * 97 + overT * (90 + i % 5 * 22)) % 780 - 30; g.fillStyle = [RED, '#e3b341', GREEN, PAPER][i % 4]; g.save(); g.translate((i * 173) % VW + Math.sin(overT * 2 + i) * 20, y); g.rotate(overT * 3 + i); g.fillRect(-7, -4, 14, 8); g.restore(); }
    hud();
    for (const p of pop.slice(-3)) { const k = p.a / p.life, z = p.s * (k < .15 ? .7 + k * 2 : 1); g.globalAlpha = Math.max(0, Math.min(1, (1 - k) * 3)); tx(p.t, p.x, p.y - k * 24, z, p.c, 'center', undefined, INK); g.globalAlpha = 1; }
    if (scene === 'intro') { const a = Math.min(1, T * 3); g.globalAlpha = a; rr(cx() - 330, 196, 660, 150, 30, 'rgba(42,28,18,.88)', GOLD, 4); tx('놀부네 대 흥부네', cx(), 248, 62, GOLD, 'center', 'NB'); tx('말 둘을 먼저 내는 집이 이긴다 · 돈은 걸지 않는다', cx(), 310, 25, '#fff'); g.globalAlpha = 1; }
    if (scene === 'end' && !quiet) tx(G.winner === 'me' ? '흥부네가 이겼다!' : '놀부네가 이겼다…', cx(), 200, 84, GOLD, 'center', 'NB', INK);
  }
  let dtNow = 0, quiet = false;
  function frame(dt) {
    T += dt; shake = Math.max(0, shake - dt); for (const p of pop) p.a += dt; pop = pop.filter(p => p.a < p.life);
    // 눈: 천천히 내린다
    if (snow.filter(f => !f.burst).length < 46) snow.push({ x: Math.random() * VW, y: -10, vx: (Math.random() - .5) * 24, vy: 40 + Math.random() * 50, r: 1.5 + Math.random() * 2.6, a: .45 + Math.random() * .4, t: 0 });
    for (const f of snow) { f.t += dt; if (f.burst) f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; } snow = snow.filter(f => f.burst ? f.t < .75 : f.y < VH + 10);
    if (scene === 'intro') { if (T > 2.4) { scene = 'play'; T = 0; sfx('buk', .9); } return; }
    step(G, dt); events();
    if (G.phase === 'fly' && !landed && G.pt >= 1.02) land();
    if (scene === 'play') { cheerIn -= dt; if (cheerIn <= 0) { cheerIn = 5 + Math.random() * 5; if (G.phase !== 'over') cheer(.28); } }
    if (G.over && scene === 'play') { scene = 'end'; overT = 0; } if (scene === 'end') overT += dt;
  }
  function reset() { G = newGame('normal'); scene = 'intro'; T = 0; overT = 0; pop = []; sticks = []; shake = 0; landed = true; D = {}; mood = { me: ['idle', 0], foe: ['idle', 0] }; cheerIn = 3; }
  return {
    reset,
    tick(dt, w) { VW = w; let d = Math.min(.1, dt); dtNow = d; while (d > 0) { frame(Math.min(d, 1 / 50)); d -= 1 / 50; } },
    draw(w, q) { VW = w; quiet = !!q; draw(); dtNow = 0; },   // q: 결과 글이 덮일 때는 끝 글을 걷는다
    press() { if (scene === 'intro') { if (T > .4) T = 9; } else if (scene === 'play') { press(G); events(); } },
    stop() {},
    get scene() { return scene; }, get overT() { return overT; }, get G() { return G; },
  };
}
