// 우수 이벤트 「이웃 논둑 품앗이」 (2027-01-01 아강님: 삼태기가 손에서 손으로 가게 다시 만듦)
// 머슴이 흙더미에서 들어 올린 삼태기를 흥부 → 놀부(나) → 덜렁이 농부 → 장정이 넘겨 배경의 터진 둑에 붓는다.
// 삼태기는 따로 그리지 않는다. 언제나 누군가의 손에 든 그림 안에만 있고, 건네는 순간 두 사람의 삼태기 자리가 꼭 겹친다.
// 놀부: 흥부가 내밀면 톡 눌러 받고, 옆으로 밀거나 한 번 더 톡 눌러 넘긴다. 농부가 한눈팔 때 넘기면 쏟는다. 늦으면 물이 차오른다.
// 지루하지 않게(2027-01-01 아강님): 흥부가 내밀다 쏙 빼기(feint) · 꿈틀대는 삼태기(frog · mole: 받으면 놀부가 자빠지고, 참으면 흥부가 당함) ·
//   받고 나서 튀어나오는 씨암탉(hen: 얼른 넘겨야 함) · 엽전(coin: 금세 지나감, 놀부 주머니로 쏙 들어가고 실수 하나를 지워 준다) · 마지막 한 짐은 큰 삼태기(big: 빠르게 눌러 버팀)
// 그림: assets/img/usu/pum_*.webp (6칸 520×460, n4만 칸 폭 700. 두 발 가운데가 칸 가운데 · 발바닥 y 452). 자르는 도구 tools/pum/cut.py
const CH = 460, FY = 452;
const TAKE = { h: -121.8, n: -126.1, c: -125.6, t: -124.8 }, GIVE = { m: 161, h: 122.8, n: 146, c: 127.2 };   // 발에서 삼태기 가운데까지(칸 px)
const ORDER = ['m', 'h', 'n', 'c', 't'], NEXT = { m: 'h', h: 'n', n: 'c', c: 't' };
// 칸마다 삼태기 가운데(발 기준). 큰 삼태기 · 엽전 · 동물을 얹는 자리
const AT = { m: [[-162, -55], [-128, -160], [0, -187], [103, -195], [161, -194]], h: [0, [-122, -193], [0, -187], [61, -194], [123, -194]], n: [0, [-126, -193], [0, -187], [103, -194], [146, -194]], c: [0, [-126, -193], [0, -187], [58, -194], [127, -194]], t: [0, [-125, -193], [57, -322, 0.1], [150, -232, 1.75], [150, -180, 2.3]] };
const HAT = [[40, -398], [76, -392], [36, -390], [4, -402], [34, -398], [20, -410]];   // pum_n3 칸마다 갓 꼭대기
export const PUM_IMG = ['pum_m', 'pum_h', 'pum_n', 'pum_c', 'pum_t', 'pum_n2', 'pum_n3', 'pum_n4', 'pum_h2', 'pum_c2', 'pum_y', 'pum_el', 'pum_dk1', 'pum_dk2'];
// 배경(2546×1080) 자리: 발 디디는 논둑 y 648, 맨 앞사람 x 872, 터진 곳 x 1919. 사람 크기는 놀부 갓 끝까지 362
export const PUM = { feet: 648, x0: 872, gap: 1919, tall: 362, z: 1.263, hold: 3.2, rise: 1 / 34, drop: 0.2, odd: 0.9, away: 0.75, hen: 0.58, heave: 5.0, tap: 0.077, sink: 0.2 };
// 자꾸 놓치는 사람에게는 조금씩 늦춰 준다(아이 · 어르신이 막히지 않게)
const EASE = P => Math.min(0.5, Math.max(0, P.miss - 3) * 0.1);
const HOP = P => Math.max(0.08, 0.115 - P.combo * 0.003 - P.units * 0.002), PAT = P => Math.max(0.74, 1.45 - P.units * 0.09) + EASE(P);
const BONK = [['pum_n2', 0, 0.16], ['pum_n2', 1, 0.24], ['pum_n2', 2, 0.42], ['pum_n2', 3, 0.5], ['pum_n2', 4, 0.5]], OOPS = [0.34, 1.0, 0.45];
const ODD = ['frog', 'feint', 'hen', 'coin', 'mole', 'feint', 'frog', 'hen', 'mole', 'feint'];

export function makePum({ ctx, IMG, sfx, txt, vib, rnd = Math.random }) {
  let P = null;
  const set = (k, st, c, sh = null) => { const a = P.a[k]; if (a.c !== c || a.sh !== sh) a.age = 0; a.st = st; a.c = c; a.sh = sh; a.t = 0; a.flip = false; };
  const act = (k, seq, then) => { const a = P.a[k]; set(k, 'act', seq[0][1], seq[0][0]); a.seq = seq; a.i = 0; a.then = then || null; };   // 정해진 몸짓을 차례로
  const say = (k, s, c = '#fff', t = 0.9) => { P.say = P.say.filter(q => q.k !== k); P.say.push({ k, s, c, t, T: t }); };
  const msg = (s, bad) => { P.say = P.say.filter(q => q.k !== 'n'); P.msg = { s, c: bad ? '#ffb3a1' : '#a6ff8f', t: bad ? 1.2 : 0.8 }; };
  // 날아가는 것: el 칸 e, 사람 q의 발 기준 자리에서 자리로
  const fly = (e, a, b, T, o = {}) => P.fly.push({ e, a, b, T, t: 0, h: o.h ?? 90, s: o.s ?? 0.4, spin: o.spin || 0, stay: o.stay || 0, face: o.face || 1 });
  function start(quota) {
    P = { quota, units: 0, miss: 0, combo: 0, t: 0, water: 0.12, wsee: 0.12, a: {}, say: [], bits: [], puff: [], fly: [], carry: 0, drag: null, msg: null, cheer: null, shake: 0, wave: 0, fill: 0, done: false, tips: 2, go: -0.4, bag: [], n: 0, log: {} };
    for (const k of ORDER) P.a[k] = { st: 'wait', c: 0, sh: null, t: 0, age: 9, ph: rnd() * 6, kind: null };
    return P;
  }
  function deal(left) {   // 다음 삼태기에 무엇이 들었나: 처음 하나는 흙, 둘째부터 섞고, 마지막 한 짐은 늘 큰 삼태기
    P.n++; if (left <= 1 && P.quota > 1) return 'big'; if (P.n === 1) return 'soil';
    if (P.n > 2 && rnd() > PUM.odd - EASE(P) * 0.8) return 'soil';
    if (!P.bag.length) { P.bag = ODD.slice(); for (let i = P.bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [P.bag[i], P.bag[j]] = [P.bag[j], P.bag[i]]; } if (P.bag[P.bag.length - 1] === P.last) P.bag.unshift(P.bag.pop()); }
    let k = P.bag.pop(); if (k === 'coin' && P.gold) k = 'feint'; if (k === 'coin') P.gold = 1;  P.last = k; return k;
  }
  const lose = (why) => { P.miss++; P.combo = 0; P.log[why] = (P.log[why] || 0) + 1; vib && vib(50); };
  function dirt(x, y, n, v = 1, g = 9999) { for (let i = 0; i < n; i++) P.bits.push({ g: g + rnd() * 8, x, y, vx: (rnd() - 0.5) * 260 * v, vy: (-60 - rnd() * 240) * v, r: 3 + rnd() * 6, t: 0, a: rnd() * 6, w: (rnd() - 0.5) * 12, q: 0.55 + rnd() * 0.35, c: ['#3d2312', '#5a361d', '#4a2b17'][i % 3] }); }
  const laugh = () => { if (!P.a.h.kind) act('h', [['pum_h2', 3, 1.6]]); };   // 다음 삼태기를 든 채로는 웃지 않는다
  const flop = d => { sfx('pum_flop', { delay: d }); sfx('thud', { delay: d + 0.15 }); };
  function take() {
    const h = P.a.h, k = h.kind; h.kind = null; P.pr = 0; P.auto = false; P.ready = 0;
    if (h.st !== 'offer') {   // 쏙 뺀 삼태기에 속았다: 허공을 짚고 자빠진다
      h.kind = k; lose('feint'); act('n', [['pum_n3', 5, 0.42], ['pum_n3', 1, 0.26], ['pum_n3', 2, 0.75], ['pum_n3', 4, 0.4]]); set('h', 'tease', 0, 'pum_h2'); sfx('swing', { vol: 0.6 }); flop(0.45); sfx('vil_laugh', { delay: 0.8, vol: 0.8 }); sfx('pv_butt', { voice: true, delay: 0.7 }); msg('속았지? 메롱~', 1); return; }
    if (k === 'frog') { lose('frog'); laugh(); fly(1, ['n', -126, -250], ['n', 60, -400], 0.42, { h: 70, s: 0.36 }); P.hat = { e: 0, t: 0.42, T: 1.75 }; act('n', [['pum_n3', 0, 0.3], ['pum_n3', 1, 0.28], ['pum_n3', 2, 0.4], ['pum_n3', 3, 0.95], ['pum_n3', 4, 0.4]]);
      sfx('frog'); sfx('boing', { vol: 0.6 }); flop(0.4); sfx('frog', { delay: 1.1 }); sfx('vil_laugh', { delay: 0.9, vol: 0.8 }); sfx('pv_ow', { voice: true, delay: 0.2 }); msg('개굴! 경칩은 아직인데!', 1); return; }
    if (k === 'mole') { lose('mole'); laugh(); fly(2, ['n', -126, -240], ['n', -124, -30], 0.4, { h: 120, s: 0.52, stay: 1.3 }); P.dirtAt = 'n'; act('n', [['pum_n3', 0, 0.28], ['pum_n2', 2, 0.4], ['pum_n2', 3, 0.6], ['pum_n2', 4, 0.6]], () => { P.puffAt = 'n'; });
      sfx('scratch', { vol: 0.5 }); sfx('pour', { delay: 0.2 }); sfx('thud', { delay: 0.3 }); sfx('vil_laugh', { delay: 0.8, vol: 0.8 }); msg('두더지가 흙을 뿌렸다!', 1); return; }
    set('h', 'gave', 5); P.a.n.kind = k; sfx('wood'); vib && vib(12);
    if (k === 'big') { set('n', 'heave', 0, 'pum_n4'); P.a.n.flip = true; sfx('ph_heavy', { voice: true }); sfx('thud'); P.shake = 0.3; return; }
    set('n', 'hold', 1); P.hen = false; if (k === 'coin') { P.a.n.kind = 'soil'; P.coins = 0.001; sfx('coinBig'); sfx('coin', { delay: 0.25 }); sfx('laughN', { delay: 0.3 }); if (P.miss > 0) { P.miss--; msg('횡재다! 실수 하나 지움!'); } else { P.combo += 2; msg('횡재다!'); } }
  }
  function pass() {
    const c = P.a.c, k = P.a.n.kind; P.a.n.kind = null; set('n', 'gave', 5);
    if (c.st === 'wait') { c.kind = k; set('c', 'take', 1); P.combo++; P.tips--; sfx('wood', { rate: 1.12 }); sfx('coin', { vol: 0.45, rate: 1 + Math.min(1, P.combo * 0.06) });
      if (k === 'hen') { fly(4, ['c', -120, -240], ['c', 700, -520], 1.1, { h: 60, s: 0.62 }); sfx('pum_hen'); sfx('pum_wing', { delay: 0.2 }); sfx('ph_hen', { voice: true, delay: 0.4 }); say('c', '꼬꼬댁?!', '#FFE27A', 0.9); c.kind = 'soil'; msg('떠넘겼다!'); }
      else if (P.tips >= 0) msg('넘겼다!');
      if (P.combo % 5 === 0) { P.cheer = { s: `${P.combo}번 이어 · 얼쑤!`, t: 1.3 }; sfx('eolssu', { voice: true }); } }
    else { lose('away'); set('c', 'oops', 3, 'pum_c2'); sfx('scratch', { vol: 0.5 }); sfx('thud', { delay: 0.3 }); sfx('vil_laugh', { delay: 0.55, vol: 0.7 }); msg('앗, 한눈팔고 있었네!', 1); }
  }
  const baited = () => { const h = P.a.h; return h.st === 'bait' || h.st === 'tease' && h.t < 0.22; };
  function down(p) {
    if (!P || P.done) return; const n = P.a.n;
    if (n.st === 'wait') { if (P.a.h.st === 'offer' || baited()) { take(); P.drag = { x: p ? p.x : 0, pr: 0, tap: false }; } else sfx('tap', { vol: 0.25 }); }
    else if (n.st === 'hold') { P.drag = { x: p ? p.x : 0, pr: P.pr, tap: true }; }
    else if (n.st === 'heave' && n.t > 0.25) { P.pr = Math.min(1, P.pr + PUM.tap + 0.014 * Math.min(3, P.log.big || 0)); n.age = 0; sfx('wood', { vol: 0.5, rate: 0.7 + P.pr * 0.6 }); vib && vib(8); }
  }
  function move(p) { const d = P && P.drag; if (!d || P.a.n.st !== 'hold') return; const dx = p.x - d.x; if (Math.abs(dx) > 14) d.tap = false; if (!P.auto) P.pr = Math.max(0, Math.min(1, d.pr + dx / P.reach)); }
  function up() { const d = P && P.drag; if (!d) return; P.drag = null; if (P.a.n.st !== 'hold') return; if (d.tap || P.pr > 0.3) P.auto = true; }
  function step(dt) {
    P.t += dt; const A = P.a; for (const k of ORDER) { A[k].t += dt; A[k].age += dt; }
    for (const f of P.fly) f.t += dt; P.fly = P.fly.filter(f => f.t < f.T + f.stay); if (P.hat) { P.hat.t -= dt; P.hat.T -= dt; if (P.hat.T <= 0) { fly(1, ['n', 10, -400], ['n', 420, 120], 0.8, { h: 120, s: 0.36 }); P.hat = null; } }
    if (P.done) { if (A.n.t > 2.2 && A.n.c === 2) { set('n', 'rest', 4, 'pum_y'); set('h', 'rest', 5, 'pum_y'); } return; }
    const h0 = HOP(P), m = A.m, hb = A.h, n = A.n, c = A.c, t = A.t, hop = a => h0 * (a.kind === 'big' ? 1.7 : 1);
    for (const k of ORDER) { const a = A[k]; if (a.st === 'act' && a.t > a.seq[a.i][2]) { a.i++; if (a.i < a.seq.length) { const q = a.seq[a.i]; a.c = q[1]; a.sh = q[0]; a.t = 0; a.age = 0; } else { const f = a.then; set(k, 'wait', 0); f && f(); } } }
    // 머슴: 흥부 손이 비는 대로 다음 것을 들어 가슴 앞에서 기다린다(2027-01-01 아강님 「왜 이렇게 느려」: 예전에는 앞 삼태기가 장정에게 갈 때까지 줄 전체가 쉬었다). 마지막 큰 삼태기만은 앞의 것이 다 끝난 뒤
    const fl = ['h', 'n', 'c'].filter(q => A[q].kind).length, left = P.quota - P.units - P.carry - fl, busy = hb.kind || hb.st === 'act' || n.st === 'act' || n.st === 'heave' || left <= 0 || left === 1 && (fl || P.carry);
    if (!busy && m.st === 'wait') { P.go += dt; if (P.go > 0.05) { P.go = 0; m.kind = deal(left); set('m', 'lift', 0); if (m.kind === 'big') { say('m', '이게 마지막이오!', '#FFE27A', 1.4); sfx('thud', { vol: 0.6 }); } } }
    if (m.st === 'lift' && m.t > hop(m) * (m.c ? 1 : 1.6)) { if (m.c < 4) { if (m.c !== 2 || hb.st === 'wait') set('m', 'lift', m.c + 1); } else if (hb.st === 'wait') { hb.kind = m.kind; m.kind = null; set('m', 'gave', 5); set('h', 'take', 1); sfx('wood', { vol: 0.35, rate: 0.9 }); } }
    if (m.st === 'gave' && m.t > 0.3 && !['h', 'n', 'c', 't'].some(q => A[q].kind === 'big')) set('m', 'wait', 0);
    if (hb.st === 'take' && hb.t > hop(hb)) { if (hb.c < 3) set('h', 'take', hb.c + 1); else if (hb.kind === 'feint') { set('h', 'sly', 1, 'pum_h2'); hb.d = 0.22 + rnd() * 0.4; } else offer(); }
    if (hb.st === 'sly' && hb.t > hb.d && n.st === 'wait') { set('h', 'bait', 4); hb.d = 0.2 + rnd() * 0.22; sfx('wood', { vol: 0.5, rate: 1.25 }); }
    if (hb.st === 'bait' && hb.t > hb.d) { set('h', 'tease', 0, 'pum_h2'); sfx('whistle', { vol: 0.35, rate: 1.4 }); say('h', '메롱~', '#FFE27A', 0.7); }
    if (hb.st === 'tease' && hb.t > 0.7 && n.st === 'wait') { if (P.units >= 3 && !hb.twice && rnd() < 0.5) { hb.twice = 1; set('h', 'sly', 1, 'pum_h2'); hb.d = 0.16 + rnd() * 0.3; } else { hb.twice = 0; hb.kind = 'soil'; offer(); } }
    if (hb.st === 'offer' && n.st !== 'wait') hb.t = Math.min(hb.t, 0.05);   // 놀부가 일어날 때까지는 기다려 준다
    if (hb.st === 'offer') {
      const k = hb.kind, lim = k === 'coin' ? Math.max(0.7, PAT(P) * 0.62) : k === 'frog' || k === 'mole' ? 1.2 : k === 'big' ? 2.4 : PAT(P);
      if (hb.t > lim) { hb.kind = null;
        if (k === 'coin') { act('h', [['pum_h2', 5, 1.1]]); say('h', '제가 챙겼소~', '#FFE27A', 1.1); sfx('coin'); P.log.coin = (P.log.coin || 0) + 1; }
        else if (k === 'frog') { act('h', [['pum_h2', 2, 1.15]], () => fly(1, ['h', 0, -400], ['h', -380, 140], 0.7, { h: 120, s: 0.36, face: -1 })); act('n', [['pum_y', 4, 1.0]]); P.combo++; sfx('frog'); sfx('boing', { vol: 0.5 }); sfx('ph_ow', { voice: true, delay: 0.1 }); sfx('laughN', { delay: 0.6 }); msg('안 속는다!'); }
        else if (k === 'mole') { act('h', [['pum_h2', 4, 1.15]], () => { P.puffAt = 'h'; }); fly(2, ['h', 60, -240], ['h', 100, -30], 0.4, { h: 120, s: 0.52, stay: 0.8 }); P.dirtAt = 'h'; act('n', [['pum_y', 4, 1.0]]); P.combo++; sfx('pour'); sfx('ph_ow', { voice: true, delay: 0.1 }); sfx('laughN', { delay: 0.6 }); msg('안 속는다!'); }
        else if (k === 'big') { lose('big'); set('h', 'gave', 5); act('n', [['pum_n4', 5, 1.5], ['pum_n3', 4, 0.45]]); flop(0); P.shake = 0.5; sfx('pv_ow', { voice: true }); sfx('vil_laugh', { delay: 0.7, vol: 0.8 }); msg('깔렸다!', 1); }
        else { lose('late'); set('h', 'gave', 5); act('n', BONK, () => { P.puffAt = 'n'; }); P.dirtIn = 0.4; sfx('scratch', { vol: 0.5 }); sfx('pum_basket', { delay: 0.35 }); sfx('vil_laugh', { delay: 0.8, vol: 0.8 }); msg('놓쳤다!', 1); } } }
    if (hb.st === 'gave' && hb.t > 0.3) set('h', 'wait', 0);
    if (n.st === 'hold') {
      const jam = c.st === 'take' || c.st === 'gave' || c.st === 'oops'; if (jam) n.t -= dt;   // 농부가 앞의 것을 아직 들고 있으면 든 채로 기다린다(놀부 잘못이 아니니 시간도 세지 않는다)
      if (P.auto) P.pr = Math.min(1, P.pr + dt / Math.max(0.24, h0 * 2.4));
      const q = P.pr < 0.2 ? 1 : P.pr < 0.52 ? 2 : P.pr < 0.85 ? 3 : 4; if (q !== n.c) { n.c = q; n.age = 0; }
      if (n.kind === 'hen' && !P.hen && n.t > 0.14) { P.hen = true; sfx('pum_hen'); sfx('pum_wing', { delay: 0.1 }); say('n', '웬 닭이냐!', '#FFE27A', 0.8); }
      if (P.pr >= 1) { P.ready += dt; if (P.ready > 0.05 && !jam) pass(); }
      else if (P.hen && n.kind === 'hen' && n.t > 0.14 + PUM.hen + 0.16 * Math.min(3, P.log.hen || 0)) { n.kind = null; lose('hen'); P.hat = { e: 4, t: 0, T: 1.5 }; laugh(); act('n', [['pum_n3', 0, 0.4], ['pum_n3', 1, 0.3], ['pum_n3', 2, 0.75], ['pum_n3', 4, 0.4]]); P.dirtAt = 'n'; sfx('pum_hen'); sfx('pum_wing', { delay: 0.3 }); flop(0.45); sfx('pv_butt2', { voice: true, delay: 0.5 }); sfx('vil_laugh', { delay: 1.1, vol: 0.8 }); msg('닭한테 쪼였다!', 1); }
      else if (n.t > PUM.hold) { n.kind = null; lose('heavy'); act('n', BONK, () => { P.puffAt = 'n'; }); P.dirtIn = 0.4; sfx('scratch', { vol: 0.5 }); sfx('pum_basket', { delay: 0.35 }); sfx('vil_laugh', { delay: 0.8, vol: 0.8 }); msg('무거워서 쏟았다!', 1); }
    }
    if (n.st === 'heave') {   // 큰 삼태기: 빠르게 눌러야 올라가고, 손을 놓으면 다시 내려앉는다
      if (n.t > 0.35) { if (P.pr < 1) P.pr = Math.max(0, P.pr - PUM.sink * dt); const q = P.pr >= 1 ? 4 : P.pr > 0.78 ? 3 : P.pr > 0.4 ? 2 : 1; if (q !== n.c || n.flip) { n.c = q; n.flip = false; n.age = 0; } }
      if (P.pr >= 1) { P.ready += dt; if (P.ready > 0.16 && c.st === 'wait') pass(); }
      else if (n.t > PUM.heave) { n.kind = null; lose('big'); act('n', [['pum_n4', 5, 1.6], ['pum_n3', 4, 0.45]]); flop(0); P.shake = 0.5; sfx('pv_butt', { voice: true, delay: 0.2 }); sfx('vil_laugh', { delay: 0.8, vol: 0.8 }); msg('깔렸다!', 1); }
    }
    if (n.st === 'gave' && n.t > 0.26) set('n', 'wait', 0);
    if (P.dirtIn) { P.dirtIn -= dt; if (P.dirtIn <= 0) { P.dirtIn = 0; P.dirtAt = 'n'; } }
    if (c.st === 'away' && c.t > P.away) { set('c', 'wait', 0); say('c', '왔다!', '#a6ff8f', 0.6); }
    if (c.st === 'take' && c.t > hop(c)) { if (c.c < 4) set('c', 'take', c.c + 1); else if (t.st === 'wait') { t.kind = c.kind; c.kind = null; P.carry = 1; set('c', 'gave', 5); set('t', 'take', 1); sfx('wood', { vol: 0.35, rate: 1.05 }); } }
    if (c.st === 'gave' && c.t > 0.3) { set('c', 'wait', 0); if (P.nod && !(n.st === 'hold' && (P.auto || P.pr > 0.2)) && n.st !== 'heave') stray(); P.nod = 0; }
    if (c.st === 'oops' && c.t > OOPS[c.c - 3]) { if (c.c < 5) { set('c', 'oops', c.c + 1, 'pum_c2'); if (c.c === 4) P.dirtAt = 'c'; } else { set('c', 'wait', 0); P.puffAt = 'c'; } }
    if (t.st === 'take') { const b = t.kind === 'big' ? 1.6 : 1, T = [0, h0 * b, h0 * 1.5 * b, 0.36 * b, 0.2 * b, 0.5][t.c]; if (t.t > T) { if (t.c < 5) { set('t', 'take', t.c + 1); if (t.c === 3) sfx('pour'); if (t.c === 4) { P.units = Math.min(P.quota, P.units + P.carry); P.up = t.kind === 'big' ? 3 : P.carry; P.carry = 0; P.water = Math.max(0, P.water - PUM.drop); P.shake = t.kind === 'big' ? 0.5 : 0.2; if (t.kind === 'big') sfx('thud'); t.kind = null; if (P.units >= P.quota) { P.done = true; set('t', 'yay', 5); set('m', 'yay', 0, 'pum_y'); set('h', 'yay', 1, 'pum_y'); set('n', 'yay', 2, 'pum_y'); set('c', 'yay', 3, 'pum_y'); sfx('vil_cheer', { vol: 0.8 }); } } } else set('t', 'wait', 0); } }
    // 물: 메우는 것이 늦으면 논둑을 타고 차오른다. 넘치면 한 번 놓친 것으로 친다
    P.water += dt * PUM.rise * (1 - 0.5 * P.units / Math.max(1, P.quota)); if (P.water >= 1) { P.water = 0.5; P.wave = 1; P.miss++; P.combo = 0; P.log.water = (P.log.water || 0) + 1; sfx('gush'); sfx('splash', { delay: 0.2 }); msg('물이 넘쳤다! 서둘러!', 1); }
  }
  function offer() { const k = P.a.h.kind; set('h', 'offer', 4); if ((k === 'frog' || k === 'mole') && !P.seen) { P.seen = 1; P.msg = { s: '꿈틀꿈틀… 수상하다!', c: '#FFE27A', t: 1.1 }; } sfx('wood', { vol: 0.5, rate: 1.25 }); P.peek = Math.max(0.42, 0.85 - P.units * 0.05); P.pd = 0.06 + Math.min(0.14, P.units * 0.02); P.nod = 0; if (k === 'soil' && P.units >= 2 && rnd() < PUM.away) { if (P.a.c.st === 'wait') stray(); else P.nod = 1; } }
  const stray = () => { P.away = 0.8 + rnd() * 0.9; set('c', 'away', 0, 'pum_c2'); say('c', '♪', '#fff', P.away + 0.6); };   // 농부가 한눈판다
  // V: bgView 결과. prog: 둑이 메워진 정도 0~1
  function draw(V, dt, prog, live) {
    P.dt = dt; if (live) for (let i = 0, n = Math.max(1, Math.ceil(dt / 0.05)); i < n; i++) step(dt / n); const s = V.s, X = x => V.ox + x * s, Y = y => V.oy + y * s, k = PUM.tall / 430 * s, now = P.t;
    P.reach = Math.max(120, 250 * k); P.fill += (prog - P.fill) * Math.min(1, dt * 4);
    // 배경의 터진 곳이 그 자리에서 메워진다
    const dk = (n, a) => { if (a > 0.01 && IMG[n]) { ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.drawImage(IMG[n], X(1690), Y(590), IMG[n].width * s, IMG[n].height * s); ctx.restore(); } };
    dk('pum_dk1', P.fill / 0.5); dk('pum_dk2', (P.fill - 0.72) / 0.28);
    P.wsee += ((P.done ? 0 : P.water) - P.wsee) * Math.min(1, dt * 3); P.wave = Math.max(0, P.wave - dt * 0.9);
    const xs = {}; let x = PUM.x0; for (const q of ORDER) { xs[q] = X(x); if (NEXT[q]) x += (GIVE[q] - TAKE[NEXT[q]]) * PUM.tall / 430; }
    const y0 = Y(PUM.feet);
    // 앞논의 물이 논둑을 타고 차오른다
    const wy = Y(772 - 118 * P.wsee - 26 * Math.sin(P.wave * 3.14)); if (P.wsee > 0.02) water(wy, s);
    const list = ORDER.map(q => { const a = P.a[q], hold = !a.sh && (q === 'm' ? a.c < 5 : a.c > 0 && a.c < 5) || a.sh === 'pum_n4' || a.sh === 'pum_h2' && a.c < 2; return { q, a, hold }; }).sort((u, v) => u.hold - v.hold);
    for (const { q } of list) { ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#2a1c10'; ctx.beginPath(); ctx.ellipse(xs[q], y0 + 2, 96 * k, 13 * k, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
    ctx.save(); if (P.shake > 0) { P.shake -= dt; ctx.translate(Math.sin(now * 70) * P.shake * 14, Math.sin(now * 57) * P.shake * 9); }
    for (const { q, a } of list) { man(q, a, xs[q], y0, k, now); load(q, a, xs[q], y0, k, now); } flying(xs, y0, k, now); ctx.restore();
    if (P.dirtAt) { dirt(xs[P.dirtAt], y0 - (P.dirtAt === 'n' ? 380 : 260) * k, 22, 1, y0 - 4); P.dirtAt = null; }
    if (P.puffAt) { for (let i = 0; i < 16; i++) P.puff.push({ x: xs[P.puffAt] + (rnd() - 0.5) * 150 * k, y: y0 - (60 + rnd() * 330) * k, r: (26 + rnd() * 34) * k, t: 0 }); P.puffAt = null; sfx('scratch', { vol: 0.25, rate: 1.5 }); }
    for (const b of P.puff) { b.t += dt; const u = b.t / 0.55; ctx.globalAlpha = Math.max(0, 0.75 * (1 - u)); ctx.fillStyle = '#b79a78'; ctx.beginPath(); ctx.arc(b.x, b.y - u * 24, b.r * (0.7 + u * 0.7), 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1; P.puff = P.puff.filter(b => b.t < 0.55);
    if (P.up) { dirt(X(PUM.gap), Y(690), P.up === 3 ? 46 : 14, P.up === 3 ? 1.1 : 0.7, Y(735 - 80 * P.fill)); P.up = 0; P.pop = { s: `${P.units}짐!`, t: 0.9 }; }
    for (const b of P.bits) { b.t += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > b.g && b.vy > 0) { b.y = b.g; b.vy *= -0.2; b.vx *= 0.5; b.w *= 0.4; } b.a += b.w * dt; ctx.globalAlpha = Math.min(1, (0.9 - b.t) * 5); ctx.fillStyle = b.c; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r, b.r * b.q, b.a, 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1; P.bits = P.bits.filter(b => b.t < 0.9);
    if (P.pop && P.pop.t > 0) { P.pop.t -= dt; txt(P.pop.s, X(PUM.gap), Y(560) - (0.9 - P.pop.t) * 40, { size: 36, color: '#FFE27A', sw: 7 }); }
    P.at = { xs, y0, k }; if (live && !P.done) guide(xs, y0, k, now);
    for (const q of P.say) { q.t -= dt; if (q.s === '♪' && (P.a.n.st === 'hold' || P.a.c.st !== 'away')) continue; txt(q.s, xs[q.k], y0 - 440 * k - (q.T - q.t) * 12, { size: 28, color: q.c, sw: 6 }); } P.say = P.say.filter(q => q.t > 0);
  }
  function man(q, a, x, y, k, now) {
    const im = IMG[a.sh || 'pum_' + q]; if (!im) return;
    const kick = Math.exp(-a.age * 13), idle = Math.sin(now * 3 + a.ph) * 0.006; let rot = 0, dy = 0, sy = 1 - 0.035 * kick + idle, sx = 1 + 0.02 * kick;
    if (q === 'n' && a.st === 'hold') { const h = a.t / PUM.hold; rot = Math.sin(now * 26) * 0.012 * Math.max(0, h - 0.45) * 2 + (P.pr - 0.5) * 0.05; }
    if (q === 'n' && a.st === 'wait' && P.a.h.st === 'offer') rot = -0.02;
    if (q === 'n' && a.st === 'heave') { rot = Math.sin(now * 34) * 0.014; sy -= 0.02 * kick; }
    if (q === 'h' && (a.kind === 'frog' || a.kind === 'mole') && (a.st === 'offer' || a.st === 'take' && a.c > 1)) { x += Math.sin(now * 46) * 3.2 * k; rot = Math.sin(now * 38) * 0.012; }
    if (a.st === 'yay' || a.sh === 'pum_h2' && a.c === 3 || P.cheer && a.st === 'wait') { dy = -Math.abs(Math.sin(now * 7 + a.ph)) * 20 * k; }
    if (P.wave > 0) dy -= Math.sin(P.wave * 3.14) * 26 * k;
    ctx.save(); ctx.translate(x, y + dy); ctx.rotate(rot); const CW = im.width / 6; ctx.scale(k * sx * (a.flip ? -1 : 1), k * sy); ctx.drawImage(im, a.c * CW, 0, CW, CH, -CW / 2, -FY, CW, CH); ctx.restore();
  }
  const el = (e, x, y, s, rot = 0, face = 1) => { const im = IMG.pum_el; if (!im) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * face, s); ctx.drawImage(im, e * 300, 0, 300, 300, -150, -150, 300, 300); ctx.restore(); };
  // 삼태기에 얹히는 것: 큰 삼태기 · 엽전 · 고개 내미는 동물
  function load(q, a, x, y, k, now) {
    const kd = a.kind, p = !a.sh && AT[q][a.c]; if (!kd || !p) return; const cx = x + p[0] * k, cy = y + p[1] * k;
    if (kd === 'big') { el(5, cx, cy - (q === 'm' && a.c === 0 ? 40 : 22) * k, 0.98 * k, p[2] || 0); return; }
    if (kd === 'coin' && !p[2]) { for (const [i, j, r] of [[-34, -44, -0.3], [-12, -58, 0.2], [14, -60, -0.2], [36, -46, 0.4], [-22, -72, 0.5], [6, -78, -0.4], [26, -68, 0.1]]) coin(cx + i * k, cy + j * k, 15 * k, r); const g = 0.5 + 0.5 * Math.sin(now * 9); ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * g; ctx.strokeStyle = '#FFF6C8'; ctx.lineWidth = 4 * k; ctx.lineCap = 'round'; for (const [i, j, r] of [[-46, -92, 12], [40, -100, 16 * g + 4]]) { ctx.beginPath(); ctx.moveTo(cx + (i - r) * k, cy + j * k); ctx.lineTo(cx + (i + r) * k, cy + j * k); ctx.moveTo(cx + i * k, cy + (j - r) * k); ctx.lineTo(cx + i * k, cy + (j + r) * k); ctx.stroke(); } ctx.restore(); return; }
    if ((kd === 'frog' || kd === 'mole') && q === 'h' && a.st === 'offer' && a.t > P.pd) {   // 흙 위로 눈만 쏙
      const u = Math.min(1, (a.t - P.pd) / 0.18) * P.peek * (0.8 + 0.2 * Math.sin(now * 13)), base = cy - 58 * k, H = 78 * k; ctx.save(); ctx.beginPath(); ctx.rect(cx - 80 * k, base - 200 * k, 160 * k, 200 * k); ctx.clip(); el(kd === 'frog' ? 0 : 2, cx + 2 * k, base + H / 2 - u * H * 0.8, 0.44 * k); ctx.restore(); if (rnd() < 0.25) dirt(cx + (rnd() - 0.5) * 60 * k, cy - 60 * k, 1, 0.5, y); }
    if (kd === 'hen' && q === 'n' && P.hen) { const b = Math.sin(now * 24); el(3, cx + b * 4 * k, cy - (100 + Math.abs(b) * 10) * k, 0.62 * k, b * 0.08); if (rnd() < 0.2) dirt(cx, cy - 60 * k, 1, 0.8, y); }
  }
  function coin(x, y, r, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, 0.72); ctx.fillStyle = '#7a5212'; ctx.beginPath(); ctx.arc(0, r * 0.18, r, 0, 6.283); ctx.fill(); ctx.fillStyle = '#e3b13c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#a87718'; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 6.283); ctx.stroke(); ctx.fillStyle = '#5b3a0c'; ctx.fillRect(-r * 0.26, -r * 0.26, r * 0.52, r * 0.52); ctx.restore(); }
  function flying(xs, y, k, now) {
    for (const f of P.fly) { const u = Math.min(1, f.t / f.T), a = f.a, b = f.b, x0 = xs[a[0]] + a[1] * k, y0 = y + a[2] * k, x1 = xs[b[0]] + b[1] * k, y1 = y + b[2] * k, out = f.stay ? Math.max(0, (f.t - f.T - f.stay + 0.25) / 0.25) : 0;
      ctx.save(); if (f.stay) { ctx.beginPath(); ctx.rect(x1 - 200, y - 900, 400, 900 + 2); ctx.clip(); } el(f.e, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * 3.14) * f.h * k + out * 90 * k, f.s * k, f.e === 4 ? Math.sin(now * 26) * 0.12 : (u - 0.5) * 0.7 * f.face * (f.e === 1 ? 1 : 0), f.face); ctx.restore(); }
    if (P.coins) { P.coins += P.dt; const x0 = xs.n - 126 * k, y0 = y - 255 * k, x1 = xs.n + 62 * k, y1 = y - 128 * k; let on = false; for (let i = 0; i < 7; i++) { const u = (P.coins - i * 0.06) / 0.42; if (u >= 1) continue; on = true; const v = Math.max(0, u); coin(x0 + (i % 3 - 1) * 22 * k * (1 - v) + (x1 - x0) * v, y0 - (i % 2) * 14 * k * (1 - v) + (y1 - y0) * v - Math.sin(v * 3.14) * 120 * k, 15 * k, i + v * 7); } if (!on) P.coins = 0; }
    const h = P.hat, n = P.a.n; if (h && h.t <= 0 && n.st === 'act') { const p = HAT[n.sh === 'pum_n3' ? n.c : 5]; if (h.e === 4) el(4, xs.n + (p[0] - 10 + Math.sin(now * 9) * 16) * k, y + (p[1] - 40 - Math.abs(Math.sin(now * 14)) * 22) * k, 0.55 * k, 0.25 + Math.sin(now * 26) * 0.15, 1); else el(0, xs.n + p[0] * k, y + (p[1] - 18) * k, 0.38 * k, 0); }
  }
  function water(wy, s) {
    const W = 3000; ctx.save(); const g = ctx.createLinearGradient(0, wy, 0, wy + 160 * s); g.addColorStop(0, 'rgba(140,160,192,.34)'); g.addColorStop(0.12, 'rgba(116,134,168,.46)'); g.addColorStop(1, 'rgba(92,106,134,.34)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, wy); for (let x = -10; x <= W + 40; x += 40) ctx.lineTo(x, wy + Math.sin(x * 0.021 + P.t * 2.2) * 3 + Math.sin(x * 0.047 - P.t * 1.6) * 2); ctx.lineTo(W + 40, 4000); ctx.lineTo(-10, 4000); ctx.fill();
    ctx.strokeStyle = 'rgba(226,236,250,.34)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -10; x <= W + 40; x += 40) { const y = wy + Math.sin(x * 0.021 + P.t * 2.2) * 3 + Math.sin(x * 0.047 - P.t * 1.6) * 2; x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); ctx.restore();
  }
  // 지금 할 일: 받을 때는 흥부가 내민 삼태기, 넘길 때는 옆으로 가는 화살표. 농부가 한눈팔면 빨갛게
  function guide(xs, y0, k, now) {
    const n = P.a.n, h = P.a.h, by = y0 - 192 * k, puls = 0.5 + 0.5 * Math.sin(now * 11);
    if (n.st === 'wait' && h.st === 'offer' && P.tips > 0 && h.kind !== 'coin' && h.kind !== 'big' && h.kind !== 'frog' && h.kind !== 'mole') { const bx = xs.n + TAKE.n * k, left = 1 - h.t / PAT(P), r = 74 * k; ctx.save(); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(bx, by, r + 6 * puls, 0, 6.283); ctx.stroke(); ctx.strokeStyle = left > 0.35 ? '#FFE27A' : '#FF7A5C'; ctx.beginPath(); ctx.arc(bx, by, r + 6 * puls, -1.571, -1.571 + 6.283 * left); ctx.stroke(); ctx.restore(); txt('톡!', bx, by - r - 26, { size: 36, color: '#FFE27A', sw: 7 }); }
    if (n.st === 'heave') { const w = 240 * k, x = xs.n - w / 2, y = y0 - 470 * k; ctx.fillStyle = '#2A1C12'; ctx.beginPath(); ctx.roundRect(x - 5, y - 5, w + 10, 30, 15); ctx.fill(); ctx.fillStyle = P.pr > 0.7 ? '#7CFF6B' : '#FFE27A'; ctx.beginPath(); ctx.roundRect(x, y, Math.max(20, w * P.pr), 20, 10); ctx.fill(); txt('빠르게 누르세요!', xs.n, y - 30, { size: 34 + 4 * puls, color: '#FFE27A', sw: 7 }); }
    if (n.st === 'hold') { const ok = P.a.c.st !== 'away' && P.a.c.st !== 'oops', col = ok ? '#7CFF6B' : '#FF7A5C', x0 = xs.n + 88 * k, x1 = xs.c - 96 * k, y = y0 - 92 * k; if (ok) { ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineCap = ctx.lineJoin = 'round'; for (const [w, c] of [[17, 'rgba(0,0,0,.4)'], [10, col]]) { ctx.lineWidth = w; ctx.strokeStyle = c; const o = puls * 10; ctx.beginPath(); ctx.moveTo(x0 + o, y); ctx.lineTo(x1 + o, y); ctx.moveTo(x1 - 18 + o, y - 16); ctx.lineTo(x1 + o, y); ctx.lineTo(x1 - 18 + o, y + 16); ctx.stroke(); } ctx.restore(); } else txt('잠깐!', xs.c, y0 - 446 * k, { size: 32, color: col, sw: 7 }); }
  }
  return { start, draw, down, move, up, step, get P() { return P; } };
}
