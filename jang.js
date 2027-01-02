// 입춘 이벤트 「입춘 장치기」 — 그리기 · 소리 · 손놀림. 규칙은 jang_rules.js (2026-12-27 아강님: 정적이지 않게, 본게임처럼 직접 달리며 노는 역동적인 놀이로)
// 왼손 = 놀부 아들(놀부네) 달리기, 오른손 = 단추 셋(2026-12-30 아강님): 큰 단추 하나가 공이 없으면 [잡기](누를 때마다 시도, 흥부네가 몰 때도 [잡기]), 공을 잡으면 [치기](가까울수록 잘 들어간다) · [주기](2:2부터. 우리 편이 「여기요!」 할 때만 닿는다, 우리 편이 몰면 [여기요]) · [질주]. PC: 방향키 · 큰 단추 J나 스페이스 · 주기 K · 질주 L
import { newGame, step, tapToss, STEP, W, H, GZ, GOAL, GRAB, goalChance } from './jang_rules.js';
import { YANG, FOLK, KIDS, crowdName, crowdTall } from './crowd.js';
const PAPER = '#F4EAD5', INK = '#2A1C12', RED = '#C0392B', GOLD = '#ffe08a', GREEN = '#285c48', VH = 720, BX = 1400;   // BX: 운동장 왼쪽 끝이 놓이는 배경 자리
// 아이 여섯의 그림: assets/img/ipchun/jk_<이름>_run(달리기 6컷) · _act(힘 모으기 · 치기 · 몸 날리기 · 넘어짐 · 기쁨 · 울상). 한 컷 470×440, 발 자리 y 424
const KID = ['s', 'd', 'b', 'k1', 'k2', 'k3'], CW = 470, CH = 440, FOOT = 424, SIZE = { k1: 1, k2: 1.05, k3: .92, s: 1, d: .95, b: 1.08 };

const ART = ['jc_bp', 'jc_jp', 'jc_kp', 'jc_flag', 'jk_k1_run', 'jk_k1_act', 'jk_k2_run', 'jk_k2_act', 'jk_k3_run', 'jk_k3_act', 'jk_s_run', 'jk_s_act', 'jk_d_run', 'jk_d_act', 'jk_b_run', 'jk_b_act'];   // 그림 대장이 쓰는 그림으로 알아보게 이름을 그대로 적는다

export function makeJang(c) {
  const { ctx: g, IMG, AU } = c, lerp = (a, b, k) => a + (b - a) * k, cl = (v, a, b) => Math.max(a, Math.min(b, v)), R = (a, b) => a + Math.random() * (b - a);
  let level = 'normal', VW = 1480, G = newGame(1), mode = 'pick', T = 0, overT = 0, cam = 300, zoom = 1, acc = 0, slow = 0, stop = 0, shake = 0, pop = [], fx = [], trail = [], bub = [], intro = 0, flash = 0, A = new Map(), quiet = false, lastN = 2, prev = {};
  const pad = { joy: null, ox: 0, oy: 0, x: 0, y: 0, hit: null, press: {} }, q1 = { dash: false, pass: false };
  const sfx = (k, vol = 1, rate = 1, delay = 0) => c.sfx(k, { vol, rate, delay });
  const SX = x => x - cam, SY = z => 508 + z * .5, D = z => .86 + .2 * z / H;
  const lefty = () => !!(c.set && c.set().lefty);
  function btns() { const k = (c.set && c.set().btnSize) || 1, ax = VW - 120, ay = VH - 120, at = a => ({ x: ax + 205 * Math.cos(a * Math.PI / 180), y: ay + 205 * Math.sin(a * Math.PI / 180), r: 62 * k }), B = { hit: { x: ax, y: ay, r: 88 * k }, dash: at(G.n > 1 ? 216 : 190) }; if (G.n > 1) B.pass = at(172); if (lefty()) for (const b of Object.values(B)) b.x = VW - b.x; return B; }

  // ---------- 소리 ----------
  // 「탁」: 나무 두드린 녹음(sfx_wood_tock)은 세 번 이어 치는 소리라 한 번씩 잘라 쓴다. 셀수록 딱 부러지는 앞소리와 묵직한 울림을 얹는다. x는 소리가 나는 자리(좌우)
  const TOCK = [[.042, .2], [.283, .2], [.52, .19]]; let tockI = 0;
  function tak(x, vol = .8, rate = 1, pow = 0) {
    const Q = AU(), AC = Q.ctx, buf = Q.buf && Q.buf.wood; if (!AC || !buf || Q.muted) return; const t = AC.currentTime, o = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain(), [a, d] = TOCK[tockI++ % 3], s = AC.createBufferSource(), v = AC.createGain(); if (o.pan) o.pan.value = cl((SX(x) / VW - .5) * 1.2, -.7, .7); o.connect(Q.fx);
    s.buffer = buf; s.playbackRate.value = rate * R(.96, 1.05); v.gain.value = vol; s.connect(v).connect(o); s.start(t, a, d); if (!pow) return;
    const n = AC.sampleRate * .03 | 0, nb = AC.createBuffer(1, n, AC.sampleRate), q = nb.getChannelData(0), ns = AC.createBufferSource(), f = AC.createBiquadFilter(), nv = AC.createGain(); for (let i = 0; i < n; i++) q[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 7); ns.buffer = nb; f.type = 'bandpass'; f.frequency.value = 2900; f.Q.value = .8; nv.gain.value = .9 * pow; ns.connect(f).connect(nv).connect(o); ns.start(t);
    const b = AC.createOscillator(), bv = AC.createGain(); b.type = 'sine'; b.frequency.setValueAtTime(210, t); b.frequency.exponentialRampToValueAtTime(78, t + .09); bv.gain.setValueAtTime(.6 * pow, t); bv.gain.exponentialRampToValueAtTime(.001, t + .15); b.connect(bv).connect(o); b.start(t); b.stop(t + .16);
  }
  // 동네 사람 응원: 망종 모내기(mosim.js)와 같은 녹음 · 같은 방식. 웃음소리가 바탕으로 깔리고, 사람마다 제자리에서 한마디씩 외친다. [누구, 말(g 잘한다 · f 빨리빨리 · m 조금만 더 · h 힘내라), 시작, 길이]
  const CHEER = [['wife', 'g', 0, 1.09], ['wife', 'f', 1.21, 1.26], ['wife', 'm', 2.59, 1], ['wife', 'h', 3.709, 1.7], ['man', 'h', 5.529, 1.08], ['man', 'f', 6.729, 1.24], ['man', 'g', 8.089, 1.43], ['man', 'm', 9.638, 1.83], ['kid', 'f', 11.588, 1], ['kid', 'h', 12.708, 1.03], ['kid', 'g', 13.858, 1.43], ['kid', 'm', 15.408, 1.39], ['girl', 'h', 16.917, 1.059], ['girl', 'g', 18.097, .87], ['girl', 'm', 19.086, 1.03], ['girl', 'f', 20.236, .77], ['elder', 'g', 21.127, 1.4], ['elder', 'h', 22.646, 2.12], ['elder', 'm', 24.886, 1.17]], SEAT = { wife: -.75, man: .55, kid: -.35, girl: .85, elder: .1 };
  let cro = null, cheerIn = 0, laughIn = 0, lastC = [];
  function crowdOn() { const Q = AU(), AC = Q.ctx; if (cro || !AC || Q.muted || !Q.buf.vil_cheer) return; const v = AC.createGain(), t = AC.currentTime; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1, t + .8); v.connect(Q.fx); cro = v; cheerIn = .4; laughIn = 0; lastC = []; }
  function crowdOff() { if (!cro) return; const v = cro, t = AU().ctx.currentTime; v.gain.cancelScheduledValues(t); v.gain.setValueAtTime(v.gain.value, t); v.gain.linearRampToValueAtTime(0, t + .6); setTimeout(() => v.disconnect(), 800); cro = null; }
  function voice(key, at, len, vol, pan = 0, rate = 1, far = 8000, delay = 0) { const Q = AU(), AC = Q.ctx, buf = Q.buf && Q.buf[key]; if (!AC || !buf || Q.muted || !cro) return; const t = AC.currentTime + delay, s = AC.createBufferSource(), v = AC.createGain(), f = AC.createBiquadFilter(), d = len / rate, e = Math.min(1.2, d * .2); s.buffer = buf; s.playbackRate.value = rate; f.type = 'lowpass'; f.frequency.value = far; if (len > 2) { v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + e); v.gain.setValueAtTime(vol, t + d - e); v.gain.linearRampToValueAtTime(0, t + d); } else v.gain.value = vol; s.connect(f).connect(v); if (AC.createStereoPanner) { const q = AC.createStereoPanner(); q.pan.value = cl(pan, -1, 1); v.connect(q).connect(cro); } else v.connect(cro); s.start(t, Math.max(0, Math.min(at, buf.duration - len)), len); }
  function shout(w, vol = .3, delay = 0) { const o = CHEER.filter(c => !lastC.slice(-6).includes(c) && c[0] !== lastC.at(-1)?.[0]); let k = Math.random() * o.reduce((a, c) => a + w[c[1]], 0), c = o[0]; for (const q of o) { k -= w[q[1]]; if (k <= 0) { c = q; break; } } lastC.push(c); if (lastC.length > 12) lastC.shift(); const near = Math.random(); voice('vil_cheer', c[2], c[3], vol + near * .34, SEAT[c[0]] + R(-.2, .2), R(.95, 1.05), 2600 + near * 6000, delay); }
  const GOOD = { g: 1, f: .02, m: .02, h: .02 }, cheer = (v = .5, n = 1) => { for (let i = 0; i < n; i++) shout(GOOD, v, i * .16 + Math.random() * .1); cheerIn = Math.max(cheerIn, .5 + n * .2); }, laugh = (v = .6) => voice('vil_laugh', .3 + Math.random() * 3, 2.4, v);
  function crowdStep(dt) {                         // 형편에 맞는 말: 우리가 문 앞이면 「조금만 더」, 놓치거나 지면 「힘내라」, 공이 떨어져 있으면 「빨리빨리」
    if (AU().muted || overT > 3.5) return crowdOff(); crowdOn(); if (!cro) return; laughIn -= dt; if (laughIn <= 0) { const n = 9; voice('vil_laugh', Math.random() * 12, n, .36, R(-.4, .4), R(.96, 1.04), 6000); laughIn = n - 1.9; }
    if (G.phase !== 'play') return; cheerIn -= dt; if (cheerIn > 0) return; const o = G.ball.own, us = o && !o.side, near = us && G.ball.x > W * .62, dang = o && o.side && G.ball.x < W * .38, low = G.score[0] < G.score[1];
    shout({ g: us ? 2 : .4, f: o ? .8 : 2.5, m: near ? 6 : .4, h: dang ? 5 : low ? 2.5 : 1 }, near || dang ? .36 : .28); cheerIn = near || dang ? R(.4, .95) : R(.8, 1.7);
  }

  // ---------- 효과 ----------
  const say = (t, o = {}) => { const q = { t, x: VW / 2, y: 262, c: '#fff', s: 54, a: 0, life: 1, ...o }; pop = pop.filter(z => Math.abs(z.y - q.y) > 34); pop.push(q); };
  const talk = (p, t, life = 1.1) => { bub = bub.filter(b => b.p !== p); bub.push({ p, t, a: 0, life }); };
  const puff = (x, z, n = 5, col = '214,190,150', v = 90) => { for (let i = 0; i < n; i++) fx.push({ k: 'puff', x: x + R(-18, 18), z, y: R(0, 10), vx: R(-v, v), vy: R(20, 90), r: R(7, 17), t: 0, life: R(.35, .7), col }); };
  const star = (x, z, y = 40, s = 1, col = GOLD) => fx.push({ k: 'star', x, z, y, s, t: 0, life: .26, rot: R(0, 1), col, vx: 0, vy: 0 });
  // 때리는 맛: 번쩍(fx_hit 여섯 컷) · 바닥에 퍼지는 고리 · 공이 나가는 쪽으로 뻗는 줄 · 뒤로 튀는 흙먼지(fx_dust)와 지푸라기(fx_debris). s = 세기
  const smack = (x, z, y, s, ang = 0, col = '#fff') => {
    const c0 = Math.cos(ang), s0 = Math.sin(ang), add = o => fx.push({ x, z, y, vx: 0, vy: 0, t: 0, ...o }); add({ k: 'hit', s, life: .3, rot: R(0, 6) }); add({ k: 'ring', s, y: 0, life: .36, col }); if (s < .7) return;
    add({ k: 'dust', x: x - c0 * 26, y: 0, s, life: .55, flip: c0 > 0 ? 1 : -1 }); for (let i = 0; i < 6 * s; i++) add({ k: 'dash', a: ang + R(-.34, .34), r0: R(26, 50), len: R(70, 150) * s, w: R(4, 9) * Math.min(1.4, s), life: R(.14, .24), col: i % 3 ? '#fff' : col });
    for (let i = 0; i < 7 * s; i++) add({ k: 'bit', f: i % 4 === 3 ? 4 : 5, x: x + R(-10, 10), y: y + R(0, 16), vx: -c0 * R(-60, 210) * s + R(-60, 60), vy: R(110, 300), rot: R(0, 6), vr: R(-10, 10), s: R(16, 32), life: R(.45, .85) }); };
  const line = (p, r) => { if (r) talk(p, r); };

  function events() {
    const b = G.ball, me = G.me;
    for (const e of G.ev) { const p = e.p, n = e.n, mine = p === me;
      if (n === 'shot') {                          // 우리가 치면 크게, 문 바로 앞이면 더 크게
        const w = e.sweet ? 1.9 : mine ? 1.35 : 1, an = Math.atan2(b.vz * .5, b.vx); smack(b.x, b.z, 22, w, an, e.sweet ? '#ffb347' : GOLD); stop = e.sweet ? .13 : mine ? .075 : .035; shake = Math.max(shake, e.sweet ? .5 : mine ? .28 : .12); if (mine || e.sweet) { zoom = Math.max(zoom, e.sweet ? 1.09 : 1.045); flash = Math.max(flash, e.sweet ? .22 : .08); }
        tak(b.x, e.sweet ? 1.05 : mine ? .95 : .65, e.sweet ? .92 : mine ? 1.08 : 1.18, e.sweet ? 1 : mine ? .75 : .35); if (mine && !e.sweet) say(e.chance >= .55 ? '가라!' : '멀다…', { s: 44, life: .5 }); if (e.sweet) { say('불꽃공!', { c: '#ffb347', s: 76, f: 'NB', life: .9 }); sfx('buk', .7, 1.2); } if (mine) { c.vib && c.vib(e.sweet ? 40 : 24); cheerIn = Math.min(cheerIn, .25); } }
      else if (n === 'pass') { tak(b.x, .7, 1.25, .25); smack(b.x, b.z, 20, .6, 0); puff(b.x, b.z, 3); }
      else if (n === 'swing') sfx('swing', .3, 1.25);
      else if (n === 'dive') { sfx('swing', .5, .8); puff(p.x, p.z, 7); if (mine) talk(p, '이얍!', .6); }
      else if (n === 'flop') { puff(p.x + p.face * 40, p.z, 12); sfx('thud', .5, 1.2); if (!p.side && mine) laugh(.35); }
      else if (n === 'steal') { smack((p.x + e.o.x) / 2, p.z, 30, mine || e.o === me ? 1.1 : .75, p.face > 0 ? 0 : 3.14); stop = .06; shake = Math.max(shake, .2); tak(p.x, .9, .95, .5); if (e.dive) sfx('bonk', .5, .95); if (mine) { say('잡았다!', { c: GOLD, life: .7 }); cheer(.42, 2); } else if (e.o === me) { say('앗, 놓쳤다!', { c: '#ffb3a1', life: .7, s: 46 }); c.vib && c.vib(30); } line(p, p.id === 's' ? '내 공이야!' : p.id === 'd' ? '나도 잡았다!' : ''); }
      else if (n === 'miss') tak(p.x, .35, 1.6);
      else if (n === 'slip') { sfx('swing', .35, 1.4); puff(p.x + p.face * 44, p.z, 2); if (mine) fx.push({ k: 'slip', x: b.x, z: b.z, y: 44, vx: 0, vy: 40, t: 0, life: .45 }); }
      else if (n === 'ask') { talk(p, '여기요!', 1.5); sfx('pop', .5, 1.3); }
      else if (n === 'fumble') { sfx('boing', .7, .9); puff(p.x, p.z, 8); if (mine) say('아무도 안 불렀는데! 공을 놓쳤다', { c: '#ffb3a1', life: 1.1, s: 44 }); laugh(.4); }
      else if (n === 'grab') { fx.push({ k: 'ring', x: p.x + p.face * 50, z: p.z, y: 0, s: .7, vx: 0, vy: 0, t: 0, life: .34, col: '#d8ffc9' }); tak(p.x, .6, 1.3, .15); puff(p.x + p.face * 40, p.z, 4); if (mine) { say('잡았다!', { c: '#a6ff8f', life: .6, s: 48 }); c.vib && c.vib(14); } }
      else if (n === 'dash') { puff(p.x - p.face * 20, p.z, 8); if (mine) sfx('swing', .4, 1.5); }
      else if (n === 'call') talk(p, '여기요, 여기!', .9);
      else if (n === 'trap') { if (e.from && e.from !== p && e.from.side === p.side && !p.side) mine ? say('받았다! 이제 [치기]', { c: '#a6ff8f', life: .8, s: 46 }) : talk(p, '옳지!', .6); }
      else if (n === 'block') { smack(p.x, p.z, 40, 1.1, p.side ? 3.14 : 0); tak(p.x, .85, .85, .5); stop = .05; if (p.keeper) { say(p.side ? '막혔다!' : '막아 냈다!', { c: p.side ? '#ffb3a1' : GOLD, life: .8 }); p.side ? 0 : cheer(.45, 3); } }
      else if (n === 'deflect') { star(p.x, p.z, 50, 1); sfx('boing', .35, 1.3); }
      else if (n === 'blast') { star(p.x, p.z, 60, 2.2, '#ff8c42'); shake = .45; stop = .07; sfx('bonk', .8, .9); laugh(.4); puff(p.x, p.z, 14); }
      else if (n === 'wall') tak(b.x, .35, .8);
      else if (n === 'post') { tak(b.x, 1, .7, .7); shake = .3; smack(b.x, b.z, 50, 1.2, b.vx > 0 ? 3.14 : 0); say('문기둥 맞았다!', { life: .8 }); laugh(.4); }
      else if (n === 'goal') { const us = !e.side; slow = .9; shake = .6; flash = .35; sfx('jing', .9); sfx('buk', .8, 1, .2); sfx('buk', .8, 1.1, .4); us ? (cheer(.6, 6), laugh(.6), sfx('eolssu', .8, 1, .5)) : laugh(.7); say(us ? '들어갔다!' : '흥부네가 넣었다…', { c: us ? GOLD : '#ffb3a1', s: us ? 104 : 72, f: 'NB', life: 2.1, y: 250 }); const x = e.side ? 0 : W; for (let i = 0; i < 26; i++) fx.push({ k: 'conf', x: x + R(-60, 60), z: R(GZ[0], GZ[1]), y: R(60, 190), vx: R(-160, 160), vy: R(60, 330), t: 0, life: R(1, 2), rot: R(0, 6), col: [RED, '#e3b341', '#2f7a5c', PAPER][i % 4] }); fx.push({ k: 'paper', side: e.side, i: G.score[e.side] - 1, x0: b.x, z0: b.z, x: 0, z: 0, y: 0, vx: 0, vy: 0, t: 0, life: 1.3 }); }
      else if (n === 'tosshit') { tak(W / 2, 1, 1.05, .7); smack(W / 2, H / 2, 80, 1.4, 0, GOLD); stop = .06; }
      else if (n === 'tosswin') say(e.side ? '흥부네가 먼저 친다' : '놀부네가 먼저 친다!', { c: e.side ? '#ffb3a1' : GOLD, life: 1.1 });
      else if (n === 'hole') { sfx('buk', .8); puff(W / 2, H / 2, 5); }
      else if (n === 'rollwarn') { say('눈덩이가 굴러온다! 비켜라!', { c: '#cfe8ff', s: 50, life: 1.5, y: 205 }); sfx('kkwaeng', .5); sfx('whistle', .3, .8); }
      else if (n === 'dokwarn') { say('도깨비가 뛰어든다!', { c: '#9fe8ff', s: 50, life: 1.3, y: 205 }); sfx('pop', .6, .8); sfx('kkwaeng', .4); }
      else if (n === 'dok') { sfx('pop', .8); puff(p.x, p.z, 14, '190,235,255', 150); }
      else if (n === 'dokgrab') { say('도깨비가 공을 물고 달아난다!', { c: '#9fe8ff', s: 48, life: 1.5, y: 205 }); sfx('d_laugh', .8); laugh(.5); star(p.x, p.z, 60, 1.6, '#9fe8ff'); }
      else if (n === 'dokgone') { puff(p.x, p.z, 20, '190,235,255', 190); sfx('pop', .9, .9); fx.push({ k: 'broom', x: p.x, z: p.z, y: 30, vx: p.face * 60, vy: 200, t: 0, life: 1.1 }); if (e.stolen) { say('펑! 빗자루였네!', { c: GOLD, life: .9 }); cheer(.7); } }
      else if (n === 'roll') sfx('thud', .5, .7);
      else if (n === 'squash') { star(p.x, p.z, 60, 2, '#e8f4ff'); puff(p.x, p.z, 16, '240,246,255', 170); shake = Math.max(shake, .35); sfx('boing', .7, .8); mine ? laugh(.7) : laugh(.35); if (mine) c.vib && c.vib(40); }
      else if (n === 'hurry') { say('열을 셀 동안!', { c: '#ffd36b', life: 1.2 }); sfx('kkwaeng', .6); }
      else if (n === 'extra') { say('비겼다! 한 골 승부!', { c: GOLD, s: 70, f: 'NB', life: 1.6 }); sfx('jing', .8); }
      else if (n === 'over') { sfx('jing', 1); e.side === 0 ? (cheer(.6, 6), sfx('jihwaja', .8, 1, .4)) : laugh(.6); }
    } G.ev.length = 0;
  }

  // ---------- 그리기 도구 ----------
  const F = (s, f = 'Jua') => { g.font = `${s}px ${f === 'NB' ? 'NanumBrush' : f},sans-serif`; };
  function rr(x, y, w, h, r, fill, ln, lw = 3) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (ln) { g.strokeStyle = ln; g.lineWidth = lw; g.stroke(); } }
  function tx(s, x, y, size, col = INK, al = 'center', f, ol) { F(size, f); g.textAlign = al; g.textBaseline = 'middle'; if (ol) { g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = ol; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
  const kid = (id, kind) => IMG[`ipchun/jk_${id}_${kind}`];
  function kput(id, kind, i, x, y, sc, face, rot = 0, py = 0, sy = 1) { const im = kid(id, kind); if (!im || !im.width) return; g.save(); g.translate(x, y - py); if (rot) g.rotate(rot); g.scale(face * sc, sc * sy); g.drawImage(im, i * CW, 0, CW, CH, -CW / 2, -FOOT + py / sc, CW, CH); g.restore(); }
  function put(im, x, y, sc, face, rot = 0, py = 0, sy = 1) { if (!im || !im.width) return; const k = sc * (im.k || 1), w = im.width * k, h = im.height * k; g.save(); g.translate(x, y - py); if (rot) g.rotate(rot); g.scale(face, sy); g.drawImage(im, -w / 2, -h + py, w, h); g.restore(); }
  // ---------- 사람 ----------
  function person(p) {
    let s = A.get(p); if (!s) A.set(p, s = { ph: R(0, 1) }); const x = SX(p.x), y0 = SY(p.z), d = D(p.z), y = y0 - p.y * .9, sc = .58 * SIZE[p.id] * d, H0 = 300 * sc, mv = Math.hypot(p.vx, p.vz) > 40; if (x < -240 || x > VW + 240) return;
    g.fillStyle = 'rgba(40,26,12,.3)'; g.beginPath(); g.ellipse(x, y0 + 2, 46 * d * (1 - Math.min(.5, p.y / 260)), 11 * d, 0, 0, 7); g.fill();
    if (p === G.me && !G.ball.own && G.phase === 'play' && !quiet) { const L = Math.hypot(G.ball.x - p.x, G.ball.z - p.z), inn = L < GRAB; if (L < 420) { g.strokeStyle = inn ? 'rgba(126,224,106,.95)' : 'rgba(255,255,255,.5)'; g.lineWidth = inn ? 6 : 3; g.setLineDash([14, 10]); g.beginPath(); g.ellipse(x, y0 + 2, GRAB, GRAB * .5, 0, 0, 7); g.stroke(); g.setLineDash([]); } }
    if (p.ask > 0) { const o = 1 + Math.sin(T * 12) * .1; g.strokeStyle = '#7ee06a'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y0 + 2, 60 * d * o, 17 * d * o, 0, 0, 7); g.stroke(); }
    if (p === G.me && !G.over) { const o = 1 + Math.sin(T * 7) * .06; g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y0 + 2, 54 * d * o, 15 * d * o, 0, 0, 7); g.stroke(); }
    const done = G.over || G.phase === 'goal', won = G.over ? G.winner === p.side : G.gside === p.side;
    if (done && !p.stun && (G.over || G.pt > .3)) { const t = T + s.ph * 2, hop = won ? Math.abs(Math.sin(t * 6)) : 0; kput(p.id, 'act', won && hop > .18 ? 4 : won ? 0 : 5, x, y - hop * 26, sc, won && Math.sin(t * 3) < 0 ? -1 : 1, 0, 0, 1 + (won ? 0 : Math.sin(t * 3) * .012)); tag(p, x, y - H0 - 16); return; }
    if (p.down > 0) { kput(p.id, 'act', 3, x + p.face * 20, y + 4 - Math.max(0, p.down - .55) * 60, sc, p.face); for (let i = 0; i < 3; i++) { const a = T * 6 + i * 2.1; star2(x + p.face * 46 * d + Math.cos(a) * 34, y - 112 * d + Math.sin(a) * 9, 9, GOLD); } return; }
    const lines = n => { for (let i = 0; i < n; i++) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - p.face * (66 + i * 13), y - 34 - i * 30); g.lineTo(x - p.face * (142 + i * 22), y - 34 - i * 30); g.stroke(); } };
    if (p.dive > 0) { const k = 1 - p.dive / .34; lines(4); kput(p.id, 'act', 2, x, y + 26 * d - Math.sin(k * 3.1) * 34, sc, p.face, p.face * (k - .45) * .3, 80 * d); return; }
    const lean = cl(p.vx / 2600, -.12, .12), br = Math.sin(T * 3.4 + s.ph * 6) * .014;
    if (p.swing < .3) { const k = p.swing / .3; if (p.swing < .2) { g.save(); g.translate(x + p.face * 10, y - 74 * d); g.scale(p.face, 1); const q = 128 * d, gr = g.createRadialGradient(0, 0, 40, 0, 0, q); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,248,215,.85)'); g.fillStyle = gr; g.globalAlpha = 1 - p.swing / .2; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, q, -2, lerp(-1.4, .72, Math.min(1, k * 2.4))); g.closePath(); g.fill(); g.restore(); } kput(p.id, 'act', p.swing < .04 ? 0 : 1, x + p.face * 8, y, sc, p.face); }
    else if (p.charge > 0) kput(p.id, 'act', 0, x + Math.sin(T * 60) * 2.4 * p.charge, y, sc, p.face, -p.face * .1 * p.charge);
    else if (mv) kput(p.id, 'run', Math.floor(p.dist / 200 * 6 + s.ph * 6) % 6, x, y, sc, p.face, lean);
    else kput(p.id, 'act', 1, x, y, sc, p.face, 0, 0, 1 + br);
    if (p.dash > 0) lines(4);
    tag(p, x, y - H0 - 16);
  }
  function goblin(D0) { const x = SX(D0.x), y = SY(D0.z), d = D(D0.z), h = ({ d: 224, d2: 206, d3: 256 })[D0.id] * d; if (D0.warn > 0) { const k = Math.sin(T * 16) * .3 + .6; g.fillStyle = `rgba(90,220,255,${k * .55})`; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + Math.cos(T * 5 + i * 2.1) * 36, y - 60 + Math.sin(T * 5 + i * 2.1) * 26, 13, 0, 7); g.fill(); } tx('!', x, y - 110, 60, '#fff', 'center', undefined, RED); return; }
    g.fillStyle = 'rgba(40,26,12,.3)'; g.beginPath(); g.ellipse(x, y + 2, 52 * d, 12 * d, 0, 0, 7); g.fill(); put(IMG[`anim/${D0.id}${D0.face > 0 ? 'R' : 'L'}_${Math.floor(D0.dist / 260 * 12) % 12}`], x, y + 10 * d - D0.y * .9, h / 368, 1); }
  // 문 옆에서 제 아이들을 응원하는 두 형제
  function dads() { const st = G.phase === 'goal' || G.over, w = G.over ? G.winner : G.gside; for (const s of [0, 1]) { const x = SX(s ? W + 170 : -150), y = SY(70), nol = !s, nm = nol ? 'n' : 'h'; if (x < -160 || x > VW + 160) continue; const good = st && w === s, bad = st && w !== s && w !== -1, near = s ? G.ball.x > W - 520 : G.ball.x < 520, key = good ? nm + '_cheer' : bad ? (nol ? 'n_laugh' : 'h_cry') : near ? (nol ? 'n_laugh' : 'h_cower') : nol ? 'n_laugh' : 'h_cheer', im = IMG[`seq/${key}_${Math.floor(T * (good ? 8 : near || bad ? 6 : 3)) % 6}`]; g.fillStyle = 'rgba(40,26,12,.28)'; g.beginPath(); g.ellipse(x, y, 46, 10, 0, 0, 7); g.fill(); if (im && im.width) put(im, x, y - (good ? Math.abs(Math.sin(T * 7)) * 14 : 0), 206 / (key === 'h_cower' ? 330 : im.height * .97), s ? -1 : 1); } }
  function tag(p, x, y) { const me = p === G.me; if (p.side) return; F(me ? 24 : 21); const w = g.measureText(p.name).width + 22; rr(x - w / 2, y - 15, w, 30, 15, me ? GREEN : 'rgba(42,28,18,.82)', me ? GOLD : null, 2); tx(p.name, x, y + 1, me ? 24 : 21, '#fff'); if (me && !G.over) tx('나', x, y - 50 + Math.sin(T * 6) * 4, 30, GOLD, 'center', undefined, INK); if (me && !G.over) { const h = Math.sin(T * 6) * 4; g.fillStyle = GOLD; g.beginPath(); g.moveTo(x - 11, y - 34 + h); g.lineTo(x + 11, y - 34 + h); g.lineTo(x, y - 20 + h); g.fill(); } }
  function star2(x, y, r, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
  // ---------- 공 · 눈덩이 · 문 ----------
  let SB = null; function strawBall() {            // 짚을 둘둘 감아 엮은 공(아강님 사진)
    if (SB) return SB; const cv = document.createElement('canvas'), n = 128; cv.width = cv.height = n; const q = cv.getContext('2d'); q.translate(64, 64); q.beginPath(); q.arc(0, 0, 56, 0, 7); q.fillStyle = '#8a5f28'; q.fill(); q.save(); q.clip(); q.lineCap = 'round';
    for (let k = 0; k < 9; k++) { q.save(); q.rotate(k * 2.4); for (let i = -3; i <= 3; i++) { const o = i * 6 + (k % 3 - 1) * 9; for (const [w, c] of [[7, '#6b4517'], [5, ['#ffd873', '#f2bd4a', '#ffe79a'][(k + i + 9) % 3]], [1.4, 'rgba(255,240,190,.7)']]) { q.lineWidth = w; q.strokeStyle = c; q.beginPath(); q.ellipse(0, 0, 60, Math.abs(o) + 5, 0, o < 0 ? 3.3 : .15, o < 0 ? 6.1 : 2.95); q.stroke(); } } q.restore(); }
    const gr = q.createRadialGradient(-18, -22, 6, 0, 0, 60); gr.addColorStop(0, 'rgba(255,245,205,.45)'); gr.addColorStop(.55, 'rgba(255,240,200,0)'); gr.addColorStop(1, 'rgba(50,26,6,.6)'); q.fillStyle = gr; q.fillRect(-64, -64, n, n); q.restore(); return (SB = cv); }
  function ball() {
    const b = G.ball; let x = SX(b.x), y0 = SY(b.z), y = y0 - b.y * .9 - 18, d = D(b.z); if (G.phase === 'toss') { const k = cl(G.pt / G.toss.len, 0, 1.24); y = y0 - 70 - Math.max(0, 4 * k * (1 - k)) * 250; if (k > 1) y = y0 - 70 + (k - 1) * 260; }
    const fire = b.fire && !b.own && Math.hypot(b.vx, b.vz) > 420;
    if (!b.own && G.phase === 'play') { trail.push([b.x, b.z, b.y]); if (trail.length > (fire ? 16 : 9)) trail.shift(); } else trail.shift();
    const v = Math.hypot(b.vx, b.vz), r = 25 * d, free = !b.own && G.phase === 'play', rim = b.own ? (b.own.side === 0 ? '#8dff6e' : b.own.side === 1 ? '#ff7a5c' : '#8fe6ff') : '#fffbe8';
    if (v > 240 && !b.own) trail.forEach(([tx0, tz, ty], i) => { const k = (i + 1) / trail.length; g.fillStyle = fire ? `rgba(255,${90 + 130 * k | 0},30,${k * .6})` : `rgba(255,250,225,${k * .62})`; g.beginPath(); g.arc(SX(tx0), SY(tz) - ty * .9 - 18, (fire ? 27 : 21) * k * d, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(30,16,6,.5)'; g.beginPath(); g.ellipse(x, y0 + 3, 25 * d, 8 * d, 0, 0, 7); g.fill();
    if (free) { const k = (T * 1.5) % 1; g.strokeStyle = `rgba(255,251,232,${.95 * (1 - k)})`; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.ellipse(x, y0 + 2, (26 + 34 * k) * d, (9 + 12 * k) * d, 0, 0, 7); g.stroke(); }
    g.save(); g.translate(x, y); g.fillStyle = 'rgba(42,24,10,.9)'; g.beginPath(); g.arc(0, 0, r + 7.5, 0, 7); g.fill(); g.fillStyle = rim; g.beginPath(); g.arc(0, 0, r + 5, 0, 7); g.fill(); g.rotate(b.spin); if (fire) { g.shadowColor = '#ff7a1a'; g.shadowBlur = 24; } g.drawImage(strawBall(), -r * 1.14, -r * 1.14, r * 2.28, r * 2.28); g.shadowBlur = 0; g.restore();
    if (free) { const h = Math.abs(Math.sin(T * 6)) * 9, ay = y - r - 16 - h; g.fillStyle = RED; g.strokeStyle = '#fffbe8'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 17, ay - 22); g.lineTo(x + 17, ay - 22); g.lineTo(x, ay); g.closePath(); g.stroke(); g.fill(); }
    if (G.phase === 'toss' && G.toss.me == null) { const k = Math.abs(1 - G.pt / G.toss.len), hot = k < .13; g.strokeStyle = hot ? '#7ee06a' : '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(SX(W / 2), SY(H / 2) - 81, 24 + k * 120, 0, 7); g.stroke(); }
  }
  function snow(r) { const x = SX(r.x), y = SY(r.z), d = D(r.z), q = 58 * d; if (!r.on) return; g.fillStyle = 'rgba(40,40,70,.3)'; g.beginPath(); g.ellipse(x, y + 4, q, 14, 0, 0, 7); g.fill(); const gr = g.createRadialGradient(x - q * .35, y - q * 1.4, q * .15, x, y - q, q * 1.1); gr.addColorStop(0, '#fff'); gr.addColorStop(.7, '#dbe9f7'); gr.addColorStop(1, '#9db8d4'); g.fillStyle = gr; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283, z = q * (1 + Math.sin(i * 5 + 1) * .035); g.lineTo(x + Math.cos(a) * z, y - q * .92 + Math.sin(a) * z); } g.fill(); g.strokeStyle = '#6f8bab'; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 9; i++) { const a = r.a + i * .7, v = Math.cos(a); if (v < .1) continue; g.fillStyle = i % 3 ? `rgba(120,150,185,${v * .4})` : `rgba(120,84,50,${v * .55})`; g.beginPath(); g.ellipse(x + ((i * 47) % 80 - 40) * d, y - q * .92 + Math.sin(a) * q * .85, 9 + i % 3 * 3, (6 + i % 2 * 3) * v, 0, 0, 7); g.fill(); } if (Math.random() < .6) puff(r.x, r.z, 1, '240,246,255', 60); }
  // 마을 대문(비스듬히 본 솟을대문): 뒤 기둥은 안쪽으로, 앞 기둥은 바깥쪽으로 어긋나게 세워 문 안이 보인다
  const GP = side => { const s = side ? 1 : -1, x = SX(side ? W : 0), z0 = GZ[0] - 10, z1 = GZ[1] + 10, a = { x: x - s * 46, y: SY(z0), h: 236 * D(z0) }, b = { x: x + s * 46, y: SY(z1), h: 236 * D(z1) }; return { s, a, b }; };
  function gate(side, part) {
    const { s, a, b } = GP(side); if (b.x < -260 || b.x > VW + 260) return; const own = side ? 1 : 0;
    const post = p => { rr(p.x - 13, p.y - p.h, 26, p.h + 4, 3, '#8a5530', INK, 3.5); g.fillStyle = 'rgba(255,220,170,.28)'; g.fillRect(p.x - 7, p.y - p.h + 4, 5, p.h - 8); g.fillStyle = 'rgba(60,30,10,.25)'; g.fillRect(p.x + 4, p.y - p.h + 4, 5, p.h - 8); rr(p.x - 20, p.y - 10, 40, 16, 5, '#aaa195', INK, 3); };
    const quad = (pts, fill, ln = INK, lw = 3.5) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = fill; g.fill(); if (ln) { g.strokeStyle = ln; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } };
    if (part === 0) {
      quad([[a.x, a.y], [b.x, b.y], [b.x + s * 80, b.y], [a.x + s * 80, a.y]], 'rgba(30,20,12,.25)', null); quad([[a.x - 6, a.y - 4], [b.x - 6, b.y - 4], [b.x + 6, b.y + 6], [a.x + 6, a.y + 6]], '#6d4527');   // 문지방
      // 활짝 열린 뒤 문짝
      quad([[a.x, a.y - a.h + 34], [a.x + s * 66, a.y - a.h + 22], [a.x + s * 66, a.y - 16], [a.x, a.y - 2]], '#9a6236'); for (const k of [.33, .66]) { g.strokeStyle = 'rgba(50,26,10,.6)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(a.x + s * 66 * k, a.y - a.h + 34 - 12 * k); g.lineTo(a.x + s * 66 * k, a.y - 2 - 14 * k); g.stroke(); } g.strokeStyle = '#33383e'; g.lineWidth = 4; g.beginPath(); g.arc(a.x + s * 48, a.y - a.h * .46, 8, 0, 7); g.stroke();
      post(a); return; }
    post(b); const A = [a.x, a.y - a.h], B = [b.x, b.y - b.h];
    quad([[A[0], A[1] + 8], [B[0], B[1] + 8], [B[0], B[1] + 38], [A[0], A[1] + 34]], '#8a5530');   // 문머리
    for (let i = 0; i < G.score[own]; i++) { if (fx.some(e => e.k === 'paper' && e.side === own && e.i === i)) continue; const [px, py] = slot(own, i); charm(px, py, Math.sin(T * 3 + i) * .06); }
    // 기와지붕: 용마루에서 양쪽으로 흘러내리고 처마 끝이 살짝 들린다
    const n = -s, e0 = 40, e1 = 48, up = 50, rA = [A[0] + s * 8, A[1] - up], rB = [B[0] + s * 8, B[1] - up - 6], near = [[rA[0] - 6, rA[1]], [rB[0], rB[1]], [B[0] + n * e1 - s * 4, B[1] + 16], [A[0] + n * e0 - s * 14, A[1] + 6]], far = [[rA[0] - 6, rA[1]], [rB[0], rB[1]], [B[0] - n * (e1 + 20), B[1] + 10], [A[0] - n * (e0 + 6), A[1] + 2]];
    const slope = (q, c0, c1) => { quad(q, c0); for (let i = 1; i < 6; i++) { const k = i / 6, x0 = lerp(q[0][0], q[1][0], k), y0 = lerp(q[0][1], q[1][1], k), x1 = lerp(q[3][0], q[2][0], k), y1 = lerp(q[3][1], q[2][1], k); g.strokeStyle = c1; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y0 + 3); g.lineTo(x1, y1 - 3); g.stroke(); } for (let i = 0; i <= 6; i++) { const k = i / 6, x1 = lerp(q[3][0], q[2][0], k), y1 = lerp(q[3][1], q[2][1], k); g.fillStyle = '#7d8995'; g.beginPath(); g.arc(x1, y1, 7, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke(); } };
    slope(far, '#3d4650', 'rgba(15,20,28,.5)'); slope(near, '#56616d', 'rgba(20,26,34,.5)'); g.strokeStyle = INK; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(rA[0] - 6, rA[1]); g.lineTo(rB[0], rB[1]); g.stroke(); g.strokeStyle = '#6b7783'; g.lineWidth = 10; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; g.beginPath(); g.moveTo(rA[0] - 2, rA[1] - 5); g.lineTo(lerp(rA[0], rB[0], .6), lerp(rA[1], rB[1], .6) - 5); g.stroke();
    const fx0 = rB[0], fy = rB[1] - 6; F(22); const t = side ? '흥부네 문' : '놀부네 문', w = g.measureText(t).width + 26; rr(fx0 - w / 2, fy - 44, w, 32, 9, side ? RED : GREEN, INK, 2.5); tx(t, fx0, fy - 27, 22, '#fff');
  }
  const slot = (side, i) => { const { a, b } = GP(side), k = .12 + i * .19; return [lerp(a.x, b.x, k), lerp(a.y - a.h + 34, b.y - b.h + 38, k) - 6]; };
  function charm(x, y, rot, s = 1) { const im = IMG.i_paper, w = 25 * s, h = 64 * s; g.save(); g.translate(x, y); g.rotate(rot); if (im && im.width) g.drawImage(im, -w / 2, 0, w, h); else { g.fillStyle = PAPER; g.fillRect(-w / 2, 0, w, h); } g.restore(); }

  // 구경꾼(2026-12-30 아강님: 움직이지 않는 그림을 쓰지 않는다): 관절로 구운 마을 사람 모음 crowd.js. 담 앞 땅에 한 줄로만 세운다(뒷줄을 담 높이에 세우면 떠 보인다). 한 사람도 되풀이하지 않는다
  const GY = 499, TROUPE = [590, 1000];          // 구경꾼과 풍물패가 딛는 땅 · 풍물패 자리(구경꾼은 비켜 선다)
  const FANS = (() => { const M = []; for (let i = 0; i < 9; i++) for (const q of [YANG, FOLK, KIDS]) if (q[i]) M.push(q[i]); const X = []; for (let x = -300, i = 0; x < W + 320; x += 98 + (i * 37 % 30), i++) if (x < TROUPE[0] || x > TROUPE[1]) X.push(x); return X.slice(0, M.length).map((x, i) => ({ id: M[i], x, y: GY - 3 + (i * 5 % 9) })); })();
  // 풍물패: 농기를 든 사람 · 징 · 북 · 꽹과리가 한 무리로 서서 배경음악(bgm_event)의 박에 맞춰 친다. BT = 그 곡의 박 자리(초, 148박 = 네 박 37마디, 재서 적음). 곡을 바꾸면 다시 잰다
  const BT = [0.27,0.82,1.35,1.88,2.41,2.94,3.49,4.02,4.55,5.09,5.63,6.16,6.68,7.21,7.74,8.28,8.81,9.36,9.9,10.42,10.94,11.47,12.01,12.54,13.06,13.61,14.15,14.68,15.21,15.73,16.27,16.8,17.34,17.86,18.4,18.93,19.46,19.98,20.52,21.05,21.58,22.11,22.64,23.18,23.71,24.23,24.76,25.29,25.82,26.36,26.91,27.44,27.96,28.49,29.01,29.54,30.09,30.63,31.16,31.69,32.23,32.76,33.29,33.82,34.36,34.89,35.42,35.96,36.49,37.03,37.55,38.08,38.62,39.15,39.68,40.22,40.75,41.28,41.8,42.34,42.88,43.42,43.96,44.48,45.01,45.54,46.07,46.6,47.14,47.67,48.21,48.74,49.27,49.81,50.34,50.86,51.43,51.96,52.5,53.04,53.57,54.1,54.64,55.16,55.68,56.18,56.64,57.17,57.71,58.24,58.77,59.3,59.95,60.49,61.02,61.56,62.09,62.62,63.16,63.69,64.22,64.75,65.28,65.82,66.35,66.88,67.41,67.95,68.47,69.0,69.53,70.07,70.6,71.15,71.68,72.21,72.74,73.27,73.81,74.35,74.88,75.42,75.96,76.49,77.04,77.58,78.14,78.69], BLEN = 78.97;
  let bi = 0; function beat() { const Q = AU(), B = Q && Q.bgm, on = B && B.t0 != null && Q.ctx && Q.bgmName === 'bgm_event', t = (on ? (Q.ctx.currentTime - B.t0) : T) % BLEN; while (bi > 0 && BT[bi] > t) bi--; if (BT[BT.length - 1] <= t) bi = BT.length - 1; else while (bi < BT.length - 2 && BT[bi + 1] <= t) bi++; const a = BT[bi], b = bi < BT.length - 1 ? BT[bi + 1] : BLEN + BT[0]; return t < BT[0] ? [BT.length - 1, .5 + t / BT[0] * .5] : [bi, Math.min(.999, (t - a) / (b - a))]; }
  const HITF = [2, 3, 4, 5, 0, 1];               // 박이 떨어지는 순간이 채가 닿는 컷(2번)
  function flagman(x, n, p) {                    // 농기(農旗) 「農者天下之大本」: 대나무 깃대, 꼭대기에 장끼 꼬리털. 그림 tools/rig/flag/flag.py
    const im = IMG[crowdName(26)], fl = IMG['ipchun/jc_flag'], k = crowdTall(26) * 84 / 234, lean = Math.sin((n % 4 + p) / 4 * 6.283) * .018, px = x - 74 * k, hy = GY - 185 * k; g.fillStyle = 'rgba(40,26,12,.25)'; g.beginPath(); g.ellipse(x, GY, 36, 8, 0, 0, 7); g.fill();
    if (im && im.width) { const dip = Math.abs(Math.sin(p * Math.PI)) * 2.5; g.drawImage(im, 256, 0, 256, 296, x - 128 * k, GY + 6 * k - 296 * k + dip, 256 * k, 296 * k - dip); }
    g.save(); g.translate(px, GY + 2); g.rotate(lean); const H1 = 306, bw = 86, bh = 172, top = -H1 + 24; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -H1); g.stroke(); g.strokeStyle = '#c3a352'; g.lineWidth = 5; g.stroke(); g.strokeStyle = 'rgba(80,58,20,.8)'; g.lineWidth = 2; for (let y = -34; y > -H1; y -= 42) { g.beginPath(); g.moveTo(-3, y); g.lineTo(3, y); g.stroke(); }
    for (let i = -3; i <= 3; i++) { g.strokeStyle = i % 2 ? '#7a4a22' : '#3d2a18'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -H1); g.quadraticCurveTo(i * 5, -H1 - 22, i * 9 + Math.sin(T * 3 + i) * 3, -H1 - 40 + Math.abs(i) * 4); g.stroke(); }
    if (fl && fl.width) { const N = 23, sw = fl.width / N, k2 = bw / 312; for (let i = 0; i < N; i++) { const u = 1 - i / N, w = Math.sin(T * 3.1 - u * 5) * 6 * u; g.drawImage(fl, i * sw, 0, sw + 1, fl.height, i * sw * k2 - bw, top + w, sw * k2 + .8, bh * 720 / 676); } g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(3, top + 1); g.lineTo(-bw, top + 1 + Math.sin(T * 3.1 - 5) * 5); g.stroke(); }
    g.restore(); for (let i = 0; i < 3; i++) rr(px - 7, hy - 7 + i * 5, 13, 5, 2.5, '#e3a274', 'rgba(70,36,16,.85)', 1.2);   // 깃대를 쥔 손가락
  }
  function troupe() {
    const [n, p] = beat(), x0 = SX(TROUPE[0]), wide = TROUPE[1] - TROUPE[0]; if (x0 > VW + 60 || x0 + wide < -160) return; flagman(x0 + 130, n, p);
    for (const [k, dx, h] of [['j', 220, 156], ['b', 302, 144], ['k', 378, 140]]) { const im = IMG[`ipchun/jc_${k}p`]; if (!im || !im.width) continue; const q = n % 4 + p, f = k === 'b' ? HITF[p * 6 | 0] : k === 'k' ? HITF[(p * 2 % 1) * 6 | 0] : q < .18 ? 2 : q < .6 ? 3 : q < 1.2 ? 4 : q > 3.6 ? 1 : q > 3 ? 0 : 5, fw = im.width / 6, H1 = h * im.height / { b: 300, k: 300, j: 330 }[k], w = fw * H1 / im.height, x = x0 + dx, hop = k === 'j' ? 0 : Math.abs(Math.sin(p * Math.PI)) * 3; g.fillStyle = 'rgba(40,26,12,.25)'; g.beginPath(); g.ellipse(x, GY, 38, 8, 0, 0, 7); g.fill(); g.drawImage(im, f * fw, 0, fw, im.height, x - w / 2, GY + 3 - H1 + hop, w, H1 - hop); }
  }
  function back() {
    const S = c.segs ? c.segs() : []; const ox = -(cam + BX); g.fillStyle = '#cfe0ea'; g.fillRect(-60, -60, VW + 120, VH + 120);
    for (const s of S) { const x = s.x + ox; if (x + s.w < -60 || x > VW + 60) continue; g.drawImage(s.c, x, 0, s.w, VH); if (c.BGX) c.BGX.draw(s.n, s.c, x, 0, s.w / s.c.width); }
    // 구경꾼: 신나면 폴짝폴짝
    const hot = G.phase === 'goal' || (G.phase === 'play' && Math.abs(G.ball.x - W / 2) > 620); for (let i = 0; i < FANS.length; i++) { const f = FANS[i], x = SX(f.x); if (x < -90 || x > VW + 90) continue; const im = IMG[crowdName(f.id)]; if (!im || !im.width) continue; const k = crowdTall(f.id) * 84 / 234, fw = im.width / 6, fr = Math.floor(T * (hot ? 10 : 5 + i % 3) + i * 1.9) % 6; g.fillStyle = 'rgba(40,26,12,.3)'; g.beginPath(); g.ellipse(x, f.y, 88 * k, 15 * k, 0, 0, 7); g.fill(); g.save(); g.translate(x, f.y + 7 * k); g.scale(G.ball.x > f.x ? -1 : 1, 1); g.drawImage(im, fr * fw, 0, fw, im.height, -128 * k, -296 * k, 256 * k, 296 * k); g.restore(); }
    troupe();
    // 운동장 금
    g.strokeStyle = 'rgba(255,255,255,.72)'; g.lineWidth = 5; g.lineCap = 'round'; g.setLineDash([26, 12]); g.beginPath(); g.moveTo(SX(0), SY(-2)); g.lineTo(SX(W), SY(-2)); g.moveTo(SX(0), SY(H + 6)); g.lineTo(SX(W), SY(H + 6)); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(SX(W / 2), SY(0)); g.lineTo(SX(W / 2), SY(H)); g.stroke(); g.beginPath(); g.ellipse(SX(W / 2), SY(H / 2), 120, 46, 0, 0, 7); g.stroke(); for (const s of [0, 1]) { g.beginPath(); g.ellipse(SX(s * W), SY(H / 2), 230, 76, 0, s ? 1.57 : -1.57, s ? 4.71 : 1.57); g.stroke(); }
    g.fillStyle = '#4a321c'; g.beginPath(); g.ellipse(SX(W / 2), SY(H / 2) + 2, 22, 8, 0, 0, 7); g.fill();
    if (G.roll && G.roll.warn > 0) { const r = G.roll, x = SX(r.x), k = Math.sin(T * 16) * .25 + .55; g.fillStyle = `rgba(120,180,255,${k * .5})`; g.beginPath(); g.moveTo(x - 60, SY(0)); g.lineTo(x + 60, SY(0)); g.lineTo(x + 76, SY(H)); g.lineTo(x - 76, SY(H)); g.fill(); tx('!', x, SY(r.vz > 0 ? 20 : H - 20), 70, '#fff', 'center', undefined, RED); }
  }
  function effects() {
    for (const e of fx) { const k = e.t / e.life, x = SX(e.x), y = SY(e.z) - e.y;
      if (e.k === 'puff') { g.fillStyle = `rgba(${e.col},${(1 - k) * .75})`; g.beginPath(); g.arc(x, y - 4, e.r * (1 + k * 1.3), 0, 7); g.fill(); }
      else if (e.k === 'star') { const r = 46 * e.s * (.45 + k * .8); g.globalAlpha = 1 - k * k; g.fillStyle = e.col; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9 + e.rot, q = i % 2 ? r * .5 : r * (1 + (i % 4 ? .12 : -.1)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .32, 0, 7); g.fill(); g.globalAlpha = 1; }
      else if (e.k === 'hit') { const im = IMG.fx_hit; if (!im || !im.width) continue; const f = k < .1 ? 0 : k < .28 ? 1 : k < .54 ? 2 : k < .77 ? 3 : k < .9 ? 4 : 5, w = 178 * e.s, fw = im.width / 6; g.save(); g.translate(x, y); g.rotate(e.rot); g.drawImage(im, f * fw, 0, fw, im.height, -w / 2, -w / 2, w, w); g.restore(); }
      else if (e.k === 'ring') { const r = 118 * e.s * (.25 + .75 * (1 - (1 - k) ** 2)); g.globalAlpha = (1 - k) * .85; g.strokeStyle = e.col; g.lineWidth = Math.max(1, 11 * e.s * (1 - k)); g.beginPath(); g.ellipse(x, y, r, r * .34, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
      else if (e.k === 'dash') { const u = 1 - (1 - k) ** 2, a = e.r0 + e.len * u * .8, b1 = e.r0 + e.len * Math.min(1, u * 1.6), c0 = Math.cos(e.a), s0 = Math.sin(e.a); g.globalAlpha = 1 - k * k; g.fillStyle = e.col; g.beginPath(); g.moveTo(x + c0 * a, y + s0 * a); g.lineTo(x + c0 * (a + b1) / 2 - s0 * e.w / 2, y + s0 * (a + b1) / 2 + c0 * e.w / 2); g.lineTo(x + c0 * b1 * 1.15, y + s0 * b1 * 1.15); g.lineTo(x + c0 * (a + b1) / 2 + s0 * e.w / 2, y + s0 * (a + b1) / 2 - c0 * e.w / 2); g.fill(); g.globalAlpha = 1; }
      else if (e.k === 'dust') { const im = IMG.fx_dust; if (!im || !im.width) continue; const fw = im.width / 6, w = 150 * e.s, h = w * im.height / fw; g.save(); g.globalAlpha = k > .75 ? (1 - k) * 4 : .95; g.translate(x, y + 5); g.scale(e.flip, 1); g.drawImage(im, Math.min(5, k * 6 | 0) * fw, 0, fw, im.height, -w / 2, -h * .96, w, h); g.restore(); g.globalAlpha = 1; }
      else if (e.k === 'bit') { const im = IMG.fx_debris; if (!im || !im.width) continue; const fw = im.width / 6; g.save(); g.globalAlpha = Math.min(1, (1 - k) * 3); g.translate(x, y); g.rotate(e.rot + e.vr * e.t); g.drawImage(im, e.f * fw, 0, fw, im.height, -e.s / 2, -e.s / 2, e.s, e.s); g.restore(); g.globalAlpha = 1; }
      else if (e.k === 'slip') { g.globalAlpha = 1 - k; tx('미끄덩!', x, y, 26, '#fff', 'center', undefined, INK); g.globalAlpha = 1; }
      else if (e.k === 'broom') { const im = IMG.d_broom3 || IMG.d_broom1; g.globalAlpha = Math.min(1, (1 - k) * 3); if (im) put(im, x, y, 96 / im.height, 1, e.t * 9, 40); g.globalAlpha = 1; }
      else if (e.k === 'conf') { g.globalAlpha = Math.min(1, (1 - k) * 3); g.fillStyle = e.col; g.save(); g.translate(x, y); g.rotate(e.rot + e.t * 5); g.fillRect(-7, -4, 14, 8); g.restore(); g.globalAlpha = 1; }
      else if (e.k === 'paper') { const u = 1 - (1 - k) ** 3, [px, py] = slot(e.side, e.i), sx = SX(e.x0), sy = SY(e.z0) - 40; charm(lerp(cl(sx, 60, VW - 60), cl(px, 40, VW - 40), u), lerp(sy, py, u) - Math.sin(u * 3.14) * 150, (1 - u) * 9, 1 + Math.sin(u * 3.14) * 1.5); } }
  }
  function hud() {
    const cx = VW / 2, y = 128; rr(cx - 330, y - 31, 660, 62, 31, 'rgba(42,28,18,.88)', GOLD, 3); tx('나 · 놀부네', cx - 262, y + 1, 25, '#bff0d8'); tx('흥부네', cx + 262, y + 1, 25, '#ffd2c4');
    for (let i = 0; i < GOAL; i++) for (const s of [0, 1]) { const px = cx + (s ? 1 : -1) * (74 + i * 27), on = i < G.score[s]; g.globalAlpha = on ? 1 : .28; const im = IMG.i_paper; if (im && im.width) g.drawImage(im, px - 10, y - 25, 20, 50); g.globalAlpha = 1; }
    const t = Math.max(0, Math.ceil(G.clock)); tx(G.extra ? '한 골!' : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, cx, y + 1, G.extra ? 26 : 32, t <= 10 ? '#ff9b7a' : '#fff');
    const b = G.ball, bx = SX(b.x); if (G.phase === 'play' && (bx < 10 || bx > VW - 10)) { const l = bx < 10, px = l ? 40 : VW - 40, py = l === lefty() ? Math.min(SY(b.z) - 20, 450) : SY(b.z) - 20, qx = px + (l ? 48 : -48); g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(qx, py, 29, 0, 7); g.fill(); g.drawImage(strawBall(), qx - 28, py - 28, 56, 56); g.fillStyle = GOLD; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(px + (l ? -24 : 24), py); g.lineTo(px + (l ? 12 : -12), py - 22); g.lineTo(px + (l ? 12 : -12), py + 22); g.closePath(); g.fill(); g.stroke(); }
    if (T - intro < 7 && G.phase === 'play' && !quiet) { const s = `공 가까이에서 [잡기]를 톡톡! 흥부네 문 가까이 몰고 가서 [치기]!`; F(24); const w = g.measureText(s).width + 44; rr(cx - w / 2, 170, w, 42, 21, 'rgba(42,28,18,.86)'); tx(s, cx, 192, 24, '#fff'); }
    if (G.phase === 'toss' && !quiet) { rr(cx - 330, 170, 660, 46, 23, RED); tx('땅공! 공이 떨어져 동그라미에 닿을 때 [치기]', cx, 194, 26, '#fff'); }
    if (c.watch) c.watch('장치기 점수', y - 31, 62);
  }
  function icon(kind, r) { g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); if (kind === 'dash') { for (const k of [-1, 0]) { g.moveTo(k * r + r * .1, -r * .7); g.lineTo(k * r + r * .8, 0); g.lineTo(k * r + r * .1, r * .7); } } else if (kind === 'grab') { g.moveTo(-r, -r * .9); g.lineTo(r * .1, r * .55); g.quadraticCurveTo(r * .4, r * .95, r * .9, r * .6); g.moveTo(r * .95, -r * .1); g.arc(r * .62, -r * .1, r * .33, 0, 7); } else { g.moveTo(-r, r * .3); g.lineTo(r * .8, r * .3); g.moveTo(r * .3, -r * .2); g.lineTo(r * .85, r * .3); g.lineTo(r * .3, r * .8); g.moveTo(-r * .3, -r * .55); g.arc(-r * .55, -r * .55, r * .25, 0, 7); } g.stroke(); }
  function controls() {
    const B = btns(), me = G.me, own = G.ball.own === me, mate = G.ball.own && !G.ball.own.side && !own, L = lefty(), bx = pad.joy != null ? pad.ox : L ? VW - 160 : 160, by = pad.joy != null ? pad.oy : VH - 150;
    g.save(); g.globalAlpha = pad.joy != null ? .85 : .5; g.setLineDash([8, 6]); rr(bx - 75, by - 75, 150, 150, 75, 'rgba(244,234,213,.18)', 'rgba(244,234,213,.9)', 3); g.setLineDash([]); const kx = pad.joy != null ? pad.x : bx, ky = pad.joy != null ? pad.y : by; rr(kx - 32, ky - 32, 64, 64, 32, 'rgba(244,234,213,.85)', INK, 2); g.restore();
    const o = G.ball.own, asked = own && G.ps.some(p => p.ask > 0), foe = o && o.side === 1, near = foe && Math.hypot(G.ball.x - me.x, G.ball.z - me.z) < 130, reach = !o && G.phase === 'play' && Math.hypot(G.ball.x - me.x, G.ball.z - me.z) < GRAB;
    { const b = B.hit, kick = own && me.turn <= 0, ch = goalChance(Math.abs(W - me.x) / W), k = (T - (pad.press.hit || -9) < .1 ? .9 : 1) * (G.phase === 'toss' || reach || near ? 1 + Math.sin(T * 14) * .06 : 1), col = own ? me.turn > 0 ? '#8a7a66' : RED : reach || near ? '#2f7a4c' : '#5d6b52', lab = G.phase === 'toss' ? '치기' : own ? '치기' : '잡기'; g.save(); g.translate(b.x, b.y); g.scale(k, k); rr(-b.r, -b.r + 6, b.r * 2, b.r * 2, b.r, INK); rr(-b.r, -b.r, b.r * 2, b.r * 2, b.r, G.phase === 'toss' ? RED : col, INK, 4); tx(lab, 0, G.phase === 'play' ? -10 : 0, 62, '#fff', 'center', 'NB'); if (G.phase === 'play') tx(own ? kick ? `들어갈 확률 ${Math.round(ch * 100)}` : '잡았다!' : '연달아 톡톡', 0, 36, 19, '#FFE9D6'); if (own && me.turn > 0) { g.strokeStyle = '#a6ff8f'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, b.r + 10, -1.57, -1.57 + 6.283 * (1 - me.turn / .75)); g.stroke(); } g.restore(); }
    for (const [n, l, ic, off, hot] of [...(G.n > 1 ? [['pass', mate ? '여기요' : '주기', 'pass', !own && !mate, asked || mate && me.call <= 0]] : []), ['dash', '질주', 'dash', me.dashCd > 0, false]]) { const b = B[n], k = (T - (pad.press[n] || -9) < .15 ? .88 : 1) * (hot ? 1 + Math.sin(T * 14) * .06 : 1); g.save(); g.translate(b.x, b.y); g.scale(k, k); rr(-b.r, -b.r + 5, b.r * 2, b.r * 2, b.r, 'rgba(0,0,0,.35)'); rr(-b.r, -b.r, b.r * 2, b.r * 2, b.r, hot ? '#a6e88f' : off ? '#c9bfa9' : PAPER, INK, 4); g.translate(0, -12); icon(ic, b.r * .32); g.translate(0, 12); tx(l, 0, b.r * .5, 26, INK); g.restore(); }
  }
  // ---------- 몇 대 몇 고르기 ----------
  const cards = () => { const w = Math.min(300, (VW - 160) / 3), gap = 26, x0 = VW / 2 - (w * 3 + gap * 2) / 2; return [1, 2, 3].map((n, i) => ({ n, x: x0 + i * (w + gap), y: 262, w, h: 300 })); };
  function pick() {
    g.fillStyle = 'rgba(25,14,6,.5)'; g.fillRect(0, 0, VW, VH); tx('입춘 장치기', VW / 2, 142, 84, GOLD, 'center', 'NB', INK); tx('나는 놀부네! 몇 사람씩 편을 먹고 놀까?', VW / 2, 212, 30, '#fff', 'center', undefined, INK);
    for (const b of cards()) { const s = b.n === lastN; rr(b.x, b.y + 7, b.w, b.h, 22, INK); rr(b.x, b.y, b.w, b.h, 22, PAPER, s ? RED : INK, s ? 6 : 3); tx(`${b.n} 대 ${b.n}`, b.x + b.w / 2, b.y + 44, 44, INK);
      g.save(); g.beginPath(); g.roundRect(b.x + 8, b.y + 74, b.w - 16, 158, 12); g.clip(); g.fillStyle = '#e2d3b2'; g.fillRect(b.x, b.y + 74, b.w, 160); for (let i = b.n - 1; i >= 0; i--) for (const sd of [0, 1]) { const id = KID[sd * 3 + i]; kput(id, 'run', Math.floor(T * 9 + i * 1.7) % 6, b.x + b.w / 2 + (sd ? 1 : -1) * (b.w * .15 + (i % 2) * b.w * .17 + (i > 1 ? b.w * .06 : 0)), b.y + 226 - (i > 1 ? 34 : i * 5), .3 * SIZE[id], sd ? -1 : 1); } g.restore(); tx(['둘이서 한판', '짝꿍과 함께', '문지기까지'][b.n - 1], b.x + b.w / 2, b.y + 266, 24, '#6b4a2a'); c.tap({ x: b.x, y: b.y, w: b.w, h: b.h, onTap: () => begin(b.n) }); }
    tx('빈자리는 컴퓨터가 맡아 놀아 줘요', VW / 2, 606, 26, '#fff', 'center', undefined, INK);
  }
  function begin(n) { lastN = n; G = newGame(n, level); mode = 'play'; T = 0; intro = 0; overT = 0; pop = []; fx = []; bub = []; trail = []; A = new Map(); cam = W / 2 - VW / 2; pad.joy = pad.hit = null; acc = slow = stop = shake = 0; sfx('jing', .7); say('땅공이오!', { s: 84, f: 'NB', c: GOLD, life: 1 }); }

  function draw() {
    g.save(); g.imageSmoothingQuality = 'high'; const q = c.calm && c.calm() ? 0 : shake; if (q > 0) g.translate(Math.sin(T * 71) * q * 15, Math.cos(T * 57) * q * 9); if (zoom > 1.001) { const zx = cl(SX(G.ball.x), 200, VW - 200), zy = 520; g.translate(zx, zy); g.scale(zoom, zoom); g.translate(-zx, -zy); }
    back(); if (mode !== 'pick') {
      const L = [[GZ[0] - 9, () => { gate(0, 0); gate(1, 0); }], [GZ[1] + 9, () => { gate(0, 1); gate(1, 1); }], ...G.ps.map(p => [p.z, () => person(p)]), ...(G.phase === 'play' ? [] : [[G.ball.z, ball]])]; L.push([70, dads]); if (G.roll) L.push([G.roll.z, () => snow(G.roll)]); if (G.dok) { const q = G.dok; L.push([q.z, () => goblin(q)]); } L.sort((a, b) => a[0] - b[0]); for (const e of L) e[1](); effects(); if (G.phase === 'play') ball();
      for (const b of bub) { const x = SX(b.p.x), y = SY(b.p.z) - 226 * D(b.p.z), k = Math.min(1, b.a * 9); if (x < 0 || x > VW) continue; F(24); const w = (g.measureText(b.t).width + 30); g.save(); g.translate(x, y); g.scale(k, k); rr(-w / 2, -22, w, 44, 16, '#fff', INK, 3); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-8, 19); g.lineTo(8, 19); g.lineTo(0, 32); g.fill(); tx(b.t, 0, 1, 24); g.restore(); } }
    g.restore(); if (flash > 0) { g.fillStyle = `rgba(255,248,220,${flash})`; g.fillRect(0, 0, VW, VH); }
    if (mode === 'pick') { pick(); return; } if (quiet) return;
    if (G.ball.fire && !G.ball.own && Math.hypot(G.ball.vx, G.ball.vz) > 600) { const cx = SX(G.ball.x), cy = SY(G.ball.z); g.strokeStyle = 'rgba(255,240,210,.5)'; for (let i = 0; i < 26; i++) { const a = i * .2417 + (T * 20 | 0) * .7, r0 = 330 + (i * 71 % 130); g.lineWidth = 2 + i % 4 * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * .7); g.lineTo(cx + Math.cos(a) * 1300, cy + Math.sin(a) * 900); g.stroke(); } }
    hud(); if (!G.over) controls();
    for (const p of pop.slice(-3)) { const k = p.a / p.life, z = p.s * (k < .12 ? 1.5 - k * 4 : 1); g.globalAlpha = cl((1 - k) * 4, 0, 1); tx(p.t, p.x, p.y - k * 14, z, p.c, 'center', p.f, INK); g.globalAlpha = 1; }
    if (G.over) tx(G.winner === 0 ? '놀부네 아이들이 이겼다!' : G.winner === 1 ? '흥부네 아이들이 이겼다…' : '비겼다! 사이좋게 한판', VW / 2, 246, 92, GOLD, 'center', 'NB', INK);
  }
  function input() {
    const I = G.me.in, k = c.keys || {}; let mx = 0, mz = 0; if (k.ArrowLeft || k.KeyA) mx--; if (k.ArrowRight || k.KeyD) mx++; if (k.ArrowUp || k.KeyW) mz--; if (k.ArrowDown || k.KeyS) mz++;
    if (pad.joy != null) { const dx = pad.x - pad.ox, dy = pad.y - pad.oy, d = Math.hypot(dx, dy); if (d > 80) { pad.ox = pad.x - dx / d * 80; pad.oy = pad.y - dy / d * 80; } if (d > 8) { mx = dx / Math.max(80, d); mz = dy / Math.max(80, d); const m = Math.min(1, d / 50) / (Math.hypot(mx, mz) || 1); mx *= m; mz *= m; } } else { const m = Math.hypot(mx, mz); if (m > 1) { mx /= m; mz /= m; } }
    I.mx = mx; I.mz = mz; const kh = !!k.KeyJ || !!k.Space, kd = !!k.KeyL, kp = !!k.KeyK; if (kh && !prev.h && G.phase === 'toss') tapToss(G); if (kd && !prev.d) q1.dash = true; if (kp && !prev.p) q1.pass = true; if (pad.tapT > 0) G.me.was = false; I.hit = kh || pad.hit != null || pad.tapT > 0; pad.tapT = 0; if (q1.dash) I.dash = true; if (q1.pass && G.n > 1) I.pass = true; q1.dash = q1.pass = false; prev = { h: kh, d: kd, p: kp };
  }
  function frame(dt) {
    T += dt; for (const p of pop) p.a += dt; pop = pop.filter(p => p.a < p.life); for (const b of bub) b.a += dt; bub = bub.filter(b => b.a < b.life); shake = Math.max(0, shake - dt * 1.3); flash = Math.max(0, flash - dt * 1.4);
    if (mode === 'pick') { cam = 260 + Math.sin(T * .25) * 220; return; }
    let d = dt; if (stop > 0) { stop -= dt; d = 0; } else if (slow > 0) { slow -= dt; d = dt * .35; }
    for (const e of fx) { e.t += d || dt * .3; e.x += e.vx * d; e.y = Math.max(0, e.y + e.vy * d); if (e.k === 'broom') e.vy -= 520 * d; if (e.k === 'bit') e.vy -= 760 * d; if (e.k === 'conf') { e.vy -= 260 * d; e.vx *= .985; } else if (e.k === 'puff') e.vx *= .95; } fx = fx.filter(e => e.t < e.life);
    acc += d; while (acc >= STEP) { acc -= STEP; input(); step(G, STEP); events(); }
    for (const p of G.ps) if (G.phase === 'play' && Math.hypot(p.vx, p.vz) > 230 && Math.random() < dt * 7) puff(p.x - p.face * 16, p.z, 1);
    const b = G.ball, me = G.me, far = G.phase === 'goal' || G.phase === 'toss' || G.phase === 'hole' ? b.x : lerp(me.x, b.x, !b.own && Math.hypot(b.vx, b.vz) > 420 ? .85 : .6), want = cl(cl(far + b.vx * .12, me.x - VW * .4, me.x + VW * .4) - VW / 2, lefty() ? -430 : -260, W + (lefty() ? 260 : 430) - VW); cam += (want - cam) * Math.min(1, dt * (G.phase === 'goal' ? 7 : 4.5));
    zoom += ((G.phase === 'goal' && G.pt < 1.1 ? 1.16 : G.phase === 'toss' ? 1.06 : 1) - zoom) * Math.min(1, dt * 6);
    crowdStep(dt); if (G.over) overT += dt;
  }
  const inC = (p, b, k = 1.2) => Math.hypot(p.x - b.x, p.y - b.y) < b.r * k;
  return {
    reset(lv = 'normal') { level = lv; crowdOff(); for (const n of ['fx_hit', 'fx_dust', 'fx_debris']) if (!IMG[n]) c.load(n); for (const n of ART) if (!IMG['ipchun/' + n]) c.load('ipchun/' + n); for (const f of FANS) if (!IMG[crowdName(f.id)]) c.load(crowdName(f.id)); if (!IMG[crowdName(26)]) c.load(crowdName(26)); mode = 'pick'; T = 0; G = newGame(1); overT = 0; pop = []; fx = []; bub = []; zoom = 1; pad.joy = pad.hit = null; prev = {}; },
    tick(dt, w) { VW = w; let d = Math.min(.1, dt); while (d > 1e-4) { frame(Math.min(d, 1 / 50)); d -= 1 / 50; } },
    draw(w, q) { VW = w; quiet = !!q; draw(); },
    down(p, id) {                                  // 여러 손가락. 여기서 받았으면 true
      if (mode !== 'play' || G.over || p.y < 100) return false; const B = btns();
      if (inC(p, B.hit, 1.25)) { pad.hit = id; pad.tapT = 1; pad.press.hit = T; if (G.phase === 'toss') tapToss(G); return true; } for (const n of ['dash', 'pass']) if (B[n] && inC(p, B[n])) { q1[n] = true; pad.press[n] = T; return true; }
      if (pad.joy == null && (lefty() ? p.x > VW * .45 : p.x < VW * .55)) { pad.joy = id; pad.ox = pad.x = p.x; pad.oy = pad.y = p.y; } return true;
    },
    move(p, id) { if (id === pad.joy) { pad.x = p.x; pad.y = p.y; } },
    up(id) { if (id === pad.joy) pad.joy = null; if (id === pad.hit) pad.hit = null; },
    stop() { pad.joy = pad.hit = null; crowdOff(); },
    get scene() { return mode === 'pick' ? 'pick' : G.over ? 'end' : 'play'; }, get overT() { return overT; }, get G() { return G; }, begin,
  };
}
