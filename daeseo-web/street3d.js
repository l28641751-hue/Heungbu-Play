// 길가 3D(공용): 비스듬한 집 그림(street/) 한 장을 앞면 · 옆면 · 지붕면으로 나눠 진짜 입체로 세운다. 처마 · 용마루 · 바닥 선이 모두 길 끝 한 점으로 모인다 (2026-12-28 아강님)
// 새 그림이 필요 없다: 그림 속 여덟 점(BLD)을 짚어 두면 면마다 원근을 풀어 입힌다. WebGL2가 없으면 null을 돌려주고, 부른 쪽이 2D로 그린다
// 점은 그림 너비 · 높이의 비율. xf 앞면과 옆면이 만나는 모서리 x · A 옆면 왼쪽 바닥 · b 모서리 바닥 · bf 앞면 바닥 선을 모서리까지 이은 높이 · C 앞면 먼 바닥 · v1 모서리 처마 · v2 먼 처마 · VL 옆면 왼쪽 처마 · R1 · R2 용마루 가까운 끝 · 먼 끝
// 크기(m): L 길이 · W 깊이 · e 처마 높이 · r 용마루 높이 · h 용마루가 처마보다 들어간 길이(우진각 · 팔작)
export const BLD = {
  choga1: { xf: .42, A: [.07, .935], b: 1, bf: 1.008, C: [.95, .865], v1: .46, v2: .5, VL: [.07, .47], R1: [.27, .08], R2: [.75, .19], L: 5.5, W: 4.4, e: 2.35, r: 4.3, h: [1, 1.2] },
  choga2: { xf: .292, A: [.03, .94], b: 1, bf: 1, C: [.975, .8], v1: .385, v2: .49, VL: [.03, .405], R1: [.23, .06], R2: [.63, .2], L: 8, W: 3.2, e: 2.55, r: 4.3, h: [.9, 2] },
  jumak: { xf: .352, A: [.03, .935], b: 1, bf: 1, C: [.97, .8], v1: .385, v2: .485, VL: [.03, .41], R1: [.23, .07], R2: [.8, .3], L: 7.5, W: 3.2, e: 2.55, r: 4.3, h: [.8, 1.2] },
  giwa1: { xf: .362, A: [.045, .955], b: 1, bf: 1, C: [.97, .865], v1: .3, v2: .44, VL: [.045, .365], R1: [.25, .03], R2: [.79, .235], L: 7, W: 4.6, e: 2.95, r: 5, h: [.45, .6] },
  nugak: { xf: .362, A: [.05, .96], b: 1, bf: 1, C: [.93, .908], v1: .17, v2: .345, VL: [.05, .27], R1: [.26, .03], R2: [.73, .205], L: 7.5, W: 4.8, e: 4.8, r: 6.9, h: [.45, .6] },
  s_chicken: { xf: .32, A: [.085, .915], b: .985, bf: 1.06, C: [.975, .793], v1: .335, v2: .4, VL: [.085, .37], R1: [.27, .04], R2: [.86, .245], L: 5.4, W: 3.6, e: 2.4, r: 3.9, h: [.5, .4] },
  s_onggi: { xf: .262, A: [.065, .9], b: .965, bf: 1.08, C: [.975, .737], v1: .285, v2: .4, VL: [.065, .335], R1: [.2, .03], R2: [.84, .21], L: 5.4, W: 3.6, e: 2.4, r: 3.9, h: [.5, .5] },
  s_cloth: { xf: .272, A: [.06, .925], b: .985, bf: 1.047, C: [.95, .785], v1: .24, v2: .385, VL: [.06, .36], R1: [.18, .03], R2: [.755, .195], L: 5.4, W: 3.6, e: 2.65, r: 4.2, h: [0, .3] },
  s_fish: { xf: .205, A: [.045, .915], b: .965, bf: 1.077, C: [.975, .73], v1: .235, v2: .35, VL: [.045, .29], R1: [.17, .03], R2: [.87, .22], L: 5.4, W: 3.6, e: 2.45, r: 3.75, h: [0, .2] },
  s_fruit: { xf: .205, A: [.035, .895], b: .965, bf: 1.08, C: [.975, .702], v1: .27, v2: .355, VL: [.035, .285], R1: [.17, .03], R2: [.87, .215], L: 5.4, W: 3.6, e: 2.45, r: 3.75, h: [0, .2] },
  s_grain: { xf: .25, A: [.065, .885], b: .965, bf: 1.062, C: [.98, .732], v1: .3, v2: .39, VL: [.065, .31], R1: [.2, .03], R2: [.85, .225], L: 5.4, W: 3.6, e: 2.4, r: 3.9, h: [.5, .4] }
};
// 네 점 (s,t)→(u,v)의 원근 변환을 푼다: 반환 f(s,t) = [u·q, v·q, q]
function homo(P, Q) {
  const M = []; for (let i = 0; i < 4; i++) { const [s, t] = P[i], [u, v] = Q[i]; M.push([s, t, 1, 0, 0, 0, -s * u, -t * u, u], [0, 0, 0, s, t, 1, -s * v, -t * v, v]); }
  for (let i = 0; i < 8; i++) { let p = i; for (let j = i + 1; j < 8; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;[M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < 8; j++) if (j !== i) { const k = M[j][i] / M[i][i]; if (k) for (let c = i; c < 9; c++) M[j][c] -= k * M[i][c]; } }
  const h = M.map((r, i) => r[8] / r[i]); return (s, t) => [h[0] * s + h[1] * t + h[2], h[3] * s + h[4] * t + h[5], h[6] * s + h[7] * t + 1];
}
const VS = `#version 300 es
in vec3 p; in vec3 u; in float l; uniform vec4 cam; uniform vec4 scr; uniform vec3 o; uniform float sd, k; out vec3 vu; out float vl, vd; out vec3 vw;
void main(){ vec3 w=vec3(sd*(p.x*k+o.x),p.y*k+o.y,p.z*k+o.z); float d=w.z-cam.z,dd=clamp(d,0.,60.); float b=cam.w*(dd-4.)*(dd-4.)*.27;
 gl_Position=vec4((w.x-cam.x)*scr.x+b*scr.w*d,d*scr.z-(cam.y-w.y)*scr.y,0.,d); vu=u; vl=l; vd=d; vw=w; }`;
const FS = `#version 300 es
precision highp float; in vec3 vu; in float vl, vd; in vec3 vw; uniform sampler2D tx, t2; uniform int m; uniform float a, far; uniform vec3 hz; uniform vec2 rp; out vec4 c;
void main(){ float f=smoothstep(18.,far,vd)*.62, al=a*(1.-smoothstep(far-16.,far,vd));
 if(m==1){ vec2 q=vw.xz*.25; vec3 d=texture(tx,q).rgb, g=texture(t2,q*.8).rgb; float n=texture(tx,q*.31+.37).g, n2=texture(tx,q*1.7+.11).g; d*=.72+n*.46; g=mix(g,texture(t2,q*2.3).rgb,.5)*(.5+texture(t2,q*.13).g*.6);
  float e=(vw.x<0.?vu.x:vu.y)+(n-.62)*1.9+(n2-.62)*1.1, x=abs(vw.x); vec3 r=mix(d,mix(d*.8,g,.45),smoothstep(e-.45,e-.05,x)); r=mix(r,g,smoothstep(e-.05,e+.35,x));
  float t=smoothstep(.55,.0,abs(x-1.75))*.1; r*=1.-t; float s=vw.x<0.?vu.z:.0; if(s>0.){ float y=x-(4.7-s)+(sin(vw.z*2.1)*.12+sin(vw.z*5.3)*.05); r=mix(r,r*vec3(.6,.57,.66),smoothstep(-.12,.14,y)); }
  float k=smoothstep(4.2,4.7,x)*step(3.,vl); r*=1.-k*.35; c=vec4(mix(r,hz,f),1.)*(1.-smoothstep(far-10.,far+20.,vd)); return; }
 if(m==2){ float w=sin(vw.z*3.1+vw.x*.7)*sin(vw.x*2.3-vw.z*.6); vec3 r=mix(vec3(.36,.42,.30),vec3(.62,.78,.84),smoothstep(3.,26.,vd)*.75+w*.05); c=vec4(mix(r,hz,f),1.)*al; return; }
 if(m==4){ float n=texture(tx,vw.xz*.21).g+texture(tx,vw.xz*.47+.3).g*.7; float r=length(vu.xy); c=vec4(vec3(.16,.10,.10),1.)*smoothstep(.0,.16,1.42-r*.62-n*.62)*smoothstep(1.,.8,r)*.42*al; return; }   // 나무 그늘: 잎 사이로 해가 새는 얼룩
 vec2 q=vu.xy/vu.z; if(m==0&&(q.x<0.||q.y<0.||q.x>1.||q.y>1.)) discard; vec4 t=texture(tx,q); c=vec4(mix(t.rgb*vl,hz*t.a,f),t.a)*al; }`;
export function makeStreet(IMG) {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null; let dead = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; });
  const sh = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(q)); dead = true; } return q; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'u'); gl.bindAttribLocation(pr, 2, 'l'); gl.linkProgram(pr); if (dead) return null; gl.useProgram(pr);
  const U = {}; for (const n of ['cam', 'scr', 'o', 'sd', 'k', 'm', 'a', 'far', 'hz', 'tx', 't2']) U[n] = gl.getUniformLocation(pr, n); gl.uniform1i(U.tx, 0); gl.uniform1i(U.t2, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const an = gl.getExtension('EXT_texture_filter_anisotropic');
  const TEX = new Map(), tex = (n, rep) => { let t = TEX.get(n); if (t) return t; const im = IMG[n]; if (!im || !im.width || im.complete === false) return null; t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); TEX.set(n, t); return t; };
  const mesh = v => { const q = gl.createVertexArray(); gl.bindVertexArray(q); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); [3, 3, 1].reduce((o, n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o); return o + n * 4; }, 0); q.n = v.length / 7; return q; };
  const quad = (V, a, b, c, d) => V.push(...a, ...b, ...c, ...a, ...c, ...d);
  // 집 한 채: x는 길가(0)에서 바깥으로, z는 앞으로. 순서는 옆면 → 옆 박공 → 앞면 → 지붕(서로 가리지 않는다)
  const BM = {}; function house(n) {
    if (BM[n]) return BM[n]; const B = BLD[n], { L, W, e, r } = B, V = [], xf = B.xf, SEG = 6;
    const gH = homo([[W, 0], [0, 0], [0, e], [W, e]], [B.A, [xf, B.b], [xf, B.v1], B.VL]), G = (x, y) => [x, y, 0, ...gH(x, y), .8], o = W * .16; quad(V, G(W + o, -.02), G(0, -.02), G(0, e), G(W + o, e));
    const T = (a, b, c) => [a * W + c * W / 2, (a + b) * e + c * r, c * B.h[0], a * B.VL[0] + b * xf + c * B.R1[0], a * B.VL[1] + b * B.v1 + c * B.R1[1], 1, .86]; V.push(...T(0, 1, 0), ...T(0, -.14, 1.14), ...T(.62, -.2, .58), ...T(0, 1, 0), ...T(.62, -.2, .58), ...T(1.2, -.2, 0));
    const fH = homo([[0, 0], [L, 0], [L, e], [0, e]], [[xf, B.bf], B.C, [B.C[0], B.v2], [xf, B.v1]]), F = (z, y) => [0, y, z, ...fH(z, y), 1]; for (let i = SEG - 1; i >= 0; i--) { const a = i / SEG * L, b = i === SEG - 1 ? L * 1.012 : (i + 1) / SEG * L; quad(V, F(a, -.02), F(b, -.02), F(b, e), F(a, e)); }
    const [h1, h2] = B.h, rH = homo([[0, 0], [L, 0], [L - h2, 1], [h1, 1]], [[xf, B.v1], [B.C[0], B.v2], B.R2, B.R1]), Rf = (k, t) => { const z0 = h1 * t, z1 = L * 1.05 - h2 * t, z = z0 + (z1 - z0) * k; return [t * W / 2, e + (r - e) * t, z, ...rH(z, t), 1.04]; }; for (let i = SEG - 1; i >= 0; i--) quad(V, Rf(i / SEG, 0), Rf((i + 1) / SEG, 0), Rf((i + 1) / SEG, 1.14), Rf(i / SEG, 1.14));
    return (BM[n] = mesh(V)); }
  // 돌 축대(앞면 + 옆면) · 담(길을 따라): 띠 그림 네 줄 가운데 row
  const boxes = {}; function box(L, W, h, row, face) { const id = [L, W, h, row, face].join(); if (boxes[id]) return boxes[id]; const V = [], im = IMG.hen_wall, PX = 1 / 11.3, y0 = (row + .14) / 4, y1 = (row + .97) / 4, Q = (x, y, z, s, l) => [x, y, z, s * PX, y1 + (y0 - y1) * y / h, 1, l]; if (face) quad(V, Q(W, 0, 0, W, .78), Q(0, 0, 0, 0, .78), Q(0, h, 0, 0, .78), Q(W, h, 0, W, .78)); for (let i = 3; i >= 0; i--) { const a = L * i / 4, b = L * (i + 1) / 4; quad(V, Q(0, 0, a, a, .96), Q(0, 0, b, b, .96), Q(0, h, b, b, .96), Q(0, h, a, a, .96)); } return (boxes[id] = mesh(V)); }
  // 논: 물 댄 바닥 + 줄 맞춰 심은 벼(먼 줄부터). 가운데 논둑 한 줄
  const PD = {}; function paddy(L) { if (PD[L]) return PD[L]; const w = [], V = [], b = []; for (let z = L; z > 0; z -= 2) { const a = Math.max(0, z - 2); quad(w, [1.2, -.06, a, 0, 0, 1, 1], [34, -.06, a, 0, 0, 1, 1], [34, -.06, z, 0, 0, 1, 1], [1.2, -.06, z, 0, 0, 1, 1]); }
    let i = 0; for (let z = L - .35; z > .3; z -= .42, i++) { const h = .68 + Math.sin(i * 7.3) * .05, l = .86 + (i & 1) * .1, u = (i * .37) % 1, q = (x0, x1) => { const k = x => u + x / 3.4; quad(V, [x0, -.06, z, k(x0), 1, 1, l], [x1, -.06, z, k(x1), 1, 1, l], [x1, h, z, k(x1), .02, 1, l], [x0, h, z, k(x0), .02, 1, l]); }; q(1.5, 9); q(9.9, 20); q(20.9, 34); }
    for (const [x, l] of [[1.75, .84], [1.42, .98]]) for (let z = L - 1; z > -1; z--) { const a = Math.max(.2, z), b = Math.min(L - .2, z + 1), p = (y, w) => [x, w ? .62 : -.06, y, y / 3.4 + x, w ? .02 : 1, 1, l]; if (b > a) quad(V, p(a, 0), p(b, 0), p(b, 1), p(a, 1)); }   // 길 쪽 가장자리 두 줄
    return (PD[L] = { w: mesh(w), r: mesh(V) }); }
  const BB = {}, bill = (n, h, ar, base) => BB[n] || (BB[n] = (() => { const w = h * ar / 2, V = []; quad(V, [-w, -h * base, 0, 0, 1, 1, 1], [w, -h * base, 0, 1, 1, 1, 1], [w, h * (1 - base), 0, 1, 0, 1, 1], [-w, h * (1 - base), 0, 0, 0, 1, 1]); return mesh(V); })());
  let GM = null, gid = 0; const ground = (LP, edge) => { if (GM && gid === LP) return GM; gid = LP; const V = [], X = [-60, -14, -7, -4.7, -3, 0, 3, 4.7, 7, 14, 60]; for (let z = LP - 1; z >= 0; z--) { const a = edge(z), b = edge(z + 1); for (let i = 0; i < X.length - 1; i++) { const s = X[i + 1] <= 0 ? 0 : 1; const v = (x, q, E) => [x, 0, q, E[0], E[1], E[2], E[3 + s]]; quad(V, v(X[i], z, a), v(X[i + 1], z, a), v(X[i + 1], z + 1, b), v(X[i], z + 1, b)); } } return (GM = mesh(V)); };
  const draw = (q, t, m, o, sd = 1, k = 1, a = 1) => { gl.uniform1i(U.m, m); gl.uniform3f(U.o, ...o); gl.uniform1f(U.sd, sd); gl.uniform1f(U.k, k); gl.uniform1f(U.a, a); if (t) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); } gl.bindVertexArray(q); gl.drawArrays(gl.TRIANGLES, 0, q.n); };
  let SD = null; const shadeM = () => { if (SD) return SD; const V = []; for (let i = 3; i >= 0; i--) { const a = i / 2 - 1, b = a + .5; quad(V, [-1, 0, a, -1, a, 1, 1], [1, 0, a, 1, a, 1, 1], [1, 0, b, 1, b, 1, 1], [-1, 0, b, -1, b, 1, 1]); } return (SD = mesh(V)); };
  const MG = 40;
  return {
    cv, M: MG, get dead() { return dead; }, tex, 
    // v: { VW, VH, px 화면 1칸의 실제 칸 수, cam, H, SH 지평선 y, bend, far, hz 먼 빛 }
    begin(v) { const w = Math.round((v.VW + MG * 2) * v.px), h = Math.round((v.VH + MG * 2) * v.px); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const W = v.VW + MG * 2, HH = v.VH + MG * 2, f = 785 * v.cam.fov * 2; gl.uniform4f(U.cam, v.cam.x, v.H, v.cam.z, v.bend); gl.uniform4f(U.scr, f / W, f / HH, 1 - 2 * (v.SH + MG) / HH, 2 / W); gl.uniform1f(U.far, v.far); gl.uniform3f(U.hz, ...v.hz); },
    ground(LP, edge, z) { const a = tex('street/t_dirt', 1), b = tex('street/t_grass', 1); if (!a || !b) return false; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b); draw(ground(LP, edge), a, 1, [0, 0, z]); return true; },
    house(n, x, y, z, sd, k = 1, a = 1) { const t = tex('street/' + n); if (t) draw(house(n), t, 0, [x, y, z], sd, k, a); },
    box(L, W, h, row, face, x, y, z, sd) { const t = tex('hen_wall'); if (t) draw(box(L, W, h, row, face), t, 0, [x, y, z], sd); },
    paddy(L, x, z, sd, rows = true) { const p = paddy(L), t = tex('street/t_rice', 1); draw(p.w, null, 2, [x, 0, z], sd); if (t && rows) draw(p.r, t, 3, [x, 0, z], sd); },
    shade(x, z, r, a = 1) { const t = tex('street/t_dirt', 1); if (t) draw(shadeM(), t, 4, [x, 0, z], 1, r, a); },
    bill(n, h, ar, base, x, y, z, flip, a) { const t = tex(n); if (t) draw(bill(n, h, ar, base), t, 0, [x * flip, y, z], flip, 1, a); }
  };
}
