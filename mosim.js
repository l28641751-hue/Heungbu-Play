// 망종 이벤트 「모내기 경쟁」 — 그리기 · 소리. 규칙은 mosim_rules.js (2026-12-23 아강님: 망종 이벤트를 이것으로 대체)
// 그림은 assets/img/mangjong/race_*. 화면 높이 720, 너비는 본게임이 정한다. 터치 · 위 띠 · 품삯은 spring.js 가 맡는다.
import { newGame, step, tap, N } from './mosim_rules.js';
import { makeJoint } from './joint.js';
import JOINT from './episodes/mangjong/joint.js';
const PAPER = '#F4EAD5', INK = '#2A1C12', RED = '#C0392B', GOLD = '#8a5a00', VH = 720;
const STR = ['nw', 'bp', 'bw', 'kp', 'kw', 'jp', 'jw', 'gw', 'gv', 'iw', 'if', 'cw', 'cf', 'dw', 'dr'];

export function makeMosim(c) {
  const { ctx: g, IMG, AU } = c;
  let VW = 1480;
  const BEAT = .459;               // 농악 한 박(초): 걸어 들어오는 발이 박에 맞는다
  const LOOK = { gran: ['#8a5a86', .92, 204 / 330, 'gw', null, null, 'gv'], big: ['#a8663a', 1.1, 249 / 380, 'iw', 'if'], clum: ['#d0a030', 1, 226 / 380, 'cw', 'cf'], kid: ['#5f8fc0', .76, 164 / 330, 'dw', null, 'dr'], me: [RED, 1, 0] };
  // 여섯 컷을 한 줄로 묶은 그림은 컷마다 잘라 둔다
  const CUT = new Map();
  const I = new Proxy({}, { get: (_, k) => {
    const m = /^([a-z]{2})([0-5])$/.exec(k);
    if (m && STR.includes(m[1])) { const im = IMG['race_st_' + m[1]]; if (!im) return; let a = CUT.get(im); if (!a) { const w = im.width / 6; a = [0, 1, 2, 3, 4, 5].map(i => { const q = document.createElement('canvas'); q.width = w; q.height = im.height; q.getContext('2d').drawImage(im, -w * i, 0); return q; }); CUT.set(im, a); } return a[+m[2]]; }
    return IMG['race_' + (k === 'mo' ? 'st_mo' : k)];
  } });
  const sfx = (k, vol = 1, rate = 1) => c.sfx(k, { vol, rate });
  // 동네 사람 응원과 웃음(2026-12-23 아강님): 심기가 시작되면 배경음악처럼 깔리고, 흥부가 끝내면 멎는다
  // 응원 한 마디 = [누구, 무슨 말(g 잘한다 · f 빨리빨리 · m 조금만 더 · h 힘내라), 시작, 길이]. 자리는 사람마다 다르다(왼쪽 -1 ~ 오른쪽 1)
  const CHEER = [['wife', 'g', 0.0, 1.09], ['wife', 'f', 1.21, 1.26], ['wife', 'm', 2.59, 1.0], ['wife', 'h', 3.709, 1.7], ['man', 'h', 5.529, 1.08], ['man', 'f', 6.729, 1.24], ['man', 'g', 8.089, 1.43], ['man', 'm', 9.638, 1.83], ['kid', 'f', 11.588, 1.0], ['kid', 'h', 12.708, 1.03], ['kid', 'g', 13.858, 1.43], ['kid', 'm', 15.408, 1.39], ['girl', 'h', 16.917, 1.059], ['girl', 'g', 18.097, 0.87], ['girl', 'm', 19.086, 1.03], ['girl', 'f', 20.236, 0.77], ['elder', 'g', 21.127, 1.4], ['elder', 'h', 22.646, 2.12], ['elder', 'm', 24.886, 1.17]], SEAT = { wife: -.75, man: .55, kid: -.35, girl: .85, elder: .1 };
  let crowd = null, cheerIn = 0, lastC = [], laughIn = 0;
  function crowdOn() { const AC = AU().ctx; if (crowd || !AC || !AU().buf.vil_cheer) return; const v = AC.createGain(); v.gain.setValueAtTime(0, AC.currentTime); v.gain.linearRampToValueAtTime(1, AC.currentTime + .8); v.connect(AU().fx); crowd = { v }; cheerIn = .3; laughIn = 0; lastC = []; }
  function crowdOff() { if (!crowd) return; const AC = AU().ctx, { v } = crowd, t = AC.currentTime; v.gain.cancelScheduledValues(t); v.gain.setValueAtTime(v.gain.value, t); v.gain.linearRampToValueAtTime(0, t + .6); setTimeout(() => v.disconnect(), 800); crowd = null; }
  function voice(buf, at, len, vol, pan, rate, far) { const AC = AU().ctx, t = AC.currentTime, s = AC.createBufferSource(), v = AC.createGain(), q = AC.createStereoPanner(), f = AC.createBiquadFilter(), d = len / rate; s.buffer = buf; s.playbackRate.value = rate; q.pan.value = pan; f.type = 'lowpass'; f.frequency.value = far; const e = Math.min(1.2, d * .2); if (len > 3) { v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + e); v.gain.setValueAtTime(vol, t + d - e); v.gain.linearRampToValueAtTime(0, t + d); } else v.gain.value = vol; s.connect(f).connect(v).connect(q).connect(crowd.v); s.start(t, at, len); }
  function crowdStep(dt) {
    if (AU().muted || scene === 'end') return crowdOff(); crowdOn(); if (!crowd) return;
    laughIn -= dt; if (laughIn <= 0 && AU().buf.vil_laugh) { const L = AU().buf.vil_laugh.duration, n = 9; voice(AU().buf.vil_laugh, scene === 'fly' ? .2 : Math.random() * (L - n), n, scene === 'fly' ? .6 : .42, Math.random() * .8 - .4, .96 + Math.random() * .08, 6000); laughIn = n - 1.9; }   // 웃음 바탕: 아홉 초씩 겹쳐 이어진다
    if (scene !== 'play') return; cheerIn -= dt; if (cheerIn > 0) return;
    // 형편에 맞는 말을 더 자주: 막판 '조금만 더', 뒤처지면 '빨리빨리·힘내라', 잘 맞추면 '잘한다'
    const me = G.me, best = Math.max(...G.men.map(m => m === me ? 0 : m.done)), w = { g: 1 + (me.combo > 4 ? 2.5 : 0), f: 1 + (best > me.done + 2 ? 2 : 0), m: me.done > N * .65 ? 4 : .5, h: 1 + (me.state === 'fall' ? 5 : best > me.done + 2 ? 1.5 : 0) };
    const o = CHEER.filter(c => !lastC.slice(-6).includes(c) && c[0] !== lastC.at(-1)?.[0]); let k = Math.random() * o.reduce((a, c) => a + w[c[1]], 0), c = o[0]; for (const q of o) { k -= w[q[1]]; if (k <= 0) { c = q; break; } }
    lastC.push(c); const near = Math.random(); voice(AU().buf.vil_cheer, c[2], c[3], .3 + near * .34, Math.max(-1, Math.min(1, SEAT[c[0]] + (Math.random() - .5) * .4)), .95 + Math.random() * .1, 2600 + near * 6000);
    cheerIn = (me.done > N * .65 ? .45 : .7) + Math.random() * .75;
  }
  function plop(good) { const AC = AU().ctx; if (!AC || AU().muted) return; const t = AC.currentTime, o = AC.createOscillator(), v = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(good ? 330 : 190, t); o.frequency.exponentialRampToValueAtTime(good ? 720 : 90, t + .09); v.gain.setValueAtTime(.32, t); v.gain.exponentialRampToValueAtTime(.001, t + .13); o.connect(v).connect(AU().fx); o.start(t); o.stop(t + .14); }
  // ---------- 논과 카메라 : 고랑 다섯이 멀리서 가까이로 ----------
  const LANE = { gran: 0, big: 1, clum: 2, kid: 3, me: 4 }, LY = [428, 474, 527, 590, 672], LS = [.5, .6, .72, .85, 1.02], STEP = 40, BANK = 392;
  const START = N * STEP;                       // 오른쪽에서 시작해 왼쪽(0)으로 물러난다
  let G = newGame(), scene = 'fly', T = 0, cam = -160, zoom = 1, pop = [], drops = [], shake = 0, nol = { s: 'nc', t: 0 }, nolFell = false, drT = 9, jiT = 9, kkT = 9, overT = 0, count = 0, spd = 1, floats = [];
  const vp = () => VW * .1, lead = () => VW * .52 / LS[4];      // 소실점을 왼쪽에 두어 다섯 사람이 비스듬히 줄지어 보인다. 흥부는 화면의 0.62 자리
  const sx = (wx, l) => vp() + (wx - cam + lead()) * LS[l];
  const px = m => START - m.done * STEP;
  for (const m of G.men) m.x = START;

  const say = (t, o = {}) => pop.push({ t, x: VW * .81, y: 340, c: '#fff', s: 44, a: 0, life: 1, ...o });
  function splash(x, y, s, n) { for (let i = 0; i < n; i++) drops.push({ x, y, vx: (Math.random() - .5) * 420 * s, vy: -Math.random() * 420 * s - 80, r: (3 + Math.random() * 7) * s, t: 0, c: Math.random() < .5 ? '#7a5735' : '#a98558' }); }

  function events() {
    for (const e of G.ev) {
      if (e.n === 'beat') { drT = 0; sfx('buk', .95); const k = e.k % 8; if (k === 0) { jiT = 0; sfx('jing', .5); } if (k % 2) kkT = 0; kkQ = G.beatLen / 2; }
      else if (e.n === 'good') { plop(true); const c = e.c; if (c === 5) say('얼씨구! 두 포기씩!', { c: '#ffe08a' }); else if (c === 10) say('절씨구!', { c: '#ffe08a', s: 52 }); else if (c === 16) say('신들렸다!', { c: '#ffe08a', s: 56 }); else if (c < 5) say(['좋다!', '옳지!', '그렇지!', '잘한다!'][c - 1] || '좋다!', { s: 34, life: .5 });
        if (c === 5 || c === 10) nol = { s: 'nc', t: 0 }; if (c === 14 && !nolFell) { nolFell = true; nol = { s: 'nf', t: 0 }; say('놀부가 춤추다 꽈당!', { x: VW * .3, y: 300, s: 34, life: 1.6 }); sfx('boing', .6, .9); } }
      else if (e.n === 'bad') { plop(false); say(e.early ? '너무 급하다!' : '늦었다!', { c: '#ffb3a1', s: 34, life: .6 }); }
      else if (e.n === 'fall') { const l = LANE[e.m.id]; splash(sx(e.m.x, l), LY[l], LS[l], e.m === G.me ? 34 : 14); if (e.m === G.me) { sfx('scream1', .9); setTimeout(() => sfx('boing', .7, .8), 350); shake = .5; if (crowd && AU().buf.vil_laugh) voice(AU().buf.vil_laugh, .4, 2.6, .75, -.2, 1.02, 9000); nol = { s: 'nc', t: 0 }; say('어이쿠! 철퍼덕!', { c: '#ffb3a1', s: 56, life: 1.4 }); } else sfx('boing', .25, 1.2); }
      else if (e.n === 'lost' && e.k) { for (let i = 0; i < e.k; i++) floats.push({ x: G.me.x + 40 + i * 30, t: 0, v: 20 + i * 14 }); }
      else if (e.n === 'rest') say('개구리다~', { x: sx(e.m.x, LANE[e.m.id]), y: LY[LANE[e.m.id]] - 215, s: 28, life: 1.6 });
      else if (e.n === 'finish') { if (e.m === G.me) { jiT = 0; sfx('jing', .9); } else { sfx('kkwaeng', .5); say(`${e.m.name} ${e.m.rank}등!`, { x: VW * .5, y: 210 + e.m.rank * 46, s: 40, life: 1.6, c: '#ffe08a' }); } }
    } G.ev.length = 0;
  }
  let kkQ = 9;
  // ---------- 그리기 도구 ----------
  const F = (s, f = 'Jua') => { g.font = `${s}px ${f === 'NB' ? 'NanumBrush' : f},sans-serif`; };
  function rr(x, y, w, h, r, fill, line) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); } }
  function tx(s, x, y, size, c = INK, al = 'center', f, ol) { F(size, f); g.textAlign = al; g.textBaseline = 'middle'; if (ol) { g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = ol; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); }
  function put(im, x, foot, h, flip = 1, rotA = 0, ax = .5) { if (!im || !im.width) return; const s = h / im.height, w = im.width * s; g.save(); g.translate(x, foot); g.scale(flip, 1); g.rotate(rotA); g.drawImage(im, -w * ax, -h, w, h); g.restore(); }
  const shade = (x, y, w, a = .25) => { g.fillStyle = `rgba(40,24,10,${a})`; g.beginPath(); g.ellipse(x, y, w, w * .2, 0, 0, 7); g.fill(); };

  function drawBack() {
    // 먼 산과 마을은 카메라의 넷째쯤만 움직인다 → 깊이
    const im = I.bg, W = Math.max(VW + 420, BANK / im.height * im.width * 1.06), h = im.height * W / im.width;
    g.drawImage(im, groundX(0), BANK - h + 4, W, h);
  }
  // 배경 땅 위의 한 점(왼쪽 끝에서 잰 거리) → 화면. 사람을 이걸로 세우면 배경 땅에 붙어 있는다
  const groundX = wx => { const im = I.bg, W = Math.max(VW + 420, BANK / im.height * im.width * 1.06); return wx - (W - VW) * Math.max(0, Math.min(1, cam / START)); };
  // 농악대와 놀부: 왼쪽에서 걸어 들어와(walk = 남은 거리) 제자리에 서면 연주한다. 자리는 땅에 고정(2026-12-23 아강님)
  const WALK = 620, WSPD = 135, BAND = [['j', -205, 156], ['b', -65, 144], ['k', 62, 140], ['n', 196, 160]];   // 징 · 북 · 꽹과리 · 놀부 [땅 위 자리, 키]
  let walk = 0;
  const beatNow = () => scene === 'play' ? [G.beatN, G.beat / G.beatLen] : [T / .62 | 0, T / .62 % 1];
  const HIT = [2, 3, 4, 5, 0, 1];                // 장단이 떨어지는 순간이 채가 닿는 컷(2번)
  // 구경꾼 셋(어르신 · 새댁 · 할머니)은 관절로 움직인다(2026-12-27 아강님). 그림이나 WebGL이 없으면 멈춘 그림이 통통 뛴다
  let jt; const joint = () => { if (jt === undefined && I.joint && I.joint.width) { try { jt = makeJoint(JOINT, I.joint); } catch (e) { jt = null; } } return jt && jt.ok ? jt : null; };
  let jamp = .35;                                // 농악대가 걸어 들어오는 동안은 작게, 연주가 시작되면 크게
  function drawBank() {
    const y = BANK - 12, [n, p] = beatNow(), hop = Math.abs(Math.sin(p * Math.PI)) * 6;
    const J = joint(); if (J) J.pose(n + p, T, jamp);
    for (const [f, wx, h, fl] of [['p_scholar', VW * .5 + 524, 122, -1], ['p_woman', VW * .5 - 100, 118, 1], ['p_granny', VW * .5 + 620, 112, -1]]) { const x = groundX(wx); shade(x, y, 34); if (J) J.put(g, f.slice(2), x, y, h, fl); else put(I[f], x, y - (walk > 0 ? 0 : hop * .6), h, fl); }
    BAND.forEach(([k, o, h], i) => { const x = groundX(VW * .5 + 230 + o - walk); if (x < -140) return; shade(x, y, 40); let f, H = h;
      if (walk > 0) f = k + 'w' + ((((WALK - walk) / WSPD / BEAT * 3 + (i % 2 ? 2 : 5)) | 0) % 6);   // 6컷 = 두 걸음 = 두 박. 채가 닿는 컷이 박에 온다
      else if (k === 'b') f = 'bp' + HIT[p * 6 | 0];
      else if (k === 'k') f = 'kp' + HIT[(p + .5) % 1 * 6 | 0];
      else if (k === 'j') { const q = n % 8 + p; f = 'jp' + (q < .16 ? 2 : q < .5 ? 3 : q < 1 ? 4 : q > 7.6 ? 1 : q > 7 ? 0 : 5); }
      else if (nol.s === 'nf') { f = 'nf' + Math.min(5, nol.t * 6 | 0); if (nol.t > 2.6) nol = { s: 'nc', t: 0 }; }
      else f = 'nc' + ((nol.t * 6 | 0) % 5);
      const im = I[f], m = { b: 300, k: 300, j: 330, n: 340 }[k]; if (k === 'n' && f[1] === 'w') H = h * im.height / 338; else if (k !== 'n') H = h * im.height / m; put(im, x, y + 3, H); });
  }
  // 논바닥·논둑 흙은 사진 같은 바닥판 한 장씩. 한 줄씩 제 거리만큼 줄이고 밀어서 바닥이 누운 것처럼 보인다
  const SY = y => LS[0] + (y - LY[0]) * (LS[4] - LS[0]) / (LY[4] - LY[0]), WX = (y, wx) => vp() + (wx - cam + lead()) * SY(y);
  function floor(im, y0, P, V, edge) {          // P 한 판의 땅 너비, V(y) 세로 줄 번호, edge 있으면 그 땅 자리의 왼쪽만
    if (!im || !im.width) return;
    for (let y = y0; y < VH + 8;) { const s = SY(y), h = y < 470 ? 2 : 3, v = Math.max(0, Math.min(im.height - 1, V(y))), w = P * s, d = Math.max(1, Math.min(8, V(y + h) - V(y) || 1, im.height - v)), r = edge == null ? VW + 60 : Math.min(VW + 60, WX(y, edge)); if (r > -60) { let x = WX(y, edge == null ? 0 : edge); if (edge == null) { x = ((x + 60) % w + w) % w - 60 - w; for (; x < r; x += w) if (x + w > -60) g.drawImage(im, 0, v, im.width, d, x, y, w + .6, h + .7); } else for (x -= w; x + w > -60; x -= w) g.drawImage(im, 0, v, im.width, d, x, y, w + .6, h + .7); } y += h; }
  }
  // 논둑 풀: 모 잎을 겹쳐 만든 여섯 포기(pul.webp). (x, y)는 밑동 자리
  function pul(x, y, k, n) { if (I.pul && x > -120 && x < VW + 120) g.drawImage(I.pul, ((n % 6) + 6) % 6 * 220, 0, 220, 150, x - 110 * k, y - 140 * k, 220 * k, 150 * k); }
  function drawPaddy() {
    g.fillStyle = '#6a4a2a'; g.fillRect(-60, BANK - 6, VW + 120, 20);
    floor(I.paddy, BANK + 8, 2280, y => (y - BANK - 8) / (VH - BANK) * (I.paddy.height - 2));
    { const e = g.createLinearGradient(0, BANK + 6, 0, BANK + 40); e.addColorStop(0, 'rgba(50,34,16,.55)'); e.addColorStop(1, 'rgba(50,34,16,0)'); g.fillStyle = e; g.fillRect(-60, BANK + 6, VW + 120, 36); }   // 논둑 그늘
    const off = cam * .42; for (let i = -2; i < VW / 40 + 3; i++) { const n = i + Math.floor(off / 40), r = Math.abs(n * 7919) % 17; pul(n * 40 - off + r - 8, BANK + 10 + r % 4, .34 + r % 5 * .025, n); }
    // 물 위로 흐르는 빛
    for (let i = 0; i < 34; i++) { const d = (i * 37 % 100) / 100, y = BANK + 24 + d * d * 300, s = .45 + d * .8, X = ((i * 811 - cam * s + Math.sin(T * .6 + i) * 14) % (VW + 300) + VW + 300) % (VW + 300) - 150; g.fillStyle = `rgba(236,244,248,${.07 + .07 * Math.sin(T * 1.5 + i * 2)})`; g.beginPath(); g.ellipse(X, y, 60 * s, 2.2 * s, 0, 0, 7); g.fill(); }
    // 끝 논둑(왼쪽)과 깃발
    if (WX(VH, -50) > -60) { floor(I.dirt, BANK + 8, 420, y => { const q = (Math.log(SY(y) / .42) * 330) % 350; return q; }, -50);
      for (let y = BANK + 8; y < VH + 8; y += 4) { const x = WX(y, -50), s = SY(y); g.fillStyle = 'rgba(46,30,14,.5)'; g.fillRect(x - 3 * s, y, 13 * s, 4.6); }
      for (let i = 0; i < 30; i++) { const y = BANK + 14 + (i / 30) ** 1.25 * 320, s = SY(y), x = WX(y, -50) - (2 + i * 37 % 15) * s; pul(x, y + 3 * s, s * (.4 + i * 53 % 7 * .025), i * 5); } }
    { const x = sx(-70, 0), y = BANK + 16; if (x > -120) { g.strokeStyle = '#5a3a1c'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y + 20); g.lineTo(x, y - 210); g.stroke(); const w = Math.sin(T * 3) * 6; g.fillStyle = PAPER; g.beginPath(); g.moveTo(x + 4, y - 206); g.quadraticCurveTo(x + 40, y - 214 + w, x + 78, y - 204 + w); g.lineTo(x + 76 + w, y - 74); g.quadraticCurveTo(x + 40, y - 84 - w, x + 4, y - 76); g.closePath(); g.fill(); g.strokeStyle = RED; g.lineWidth = 5; g.stroke(); tx('으', x + 40, y - 172, 34, INK, 'center', 'NB'); tx('뜸', x + 40, y - 140, 34, INK, 'center', 'NB'); tx('상', x + 40, y - 106, 36, RED, 'center', 'NB'); } }
  }
  function clumpAt(m, c, l) { return [START - c.i * STEP + 66 * LOOK[m.id][1], ((c.i % 3) - 1) * 12 + c.off * 17]; }
  function drawClump(wx, dy, l, tilt, i, t) { const x = sx(wx, l), s = LS[l] * (1 + dy * .004); if (x < -50 || x > VW + 50) return; const y = LY[l] + dy * LS[l] - 2, grow = Math.min(1, t * 6), w = 58 * s;
    g.fillStyle = 'rgba(40,34,16,.2)'; g.beginPath(); g.ellipse(x, y + 1, w * .34, w * .09, 0, 0, 7); g.fill();
    const n = (i * 5 + l * 3) % 8, k = .92 + (i * 37 + l * 11) % 7 * .03, W = 76 * s * k, H = 84 * s * k * (.6 + .4 * grow); g.save(); g.translate(x, y); g.rotate(tilt * .8 + Math.sin(T * 2 + i) * .025); if (I.mo) g.drawImage(I.mo, n * 200, 0, 200, 220, -W / 2, -H * .8, W, H); g.restore(); }
  function drawMan(m) {
    const l = LANE[m.id], L = LOOK[m.id], s = LS[l], x = sx(m.x, l), y = LY[l], me = m === G.me; if (x < -260 || x > VW + 260) return;
    shade(x, y - 2, 60 * s * L[1], .2);
    if (m.state === 'end' && me) { const win = m.rank === 1; put(I[(win ? 'hc' : 'hr') + ((m.st * 6 | 0) % 6)], x, y - 4, (win ? 232 : 226) * s); return; }
    let pre = me ? 'w' : L[3], i = 0, r = 0;
    if (m.state === 'fall') { pre = me ? 'b' : L[4]; i = me ? (m.st < .75 ? Math.min(5, 1 + (m.st / .15 | 0)) : 5) : Math.min(5, m.st < .66 ? m.st / .165 | 0 : m.st < 1.15 ? 4 : 5); if (m.dur - m.st < .2) { pre = me ? 'w' : L[3]; i = 3; } }
    else if (m.state === 'rest') { pre = L[5]; i = Math.min(5, m.st * 3.4 | 0); }
    else if (m.state === 'end') { if (L[6] && m.rank === 1) { pre = L[6]; i = (m.st * 6 | 0) % 6; } else { i = 3; r = Math.sin(T * 9) * .04; } }
    else { const a = m.act, q = me ? 1 : Math.min(1.3, m.T / N * 2.4); i = a < .11 * q ? 1 : a < .2 * q ? 2 : a < .32 * q ? 3 : 0; if (m.id === 'clum') r = Math.sin(m.done * .5 + a * 3) * .05; }
    if (me && m.state === 'work' && m.tilt > .25) r += Math.sin(T * 17) * m.tilt * .11;
    const im = I[pre + i], H = me ? 262 * s : im.height * L[2] * s; put(im, x, y + (me ? H * .012 : 8 * L[2] * s), H, 1, r, me ? .42 : .5);
  }
  const TALL = { gran: 214, big: 262, clum: 240, kid: 176, me: 226 };   // 이름표 높이
  function names() { for (const m of G.men) { const l = LANE[m.id], s = LS[l], x = sx(m.x, l); if (x < 40 || x > VW - 40) continue; const y = LY[l] - TALL[m.id] * s * (m.state === 'fall' ? .84 : 1) - 18 - (m.id === 'gran' && m.state !== 'end' ? 34 : 0), me = m === G.me, z = me ? 28 : 24; F(z); const w = g.measureText(m.name).width + 22; rr(x - w / 2, y - 17, w, 34, 17, me ? RED : 'rgba(244,234,213,.92)'); tx(m.name, x, y + 1, z, me ? '#fff' : INK); } }

  function hud() {
    if (scene === 'end') return;   // 끝 화면에서는 결과 글과 겹치지 않게 띠를 걷는다
    // 위: 다섯 사람의 자리(오른쪽 → 왼쪽)
    const w = Math.min(720, VW - 420), x = VW / 2 - w / 2, y = 122; rr(x - 60, 96, w + 120, 54, 27, PAPER, 1); g.strokeStyle = 'rgba(42,28,18,.35)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); tx('끝', x - 32, y + 1, 26, RED);
    for (const m of [...G.men].sort((a, b) => a === G.me ? 1 : b === G.me ? -1 : 0)) { const X = x + w * (1 - m.done / N), me = m === G.me; g.fillStyle = me ? RED : LOOK[m.id][0]; g.beginPath(); g.arc(X, y, me ? 19 : 14, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); if (me) tx('흥', X, y + 1, 24, '#fff'); }
    if (scene !== 'play') return;
    if (G.t < 6) { const s = '북 고리가 닿을 때 화면을 누르세요'; F(26); const q = g.measureText(s).width + 44; rr(VW / 2 - q / 2, VH - 76, q, 46, 23, INK); tx(s, VW / 2, VH - 52, 26, '#fff'); }   // 안내는 아래에(위는 띠가 셋)
    // 장단 북: 고리가 북에 닿을 때 누른다
    const bx = VW * .5, by = 216, k = G.beat / G.beatLen, R = 40 + (1 - k) * 52, hot = k > .78 || k < .18;
    if (G.me.state === 'work') { g.lineWidth = 7; g.strokeStyle = hot ? '#7ee06a' : 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(bx, by, R, 0, 7); g.stroke(); }
    g.fillStyle = PAPER; g.beginPath(); g.arc(bx, by, 40, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); const z = 60 * (1 + Math.max(0, .18 - drT) * 1.1); put(I.buk, bx, by + z / 2, z);
    // 휘청 막대
    const t = G.me.tilt; if (t > .02) { rr(bx + 62, by - 14, 170, 28, 14, 'rgba(42,28,18,.78)'); rr(bx + 66, by - 10, Math.max(20, 162 * Math.min(1, t)), 20, 10, t > .6 ? RED : '#e0a63a'); tx('휘청', bx + 146, by + 1, 24, '#fff', 'center', undefined, 'rgba(42,28,18,.7)'); }
    if (G.me.combo > 1) tx(`${G.me.combo}번째 맞음`, bx - 64, by, 28, '#ffe08a', 'right', undefined, INK);
  }
  function draw() {
    g.save(); g.imageSmoothingQuality = 'high'; g.save();
    const q = shake > 0 ? Math.sin(T * 70) * shake * 12 : 0, fx = VW * .62, fy = 600; g.translate(fx + q, fy); g.scale(zoom, zoom); g.translate(-fx, -fy);
    drawBack(); drawBank(); drawPaddy();
    for (const m of G.men) { const l = LANE[m.id]; // 심은 모 → 사람 순서로, 먼 고랑부터
      for (const row of [0, 1, 2]) for (const c of m.clumps) if (c.i % 3 === row && row < 2) { const [a, b] = clumpAt(m, c, l); drawClump(a, b, l, c.tilt, c.i, G.t - c.t); }
      drawMan(m); for (const c of m.clumps) if (c.i % 3 === 2) { const [a, b] = clumpAt(m, c, l); drawClump(a, b, l, c.tilt, c.i, G.t - c.t); }
      if (m === G.me) for (const f of floats) { const k = Math.min(1, f.t / 3); g.globalAlpha = 1 - k; drawClump(f.x + f.t * f.v, 14 + Math.sin(f.t * 3) * 3, 4, 1.35, 1, 1); g.globalAlpha = 1; } }
    for (const d of drops) { g.fillStyle = d.c; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }
    names();
    g.restore();
    if (scene === 'end' && G.me.rank === 1) for (let i = 0; i < 60; i++) { const y = (i * 97 + overT * (90 + i % 5 * 22)) % 780 - 30; g.fillStyle = [RED, '#e3b341', '#2f7a5c', PAPER][i % 4]; g.save(); g.translate((i * 173) % VW + Math.sin(overT * 2 + i) * 20, y); g.rotate(overT * 3 + i); g.fillRect(-7, -4, 14, 8); g.restore(); }
    hud();
    for (const p of pop.slice(-3)) { const k = p.a / p.life, z = p.s * (k < .15 ? .7 + k * 2 : 1); g.globalAlpha = Math.max(0, Math.min(1, (1 - k) * 3)); tx(p.t, p.x, p.y - k * 24, z, p.c, 'center', undefined, INK); g.globalAlpha = 1; }
    if (scene === 'count') tx(count < 2.1 ? String(3 - (count / .7 | 0)) : '심어라!', VW * .5, 250, 120, '#ffe08a', 'center', 'NB', INK);
    g.restore();
  }
  function frame(dt) {
    crowdStep(dt); T += dt; drT += dt; jiT += dt; kkT += dt; nol.t += dt; jamp += ((walk > 0 ? .35 : 1) - jamp) * Math.min(1, dt * 2.5); if (scene !== 'fly') walk = Math.max(0, walk - dt * WSPD); shake = Math.max(0, shake - dt);
    for (const a of [pop, drops, floats]) for (const p of a) { if (a === pop) p.a += dt; else { p.t += dt; if (a === drops) { p.vy += 1100 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } } }
    pop = pop.filter(p => p.a < p.life); drops = drops.filter(d => d.t < .8); floats = floats.filter(f => f.t < 3);
    if (scene === 'fly') { walk = Math.max(0, walk - dt * WSPD); const k = Math.max(0, Math.min(1, (T - .7) / 4)), e = k * k * (3 - 2 * k); cam = -160 + (START - 20 + 160) * e; if (T > 4.8) { scene = 'count'; count = 0; } }    // 끝 깃발에서 출발선까지 훑고 온다
    if (scene === 'count') { const b = count / .7 | 0; count += dt; if ((count / .7 | 0) !== b || count === dt) { drT = 0; sfx('buk', .9); } if (count > 2.8) { scene = 'play'; T = 0; nol = { s: 'nc', t: 0 }; } }
    if (scene === 'play' || scene === 'end') { if (scene === 'play' || !G.over) step(G, dt); else step(G, dt);
      kkQ -= dt; if (kkQ < 0 && scene === 'play') { kkQ = 9; sfx('kkwaeng', .16, 1.04); kkT = 0; }
      events(); if (G.over && scene === 'play') { scene = 'end'; overT = 0; nol = { s: 'nc', t: 0 }; say(G.me.rank === 1 ? '으뜸이오!' : '아이고, 졌다…', { x: VW * .5, y: 270, s: 84, life: 1.6, c: '#ffe08a' }); } if (scene === 'end') overT += dt; }
    for (const m of G.men) m.x += (px(m) - m.x) * Math.min(1, dt * (m === G.me ? 9 : 7));
    if (scene === 'play' || scene === 'end') { const want = G.me.x - (scene === 'end' ? 0 : 40); cam += (want - cam) * Math.min(1, dt * 4); const z = scene === 'end' ? 1.16 : 1 + Math.min(.06, G.me.combo * .004); zoom += (z - zoom) * Math.min(1, dt * 2.5); } else zoom += (1 - zoom) * Math.min(1, dt * 4);
  }

  // ---------- 바깥에서 쓰는 것 ----------
  function reset(lv = 'normal') { G = newGame(lv); for (const m of G.men) m.x = START; scene = 'fly'; T = 0; cam = -160; zoom = 1; pop = []; drops = []; floats = []; nolFell = false; nol = { s: 'nc', t: 0 }; overT = 0; count = 0; walk = WALK; jamp = .35; shake = 0; kkQ = 9; }
  return {
    reset,
    tick(dt, w) { VW = w; let d = Math.min(.1, dt); while (d > 0) { frame(Math.min(d, 1 / 50)); d -= 1 / 50; } },
    draw(w) { VW = w; draw(); },
    press() { if (scene === 'play') { tap(G); events(); } else if (scene === 'fly' && T > .3) { T = Math.max(T, 4.2); walk = Math.min(walk, 90); } },
    stop: () => crowdOff(),
    get scene() { return scene; }, get overT() { return overT; }, get G() { return G; }, N,
  };
}
