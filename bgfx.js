// 흥부야 부자되자 — 배경 움직임(bgfx): 연기 · 구름 · 불빛 · 모닥불 · 바람에 흔들리는 풀 · 둥지 · 날아가는 새 · 반짝임 (2026-12-21, 제작지침 19-71)
// 편 묶음의 bgfx.js(tools/bake_bgfx.py 가 만든 자료, 그림 2546×1080 좌표)를 받아, 배경을 그린 바로 뒤(인물보다 뒤)에 그린다.
// 연기 · 구름은 미리 구운 오퍼시티 맵 시트, 풀은 그림을 작은 칸으로 나눠 칸마다 바람결만큼 옆으로 옮겨 그린다(그림을 새로 뽑지 않음).
export function makeBgfx({ ctx, IMG, loadImg }) {
  let FX = null, glow = null;
  const now = () => performance.now() / 1000;
  function glowSprite() {   // 불빛 번짐 한 장(코드로 그린다)
    if (glow) return glow; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,200,110,0.9)'); r.addColorStop(0.35, 'rgba(255,170,70,0.45)'); r.addColorStop(1, 'rgba(255,140,40,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); return (glow = c);
  }
  const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function set(fx) {
    FX = fx || null; if (!FX) return;
    const need = new Set(); for (const L of Object.values(FX)) for (const e of L) { if (e.sheet) need.add(e.sheet); if (e.img) need.add(e.img); }
    for (const n of need) if (!IMG[n]) loadImg(n);
  }
  function frameDraw(im, e, i, x, y, w, h, a) {
    const c = i % e.cols, r = Math.floor(i / e.cols); ctx.globalAlpha = a; ctx.drawImage(im, c * e.fw, r * e.fh, e.fw, e.fh, x, y, w, h);
  }
  const D = {
    smoke(e, src, ox, oy, s, t) {   // 초당 fps 장, 이웃한 두 장을 섞어 부드럽게
      const im = IMG[e.sheet]; if (!im) return; const f = t * e.fps, i = Math.floor(f) % e.n, j = (i + 1) % e.n, k = f - Math.floor(f);
      const H = e.h * s, W = H * e.fw / e.fh, x = ox + e.x * s - W * e.ax, y = oy + e.y * s - H;
      frameDraw(im, e, i, x, y, W, H, e.alpha * (1 - k)); frameDraw(im, e, j, x, y, W, H, e.alpha * k); ctx.globalAlpha = 1;
    },
    cloud(e, src, ox, oy, s, t) {   // 가로로 이어지는 구름 무늬 두 겹이 서로 다른 빠르기로 흐른다
      const im = IMG[e.img]; if (!im) return; const H = (e.y1 - e.y0) * s, y = oy + e.y0 * s, Wi = (src.width) * s;
      ctx.save(); ctx.beginPath(); ctx.rect(ox, y, Wi, H); ctx.clip();
      for (const [sp, sc, a] of [[1, 1.6, e.alpha], [2.1, 0.9, e.alpha * 0.5]]) {
        const tw = e.w * (H / e.h) * sc, off = ((t * e.speed * sp * s) % tw + tw) % tw;
        ctx.globalAlpha = a; for (let x = ox - off; x < ox + Wi; x += tw) ctx.drawImage(im, x, y, tw + 1, H);
      }
      ctx.restore(); ctx.globalAlpha = 1;
    },
    light(e, src, ox, oy, s, t) {   // 집집마다 다른 박자로 밝았다 덜 밝았다
      const g = glowSprite(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      e.pts.forEach(([x, y, r], i) => {
        const p = hash(i) * 6.28, k1 = 2 + Math.floor(hash(i + 9) * 3), k2 = 14 + Math.floor(hash(i + 3) * 12), ph = 2 * Math.PI * t / 8;
        const f = 0.5 + 0.5 * Math.sin(ph * k1 + p) + 0.1 * Math.sin(ph * k2 + p * 2), R = r * s * 2.2;
        ctx.globalAlpha = Math.max(0, 0.12 + 0.3 * f); ctx.drawImage(g, ox + x * s - R, oy + y * s - R, R * 2, R * 2);
      });
      ctx.restore();
    },
    fire(e, src, ox, oy, s, t) {
      const g = glowSprite(), ph = 2 * Math.PI * t / 8, f = 0.6 + 0.25 * Math.sin(ph * 11) + 0.15 * Math.sin(ph * 29 + 1), R = e.r * s * 3.2;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * f; ctx.drawImage(g, ox + e.x * s - R, oy + e.y * s - R * 1.1, R * 2, R * 2); ctx.restore();
    },
    seq(e, src, ox, oy, s, t) {   // 초당 6장 되풀이(둥지 · 동물)
      const im = IMG[e.sheet]; if (!im) return; const i = Math.floor(t * e.fps) % e.n;
      frameDraw(im, e, i, ox + e.x * s, oy + e.y * s, e.fw * s, e.fh * s, 1); ctx.globalAlpha = 1;
    },
    birds(e, src, ox, oy, s, t) {   // 새가 길을 따라 날아가며 작아지고 흐려진다
      const im = IMG[e.sheet]; if (!im) return; const P = e.path, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      const at = u => { const d = u * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; };
      const n = Math.round(8 / e.every);
      for (let b = 0; b < n; b++) {
        const age = ((t - b * e.every) % 8 + 8) % 8; if (age > e.travel) continue;
        const u = age / e.travel, [px, py] = at(u), sc = 1 - e.shrink * u, a = Math.min(1, age / 0.4) * Math.min(1, (1 - u) / 0.12);
        const jx = (hash(b) - 0.5) * 50, jy = (hash(b + 5) - 0.5) * 70 + Math.sin(age * 3 + b) * 4, fi = (Math.floor(t * e.fps) + Math.floor(hash(b + 2) * 12)) % e.n;
        const k = sc * s, W = e.fw * k, H = e.fh * k; frameDraw(im, e, fi, ox + (px + jx * 0.5) * s - e.ax * k, oy + (py + jy * 0.5) * s - e.ay * k, W, H, a);
      }
      ctx.globalAlpha = 1;
    },
    twinkle(e, src, ox, oy, s, t) {
      const P = e.path, ph = 2 * Math.PI * t / 8; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,235,170,1)';
      for (let i = 0; i < e.n; i++) {
        const u = hash(i + 40), seg = Math.min(P.length - 2, Math.floor(u * (P.length - 1))), k = u * (P.length - 1) - seg;
        const x = P[seg][0] + (P[seg + 1][0] - P[seg][0]) * k + (hash(i + 70) - 0.5) * 28, y = P[seg][1] + (P[seg + 1][1] - P[seg][1]) * k + (hash(i + 90) - 0.5) * 20;
        const f = Math.pow(Math.max(0, Math.sin(ph * (2 + Math.floor(hash(i) * 4)) + hash(i + 7) * 6.28)), 6); if (f < 0.05) continue;
        const r = 3 * s * 2; ctx.globalAlpha = f; ctx.fillRect(ox + x * s - r, oy + y * s - 0.6, r * 2, 1.2); ctx.fillRect(ox + x * s - 0.6, oy + y * s - r, 1.2, r * 2);
      }
      ctx.restore(); ctx.globalAlpha = 1;
    },
    sway(e, src, ox, oy, s, t) {   // 칸마다 세기(0~9) × 바람결만큼 옆으로 옮겨 다시 그린다. 뿌리(아래)는 세기가 0
      const ph = t / 8, kk = src.width / 2546;
      for (const R of e.rects) {
        const gw = R.w / R.tw;
        for (let gi = 0; gi < R.g.length; gi++) {
          const q = R.g.charCodeAt(gi) - 48; if (q <= 0) continue;
          const cx = gi % gw, cy = Math.floor(gi / gw), sx = R.x + cx * R.tw, sy = R.y + cy * R.th;
          const n = Math.sin(sx * 0.0105 - ph * 2 * Math.PI) * 0.6 + Math.sin(sx * 0.027 + 1.3 - ph * 4 * Math.PI) * 0.4;
          const g = 1 + 0.5 * Math.sin(ph * 4 * Math.PI), dx = (n * e.amp * 1.3 * g + 0.4 * Math.sin(ph * 8 * Math.PI)) * q / 9;
          ctx.drawImage(src, sx * kk, sy * kk, R.tw * kk, R.th * kk, ox + (sx + dx) * s, oy + sy * s, R.tw * s + 0.6, R.th * s + 0.6);
        }
      }
    },
  };
  // name: 'bg1'·'bg2'·'bg3'·'minibg'·'evbg', src: 그 그림(또는 이음 캔버스), ox·oy: 그림 왼쪽 위의 화면 자리, s: 그림 1px의 화면 크기
  function draw(name, src, ox, oy, s, t = now()) {
    if (!FX || !FX[name] || !src) return; const k = src.width / 2546;   // 그림 크기가 2546이 아니어도 맞춘다
    for (const e of FX[name]) { const f = D[e.k]; if (f) f(e, src, ox, oy, s * k, t); }
  }
  return { set, draw, has: name => !!(FX && FX[name]) };
}
