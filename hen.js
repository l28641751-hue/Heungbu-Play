// 대서 이벤트 「씨암탉 열 마리 먼저 잡기」 — 그리기 · 소리. 규칙은 hen_rules.js, 연장은 playkit.js, 소리 · 효과는 fxkit.js (2026-12-28 아강님)
// 놀부 등 뒤에서 보는 추격전: 정해진 길을 흥부와 나란히 달리며 닭 열 마리를 먼저 잡는다. 길이는 m, x 좌우 · y 높이 · z 앞
import { newGame, step, free, near, GOAL, STEP } from './hen_rules.js';
import { makeKit, PAPER, INK, RED, GREEN, GOLD, VH } from './playkit.js';
import { makeStreet, BLD } from './street3d.js';
import { SELL, MIX, FOLK, crowdImgs, crowdName, crowdTall } from './crowd.js';
import { makeSound, makeFx, cloth } from './fxkit.js';
const D = 4, H = 1.95, HY = .41, SHORE = HY * VH, HC = ['#e0a54a', '#6b6470', '#ffffff', '#ffcf3d'];   // 카메라: 놀부 뒤 4m · 높이 2.2m · 지평선
// 길가의 차례(m): [종류, 길이, 그림]. 왼쪽 · 오른쪽 따로, 90m가 한 바퀴. H 집 · S 점포(street/ 그림을 street3d.js가 입체로 세운다) · T 담장과 큰 나무 · R 논(소품) · F 논과 구경꾼. 점포 여섯 채는 36.5m부터 양쪽이 마주 본다
const LP = 90, FX0 = 4.7, shops6 = a => a.map(n => ['S', 5.4, 's_' + n]);
const ROW = [[['H', 8, 'choga2'], ['T', 4], ['H', 7, 'giwa1'], ['F', 10], ['H', 7.5, 'jumak'], ...shops6(['chicken', 'fruit', 'onggi', 'cloth', 'grain', 'fish']), ['H', 7.5, 'nugak'], ['T', 3], ['H', 5.5, 'choga1'], ['R', 5.1]], [['H', 7.5, 'nugak'], ['T', 3.5], ['H', 5.5, 'choga1'], ['R', 9], ['H', 8, 'choga2'], ['T', 3], ...shops6(['cloth', 'grain', 'fish', 'chicken', 'fruit', 'onggi']), ['H', 7, 'giwa1'], ['F', 7.1], ['H', 7, 'jumak']]].map(R => { let z = 0; return R.map(([t, len, n]) => { const q = { t, len, n, z }; z += len; return q; }); });
// 뒷줄(축대 위 큰 집): 집이 이어지는 곳마다 9m 남짓 간격. 논이 트인 곳은 비운다
const BACK = ROW.map((R, s) => { const o = [], N = s ? ['giwa1', 'choga1', 'giwa1', 'giwa1', 'choga1'] : ['giwa1', 'giwa1', 'choga1', 'giwa1', 'giwa1']; for (let z = 1, i = 0; z < LP - 9; z += 9.6) if (!R.some(q => (q.t === 'R' || q.t === 'F') && q.z < z + 8.6 && q.z + q.len > z - .5)) o.push({ z, n: N[i++ % 5], up: 1.4 + (i % 3) * .55 }); return o; });
const TREE = [['s_jang', 8.4, 1.07, .04], ['soseo/s_yeot', 7.6, .93, .06], ['fg_tree', 8, .94, .03]], SMALL = [['haji/s_jang', 2.4, .96, .04], ['s_well', 1.15, .8, .02], ['soman/s_well', 3.6, 1.06, .05], ['hen_stall', 2.2, .96, .02], ['soman/s_yeot', 1.5, 1.25, .04], ['mangjong/s_jang', 3.6, 1.09, .05], ['hen_onggi', 1.7, 1.03, .04], ['s_yeot', 2.1, .96, .03], ['s_straw', 2.7, 1.2, .06], ['s_tavern', 1.7, 1.5, .07], ['soman/s_tavern', 1.7, 1.59, .09]];
// 길 위 큰 것: [그림들, 높이 m, 발 밑 빈 자리]. 사람은 놀라 비켜서고 소는 꿈쩍 않는다
const OB = { cart: [['s_tavern'], 1.55, .06], onggi: [['hen_onggi'], 1.75, .04], yeot: [['hen_yeot'], 2.2, .02], stall: [['hen_stall'], 2.1, .02], cow: [['hen_cow'], 1.45, .03], sack: [['haji/s_straw'], 1.35, .06], man: [['crowd'], 1.66, .01] }, MEN = [11, 23, 13, 20, 24, 27];
const CRY = { man: ['이보게, 앞 좀 보게!', '아이고, 깜짝이야!', '닭이 먼저냐, 내가 먼저냐!'], cow: ['음머어~!'], yeot: ['내 엿! 내 엿판!'], stall: ['떡값 물어내시오!'], onggi: ['아이고, 내 장독!'] };
const EXTRA = [...crowdImgs, 'm_sokuri', 'm_mangtae', 'm_satgat2', 'haji/s_straw', 'ipha/s_straw', ...Object.keys(BLD).map(n => 'street/' + n), 'street/t_dirt', 'street/t_grass', 'street/t_rice', ...TREE, ...SMALL].map(q => Array.isArray(q) ? q[0] : q).filter(n => n.includes('/') || n.startsWith('m_'));
// 이어 잡기(넘어지거나 놓치지 않고): 두 마리째부터 글이 붙는다
const COMBO = ['', '', '연속 두 마리째!', '연속 세 마리째!', '연속 네 마리째!', '연속 다섯 마리째!', '연속 여섯 마리째!', '연속 일곱 마리째!', '연속 여덟 마리째!', '연속 아홉 마리째!', '열 마리 모두 연속!'];
const HOLD = .46, STASH = .66, HAND = [.785, .175];   // 잡은 닭: 치켜든 손에 매달림 → 등 뒤 망태로 → 점수칸으로. HAND = 뛰기 컷(11)에서 오른손 자리(그림 안의 비율)
// 길가 사람 자리(한 바퀴): 점포마다 상인 하나와 손님, 논가의 구경꾼, 집 앞과 나무 밑. z 차례로 번호를 이어 매겨 같은 사람이 가까이 서지 않는다
const SPOT = (() => { const o = [], r = n => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); }; ROW.forEach((R, s) => R.forEach((q, i) => { const e = (dz, x, k) => o.push({ z: q.z + dz, sd: s ? 1 : -1, x, k }), h = r(i + s * 20);
  if (q.t === 'S') { e(.9, 4.5, 'S'); e(2.7 + h * .5, 4.15, 'M'); if (h > .35) e(3.6 + h * .6, 4.4, 'M'); } else if (q.t === 'F') for (let j = 0; j < 5; j++) e(1.2 + j * 1.15, 4.3 + (j & 1) * .5, 'M'); else if (q.t === 'H') { e(q.len * (.3 + h * .3), 4.25, 'M'); if (h > .5) e(q.len * .3 + 1.6 + h, 4.35, 'M'); } else e(q.len * .75, 3.95, 'M'); }));
  o.sort((a, b) => a.z - b.z); let a = 0, b = 0; for (const p of o) p.i = p.k === 'S' ? a++ : b++; o.S = a; o.M = b; return o; })();
const pick = a => a[Math.random() * a.length | 0], hash = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
export function makeHen(c) {
  const { ctx: g0, IMG } = c, K = makeKit(c), { tx, rr, cl, R } = K; let g = g0;
  let far = 88, G = newGame(), scene = 'intro', overT = 0, acc = 0, slow = 0, quiet = false, note = 0, cnt = 0, fps = 60, cam = { x: 0, z: -4, fov: 1 }, bub = {}, loaded = false, hold = null, stamp = null, flash = 0, combo = 0, saidAt = -99, flyTo = [], pulse = {};
  const AU = () => c.AU() || {}, SQ = makeSound(() => AU().ctx, { dir: 'assets/snd/', out: () => AU().fx, mute: () => AU().muted, ones: ['sfx_boing'] }), sfx = (k, o) => SQ.play(k, o), snd = (k, v = 1, r = 1, d = 0) => c.sfx(k, { vol: v, rate: r, delay: d });
  const ghostCv = document.createElement('canvas'), g2 = ghostCv.getContext('2d');
  K.labels = { a: '잡기', b: '뛰기', run: ' ' }; let go = 0, waitSay = 0, back = 0;
  // 왼손 위 = 질주, 아래 = 살금. 좌우로 밀다가 실수로 먹지 않게 반 넘게 밀어야 켜지고, 조금 놓아야 꺼진다
  const gear = z => { const u = -z; go = go > 0 ? (u > .4 ? 1 : 0) : go < 0 ? (u < -.4 ? -1 : 0) : u > .58 ? 1 : u < -.58 ? -1 : 0; return go; };
  // 길은 앞으로 갈수록 좌우로 굽는다
  const P = (x, y, z) => { const d = Math.max(.25, z - cam.z), s = 785 * cam.fov / d, b = Math.sin((cam.z + 40) * .012) * 1.1, dd = Math.min(d, 60); return [K.VW / 2 + (x - cam.x) * s + b * (dd - D) * (dd - D) * .27, SHORE + (H - y) * s, s, d]; };
  const FX = makeFx(g0, P, 'assets/img/'), z0 = () => cam.z + .9;
  const say = (id, s, t = 1.3) => { bub[id] = { s, t }; c.sfx('say:' + s); }, pp = (t, col = '#fff', s = 50, life = 1) => K.say(t, { c: col, s, life, y: 214 + (K.pop.length % 2) * 52 });
  const vib = v => c.vib && c.vib(v);
  const ell = (x, y, w, h, f, l, lw = 3) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, w), Math.max(.1, h), 0, 0, 7); if (f) { g.fillStyle = f; g.fill(); } if (l) { g.strokeStyle = l; g.lineWidth = lw; g.stroke(); } };
  const shd = (x, z, w, a = .3) => { const [q, y, s] = P(x, 0, z); g.fillStyle = `rgba(38,24,10,${a})`; g.beginPath(); g.ellipse(q, y, w * s, w * s * .26, 0, 0, 7); g.fill(); };
  // 반 · 반의반 · 반의반의반 크기 사본: 멀리 있는 것은 작은 사본으로 그려 가볍고 자글거리지 않게
  const MIP = new Map(); const mip = (im, w) => { let L = MIP.get(im); if (!L) MIP.set(im, L = [im]); let i = 0; const m = g.getTransform(), px = w * (Math.hypot(m.a, m.b) || 1) * 1.1; while (i < 3 && im.width / (2 << i) >= px) { i++; if (!L[i]) { const p = L[i - 1], k = document.createElement('canvas'); k.width = Math.max(1, Math.round(p.width / 2)); k.height = Math.max(1, Math.round(p.height / 2)); const q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(p, 0, 0, k.width, k.height); L[i] = k; } } return L[i]; };
  // 그림을 발 자리에 세운다: 높이 h(m), base = 그림 아래쪽 빈 자리의 비율
  const put = (n, x, y, z, h, base = 0, face = 1, rot = 0) => { const im = typeof n === 'string' ? IMG[n] : n; if (!im || !im.width) return false; const [a, b, s] = P(x, y, z), hh = h * s, w = im.width * hh / im.height; if (!rot && (a - w / 2 > K.VW + 30 || a + w / 2 < -30)) return true; g.save(); g.translate(a, b + hh * base); if (rot) { g.translate(0, -hh / 2); g.rotate(rot); g.translate(0, hh / 2); } g.scale(face, 1); g.drawImage(mip(im, w), -w / 2, -hh, w, hh); g.restore(); return true; };
  const quad = (x0, x1, a, b, col) => { const A = P(x0, 0, a), B = P(x1, 0, a), Q = P(x1, 0, b), E = P(x0, 0, b); g.fillStyle = col; g.beginPath(); g.moveTo(A[0], A[1] + 1); g.lineTo(B[0], B[1] + 1); g.lineTo(Q[0], Q[1] - 1); g.lineTo(E[0], E[1] - 1); g.fill(); };

  // ---------- 땅 · 하늘 ----------
  // 먼 풍경: 메인 메뉴 배경(hub)의 위쪽 — 박 넝쿨 뒷산 · 정자 · 기와집 · 논 · 먼 산. 좌우는 거울처럼 이어 붙이고, 하늘은 대서 배경에서 가져온다. 한 번만 만들어 둔다
  let SKY = null; function sky() {
    const im = IMG.hub, up = IMG.bg1; if (!im || !im.width) return null; if (SKY && SKY.src === im) return SKY; const k = document.createElement('canvas'), sc = .7, ch = 408, hw = Math.round(im.width * sc), hh = Math.round(ch * sc), L = 520, h = Math.round(SHORE + 34); k.width = hw + L * 2; k.height = h; const q = k.getContext('2d'), y = h - hh;
    const far = document.createElement('canvas'), f = far.getContext('2d'); far.width = k.width; far.height = hh; f.drawImage(im, 0, 0, im.width, ch, L, 0, hw, hh); f.save(); f.scale(-1, 1); f.drawImage(im, 0, 0, L / sc, ch, -L, 0, L, hh); f.restore(); f.save(); f.translate(L + hw, 0); f.scale(-1, 1); f.drawImage(im, im.width - L / sc, 0, L / sc, ch, -L, 0, L, hh); f.restore();
    q.fillStyle = '#a9d3ef'; q.fillRect(0, 0, k.width, h); if (up && up.width) q.drawImage(up, 0, 0, up.width, 200, 0, 0, k.width, Math.max(60, y + 60)); f.globalCompositeOperation = 'destination-out'; const e = f.createLinearGradient(0, 0, 0, 26); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = e; f.fillRect(0, 0, far.width, 26); q.drawImage(far, 0, y);
    const z = q.createLinearGradient(0, y, 0, h); z.addColorStop(0, 'rgba(205,228,242,0)'); z.addColorStop(.2, 'rgba(205,228,242,.2)'); z.addColorStop(.75, 'rgba(214,232,226,.2)'); z.addColorStop(1, 'rgba(126,166,74,.95)'); q.fillStyle = z; q.fillRect(0, y, k.width, hh); k.mid = L + 1330 * sc; k.src = im; return (SKY = k); }
  // 길가의 모든 것(땅 · 집 · 논 · 담 · 나무)은 street3d.js가 한 장에 그린다. WebGL2가 없는 폰은 단색 땅에 집 그림을 세우는 것으로 대신한다
  let ST, stOk = false, lod = 1, slowT = 0; const seg = (z, sd) => { const u = ((z % LP) + LP) % LP, R = ROW[sd > 0 ? 1 : 0]; return R.find(q => u < q.z + q.len) || R[R.length - 1]; }, open = q => q.t === 'R' || q.t === 'F', wideAt = (z, sd) => open(seg(z, sd)) ? 3.9 : 5.4;
  const edge = z => { const s = seg(z, -1), r = seg(z, 1), m = (z, sd) => (wideAt(z - 1.5, sd) + wideAt(z, sd) + wideAt(z + 1.5, sd)) / 3; return [m(z, -1), m(z, 1), s.t === 'S' ? 1.5 : s.t === 'H' ? 2 : s.t === 'T' ? .7 : 0, open(s) ? 1 : 4, open(r) ? 1 : 4]; };
  function street() {
    if (ST === undefined) ST = makeStreet(IMG); stOk = false; if (!ST || ST.dead) return; const m = g0.getTransform(), px = Math.min(1.6, Math.hypot(m.a, m.b)) * lod, a = cam.z + .4, b = cam.z + far;
    ST.begin({ VW: K.VW, VH, px, cam, H, SH: SHORE, bend: Math.sin((cam.z + 40) * .012) * 1.1, far, hz: [.78, .87, .9] });
    const n0 = Math.floor(a / LP), n1 = Math.floor(b / LP); for (let n = n1; n >= n0; n--) if (!ST.ground(LP, edge, n * LP)) return; stOk = true; const A = [], B = [], C = [];
    for (let n = n1; n >= n0; n--) for (const s of [0, 1]) { const sd = s ? 1 : -1, z = n * LP;
      for (const q of ROW[s]) { const y = z + q.z, e = y + q.len; if (e < a || y > b) continue; const h = hash(y + s);
        if (open(q)) B.push([e, () => ST.paddy(q.len, 4.2, y, sd, y - cam.z < 60)]); else if (q.t === 'T') { const kind = Math.abs(q.z * 7 + s | 0) % 4; A.push([e, () => ST.box(q.len, 1, 1.5, kind, 0, FX0 + .7, 0, y, sd)]); tree(A, y + q.len * .45, sd, h, C); } else A.push([e, () => ST.house(q.n, FX0, 0, y, sd, q.len / BLD[q.n].L)]);
        if (q.t === 'F') tree(A, e - .8, sd, h, C); }
      for (const q of BACK[s]) { const y = z + q.z, e = y + 9; if (e < a || y > b) continue; B.push([e, () => { ST.box(9, 7, q.up, 2, 1, 10, 0, y, sd); ST.house(q.n, 10.4, q.up - .03, y + .3, sd, 1.22); }]); } }
    for (const l of [C, B, A]) l.sort((p, q) => q[0] - p[0]).forEach(p => p[1]());
  }
  function tree(A, z, sd, h, C) { C.push([z, () => ST.shade(sd * 1.9, z - .4, 4)]); const [im, ht, ar, base] = TREE[h * 3 | 0], near = z - cam.z, al = cl((near - 1.2) / 1.8, 0, 1); if (al > 0) A.push([z, () => ST.bill(im, ht, ar, base, sd * (4.3 + h * .3), 0, z, sd * (im === 's_jang' ? 1 : -1), al)]); }   // 큰 나무는 길섶에 바로 서서 가지가 길 위로 드리운다(2026-12-28 아강님)
  // WebGL2가 없을 때: 집 그림을 길가에 그대로 세운다
  function plain(i, sd, add) { const q = ROW[sd > 0 ? 1 : 0][i], n0 = Math.floor(cam.z / LP); for (const n of [n0, n0 + 1]) { const z = n * LP + q.z; if (!open(q) && q.t !== 'T' && z > cam.z) add(z, () => put('street/' + q.n, sd * (FX0 + q.len / 2), 0, z, BLD[q.n].r, 0, sd > 0 ? -1 : 1), 3); } }
  let DIRT = null; const dirt = () => { if (DIRT) return DIRT; DIRT = []; for (let i = 0; i < 220; i++) DIRT.push({ x: (hash(i) * 2 - 1) * 3.2, z: hash(i + 500) * 44, r: .03 + hash(i + 900) * .09, k: hash(i + 77) }); return DIRT; };
  function ground() {
    const s = sky(); g.fillStyle = '#a9d3ef'; g.fillRect(-60, -60, K.VW + 120, SHORE + 70); if (s) g.drawImage(s, cl(K.VW / 2 + 190 - s.mid - cam.x * 14 - Math.sin(cam.z * .012) * 150, K.VW - s.width + 20, -20), 0);
    street(); const n0 = z0(); if (stOk) { const M = ST.M; g.drawImage(ST.cv, -M, -M, K.VW + M * 2, VH + M * 2); } else { g.fillStyle = '#79a145'; g.fillRect(-60, SHORE, K.VW + 120, VH - SHORE + 60); for (let z = Math.floor(n0 / 3) * 3 + 87; z > n0 - 3; z -= 3) quad(-FX0, FX0, Math.max(z, n0), z + 3, '#cfa96f'); }
    const base = Math.floor(n0 / 44) * 44; for (const u of [base + 44, base]) for (const q of dirt()) { const z = u + q.z; if (z < n0 || z > n0 + 26 || q.k >= .22) continue; const [x, y, s2] = P(q.x, 0, z), r = q.r * s2; if (q.k < .22) { ell(x, y + r * .25, r, r * .4, 'rgba(70,45,20,.35)'); ell(x, y, r * .9, r * .5, '#a99a85'); ell(x - r * .2, y - r * .14, r * .45, r * .2, 'rgba(255,255,255,.35)'); } }
    for (let i = Math.ceil(n0 / .7) + 44; i * .7 >= n0; i--) for (const sd of [-1, 1]) { if ((i * .7 - n0 > 9 && i & 1) || !open(seg(i * .7, sd))) continue; const h = hash(i * 2 + (sd > 0 ? 1 : 0)), x = sd * (3.8 + h * h * 1.5), z = i * .7; tuft(x, z, .16 + h * .2, h); }
  }
  function tuft(x, z, h, k) { const [a, b, s] = P(x, 0, z); if (a < -60 || a > K.VW + 60 || s < 16) return; const w = h * s; g.lineCap = 'round'; g.lineWidth = Math.max(1, w * .13); for (let i = -2; i <= 2; i++) { g.strokeStyle = i & 1 ? '#4f7a26' : '#8db84a'; g.beginPath(); g.moveTo(a + i * w * .14, b); g.quadraticCurveTo(a + i * w * .2, b - w * .6, a + i * w * .42 + Math.sin(K.T * 2 + k * 9) * w * .08, b - w * (1 - Math.abs(i) * .17)); g.stroke(); } if (k > .82) { g.fillStyle = k > .91 ? '#fff' : '#ffd84d'; g.beginPath(); g.arc(a, b - w * 1.05, w * .13, 0, 7); g.fill(); } }
  // 길가의 작은 것: 점포 앞 손님 · 논가의 구경꾼 · 소품
  // 굽은 길에서 앞 건물에 가려진 먼 것은 그리지 않는다
  const hid = (x, z) => { const q = P(x, 0, z)[0]; for (let y = cam.z + 2; y < z - 2; y += 2.5) if ((!open(seg(y, 1)) && P(FX0, 0, y)[0] < q) || (!open(seg(y, -1)) && P(-FX0, 0, y)[0] > q)) return true; return false; };
  function side(add0) { const add = (z, f, t, x) => { if (!hid(x, z)) add0(z, f, t); }, n0 = Math.floor(cam.z / LP); for (const n of [n0, n0 + 1]) for (const p of SPOT) { const z = n * LP + p.z, x = p.x * p.sd, L = p.k === 'S' ? SELL : MIX; if (z > cam.z + 1.2 && z < cam.z + (FX.q < .6 ? 38 : 62) && z > 3) add(z, () => folk(L[(p.i + n * SPOT[p.k]) % L.length], x, z, p.i, p.sd), 3, x); }
    for (const n of [n0, n0 + 1]) for (const s of [0, 1]) { const sd = s ? 1 : -1; for (const q of ROW[s]) { const z = n * LP + q.z, h = hash(z + s * 3), u = Math.round(q.z) + s * 3 + n; if (z + q.len < cam.z || z > cam.z + 60 || z < 2) continue;
    if (q.t === 'R') { const [im, ht, ar, base] = SMALL[Math.abs(u + (h * 9 | 0)) % SMALL.length], x = sd * (4.2 + ht * ar / 2), y = z + q.len * .5; add(y, () => { shd(x, y, ht * ar * .3, .26); put(im, x, 0, y, ht, base, sd > 0 ? -1 : 1); }, 3, x); }
    else if (q.t === 'H' && /choga|giwa/.test(q.n) && z - cam.z > 14) add(z + 1.2, () => smoke(sd * (FX0 + 3), BLD[q.n].r * .95, z + 1.2, h), 3, sd * FX0); } } }
let PUFF = null; function smoke(x, y, z, h) { if (!PUFF) { PUFF = document.createElement('canvas'); PUFF.width = PUFF.height = 64; const q = PUFF.getContext('2d'), e = q.createRadialGradient(32, 32, 0, 32, 32, 32); e.addColorStop(0, 'rgba(255,255,255,.8)'); e.addColorStop(.5, 'rgba(250,250,252,.42)'); e.addColorStop(1, 'rgba(250,250,252,0)'); q.fillStyle = e; q.fillRect(0, 0, 64, 64); } const [a, b, s] = P(x, y, z), m = g.globalAlpha; for (let i = 0; i < 9; i++) { const k = (K.T * .14 + i / 9 + h) % 1, r = (.22 + k * .75) * s; g.globalAlpha = m * .5 * Math.sin(k * 3.14); g.drawImage(PUFF, a + (Math.sin(k * 5 + h * 9) * .2 + k * k * 1.6) * s - r, b - k * 3.2 * s - r, r * 2, r * 2); } g.globalAlpha = m; }   // 굴뚝 연기
  // 마을 사람: 시트 6칸을 저마다 다른 빠르기로 돌린다. 내가 다가오면 신이 나서 빨라진다
  function folk(id, x, z, n, sd, y = 0, rot = 0) { const im = IMG[crowdName(id)]; shd(x, z, .32, .28); if (!im || !im.width) return; const near = Math.abs(z - G.me.z) < 12, f = Math.floor(K.T * (near ? 8 : 5.5) * (.85 + hash(n + id) * .4) + n * 2.3) % 6, [a, b, s] = P(x, y, z), k = crowdTall(id) * s / 234, w = 256 * k, h = 296 * k; if (a + w / 2 < -20 || a - w / 2 > K.VW + 20) return; const src = mip(im, w * 6), cw = src.width / 6; g.save(); g.translate(a, b + 6 * k); g.rotate(rot); g.scale(sd > 0 ? -1 : 1, 1); g.drawImage(src, f * cw, 0, cw, src.height, -w / 2, -h, w, h); g.restore(); }

  // ---------- 사람 · 닭 (뒷모습 그림이 있으면 그것, 없으면 코드로 그린 것) ----------
  const limb = (x0, y0, x1, y1, w, col) => { g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w + 5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  // 컷 이름: hen_n_* 놀부 · hen_h_* 흥부. 0~5 달리기, 6 몸 날리기, 7 엎어짐, 8 · 9 구르기, 10 비틀, 11 뛰기
  function cutOf(p) { if (p.held && p.held.t < HOLD) return 11; if (p.st === 'dive') return 6; if (p.st === 'flat') return 7; if (p.st === 'fall') return p.t < .62 ? 8 + (p.t * 9 | 0) % 2 : 7; if (p.st === 'trip') return 10; if (p.y > .05) return 11; return Math.floor(p.z * 1.75 / (Math.PI * 2) * 6) % 6; }
  function runner(p) {
    const me = p === G.me, hm = me ? 1.86 : 1.77; shd(p.x, p.z, me ? .55 : .42);
    const H1 = p.held, up = H1 && H1.t < HOLD, [a, b, s0] = P(p.x, p.y + (!up ? 0 : G.over ? .32 * Math.abs(Math.sin(overT * 5.5 + .8)) : .3 * Math.sin(Math.PI * Math.min(1, H1.t / HOLD))), p.z), sq = p.sq || 0;
    // 그림의 서 있는 키는 400, 발 줄은 높이의 .915. 아직 없는 동작은 달리기 컷을 기울이고 눌러 대신한다
    const ck = cutOf(p), pre = `hen_${me ? 'n' : 'h'}_`, own = IMG[pre + ck], im = own || IMG[pre + 2];
    if (im && im.width) { const h = hm * s0 * im.height / 400 * (own && ck > 5 ? 1.1 : 1), w = im.width * h / im.height; let rot = p.vx * .03 + (p.st === 'trip' ? Math.sin(p.t * 20) * .1 : 0), sy = 1; g.save(); g.translate(a, b); if (own && p.st === 'fall' && p.t < .62) g.translate(0, -.45 * s0 * Math.sin(p.t / .62 * 3.14)); if (!own) { if (p.st === 'flat') sy = .5; if (p.st === 'dive') sy = .8; if (p.st === 'fall') { const k = Math.min(1, p.t / .62); g.translate(0, -.5 * s0 * Math.sin(k * 3.14) - .8 * s0); g.rotate(k * 6.28); g.translate(0, .8 * s0); if (k >= 1) sy = .5; } } g.rotate(rot); g.scale(1 + sq * .16, sy * (1 - sq * .16)); g.drawImage(im, -w / 2, -h * .915, w, h);
      if (up) { const hx = (HAND[0] - .5) * w, hy = (HAND[1] - .915) * h; dangle(H1, hx, hy, s0); g.beginPath(); g.rect(hx - .075 * w, hy - .09 * h, .15 * w, .11 * h); g.clip(); g.drawImage(im, -w / 2, -h * .915, w, h); }   // 손을 한 번 더 그려 닭 다리를 쥔 것처럼
      g.restore(); }
    else figure(p, a, b, s0, me);
    if (H1 && !up && me) stash(H1, a, b, s0);
    if (p.blind > 0 && (!me || p.mask !== 'cloth')) { const y = b - 1.52 * s0; prop(p.mask, a, y, s0 * 1.05, Math.sin(K.T * 11) * .12); }
    if (p.st === 'fall' && p.t > .5) for (let i = 0; i < 3; i++) { const q = K.T * 5 + i * 2.1; tx('★', a + Math.cos(q) * .45 * s0, b - .95 * s0 + Math.sin(q) * .12 * s0, .2 * s0, GOLD, 'center', undefined, INK); }
  }
  // 손에 거꾸로 매달려 버둥거리는 닭 · 등 뒤 망태로 쏙
  function dangle(q, x, y, s) { const im = IMG.hen_hen && hue(IMG.hen_hen, q.kind); if (!im || !im.width) return; const w = 1.2 * s * (q.kind === 3 ? 1.25 : 1), cw = im.width / 6; g.save(); g.translate(x, y); g.rotate(Math.PI + Math.sin(K.T * 17) * .2); g.scale(1 + Math.sin(K.T * 34) * .06, 1); g.drawImage(im, 5 * cw, 0, cw, im.height, -w / 2, -w * .88, w, w); g.restore(); }
  function stash(q, a, b, s) {
    const k = cl((q.t - HOLD) / (STASH - HOLD), 0, 1), out = cl((q.t - STASH - .16) / .12, 0, 1), bw = .74 * s * cl(k * 3, .3, 1), im = IMG.m_mangtae, bh = bw * 176 / 161, y = b - .56 * s, pl = q.t > STASH ? Math.sin(cl((q.t - STASH) / .16, 0, 1) * Math.PI) : 0;
    if (im && im.width) { g.save(); g.globalAlpha *= 1 - out; g.translate(a, y); g.scale(1 + pl * .2, 1 - pl * .18); g.drawImage(im, -bw / 2, -bh, bw, bh); g.restore(); }
    if (k < 1) { g.save(); g.translate(a + .56 * s * (1 - k), b - (1.95 - .75 * k + .5 * Math.sin(k * Math.PI)) * s); g.scale(1 - k * .55, 1 - k * .55); dangle(q, 0, 0, s); g.restore(); }
  }
  // 잡은 닭이 점수칸으로 날아간다. 칸은 닭이 닿을 때 찬다
  const HX = me => K.VW / 2 + (me ? -332 : 332), slot = (me, i) => [HX(me) + (me ? 1 : -1) * (9 + i * 24), 142], shown = p => p === G.me ? Math.max(0, p.n - flyTo.length - (p.held && !p.held.sent ? 1 : 0)) : p.n;
  function send(p) { const q = p.held; if (!q || q.sent) return; q.sent = true; if (p !== G.me) return; const [x, y, s] = P(p.x, 1.05, p.z); flyTo.push({ t: 0, x, y: Math.min(y, VH - 150), kind: q.kind }); }
  function letGo(p, lose) { if (!p.held) return; if (lose) p.held.sent = true; else send(p); p.held = null; }
  function mark(s, col, size, sub) { stamp = { s, col, size, sub, t: 0, life: sub ? 1 : .85 }; }
  function drawStamp() { if (!stamp) return; const q = stamp, u = cl(q.t / .1, 0, 1), z = q.size * (1.4 - .4 * u), y = (K.pop.length ? 322 : 226) - (q.t > .6 ? (q.t - .6) * 40 : 0); g.globalAlpha = cl((q.life - q.t) * 5, 0, 1) * (.35 + .65 * u); K.F(z, 'NB'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const [c1, w] of [[INK, .15], [q.col, .03]]) { g.strokeStyle = c1; g.lineWidth = z * w; g.strokeText(q.s, K.VW / 2, y); } g.fillStyle = q.col; g.fillText(q.s, K.VW / 2, y); if (q.sub && u >= 1) tx(q.sub, K.VW / 2, y + q.size * .62, 38, '#fff', 'center', undefined, RED); g.globalAlpha = 1; }
  function names(p) {                                                           // 이름과 말풍선은 맨 위에 그려 갓이나 나무에 가리지 않게
    const me = p === G.me, [a, b, s0, d] = P(p.x, p.y, p.z); if (!me && d < 2.4) return;
    const q = bub[p.id], on = scene !== 'count' && q && q.t > 0 && (me || !(bub.me && bub.me.t > 0)); if (!me) tx('흥부', a, b - 2 * s0, 24, '#fff', 'center', undefined, INK);
    if (on && me && (stamp || (scene === 'end' && p.held))) { K.F(22); K.bubble(q.s, a - .5 * s0 - g.measureText(q.s).width / 2 - 30, 372, 1); } else if (on) K.bubble(q.s, a, Math.max(K.pop.length ? 316 : 262, b - (me ? 2.12 : 2 ) * s0 - (me ? 0 : 38)), 1);
  }
  function figure(p, a, b, s, me) {
    const fat = me ? .82 : .5, top = me ? '#3f8f6b' : '#a39582', leg = me ? '#e6d3a8' : '#8f8271', ph = p.z * 1.75, run = p.st === 'run' || p.st === 'up' || p.st === 'trip', L = Math.max(1.5, s * .02); g.save(); g.translate(a, b); let rot = p.vx * .035, sy = 1;
    if (p.st === 'dive') sy = .72; if (p.st === 'flat') sy = .45; if (p.st === 'fall') { const k = Math.min(1, p.t / .62); g.translate(0, -.5 * s * Math.sin(k * 3.14) - .45 * s); g.rotate(k * 6.3); g.translate(0, .45 * s); sy = .7; } g.rotate(rot); g.scale(1 + (p.sq || 0) * .28, sy * (1 - (p.sq || 0) * .3));
    const sw = run ? Math.sin(ph) : .6; for (const q of [-1, 1]) { const u = sw * q; limb(q * fat * .24 * s, -.62 * s, q * fat * .26 * s, -(.1 + Math.max(0, u) * .34) * s, .17 * s, leg); limb(q * fat * .46 * s, -1.12 * s, q * (fat * .5 + .17) * s, -(.8 - u * .2) * s, .15 * s, top); }
    rr(-fat * s / 2, -1.28 * s, fat * s, .74 * s, .22 * s, top, INK, L); ell(0, -1.44 * s, .2 * s, .2 * s, '#f0d3b0', INK, L); if (me) { ell(0, -1.52 * s, .44 * s, .1 * s, '#26211d'); rr(-.17 * s, -1.84 * s, .34 * s, .33 * s, .05 * s, '#26211d'); } else ell(0, -1.66 * s, .08 * s, .08 * s, '#26211d'); g.restore();
  }
  const TINT = {}; function hue(im, k) { if (k === 0) return im; const id = k; if (TINT[id] && TINT[id].src === im) return TINT[id]; const q = document.createElement('canvas'); q.width = im.width; q.height = im.height; const t = q.getContext('2d'); t.filter = ['', 'grayscale(.9) brightness(.62)', 'grayscale(1) brightness(1.75) contrast(.8)', 'saturate(1.6) brightness(1.25)'][k]; t.drawImage(im, 0, 0); q.src = im; return (TINT[id] = q); }
  function hen(h, hot) {
    const big = h.kind === 3, bob = Math.abs(Math.sin(h.t * 15)) * .05; shd(h.x, h.z, big ? .42 : .3); if (hot) { const [x, y, q] = P(h.x, 0, h.z); g.strokeStyle = RED; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, (.62 + Math.sin(K.T * 14) * .05) * q, .2 * q, 0, 0, 7); g.stroke(); }
    const [a, b, s0] = P(h.x, h.y + bob, h.z), s = s0 * (big ? 1.35 : 1), air = h.y > 0 || h.sig > 0, back = h.st === 'back' || (h.sig > 0 && h.kind === 2), sheet = IMG.hen_hen;
    // hen_hen: 6칸 — 0~2 뒤에서 본 달리기 · 3 날갯짓 · 4 돌아보기 · 5 마주 보고 달려옴
    if (sheet && sheet.width) { const im = hue(sheet, h.kind), f = back ? 5 : h.tease > 0 && !(h.sig > 0) ? 4 : h.sig > 0 ? 4 - (h.t * 12 & 1) : h.y > 0 ? 3 : [0, 1, 2, 1][Math.floor(h.t * 14) % 4], cw = im.width / 6, w = 1.4 * s; g.drawImage(im, f * cw, 0, cw, im.height, a - w / 2, b - w * .888, w, w); }
    else { const L = Math.max(1.5, s * .025), col = HC[h.kind], w = air ? Math.sin(h.t * 40) * .16 : .02; g.strokeStyle = '#d98a2b'; g.lineWidth = Math.max(2, .05 * s); g.beginPath(); g.moveTo(a - .1 * s, b - .16 * s); g.lineTo(a - .1 * s, b); g.moveTo(a + .1 * s, b - .16 * s); g.lineTo(a + .1 * s, b); g.stroke(); for (const q of [-1, 1]) ell(a + q * (.27 + Math.abs(w) * .7) * s, b - (.38 + w) * s, .17 * s, .1 * s, col, INK, L); ell(a, b - .36 * s, .27 * s, .25 * s, col, INK, L); ell(a, b - .67 * s, .135 * s, .135 * s, col, INK, L); ell(a, b - .82 * s, .06 * s, .06 * s, RED); }
    if (h.sig > 0) { const m = h.kind === 1 ? '↑' : h.kind === 2 ? '↓' : h.dir > 0 ? '→' : '←'; tx(m, a + (h.kind === 0 || big ? h.dir * .55 : 0) * s, b - 1.12 * s, cl(.42 * s, 28, 60), '#fff', 'center', undefined, RED); } else if (big) tx('왕', a, b - 1.14 * s, cl(.3 * s, 24, 44), GOLD, 'center', undefined, INK);
  }
  // 날아다니는 것 · 얼굴에 덮이는 것: hen_prop 6칸 — 0 빨래 · 1 낮은 울타리 · 2 통나무 · 3 맷돌 · 4~5 장닭 달리기. 소쿠리 · 삿갓 · 짚가리 · 장독 · 수레 · 참외는 게임에 있는 그림
  const cell = (n, f, N, x, y, w, rot = 0, ax = .5, ay = .5, sy = 1) => { const im = IMG[n]; if (!im || !im.width) return false; const cw = im.width / N, h = w * im.height / cw; g.save(); g.translate(x, y); g.rotate(rot); g.scale(1, sy); g.drawImage(im, f * cw, 0, cw, im.height, -w * ax, -h * ay, w, h); g.restore(); return true; };
  function prop(k, x, y, s, rot) { if (k === 'cloth' ? cell('hen_prop', 0, 6, x, y, s * 1.15, rot) : cell(k === 'hat' ? 'm_satgat2' : 'm_sokuri', 0, 1, x, y, s * .85, rot)) return; g.save(); g.translate(x, y); g.rotate(rot); k === 'cloth' ? rr(-.42 * s, -.32 * s, .84 * s, .64 * s, .08 * s, '#fdfdfd', INK, 3) : ell(0, 0, .38 * s, .3 * s, k === 'hat' ? '#d9b35f' : '#c79a56', INK, 3); g.restore(); }
  function obstacle(o) {
    const k = o.hit ? cl((G.t - o.ht) * 2.6, 0, 1) : 0, sd = o.x > 0 ? 1 : -1; if (o.low) {
      const x = o.x + k * sd * 1.6, y = k * .9; g.save(); g.globalAlpha *= 1 - k; shd(o.x, o.z, 1, .26 * (1 - k)); const [a, b, s] = P(x, y, o.z);
      if (o.k === 'log') cell('hen_prop', 2, 6, a, b, 2.3 * s, k * 1.5, .5, .685, .78); else for (const q of [1, -1]) put(o.k === 'rock' ? 'hen_rock' : 'ipha/s_straw', x + q * .5, y, o.z + q * .1, o.k === 'rock' ? (q > 0 ? .72 : .6) : .78, .06, q, k * q);
      g.restore(); return; }
    const [L, h, base] = OB[o.k] || OB.cart, im = L[(o.v * L.length) | 0], stay = o.k === 'cow', man = o.k === 'man', near = o.z - G.me.z, fear = man && !o.hit && near < 9 ? Math.abs(Math.sin(K.T * 13)) * .14 : 0, hop = man ? Math.sin(k * 3.14) * .5 : 0;
    const x = o.x + (stay ? 0 : man ? k * sd * 1.3 : k * sd * 1.5), y = man ? hop + fear : stay ? Math.abs(Math.sin(k * 9)) * .08 * (1 - k) : k * .9; g.save(); if (!stay && !man) g.globalAlpha *= 1 - k; shd(x, o.z, man ? .36 : .8, .28 * (stay || man ? 1 : 1 - k)); if (man) folk(MEN[(o.v * MEN.length) | 0], x, o.z, 1, o.x, y, Math.sin(K.T * 30) * .05 * (o.hit ? 1 - k : 0)); else put(im, x, y, o.z, h, base, o.x > 0 ? -1 : 1, man || stay ? Math.sin(K.T * 30) * .05 * (o.hit ? 1 - k : 0) : k * sd); g.restore();
  }
  function rooster(q) { const [x, y, s] = P(q.x, Math.abs(Math.sin(K.T * 16)) * .12, q.z); shd(q.x, q.z, .5); if (cell('hen_prop', 4 + Math.floor(K.T * 12) % 2, 6, x, y, 1.55 * s, 0, .5, .885)) return; for (const k of [-1, 0, 1]) limb(x + k * .08 * s, y - .5 * s, x + k * .3 * s, y - 1.15 * s, .1 * s, '#2f6b58'); ell(x, y - .46 * s, .38 * s, .36 * s, '#b5321f', INK, 3); ell(x, y - .95 * s, .18 * s, .18 * s, '#d9782d', INK, 3); ell(x, y - 1.17 * s, .1 * s, .1 * s, RED, INK, 2); }
  function puddle(q) { const u = cl(q.t * 1.6, .15, 1), z = q.z; if (z < z0() + .3) return; const [x, y, s] = P(q.x, 0, z), w = q.w * u * s; ell(x, y, w, q.d * .5 * 785 * H / ((z - cam.z) ** 2), '#2f190d'); ell(x - w * .12, y - 2, w * .84, q.d * .36 * 785 * H / ((z - cam.z) ** 2), '#4a2714'); ell(x - w * .35, y - 3, w * .2, q.d * .06 * 785 * H / ((z - cam.z) ** 2), 'rgba(255,225,180,.6)'); }
  function ghost(f, a) { const cv = g0.canvas; if (ghostCv.width !== cv.width || ghostCv.height !== cv.height) { ghostCv.width = cv.width; ghostCv.height = cv.height; } g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, cv.width, cv.height); g2.setTransform(g0.getTransform()); g = g2; f(); g = g0; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(ghostCv, 0, 0); g.restore(); }

  function world() {
    ground(); const L = [], a = cam.z + .8, z1 = cam.z + far, add = (z, f, t) => { if (z > a - (t === 4 ? 1.4 : 0) && z < z1) L.push([z, f, t]); }, me = G.me;
    side(add); if (!stOk) for (const sd of [-1, 1]) ROW[0].forEach((_, i) => ROW[sd > 0 ? 1 : 0][i] && plain(i, sd, add));
    for (const q of G.pud) { puddle(q); add(q.z + .8, () => put('s_well', q.side * 3.3, 0, q.z + .8, 1.15, .02, 1, q.side * -1.45)); } FX.ground(z0());
    const far2 = o => o.z - cam.z > 14 && hid(o.x || .1, o.z); for (const o of G.obs) far2(o) || add(o.z, () => obstacle(o)); const hot = scene === 'play' && free(me) ? near(G, me, 2.5, 1.35) : null; for (const h of G.hens) far2(h) || add(h.z, () => hen(h, h === hot));
    for (const m of G.mel) add(m.z, () => { shd(m.x, m.z, .3); put('ic_b', m.x, 0, m.z, .62, 0, 1, m.rot); });
    if (G.cart) add(G.cart.z, () => put('s_tavern', G.cart.x, 0, G.cart.z, 1.6, .07, G.cart.s, G.cart.s * cl((G.t - G.cart.t) * 2, 0, 1) * .9));
    for (const f of G.fly) add(f.z, () => { shd(f.x, f.z, .35); const [x, y, s] = P(f.x, f.y, f.z); prop(f.k, x, y, s, f.rot); });
    add(me.z, () => runner(me)); add(G.foe.z, () => runner(G.foe), 2); const k = G.cock; if (k && k.wait <= 0) add(k.z, () => rooster(k)); for (const e of FX.L) add(e.k === 'dust' ? e.z - .05 : e.z, () => FX.draw(e), 1);
    L.sort((p, q) => q[0] - p[0]); for (const [z, f, t] of L) { g.globalAlpha = 1; if (z >= me.z - .15 || t === 1) f(); else if (t === 2) ghost(f, .5); else if (t === 4 || z > cam.z + (t === 3 ? 1.2 : 1.9)) f(); } g.globalAlpha = 1;   // 나를 지나 뒤로 처진 것: 흥부는 비치게, 코앞은 그리지 않는다
    if (!quiet) { for (const o of G.obs) if (o.hit && o.cry && G.t - o.ht < 1.3 && o.z > cam.z + 2) { const [x, y, q] = P(o.x, OB[o.k] ? OB[o.k][1] + .25 : 1, o.z); const mx = P(G.me.x, 0, G.me.z)[0], side2 = x >= mx ? 1 : -1; K.bubble(o.cry, cl(side2 * Math.max(230, Math.abs(x - mx)) + mx, 150, K.VW - 150), Math.max(372, y), 1); } for (const h of G.hens) if (h.tease > 0 && !(G.foe.z < h.z && Math.abs(G.foe.x - h.x) < .8)) { const [x, y, q] = P(h.x, 1.2, h.z); K.bubble('꼬꼬?', x, Math.max(330, y), 1); } names(G.foe); names(me); }
    if (me.v > 8.4 || me.dash) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; for (let i = 0; i < 14; i++) { const q = i / 14 * 6.28 + hash(i + (K.T * 14 | 0)) * .3, r = K.VW * .42 + hash(i * 3) * 90; g.beginPath(); g.moveTo(K.VW / 2 + Math.cos(q) * r, VH / 2 + Math.sin(q) * r * .62); g.lineTo(K.VW / 2 + Math.cos(q) * r * 1.35, VH / 2 + Math.sin(q) * r * .84); g.stroke(); } }
    if (me.blind > 0 && me.mask === 'cloth') cloth(g, K.VW, VH, me.blind, K.T);
    if (k && k.wait > 0 && !quiet) { const [x] = P(k.x, 0, Math.max(k.T.z, cam.z + 2)); g.globalAlpha = .6 + Math.sin(K.T * 18) * .3; g.fillStyle = RED; g.beginPath(); g.moveTo(x - 70, VH + 4); g.lineTo(x, VH - 84); g.lineTo(x + 70, VH + 4); g.fill(); g.globalAlpha = 1; tx(k.T === me ? '장닭! 옆으로 피해!' : '장닭이 흥부를 노린다', K.VW / 2, VH - 112, 34, '#fff', 'center', undefined, RED); }
  }
  function hud() {
    const cx = K.VW / 2, y = 128, t = Math.ceil(G.clock), row = (p, x, d, n, col) => { tx(n, x, y - 13, 23, col, d > 0 ? 'left' : 'right'); const m = shown(p), u = cl((pulse[p.id] || 0) / .4, 0, 1); tx(m, x + d * 268, y + 1, 36 * (1 + u * .45), m >= 8 || u > 0 ? GOLD : '#fff'); for (let i = 0; i < GOAL; i++) { const o = u > 0 && i === m - 1; ell(x + d * (9 + i * 24), y + 14, 8.5 * (o ? 1 + u : 1), 8.5 * (o ? 1 + u : 1), o ? '#fff6c8' : i < m ? col : 'rgba(255,255,255,.2)', o ? GOLD : PAPER, o ? 4 : 1.5); } };
    rr(cx - 362, y - 33, 724, 66, 33, 'rgba(42,28,18,.88)', GOLD, 3); row(G.me, cx - 332, 1, '놀부(나)', '#9be0b8'); row(G.foe, cx + 332, -1, '흥부', '#ffc49a'); tx(G.extra ? '한 마리!' : t, cx, y + 1, G.extra ? 24 : 38, t <= 10 ? '#ff9b7a' : '#fff');
    if (note > 0 && !K.pop.length && !stamp) { const s = note > 8 ? '빨간 동그라미가 뜨면 [잡기]' : note > 4 ? '왼손을 위로 밀면 빨리, 아래로 당기면 천천히' : '돌부리와 통나무, 볏단은 [뛰기]로 넘는다'; K.F(25); const w = g.measureText(s).width + 44; rr(cx - w / 2, 172, w, 44, 22, RED); tx(s, cx, 195, 25, '#fff'); } if (c.watch) c.watch('씨암탉 점수', y - 33, 66);
    for (const q of flyTo) { const im = IMG.hen_hen && hue(IMG.hen_hen, q.kind), k = q.t / .42, e = k * k * (3 - 2 * k), [sx, sy] = slot(true, shown(G.me)), w = 120 - 78 * e, X = q.x + (sx - q.x) * e - Math.sin(k * Math.PI) * 90, Y = q.y + (sy - q.y) * e; if (im && im.width) { g.save(); g.translate(X, Y); g.rotate(-k * 6.28); g.drawImage(im, 5 * im.width / 6, 0, im.width / 6, im.height, -w / 2, -w / 2, w, w); g.restore(); } }
  }
  // 왼손 동그라미 둘레 = 남은 숨. 다 쓰면 붉게 깜박이며 다시 찬다
  function breathRing(m) { const [x, y] = K.stick, r = 86; g.save(); g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(42,28,18,.55)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.strokeStyle = m.puff ? (Math.sin(K.T * 16) > 0 ? '#ff6a4d' : '#c0392b') : m.air < .35 ? '#ffb04d' : '#9be0b8'; if (m.air > .01) { g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * m.air); g.stroke(); } g.restore(); tx('▲ 빨리', x, y - 108, m.dash ? 25 : 20, m.dash ? GOLD : m.puff ? '#b9aea0' : '#fff', 'center', undefined, INK); tx('▼ 천천히', x, y + 108, m.slow ? 25 : 20, m.slow ? GOLD : '#fff', 'center', undefined, INK); }
  function draw() {
    g = g0; g.save(); if (K.shake > 0) g.translate(R(-1, 1) * K.shake * 16, R(-1, 1) * K.shake * 12); world(); g.restore();
    if (scene === 'play' && !quiet) { hud(); const m = G.me, low = G.obs.some(o => !o.hit && o.low && o.z - m.z > .3 && o.z - m.z < 3.2 && Math.abs(o.x - m.x) < o.w + .4); const Hn = G.hens.filter(h => h.z < m.z - .3 && h.z > m.z - 4); if (m.slow) for (const h of Hn) { const x = P(h.x, 0, m.z)[0], y = VH - 34 - Math.abs(Math.sin(K.T * 9 + h.id)) * 8; K.bubble('꼬꼬 ▲', x, y, .95); } K.controls({ a: free(m) && !!near(G, m, 2.5, 1.35), b: low }); breathRing(m); } if (flash > 0) { g.globalAlpha = flash / .1 * .3; g.fillStyle = '#fff6dc'; g.fillRect(0, 0, K.VW, VH); g.globalAlpha = 1; } if (!quiet) { K.pops(); if (scene === 'play') drawStamp(); }
    if (scene === 'intro') K.intro('씨암탉 열 마리', '닭장 문이 열렸다! 흥부보다 먼저 열 마리를 잡아라', '왼손 좌우 · 위 빨리 · 아래 천천히 · [잡기] 몸 날리기 · [뛰기] 넘기'); if (scene === 'count') { const n = Math.ceil(cnt - .4); tx(n > 0 ? n : '잡아라!', K.VW / 2, 330, n > 0 ? 150 : 110, '#fff', 'center', undefined, RED); }
    if (scene === 'end' && !quiet) tx(G.win === G.me ? '놀부가 이겼다!' : '흥부가 이겼다!', K.VW / 2, 226, 90, GOLD, 'center', 'NB', INK);
  }

  // ---------- 사건마다 소리와 효과. 내 것은 크게, 흥부 것은 작게 ----------
  function events() {
    for (const e of G.ev) { const p = e.p, me = p === G.me, V = me ? 1 : .42, pr = me ? 3 : 1; switch (e.n) {
      case 'catch': { letGo(p); const kd = e.h.kind; p.held = { t: 0, kind: kd, sent: false }; if (!me) { FX.feathers(p.x, 1, p.z + .9, HC[kd], 5, p.v); sfx('grab', { vol: .22, pri: 1 }); pulse.foe = .4; p.sq = .4; }
        else {                                       // 내가 잡았다: 멈칫 · 번쩍 · 퍽 · 꼬꼬댁. 효과는 놀부 등에 가리지 않게 몸 둘레로 터진다
          combo++; slow = .12; flash = .1; K.shake = .42; cam.fov = 1.2; p.sq = -.45; vib([35, 25, 45]); let n = FX.L.length; FX.hit(p.x, 1.25, p.z + .12, 2.5); for (; n < FX.L.length; n++) if (FX.L[n].k === 'star') { FX.L[n].t = .05; FX.L[n].life = .34; FX.L[n].on = p; } else if (FX.L[n].k === 'ring') FX.L[n].s = 1.1;
          for (const sd of [-1, 1]) { n = FX.L.length; FX.feathers(p.x + sd * .5, 1.2, p.z + .05, HC[kd], 13, p.v); for (; n < FX.L.length; n++) { FX.L[n].vx = sd * R(1.5, 6.5); FX.L[n].vy = R(1.5, 5.5); } } FX.puff(p.x, p.z + .3, 2.2, { vz: 4 });
          sfx('thud', { vol: 1, rate: 1.35, pri: 5 }); snd('buk', .9, 1.15); sfx('grab', { vol: .6, pri: 3 }); sfx('hen', { vol: 1, pri: 5, at: .07 }); if (!G.over) mark('잡았다!', '#ffd640', 128, COMBO[Math.min(10, combo)]); if (combo > 1) K.cheer(Math.min(.8, .35 + combo * .08)); } }
        say(p.id, me ? (G.t - saidAt > 9 ? (saidAt = G.t, '잡았다, 요놈!') : pick(['흥부야, 봤느냐!', '삼계탕 하나 추가!'])) : pick(['한 마리 들어왔소!', '형님, 저도요!', '미안하다, 닭아!'])); break;
      case 'miss': p.sk = FX.skid(p.x, p.z); FX.puff(p.x, p.z + .7, 2.3, { vz: 2.4 }); FX.puff(p.x - .5, p.z + .2, 1.3); sfx('flop', { vol: .6 * V, pri: pr, max: .8 }); sfx('skid', { vol: .5 * V, pri: pr, at: .08 }); p.sq = 1; if (me) { combo = 0; K.shake = .1; vib(12); mark('놓쳤다!', '#d8d4cc', 92); const h = near(G, p, 7, 3); if (h) { h.tease = 1.1; sfx('zip', { vol: .6, pri: 3, at: .12 }); } say('me', pick(['퉤, 흙이다!', '어이쿠!', '분명 여기 있었는데!'])); } break;
      case 'dive': letGo(p); FX.puff(p.x, p.z - .1, 1.5); sfx('leap', { vol: .75 * V, pri: pr }); break;
      case 'dash': if (me) { sfx('whoosh', { vol: .45, pri: 2, max: .6 }); FX.puff(p.x - .3, p.z - .2, 1.7); FX.puff(p.x + .3, p.z - .2, 1.7); } break;
      case 'puff': if (me) { say('me', '헉헉… 숨차다!', 1.2); vib(15); } break;
      case 'jump': letGo(p); FX.puff(p.x, p.z - .1, .9); p.sq = -.5; if (me) SQ.clip('sfx_boing', { vol: .35, pri: 2 }); break;
      case 'crash': { const o = e.o, t = o.k; o.cry = CRY[t] && pick(CRY[t]); if (t === 'onggi') { FX.shards(o.x, o.z, 'onggi', 18); FX.splash(o.x, o.z + .1, .8); } else if (t === 'sheaf' || t === 'sack') FX.shards(o.x, o.z, 'straw', 14); else if (t === 'cart' || t === 'log' || t === 'yeot' || t === 'stall') FX.shards(o.x, o.z, 'wood', 11); else FX.puff(o.x, o.z, 1.6);
        sfx(t === 'onggi' ? 'onggi' : t === 'stall' || t === 'sack' ? 'basket' : t === 'cart' || t === 'yeot' || t === 'log' ? 'fence' : 'stomp', { vol: .95 * V, pri: pr + 1 }); FX.hit((p.x + o.x) / 2, o.low ? .35 : .9, o.z - .1, o.low ? .7 : 1.2); break; }
      case 'fall': letGo(p, true); if (me) combo = 0; FX.puff(p.x, p.z + .2, 2.9, { life: .8, vz: 2 }); FX.puff(p.x + .6, p.z, 1.6); p.roll = .3; sfx('tumble', { vol: .9 * V, pri: pr, at: .1 }); p.sq = 1; if (me) { K.shake = .6; slow = .1; vib(60); K.laugh(.5); say('me', pick(['아이고, 내 허리!', '어이쿠, 내 엉덩이!'])); } else say('foe', pick(['아이고고!', '형님, 살려 주시오!'])); break;
      case 'trip': letGo(p); if (e.why === 'soy') { FX.splash(p.x, p.z + .3, .9); sfx('spill', { vol: .5 * V, pri: pr, max: .9, rate: 1.2 }); } else FX.puff(p.x, p.z, 1.4); if (me) { K.shake = .22; vib(20); } p.sq = .5; say(p.id, e.why === 'soy' ? pick(['미끄덩!', '간장 바다다!']) : '어어어!'); break;
      case 'lost': FX.feathers(p.x, 1, p.z + .4, HC[0], 8, p.v); me ? pp('닭이 달아난다!', '#ffb3a6', 46) : pp('흥부 닭이 달아났다!', '#fff', 40); sfx('hen', { vol: .6 * V, pri: pr, at: .35 }); break;
      case 'mask': sfx(e.f.k === 'cloth' ? 'whoosh' : 'basket', { vol: .8 * V, pri: pr }); FX.hit(p.x, 1.45, p.z + .2, .7); p.sq = .5; me ? (vib(20), say('me', '앞이 안 보인다!')) : say('foe', '누가 불 껐소?'); break;
      case 'peck': FX.feathers(p.x, .8, p.z, '#b5321f', 10, p.v); FX.hit(p.x, .7, p.z - .1, .9); sfx('wing', { vol: .7 * V, pri: pr }); SQ.clip('sfx_boing', { vol: .5 * V, pri: pr }); p.sq = -.8; say(p.id, me ? '앗 따가워! 내 엉덩이!' : '으악, 엉덩이요!'); if (me) { K.shake = .35; vib(40); } break;
      case 'flap': { const d = Math.abs(e.h.z - G.me.z); FX.feathers(e.h.x, .5, e.h.z, HC[e.h.kind], 4, 5); sfx('wing', { vol: Math.max(.15, .7 - d * .08) }); break; }
      case 'bump': sfx('thud', { vol: .5, pri: 2 }); FX.hit((G.me.x + G.foe.x) / 2, 1, G.me.z + .2, .55); G.me.sq = G.foe.sq = .4; say('foe', '밀지 마시오!'); break;
      case 'chaos': if (e.k === 'fly') { pp('빨래가 날아온다!', '#fff', 46); sfx('basket', { vol: .6, pri: 2 }); } else if (e.k === 'soy') { pp('간장독이 엎어졌다! 뛰어!', '#fff', 46); const q = G.pud[G.pud.length - 1]; FX.shards(q.side * 3, q.z, 'onggi', 14); FX.splash(q.x, q.z, 1.7); sfx('onggi', { vol: .75, pri: 2 }); sfx('spill', { vol: .6, pri: 2, at: .25 }); } else if (e.k === 'cart') { pp('참외가 굴러온다! 뛰어!', '#fff', 46); FX.puff(G.cart.x, G.cart.z, 3, { life: .8 }); FX.shards(G.cart.x, G.cart.z, 'wood', 8); sfx('melon', { vol: .8, pri: 2 }); } else sfx('rooster', { vol: .75, pri: 4 }); break;
      case 'final': pp('마지막은 왕씨암탉!', GOLD, 60, 1.8); snd('kkwaeng', .6); K.cheer(.7); break; case 'extra': pp('동점! 먼저 한 마리!', GOLD, 60, 1.8); snd('kkwaeng', .6); break;
      case 'end': snd('jing', 1); me ? K.cheer(.9) : K.laugh(.8); for (let i = 0; i < 4; i++) FX.feathers(p.x + R(-1.5, 1.5), 2.2, p.z + 1 + i * .6, HC[i], 8, 6); say(p.id, me ? '으하하하!' : '형님, 제가 이겼소!', 2.4); break; } }
    G.ev.length = 0;
  }
  // 달리는 발밑 · 내려앉기 · 미끄러진 자국 · 굴러가며 나는 먼지
  function bodyFx(p, dt) { const me = p === G.me; p.sq = (p.sq || 0) * Math.exp(-dt * 9); if (Math.abs(p.sq) < .01) p.sq = 0;
    if ((p.py || 0) > .05 && p.y <= .001 && p.st !== 'fall') { FX.puff(p.x, p.z, p.st === 'run' ? 1.1 : 1.8); p.sq = .55; if (me && p.st === 'run') sfx('thud', { vol: .3, rate: 1.2, pri: 1 }); } p.py = p.y;
    const ph = Math.floor(p.z * 1.75 / Math.PI); if (ph !== p.ph && p.st === 'run' && p.y <= 0) FX.puff(p.x + (ph & 1 ? .2 : -.2), p.z - .15, (me ? .62 : .5) * (p.dash ? 1.9 : p.v > 8 ? 1.5 : 1), { life: .42, a: .75 }); p.ph = ph;
    if (p.sk) { if (p.st === 'flat' && p.t < .5) { p.sk.z1 = p.z + .8; p.sk.x = p.x; if (Math.random() < dt * 16 * FX.q) FX.puff(p.x + R(-.5, .5), p.z + R(-.6, .2), R(.8, 1.4), { life: .55 }); } else p.sk = null; }
    if (p.st === 'fall' && p.t < .6) { p.roll = (p.roll || 0) - dt; if (p.roll <= 0) { p.roll = .13; FX.puff(p.x + R(-.4, .4), p.z - .1, R(1.1, 1.8)); } } }
  function frame(dt) {
    K.tick(dt); for (const k in bub) bub[k].t -= dt; FX.q = fps < 40 ? .45 : fps < 52 ? .7 : 1; if (scene === 'play' || scene === 'count') { slowT = Math.max(0, slowT + (fps < 22 ? dt : -dt)); lod = Math.min(lod, fps < 32 ? .5 : fps < 45 ? .75 : 1); if (slowT > 5) ST = null; } far += ((fps < 40 ? 48 : fps < 52 ? 66 : 88) - far) * Math.min(1, dt * .5);   // 느린 폰: 먼 집 · 벼 · 땅 무늬를 덜 그린다
    for (const e of FX.L) if (e.on) { e.x = e.on.x; e.z = e.on.z + .35; }   // 번쩍임은 놀부를 따라간다
    if (slow <= 0) FX.tick(dt); flash = Math.max(0, flash - dt); if (stamp && (stamp.t += dt) > stamp.life) stamp = null; for (const k in pulse) pulse[k] = Math.max(0, pulse[k] - dt);
    for (const h of G.hens) if (h.tease > 0) h.tease -= dt;
    waitSay = Math.max(0, waitSay - dt); if (scene === 'play' && G.foe.wait && !waitSay && !(bub.foe && bub.foe.t > 0)) { waitSay = 8; say('foe', '형님, 어디 계시오?', 1.6); }
    if (slow <= 0) for (const p of [G.me, G.foe]) { const q = p.held; if (!q || (G.over && G.win === p && q.t >= HOLD * .5)) continue; q.t += dt; if (q.t >= STASH) { if (!q.sent && p === G.me) { FX.feathers(p.x, 1.2, p.z - .1, HC[q.kind], 4, p.v); sfx('basket', { vol: .45, pri: 2, max: .4 }); } send(p); } if (q.t > (p === G.me ? STASH + .28 : HOLD)) p.held = null; }   // 이기면 마지막 닭을 든 채로 끝난다
    for (const q of flyTo) q.t += dt; if (flyTo.length && flyTo[0].t >= .42) { flyTo.shift(); pulse.me = .4; snd('coin', .85, Math.min(1.9, 1 + Math.max(0, combo - 1) * .1)); }
    if (scene === 'intro') { if (K.T > 3.2) { scene = 'count'; cnt = 2.4; say('foe', '문을 분명히 닫았는데…', 2.2); } }
    else if (scene === 'count') { const a = Math.ceil(cnt - .4); cnt -= dt; if (Math.ceil(cnt - .4) !== a) snd('buk', .7); if (cnt <= 0) { scene = 'play'; note = 12; K.input(); sfx('hen', { vol: .8 }); } }
    else if (scene === 'play') { note = Math.max(0, note - dt); if (slow > 0) slow -= dt; else { acc += dt; const q = K.input(); let I = { mx: q.mx, go: gear(q.mz), dive: q.aDown || !!(hold && hold.dive), jump: q.bDown || !!(hold && hold.jump) }; hold = null; while (acc >= STEP) { step(G, I); acc -= STEP; I = { mx: I.mx, go: I.go }; } if (I.dive || I.jump) hold = I; } events(); if (slow <= 0) { bodyFx(G.me, dt); bodyFx(G.foe, dt); } if (G.over) { scene = 'end'; overT = 0; K.pop = []; } }
    else { overT += dt; slow = Math.max(0, slow - dt); }
    const m = G.me; cam.x += (m.x * .72 + .45 - cam.x) * Math.min(1, dt * 7); back += ((m.slow ? 1.3 : 0) - back) * Math.min(1, dt * 4); cam.z = m.z - D - back; cam.fov += ((m.st === 'dive' ? 1.1 : m.dash ? 1.07 : 1) - cam.fov) * Math.min(1, dt * 8);
  }
  return {
    reset(lv = 'normal') { G = newGame(lv); K.reset(); FX.clear(); bub = {}; scene = 'intro'; go = waitSay = back = 0; stamp = null; flash = combo = 0; saidAt = -99; flyTo = []; pulse = {}; overT = acc = slow = note = 0; cam = { x: 0, z: G.me.z - D, fov: 1 }; if (!loaded) { loaded = true; for (const n of EXTRA) if (!IMG[n]) c.load(n); } SQ.load(); },
    tick(dt, w) { K.VW = w; if (dt > 0) fps += (1 / dt - fps) * .04; frame(Math.min(.05, dt)); },
    draw(w, q) { K.VW = w; quiet = !!q; draw(); },
    down(p, id) { SQ.load(); if (scene === 'intro' && p.y > 100) { if (K.T > .4) K.T = 9; return true; } return (scene === 'play' || scene === 'count') && K.down(p, id); }, move: K.move, up: K.up, stop() {},
    get scene() { return scene; }, get overT() { return overT; }, get G() { return G; }, FX,
  };
}
