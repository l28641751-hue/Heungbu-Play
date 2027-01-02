// 마을 지도 움직임(2026-12-29 아강님 수정요청 그래픽 010): 지도에 그려진 사람 · 가축 · 제비를 관절로, 물은 흐르는 쪽대로 움직인다.
// 그림은 새로 뽑지 않고 hub.webp에서 오린 조각(hub_rig.webp)을 쓴다. 그네만 여섯 컷 시트(swing.py). 자료는 tools/rig/hub/build.py · flow.py가 만든다.
// WebGL을 못 쓰면 null → 부르는 쪽은 지도 그림을 그대로 둔다(사람이 그려진 채 멈춰 있다).
import { HUBRIG as D } from './hubrig_data.js';
const PI = Math.PI, TAU = PI * 2, R = PI / 180, sin = Math.sin, cos = Math.cos, abs = Math.abs, floor = Math.floor, max = Math.max, min = Math.min;
const ss = u => (u = max(0, min(1, u)), u * u * (3 - 2 * u)), hash = i => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', dec = s => Float32Array.from(s, c => B62.indexOf(c) / 50);
// ---- 이야기 나누기: 무리마다 3.4초씩 돌아가며 말한다. 말하는 이는 손짓 · 고갯짓, 듣는 이는 끄덕이고 마지막에 함께 웃는다 ----
function talk(t, g, p, n) {
  const T = 3.4 + g * .23, q = t / T + g * .37, i = floor(q), u = q - i, spk = (i + (hash(i + g * 31) > .6 ? 1 : 0)) % n, e = ss(u / .14) * ss((1 - u) / .14), lol = hash(i * 7 + g) > .55 ? ss((u - .72) / .08) * ss((1 - u) / .06) : 0;
  const ha = sin(t * 17 + p) * 2.2 * lol;
  if (spk === p) return { hd: e * (sin(t * 6.3) * 4.4 + sin(t * 2.3 + p) * 6) + ha, ar: e * (9 + sin(t * 4.4) * 13), al: -e * (9 + sin(t * 4.4 + .6) * 13), ln: e * sin(t * 2.1) * 3.2 + ha * .5 };
  return { hd: sin(t * 1.2 + p * 2) * 3 + e * max(0, sin(t * 4.2 + p)) * 5.5 * (p % 2 ? 1 : -1) + ha, ar: sin(t * 1.1 + p) * 2, al: sin(t * 1.3 + p) * 2, ln: sin(t * .9 + p * 1.7) * 1.7 + ha * .6 };
}
const LES = 10.5, lesson = t => { const u = t % LES; return ss((u - 6.2) / .6) * ss((LES - u) / .6); };   // 0 훈장님 말씀, 1 아이들이 소리 내어 읽기
const HIT = 1.35, hammer = t => { const u = t / HIT % 1; return u < .56 ? ss(u / .56) : u < .66 ? 1 : u < .75 ? 1 - ((u - .66) / .09) ** 2 : u < .81 ? .1 * sin((u - .75) / .06 * PI) : 0; };   // 망치 높이
const LOOM = 1.9, loom = t => (cos(t / LOOM * TAU) + 1) / 2;     // 바디(베 짜는 가로대) 자리 0 당김 ~ 1 밀어냄
const PEN = new Set(['ox', 'calf', 'sheep', 'pig', 'lamb', 'dog']);
// 그네: 여섯 컷 시트(hub_swing.webp, 맨 뒤 → 맨 앞). 매듭 둘은 못 박고 발판이 길을 따라 이어 가게 컷을 조금씩 당긴다 — 컷을 섞지 않는다
const SEAT = [[9.7, 79.6], [2.7, 105.7], [-5.5, 124.9], [-11.7, 134.7], [-28, 138.2], [-43.1, 142]], swingU = t => 2.5 - 2.5 * cos(t / 2.8 * TAU);
const seatAt = u => { const i = min(4, floor(u)), f = u - i, p = k => k < 0 ? [2 * SEAT[0][0] - SEAT[1][0], 2 * SEAT[0][1] - SEAT[1][1]] : k > 5 ? [2 * SEAT[5][0] - SEAT[4][0], 2 * SEAT[5][1] - SEAT[4][1]] : SEAT[k], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
function swing(g, sh, t) {
  const u = swingU(t), i = Math.round(u), [x, y] = seatAt(u), [a, b] = SEAT[i], w = sh.width / 3, h = sh.height / 2, m = 3 / 44, det = b - m * a, c = (x - a) / det, d = 1 + (y - b) / det;   // (44,3) 매듭 사이는 그대로, (a,b) 발판이 (x,y)로 간다
  g.save(); g.translate(1656, 630.5); g.transform(1 - m * c, m * (1 - d), c, d, 0, 0); g.drawImage(sh, i % 3 * w, floor(i / 3) * h, w, h, -97, -6.5, 148, 178); g.restore();
}
const GN = {}; for (const f of D.figs) if (f.t != null) GN[f.t] = max(GN[f.t] || 0, (f.p || 0) + 1);
const hop = (t, T, at, n) => { const u = ((t + at) % T) / .42; return u < n ? sin((u % 1) * PI) : 0; };   // T초마다 깡충 n번
const POSE = {
  teach(t) { const k = 1 - lesson(t), w = sin(t * 1.9); return { ar: k * (-12 + sin(t * 3.1) * 26) + (1 - k) * (sin(t * 3.6) * 22 - 6), hd: k * sin(t * 2.7) * 11 + (1 - k) * sin(t * 3.6) * 8, ln: w * 5, dx: sin(t * .95) * 5, dy: -abs(w) * 1.4 }; },   // 회초리로 짚어 가며 왔다 갔다
  study(t, f) { const k = lesson(t), p = f.p, w = sin(t * 4.4 + p * .35), v = sin(t * 1.7 + p * 2.1), up = ss(sin(t * .8 + p * 2.4) * 4 - 3) * (1 - k); return { ln: k * w * 19 + (1 - k) * v * 9, hd: k * w * 9 + (1 - k) * v * 9, sq: k * (.05 - .09 * abs(w)) + up * .16 + (1 - k) * v * .025 }; },   // 몸을 흔들며 읽고, 듣다가 궁금하면 몸을 쑥 뺀다
  weave(t) { const k = loom(t) - .5; return { ln: k * 9, ar: -k * 24, hd: -k * 7 + sin(t * .9) * 2 }; },
  weave2(t) { const k = loom(t + LOOM / 2) - .5; return { ln: k * 8, hd: sin(t * 1.7) * 5 }; },
  smith(t) { const h = hammer(t); return { ln: -h * 11, hd: h * 7 }; },
  bellows(t) { const k = sin(t / HIT * PI); return { ln: k * 6, ar: k * 14, hd: -k * 4 }; },
  sweep(t) { return { hd: sin(t * .8) * 7, ar: sin(t * 1.9) * 9, ln: sin(t * .95) * 2.5 }; },
  elder(t, f) { return talk(t * .85, f.t, f.p, GN[f.t]); }, sell(t, f) { return talk(t, f.t, f.p, GN[f.t]); }, buy(t, f) { return f.t === 3 ? { hd: sin(t * .9) * 6, ln: sin(t * 1.3) * 2.6 } : talk(t, f.t, f.p, GN[f.t]); }, stand(t, f) { return talk(t, f.t, f.p, GN[f.t]); },
  kidsit(t) { return { hd: sin(t * 1.4) * 7, ln: sin(t * 2.1) * 3 }; },
  stoop(t) { return { ln: sin(t * 1.1) * 3.5, hd: sin(t * 1.1 - .8) * 5 }; },
  yutA(t) { const u = t % 5.2, th = ss(u / .5) * ss((1.3 - u) / .35), j = ss((u - 2) / .3) * ss((4.6 - u) / .4); return { al: -th * 26, ln: th * -6 + j * sin(t * 9) * 3, hd: th * -5 + j * sin(t * 9) * 4 + sin(t) * 1.5 }; },   // 윷을 던지고
  yutB(t) { const u = t % 5.2, j = ss((u - 1.5) / .3) * ss((4.8 - u) / .4), w = sin(t * 11); return { ar: j * w * 17, al: -j * w * 17, hd: j * sin(t * 5.5) * 7 + sin(t * 1.2) * 2, ln: j * sin(t * 5.5) * 4 }; },       // 얼씨구 한다
  dog(t) { const b = ss(sin(t * .7) * 2 + .9), h = abs(sin(t * 5.2)) * ss(sin(t * .7 + .6) * 4 - 2.4); return { tl: b * sin(t * 17) * 42, hd: sin(t * 1.3) * 12 + b * sin(t * 8) * 4, dy: -h * 8, sq: h * .1 - .03 }; },
  ox(t) { const u = t % 7, d = ss((u - .6) / .9) * ss((4.8 - u) / .8), b = ss(sin(t * 1.1) * 3 - .2); return { hd: -d * 15 + d * sin(t * 6.5) * 3 + (1 - d) * sin(t * 1.6) * 6, tl: 6 + b * sin(t * 6) * 44, sq: sin(t * 1.8) * .035, rk: sin(t * .9) * 1.6 }; },   // 고개를 숙여 여물을 먹고 꼬리로 파리를 쫓는다
  calf(t) { const h = hop(t, 3.4, 0, 3); return { hd: sin(t * 2.1) * 20, dy: -h * 8, dx: 3 * sin(t * .92), sq: h * .12 - .02 }; },
  sheep(t) { const w = sin(t * 5), g = ss(sin(t * .8) * 4); return { hd: sin(t * 1.5 + 1) * 17, dx: 7 * sin(t * .55), dy: -abs(w) * 2.6 * g, sq: w * .03 * g, rk: w * 2.6 * g }; },     // 뒤뚱뒤뚱 자리를 옮긴다
  pig(t) { const g = ss(sin(t * .75 + 2) * 4), w = sin(t * 7); return { hd: (1 - g) * sin(t * 5) * 7 + sin(t * 1.1) * 7, tl: sin(t * 12) * 40, dx: 7 * sin(t * .5 + 2), dy: -abs(w) * 2 * g, sq: (1 - g) * sin(t * 5) * .03, rk: w * 2.4 * g }; },   // 코로 짚을 헤집다가 종종걸음
  lamb(t) { const h = hop(t, 2.8, 1.2, 2); return { hd: sin(t * 2.4 + 2) * 15, dy: -h * 9, dx: 4 * sin(t * .8), sq: h * .1 - .03, rk: sin(t * 2.2) * 3 }; },
  crane(t, f) { const u = (t + f.p * 2.3) % 6.5, d = ss((u - 2) / .5) * ss((3.7 - u) / .45), s = f.p === 2 ? -1 : 1; return { hd: s * (d * 26 + sin(u * 9) * 5 * d + sin(t * 1.1 + f.p) * 3) }; },   // 물을 쪼아 먹는다
  farm(t, f) { const k = sin(t * 1.7 + f.p * 1.9); return { ln: k * 6, hd: -k * 5 }; },
  reap(t) { const k = sin(t * 2); return { lx: k * 5, ar: -k * 17, hd: k * 4 }; },
};
// ---- 걷는 사람(2026-12-29 아강님): 되돌아가지 않는다. 한쪽(그림이 보는 오른쪽)으로만 걸어, 물건 뒤에서 나타나 나무 뒤로 사라진다. 그림을 뒤집지 않는다 ----
// P 길(앞뒤 끝은 가리개 뒤), z 크기 배수(처음 → 끝), cyc 한 바퀴 초, ph 시작 어긋남. 빠르기는 걸음 폭에서 나온다(발이 미끄러지지 않게)
const tallAt = y => 52 + .032 * y;                                                        // 지도 원근: 아래로 올수록 크다
const GATE = [[1181, 572], [1234, 577], [1249, 590], [1264, 632], [1290, 653], [1335, 659], [1412, 658]];
const WALK = [
  { n: 'w4', P: GATE, z: [.83, .93], a: 21, T: 1.15, cyc: 32, ph: 30 },    // 바구니 든 아낙: 대문 안 → 층층대 → 큰 나무 뒤
  { n: 'w1', P: GATE, z: [.8, .9], a: 24, T: 1.35, cyc: 32, ph: 14 },       // 뒷짐 진 어르신: 같은 길을 열여섯 초 뒤에
  { n: 'w6', P: [[1748, 624], [1812, 607], [1880, 596], [1940, 599], [1985, 612], [2050, 638], [2120, 667], [2170, 679], [2226, 692]], z: [.86, .9], a: 22, T: 1.25, cyc: 44, ph: 0 },   // 돌다리 → 게시판 앞 → 덤불 뒤
  { n: 'w7', P: [[1748, 624], [1812, 607], [1880, 596], [1940, 599], [1985, 612], [2050, 638], [2120, 667], [2158, 692], [2180, 720], [2208, 778]], z: [.84, .88], a: 15, T: 1.05, cyc: 44, ph: 24 },   // 돌다리 → 게시판 앞 → 분홍 꽃나무 뒤
];
for (const w of WALK) {
  const d = D.walk[w.n]; w.d = d; w.L = [0]; for (let i = 1; i < w.P.length; i++) w.L.push(w.L[i - 1] + Math.hypot(w.P[i][0] - w.P[i - 1][0], w.P[i][1] - w.P[i - 1][1]));
  w.len = w.L[w.L.length - 1]; const m = w.P[floor(w.P.length / 2)][1]; w.v = 2 * d.len * sin(w.a * R) / (.6 * w.T) * tallAt(m) * (w.z[0] + w.z[1]) / 2 / (d.foot - 6); w.dur = w.len / w.v;
}
function whereWalk(w, t) {
  const u = (t + w.ph) % max(w.cyc, w.dur + 1); if (u > w.dur) return null; const s = u * w.v;
  let i = 1; while (i < w.L.length - 1 && w.L[i] < s) i++; const A = w.P[i - 1], B = w.P[i], k = (s - w.L[i - 1]) / (w.L[i] - w.L[i - 1]);
  return { x: A[0] + (B[0] - A[0]) * k, y: A[1] + (B[1] - A[1]) * k, z: w.z[0] + (w.z[1] - w.z[0]) * s / w.len, ph: s / (w.v * w.T) };
}
function gait(p, a) { p = ((p % 1) + 1) % 1; if (p < .6) return [a * (1 - 2 * p / .6), 0]; const q = (p - .6) / .4; return [-a + 2 * a * ss(q), 44 * sin(PI * q) * (a / 24)]; }
// ---- 제비: 몇 번 치고 미끄러지기를 되풀이하며 큰 고리를 그린다. 가는 쪽으로 몸을 돌리고 기울인다 ----
const BIRD = [{ b: 0, z: 1.05, c: [980, 118], r: [1180, 62], w: .125, ph: .4, dip: 2 }, { b: 1, z: .95, c: [1500, 104], r: [1050, 52], w: -.105, ph: 2.6, dip: 3 }, { b: 0, z: .8, c: [560, 170], r: [620, 70], w: .16, ph: 4.4, dip: 2 }, { b: 1, z: .72, c: [1750, 150], r: [640, 74], w: .14, ph: 1.4, dip: 2 }];
function whereBird(b, t) { const a = t * b.w * 1.15 + b.ph; return [b.c[0] + b.r[0] * cos(a) + 60 * sin(a * 3.1), b.c[1] + b.r[1] * sin(a * b.dip) + 9 * sin(t * .9 + b.ph)]; }

function glProg(cv, vs, fs) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl) return null;
  const mk = (ty, c) => { const o = gl.createShader(ty); gl.shaderSource(o, c); gl.compileShader(o); return o; }, P = gl.createProgram();
  gl.attachShader(P, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null; gl.useProgram(P); return [gl, P];
}
const texSet = (gl, wrap) => { for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };

export function makeHubRig(img, sw) {
  const cv = document.createElement('canvas'), S = 1.3; let dead = false;
  // 한 칸씩 자리를 잡는다: 사람(지도 1px = S), 걷는 이(시트 1px = .85), 제비(그림 1px = 1.5)
  const cells = [], cell = (w, h, k, bx, by, q) => { const c = { w: Math.ceil(w), h: Math.ceil(h), k, bx, by, q }; cells.push(c); return c; };
  const figs = D.figs.map(f => { const m = PEN.has(f.m) || f.m === 'teach' || f.m === 'study' ? 18 : 9; return { f, y: f.m === 'reap' ? 0 : f.y + f.h, c: cell((f.w + 2 * m) * S, (f.h + 2 * m) * S, S, f.x - m, f.y - m, [f]), x0: f.x - m, y0: f.y - m }; });
  const walks = WALK.map(w => ({ w, c: cell((w.d.w + 24) * .85, (w.d.h + 14) * .85, .85, -12, -8, w.d.L) })), birds = BIRD.map(b => ({ b, c: cell((D.bird[b.b].w + 12) * 1.5, (D.bird[b.b].h + 40) * 1.5, 1.5, -6, -20, [D.bird[b.b]]) }));
  let X = 0, Y = 0, row = 0; const CW = 1024; for (const c of cells.slice().sort((a, b) => b.h - a.h)) { if (X + c.w > CW) { X = 0; Y += row + 1; row = 0; } c.x = X; c.y = Y; X += c.w + 1; row = max(row, c.h); } cv.width = CW; cv.height = Y + row;
  const G = glProg(cv, 'attribute vec2 p,u;uniform vec2 r;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0,1);}', 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}'); if (!G) return null;
  const [gl, P] = G; cv.addEventListener('webglcontextlost', () => { dead = true; });
  gl.uniform2f(gl.getUniformLocation(P, 'r'), cv.width, cv.height); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); texSet(gl, gl.CLAMP_TO_EDGE);
  const parts = [], uv = [], tri = []; let nv = 0;
  for (const c of cells) { c.m = c.q.map(q => {
    const [gw, gh] = q.g, n = (gw + 1) * (gh + 1), rx = new Float32Array(n), ry = new Float32Array(n), at = nv; for (let r = 0, i = 0; r <= gh; r++) for (let k = 0; k <= gw; k++, i++) { const x = q.w * k / gw, y = q.h * r / gh; rx[i] = q.x + x; ry[i] = q.y + y; uv.push((q.o[0] + x) / D.size[0], (q.o[1] + y) / D.size[1]); }
    for (let r = 0; r < gh; r++) for (let k = 0; k < gw; k++) if (q.on[r * gw + k] === '1') { const a = at + r * (gw + 1) + k, b = a + gw + 1; tri.push(a, a + 1, b, a + 1, b + 1, b); }
    nv += n; const o = { q, c, at, n, rx, ry, J: q.j.map(j => ({ k: j[0], x: j[1], y: j[2], w: dec(j[3]) })) }; parts.push(o); return o; }); }
  const out = new Float32Array(nv * 2), buf = (ty, d, u) => { gl.bindBuffer(ty, gl.createBuffer()); gl.bufferData(ty, d, u); }, ap = gl.getAttribLocation(P, 'p'), au = gl.getAttribLocation(P, 'u');
  buf(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW); gl.enableVertexAttribArray(au); gl.vertexAttribPointer(au, 2, gl.FLOAT, false, 0, 0); buf(gl.ARRAY_BUFFER, out, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0); buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tri), gl.STATIC_DRAW); gl.viewport(0, 0, cv.width, cv.height);
  function put(o, p, dy = 0) {
    const { c, at, n, rx, ry, J, q: { x: qx, y: qy, w: qw, h: qh } } = o, mx = qx + qw / 2, by = qy + qh, sq = p.sq || 0, ox = p.dx || 0, ra = (p.rk || 0) * R;
    for (let i = 0; i < n; i++) {
      let x = rx[i], y = ry[i];
      for (const j of J) {
        const v = p[j.k], w = j.w[i]; if (!v || !w) continue;
        if (j.k === 'wu' || j.k === 'wd') y += (y - j.y) * (v - 1) * w;
        else { const a = v * R * w, co = cos(a), si = sin(a), dx = x - j.x, ey = y - j.y; x = j.x + dx * co - ey * si; y = j.y + dx * si + ey * co; }
      }
      if (sq) { y = by - (by - y) * (1 + sq); x = mx + (x - mx) * (1 - sq * .5); }
      if (ra) { const dx = x - mx, ey = y - by; x = mx + dx - ey * ra; y = by + ey + dx * ra; }   // 발을 디딘 채 기우뚱
      x += ox;
      out[2 * (at + i)] = c.x + (x - c.bx) * c.k; out[2 * (at + i) + 1] = c.y + (y + dy - c.by) * c.k;
    }
  }
  let T = 0, wp = [], bp = [];
  return {
    get ok() { return !dead; }, durs: WALK.map(w => [w.n, +w.dur.toFixed(1)]), birdAt: (i, t) => whereBird(BIRD[i], t),
    tick(t) {
      T = t; for (const g of figs) { g.p = POSE[g.f.m](t, g.f); put(g.c.m[0], g.p, g.p.dy); }
      wp = walks.map(({ w, c }) => { const q = whereWalk(w, t), L = c.m; if (!q) return null; const d = w.d, a = w.a, [f1, k1] = gait(q.ph, a), [f2, k2] = gait(q.ph + .5, a), so = d.foot - L[0].q.j[1][2] - d.len * cos(L[0].q.a * R), low = d.len * max(cos(f1 * R) - (k1 ? .1 : 0), cos(f2 * R) - (k2 ? .1 : 0)); q.sole = L[0].q.j[1][2] + low + so;
        put(L[1], { hp: L[1].q.a - f2, kn: k2 }); put(L[0], { hp: L[0].q.a - f1, kn: k1 }); const s = f1 / 24; put(L[2], { hd: sin(q.ph * TAU * 2) * 1.6, ln: 1.2, ar: s * 20, al: -s * 18, sk: s * 5 }); return q; });
      bp = birds.map(({ b, c }) => { const A = whereBird(b, t), Q = whereBird(b, t + .06), vx = Q[0] - A[0], vy = Q[1] - A[1], e = ss(sin(t * 1.15 + b.ph * 3) * 2.2 + .9), f = sin(t * TAU * 4.6 + b.ph * 5) * e, u = f > 0 ? 1 + .12 * f : 1 + 1.55 * f, d = f > 0 ? 1 - 1.55 * f : 1 - .12 * f; put(c.m[0], { wu: u, wd: d }, -f * 1.8); return { A, fx: max(-1, min(1, -vx * .55)), rot: Math.atan2(vy, abs(vx) + 1.5) * .75 }; });
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferSubData(gl.ARRAY_BUFFER, 0, out); gl.drawElements(gl.TRIANGLES, tri.length, gl.UNSIGNED_SHORT, 0);
    },
    // 사람이 그려져 있던 자리를 바닥으로 덮는다. g는 지도 좌표로 맞춰 둔 붓
    base(g) { for (const p of D.patch) g.drawImage(img, p.o[0], p.o[1], p.w, p.h, p.x, p.y, p.w, p.h); this.shade(g); },
    shade(g) { const v = swingU(T) - 2.5; g.fillStyle = `rgba(70,48,24,${.27 - abs(v) * .04})`; g.beginPath(); g.ellipse(1650 + seatAt(v + 2.5)[0] * .8, 781 + v * (v < 0 ? 10 : 3.6), 27 - abs(v), 6.5, 0, 0, 7); g.fill();
      for (const o of figs) if (PEN.has(o.f.m)) { const p = o.p; g.fillStyle = 'rgba(60,36,10,.26)'; g.beginPath(); g.ellipse(o.f.x + o.f.w / 2 + (p.dx || 0), o.f.y + o.f.h - 3, o.f.w * .42, 3.6, 0, 0, 7); g.fill(); } },
    // 깊이(발 자리)와 그리는 일. 부르는 쪽이 다른 사람과 함께 줄 세운다
    list(g) {
      const L = figs.map(o => ({ y: o.y, d: () => { if (o.f.m === 'smith') arm(g, T); const c = o.c; g.drawImage(cv, c.x, c.y, c.w, c.h, o.x0, o.y0, c.w / S, c.h / S); if (o.f.m === 'weave2') bar(g, T); if (o.f.m === 'smith') metal(g, T); if (o.f.m === 'teach') stick(g, o.p); } }));
      if (sw) L.push({ y: 775, d: () => swing(g, sw, T) });
      walks.forEach(({ w, c }, i) => { const q = wp[i]; if (!q) return; const d = w.d, k = tallAt(q.y) * q.z / (d.foot - 6); L.push({ y: q.y, d: () => {
        g.save(); g.translate(q.x, q.y); g.fillStyle = 'rgba(40,25,10,.2)'; g.beginPath(); g.ellipse(0, -2.5, 17 * k / .62, 3.4 * k / .62, 0, 0, 7); g.fill(); g.scale(k, k); g.drawImage(cv, c.x, c.y, c.w, c.h, c.bx - d.cx, c.by - q.sole, c.w / .85, c.h / .85); g.restore(); } }); });
      for (const o of D.occ) L.push({ y: o.d, d: () => g.drawImage(img, o.o[0], o.o[1], o.w, o.h, o.x, o.y, o.w, o.h) });   // 나무 · 대문: 뒤로 지나가는 사람을 가린다
      return L;
    },
    birds(g, top) { birds.forEach(({ b, c }, i) => { const q = bp[i]; let fx = q.fx; if (abs(fx) < .22) fx = fx < 0 ? -.22 : .22; g.save(); g.translate(q.A[0], max(q.A[1], top + 26 + i * 9)); g.scale(fx, 1); g.rotate(-q.rot); g.scale(b.z, b.z); const w = D.bird[b.b].w, h = D.bird[b.b].h; g.drawImage(cv, c.x, c.y, c.w, c.h, -w / 2 - 6, -h / 2 - 20, c.w / 1.5, c.h / 1.5); g.restore(); }); },
  };
}
// 대장장이 망치 든 팔: 어깨(1499,461)에서 돈다. 그림의 먹선 · 흰 저고리 · 살빛에 맞춘다
function arm(g, t) {
  const h = hammer(t), a = (21 - 98 * h) * R; g.save(); g.translate(1499 - h * 3.5, 461 - h * 1.5); g.rotate(a); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#3a281a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(12, 0); g.lineTo(27, 0); g.stroke(); g.strokeStyle = '#a9713a'; g.lineWidth = 1.5; g.stroke();   // 자루
  g.fillStyle = '#2b2a2e'; g.beginPath(); g.roundRect(23.6, -6, 6.6, 12.4, 1.4); g.fill(); g.fillStyle = '#6d6c74'; g.fillRect(24.7, -4.8, 1.7, 9.6);                         // 쇠머리
  g.strokeStyle = '#5a4634'; g.lineWidth = 8.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(10, 0); g.stroke(); g.strokeStyle = '#efe6d8'; g.lineWidth = 6.6; g.stroke(); g.strokeStyle = 'rgba(150,130,110,.45)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(1, 2.2); g.lineTo(9.6, 2.2); g.stroke();
  g.fillStyle = '#5a3420'; g.beginPath(); g.arc(14, 0, 3.5, 0, 7); g.fill(); g.fillStyle = '#e2a577'; g.beginPath(); g.arc(14, -.1, 2.7, 0, 7); g.fill(); g.restore();
}
// 훈장님 회초리: 든 손을 따라 돈다
function stick(g, p) {
  const a = p.ar * R, hx = 1902 + (-12) * cos(a) - (-2) * sin(a) + p.dx, hy = 206 + (-12) * sin(a) + (-2) * cos(a) + p.dy, b = (-118 + p.ar * 1.5) * R; g.save(); g.lineCap = 'round'; g.beginPath(); g.moveTo(hx - cos(b) * 4, hy - sin(b) * 4); g.lineTo(hx + cos(b) * 25, hy + sin(b) * 25); g.strokeStyle = '#3f2410'; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = '#c98d4b'; g.lineWidth = 1.3; g.stroke(); g.restore();
}
// 모루 위 달군 쇠 · 불꽃 · 화덕 불빛
function metal(g, t) {
  const u = t / HIT % 1, since = (u - .75 + 1) % 1 * HIT, hot = Math.exp(-since * 2.2), n = floor(t / HIT - .75);
  g.save(); g.lineCap = 'round'; g.strokeStyle = '#b5320f'; g.lineWidth = 4; g.beginPath(); g.moveTo(1514, 470.5); g.lineTo(1531, 471.5); g.stroke(); g.strokeStyle = `rgb(255,${150 + 90 * hot | 0},${50 + 120 * hot | 0})`; g.lineWidth = 2.4; g.stroke();
  g.globalCompositeOperation = 'lighter'; const gl = (x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,150,50,${a})`); q.addColorStop(1, 'rgba(255,90,10,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  gl(1523, 471, 13 + 9 * hot, .35 + .4 * hot); gl(1556, 450, 27, .3 + .12 * sin(t * 9.1) + .1 * sin(t * 14.3 + 1));
  if (since < .5) for (let i = 0; i < 9; i++) { const a = -PI * (.08 + .84 * hash(n * 13 + i)), v = 46 + 60 * hash(n * 7 + i * 3), x = 1524 + cos(a) * v * since, y = 469 + sin(a) * v * since + 120 * since * since; g.strokeStyle = `rgba(255,${190 + 50 * hash(i) | 0},90,${1 - since * 2})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - cos(a) * 3.4, y - sin(a) * 3.4 - since * 4); g.stroke(); }
  g.restore();
}
// 베틀 바디: 베 위를 오르내리는 가로대와 지나가는 북
function bar(g, t) {
  const k = loom(t), y = 466 + (1 - k) * 15, x = 1052 - (y - 458) * .4, u = t / LOOM, b = u % 1, dir = floor(u) % 2 ? -1 : 1; g.save(); g.lineCap = 'round';
  g.strokeStyle = '#4a2f18'; g.lineWidth = 3.6; g.beginPath(); g.moveTo(x - 7.5, y - .5); g.lineTo(x + 9, y + .8); g.stroke(); g.strokeStyle = '#b98246'; g.lineWidth = 2; g.stroke();
  if (b > .02 && b < .42) { const q = ss((b - .02) / .4) * 2 - 1, sx = 1047 + dir * q * 7; g.fillStyle = '#5b3516'; g.beginPath(); g.ellipse(sx, 484, 3.6, 1.5, .08, 0, 7); g.fill(); g.fillStyle = '#e3b06a'; g.beginPath(); g.ellipse(sx, 483.7, 2.5, .8, .08, 0, 7); g.fill(); }
  g.restore();
}

// ---- 물: 물길 지도(hub_flow.webp)가 적어 둔 쪽으로 물살 무늬를 길게 끌며 흘린다. 두 겹을 번갈아 띄워 되풀이가 보이지 않는다 ----
export function makeHubFlow(map) {
  const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 540;
  const G = glProg(cv, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}', `precision highp float;varying vec2 v;uniform sampler2D m,n;uniform float t;
    float lic(vec2 p,vec2 d,vec2 k,float len){float s=0.;for(int i=-4;i<5;i++)s+=texture2D(n,(p+d*float(i)*len)*k).r;return s/9.;}
    void main(){vec3 a=texture2D(m,vec2(v.x,v.y*.5*.998)).rgb;if(a.b<.02){gl_FragColor=vec4(0.);return;}float f=texture2D(m,vec2(v.x,.501+v.y*.498)).b/a.b;vec2 d=a.rg*2.-1.;float sp=length(d);vec2 u=sp>.02?d/sp:vec2(1.,0.);
    vec2 p=v*vec2(1280.,540.);float sh=texture2D(n,p*.0016).g*.35;float w=mix(1.,1.5,f),q=t*.75*w+sh,h0=fract(q),h1=fract(q+.5),tr=mix(38.,44.,f)*(.35+sp);vec2 k=vec2(1./150.),o=floor(vec2(q,q+.5))*.37;float len=mix(1.,1.3,f);
    float m1=abs(h0*2.-1.),c=.5+(mix(lic(p-u*tr*h0+o.x*91.,u,k,len),lic(p-u*tr*h1+o.y*91.+37.,u,k,len),m1)-.5)/sqrt(m1*m1+(1.-m1)*(1.-m1));
    float hi=smoothstep(.53,.62,c),lo=smoothstep(.465,.37,c);float A=a.b*(hi*mix(.62,.8,f)+lo*mix(.34,.3,f));vec3 C=mix(vec3(.05,.27,.46),vec3(1.),hi/(hi+lo+.001));gl_FragColor=vec4(C*A,A);}`); if (!G) return null;
  const [gl, P] = G; let dead = false, last = -1; cv.addEventListener('webglcontextlost', () => { dead = true; }); const U = n => gl.getUniformLocation(P, n);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, map); texSet(gl, gl.CLAMP_TO_EDGE);
  const N = 128, z = new Uint8Array(N * N * 4), lay = (o, s) => (x, y) => { const f = N / o, i = floor(x / f), j = floor(y / f), u = ss(x / f - i), v = ss(y / f - j), r = (a, b) => hash(((a + o) % o) * 57 + ((b + o) % o) * 131 + s); return (r(i, j) * (1 - u) + r(i + 1, j) * u) * (1 - v) + (r(i, j + 1) * (1 - u) + r(i + 1, j + 1) * u) * v; }, a = lay(64, 1), b = lay(128, 9), c = lay(8, 5);   // 이음매 없는 잡음
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { z[i] = 255 * (a(x, y) * .7 + b(x, y) * .3); z[i + 1] = 255 * c(x, y); z[i + 3] = 255; }
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, z); texSet(gl, gl.REPEAT);
  gl.uniform1i(U('m'), 0); gl.uniform1i(U('n'), 1); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const ap = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, 1280, 540); const ut = U('t');
  return { get ok() { return !dead; }, at(t) { const f = floor(t * 24); if (f !== last) { last = f; gl.uniform1f(ut, (f / 24) % 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } return cv; } };
}
