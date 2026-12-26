// 흥부야 부자되자 — 가을 편의 새 놀이 틀 셋 (2026-12-20, 제작지침 19-70 · 프로젝트 문서 claude/가을편_기획안.md)
//   chain 칠석 오작교(입추): 반짝이는 다음 자리 위로 까치가 지날 때 톡 — 다리를 잇는다
//   catch 포도 받기(백로): 왼쪽 · 오른쪽을 눌러 소쿠리를 옮겨 떨어지는 포도를 받고 벌은 피한다
//   draw  곶감 깎기(상강): 감 둘레의 고리를 따라 손가락으로 돌린다. 고리 밖으로 나가면 껍질이 끊긴다
// 나머지 가을 미니 · 이벤트는 여름 틀(summer.js)을 그대로 쓴다. spring.js 가 도우미를 넘겨 부른다.
// 규칙(step · tap · down · move · up)과 그리기(draw)를 나눠 두어 node 에서도 돈다(tools/sim_autumn_mini.mjs).
// 누르는 동안 봐야 하는 것은 화면 위 60% 안(제작지침 19-45): 다리 · 포도 · 감은 y 150~470.
export const AUT_CFG = {
  chain: { slots: 12, stars: [5, 8, 12], hitX: 36, speed: [210, 300], speedUp: 3, every: [0.7, 1.2] },
  catch: { total: 30, stars: [12, 18, 24], lanes: 3, laneW: 220, speed: 210, speedUp: 4, every: [0.75, 1.15], bee: 0.22, beePen: 2 },
  draw:  { stars: [3, 6, 9], turns: 2, r: 100, band: 40, cx: 0, cy: 268 },   // 감 하나 = 두 바퀴(껍질이 길게 이어진다)
};
export function makeAutumn(c) {
  const { ctx, FS, UI, rrect, bgView, IMG, VW, say, drawMsg, bar, miniTop, clock, endMini, R, clamp, pick, hudBar, coachLine, watch, sfx, vib, tapAll, spr, EP } = c;
  const bg = img => bgView(img, 1.05, img ? img.width / 2 : 1270, 640, 0.5);
  const stars3 = (v, [a, b, d]) => (v >= d ? 3 : v >= b ? 2 : v >= a ? 1 : 0);
  const ico = (k, x, y, h, f = 1) => { const im = IMG[k]; if (im) { spr(k, x, y + h / 2, h / im.height, f, {}); return true; } return false; };
  const dot = (x, y, r, fill, line) => { ctx.save(); ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore(); };
  const tick = (x, dt) => { x.gT = Math.max(0, (x.gT || 0) - dt); x.bT = Math.max(0, (x.bT || 0) - dt); };

  // ---------------- chain: 칠석 오작교 ----------------
  const CH = {
    K: AUT_CFG.chain,
    slot(x, i) { const w = Math.min(980, VW() - 240), cx = VW() / 2, n = CH.K.slots - 1; return { x: cx - w / 2 + i * w / n, y: 320 - Math.sin(Math.PI * i / n) * 110 }; },
    init(x) { x.c = EP().mini.cfg; x.n = 0; x.miss = 0; x.birds = []; x.nx = 0.4; x.T = x.c.time || 40; },
    step(x, dt) {
      if (x.end) return; const K = CH.K, w = VW();
      x.nx -= dt; if (x.nx <= 0 && x.n < K.slots) { const s = CH.slot(x, x.n), d = Math.random() < 0.5 ? 1 : -1; x.birds.push({ x: d > 0 ? -60 : w + 60, y: s.y + R(-18, 18), v: d * R(K.speed[0], K.speed[1] + x.t * K.speedUp), f: R(0, 6) }); x.nx = R(K.every[0], K.every[1]); }
      for (let i = x.birds.length - 1; i >= 0; i--) { const b = x.birds[i]; b.x += b.v * dt; b.f += dt; if (b.x < -90 || b.x > w + 90) x.birds.splice(i, 1); }
      if (x.n >= K.slots) endMini(3, `${x.c.unit} ${x.n}마리 — 다리를 다 이었다!`);
      else if (x.T - x.t <= 0) endMini(stars3(x.n, K.stars), `${x.c.unit} ${x.n}마리 · 놓침 ${x.miss}번`);
    },
    tap(x) {
      if (x.end) return; const s = CH.slot(x, x.n); let b = null, bd = CH.K.hitX;
      for (const q of x.birds) { const d = Math.abs(q.x - s.x); if (d < bd) { bd = d; b = q; } }
      if (b) { x.birds.splice(x.birds.indexOf(b), 1); x.n++; x.gT = 1; sfx('pop2', { vol: 0.6, rate: 1 + x.n * 0.03 }); vib(12); say(pick(x.c.good), '#a6ff8f', 0.5); }
      else { x.miss++; x.bT = 1; if (x.n > 0) x.n--; sfx('tap', { vol: 0.4 }); say(pick(x.c.bad), '#ffb3a1', 0.5); }   // 헛누르면 끝의 까치 하나가 날아간다(다리가 끊긴다)
    },
    draw(x, dt) {
      bg(IMG.minibg).draw(); tick(x, dt); CH.step(x, dt); const K = CH.K;
      ctx.save(); ctx.strokeStyle = 'rgba(200,220,255,.35)'; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < K.slots; i++) { const s = CH.slot(x, i); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); } ctx.stroke(); ctx.restore();   // 은하수 길
      for (let i = 0; i < K.slots; i++) { const s = CH.slot(x, i); if (i < x.n) { if (!ico('mini_icon', s.x, s.y - 30, 62)) { dot(s.x, s.y, 22, '#22252e', '#f2f2f2'); } } else if (i === x.n) { const p = 1 + Math.sin(x.t * 8) * 0.12; dot(s.x, s.y, 34 * p, 'rgba(255,226,122,.35)', '#FFE27A'); } else dot(s.x, s.y, 8, 'rgba(255,255,255,.35)'); }
      for (const b of x.birds) { const fl = b.v > 0 ? 1 : -1, y = b.y + Math.sin(b.f * 9) * 5; if (!ico('mini_icon', b.x, y - 32, 64, fl)) { dot(b.x, y, 20, '#1d2028', '#ffffff'); dot(b.x + fl * 18, y - 4, 8, '#1d2028'); } }
      watch(x.c.name + ' 다리', 150, 260); if (x.end) return;
      miniTop([{ text: `${x.c.unit} ${x.n}`, size: 21 }], [clock(x.T - x.t), hudBar(x.n / K.slots, 120)]);
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 405); tapAll(() => CH.tap(x));
    },
  };

  // ---------------- catch: 포도 받기 ----------------
  const CT = {
    K: AUT_CFG.catch, TOP: 140, BOT: 400,
    laneX(l) { return VW() / 2 + (l - (CT.K.lanes - 1) / 2) * CT.K.laneW; },
    init(x) { x.c = EP().mini.cfg; x.lane = 1; x.n = 0; x.miss = 0; x.bee = 0; x.made = 0; x.fall = []; x.nx = 0.6; x.T = x.c.time || 40; x.bx = CT.laneX(1); },
    step(x, dt) {
      if (x.end) return; const K = CT.K;
      x.nx -= dt; if (x.nx <= 0 && x.made < K.total) { const bee = Math.random() < K.bee; x.fall.push({ l: Math.floor(Math.random() * K.lanes), y: CT.TOP - 20, bee }); if (!bee) x.made++; x.nx = R(K.every[0], K.every[1]) - Math.min(0.25, x.t * 0.006); }
      const sp = K.speed + x.t * K.speedUp;
      for (let i = x.fall.length - 1; i >= 0; i--) { const f = x.fall[i]; f.y += sp * dt; if (f.y >= CT.BOT - 24) {
        x.fall.splice(i, 1);
        if (f.l === x.lane) { if (f.bee) { x.bee++; x.n = Math.max(0, x.n - K.beePen); x.bT = 1; sfx('scratch', { vol: 0.5 }); vib(30); say(pick(x.c.bad), '#ffb3a1', 0.6); } else { x.n++; x.gT = 1; sfx('pop2', { vol: 0.5, rate: 1 + (x.n % 6) * 0.04 }); if (x.n % 4 === 0) say(pick(x.c.good), '#a6ff8f', 0.5); } }
        else if (!f.bee) x.miss++;
      } }
      x.bx += (CT.laneX(x.lane) - x.bx) * Math.min(1, dt * 18);
      if ((x.made >= K.total && !x.fall.some(f => !f.bee)) || x.T - x.t <= 0) endMini(stars3(x.n, K.stars), `${x.c.unit} ${x.n}송이 · 놓침 ${x.miss} · 벌 ${x.bee}`);
    },
    tap(x, p) { if (x.end) return; x.lane = clamp(x.lane + (p.x < VW() / 2 ? -1 : 1), 0, CT.K.lanes - 1); sfx('tap', { vol: 0.2 }); },
    draw(x, dt) {
      bg(IMG.minibg).draw(); tick(x, dt); CT.step(x, dt); const K = CT.K;
      for (let l = 0; l < K.lanes; l++) rrect(CT.laneX(l) - 90, CT.TOP - 10, 180, CT.BOT - CT.TOP + 30, 18, 'rgba(42,28,18,.35)', 'rgba(233,194,122,.35)', 2);
      for (const f of x.fall) { const fx = CT.laneX(f.l); if (f.bee) { if (!ico(x.c.bad_icon || 'ev_icon', fx, f.y - 28, 56)) { dot(fx, f.y, 18, '#f2c230', '#2a2a2a'); } } else if (!ico('ic_c', fx, f.y - 30, 60)) { for (const [dx, dy] of [[-10, -8], [10, -8], [0, 0], [-6, 10], [6, 10], [0, 20]]) dot(fx + dx, f.y + dy - 6, 9, '#6b3a8c', '#3d1f52'); } }
      const by = CT.BOT; ctx.save(); ctx.fillStyle = '#b88a4a'; ctx.strokeStyle = '#5a3d22'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x.bx, by, 80, 26, 0, 0, Math.PI); ctx.lineTo(x.bx - 80, by); ctx.fill(); ctx.stroke(); ctx.restore();   // 소쿠리
      watch(x.c.name + ' 포도', CT.TOP - 10, CT.BOT - CT.TOP + 36); if (x.end) return;
      miniTop([{ text: `${x.c.unit} ${x.n}`, size: 21 }], [clock(x.T - x.t), hudBar(x.n / K.stars[2], 120)]);
      { const y = 600, w = VW(); rrect(30, y - 40, 200, 80, 40, UI.ink, null); rrect(w - 230, y - 40, 200, 80, 40, UI.ink, null); c.txt('◀ 왼쪽', 130, y, { size: 30, color: '#FFFFFF', sw: 0 }); c.txt('오른쪽 ▶', w - 130, y, { size: 30, color: '#FFFFFF', sw: 0 }); }
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 104); tapAll(p => CT.tap(x, p));
    },
  };

  // ---------------- draw: 곶감 깎기 ----------------
  const DW = {
    K: AUT_CFG.draw,
    cen() { return { x: VW() / 2, y: DW.K.cy }; },
    init(x) { x.c = EP().mini.cfg; x.n = 0; x.breaks = 0; x.prog = 0; x.on = false; x.a = 0; x.T = x.c.time || 40; x.peel = []; },
    angle(p) { const o = DW.cen(); return Math.atan2(p.y - o.y, p.x - o.x); },
    inBand(p) { const o = DW.cen(), d = Math.hypot(p.x - o.x, p.y - o.y); return Math.abs(d - DW.K.r) <= DW.K.band; },
    down(x, p) { if (x.end) return; if (DW.inBand(p)) { x.on = true; x.a = DW.angle(p); } },
    move(x, p) {
      if (x.end || !x.on) return;
      if (!DW.inBand(p)) { x.on = false; x.breaks++; x.prog = 0; x.peel = []; x.bT = 1; sfx('scratch', { vol: 0.5 }); vib(30); say(pick(x.c.bad), '#ffb3a1', 0.6); return; }
      const a = DW.angle(p); let d = a - x.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; x.a = a;
      if (Math.abs(d) > 0.9) return;   // 한 번에 크게 건너뛴 것은 세지 않는다
      x.prog += Math.abs(d); if (x.peel.length < 240) x.peel.push(a);
      if (x.prog >= 2 * Math.PI * DW.K.turns) { x.n++; x.prog = 0; x.peel = []; x.on = false; x.gT = 1; sfx('coin', { vol: 0.6, rate: 1 + x.n * 0.04 }); vib(15); say(pick(x.c.good), '#a6ff8f', 0.6); }
      else if (Math.floor((x.prog - Math.abs(d)) / 1.2) !== Math.floor(x.prog / 1.2)) sfx('tap', { vol: 0.15, rate: 1.6 });
    },
    up(x) { x.on = false; },
    step(x) { if (x.end) return; if (x.T - x.t <= 0) endMini(stars3(x.n, DW.K.stars), x.c.skin === 'jwibul' ? `${x.n}바퀴 돌림 · 끊김 ${x.breaks}번` : `${x.c.unit} ${x.n}개 · 끊김 ${x.breaks}번`); },
    // 정월대보름 쥐불놀이(12-23): 규칙은 원 그리기 그대로, 화면만 달밤 논둑. 가운데 아이의 불 뭉치가 손가락을 따라 돌고, 한 바퀴씩 채울 때마다 논둑에 풀불이 붙고 끝까지 채우면 달집이 탄다
    jwibul(x, dt, o, K) {
      const w = VW(), f6 = Math.floor(x.t * 6) % 6, im6 = (k, i) => IMG[`${k}_${i}`], gy = 470, top = K.stars[2];
      const put = (im, cx, foot, s = 1, al = 1) => { if (!im) return; ctx.save(); ctx.globalAlpha = al; ctx.drawImage(im, cx - im.width * s / 2, foot - im.height * s, im.width * s, im.height * s); ctx.restore(); };
      const glow = (cx, cy, r, al) => { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(255,190,90,${al})`); g.addColorStop(1, 'rgba(255,150,40,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.restore(); };
      const nb = Math.min(x.n, 6); for (let i = 0; i < nb; i++) { const bx = o.x + (i % 2 ? 1 : -1) * (250 + (i >> 1) * 115), s = 0.75 + (i % 3) * 0.15;   /* 가운데 막대와 겹치지 않게 양옆으로 */ glow(bx, gy - 40, 150, 0.22); put(im6('jb_bank', (f6 + i * 2) % 6), bx, gy + 6 + (i % 2) * 8, s); }   // 논둑 풀불
      const dk = clamp((x.n + x.prog / (6.283 * K.turns)) / top, 0, 1), dx = w * 0.86; if (x.n >= K.stars[0]) glow(dx, gy - 150, 260 * dk + 60, 0.3 * dk);
      if (x.n >= K.stars[0]) put(im6('jb_dal', f6), dx, gy + 30, 0.72);   // 달집: 첫 별만큼 돌리면 불이 붙는다(반쯤 비치는 달집은 헛것 같아 뺐다)
      for (const [k, kx, ph] of [['jb_a', 0.13, 0], ['jb_b', 0.26, 3]]) put(im6(k, (f6 + ph) % 6), w * kx, gy + 40, 0.8);   // 같이 돌리는 동무들
      ctx.save(); ctx.strokeStyle = 'rgba(255,225,170,.16)'; ctx.lineWidth = K.band * 2; ctx.beginPath(); ctx.arc(o.x, o.y, K.r, 0, 6.283); ctx.stroke(); ctx.setLineDash([10, 12]); ctx.strokeStyle = 'rgba(255,235,190,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(o.x, o.y, K.r, 0, 6.283); ctx.stroke(); ctx.restore();   // 불 길
      const A = x.c.ang || [-1.57, -0.52, 0.52, 1.57, 2.62, -2.62]; x.ja = x.on ? x.a : (x.ja === undefined ? -1.45 : x.ja + dt * (x.end ? 0 : 2.2));
      let fi = 0, bd = 9; A.forEach((a, i) => { let d = Math.abs(Math.atan2(Math.sin(x.ja - a), Math.cos(x.ja - a))); if (d < bd) { bd = d; fi = i; } });
      const ki = im6('jb_k', fi), ks = K.r / 150; if (ki) ctx.drawImage(ki, o.x - ki.width * ks / 2, o.y - ki.height * ks / 2, ki.width * ks, ki.height * ks);
      if (x.peel.length > 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const n = x.peel.length, from = Math.max(0, n - 90);   // 불 고리(꼬리는 흐려진다)
        for (const [lw, col] of [[26, 'rgba(255,120,20,'], [12, 'rgba(255,190,70,'], [4, 'rgba(255,250,220,']]) for (let i = from + 1; i < n; i++) { const k = (i - from) / (n - from); ctx.strokeStyle = col + (k * 0.55).toFixed(2) + ')'; ctx.lineWidth = lw * (0.4 + 0.6 * k); ctx.beginPath(); ctx.moveTo(o.x + Math.cos(x.peel[i - 1]) * K.r, o.y + Math.sin(x.peel[i - 1]) * K.r); ctx.lineTo(o.x + Math.cos(x.peel[i]) * K.r, o.y + Math.sin(x.peel[i]) * K.r); ctx.stroke(); }
        ctx.restore(); }
      if (x.on) glow(o.x + Math.cos(x.a) * K.r, o.y + Math.sin(x.a) * K.r, 70, 0.7);
      x.sp = x.sp || []; if (x.on && x.sp.length < 60) x.sp.push({ x: o.x + Math.cos(x.a) * K.r, y: o.y + Math.sin(x.a) * K.r, vx: R(-40, 40), vy: R(-90, -20), t: 0.7 });   // 불티
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; x.sp = x.sp.filter(s => (s.t -= dt) > 0); for (const s of x.sp) { s.x += s.vx * dt; s.y += s.vy * dt; ctx.fillStyle = `rgba(255,200,90,${s.t})`; ctx.fillRect(s.x, s.y, 3, 3); } ctx.restore();
      bar(o.x - 180, o.y + K.r + K.band + 6, 360, 18, x.prog / (2 * Math.PI * K.turns), '#FFC24A');
      watch(x.c.name + ' 불 길', o.y - K.r - K.band, (K.r + K.band) * 2 + 26); if (x.end) return;
      miniTop([{ text: `${x.c.unit} ${x.n}`, size: 21 }], [clock(x.T - x.t), hudBar(x.n / top, 120)]);
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 104); tapAll(p => DW.down(x, p));
    },
    draw(x, dt) {
      bg(IMG.minibg).draw(); tick(x, dt); DW.step(x); const o = DW.cen(), K = DW.K;
      if (x.c.skin === 'jwibul') return DW.jwibul(x, dt, o, K);
      ctx.save(); ctx.strokeStyle = 'rgba(255,240,200,.35)'; ctx.lineWidth = K.band * 2; ctx.beginPath(); ctx.arc(o.x, o.y, K.r, 0, 6.283); ctx.stroke(); ctx.restore();   // 고리
      if (!ico('ic_c', o.x, o.y, 172))   /* 가운데 물건은 고리 한가운데에(전에는 86만큼 위로 떠 있었다) */ { dot(o.x, o.y, 86, '#e8792a', '#8a3d10'); ctx.save(); ctx.fillStyle = '#3f6b2a'; ctx.fillRect(o.x - 16, o.y - 93, 32, 13); ctx.restore(); }   // 감
      ctx.save(); ctx.strokeStyle = '#f3c46a'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); x.peel.forEach((a, i) => { const px = o.x + Math.cos(a) * K.r, py = o.y + Math.sin(a) * K.r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke(); ctx.restore();   // 깎인 줄
      bar(o.x - 180, o.y + K.r + K.band + 6, 360, 18, x.prog / (2 * Math.PI * K.turns), '#FFC24A');
      watch(x.c.name + ' 감', o.y - K.r - K.band, (K.r + K.band) * 2 + 26); if (x.end) return;
      miniTop([{ text: `${x.c.unit} ${x.n}`, size: 21 }], [clock(x.T - x.t), hudBar(x.n / K.stars[2], 120)]);
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 104); tapAll(p => DW.down(x, p));
    },
  };

  return { MINI: { chain: CH, catch: CT, draw: DW } };
}
