// 관절 방식(제작지침 2-4): 그림 한 벌을 그물로 나눠 관절마다 휜다. 흥부와 놀부를 포함해 누구에게나 필요에 따라 쓴다(2026-12-29 아강님).
// 점마다 「이 관절을 얼마나 따라가나」(0~100)가 있고, 먼 관절부터 몸통 쪽으로 돌린다. 뼈대 자료는 episodes/<편>/joint.js
const TAU = Math.PI * 2, D2R = Math.PI / 180, s = Math.sin, up0 = Math.max;
const FOOT = { woman: [110, 358], granny: [112, 325], scholar: [92, 366] }, TALL = { woman: 351, granny: 321, scholar: 362 }, KNEE = { woman: [200, 330], granny: [200, 300], scholar: [200, 338] };
const MOUTH = { woman: [176, 76, 15, .55], granny: [191, 79, 17, .45] };          // 입 자리(윗입술), 너비, 다무는 만큼
// 한 사람의 자세. b = 박(1이 한 박), t = 초, A = 몸짓 크기(0~1)
const POSE = {
  woman(b, t, A) { return { sh: -6 + s(b * .5) * 9 * A, el: s(b) * 17 * A, wr: s(b - .8) * 15 * A, sp: s(b * .5 - .4) * 2.6 * A, sk: s(b * .5 - 1.5) * 3.2 * A, rb: s(b * .5 - 2) * 9 * A, hd: s(b * .5 + .5) * 4 * A, hop: up0(0, s(b)) * 7 * A, dip: 0, open: .35 + .65 * up0(0, s(b + .6)), blink: t % 2.9 < .12 }; },
  granny(b, t, A) { return { sh: 4 + s(b) * 8 * A, el: s(b - .5) * 9 * A, wr: s(b - 1.1) * 14 * A, sp: s(b * .5) * 3 * A, sk: s(b * .5 - 1.3) * 3 * A, rb: s(b * .5 - 1.7) * 8 * A, hd: s(b - .4) * 3.5 * A, hop: 0, dip: up0(0, s(b)) * 5 * A, open: .4 + .6 * up0(0, s(b * .5 + 1) ** 2) }; },
  scholar(b, t, A) { return { hd: -2 + s(b) * 5.5 * A, bd: s(b - .9) * 9 * A, sp: s(b * .5) * 2 * A, sk: s(b * .5 - 1.2) * 1.8 * A, rb: s(b * .5 - 1.6) * 7 * A, hop: 0, dip: up0(0, s(b)) * 3 * A, open: 1 }; },
};
// data = 뼈대 자료, img = 조각 그림 한 장. WebGL을 못 쓰면 null → 부르는 쪽이 멈춘 그림을 쓴다
export function makeJoint(data, img) {
  const names = Object.keys(data.who), CW = 300, CH = 330, cv = document.createElement('canvas'); cv.width = CW * names.length; cv.height = CH;
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return null;
  let dead = false; cv.addEventListener('webglcontextlost', () => { dead = true; });
  const sh = (t, c) => { const o = gl.createShader(t); gl.shaderSource(o, c); gl.compileShader(o); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 p,u;uniform vec2 r;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0,1);}'));
  gl.attachShader(P, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}'));
  gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null;
  gl.useProgram(P); gl.uniform2f(gl.getUniformLocation(P, 'r'), cv.width, cv.height); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  // 모두를 한 묶음으로: 점은 매 장 다시 보내고, 그림 자리와 세모는 한 번만
  const parts = []; let nv = 0, uv = [], tri = [];
  names.forEach((n, i) => { for (const q of data.who[n]) { const c = q.v.length / 2; for (let k = 0; k < c; k++) uv.push((q.v[2 * k] + q.o[0]) / data.size[0], (q.v[2 * k + 1] + q.o[1]) / data.size[1]); for (const t of q.t) tri.push(t + nv); parts.push({ n, i, q, at: nv, c }); nv += c; } });
  const out = new Float32Array(nv * 2), buf = (ty, d, u) => { const b = gl.createBuffer(); gl.bindBuffer(ty, b); gl.bufferData(ty, d, u); return b; }, ap = gl.getAttribLocation(P, 'p'), au = gl.getAttribLocation(P, 'u');
  buf(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW); gl.enableVertexAttribArray(au); gl.vertexAttribPointer(au, 2, gl.FLOAT, false, 0, 0);
  buf(gl.ARRAY_BUFFER, out, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tri), gl.STATIC_DRAW); gl.viewport(0, 0, cv.width, cv.height);
  const S = 280 / 362, BX = 128, BY = CH - 8;                                       // 한 칸 안의 크기와 발 자리
  return {
    get ok() { return !dead; },
    // beat = 흐른 박(소수까지), t = 초, amp = 몸짓 크기
    pose(beat, t, amp) {
      const PS = {}; names.forEach((n, i) => { PS[n] = POSE[n](beat * TAU + i * 1.1, t + i, amp); });
      for (const { n, i, q, at, c } of parts) {
        const p = PS[n], f = FOOT[n], kn = KNEE[n], m = MOUTH[n], hide = q.k === 'eye' && !p.blink, feet = q.k === 'feet', b = beat * TAU + i * 1.1, J = q.j.map(([k, v, w]) => [(p[k] || 0) * D2R / 100, v[0], v[1], w]).filter(j => j[0]);
        const hop = p.hop * (feet ? .55 : 1);
        for (let k = 0; k < c; k++) {
          const x0 = q.v[2 * k], y0 = q.v[2 * k + 1]; let x = x0, y = y0;
          if (hide) { out[2 * (at + k)] = out[2 * (at + k) + 1] = -9; continue; }
          for (const [a, px, py, w] of J) { const r = a * w[k]; if (!r) continue; const co = Math.cos(r), si = Math.sin(r), dx = x - px, dy = y - py; x = px + dx * co - dy * si; y = py + dx * si + dy * co; }
          if (q.k === 'head' && m) { const d = ((x0 - m[0]) ** 2 + (y0 - m[1]) ** 2) / (m[2] * m[2]); y -= Math.max(0, y0 - m[1] + 5) * Math.exp(-d * d) * m[3] * (1 - p.open) * amp; }   // 윗입술에 대고 아래를 여닫는다
          if (q.k === 'body') x += s(b * .5 + y0 * .045) * 1.6 * amp * Math.min(1, Math.max(0, (y0 - 190) / 120));                                                                     // 자락 물결
          if (!feet && p.dip) { let u = 1; if (q.k === 'body') { u = Math.min(1, Math.max(0, (kn[1] - y0) / (kn[1] - kn[0]))); u = u * u * (3 - 2 * u); } y += p.dip * u; }              // 발은 두고 무릎만 굽힌다
          out[2 * (at + k)] = i * CW + BX + (x - f[0]) * S; out[2 * (at + k) + 1] = BY + (y - f[1] - hop) * S;
        }
      }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferSubData(gl.ARRAY_BUFFER, 0, out); gl.drawElements(gl.TRIANGLES, tri.length, gl.UNSIGNED_SHORT, 0);
    },
    // g의 (x, 발 y)에 키 h로 그린다. flip = -1이면 뒤집는다
    put(g, n, x, y, h, flip = 1) { const i = names.indexOf(n), k = h / (TALL[n] * S); g.save(); g.translate(x, y); g.scale(flip * k, k); g.drawImage(cv, i * CW, 0, CW, CH, -BX, -BY, CW, CH); g.restore(); },
  };
}
