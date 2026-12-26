// 붓글씨 미니게임: 입춘대길 획 따라 쓰기 (0~100 칸 좌표)
export const CHARS = [
  { ch: '입', strokes: [
    circle(32, 28, 15), [[70, 8], [70, 52]],
    [[25, 60], [25, 92]], [[75, 60], [75, 92]], [[25, 76], [75, 76]], [[25, 92], [75, 92]],
  ] },
  { ch: '춘', strokes: [
    [[50, 5], [50, 13]], [[30, 18], [66, 18], [32, 42]], [[52, 28], [72, 42]],   // ㅊ 세 획: 꼭지 · 가로 꺾어 삐침 · 파임
    [[14, 52], [86, 52]], [[50, 52], [50, 66]], [[26, 70], [26, 92], [80, 92]],
  ] },
  { ch: '대', strokes: [
    [[12, 20], [52, 20]], [[12, 20], [12, 78], [54, 78]],
    [[66, 8], [66, 94]], [[66, 48], [80, 48]], [[82, 8], [82, 94]],
  ] },
  { ch: '길', strokes: [
    [[14, 12], [56, 12], [48, 46]], [[74, 6], [74, 52]],
    [[22, 58], [72, 58], [72, 73]], [[22, 73], [72, 73]], [[22, 73], [22, 90], [78, 90]],   // ㄹ 세 획: ㄱ · ㅡ · ㄴ
  ] },
];
function circle(cx, cy, r) {
  const p = [];
  for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 - i / 24 * Math.PI * 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return p;
}
export function samplePath(pts, step = 2.5) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / step));
    for (let k = 0; k < n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}
// 사용자가 그은 선(칸 좌표)을 채점: 0~1
export function scoreStroke(guide, user, tol = 10) {
  if (user.length < 2) return 0;
  const G = samplePath(guide), U = samplePath(user, 2);
  const near = (p, Q) => { let m = 1e9; for (const q of Q) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
  const cov = G.filter(p => near(p, U) < tol).length / G.length;
  const acc = U.filter(p => near(p, G) < tol * 1.3).length / U.length;
  // 시작점을 맞췄는가 (획 순서·방향)
  const startOk = Math.hypot(user[0][0] - guide[0][0], user[0][1] - guide[0][1]) < tol * 2.2 ? 1 : 0.75;
  return Math.max(0, Math.min(1, (cov * 0.65 + acc * 0.35) * startOk));
}
export const TOTAL_STROKES = CHARS.reduce((a, c) => a + c.strokes.length, 0);
