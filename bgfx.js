// 흥부야 부자되자 — 배경 움직임(bgfx): 연기 · 냇물 · 버들가지 · 구름 · 안개 · 불빛 · 물레방아 · 모닥불 · 바람에 흔들리는 풀 · 둥지 · 날아가는 새 · 반짝임 (2026-12-21, 제작지침 19-71)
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
  let water = null, mist = null;
  const off = (x, w) => x + w < 0 || x > ctx.canvas.width / (ctx.getTransform().a || 1);   // 화면 밖이면 그리지 않는다
  function layer(g, tl, cw, ch, z, dx, dy, a) {   // 무늬를 z배로 깔고 (dx, dy)만큼 흘린다. 무늬 길이마다 이어진다
    const w = tl.width * z, h = tl.height * z, x0 = -(((-dx * z) % w + w) % w), y0 = -(((-dy * z) % h + h) % h); g.globalAlpha = a;
    for (let y = y0; y < ch; y += h) for (let x = x0; x < cw; x += w) g.drawImage(tl, x, y, w, h);
  }
  const D = {
    smoke(e, src, ox, oy, s, t) {   // 초당 fps 장, 이웃한 두 장을 섞어 부드럽게
      const im = IMG[e.sheet]; if (!im) return; const f = (t + (e.ph || 0)) * e.fps, i = Math.floor(f) % e.n, j = (i + 1) % e.n, k = f - Math.floor(f);
      const H = e.h * s, W = H * e.fw / e.fh, x = ox + e.x * s, y = oy + e.y * s - H;
      ctx.save(); ctx.translate(x, 0); if (e.m) ctx.scale(-1, 1);   // m: 바람이 거꾸로 부는 그림은 시트를 뒤집는다
      frameDraw(im, e, i, -W * e.ax, y, W, H, e.alpha * (1 - k)); frameDraw(im, e, j, -W * e.ax, y, W, H, e.alpha * k); ctx.restore(); ctx.globalAlpha = 1;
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
      if (e.blink) e.pts.forEach(([x, y, r], i) => {   // 끔뻑: 이따금 심지가 죽었다 살아난다. 집마다 때가 다르다
        const T = 3.6 + hash(i + 21) * 5.5, u = ((t + hash(i + 5) * T) % T) / .5; if (u >= 1) return; const R = r * s * 1.9, d = Math.sin(u * Math.PI) * (.6 + .4 * Math.sin(u * 19)), X = ox + x * s, Y = oy + y * s, q = ctx.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, `rgba(40,18,16,${.72 * Math.max(0, d)})`); q.addColorStop(1, 'rgba(40,18,16,0)'); ctx.fillStyle = q; ctx.fillRect(X - R, Y - R, R * 2, R * 2);
      });
    },
    fog(e, src, ox, oy, s, t) {   // 낮은 안개: 뭉게뭉게한 띠 한 장(코드로 그린다)을 두 겹으로 천천히 흘린다. v 초당 px, a 짙기
      if (!mist) { mist = document.createElement('canvas'); mist.width = 1024; mist.height = 160; const g = mist.getContext('2d'); for (let i = 0; i < 90; i++) { const x = hash(i) * 1024, y = 80 + (hash(i + 200) - .5) * 70, r = 34 + hash(i + 400) * 62, a = .05 + hash(i + 600) * .11; for (const dx of [-1024, 0, 1024]) { g.save(); g.translate(x + dx, y); g.scale(1.9, .62); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(214,216,246,${a})`); q.addColorStop(1, 'rgba(214,216,246,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); } } }
      const H = e.h * s, x1 = ox + 2546 * s; for (const [z, v, a, dy] of [[1, 1, 1, 0], [1.5, -.55, .7, .12]]) { const w = mist.width * H / mist.height * z * 1.5, o0 = (((t * e.v * v * s) % w) + w) % w; ctx.globalAlpha = e.a * a * (.85 + .15 * Math.sin(t * .4 + z)); for (let x = ox + o0 - w; x < x1; x += w) if (!off(x, w)) ctx.drawImage(mist, x, oy + (e.y - e.h * .5 + e.h * dy) * s, w + 1, H * z); } ctx.globalAlpha = 1;
    },
    wheel(e, src, ox, oy, s, t) {   // 물레방아: 테는 그림 그대로, 살 여덟과 옆 디딤판만 돈다. 물이 오른쪽에 떨어지니 시계 방향. cut 아래는 돌에 가려 안 보인다
      const X = ox + e.x * s, Y = oy + e.y * s, a0 = t * .75, P = (a, k) => [X + Math.cos(a) * e.rx * s * k, Y + Math.sin(a) * e.ry * s * k]; if (off(X - 90 * s, 180 * s)) return; ctx.save(); ctx.beginPath(); ctx.rect(X - 90 * s, Y - 90 * s, 180 * s, (e.cut - e.y + 90) * s); ctx.clip(); ctx.lineCap = 'round';
      for (let i = 0; i < 16; i++) { let a = (a0 + i * Math.PI / 8) % (Math.PI * 2); if (a > Math.PI) a -= Math.PI * 2; if (a < -1.42 || a > .95) continue; const [x, y] = P(a, .98), k = .55 + .45 * Math.cos(a - .1); for (const [w, c] of [[5, '#2a160c'], [3, `rgb(${120 + 60 * k | 0},${72 + 38 * k | 0},${36 + 18 * k | 0})`]]) { ctx.lineWidth = w * s; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + e.dx * s, y + e.dy * s); ctx.stroke(); } }
      for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4, [x0, y0] = P(a, .12), [x1, y1] = P(a, .8), up = .5 - .5 * Math.sin(a); for (const [w, c] of [[7, '#24130b'], [4.6, `rgb(${104 + 44 * up | 0},${62 + 28 * up | 0},${34 + 14 * up | 0})`]]) { ctx.lineWidth = w * s; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); } }
      ctx.fillStyle = '#6b4224'; ctx.strokeStyle = '#24130b'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.ellipse(X, Y, 7.5 * s, 9 * s, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2a160c'; ctx.beginPath(); ctx.ellipse(X, Y, 3 * s, 3.6 * s, 0, 0, 7); ctx.fill(); ctx.restore();
    },
    fire(e, src, ox, oy, s, t) {
      const g = glowSprite(), ph = 2 * Math.PI * t / 8, f = 0.6 + 0.25 * Math.sin(ph * 11) + 0.15 * Math.sin(ph * 29 + 1), R = e.r * s * 3.2;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * f; ctx.drawImage(g, ox + e.x * s - R, oy + e.y * s - R * 1.1, R * 2, R * 2); ctx.restore();
    },
    seq(e, src, ox, oy, s, t) {   // 초당 6장 되풀이(둥지 · 동물)
      const im = IMG[e.sheet]; if (!im) return; const i = Math.floor(t * e.fps) % e.n;
      frameDraw(im, e, i, ox + e.x * s, oy + e.y * s, e.fw * s * (e.z || 1), e.fh * s * (e.z || 1), 1); ctx.globalAlpha = 1;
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
    willow(e, src, ox, oy, s, t) {   // 늘어진 버들가지: 바람결이 옆으로 지나가고, 가지 끝이 위보다 늦게 따라온다
      if (off(ox + (e.x - 20) * s, (e.gw * e.tw + 40) * s)) return;
      const kk = src.width / 2546, w = e.tw * kk, h = e.th * kk, gust = 0.75 + 0.25 * Math.sin(t * 0.43);
      for (let gi = 0; gi < e.g.length; gi++) {
        const q = e.g.charCodeAt(gi) - 48; if (q <= 0) continue;
        const X = e.x + (gi % e.gw) * e.tw, r = Math.floor(gi / e.gw), Y = e.y + r * e.th, lag = r * 0.055;
        const dx = (Math.sin(t * 1.25 - X * 0.007 - lag) * 0.75 + Math.sin(t * 2.3 - X * 0.017 - lag * 1.6) * 0.25) * gust * e.amp * q / 9;
        ctx.drawImage(src, X * kk, Y * kk, w, h, ox + (X + dx) * s, oy + Y * s, e.tw * s + 0.7, e.th * s + 0.7);
      }
    },
    flow(e, src, ox, oy, s, t) {   // 냇물: 그림은 그대로 두고 물결 무늬 두 겹만 흐르는 쪽으로 흘린다(떨어지는 물은 아래로). 물 자리는 가림판이 정한다
      const X = ox + e.x * s, W = e.w * s; if (off(X, W)) return; const m = IMG[e.sheet], tl = IMG[e.img]; if (!m || !m.width || !tl || !tl.width) return;
      if (!water) { water = [[0, 0, 256, 128], [0, 128, 128, 256]].map(([x, y, w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(tl, x, y, w, h, 0, 0, w, h); return c; }); }
      const q = 0.5, cw = Math.ceil(e.w * q), ch = Math.ceil(e.h * q), fr = Math.floor(t * 12); let c = e._c;
      if (!c) { c = e._c = document.createElement('canvas'); c.width = cw; c.height = ch; }
      if (e._f !== fr) {   // 초당 12번만 다시 그린다
        e._f = fr; const tt = fr / 12, g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cw, ch);
        layer(g, water[0], cw, ch, q * e.z, e.d * 46 * tt, 0, 1); layer(g, water[0], cw, ch, q * e.z * 0.62, e.d * 74 * tt, 31, 0.75);
        g.globalCompositeOperation = 'destination-in'; g.globalAlpha = 1; g.drawImage(m, 0, 0, e.mw, e.mh, 0, 0, cw, ch);
        if (e.fall) {
          const f = e._c2 || (e._c2 = Object.assign(document.createElement('canvas'), { width: cw, height: ch })), h = f.getContext('2d'); h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, cw, ch);
          layer(h, water[1], cw, ch, q * e.z, 0, 150 * tt, 1); layer(h, water[1], cw, ch, q * e.z * 0.7, 37, 230 * tt, 0.8);
          h.globalCompositeOperation = 'destination-in'; h.globalAlpha = 1; h.drawImage(m, 0, e.mh, e.mw, e.mh, 0, 0, cw, ch); g.globalCompositeOperation = 'source-over'; g.drawImage(f, 0, 0);
        }
      }
      ctx.drawImage(c, X, oy + e.y * s, W, e.h * s);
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
    for (const e of FX[name]) { const f = D[e.k]; if (f && e.k !== api.hide) f(e, src, ox, oy, s * k, t); }
  }
  const api = { set, draw, hide: null, has: name => !!(FX && FX[name]) };   // hide: 이 갈래는 그리지 않는다(품앗이: 놀부 등 뒤 굴뚝 연기)
  return api;
}
