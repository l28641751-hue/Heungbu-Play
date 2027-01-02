// 뛰어다니는 놀이(널뛰기 · 쥐불놀이 · 차전놀이)가 함께 쓰는 연장: 달리기 손가락 · 단추 둘, 소리, 글, 먼지 · 별 · 종이꽃, 아이 그림 (2026-12-27)
// 왼손 = 달리기, 오른손 = 큰 단추 a(누르고 있기 · 놓기) · 작은 단추 b. PC: 방향키/WASD · J 또는 스페이스 · K. 손가락 자리는 본게임 · 장치기와 같다
export const PAPER = '#F4EAD5', INK = '#2A1C12', RED = '#C0392B', GREEN = '#2f7a5c', GOLD = '#ffe08a', VH = 720;
const CHEER = [[0, 1.09], [5.529, 1.08], [8.089, 1.43], [13.858, 1.43], [18.097, .87], [21.127, 1.4]];
export function makeKit(c) {
  const { ctx: g, IMG, AU } = c, R = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const K = { VW: 1480, T: 0, shake: 0, stop: 0, pop: [], fx: [], bub: [], P: (x, y, z) => [x, y], R, cl, lerp };
  const pad = { joy: null, ox: 0, oy: 0, x: 0, y: 0, a: null, b: null, ka: false, aDown: false, aUp: false, bDown: false };
  const lefty = () => !!(c.set && c.set().lefty);
  K.reset = () => { K.T = 0; K.shake = 0; K.stop = 0; K.pop = []; K.fx = []; K.bub = []; pad.joy = pad.a = pad.b = null; pad.ka = pad.kb = pad.aDown = pad.aUp = pad.bDown = false; };
  // ---------- 소리 ----------
  const sfx = K.sfx = (k, vol = 1, rate = 1, delay = 0) => c.sfx(k, { vol, rate, delay });
  K.kv = (k, vol = 1, delay = 0) => sfx('kid_' + k, vol, 1, delay);      // 아이들 목소리(assets/snd/kid_*)
  function crowd(key, at, len, vol) { const Q = AU(), AC = Q.ctx, buf = Q.buf && Q.buf[key]; if (!AC || !buf || Q.muted) return; const s = AC.createBufferSource(), v = AC.createGain(), t = AC.currentTime; s.buffer = buf; v.gain.setValueAtTime(vol, t); v.gain.setValueAtTime(vol, t + Math.max(.1, len - .4)); v.gain.linearRampToValueAtTime(0, t + len); s.connect(v).connect(Q.fx); s.start(t, Math.min(at, Math.max(0, buf.duration - len)), len); }
  K.cheer = (v = .6) => { const q = CHEER[Math.random() * CHEER.length | 0]; crowd('vil_cheer', q[0], q[1], v); }; K.laugh = (v = .6) => crowd('vil_laugh', .3 + Math.random() * 3, 2.4, v);
  // ---------- 손 ----------
  function btns() { const k = (c.set && c.set().btnSize) || 1, B = { a: { x: K.VW - 120, y: VH - 120, r: 86 * k } }; if (K.labels.b) B.b = { x: K.VW - 120 + 205 * Math.cos(200 * Math.PI / 180), y: VH - 120 + 205 * Math.sin(200 * Math.PI / 180), r: (K.bR || 54) * k }; if (lefty()) for (const b of Object.values(B)) b.x = K.VW - b.x; return B; }
  K.labels = { a: '치기', b: '' };
  const inC = (p, b, k = 1.2) => b && Math.hypot(p.x - b.x, p.y - b.y) < b.r * k;
  K.down = (p, id) => { if (p.y < 100) return false; const B = btns(); if (inC(p, B.b) && !(inC(p, B.a, 1))) { pad.b = id; pad.bDown = true; return true; } if (inC(p, B.a, 1.25)) { pad.a = id; pad.aDown = true; return true; } if (pad.joy == null && (lefty() ? p.x > K.VW * .4 : p.x < K.VW * .6)) { pad.joy = id; pad.ox = pad.x = p.x; pad.oy = pad.y = p.y; } return true; };
  K.move = (p, id) => { if (id === pad.joy) { pad.x = p.x; pad.y = p.y; } };
  K.up = id => { if (id === pad.joy) pad.joy = null; if (id === pad.a) { pad.a = null; pad.aUp = true; } if (id === pad.b) pad.b = null; };
  K.input = () => {                                                        // 한 화면에 한 번 부른다
    const k = c.keys || {}, ka = !!(k.KeyJ || k.Space || k.Enter), kb = !!(k.KeyK || k.KeyL); let mx = 0, mz = 0;
    if (pad.joy != null) { const dx = pad.x - pad.ox, dy = pad.y - pad.oy, L = Math.hypot(dx, dy); if (L > 10) { const m = Math.min(1, (L - 10) / 46); mx = dx / L * m; mz = dy / L * m; } if (L > 92) { pad.ox = pad.x - dx / L * 92; pad.oy = pad.y - dy / L * 92; } }
    if (k.ArrowLeft || k.KeyA) mx = -1; if (k.ArrowRight || k.KeyD) mx = 1; if (k.ArrowUp || k.KeyW) mz = -1; if (k.ArrowDown || k.KeyS) mz = 1; const n = Math.hypot(mx, mz); if (n > 1) { mx /= n; mz /= n; }
    const I = { mx, mz, a: pad.a != null || ka, aDown: pad.aDown || (ka && !pad.ka), aUp: pad.aUp || (!ka && pad.ka), bDown: pad.bDown || (kb && !pad.kb) }; pad.ka = ka; pad.kb = kb; pad.aDown = pad.aUp = pad.bDown = false; return I;
  };
  K.controls = (hot = {}) => {
    const B = btns(), L = lefty(), on = pad.joy != null, bx = on ? pad.ox : L ? K.VW - 160 : 160, by = on ? pad.oy : VH - 150, kx = on ? cl(pad.x, bx - 70, bx + 70) : bx, ky = on ? cl(pad.y, by - 70, by + 70) : by;
    g.save(); g.globalAlpha = on ? .85 : .5; g.setLineDash([8, 6]); rr(bx - 75, by - 75, 150, 150, 75, 'rgba(244,234,213,.18)', 'rgba(244,234,213,.9)', 3); g.setLineDash([]); rr(kx - 32, ky - 32, 64, 64, 32, 'rgba(244,234,213,.85)', INK, 2); K.stick = [bx, by, on]; if (!on) tx(K.labels.run || '◀ 달리기 ▶', bx, by + 98, 20, '#fff', 'center', undefined, INK); g.restore();
    for (const n of hot.stick ? [] : ['a', 'b']) { const b = B[n]; if (!b) continue; const dn = n === 'a' ? pad.a != null || pad.ka : pad.b != null, r = b.r * (dn ? .93 : 1) * (hot[n] ? 1 + Math.sin(K.T * 14) * .05 : 1); g.globalAlpha = hot[n + 'off'] ? .5 : K.btnA || .95; g.beginPath(); g.arc(b.x, b.y + 5, r, 0, 7); g.fillStyle = 'rgba(30,18,8,.5)'; g.fill(); g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fillStyle = n === 'a' ? hot.col || (hot.a ? '#e2572f' : RED) : PAPER; g.fill(); g.lineWidth = 5; g.strokeStyle = hot[n] ? GOLD : INK; g.stroke(); if (n === 'a') K.aBtn = b; tx(K.labels[n], b.x, b.y + (hot.icon && n === 'a' ? r * .34 : 0), r * (K.labels[n].length > 2 ? .4 : .52), n === 'a' ? '#fff' : INK); g.globalAlpha = 1; }
  };
  // ---------- 그리기 도구 ----------
  const F = K.F = (s, f = 'Jua') => { g.font = `${s}px ${f === 'NB' ? 'NanumBrush' : f},sans-serif`; };
  const rr = K.rr = (x, y, w, h, r, fill, line, lw = 3) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
  const tx = K.tx = (s, x, y, size, col = INK, al = 'center', f, ol) => { F(size, f); g.textAlign = al; g.textBaseline = 'middle'; if (ol) { g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = ol; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
  K.put = (im, x, y, h, face = 1, rot = 0, sy = 1, py = 0) => { if (!im || !(im.width || im.naturalWidth)) return; const w = im.width * h / im.height; g.save(); g.translate(x, y - py); if (rot) g.rotate(rot); g.scale(face, sy); g.drawImage(im, -w / 2, -h + py, w, h); g.restore(); };   // 발 자리 (x, y)에 높이 h
  K.shadow = (x, y, r, a = .3) => { g.fillStyle = `rgba(30,18,10,${a})`; g.beginPath(); g.ellipse(x, y, r, r * .26, 0, 0, 7); g.fill(); };
  // 아이(yk_*): 8칸 235×220 — 0~5 달리기 · 6 만세 · 7 엎어짐
  K.kid = (n, f, x, y, h, dir = 1, rot = 0, sq = 1) => { const im = IMG['yk_' + n]; if (!im || !im.width) return; const cw = im.width / 8, w = h * 235 / 220; g.save(); g.translate(x, y); if (rot) { g.translate(0, -h * .45); g.rotate(rot); g.translate(0, h * .45); } g.scale(dir, sq); g.drawImage(im, f * cw, 0, cw, im.height, -w * (f === 6 ? .5 : .47), -h * .965, w, h); g.restore(); };
  // 보름달 들판(정월대보름 minibg · evbg): 달과 하늘은 크기를 살리고 가운데 논을 눌러, 앞 논이 놀이 마당이 되게 한 장으로 엮는다. TOP = 마당이 시작하는 높이
  let FB = null; K.field = (im, TOP = 418) => { if (!im || !im.width) return null; const s = Math.max(.72, K.VW / im.width); if (FB && FB.s === s && FB.im === im) return FB; const k = document.createElement('canvas'), w = Math.ceil(im.width * s), h1 = 500 * s, q = k.getContext('2d'); k.width = w; k.height = VH; q.drawImage(im, 0, 0, im.width, 500, 0, 0, w, h1 + 1); q.drawImage(im, 0, 500, im.width, 245, 0, h1, w, Math.max(1, TOP - h1) + 1); q.drawImage(im, 0, 745, im.width, 335, 0, TOP, w, VH - TOP); k.s = s; k.im = im; return (FB = k); };
  // ---------- 글 · 효과 ----------
  K.say = (t, o = {}) => { const q = { t, x: K.VW / 2, y: 232, c: '#fff', s: 54, a: 0, life: 1, ...o }; K.pop = K.pop.filter(z => Math.abs(z.y - q.y) > 34 || Math.abs(z.x - q.x) > 200); K.pop.push(q); };
  K.talk = (p, t, life = 1.1) => { c.sfx('say:' + t); K.bub = K.bub.filter(b => b.p !== p); K.bub.push({ p, t, a: 0, life }); };
  K.puff = (x, y, z = 0, n = 5, col = '214,190,150', v = 90) => { for (let i = 0; i < n; i++) K.fx.push({ k: 'puff', x: x + R(-18, 18), y: y + R(0, 10), z, vx: R(-v, v), vy: R(20, 90), r: R(7, 17), t: 0, life: R(.35, .7), col }); };
  K.star = (x, y, z = 0, s = 1, col = GOLD) => K.fx.push({ k: 'star', x, y, z, s, vx: 0, vy: 0, t: 0, life: .28, rot: R(0, 1), col });
  K.float = (x, y, z, t, col = GOLD, s = 40) => K.fx.push({ k: 'txt', x, y, z, t0: t, s, vx: 0, vy: 90, t: 0, life: .8, col });
  K.conf = (x, y, z, n = 24) => { for (let i = 0; i < n; i++) K.fx.push({ k: 'conf', x: x + R(-60, 60), y: y + R(0, 80), z, vx: R(-200, 200), vy: R(120, 420), t: 0, life: R(1, 2), rot: R(0, 6), col: [RED, '#e3b341', GREEN, PAPER][i % 4] }); };
  K.tick = dt => {                                                          // 돌려주는 값: 놀이가 나아갈 시간(부딪힌 순간 잠깐 멎음)
    K.T += dt; for (const p of K.pop) p.a += dt; K.pop = K.pop.filter(p => p.a < p.life); for (const b of K.bub) b.a += dt; K.bub = K.bub.filter(b => b.a < b.life); K.shake = Math.max(0, K.shake - dt * 1.3);
    for (const e of K.fx) { e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; if (e.k === 'conf') { e.vy -= 420 * dt; e.vx *= .985; } else if (e.k === 'puff') e.vx *= .95; else if (e.k === 'txt') e.vy *= .94; } K.fx = K.fx.filter(e => e.t < e.life); if (K.fx.length > 260) K.fx.splice(0, K.fx.length - 260);
    if (K.stop > 0) { K.stop -= dt; return 0; } return dt;
  };
  K.effects = () => { for (const e of K.fx) { const k = e.t / e.life, [x, y] = K.P(e.x, e.y, e.z); if (x < -80 || x > K.VW + 80) continue;
    if (e.k === 'puff') { g.fillStyle = `rgba(${e.col},${(1 - k) * .75})`; g.beginPath(); g.arc(x, y - 4, e.r * (1 + k * 1.3), 0, 7); g.fill(); }
    else if (e.k === 'star') { const r = 46 * e.s * (.45 + k * .8); g.globalAlpha = 1 - k * k; g.fillStyle = e.col; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9 + e.rot, q = i % 2 ? r * .5 : r * (1 + (i % 4 ? .12 : -.1)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .32, 0, 7); g.fill(); g.globalAlpha = 1; }
    else if (e.k === 'txt') { g.globalAlpha = Math.min(1, (1 - k) * 3); tx(e.t0, x, y, e.s, e.col, 'center', undefined, INK); g.globalAlpha = 1; }
    else if (e.k === 'conf') { g.globalAlpha = Math.min(1, (1 - k) * 3); g.fillStyle = e.col; g.save(); g.translate(x, y); g.rotate(e.rot + e.t * 5); g.fillRect(-7, -4, 14, 8); g.restore(); g.globalAlpha = 1; } } };
  K.pops = () => { for (const p of K.pop.slice(-3)) { const k = p.a / p.life, z = p.s * (k < .15 ? .7 + k * 2 : 1); g.globalAlpha = cl((1 - k) * 3, 0, 1); tx(p.t, p.x, p.y - k * 24, z, p.c, 'center', p.f, INK); g.globalAlpha = 1; } };
  K.bubble = (t, x, y, a = 1) => { g.globalAlpha = a; F(22); const w = g.measureText(t).width + 26; x = cl(x, w / 2 + 6, K.VW - w / 2 - 6); rr(x - w / 2, y - 18, w, 36, 18, '#fff', INK, 2.5); tx(t, x, y + 1, 22); g.globalAlpha = 1; };
  K.intro = (title, a, b) => { g.globalAlpha = Math.min(1, K.T * 3); const cx = K.VW / 2; rr(cx - 360, 160, 720, 184, 30, 'rgba(42,28,18,.9)', GOLD, 4); tx(title, cx, 206, 64, GOLD, 'center', 'NB'); tx(a, cx, 268, 28, '#fff'); tx(b, cx, 312, 23, '#ffcf9a'); g.globalAlpha = 1; };
  return K;
}
