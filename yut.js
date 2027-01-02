// 설날 이벤트 「가족 윷놀이」 — 그리기 · 소리 · 손놀림. 규칙은 yut_rules.js
// 2026-12-27 아강님: 마당만 한 윷판에서 두 집 아이 넷씩이 말이 되어 뛴다. 넷이 먼저 다 돌아오면 이긴다. 놀부네는 동네 아이 포함. 기다리는 아이도 판 위의 아이도 가만히 있지 않고 응원하며 움직인다
// 윷은 당겼다 놓아 던진다. 화면 높이 720, 너비는 본게임이 정한다. 위 띠 · 품삯은 spring.js 가 맡는다. 그림은 assets/img/seollal/yk_*(아이) · yut_* · evbg
import { newGame, step, toss, pickKid, options, path, NAME, PCS, HOP, CATCH } from './yut_rules.js';
import { wifeTalk } from './wives.js';
const PAPER = '#F4EAD5', INK = '#2A1C12', RED = '#C0392B', GREEN = '#2f7a5c', GOLD = '#ffe08a', VH = 720;
// me = 내가 움직이는 놀부네, foe = 흥부네(2026-12-30 아강님: 둘이 겨루면 놀부가 중심)
const COL = { me: GREEN, foe: RED };
export const ART = ['yk_k1', 'yk_k2', 'yk_k3', 'yk_k4', 'yk_s', 'yk_d', 'yk_b', 'yk_g'];   // 흥부네 넷 · 놀부 아들 · 놀부 딸 · 동네 아이 둘
const KID = { me: ART.slice(4), foe: ART.slice(0, 4) }, SIZE = { yk_k1: 1.04, yk_k2: 1.04, yk_k3: .98, yk_k4: .88, yk_s: 1.04, yk_d: 1, yk_b: 1.04, yk_g: .96 };
const CELL = [235, 220], RUN = 6, CHEER = 6;
// 말판 자리(0~1): 출발(20)은 오른쪽 아래, 시계 반대 방향으로 돈다
const UV = (() => { const p = { 20: [1, 1], 5: [1, 0], 10: [0, 0], 15: [0, 1], 23: [.5, .5] };
  for (let k = 1; k < 5; k++) { p[k] = [1, 1 - k / 5]; p[5 + k] = [1 - k / 5, 0]; p[10 + k] = [0, k / 5]; p[15 + k] = [k / 5, 1]; }
  p[21] = [5 / 6, 1 / 6]; p[22] = [4 / 6, 2 / 6]; p[24] = [2 / 6, 4 / 6]; p[25] = [1 / 6, 5 / 6]; p[26] = [1 / 6, 1 / 6]; p[27] = [2 / 6, 2 / 6]; p[28] = [4 / 6, 4 / 6]; p[29] = [5 / 6, 5 / 6]; return p; })();
const BIG = [20, 5, 10, 15, 23], TOP = 330, BOT = 606, PULL = 165;
const SHOUT = { foe: [['이겨라! 이겨라!', 'win'], ['달려라, 달려!', 'run'], ['모 나와라!', 'mowish']], me: [['우리 편 이겨라!', 'fwin'], ['잡아라, 잡아!', 'fcatch'], ['메롱! 약 오르지!', 'fmero']] };

export function makeYut(c) {
  const { ctx: g, IMG, AU } = c, sin = Math.sin, rnd = Math.random;
  let VW = 1480, G = newGame(), scene = 'intro', T = 0, overT = 0, pop = [], sticks = [], dust = [], shake = 0, landed = true, D = {}, mood = { me: ['idle', 0, 0], foe: ['idle', 0, 0] }, snow = [], cheerIn = 0, joy = { me: 0, foe: 0 }, bub = null, bubIn = 2, pull = null, mat = null, dtNow = 0, quiet = false;
  const sfx = (k, vol = 1, rate = 1, delay = 0) => delay ? setTimeout(() => c.sfx(k, { vol, rate }), delay * 1000) : c.sfx(k, { vol, rate });
  // ---------- 자리 ----------
  const cx = () => VW / 2, half = () => Math.min(430, VW * .285), side = s => s === 'me' ? 1 : -1;   // 흥부네는 초가집 쪽(왼쪽), 놀부네는 기와집 쪽(오른쪽)
  const dep = y => .72 + (y - TOP) / (BOT - TOP) * .28;                                                 // 멀수록 작다
  const at = (u, v) => { const y = TOP + (BOT - TOP) * (v * .84 + v * v * .16); return [cx() + (u - .5) * 2 * half() * dep(y), y]; };
  const xy = n => at(...UV[n]), edge = y => half() * dep(y) + 34;
  const wait = (s, i) => { const y = [498, 552, 508, 598][i], k = [70, 126, 190, 58][i] * Math.min(1, VW / 1480); return [cx() + side(s) * (edge(y) + k), y]; };   // 아직 안 나간 아이들
  const done = (s, i) => { const y = [372, 392, 366, 398][i], k = [30, 84, 136, 188][i] * Math.min(1, VW / 1480); return [cx() + side(s) * (edge(y) + k), y]; };      // 돌아온 아이들: 집 앞에서 만세
  const elder = s => [cx() + side(s) * Math.min(edge(560) + 262, VW / 2 - 74), VW < 1380 ? 500 : 612];
  const wife = s => [cx() + side(s) * (VW / 2 - (VW < 1380 ? 62 : 84)), VW < 1380 ? 380 : 462];                         // 흥부댁 · 놀부댁: 남편 뒤에서 응원한다   // 좁은 화면에서는 어른이 아이들 뒤에 선다
  const say = (t, o = {}) => pop.push({ t, x: cx(), y: 212, c: '#fff', s: 54, a: 0, life: 1.1, ...o });
  const setMood = (s, m, dur = 2.2) => { mood[s] = [m, 0, dur]; };
  // 동네 사람 소리(망종에서 쓰던 응원 · 웃음을 그대로)
  function crowd(key, from, len, vol) { const A = AU(), AC = A.ctx, buf = A.buf && A.buf[key]; if (!AC || !buf || A.muted) return; const s = AC.createBufferSource(), v = AC.createGain(), t = AC.currentTime; s.buffer = buf; v.gain.setValueAtTime(vol, t); v.gain.setValueAtTime(vol, t + Math.max(.1, len - .4)); v.gain.linearRampToValueAtTime(0, t + len); s.connect(v).connect(A.fx); s.start(t, Math.min(from, Math.max(0, buf.duration - len)), len); }
  const CHEERS = [[0, 1.09], [5.529, 1.08], [8.089, 1.43], [13.858, 1.43], [18.097, .87], [21.127, 1.4]];
  const cheer = (vol = .6) => { const q = CHEERS[rnd() * CHEERS.length | 0]; crowd('vil_cheer', q[0], q[1], vol); }, laugh = (vol = .6) => crowd('vil_laugh', .3 + rnd() * 3, 2.6, vol);
  const kv = (k, vol = 1, delay = 0) => sfx('kid_' + k, vol, 1, delay);                                   // 아이들 목소리(assets/snd/kid_*). 오픈아트로 뽑아 자른 것
  const wt = wifeTalk((k, v, d) => sfx(k, v, 1, d)), SI = s => s === 'me' ? 1 : 0;
  const puff = (x, y, n = 5, v = 60, col = '214,190,150') => { for (let i = 0; i < n; i++) dust.push({ x: x + (rnd() - .5) * 24, y: y - 2, vx: (rnd() - .5) * v * 2, vy: -rnd() * v * .7, r: 5 + rnd() * 8, t: 0, life: .35 + rnd() * .3, col }); };

  // ---------- 아이 ----------
  const spot = p => p.pos === 0 ? wait(p.s, p.i) : p.pos === 99 ? done(p.s, p.i) : xy(p.pos);
  function K(s, i) { const k = s + i; if (!D[k]) { const [x, y] = wait(s, i); D[k] = { x, y, fx: x, fy: y, tx: x, ty: y, t: 1, dur: 1, dir: -side(s), fall: 0, run: rnd() * 6, ph: rnd() * 6, q: [] }; } return D[k]; }
  function goTo(d, x, y, dur) { d.fx = d.x; d.fy = d.y; d.tx = x; d.ty = y; d.t = 0; d.dur = Math.max(.08, dur); if (Math.abs(x - d.x) > 6) d.dir = Math.sign(x - d.x); }
  const run = (d, x, y, v = 560) => goTo(d, x, y, Math.hypot(x - d.x, y - d.y) / v);
  function kidsTick(dt) {
    for (const s of ['me', 'foe']) { joy[s] = Math.max(0, joy[s] - dt);
      for (const p of G.pcs[s]) { const d = K(s, p.i);
        if (d.fall > 0) { d.fall -= dt; if (d.fall <= 0) { puff(d.x, d.y, 6); run(d, ...spot(p)); } continue; }
        if (d.t < 1) { d.t = Math.min(1, d.t + dt / d.dur); d.x = d.fx + (d.tx - d.fx) * d.t; d.y = d.fy + (d.ty - d.fy) * d.t; d.run += dt * 17; if (rnd() < dt * 9) puff(d.x, d.y, 1, 30); }
        else { const [x, y] = spot(p); if (d.q.length) run(d, ...d.q.shift(), 620); else if (Math.hypot(x - d.x, y - d.y) > 3 && !(G.anim && G.anim.s === s && G.anim.ids.includes(p.i))) run(d, x, y); else { d.run += dt * 8; const want = cx() - d.x; if (Math.abs(want) > 30 && sin(T * .7 + d.ph) > -.6) d.dir = Math.sign(want); } } } }
  }
  function drawKid(s, i, x, y, o = {}) {
    const n = KID[s][i], im = IMG[n], d = K(s, i), z = dep(Math.max(TOP - 20, y)) * SIZE[n], h = 172 * z, w = h * CELL[0] / CELL[1]; if (!im || !im.width) return;
    let f = Math.floor(d.run) % RUN, hop = 0, sq = 1; const still = d.t >= 1 && !d.fall && !o.ride;
    if (d.fall > 0) { const u = CATCH - d.fall; f = u < .3 ? 2 : CHEER; hop = Math.abs(sin(u * 7)) * 34; }   // 잡혀도 쓰러지지 않는다: 깜짝 뛰어오르고 웃으며 다시 간다(2026-12-27)
    else if (o.ride) { f = CHEER; hop = Math.abs(sin(T * 9 + i)) * 5; }
    else if (still) { const glad = o.home || joy[s] > 0 || sin(T * 1.25 + d.ph * 2.4) > .1; if (glad) { f = CHEER; hop = Math.abs(sin(T * 6.5 + d.ph)) * (o.home || joy[s] > 0 ? 24 : 13); sq = 1 - Math.max(0, .06 - hop * .01); } else hop = Math.abs(sin(d.run * Math.PI / 3)) * 5; }   // 만세를 부르거나 제자리에서 뛴다
    if (!o.ride) { g.fillStyle = 'rgba(40,24,10,.3)'; g.beginPath(); g.ellipse(x, y, 30 * z, 8 * z, 0, 0, 7); g.fill(); }
    const cw = im.width / 8; g.save(); g.translate(x, y - hop); g.scale(d.dir, sq); g.drawImage(im, f * cw, 0, cw, im.height, -w * (f === CHEER ? .5 : .47), -h * .965, w, h); g.restore();
  }

  // ---------- 일 ----------
  function throwFx(e) {                            // 윷가락 넷이 손에서 떠나 윷판 위로 날아간다
    const me = e.s === 'me', from = me ? (pull && pull.at) || [cx(), 640] : [elder(e.s)[0] - 40 * side(e.s), 420]; landed = false;
    sticks = e.sticks.map((belly, i) => { const [mx, my] = at(.5, .52); return { belly, v: i, x0: from[0] + (i - 1.5) * 16, y0: from[1], x1: mx + (i - 1.5) * 82 + (rnd() - .5) * 40, y1: my + (rnd() - .5) * 90, rot: (rnd() - .5) * 1.1, spin: 6 + rnd() * 6, up: 190 + 150 * G.last.pow, dur: .74 + i * .04, t: 0, hit: false }; });
    sfx('swing', .9); setMood(e.s, 'cheer', .9);
  }
  function land() {
    landed = true; const { res, s } = G.last, me = s === 'me';
    const big = res >= 4; say(res === 5 ? '모다!' : res === 4 ? '윷이야!' : NAME[res] + '!', { c: big ? GOLD : '#fff', s: big ? 96 : 74, life: big ? 1.4 : .9 }); shake = big ? .3 : .12; kv(['', 'do', 'gae', 'geol', 'yut', 'mo'][res], .95);
    if (big) { sfx('jing', .7); sfx('kkwaeng', .4, 1, .12); cheer(.8); setMood(s, 'cheer', 2); joy[s] = 2.2; if (res === 5 && me) sfx('eolssu', 1, 1, .5); }
  }
  function events() {
    for (const e of G.ev) { const me = e.s === 'me', ot = me ? 'foe' : 'me';
      if (e.n === 'throw') throwFx(e);
      else if (e.n === 'again') { say('한 번 더!', { y: 280, s: 46, c: GOLD, life: 1 }); joy[e.s] = 1.2; }
      else if (e.n === 'ask') kv('go', .95);
      else if (e.n === 'go') { joy[e.s] = e.o.path.length * HOP + .5; }
      else if (e.n === 'hop') { for (const i of e.ids) { const d = K(e.s, i), [x, y] = e.to === 99 ? xy(20) : xy(e.to); goTo(d, x, y, HOP); puff(d.x, d.y, 2, 40); } sfx(e.lastHop ? 'wood' : 'tap', e.lastHop ? .7 : .5, .95 + e.k * .08); }
      else if (e.n === 'catch') { shake = .5; sfx('bonk', .9); sfx('boing', .7, .9, .2); laugh(.8); kv(me ? 'catch' : 'again', 1, .25); bub = { k: ot + e.ids[0], s: '에이, 잡혔다! 다시 간다!', t: 0 }; say(me ? '잡았다! 한 번 더!' : '아이고, 잡혔다!', { c: me ? GOLD : '#ffb3a1', s: 66, life: 1.5 }); setMood(e.s, 'cheer', 2.4); setMood(ot, 'sad', 2.4); joy[e.s] = 2.4; if (!wt.say(SI(e.s), 'good', { delay: 1.7, p: .5 })) wt.say(SI(ot), 'bad', { delay: 2.4 }); const [x, y] = xy(e.at); puff(x, y, 18, 170, '255,255,255'); e.ids.forEach((i, k) => { const d = K(ot, i); d.t = 1; d.x = x + (k + 1) * 30 * side(ot); d.y = y + 4 + k * 5; d.fall = CATCH + k * .12; }); }
      else if (e.n === 'join') { say('업고 간다!', { s: 46, y: 316, life: .9 }); if (me) kv('ride'); sfx('pop2', .8); joy[e.s] = 1.2; }
      else if (e.n === 'home') { const n = G.pcs[e.s].filter(p => p.pos === 99).length; say(n === PCS ? '넷 다 돌아왔다!' : `${me ? '놀부네' : '흥부네'} 아이 돌아왔다! ${n}/${PCS}`, { c: me ? GOLD : '#ffd0c2', s: 56, life: 1.3 }); sfx('coinBig', .8); cheer(.7); if (me) kv('home', 1, .15); if (n < PCS) wt.say(SI(e.s), 'home', { delay: 2.1, p: .75 }); setMood(e.s, 'cheer', 2.2); joy[e.s] = 2.6; }
      else if (e.n === 'win') { setMood(e.s, 'cheer', 99); setMood(ot, 'sad', 99); joy[e.s] = 99; sfx('jing', .9); if (me) { cheer(.9); } else laugh(.7); wt.say(SI(e.s), 'win', { force: true, delay: .9 }); wt.then(1 - SI(e.s), 'lose', 3); }
    } G.ev.length = 0;
  }

  // ---------- 그리기 도구 ----------
  const F = (s, f = 'Jua') => { g.font = `${s}px ${f === 'NB' ? 'NanumBrush' : f},sans-serif`; };
  function rr(x, y, w, h, r, fill, line, lw = 3) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } }
  function tx(s, x, y, size, col = INK, al = 'center', f, ol) { F(size, f); g.textAlign = al; g.textBaseline = 'middle'; if (ol) { g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = ol; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }

  function drawBack() {
    const im = IMG.evbg; if (im && im.width) { const h = Math.max(1080, VW * im.height / im.width), sc = h / im.height, w = im.width * sc, x = (VW - w) / 2, y = 300 - h * .611; g.drawImage(im, x, y, w, h); if (c.BGX && g === c.ctx) c.BGX.draw('evbg', im, x, y, sc); } else { g.fillStyle = '#c9a877'; g.fillRect(0, 0, VW, VH); }
  }
  function bakeMat() {                             // 멍석을 마당에 눕힌 모습으로 한 번만 그려 둔다
    const w = Math.ceil(half() * 2 + 150), h = BOT - TOP + 76, k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'), im = IMG.yut_mat, y0 = TOP - 34;
    x.fillStyle = 'rgba(40,24,10,.3)'; x.beginPath(); x.moveTo(w / 2 - (half() * dep(y0) + 52), 6); x.lineTo(w / 2 + (half() * dep(y0) + 52), 6); x.lineTo(w - 6, h - 4); x.lineTo(6, h - 4); x.fill();
    for (let i = 0; i < h - 10; i += 1) { const ww = (half() + 58) * 2 * dep(y0 + i), v = i / (h - 10); if (im && im.width) x.drawImage(im, 0, (v * .84 + v * v * .16) * (im.height - 2), im.width, 2, w / 2 - ww / 2, i, ww, 1.6); else { x.fillStyle = i % 8 < 4 ? '#d8b56c' : '#cda75c'; x.fillRect(w / 2 - ww / 2, i, ww, 1.6); } }
    mat = { k, key: VW + (im && im.width ? 'i' : ''), x: cx() - w / 2, y: y0 };
  }
  // 가는 길 화살표(2026-12-27 아강님): 출발해서 위로, 시계 반대 방향. 밝은 물결이 출발에서 도착까지 흐른다. 지름길은 주황
  const LANE = [...Array(20)].map((_, i) => [i || 20, i + 1]), CUT = [[5, 21], [21, 22], [22, 23], [23, 24], [24, 25], [25, 15], [10, 26], [26, 27], [27, 23], [23, 28], [28, 29], [29, 20]];
  function arrow(a, b, z, col, lw) { const [x0, y0] = xy(a), [x1, y1] = xy(b), x = (x0 + x1) / 2, y = (y0 + y1) / 2, r = Math.atan2(y1 - y0, x1 - x0), k = z * dep(y); g.save(); g.translate(x, y); g.scale(1, .72); g.rotate(Math.atan2(Math.sin(r) / .72, Math.cos(r))); g.lineCap = g.lineJoin = 'round'; for (const [w, c] of [[lw + 7, 'rgba(58,30,10,.8)'], [lw, col]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-k * .55, -k); g.lineTo(k * .55, 0); g.lineTo(-k * .55, k); g.stroke(); } g.restore(); }
  function drawWay() {
    const w = T * 7 % 26; LANE.forEach(([a, b], i) => { const h = Math.max(0, 1 - Math.abs(w - i) / 2.4); arrow(a, b, 13 + h * 7, h > .05 ? GOLD : '#fff', 7); }); CUT.forEach(([a, b], i) => { const h = Math.max(0, 1 - Math.abs(w / 2 - i % 6) / 1.4); arrow(a, b, 10 + h * 4, '#ff9b4a', 5); });
    if (scene === 'intro' || !G.pcs.me.concat(G.pcs.foe).some(p => p.pos > 0)) { const [x0, y0] = xy(20), [x1, y1] = xy(3), dx = -78, u = sin(T * 5) * 8; g.save(); g.lineCap = g.lineJoin = 'round'; const ax = x0 + dx, ay = y0 - 34 - u, bx = x1 + dx - 6, by = y1 - u; for (const [lw, c] of [[24, INK], [15, RED]]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.moveTo(bx - 26, by + 28); g.lineTo(bx, by); g.lineTo(bx + 30, by + 26); g.stroke(); } g.restore(); tx('이쪽으로!', bx - 40, by - 36, 32, '#fff', 'center', undefined, RED); }
  }
  function drawMat() {
    const key = VW + (IMG.yut_mat && IMG.yut_mat.width ? 'i' : ''); if (!mat || mat.key !== key) bakeMat(); g.drawImage(mat.k, mat.x, mat.y);
    g.strokeStyle = 'rgba(60,36,14,.75)'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...xy(20)); for (const n of [5, 10, 15, 20]) g.lineTo(...xy(n)); g.moveTo(...xy(5)); g.lineTo(...xy(15)); g.moveTo(...xy(10)); g.lineTo(...xy(20)); g.stroke(); drawWay();
    for (const n in UV) { const [x, y] = xy(+n), big = BIG.includes(+n), r = (+n === 20 ? 48 : big ? 34 : 21) * dep(y); g.beginPath(); g.ellipse(x, y, r, r * .46, 0, 0, 7); g.fillStyle = +n === 20 ? '#ffd9c8' : big ? '#fbf1d6' : '#f3e2b8'; g.fill(); g.lineWidth = big ? 4 : 3; g.strokeStyle = '#5a3a1c'; g.stroke(); if (big && +n !== 20) { g.beginPath(); g.ellipse(x, y, r * .55, r * .25, 0, 0, 7); g.lineWidth = 2.5; g.stroke(); } }
    const [x, y] = xy(20); tx('출발 · 도착', x, y, 17, RED);
  }
  function drawElder(s, dt) {
    const m = mood[s]; m[1] += dt; if (m[0] !== 'idle' && m[1] > m[2]) { m[0] = 'idle'; m[1] = 0; }
    const [x, foot] = elder(s), me = s === 'me', heung = !me, f6 = n => (m[1] * 6 | 0) % n, busy = G.turn === s && G.phase === 'aim' && scene === 'play'; let im, h = 232;
    if (heung) { if (m[0] === 'sad') { im = IMG['yut_hr' + f6(6)]; h = 248; } else im = IMG['yut_hc' + (m[0] === 'cheer' ? f6(6) : (T * 3 | 0) % 6)]; } else if (m[0] === 'sad') im = IMG['yut_nf' + Math.min(5, m[1] * 6 | 0)]; else im = IMG['yut_nc' + (m[0] === 'cheer' ? f6(5) : (T * 3 | 0) % 5)];
    g.fillStyle = 'rgba(40,24,10,.3)'; g.beginPath(); g.ellipse(x, foot, 58, 12, 0, 0, 7); g.fill(); if (im && im.width) { const w = im.width * h / im.height; g.save(); g.translate(x + (busy && !me ? sin(T * 26) * 3 : 0), foot + 4); g.scale(heung ? 1 : -1, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); }
  }
  function drawWife(s) {                           // 그림은 널뛰기의 neol_h(흥부댁) · neol_n(놀부댁)
    const [x, foot] = wife(s), m = mood[s][0], glad = m === 'cheer' || joy[s] > 0, sad = m === 'sad', im = IMG[`neol_${s === 'me' ? 'n' : 'h'}_${sad ? 5 : glad ? [2, 3, 4, 3][(T * 7 | 0) % 4] : [0, 3, 0, 4][(T * 1.6 + (s === 'me' ? 0 : 1) | 0) % 4]}`]; if (!im || !im.width) return; const z = VW < 1380 ? .5 : .6, hop = glad ? Math.abs(sin(T * 8 + (s === 'me' ? 0 : 1))) * 20 : 0, w = im.width * z, h = im.height * z;
    g.fillStyle = 'rgba(40,24,10,.3)'; g.beginPath(); g.ellipse(x, foot, 54, 11, 0, 0, 7); g.fill(); g.save(); g.translate(x, foot + 4 - hop); g.rotate(sad ? sin(T * 14) * .04 : sin(T * 4) * .03); g.scale(s === 'me' ? -1 : 1, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore();
  }
  function plate(s) {                              // 이름표: 차례인 집은 밝게, 돌아온 아이 수
    const n = G.pcs[s].filter(p => p.pos === 99).length, turn = G.turn === s && scene === 'play' && !G.over, w = 236, x = cx() + side(s) * (cx() - 24 - w / 2), y = 92; rr(x - w / 2, y, w, 46, 23, turn ? COL[s] : 'rgba(244,234,213,.94)', INK); tx(s === 'me' ? '나·놀부네' : '흥부네', x - w / 2 + 14, y + 24, s === 'me' ? 23 : 26, turn ? '#fff' : INK, 'left');
    for (let i = 0; i < PCS; i++) { g.beginPath(); g.arc(x + 14 + i * 27, y + 23, 10, 0, 7); g.fillStyle = i < n ? GOLD : 'rgba(0,0,0,.22)'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = turn ? '#fff' : INK; g.stroke(); }
    if (turn) tx('▼', x, y + 64 + sin(T * 6) * 4, 26, GOLD, 'center', undefined, INK);
  }
  function drawKids() {
    const L = [], seen = new Set();
    for (const s of ['foe', 'me']) for (const p of G.pcs[s]) { const d = K(s, p.i), onb = p.pos > 0 && p.pos < 99, key = s + '@' + p.pos; if (onb && seen.has(key) && d.t >= 1) continue; const mates = onb ? G.pcs[s].filter(q => q.pos === p.pos && q.i !== p.i && Math.hypot(K(s, q.i).x - d.x, K(s, q.i).y - d.y) < 26) : []; if (onb && mates.some(q => q.i < p.i)) continue; if (onb) seen.add(key); L.push({ s, p, d, mates }); }
    L.sort((a, b) => a.d.y - b.d.y);
    for (const { s, p, d, mates } of L) {
      if (p.pos > 0 && p.pos < 99) { g.lineWidth = 5; g.strokeStyle = COL[s]; g.beginPath(); g.ellipse(d.x, d.y, 38 * dep(d.y), 15 * dep(d.y), 0, 0, 7); g.stroke(); }                    // 발밑 고리: 빨강 흥부네, 초록 놀부네(나)
      mates.slice().reverse().forEach((q, k) => { K(s, q.i).dir = d.dir; drawKid(s, q.i, d.x - d.dir * 13, d.y - 50 * dep(d.y) * (mates.length - k), { ride: true }); });                 // 업힌 아이는 등 위로 차곡차곡
      drawKid(s, p.i, d.x, d.y, { home: p.pos === 99 });
      if (p.pos > 0 && p.pos < 99 && d.t >= 1 && !d.fall && !G.anim) { const near = G.pcs[s === 'me' ? 'foe' : 'me'].some(q => q.pos > 0 && q.pos < 99 && [1, 2, 3].some(n => { const w = path(q.pos, n); return w.length === n && w[n - 1] === p.pos; })); if (near) tx('!', d.x + 26, d.y - 134 * dep(d.y) + sin(T * 12) * 4, 40, '#ff6a4a', 'center', undefined, '#fff'); } }   // 바로 뒤에 상대가 있다
    if (bub) { const d = D[bub.k], a = Math.min(1, bub.t * 6, (1.5 - bub.t) * 5); if (d && a > 0) { g.globalAlpha = a; F(22); const w = g.measureText(bub.s).width + 26, y = d.y - 170 * dep(d.y), x = Math.max(w / 2 + 6, Math.min(VW - w / 2 - 6, d.x)); rr(x - w / 2, y - 18, w, 36, 18, '#fff', INK, 2.5); tx(bub.s, x, y + 1, 22); g.globalAlpha = 1; } }
  }
  function drawPicks() {                           // 내가 고를 차례: 옮길 수 있는 아이에 고리와 갈 자리
    if (scene !== 'play' || G.turn !== 'me' || G.phase !== 'pick') return; const os = options(G); if (os.length < 2) return; const pu = 1 + sin(T * 7) * .1;
    os.forEach((o, k) => { const d = K('me', o.ids[0]), [x, y] = xy(o.to === 99 ? 20 : o.to), z = dep(d.y), top = d.y - 58 * z;
      g.setLineDash([12, 9]); g.lineWidth = 5; g.strokeStyle = 'rgba(255,224,138,.95)'; g.beginPath(); g.moveTo(d.x, d.y); for (const n of o.path) g.lineTo(...xy(n === 99 ? 20 : n)); g.stroke(); g.setLineDash([]);
      g.fillStyle = o.hit ? 'rgba(192,57,43,.9)' : 'rgba(255,224,138,.95)'; g.beginPath(); g.ellipse(x, y, 30 * pu, 13 * pu, 0, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); const t = o.to === 99 ? '돌아오기!' : o.hit ? '잡기!' : o.join ? '업기!' : ''; if (t) tx(t, x, y + 26, 28, o.hit ? '#ffb3a1' : GOLD, 'center', undefined, INK);
      g.lineWidth = 6; g.strokeStyle = GOLD; g.beginPath(); g.ellipse(d.x, top, 50 * pu * z, 72 * pu * z, 0, 0, 7); g.stroke();
      const kx = d.x + 34 * z, ky = d.y - 150 * z; rr(kx - 34, ky - 17, 68, 34, 17, '#fff', INK, 2.5); tx('저요!', kx, ky + 1, 21, RED);
      c.tap({ x: d.x - 58, y: top - 80, w: 116, h: 164, silent: true, onTap: () => { if (G.turn === 'me' && G.phase === 'pick') { pickKid(G, k); c.sfx('tap', {}); events(); } } }); });
  }
  function stickShape(belly, w, h, v = 0) { const im = IMG[(belly ? 'yut_sf' : 'yut_sb') + v % 2]; if (im && im.width) { const hh = w * im.height / im.width; g.drawImage(im, -w / 2, -hh / 2, w, hh); return; } g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fillStyle = belly ? '#f1e3c0' : '#6b3f22'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
  function drawSticks(dt) {
    if (!sticks.length) return; const fade = G.phase === 'fly' ? 1 : Math.max(0, 1 - G.pt * 2.6); if (fade <= 0) { sticks = []; return; }
    for (const k of sticks) { k.t += dt; const u = Math.min(1, k.t / k.dur), air = u < 1, x = k.x0 + (k.x1 - k.x0) * u, base = k.y0 + (k.y1 - k.y0) * u, hgt = air ? sin(u * Math.PI) * k.up : Math.max(0, sin(Math.min(1, (k.t - k.dur) / .2) * Math.PI)) * 18, ang = air ? k.rot + (1 - u) * k.spin * 2.4 : k.rot, face = air ? Math.cos((1 - u) * k.spin * 3) : 1;
      if (!air && !k.hit) { k.hit = true; sfx('wood', .7, .85 + rnd() * .4); puff(x, base + 8, 3, 50); }
      g.globalAlpha = fade * .3; g.fillStyle = '#1e1208'; g.beginPath(); g.ellipse(x, base + 10, 70, 13, ang * .3, 0, 7); g.fill(); g.globalAlpha = fade; g.save(); g.translate(x, base - hgt); g.rotate(ang); const z = 1.05 * (1 + hgt / 620); g.scale(z, z * Math.max(.3, Math.abs(face))); stickShape(air ? (face > 0) === k.belly : k.belly, 164, 33, k.v); g.restore(); } g.globalAlpha = 1;
  }
  function hud() {
    plate('me'); plate('foe'); if (scene !== 'play') return; const me = G.turn === 'me';
    if (G.moves.length) { const w = 64, n = G.moves.length, x0 = cx() - (n - 1) * 35; G.moves.forEach((m, i) => { rr(x0 + i * 70 - w / 2, 98, w, 44, 22, i ? PAPER : GOLD, INK); tx(NAME[m], x0 + i * 70, 121, 29); }); }
    if (G.phase === 'aim' && me) {
      const p = pull ? pull.p : 0, X = cx() + (pull ? pull.dx * .5 : 0), Y = 640 + (pull ? pull.dy * .34 : sin(T * 4) * 4), tr = pull ? sin(T * 60) * (1 + p * 4) : 0;
      if (pull && pull.d > 8) { g.strokeStyle = 'rgba(255,224,138,.8)'; g.lineWidth = 5; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(X, Y - 20); g.quadraticCurveTo(cx(), 220 - p * 90, ...at(.5, .5)); g.stroke(); g.setLineDash([]); }
      for (let i = 0; i < 4; i++) { g.save(); g.translate(X + (i - 1.5) * 24 + tr * (i % 2 ? 1 : -1), Y + tr); g.rotate(-Math.PI / 2 + (i - 1.5) * .14 * (1 + p)); stickShape(i % 2, 112, 25, i); g.restore(); }
      if (pull) tx('놓으면 던진다!', cx(), 176, 34, GOLD, 'center', undefined, INK);
      else tx('윷을 당겼다 놓으세요', cx(), 566, 30, '#fff', 'center', undefined, INK);
    } else { const t = G.phase === 'aim' ? '흥부가 윷을 흔든다…' : G.phase === 'pick' && me && options(G).length > 1 ? '뛰게 할 아이를 누르세요' : ''; if (t) { F(27); const q = g.measureText(t).width + 50; rr(cx() - q / 2, 652, q, 48, 24, 'rgba(42,28,18,.86)'); tx(t, cx(), 677, 27, '#fff'); } }
  }
  function draw() {
    g.save(); g.imageSmoothingQuality = 'high'; g.translate(shake > 0 ? sin(T * 70) * shake * 12 : 0, 0);
    drawBack(); drawMat(); drawPicks(); drawWife('foe'); drawWife('me'); drawElder('foe', dtNow); drawElder('me', dtNow); drawKids(); drawSticks(dtNow);
    for (const f of dust) { g.fillStyle = `rgba(${f.col},${.7 * (1 - f.t / f.life)})`; g.beginPath(); g.arc(f.x, f.y, f.r * (1 + f.t), 0, 7); g.fill(); }
    for (const f of snow) { g.fillStyle = `rgba(255,255,255,${f.a})`; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); } g.restore();
    if (scene === 'end' && G.winner === 'me') for (let i = 0; i < 60; i++) { const y = (i * 97 + overT * (90 + i % 5 * 22)) % 780 - 30; g.fillStyle = [RED, '#e3b341', GREEN, PAPER][i % 4]; g.save(); g.translate((i * 173) % VW + sin(overT * 2 + i) * 20, y); g.rotate(overT * 3 + i); g.fillRect(-7, -4, 14, 8); g.restore(); }
    for (const s of ['me', 'foe']) { const t = wt.now(SI(s)); if (t && !quiet) { const [x, y] = wife(s); F(24); const w = g.measureText(t).width + 30, bx = Math.max(w / 2 + 8, Math.min(VW - w / 2 - 8, x)), by = Math.max(160, y - (VW < 1380 ? 190 : 226)); rr(bx - w / 2, by - 21, w, 42, 21, s === 'me' ? '#e9f6ec' : '#fff3e2', COL[s], 3); tx(t, bx, by + 1, 24); } }
    if (!quiet) hud();
    for (const p of pop.slice(-2)) { const k = p.a / p.life, z = p.s * (k < .15 ? .7 + k * 2 : 1); g.globalAlpha = Math.max(0, Math.min(1, (1 - k) * 3)); tx(p.t, p.x, p.y - k * 24, z, p.c, 'center', undefined, INK); g.globalAlpha = 1; }
    if (scene === 'intro') { g.globalAlpha = Math.min(1, T * 3); rr(cx() - 340, 160, 680, 184, 30, 'rgba(42,28,18,.88)', GOLD, 4); tx('가족 윷놀이', cx(), 206, 64, GOLD, 'center', 'NB'); tx('아이 넷이 먼저 다 돌아오는 집이 이긴다', cx(), 268, 28, '#fff'); tx('흰 화살표를 따라 한 바퀴 · 큰 동그라미에 멈추면 주황 지름길', cx(), 312, 23, '#ffcf9a'); g.globalAlpha = 1; }
    if (scene === 'end' && !quiet) tx(G.winner === 'me' ? '놀부네가 이겼다!' : '흥부네가 이겼다…', cx(), 214, 88, GOLD, 'center', 'NB', INK);
  }
  function frame(dt) {
    T += dt; shake = Math.max(0, shake - dt); for (const p of pop) p.a += dt; pop = pop.filter(p => p.a < p.life);
    if (snow.length < 40) snow.push({ x: rnd() * VW, y: -10, vx: (rnd() - .5) * 24, vy: 40 + rnd() * 50, r: 1.5 + rnd() * 2.6, a: .45 + rnd() * .4 }); for (const f of snow) { f.x += f.vx * dt; f.y += f.vy * dt; } snow = snow.filter(f => f.y < VH + 10);
    for (const f of dust) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; } dust = dust.filter(f => f.t < f.life);
    kidsTick(dt); if (bub) { bub.t += dt; if (bub.t > 1.5) bub = null; } else if ((bubIn -= dt) <= 0) { bubIn = 2 + rnd() * 2; const s = rnd() < .5 ? 'me' : 'foe', q = G.pcs[s].filter(p => p.pos === 0 || p.pos === 99), p = q[rnd() * q.length | 0]; if (p && scene === 'play') { const h = SHOUT[s][rnd() * SHOUT[s].length | 0]; bub = { k: s + p.i, s: h[0], t: 0 }; kv(h[1], .75); } }
    wt.tick(dt, scene === 'play' && !G.over);
    if (scene === 'intro') { if (T > 2.4) { scene = 'play'; T = 0; sfx('buk', .9); wt.say(rnd() < .5 ? 0 : 1, 'start', { force: true, delay: .3 }); } return; }
    step(G, dt); events(); if (G.turn !== 'me' || G.phase !== 'aim') pull = null;
    if (G.phase === 'fly' && !landed && G.pt >= .92) land();
    if (scene === 'play') { cheerIn -= dt; if (cheerIn <= 0) { cheerIn = 4 + rnd() * 4; if (!G.over) cheer(.3); } }
    if (G.over && scene === 'play') { scene = 'end'; overT = 0; pop = []; } if (scene === 'end') overT += dt;
  }
  function reset(lv = 'normal') { G = newGame(lv); scene = 'intro'; T = 0; overT = 0; pop = []; sticks = []; dust = []; shake = 0; landed = true; D = {}; mood = { me: ['idle', 0, 0], foe: ['idle', 0, 0] }; joy = { me: 0, foe: 0 }; bub = null; pull = null; cheerIn = 3; }
  return {
    reset,
    tick(dt, w) { VW = w; let d = Math.min(.1, dt); dtNow = d; while (d > 0) { frame(Math.min(d, 1 / 50)); d -= 1 / 50; } },
    draw(w, q) { VW = w; quiet = !!q; draw(); dtNow = 0; },   // q: 결과 글이 덮일 때는 이름표와 끝 글을 걷는다
    down(p, id) { if (p.y < 90 || (p.x < 262 && p.y > 616)) return false; if (scene === 'intro') { if (T > .4) T = 9; return true; } if (scene !== 'play' || G.turn !== 'me' || G.phase !== 'aim' || pull) return false; pull = { id, x: p.x, y: p.y, dx: 0, dy: 0, d: 0, p: 0, at: [cx(), 640] }; sfx('wood', .4, 1.4); return true; },
    move(p, id) { if (!pull || pull.id !== id) return; const was = pull.p * 4 | 0; pull.dx = p.x - pull.x; pull.dy = p.y - pull.y; pull.d = Math.hypot(pull.dx, pull.dy); pull.p = Math.min(1, pull.d / PULL); if ((pull.p * 4 | 0) !== was) { sfx('tap', .4, .8 + pull.p * .7); if (c.vib) c.vib(12); } },
    up(id) { if (!pull || pull.id !== id) return; const pow = pull.d < 14 ? .45 : pull.p; toss(G, pow); events(); pull = null; },   // 톡 치기만 해도 보통 힘으로 던진다
    stop() {},
    get picks() { return scene === 'play' && G.turn === 'me' && G.phase === 'pick' ? options(G).map(o => { const d = K('me', o.ids[0]); return [d.x, d.y - 50]; }) : []; },   // 자동 시험이 누를 자리
    get scene() { return scene; }, get overT() { return overT; }, get G() { return G; },
  };
}
