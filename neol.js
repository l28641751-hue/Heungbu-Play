// 설날 미니게임 「하늘 널뛰기」 — 그리기 · 소리. 규칙은 neol_rules.js, 연장은 playkit.js (2026-12-27 아강님: 재미의 기준은 절기의 본게임)
// 화면은 떠 있는 우리 편을 따라 담 위 · 지붕 위 · 구름 위까지 올라간다. 그림은 assets/img/seollal/neol_* · yk_k2 · yk_d · minibg 와 a_* (복주머니 · 엽전 · 연)
import { newGame, step, flyer, tip, flight, stars, boardX, KIND, STEP, TIME, WIND } from './neol_rules.js';
import { makeKit, PAPER, INK, RED, GREEN, GOLD, VH } from './playkit.js';
import { wifeTalk } from './wives.js';
// 0편 = 내가 움직이는 놀부네(놀부댁 · 놀부 딸), 1편 = 흥부네(2026-12-30 아강님)
const NAME = [['놀부댁', '놀부 딸'], ['흥부댁', '둘째']], GY = 612, BASE = 780;   // BASE: 배경 그림에서 널이 놓이는 바닥 줄
const MARK = [[230, '담 너머가 보인다!'], [430, '지붕보다 높다!'], [900, '산보다 높다!'], [1450, '구름 위다!']];
export function makeNeol(c) {
  const { ctx: g, IMG } = c, K = makeKit(c), { sfx, say, puff, star, tx, rr, cl, lerp, R } = K, sin = Math.sin;
  let G = newGame(), scene = 'intro', overT = 0, acc = 0, z = 1, cx = 0, cy = 0, mark = 0, ice = [], clouds = [], tilt = [0, 0], birdIm = null, quiet = false, goldIm = null, lose = 0, taught = 0, told = null;   // lose 내리 진 판(두 판이면 흥부네가 살살) · taught [쿵!]을 익힌 횟수(두 번까지는 꼭대기에서 느려지며 알려 준다)
  const wt = wifeTalk((k, v, d) => sfx(k, v, 1, d));
  K.labels = { a: '쿵!', b: '' };
  const X = x => K.VW / 2 + (x - cx) * z, Y = y => GY + cy - y * z; K.P = (x, y) => [X(x), Y(y)];

  function events() {
    for (const e of G.ev) { const m = e.m, me = m && !m.s, n = e.n;
      if (n === 'get') { if (me) { sfx(e.v > 2 ? 'coinBig' : 'coin', .7, .95 + Math.min(.6, m.y / 2600)); K.float(e.q.x, e.q.y, 0, '+' + e.v, e.v > 2 ? GOLD : '#fff', 34 + e.v * 5); if (e.v >= 5) { say('황금 복주머니!', { c: GOLD, s: 60, life: .9 }); K.kv('high'); } } star(e.q.x, e.q.y, 0, .5 + e.v * .12, me ? GOLD : '#bfe6d2'); }
      else if (n === 'land') { const T = G.T[m.s]; puff(m.x, 24, 0, e.perfect ? 12 : 6, '235,240,250', 130); if (me) { sfx('wood', .9, .7 + Math.min(.5, e.imp / 3000)); sfx('thud', .35, 1.1); sfx('jump', .5, .8 + e.v / 2600, .05); if (told === m) { taught++; told = null; } if (e.perfect) { say(e.chain > 1 ? `널 끝에 딱! ${e.chain}번째` : '널 끝에 딱!', { c: '#b8ff9e', s: 52, y: 300, life: .8 }); K.stop = .05; K.shake = .25; } else if (e.wrong) { say('어이쿠, 짝꿍 쪽이다!', { c: '#ffb3a1', s: 44, y: 300, life: .8 }); K.laugh(.35); } if (e.v > 1450) K.kv('high', .9); } else sfx('wood', .25, .9); }
      else if (n === 'dive') { if (me && m.vy < 0) told = m; if (me) sfx('swing', .5, .7); }
      else if (n === 'miss') { puff(m.x, 10, 0, 22, '240,246,255', 220); sfx('thud', me ? .8 : .3, .8); if (me) { say('눈밭에 풍덩!', { c: '#cfe8ff', s: 60, life: 1.2 }); K.shake = .45; c.vib && c.vib(40); K.laugh(.7); } else { K.laugh(.4); K.talk(m, '아이고!', 1); } }
      else if (n === 'stomp') { star((m.x + e.w.x) / 2, m.y + 60, 0, 2.2); K.stop = .09; K.shake = .4; sfx('boing', .9, 1); sfx('bonk', .7); K.laugh(.6); say(me ? `머리 밟고 훌쩍!${e.k ? ` 복 ${e.k}개를 떨어뜨렸다` : ''}` : '아야! 머리를 밟혔다', { c: me ? GOLD : '#ffb3a1', s: 50, life: 1.1 }); c.vib && c.vib(30); }
      else if (n === 'peck') { star(e.q.x, e.q.y, 0, 1.1, '#fff'); sfx('birds', me ? .6 : .2, 1.2); if (me) { sfx('bonk', .5, 1.3); say('까악! 까치와 쿵!', { c: '#ffb3a1', s: 46, life: .8 }); c.vib && c.vib(25); } }
      else if (n === 'shoo') { star(e.q.x, e.q.y, 0, 1, '#fff'); if (me) sfx('boing', .5, 1.4); }
      else if (n === 'throw') { sfx('swing', .5, 1.2); star(e.by ? 62 : -62, 230, 0, .7, '#fff'); }
      else if (n === 'splat') { for (let i = 0; i < 16; i++) puff(m.x, m.y + 80, 0, 1, '245,250,255', 260); sfx('splash', me ? .6 : .5, 1.3); K.laugh(.5); if (!me) sfx('laughN', .5); if (me) { K.shake = .3; c.vib && c.vib(35); } say(me ? '흥부 눈뭉치에 맞았다!' : `놀부 눈뭉치 명중!${e.k ? ` 복 ${e.k}개를 떨어뜨렸다` : ''}`, { c: me ? '#cfe8ff' : GOLD, s: 48, life: .9 }); }
      else if (n === 'own') { puff(m.x, m.y + 80, 0, 12, '245,250,255', 220); sfx('splash', .5, 1.3); K.laugh(.8); say(me ? '놀부가 제 식구를 맞혔다!' : '흥부가 제 식구를 맞혔다!', { c: me ? '#cfe8ff' : GOLD, s: 48, life: 1.1 }); }
      else if (n === 'hurry') { say('열을 셀 동안!', { c: '#ffd36b', life: 1.2 }); sfx('kkwaeng', .6); }
      else if (n === 'over') { lose = e.side === 1 ? lose + 1 : 0; sfx('jing', 1); if (e.side === 0) { K.cheer(1); } else K.laugh(.5); if (e.side >= 0) { wt.say(1 - e.side, 'win', { force: true, delay: .5 }); wt.then(e.side, 'lose', 2.6); } }
      if (n === 'stomp') wt.say(1 - m.s, 'good', { delay: .4, p: .7 }); else if (n === 'miss' && m.i === 1) wt.say(1 - m.s, 'bad', { delay: .4, p: .8 });
    } G.ev.length = 0;
    const m = flyer(G.T[0]); if (mark < MARK.length && m.y > MARK[mark][0]) { say(MARK[mark][1], { c: '#e8f6ff', s: 58, y: 272, life: 1.1 }); sfx('pop2', .6, 1 + mark * .12); if (mark > 1) K.cheer(.5); mark++; }
  }

  // ---------- 하늘과 마당 ----------
  let BG = null; function faded() {                                               // 배경 그림의 위쪽을 하늘로 스며들게 한 번만 지워 둔다
    const im = IMG.minibg; if (!im || !im.width) return null; if (BG && BG.src === im) return BG; const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const q = k.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'destination-out'; const f = q.createLinearGradient(0, 0, 0, 240); f.addColorStop(0, '#000'); f.addColorStop(.12, 'rgba(0,0,0,.96)'); f.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = f; q.fillRect(0, 0, k.width, 240); k.src = im; return (BG = k); }
  function back() {
    const im = faded(), d = Math.min(1, Math.max(0, cy) / 900), gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, `rgb(${120 - 62 * d | 0},${172 - 66 * d | 0},${240 - 40 * d | 0})`); gr.addColorStop(1, `rgb(${158 - 30 * d | 0},${202 - 30 * d | 0},${250})`); g.fillStyle = gr; g.fillRect(-40, -40, K.VW + 80, VH + 80);
    for (const q of clouds) { if (q.f) continue; cloud(q, .55); }
    if (im && im.width) { const s = Math.max(1, (K.VW / .58 + 200) / im.width) * z, w = im.width * s, x = K.VW / 2 - w / 2 - cx * z * .9, y = GY + cy - BASE * s; if (y < VH) { g.drawImage(im, x, y, w, im.height * s); if (c.BGX && g === c.ctx) c.BGX.draw('minibg', im, x, y, s); } }
  }
  function cloud(q, a) { const x = X(q.x) * 1, y = Y(q.y), s = q.s * z; if (y < -160 || y > VH + 160 || x < -400 || x > K.VW + 400) return; g.globalAlpha = a; g.fillStyle = '#c4dcf5'; for (const [dx, dy, r] of [[-90, 8, 46], [-34, -2, 66], [36, -10, 74], [98, 8, 48]]) { g.beginPath(); g.ellipse(x + dx * s, y + (dy + 12) * s, r * 1.25 * s, r * .72 * s, 0, 0, 7); g.fill(); } g.fillStyle = '#fff'; for (const [dx, dy, r] of [[-90, 8, 44], [-34, -4, 64], [36, -14, 72], [98, 6, 46]]) { g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * 1.22 * s, r * .66 * s, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }
  function board(s) {
    const t = G.T[s], w = (t.up === 0 ? 1 : -1) * .19, k = Math.min(1, t.land / .12); tilt[s] = lerp(-w, w, k * k * (3 - 2 * k)); const x = X(t.bx), y = Y(0), q = z, bw = 350 * q;   // 떠 있는 쪽 끝이 올라간다
    K.shadow(x, y + 6 * q, 190 * q, .2); g.save(); g.translate(x, y); g.scale(q, q); const gr = g.createLinearGradient(-50, 0, 50, 0); gr.addColorStop(0, '#a8842f'); gr.addColorStop(.45, '#f1d98a'); gr.addColorStop(1, '#9a7628'); g.fillStyle = gr; g.strokeStyle = '#6b4d1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-52, 6); g.quadraticCurveTo(-46, -36, -22, -42); g.lineTo(22, -42); g.quadraticCurveTo(46, -36, 52, 6); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(107,77,28,.45)'; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 5, -40); g.lineTo(i * 10.5, 5); g.stroke(); } g.strokeStyle = s ? '#b0392e' : GREEN; g.lineWidth = 6; g.beginPath(); g.moveTo(-44, -18); g.quadraticCurveTo(0, -11, 44, -18); g.stroke(); g.restore();
    const b = IMG.neol_board; g.save(); g.translate(x, y - 46 * q); g.rotate(tilt[s]); if (b && b.width) g.drawImage(b, -bw / 2, -b.height * bw / b.width * .4, bw, b.height * bw / b.width); g.restore();
  }
  const endY = (t, i) => 46 + sin(tilt[t.s]) * (i ? -1 : 1) * 130;            // 널 끝의 높이
  function wife(k, f, x, y, h, dir, rot) { const im = IMG[`neol_${k}_${f}`]; if (!im || !im.width) return; const s = h / 338; g.save(); g.translate(x, y); if (rot) { g.translate(0, -h * .5); g.rotate(rot); g.translate(0, h * .5); } g.scale(dir, 1); g.drawImage(im, -im.width * s / 2, -(im.height - 8) * s, im.width * s, im.height * s); g.restore(); }
  function man(m) {
    const t = G.T[m.s], up = m.st === 'air', x = X(m.x), q = z, base = up ? m.y + 46 * Math.min(1, 1) : endY(t, m.i), y = Y(base), big = m.i === 0, h = (big ? 214 : 176) * q, mine = !m.s && m === flyer(t);
    if (up && m.y < 900) K.shadow(X(m.x), Y(0) + 8 * q, Math.max(14, 58 - m.y * .05) * q, .22);
    if (m.st === 'snow') { const w = m.fall; g.save(); g.beginPath(); g.rect(x - 160 * q, -900, 320 * q, Y(0) + 900); g.clip(); if (big) wife(m.s ? 'h' : 'n', 5, x + sin(w * 26) * 4, Y(0) + h * .52, h, 1, Math.PI); else K.kid(m.s ? 'k2' : 'd', 7, x, Y(0) + 6, h * 1.05, 1); g.restore(); g.fillStyle = '#f7fbff'; g.strokeStyle = '#b9cfe6'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, Y(0) + 6 * q, 84 * q, 24 * q, 0, 0, 7); g.fill(); g.stroke(); return; }
    let rot = up ? cl(m.vx / 1500, -.28, .28) : 0; if (m.hurt > 0) rot = m.hurt * 11; if (up && m.dive) rot *= .3;
    if (mine && scene === 'play') { g.strokeStyle = GOLD; g.lineWidth = 5; g.globalAlpha = .85; g.beginPath(); g.ellipse(x, y - h * .5, h * .5 + sin(K.T * 8) * 4, h * .6 + sin(K.T * 8) * 4, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
    if (up && m.dive) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * 24 * q, y - h - 14); g.lineTo(x + i * 24 * q, y - h - 90 - Math.abs(i) * -12); g.stroke(); } }
    if (big) { const f = up ? (m.hurt > 0 ? 5 : m.dive ? 1 : m.vy > 420 ? 2 : m.vy > 0 ? 3 : m.vy > -500 ? 4 : 3) : t.land < .18 ? 1 : 0; wife(m.s ? 'h' : 'n', f, x, y, h, m.dir, rot); }
    else { const f = up ? (m.hurt > 0 ? 7 : 6) : t.land < .15 ? 0 : 6, hop = up ? 0 : Math.abs(sin(K.T * 6)) * 7 * q; K.kid(m.s ? 'k2' : 'd', f, x, y - hop, h, m.dir, rot, t.land < .1 && !up ? .82 : 1); }
    if (mine && scene === 'play') tx(NAME[0][m.i], x, y - h - 22, 24, '#fff', 'center', undefined, GREEN);
  }
  function items() {
    if (!goldIm && IMG.a_bokjumeoni && IMG.a_bokjumeoni.width) { const im = IMG.a_bokjumeoni, k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const q = k.getContext('2d'); q.filter = 'sepia(1) saturate(4) hue-rotate(-12deg) brightness(1.35)'; q.drawImage(im, 0, 0); goldIm = k; }
    for (const q of G.items) { const x = X(q.x), y = Y(q.y) + sin(K.T * 2.2 + q.ph) * 7; if (y < -80 || y > VH + 80 || x < -80 || x > K.VW + 80) continue; const im = q.k === 'gold' ? goldIm : IMG[{ bok: 'a_bokjumeoni', coin: 'a_coins', kite: 'a_kite' }[q.k]], h = { bok: 74, coin: 78, kite: 108, gold: 96 }[q.k] * Math.max(.72, z) * (q.dead ? 1 + q.dead * 3 : 1); g.globalAlpha = q.dead ? Math.max(0, 1 - q.dead / .3) : 1;
      if (q.k === 'gold') { const r = h * .95, gr = g.createRadialGradient(x, y, 6, x, y, r); gr.addColorStop(0, 'rgba(255,240,150,.85)'); gr.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      if (im && im.width) K.put(im, x, y + h / 2, h, 1, sin(K.T * 1.7 + q.ph) * .14, 1, h / 2); g.globalAlpha = 1; }
  }
  function bird(q) {                                                            // 까치: 검은 몸 · 흰 배 · 푸른 날개 · 긴 꼬리
    const x = X(q.x), y = Y(q.y), s = 1.25 * Math.max(.7, z), w = sin(K.T * 15 + q.ph); if (x < -120 || x > K.VW + 120 || y < -90 || y > VH + 90) return; g.save(); g.translate(x, y); g.scale(q.d * s, s); if (q.hit) g.rotate(q.hit * 9); g.lineWidth = 2.5; g.strokeStyle = '#0d1016'; const P = (f, d) => { g.fillStyle = f; g.beginPath(); d(); g.closePath(); g.fill(); g.stroke(); };
    P('#24406b', () => { g.moveTo(-22, -4); g.lineTo(-78, 4); g.lineTo(-74, 12); g.lineTo(-22, 8); }); P('#171b24', () => g.ellipse(0, 0, 30, 17, -.08, 0, 7)); P('#fff', () => g.ellipse(3, 7, 19, 9, -.05, 0, 7)); P('#171b24', () => g.arc(28, -11, 13, 0, 7)); P('#33333a', () => { g.moveTo(39, -14); g.lineTo(55, -8); g.lineTo(39, -5); }); g.fillStyle = '#fff'; g.beginPath(); g.arc(32, -14, 4.4, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(33.4, -14, 2.2, 0, 7); g.fill();
    P('#2c5c94', () => { g.moveTo(-14, -4); g.quadraticCurveTo(-20, -30 * w - 12, -34, -50 * w - 4); g.quadraticCurveTo(4, -34 * w - 8, 14, -3); }); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(-16, -22 * w - 6); g.lineTo(-24, -38 * w - 4); g.stroke(); g.restore();
  }
  // 두 널 사이의 흥부와 놀부: 던질 차례가 된 쪽이 눈뭉치를 들어 올려 던진다(옆모습 12컷 neol_tn · neol_th, 둘 다 웃는 얼굴). 던질 차례의 머리 위에 !
  function throwers() { const y = Y(0) - 34 * z; if (y > VH + 260) return; const L = G.lastThrow, live = scene === 'play'; for (const s of [0, 1]) { const x = X(s ? 66 : -66), up = live && G.thrower === s && G.ballIn < WIND, out = L && L.by === s && G.t - L.t < .5, dir = s ? -1 : 1, h = (s ? 214 : 226) * z;
    const k = out ? 7 + Math.min(4, (G.t - L.t) * 10 | 0) : up ? 1 + Math.min(5, (1 - G.ballIn / WIND) * 6 | 0) : -1, tim = k >= 0 && IMG[`neol_t${s ? 'h' : 'n'}_${k}`], seq = tim && tim.width;   // 들어 올리기 1~6컷, 던진 뒤 7~11컷
    K.shadow(x, y, 56 * z, .28); if (seq) K.put(tim, x, y, h * tim.height / 420, dir); else K.put(IMG['seq/' + (s ? `h_cheer_${[0, 3][(K.T * 3 | 0) % 2]}` : `n_laugh_${(K.T * 5 | 0) % 6}`)], x, y, h, dir);
    if (up) tx('!', x + 44 * z, y - h - 20 * z, 46, s ? '#ffb3a1' : GOLD, 'center', undefined, INK); } }
  function snowball(x, y, r) { const gr = g.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#a9c3df'); g.fillStyle = gr; g.strokeStyle = '#6f8bab'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
  function warn() {                                                             // 높이 떠서 마당이 안 보일 때: 누가 던지려는지 아래 가장자리에 알린다
    if (Y(0) - 34 * z <= VH + 20 || G.ballIn >= WIND) return; const s = G.thrower, t = s ? '흥부가 던진다!' : '놀부가 던진다!', x = K.VW / 2 + 170, y = VH - 36; K.F(26); const w = g.measureText(t).width + 84; rr(x - w / 2, y - 24, w, 48, 24, s ? RED : GREEN, PAPER, 3); snowball(x - w / 2 + 32, y, 15 + sin(K.T * 14) * 2); tx(t, x + 20, y + 1, 26, '#fff'); }
  function guide() {                                                            // 내려설 곳: 제 널 끝에 금빛 표. 화면 밖이면 아래 가장자리에 화살표
    const m = flyer(G.T[0]); if (m.st !== 'air' || scene !== 'play') return; const ex = X(tip(G.T[0], m.i)), ey = Y(endY(G.T[0], m.i)), left = flight(m), p = Math.abs(m.x - tip(G.T[0], m.i)) < 36, col = p ? '#b8ff9e' : GOLD;
    if (ey < VH - 20) { const u = 1 + sin(K.T * 9) * .12; g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.ellipse(ex, ey - 6, 50 * u * z, 15 * u * z, 0, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = col; g.stroke(); tx('▼', ex, ey - 44 - Math.abs(sin(K.T * 6)) * 12, 36, col, 'center', undefined, INK); }
    else { const x = cl(ex, 250, K.VW - 230); tx('▼', x, VH - 34 + sin(K.T * 8) * 5, 46, col, 'center', undefined, INK); tx('널 끝', x, VH - 74, 24, '#fff', 'center', undefined, INK); }
    if (m.vy < 0 && left < 1.4) { g.setLineDash([8, 12]); g.lineWidth = 4; g.strokeStyle = p ? 'rgba(184,255,158,.9)' : 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(X(m.x), Y(m.y) + 6); g.lineTo(X(m.x), Math.min(VH, Y(40))); g.stroke(); g.setLineDash([]); }
  }
  function hud() {
    const cx0 = K.VW / 2, y = 122, [a, b] = G.T.map(t => t.score); rr(cx0 - 290, y - 30, 580, 60, 30, 'rgba(42,28,18,.88)', GOLD, 3); tx('나 · 놀부네', cx0 - 216, y + 1, 24, '#bff0d8'); tx(a, cx0 - 112, y + 1, 42, a >= b ? GOLD : '#fff'); tx('흥부네', cx0 + 216, y + 1, 24, '#ffd2c4'); tx(b, cx0 + 112, y + 1, 42, b > a ? GOLD : '#fff'); const t = Math.ceil(G.left); tx(t, cx0, y + 1, 36, t <= 10 ? '#ff9b7a' : '#fff');
    const m = flyer(G.T[0]), hx = 34, hy = 150, hh = 290; rr(hx - 9, hy, 18, hh, 9, 'rgba(42,28,18,.7)', PAPER, 2); for (const [h, l] of [[430, '지붕'], [900, '산'], [1450, '구름']]) { const yy = hy + hh - hh * h / 1850; g.fillStyle = PAPER; g.fillRect(hx - 9, yy, 18, 2); tx(l, hx + 18, yy, 18, '#fff', 'left', undefined, INK); } for (const s of [1, 0]) { const q = flyer(G.T[s]), yy = hy + hh - hh * Math.min(1, q.y / 1850); g.beginPath(); g.arc(hx, yy, 10, 0, 7); g.fillStyle = s ? RED : GREEN; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); }
    if (c.watch) c.watch('널뛰기 점수', y - 30, 60);
  }
  function draw() {
    g.save(); if (K.shake > 0) g.translate(R(-1, 1) * K.shake * 22, R(-1, 1) * K.shake * 16);
    back(); if (Y(0) < VH + 200) { throwers(); board(1); board(0); } else { board(0); board(1); }
    for (const t of [G.T[1], G.T[0]]) for (const m of t.m) if (m !== flyer(t)) man(m); items(); for (const q of G.birds) bird(q); for (const q of G.balls) snowball(X(q.x), Y(q.y), 24 * Math.max(.7, z)); man(flyer(G.T[1])); man(flyer(G.T[0]));
    for (const s of [0, 1]) { const t = wt.now(1 - s), m = G.T[s].m[0]; if (t) K.bubble(t, X(m.x), cl(Y(m.y + 270), 190, VH - 40), 1); } for (const b of K.bub) K.bubble(b.t, X(b.p.x), Y(b.p.y + 250), 1); K.effects(); for (const q of clouds) if (q.f) cloud(q, .8); for (const f of ice) { g.fillStyle = `rgba(255,255,255,${f.a})`; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); }
    g.restore(); if (scene === 'play' && !quiet) { guide(); warn(); const m = flyer(G.T[0]), hot = m.st === 'air' && m.vy < 0 && Math.abs(m.x - tip(G.T[0], m.i)) < 80; hud(); const falling = m.st === 'air' && m.vy < 0; K.labels.a = hot ? '지금 꾹!' : '쿵!'; K.controls({ a: hot, aoff: !falling }); if (hot && taught < 2 && !m.dive) { const L = !!(c.set && c.set().lefty); tx('땅에 닿을 때까지 꾹!', L ? 30 : K.VW - 30, VH - 240, 36, '#b8ff9e', L ? 'left' : 'right', undefined, INK); } } if (!quiet) K.pops();
    if (scene === 'play' && G.t < 7 && !quiet) { const s = G.t < 3.5 ? '떠 있는 사람을 좌우로 움직여 복을 모은다' : '내려올 때 ▼ 위에서 [쿵!]을 꾹 누르면 짝이 두 배 높이 솟는다'; K.F(25); const w = g.measureText(s).width + 44; rr(K.VW / 2 - w / 2, 164, w, 44, 22, RED); tx(s, K.VW / 2, 187, 25, '#fff'); }
    if (scene === 'intro') K.intro('하늘 널뛰기', '나는 놀부네! 높이 솟아 하늘의 복을 흥부네보다 많이 모아라', '높이 오를수록 귀한 복이 있다 · 위에서 만나면 밟고 솟는다');
    if (scene === 'end' && !quiet) tx(G.winner === 0 ? '놀부네가 이겼다!' : G.winner === 1 ? '흥부네가 이겼다…' : '비겼다!', K.VW / 2, 230, 92, GOLD, 'center', 'NB', INK);
  }
  function frame(dt) {
    const d = K.tick(dt); wt.tick(dt, false); if (ice.length < 46) ice.push({ x: R(0, K.VW), y: -8, vx: R(-20, 20), vy: R(40, 100), r: R(1.5, 3.8), a: R(.45, .9) }); for (const f of ice) { f.x += f.vx * dt; f.y += f.vy * dt; } ice = ice.filter(f => f.y < VH + 10);
    if (scene === 'intro') { if (K.T > 2.6) { scene = 'play'; sfx('buk', .9); K.input(); wt.say(R(0, 1) < .5 ? 0 : 1, 'start', { force: true, delay: .3 }); } return; }
    acc += d; while (acc >= STEP) { acc -= STEP; if (scene === 'play') { G.in = G.in || {}; } step(G, STEP); events(); }
    const m = flyer(G.T[0]), h = m.st === 'air' ? m.y : 0, wz = cl(1 - h / 3400, .6, 1), wy = Math.max(0, (h + cl(m.vy * .13, -260, 230)) * wz - 165), wx = cl(m.x * .5, -300, 300); z += (wz - z) * Math.min(1, dt * 3); cy += (wy - cy) * Math.min(1, dt * 11); cx += (wx - cx) * Math.min(1, dt * 3.5);
    if (G.over && scene === 'play') { scene = 'end'; overT = 0; } if (scene === 'end') { overT += dt; cy += (0 - cy) * Math.min(1, dt * 3); z += (1 - z) * Math.min(1, dt * 3); }
  }
  return {
    reset() { G = newGame(lose > 1 ? 'easy' : 'normal'); told = null; K.reset(); scene = 'intro'; overT = 0; acc = 0; z = 1; cx = -160; cy = 0; mark = 0; clouds = [[-900, 760, 1.2], [-300, 980, .9], [420, 860, 1.1], [980, 1040, 1.4], [-760, 1300, 1.5], [60, 1420, 1.2], [700, 1380, 1.6], [-420, 1620, 1.9], [420, 1720, 1.8], [-980, 1800, 1.7], [960, 1760, 1.5], [0, 1980, 2.2]].map(([x, y, s], i) => ({ x, y, s, f: i % 5 === 4 })); },
    tick(dt, w) { K.VW = w; let d = Math.min(.1, dt); if (scene === 'play') { const I = K.input(); G.in = { mx: I.mx, a: I.a }; } { const m = flyer(G.T[0]); if (scene === 'play' && taught < 2 && m.st === 'air' && m.vy < 0 && m.vy > -330 && !m.dive) d *= .4; } while (d > 1e-4) { frame(Math.min(d, 1 / 50)); d -= 1 / 50; } },
    draw(w, q) { K.VW = w; quiet = !!q; draw(); },
    endWait: 4.4,
    down(p, id) { if (scene === 'intro' && p.y > 100) { if (K.T > .4) K.T = 9; return true; } return scene === 'play' && K.down(p, id); }, move: K.move, up: K.up, stop() {}, stars: () => stars(G), line: () => `놀부네 ${G.T[0].score} 대 흥부네 ${G.T[1].score} · 가장 높이 ${Math.round(G.T[0].best / 30)}자`,
    get scene() { return scene; }, get overT() { return overT; }, get G() { return G; }, view: () => ({ X, Y, z }),
  };
}
