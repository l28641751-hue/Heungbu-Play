// 정월대보름 이벤트 「줄다리기」 — 그리기 · 소리. 규칙은 tug_rules.js (2026-12-23 아강님: 명절 이벤트도 망종처럼 볼거리 있게)
// 화면 높이 720, 너비는 본게임이 정한다. 위 띠 · 품삯은 spring.js 가 맡는다. 그림은 assets/img/daeboreum/tug_* 와 evbg
// 인물 그림은 모두 오른쪽을 보고 왼쪽으로 당긴다 → 왼쪽 윗마을(놀부네)은 그대로, 오른쪽 아랫마을(흥부네)은 뒤집어 그린다
import { newGame, init, step, tap, NEED, ROUND_T } from './tug_rules.js';
const PAPER = '#F4EAD5', INK = '#2A1C12', RED = '#C0392B', GREEN = '#2f7a5c', GOLD = '#ffe08a', VH = 720;
const TEAM = { foe: ['n', 'a', 'd'], me: ['h', 'b', 'c'] };       // 앞사람부터: 놀부 · 총각 · 꼬마 / 흥부 · 할머니 · 꼬마
const NTH = ['', '첫째', '둘째', '셋째'];

export function makeTug(c) {
  const { ctx: g, IMG, AU } = c;
  let VW = 1480, G = init(newGame()), T = 0, overT = 0, pop = [], dust = [], shake = 0, drT = 9, x = 0, pull = { me: 9, foe: 9 }, slip = 9, quiet = false, yell = 0, dtNow = 0, banner = null;
  const sfx = (k, vol = 1, rate = 1, delay = 0) => delay ? setTimeout(() => c.sfx(k, { vol, rate }), delay * 1000) : c.sfx(k, { vol, rate });
  const cx = () => VW / 2, D = () => Math.min(210, VW * .15), GY = 618, ROPE = GY - 128;
  const say = (t, o = {}) => { const q = { t, x: cx(), y: 300, c: '#fff', s: 52, a: 0, life: 1, ...o }; pop = pop.filter(z => Math.abs(z.y - q.y) > 30 || Math.abs(z.x - q.x) > 200); pop.push(q); };   // 같은 자리 글자는 새것만
  function crowd(key, at, len, vol) { const A = AU(), AC = A.ctx, buf = A.buf && A.buf[key]; if (!AC || !buf || A.muted) return; const s = AC.createBufferSource(), v = AC.createGain(), t = AC.currentTime; s.buffer = buf; v.gain.setValueAtTime(vol, t); v.gain.setValueAtTime(vol, t + Math.max(.1, len - .4)); v.gain.linearRampToValueAtTime(0, t + len); s.connect(v).connect(A.fx); s.start(t, Math.min(at, Math.max(0, buf.duration - len)), len); }
  const CHEER = [[0, 1.09], [5.529, 1.08], [8.089, 1.43], [13.858, 1.43], [18.097, .87], [21.127, 1.4]];
  const cheer = (vol = .6) => { const q = CHEER[Math.random() * CHEER.length | 0]; crowd('vil_cheer', q[0], q[1], vol); }, laugh = (vol = .6) => crowd('vil_laugh', .3 + Math.random() * 3, 2.6, vol);
  const puff = (px, n = 5) => { for (let i = 0; i < n; i++) dust.push({ x: px + (Math.random() - .5) * 60, y: GY - 4, vx: (Math.random() - .5) * 120, vy: -30 - Math.random() * 70, r: 8 + Math.random() * 12, t: 0 }); };
  const front = s => cx() + x * D() + (s === 'me' ? 1 : -1) * 150;            // 앞사람 발 자리

  function events() {
    for (const e of G.ev) {
      if (e.n === 'ready') banner = { t: 0, text: `${NTH[e.r] || e.r + '째'} 판` };
      else if (e.n === 'go') { say('당겨라!', { s: 96, c: GOLD, life: .9, f: 'NB' }); sfx('jing', .7); }
      else if (e.n === 'beat') { drT = 0; sfx('buk', .9); }
      else if (e.n === 'good') { pull.me = 0; puff(front('me') + 60, 4); sfx('wood', .55, .8 + Math.min(e.c, 10) * .03); const cmb = e.c; if (cmb === 5) { say('손발이 척척!', { c: GOLD, life: .9 }); cheer(.7); } else if (cmb === 10) { say('신바람 났다!', { c: GOLD, s: 60 }); cheer(.8); } else say(cmb % 2 ? '영차!' : '영치기!', { x: Math.min(VW - 110, front('me') + 30), y: 336, s: 40, life: .45 }); }
      else if (e.n === 'bad') { slip = 0; sfx('whistle', .35, 1.3); say(e.early ? '너무 급하다!' : '늦었다!', { x: Math.min(VW - 110, front('me') + 30), y: 336, s: 34, c: '#ffb3a1', life: .6 }); }
      else if (e.n === 'fall') { shake = .4; sfx('boing', .8, .85); laugh(.7); say('흥부가 엉덩방아!', { c: '#ffb3a1', s: 56, life: 1.3 }); puff(front('me'), 12); }
      else if (e.n === 'foePull') { pull.foe = 0; puff(front('foe') - 60, e.k === 'surge' ? 7 : 3); if (e.k === 'surge') shake = Math.max(shake, .22); }
      else if (e.n === 'warn') { say('윗마을이 몰아 당긴다! 버텨라!', { c: '#ffb3a1', s: 46, life: 1.5, y: 676 }); sfx('kkwaeng', .5); }
      else if (e.n === 'tired') say('윗마을이 숨을 고른다! 지금이다!', { c: GOLD, s: 46, life: 1.5, y: 676 });
      else if (e.n === 'foeFall') { say('놀부가 엉덩방아! 지금이다!', { c: GOLD, s: 54, life: 1.6, y: 676 }); sfx('boing', .8); laugh(.8); shake = .3; puff(front('foe'), 12); }
      else if (e.n === 'time') say('북이 그쳤다!', { s: 50, y: 676, life: 1.2 });
      else if (e.n === 'round') { const me = e.s === 'me'; pop = []; sfx('jing', .9); if (me) cheer(.9); else laugh(.6); banner = { t: 0, text: me ? '아랫마을이 이겼다!' : '윗마을이 가져갔다…', end: true }; puff(front(me ? 'foe' : 'me'), 16); shake = .5; }
    } G.ev.length = 0;
  }
  // ---------- 그리기 ----------
  const F = (s, f = 'Jua') => { g.font = `${s}px ${f === 'NB' ? 'NanumBrush' : f},sans-serif`; };
  function rr(x0, y, w, h, r, fill, line, lw = 3) { g.beginPath(); g.roundRect(x0, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } }
  function tx(s, x0, y, size, col = INK, al = 'center', f, ol) { F(size, f); g.textAlign = al; g.textBaseline = 'middle'; if (ol) { g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = ol; g.strokeText(s, x0, y); } g.fillStyle = col; g.fillText(s, x0, y); }
  function man(name, px, flip, h = 330, lift = 0) { const im = IMG[name]; if (!im || !im.width) return; const w = im.width * h / im.height; g.fillStyle = 'rgba(8,8,24,.35)'; g.beginPath(); g.ellipse(px, GY, 70, 12, 0, 0, 7); g.fill(); g.save(); g.translate(px, GY + 6 - lift); g.scale(flip, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); }
  function drawBack() {
    const im = IMG.evbg; if (im && im.width) { const sc = Math.max(VW / im.width, VH / im.height), w = im.width * sc, h = im.height * sc; g.drawImage(im, (VW - w) / 2, VH - h, w, h); } else { g.fillStyle = '#1c2147'; g.fillRect(0, 0, VW, VH); }
    // 땅 위의 금: 한가운데와 양쪽 이기는 금
    for (const [k, col] of [[0, 'rgba(255,255,255,.75)'], [-1, 'rgba(120,220,170,.8)'], [1, 'rgba(255,150,130,.85)']]) { const lx = cx() + k * D(); g.strokeStyle = col; g.lineWidth = k ? 5 : 4; g.setLineDash(k ? [] : [10, 10]); g.beginPath(); g.moveTo(lx - 14, GY + 34); g.lineTo(lx + 10, GY - 30); g.stroke(); g.setLineDash([]); }
    if (!(G.phase === 'play' && G.round === 1 && G.rt < 6)) tx('윗마을 금', cx() - D(), GY + 52, 19, '#bff0d8', 'center', undefined, INK), tx('아랫마을 금', cx() + D(), GY + 52, 19, '#ffc9bd', 'center', undefined, INK);
  }
  function drawRope() {
    const im = IMG.tug_rope, mx = cx() + x * D(), sag = Math.sin(T * 9) * (G.phase === 'play' ? 1.5 : 0);
    if (im && im.width) { const h = 62, w = im.width * h / im.height; let x0 = ((mx % w) + w) % w - w; for (; x0 < VW + 10; x0 += w - 2) g.drawImage(im, x0, ROPE - h / 2 + sag, w, h); const kn = IMG.tug_knot; if (kn && kn.width) { const kh = 62, kw = kn.width * kh / kn.height; g.drawImage(kn, mx - kw / 2, ROPE - kh / 2 + sag, kw, kh); } }
    else { g.strokeStyle = '#c99a3c'; g.lineWidth = 22; g.beginPath(); g.moveTo(-10, ROPE); g.lineTo(VW + 10, ROPE); g.stroke(); g.fillStyle = RED; g.fillRect(mx - 9, ROPE - 16, 18, 60); }
  }
  function teamFrame(s, i) {                      // 그 사람이 지금 보일 컷
    const lead = i === 0, pre = 'tug_' + TEAM[s][i], p = pull[s] - i * .05, me = s === 'me', lost = G.phase === 'rest' || G.over ? (G.pos < 0) === me || (G.over && G.winner !== s) : false;
    if (G.phase === 'rest' || G.over) { const win = G.over ? G.winner === s : !lost; if (!win) return lead ? pre + 5 : pre + 0; return lead ? pre + ((T * 5 | 0) % 2 ? 0 : 2) : pre + ((T * 5 + i | 0) % 2); }
    if (lead) { if (me ? G.fall > 0 : G.foeFall > 0) return pre + 5; if (me && slip < .28) return pre + 4; return pre + (p < 0 ? 0 : p < .07 ? 1 : p < .24 ? 2 : p < .36 ? 3 : 0); }
    return pre + (p >= 0 && p < .3 ? 1 : 0);
  }
  function drawTeams() {
    for (const s of ['foe', 'me']) { const dir = s === 'me' ? 1 : -1, win = (G.phase === 'rest' || G.over) && (G.over ? G.winner === s : (G.pos >= 0) === (s === 'me'));
      for (let i = 2; i >= 0; i--) { const px = front(s) + dir * i * 150, hop = win ? Math.abs(Math.sin(T * 8 + i)) * 16 : 0; man(teamFrame(s, i), px, s === 'me' ? -1 : 1, 330, hop); } }
  }
  function hud() {
    // 판 수: 윗마을 ●○ : ○● 아랫마을
    const y = 150, w = 420; rr(cx() - w / 2, y - 24, w, 48, 24, 'rgba(20,18,40,.78)', GOLD, 2.5); tx('윗마을', cx() - 150, y + 1, 23, '#bff0d8'); tx('아랫마을', cx() + 142, y + 1, 23, '#ffc9bd');
    for (let i = 0; i < NEED; i++) { for (const [s, sx, col] of [['foe', -1, '#58c79a'], ['me', 1, '#ff7a63']]) { g.beginPath(); g.arc(cx() + sx * (30 + i * 30), y, 10, 0, 7); g.fillStyle = i < G.wins[s] ? col : 'rgba(255,255,255,.18)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); } }
    if (G.phase !== 'play') return;
    // 남은 시간
    { const bw = 260, k = Math.max(0, 1 - G.rt / ROUND_T); rr(cx() - bw / 2, 182, bw, 10, 5, 'rgba(255,255,255,.2)'); rr(cx() - bw / 2, 182, Math.max(10, bw * k), 10, 5, k < .25 ? RED : GOLD); }
    // 장단 북: 고리가 북에 닿을 때 누른다
    const bx = cx(), by = 268, k = G.beat / G.beatLen, R = 40 + (1 - k) * 52, hot = k > .78 || k < .18;
    if (!(G.fall > 0)) { g.lineWidth = 7; g.strokeStyle = hot ? '#7ee06a' : 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(bx, by, R, 0, 7); g.stroke(); }
    g.fillStyle = PAPER; g.beginPath(); g.arc(bx, by, 40, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); const im = IMG.tug_buk; if (im && im.width) { const z = 60 * (1 + Math.max(0, .18 - drT) * 1.1), zw = im.width * z / im.height; g.drawImage(im, bx - zw / 2, by - z / 2, zw, z); }
    if (G.combo > 1) tx(`${G.combo}번째 영차`, bx - 64, by, 28, GOLD, 'right', undefined, INK);
    if (G.foe === 'surge') tx('버텨라!', bx + 64, by, 30, '#ffb3a1', 'left', undefined, INK); else if (G.foe === 'tired' || G.foeFall > 0) tx('지금이다!', bx + 64, by, 30, GOLD, 'left', undefined, INK);
    if (G.round === 1 && G.rt < 6) { const s2 = '북 고리가 닿을 때 화면을 눌러 영차!'; F(26); const q = g.measureText(s2).width + 44; rr(cx() - q / 2, VH - 60, q, 46, 23, 'rgba(20,18,40,.86)'); tx(s2, cx(), VH - 36, 26, '#fff'); }
  }
  function draw() {
    g.save(); g.imageSmoothingQuality = 'high'; const q = shake > 0 ? Math.sin(T * 70) * shake * 12 : 0; g.translate(q, 0);
    drawBack(); drawTeams(); drawRope();
    for (const d of dust) { g.fillStyle = `rgba(210,205,225,${Math.max(0, .5 - d.t * .8)})`; g.beginPath(); g.arc(d.x, d.y, d.r * (1 + d.t * 1.6), 0, 7); g.fill(); }
    g.restore();
    if (G.over && G.winner === 'me') for (let i = 0; i < 60; i++) { const y = (i * 97 + overT * (90 + i % 5 * 22)) % 780 - 30; g.fillStyle = [RED, '#e3b341', GREEN, PAPER][i % 4]; g.save(); g.translate((i * 173) % VW + Math.sin(overT * 2 + i) * 20, y); g.rotate(overT * 3 + i); g.fillRect(-7, -4, 14, 8); g.restore(); }
    hud();
    for (const p of pop.slice(-3)) { const k = p.a / p.life, z = p.s * (k < .15 ? .7 + k * 2 : 1); g.globalAlpha = Math.max(0, Math.min(1, (1 - k) * 3)); tx(p.t, p.x, p.y - k * 24, z, p.c, 'center', p.f, INK); g.globalAlpha = 1; }
    if (banner && !quiet && !(G.over && banner.end)) { const a = Math.min(1, banner.t * 4, (2.3 - banner.t) * 3); if (a > 0) { g.globalAlpha = a; tx(banner.text, cx(), 250, banner.end ? 76 : 100, GOLD, 'center', 'NB', INK); if (!banner.end) tx('세 판 가운데 두 판을 먼저 이기는 마을이 이긴다', cx(), 330, 25, '#fff', 'center', undefined, INK); g.globalAlpha = 1; } }
    if (G.over && !quiet) tx(G.winner === 'me' ? '아랫마을이 이겼다! 올해는 풍년!' : '윗마을이 이겼다…', cx(), 230, 80, GOLD, 'center', 'NB', INK);
  }
  function frame(dt) {
    T += dt; drT += dt; pull.me += dt; pull.foe += dt; slip += dt; shake = Math.max(0, shake - dt); if (banner) banner.t += dt;
    for (const p of pop) p.a += dt; pop = pop.filter(p => p.a < p.life); for (const d of dust) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; } dust = dust.filter(d => d.t < .6);
    step(G, dt); events(); x += (G.pos - x) * Math.min(1, dt * 9);
    if (G.phase === 'play') { yell -= dt; if (yell <= 0) { yell = 4 + Math.random() * 4; cheer(.3); } }
    if (G.over) overT += dt;
  }
  function reset(lv = 'normal') { G = init(newGame(lv)); T = 0; overT = 0; pop = []; dust = []; shake = 0; drT = 9; x = 0; pull = { me: 9, foe: 9 }; slip = 9; yell = 2; banner = null; events(); }
  return {
    reset,
    tick(dt, w) { VW = w; let d = Math.min(.1, dt); dtNow = d; while (d > 0) { frame(Math.min(d, 1 / 50)); d -= 1 / 50; } },
    draw(w, q) { VW = w; quiet = !!q; draw(); },
    press() { if (G.phase === 'play') { tap(G); events(); } },
    stop() {},
    get scene() { return G.over ? 'end' : 'play'; }, get overT() { return overT; }, get G() { return G; },
  };
}
