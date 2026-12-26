// 흥부야 부자되자 — 여름 일곱 편(입하 · 소만 · 망종 · 단오 · 하지 · 소서 · 대서)의 미니게임 · 이벤트 게임 (2026-12-17, 제작지침 19-61)
// 다섯 가지 미니 틀과 세 가지 이벤트 틀을 편마다 그림 · 글 · 숫자(ep.js 의 mini.cfg · event.cfg)만 바꿔 쓴다. spring.js 가 도우미를 넘겨 부른다.
//   미니: timing 막대 맞추기 · stealth 눈치 보기 · rhythm 박자 · balance 균형 · mash 연타
//   이벤트: whack 튀어나온 것 누르기 · drift 지나가는 것 잡기 · smash 힘겨루기
// 누르는 동안 봐야 하는 것은 화면 위 60% 안(제작지침 19-45).
export function makeSummer(c) {
  const { ctx, FS, UI, txt, jtxt, jw, rrect, bgView, IMG, VW, fig, frame, once, say, drawMsg, bar, miniTop, evTop, clock, endMini, unit, R, clamp, pick, hudBar, hudSep, coachLine, watch, sfx, vib, tapAll, emoteFrame, spr, EP } = c;
  const TOP = 150, BOT = 420;
  const bg = img => bgView(img, 1.05, img ? img.width / 2 : 1270, 640, 0.5);
  const stars3 = (v, a, b, d) => (v >= d ? 3 : v >= b ? 2 : v >= a ? 1 : 0);
  // 놀이 장면(2026-12-18 아강님 지적): 흥부가 그 일터에서 그 일을 하는 1초 6컷 동작 시트로 보여 준다(제작지침 19-46).
  //   <a|e>_w 일하기(되풀이) · _g 잘했을 때 · _b 실수했을 때(1초), 놀부 n_w 웃기 · n_a 꾸짖기. 컷은 바닥선(아래 8px) 가운데에 발이 있다.
  //   x.gT · x.bT 를 1로 두면 그 1초 동안 잘함/실수 동작이 나온다.
  function stage(x, dt, pre = 'a', o = {}) {
    x.gT = Math.max(0, (x.gT || 0) - dt); x.bT = Math.max(0, (x.bT || 0) - dt); x.staged = true;   /* 무대에 흥부 · 놀부가 서 있다 — 끝 화면에서 인물을 또 얹지 않는다 */
    const w = VW(), gy = o.gy || 712, p = IMG[pre + '_w_0'] ? pre : 'a';
    const put = (im, cx, h, rot = 0, flip = 1) => { if (!im) return; if (c.lit) im = c.lit(im); const s = h / 520; ctx.save(); ctx.fillStyle = 'rgba(50,34,18,.25)'; ctx.beginPath(); ctx.ellipse(cx, gy - 2, im.width * s * 0.3, 14, 0, 0, 6.283); ctx.fill(); ctx.translate(cx, gy); ctx.rotate(rot); ctx.scale(flip, 1); ctx.drawImage(im, -im.width * s / 2, -(im.height - 8) * s, im.width * s, im.height * s); ctx.restore(); };
    if (!o.noH) {
      const st = o.st || (x.bT > 0 ? 'b' : x.gT > 0 ? 'g' : 'w'), loop = o.st || st === 'w';
      const f = loop ? Math.floor(x.t * 6 * (o.fps || 1)) % 6 : Math.min(5, Math.floor((1 - (st === 'b' ? x.bT : x.gT)) * 6));
      put(IMG[`${p}_${st}_${f}`] || IMG[`${p}_w_${f}`], o.hx || w * 0.27, o.hh || 380, o.rot || 0);
    }
    if (!o.noN) { const k = o.nk || (x.bT > 0 && IMG.n_a_0 ? 'n_a' : 'n_w'); put(IMG[`${k}_${Math.floor(x.t * 6) % 6}`], o.nx || w * 0.87, o.nh || 360); }
  }
  // 이모지 대신 그림으로: 가운데 (x,y)에 높이 h 로
  const ico = (k, x, y, h, f = 1, o = {}) => { const im = IMG[k]; if (im) spr(k, x, y + h / 2, h / im.height, f, o); };
  const star = (x, y, r, col = '#FFE27A') => { ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const face = (x, y, r, mood) => { ctx.save(); ctx.fillStyle = mood === 'hot' ? '#f3a38c' : '#ffe0b5'; ctx.strokeStyle = '#3b2414'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3b2414';
    if (mood === 'look') { ctx.fillStyle = '#fff'; for (const dx of [-r * 0.36, r * 0.36]) { ctx.beginPath(); ctx.arc(x + dx, y - r * 0.12, r * 0.24, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(x + dx, y - r * 0.12, r * 0.1, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; } ctx.beginPath(); ctx.moveTo(x - r * 0.5, y - r * 0.55); ctx.lineTo(x - r * 0.1, y - r * 0.4); ctx.moveTo(x + r * 0.5, y - r * 0.55); ctx.lineTo(x + r * 0.1, y - r * 0.4); ctx.stroke(); }
    else { ctx.beginPath(); if (mood === 'sleep') { ctx.moveTo(x - r * 0.55, y - r * 0.1); ctx.quadraticCurveTo(x - r * 0.35, y + r * 0.1, x - r * 0.15, y - r * 0.1); ctx.moveTo(x + r * 0.15, y - r * 0.1); ctx.quadraticCurveTo(x + r * 0.35, y + r * 0.1, x + r * 0.55, y - r * 0.1); ctx.stroke(); } else { ctx.arc(x - r * 0.35, y - r * 0.1, r * 0.09, 0, 6.283); ctx.arc(x + r * 0.35, y - r * 0.1, r * 0.09, 0, 6.283); ctx.fill(); }
      ctx.beginPath(); if (mood === 'hot') ctx.arc(x, y + r * 0.5, r * 0.25, 3.14, 6.283); else if (mood === 'cool') ctx.arc(x, y + r * 0.2, r * 0.3, 0.2, 2.94); else ctx.moveTo(x - r * 0.2, y + r * 0.4), ctx.lineTo(x + r * 0.2, y + r * 0.4); ctx.stroke(); } ctx.restore(); };
  const tick = (x, dt) => { x.hA = Math.max(0, (x.hA || 0) - dt); x.nA = Math.max(0, (x.nA || 0) - dt); };

  const TM = {
    init(x) { x.c = EP().mini.cfg; x.n = 0; x.miss = 0; x.p = 0; x.dir = 1; x.z = 0.34; x.T = x.c.time || 40; x.zc = 0; x.sp = 1.3; },
    tap(x) { if (x.end) return; if (Math.abs(x.p - x.zc) < x.z / 2) { x.n++; x.z = Math.max(0.12, x.z - 0.018); x.hA = 0.5; sfx('coin', { vol: 0.6, rate: 1 + x.n * 0.015 }); vib(15); say(pick(x.c.good), '#a6ff8f', 0.5); x.zc = R(-0.6, 0.6); x.sp = Math.min(2.4, x.sp + 0.08); x.gT = 1; } else { x.miss++; x.nA = 0.5; x.bT = 1; sfx('tap', { vol: 0.5 }); say(pick(x.c.bad), '#ffb3a1', 0.5); } },
    draw(x, dt) {
      bg(IMG.minibg).draw(); tick(x, dt);
      if (!x.end) { x.p += x.dir * x.sp * dt; if (x.p > 1) { x.p = 1; x.dir = -1; } if (x.p < -1) { x.p = -1; x.dir = 1; } if (x.T - x.t <= 0) endMini(stars3(x.n, 4, 8, 12), `${x.c.unit} ${x.n}번 · 놓침 ${x.miss}번`); }
      const nl = x.c.skin === 'neol', sw = x.c.skin === 'swing' || nl; stage(x, dt, 'a', { noH: sw }); const cx = VW() / 2 + (nl ? 195 : sw ? 170 : 0), w = nl ? 520 : sw ? 560 : 640, y0 = 250, h = 50;
      if (nl) {   // 설날 널뛰기(12-23 아강님): 놀부 아내(왼쪽 · 남색 치마)와 흥부 아내(오른쪽 · 붉은 치마)가 번갈아 뛴다. 맞출수록 더 높이 솟고, 놓치면 헛디딘다(규칙은 막대 맞추기 그대로)
        const px = Math.max(245, VW() * 0.2), gy = 706, P = 1.3, ph = (x.t / P) % 1, li = ph < 0.5, u = (ph % 0.5) * 2;   // li: 왼쪽이 떠 있는 반 박자
        x.nh = (x.nh || 0) + ((x.bT > 0 ? 50 : 70 + Math.min(x.n, 12) * 23) - (x.nh || 0)) * Math.min(1, dt * 3);
        const sm = v => v * v * (3 - 2 * v), tilt = (li ? 1 : -1) * 0.2 * (u < 0.12 ? sm(u / 0.12) * 2 - 1 : 1), bw = 350;   // 내려선 쪽이 내려간다
        ctx.save(); ctx.fillStyle = 'rgba(50,34,18,.25)'; ctx.beginPath(); ctx.ellipse(px, gy + 4, 210, 12, 0, 0, 6.283); ctx.fill();
        const g = ctx.createLinearGradient(px - 50, 0, px + 50, 0); g.addColorStop(0, '#a8842f'); g.addColorStop(0.45, '#f1d98a'); g.addColorStop(1, '#9a7628'); ctx.fillStyle = g; ctx.strokeStyle = '#6b4d1c'; ctx.lineWidth = 2;   // 짚단 받침
        ctx.beginPath(); ctx.moveTo(px - 50, gy + 2); ctx.quadraticCurveTo(px - 46, gy - 40, px - 22, gy - 46); ctx.lineTo(px + 22, gy - 46); ctx.quadraticCurveTo(px + 46, gy - 40, px + 50, gy + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(107,77,28,.45)'; ctx.lineWidth = 1.5; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(px + i * 5, gy - 44); ctx.lineTo(px + i * 10, gy); ctx.stroke(); }
        ctx.strokeStyle = '#b0392e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(px - 44, gy - 22); ctx.quadraticCurveTo(px, gy - 16, px + 44, gy - 22); ctx.stroke();
        const bd = IMG.neol_board; ctx.translate(px, gy - 50); ctx.rotate(tilt); if (bd) ctx.drawImage(bd, -bw / 2, -bd.height * bw / bd.width * 0.4, bw, bd.height * bw / bd.width); ctx.restore();
        for (const [k, sd] of [['neol_n', -1], ['neol_h', 1]]) { const air = (sd < 0) === li, ex = px + sd * 140, ey = gy - 50 + Math.sin(tilt) * sd * 140;   // 널 끝
          const f = air ? (x.bT > 0 ? 5 : u < 0.1 ? 2 : u < 0.36 ? 3 : u < 0.7 ? 4 : u < 0.92 ? 3 : 1) : (u < 0.22 ? 1 : 0), jy = air ? x.nh * 4 * u * (1 - u) : 0, im = IMG[`${k}_${f}`]; if (!im) continue;
          const s = 0.8, lim = c.lit ? c.lit(im) : im; ctx.drawImage(lim, ex - im.width * s / 2, ey - jy - (im.height - 8) * s + 10, im.width * s, im.height * s); }
        if (u < 0.1 && x.nP !== li) { x.nP = li; if (!x.end) sfx('wood', { vol: 0.35 }); }
      }
      if (sw && !nl) { const px = VW() * 0.22, py = 70, L = 400, a = x.p * 0.75;   // 그네(줄과 발판까지 그려진 1초 6컷)를 매단 자리에서 흔든다
        ctx.save(); for (const d of [-1, 1]) { const g = ctx.createLinearGradient(px + d * 175 - 14, 0, px + d * 175 + 14, 0); g.addColorStop(0, '#4a3019'); g.addColorStop(0.5, '#8a6238'); g.addColorStop(1, '#4a3019'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(px + d * 150 - 12, py - 14); ctx.lineTo(px + d * 150 + 12, py - 14); ctx.lineTo(px + d * 205 + 16, 706); ctx.lineTo(px + d * 205 - 16, 706); ctx.fill(); }   // 단오 그네틀: 굵은 나무 기둥 둘과 가로대
        ctx.fillStyle = '#5a3d22'; ctx.fillRect(px - 190, py - 18, 380, 22); ctx.fillStyle = 'rgba(50,34,18,.25)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(px + d * 205, 708, 34, 9, 0, 0, 6.283); ctx.fill(); } ctx.restore();
        const st = x.bT > 0 ? 'b' : x.gT > 0 ? 'g' : 'w', f = st === 'w' ? Math.floor(x.t * 6) % 6 : Math.min(5, Math.floor((1 - (st === 'b' ? x.bT : x.gT)) * 6)), im = IMG[`a_${st}_${f}`];
        if (im) { const k = L / (im.height - 40); ctx.save(); ctx.translate(px, py); ctx.rotate(-a); ctx.drawImage(im, -im.width * k / 2, -32 * k, im.width * k, im.height * k); ctx.restore(); } }
      rrect(cx - w / 2, y0, w, h, 25, 'rgba(42,28,18,.86)', '#E9C27A', 3);
      const zw = w / 2 * x.z; rrect(cx + x.zc * w / 2 - zw, y0 + 4, zw * 2, h - 8, 18, '#5FBF4A', null); rrect(cx + x.zc * w / 2 - zw * 0.4, y0 + 4, zw * 0.8, h - 8, 12, '#B6F59A', null);
      rrect(cx + x.p * w / 2 - 8, y0 - 8, 16, h + 16, 8, '#FFFFFF', UI.ink, 3); watch(x.c.name + ' 막대', y0 - 8, h + 16);
      if (x.end) return;
      miniTop([{ text: `${x.c.unit} ${x.n}번`, size: 21 }], [clock(x.T - x.t), hudBar(x.n / 12, 120)]);
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 340); tapAll(() => TM.tap(x));
    },
  };

  const ST = {
    init(x) { x.c = EP().mini.cfg; x.n = 0; x.caught = 0; x.look = false; x.ph = 1.6; x.T = x.c.time || 40; x.warn = false; },
    tap(x) { if (x.end) return; if (x.look) { x.caught++; x.n = Math.max(0, x.n - 2); x.nA = 0.6; x.bT = 1; sfx('scratch', { vol: 0.5 }); vib(30); say(pick(x.c.bad), '#ffb3a1', 0.7); } else { x.n++; x.hA = 0.5; sfx('pop2', { vol: 0.6, rate: 1 + (x.n % 5) * 0.05 }); if (x.n % 4 === 0) { say(pick(x.c.good), '#a6ff8f', 0.5); x.gT = 1; } } },
    draw(x, dt) {
      bg(IMG.minibg).draw(); tick(x, dt);
      if (!x.end) { x.ph -= dt; if (x.ph <= 0) { x.look = !x.look; x.ph = x.look ? R(1.0, 1.7) : R(1.4, 2.6) - Math.min(0.6, x.t * 0.012); } x.warn = !x.look && x.ph < 0.55; if (x.T - x.t <= 0) endMini(stars3(x.n, 8, 14, 20), `${x.c.unit} ${x.n}번 · 들킨 횟수 ${x.caught}번`); }
      stage(x, dt, 'a', { nk: IMG.n_l_0 ? (x.look ? 'n_l' : 'n_z') : null, st: x.look && x.bT <= 0 ? 'b' : null }); const cx = VW() / 2;   // 놀부가 돌아보면 흥부는 얼어붙는다
      { const nx = VW() * 0.87, t = x.look ? '멈춰!' : x.warn ? '흠…' : '', c = x.look ? '#C0392B' : '#D9901A'; if (t) { const tw = jw(t, FS.body) + 40; rrect(nx - tw / 2, 230, tw, 60, 30, c, '#FFF3C4', 3); jtxt(t, nx, 261, { size: FS.body, color: '#FFFFFF', align: 'center' }); watch(x.c.name + ' 눈치', 230, 60); } }
      bar(cx - 230, 340, 460, 26, x.n / 20, x.look ? '#FF8A70' : '#8EC9FF'); watch(x.c.name + ' 눈치', 340, 26);
      if (x.end) return;
      miniTop([{ text: `${x.c.unit} ${x.n}`, size: 21 }], [clock(x.T - x.t), hudBar(x.n / 20, 120)]);
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 410); tapAll(() => ST.tap(x));
    },
  };

  const RH = {
    init(x) { x.c = EP().mini.cfg; x.notes = []; x.hit = 0; x.miss = 0; x.nx = 1.2; x.total = 0; },
    tap(x, p) { if (x.end) return; const w = VW(), l = clamp(Math.floor((p.x - (w / 2 - 300)) / 200), 0, 2); let b = null, bd = 99; for (const n of x.notes) { if (n.done || n.l !== l) continue; const d = Math.abs(n.y - BOT); if (d < bd) { bd = d; b = n; } }
      if (b && bd < 58) { b.done = 1; x.hit++; x.hA = 0.5; if (x.gT <= 0) x.gT = 1; sfx('wood', { vol: 0.6, rate: 1 + l * 0.12 }); say(bd < 24 ? '딱!' : '좋아!', bd < 24 ? '#FFE27A' : '#a6ff8f', 0.35); } else { x.miss++; x.bT = 1; sfx('tap', { vol: 0.3 }); } },
    draw(x, dt) {
      bg(IMG.minibg).draw(); tick(x, dt); const w = VW(), L = l => w / 2 - 200 + l * 200;
      if (!x.end) { x.nx -= dt; if (x.nx <= 0 && x.total < 28) { x.nx = R(0.55, 0.95); x.notes.push({ l: Math.floor(R(0, 3)), y: TOP - 20, done: 0 }); x.total++; } for (const n of x.notes) { n.y += (190 + x.t * 3) * dt; if (!n.done && n.y > BOT + 60) { n.done = 2; x.miss++; x.bT = 1; } } if (x.total >= 28 && x.notes.every(n => n.done)) endMini(stars3(x.hit, 10, 17, 23), `${x.c.unit} 맞춤 ${x.hit}/28 · 놓침 ${x.miss}번`); }
      stage(x, dt, 'a', { hx: VW() * 0.16, hh: 340 });
      for (let l = 0; l < 3; l++) rrect(L(l) - 84, TOP - 10, 168, BOT - TOP + 50, 18, 'rgba(42,28,18,.55)', 'rgba(233,194,122,.5)', 2);
      ctx.save(); ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(L(0) - 90, BOT); ctx.lineTo(L(2) + 90, BOT); ctx.stroke(); ctx.restore();
      for (const n of x.notes) { if (n.done === 1) continue; if (n.done !== 2) ico('mini_icon', L(n.l), n.y - 30, 70); }
      watch(x.c.name + ' 줄', TOP, BOT - TOP + 40); if (x.end) return;
      miniTop([{ text: `맞춤 ${x.hit}`, size: 21 }], [{ text: `${Math.min(28, x.total)}/28`, size: 21 }, hudBar(x.total / 28, 120)]);
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 470); tapAll(p => RH.tap(x, p));
    },
  };

  const BL = {
    init(x) { x.c = EP().mini.cfg; x.p = 0; x.v = 0; x.good = 0; x.T = 30; x.dr = 0; x.dt0 = 0; },
    tap(x, p) { if (x.end) return; x.v += (p.x < VW() / 2 ? -1 : 1) * 0.55; sfx('tap', { vol: 0.2 }); },
    draw(x, dt) {
      bg(IMG.minibg).draw(); tick(x, dt);
      if (!x.end) { x.dt0 -= dt; if (x.dt0 <= 0) { x.dr = R(-1, 1) * (0.55 + x.t * 0.02); x.dt0 = R(0.6, 1.3); } x.v += x.dr * dt * 1.4; x.v *= 1 - dt * 1.1; x.p += x.v * dt; if (Math.abs(x.p) < 0.28) x.good += dt; if (Math.abs(x.p) > 1) { x.p = Math.sign(x.p); x.v = -x.v * 0.4; x.nA = 0.4; if (x.bT <= 0) x.bT = 1; } if (x.T - x.t <= 0) endMini(stars3(x.good, 12, 18, 24), `균형 잡은 시간 ${x.good.toFixed(0)}초 / ${x.T}초`); }
      const cx = VW() / 2, w = 620, y0 = 300; stage(x, dt, 'a', { hx: cx + x.p * 120, rot: x.p * 0.3, hh: 400 });   // 물동이 인 흥부가 쏠리는 쪽으로 기운다
      rrect(cx - w / 2, y0, w, 46, 23, 'rgba(42,28,18,.86)', '#E9C27A', 3); rrect(cx - w * 0.14, y0 + 4, w * 0.28, 38, 16, '#5FBF4A', null); rrect(cx + x.p * w / 2 - 8, y0 - 8, 16, 62, 8, '#FFFFFF', UI.ink, 3); watch(x.c.name + ' 균형', y0 - 8, 62);
      { const L = jw('◀ 왼쪽', FS.label) + 28, R = jw('오른쪽 ▶', FS.label) + 28; rrect(cx - w / 2, y0 + 60, L, 42, 21, UI.ink, null); rrect(cx + w / 2 - R, y0 + 60, R, 42, 21, UI.ink, null); jtxt('◀ 왼쪽', cx - w / 2 + 14, y0 + 82, { size: FS.label, color: '#FFFFFF' }); jtxt('오른쪽 ▶', cx + w / 2 - 14, y0 + 82, { size: FS.label, color: '#FFFFFF', align: 'right' }); }
      if (x.end) return;
      miniTop([{ text: `균형 ${x.good.toFixed(0)}초`, size: 21 }], [clock(x.T - x.t), hudBar(x.good / 24, 120)]);
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 410); tapAll(p => BL.tap(x, p));
    },
  };

  const MS = {
    init(x) { x.c = EP().mini.cfg; x.heat = 40; x.T = 30; x.cool = 0; },
    tap(x) { if (x.end) return; x.heat = Math.max(0, x.heat - 2.6); x.hA = 0.3; x.cool++; sfx('tap', { vol: 0.25, rate: 1.2 }); },
    draw(x, dt) {
      bg(IMG.minibg).draw(); tick(x, dt);
      if (!x.end) { x.heat = Math.min(100, x.heat + (9 + x.t * 0.35) * dt); if (x.heat >= 100) endMini(0, `${x.c.over || '더위에 쓰러졌다…'} ${x.c.unit} ${x.cool}번`); else if (x.T - x.t <= 0) endMini(x.heat < 25 ? 3 : x.heat < 50 ? 2 : 1, `${x.c.meter || '남은 더위'} ${Math.round(x.heat)} · ${x.c.unit} ${x.cool}번`); }   // 글은 편 cfg 에서(추분 타작: 남은 이삭 · 볏단에 깔렸다)
      const cx = VW() / 2, k = x.heat / 100; stage(x, dt, 'a', { noN: !!IMG.a_w_0, hx: cx, hh: 420, st: x.bT > 0 ? null : k > 0.7 ? 'b' : k < 0.25 ? 'g' : null, fps: x.hA > 0 ? 2.2 : 0.8 });   // 흥부가 놀부를 부친다(둘이 한 시트)
      bar(cx - 260, 320, 520, 34, k, k > 0.7 ? '#FF6A4A' : k > 0.4 ? '#FFC24A' : '#8EC9FF'); watch(x.c.name + ' 더위', 320, 34);
      if (x.end) return;
      miniTop([{ text: `${x.c.unit} ${x.cool}번`, size: 21 }], [clock(x.T - x.t), hudBar(1 - k, 120)]);
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 410); tapAll(() => MS.tap(x));
    },
  };

  // 풀 한 포기: 뾰족한 잎 여덟 장이 부채처럼 펴지고 흔들린다(바닥 가운데가 0,0)
  const weedTuft = (h, ph) => { const N = 11; for (let pass = 0; pass < 2; pass++) { ctx.lineCap = 'round'; ctx.lineWidth = pass ? Math.max(2, h * 0.07) : Math.max(4, h * 0.07) + 3; ctx.strokeStyle = pass ? (h > 50 ? '#8fd13f' : '#79c235') : '#2c5a1a'; for (let i = 0; i < N; i++) { const t = i / (N - 1) - 0.5, L = h * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3 + 1))), a = t * 1.25 + Math.sin(i * 5.1) * 0.16 + Math.sin(ph + i) * 0.07, tx = Math.sin(a) * L, ty = -Math.cos(a) * L; ctx.beginPath(); ctx.moveTo(t * h * 0.16, 0); ctx.quadraticCurveTo(t * h * 0.16 + tx * 0.35, -L * 0.62, tx, ty); ctx.stroke(); } } };
  const WK = {
    init(x) { x.c = EP().event.cfg; x.sp = []; const w = VW(); const SP = x.c.spots; if (x.c.hang) { for (const q of x.c.hang) x.sp.push({ x: w / 2 + q[0], y: q[1], hang: 1, up: 0, st: 0, hit: 0, t: 0, life: 1 }); } else if (SP) { for (const q of SP) x.sp.push({ x: w / 2 + q[0], y: q[1], h: q[2], ph: R(0, 6), up: 0, st: 0, hit: 0, t: 0, life: 1 }); } else for (let i = 0; i < 6; i++) x.sp.push({ x: w / 2 - 330 + (i % 3) * 330, y: (x.c.ground ? 500 : 235) + Math.floor(i / 3) * (x.c.ground ? 112 : 140), up: 0, st: 0, hit: 0, t: 0, life: 1 }); x.nx = 1; x.miss = 0; },
    tap(x, p) { if (x.end || x.doneT) return; let b = null, bd = 100; for (const s of x.sp) { if (s.st !== 1) continue; const d = Math.hypot(p.x - s.x, p.y - (s.hang ? s.y + 60 : s.h ? s.y - s.h * 0.5 : s.y)); if (d < bd) { bd = d; b = s; } } if (b) { b.st = 2; b.hit = 0; unit(); x.nA = 0.5; x.gT = 1; sfx(x.c.snd || 'pop2', { vol: 0.6 }); vib(12); say(pick(x.c.good), '#a6ff8f', 0.4); } else sfx('tap', { vol: 0.25 }); },
    draw(x, dt) {
      bg(IMG.evbg).draw(); tick(x, dt);
      if (!x.end && !x.doneT) { x.nx -= dt; if (x.nx <= 0) { const free = x.sp.filter(s => s.st === 0); if (free.length) { const s = pick(free); s.st = 1; s.t = 0; s.life = R(1.0, 1.6) - Math.min(0.3, x.t * 0.01); } x.nx = R(0.45, 0.9); } }
      for (const s of x.sp) { if (s.st === 1) { s.up = Math.min(1, s.up + dt * 6); s.t += dt; if (s.t > s.life) { s.st = 3; x.miss++; if (x.gT <= 0) x.bT = 1; } } else if (s.st === 2) { s.up = Math.max(0, s.up - dt * 5); s.hit += dt; if (s.hit > 0.3) s.st = 0; } else if (s.st === 3) { s.up = Math.max(0, s.up - dt * 4); if (s.up <= 0) s.st = 0; }
        if (s.hang) { /* 처마 끝에 매달려 아래로 자라는 것(고드름): 처마 선 아래로만 보인다 */ if (s.up > 0.02) { if (s.st === 2) star(s.x, s.y + 55, 34); else { ctx.save(); ctx.beginPath(); ctx.rect(s.x - 90, s.y, 180, 200); ctx.clip(); ico('ev_icon', s.x, s.y + 120 * (s.up - 0.5), 120); ctx.restore(); } } }
        else if (s.h) { /* 논둑 · 지붕 · 밭고랑에 자라는 풀: 늘 작은 싹이 있고, 때가 되면 쑥 자라 흔들린다 */ const sw = Math.sin(x.t * 7 + s.ph) * 0.06 * s.up; if (s.st === 2) { if (s.up > 0.02) star(s.x, s.y - s.h * 0.5, Math.max(22, s.h * 0.32)); } else { const g = 0.28 + 0.72 * s.up, hh = s.h * g; ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(sw); ctx.globalAlpha = s.up > 0.02 ? 1 : 0.9; weedTuft(hh, s.ph + x.t * 5 * s.up); ctx.restore(); if (s.st === 1 && s.t < 0.3) { ctx.save(); ctx.strokeStyle = 'rgba(255,240,170,' + (0.8 - s.t * 2.6) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.x, s.y - s.h * 0.45, s.h * (0.45 + s.t * 1.2), 0, 6.283); ctx.stroke(); ctx.restore(); } } } else { ctx.fillStyle = 'rgba(70,48,30,.55)'; ctx.beginPath(); ctx.ellipse(s.x, s.y + 28, 62, 20, 0, 0, 6.283); ctx.fill(); if (s.up > 0.02) { if (s.st === 2) star(s.x, s.y - 20, 34); else { const hy = s.y + 30; ctx.save(); ctx.beginPath(); ctx.rect(s.x - 120, hy - 260, 240, 260); ctx.ellipse(s.x, hy - 2, 62, 18, 0, 0, Math.PI); ctx.clip(); ico('ev_icon', s.x, hy + 50 - s.up * 92, 110); ctx.restore(); } } } }   // 구멍 속에서 쑥 올라온다(땅 위로 뜨지 않게)
      stage(x, dt, 'e', { hx: VW() * 0.13, hh: 340, nx: VW() * 0.9, nh: 330 }); watch(x.c.name, 190, 230); if (x.end) return;
      evTop([{ text: `${x.c.verb} ${x.units}${EP().event.unit}`, size: 21 }, hudSep, { text: `놓침 ${x.miss}`, size: 21, color: x.miss ? UI.red : UI.muted }]);
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 150); tapAll(p => WK.tap(x, p));
    },
  };

  const DR = {
    init(x) { x.c = EP().event.cfg; x.fl = []; x.nx = 0.6; x.miss = 0; },
    tap(x, p) { if (x.end || x.doneT) return; let b = null, bd = 84; for (const f of x.fl) { if (f.got) continue; const d = Math.hypot(p.x - f.x, p.y - f.y); if (d < bd) { bd = d; b = f; } } if (b) { b.got = 1; b.gt = 0; unit(); x.nA = 0.5; x.gT = 1; sfx(x.c.snd || 'pop2', { vol: 0.6 }); vib(12); say(pick(x.c.good), '#a6ff8f', 0.4); } else sfx('tap', { vol: 0.25 }); },
    draw(x, dt) {
      bg(IMG.evbg).draw(); tick(x, dt); const w = VW();
      if (!x.end && !x.doneT) { x.nx -= dt; if (x.nx <= 0) { const d = Math.random() < 0.5 ? 1 : -1; x.fl.push({ x: d > 0 ? -50 : w + 50, y: x.c.band ? R(x.c.band[0], x.c.band[1]) : x.c.ground ? R(520, 630) : R(TOP + 30, BOT - 20), v: d * R(170, 260 + x.t * 3), p: R(0, 6) }); x.nx = R(0.5, 1.0); } }
      for (let i = x.fl.length - 1; i >= 0; i--) { const f = x.fl[i]; if (f.got) { f.gt += dt; if (f.gt > 0.4) { x.fl.splice(i, 1); continue; } ctx.save(); ctx.globalAlpha = 1 - f.gt / 0.4; star(f.x, f.y - f.gt * 80, 30); ctx.restore(); continue; } f.x += f.v * dt; f.y += Math.sin(x.t * 3 + f.p) * (x.c.ground ? 14 : 40) * dt; if (f.x < -90 || f.x > w + 90) { x.fl.splice(i, 1); x.miss++; if (x.gT <= 0) x.bT = 1; continue; } ico('ev_icon', f.x, f.y - 50, 100, f.v > 0 ? 1 : -1); }
      stage(x, dt, 'e', { hx: VW() * 0.13, hh: 340, nx: VW() * 0.9, nh: 330 }); watch(x.c.name, TOP, BOT - TOP + 40); if (x.end) return;
      evTop([{ text: `${x.c.verb} ${x.units}${EP().event.unit}`, size: 21 }, hudSep, { text: `놓침 ${x.miss}`, size: 21, color: x.miss ? UI.red : UI.muted }]);
      coachLine(x.c.coach, 'tap'); drawMsg(dt, 150); tapAll(p => DR.tap(x, p));
    },
  };

  // 단오 씨름(2026-12-18 아강님 지적으로 새로 만듦): 씨름판 한가운데서 흥부와 놀부가 샅바를 잡고 맞선다.
  //   힘(x.k) 0~1 이 그대로 자세 여섯 단계가 된다(0 놀부가 이김 → 1 흥부가 이김). 끝까지 밀면 넘기는 여섯 컷, 밀리면 넘어지는 여섯 컷.
  // 씨름판이 살아 있게(2026-12-18 아강님 요청): 누운 소는 1초 6컷을 되풀이, 초가집 굴뚝에서는 연기가 피어오른다. 자리는 evbg 픽셀
  const BULL = { x: 128, y: 776 }, CHIMNEY = [[1313, 386]];
  const CROWD = [{ k: 'ss_crowdL', x: 588, y: 738, ph: 0 }, { k: 'ss_crowdR', x: 1347, y: 735, ph: 0.4 }, { k: 'ss_band', x: 1975, y: 816, ph: 0, band: 1 }];   // 구경꾼 둘 · 풍물패(1초 6컷 되풀이)
  function live(v, t, cheer = 0) {   // 그림 픽셀 → 화면: v.ox + x * v.s (v.X 는 넓힌 그림 좌표라 쓰지 않는다)
    const PX = x => v.ox + x * v.s, PY = y => v.oy + y * v.s;
    const b = IMG[`ss_bull_${Math.floor(t * 6) % 6}`];
    if (b) { ctx.save(); ctx.fillStyle = 'rgba(60,40,20,.22)'; ctx.beginPath(); ctx.ellipse(PX(BULL.x + b.width * 0.5), PY(BULL.y - 6), b.width * 0.46 * v.s, 16 * v.s, 0, 0, 6.283); ctx.fill(); ctx.restore(); ctx.drawImage(b, PX(BULL.x), PY(BULL.y - b.height), b.width * v.s, b.height * v.s); }
    for (const c of CROWD) {   // 흥부가 이기면 1.6초 동안 구경꾼이 두 배로 빨리 손뼉 치며 들썩인다
      const fast = cheer > 0 && !c.band, im = IMG[`${c.k}_${Math.floor((t + c.ph) * (fast ? 12 : 6)) % 6}`]; if (!im) continue;
      const hop = fast ? Math.abs(Math.sin((t + c.ph) * 9)) * 14 : 0; ctx.drawImage(im, PX(c.x), PY(c.y - im.height - hop), im.width * v.s, im.height * v.s);
    }
    for (const [cx, cy] of CHIMNEY) for (let i = 0; i < 8; i++) {   // 메인화면 굴뚝 연기와 같은 방법
      const p = ((t / 6 + i / 8) % 1), r = (8 + p * 30) * v.s, x = PX(cx + Math.sin(t * 0.7 + i * 1.9) * 6 + p * 30), y = PY(cy - p * 110);
      const a = 0.75 * Math.sin(Math.PI * Math.min(1, p * 1.15)) * (1 - p * 0.55), gr = ctx.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(236,232,224,${a})`); gr.addColorStop(1, 'rgba(236,232,224,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  const MH = {
    init(x) { x.c = EP().event.cfg; x.k = 0.45; x.s = 0.45; x.lv = 0; x.end2 = null; x.et = 0; x.hit = 0; },
    tap(x) { if (x.end || x.doneT || x.end2) return; x.k = Math.min(1, x.k + 0.05); x.hit = 0.14; sfx('wood', { vol: 0.25, rate: 1.2 + x.k * 0.5 }); },
    draw(x, dt) {
      const v = bgView(IMG.evbg, 1, IMG.evbg ? IMG.evbg.width / 2 : 1224, 540, 0.5); v.draw(); live(v, x.t, x.end2 === 'win' && x.et < 1.6 ? 1 : 0); const cx = VW() / 2, GY = 640, H = 620 * 0.66; x.hit = Math.max(0, x.hit - dt);
      if (!x.end && !x.doneT) {
        if (x.end2) { x.et += dt; if (x.et > 1.9) { x.end2 = null; x.k = x.s = 0.45; } }
        else { if (x.k < 1) x.k -= (0.15 + x.lv * 0.015) * dt; x.s += (x.k - x.s) * Math.min(1, dt * 9);
          if (x.k >= 1) { x.end2 = 'win'; x.et = 0; x.lv++; unit(); say(pick(x.c.good), '#a6ff8f', 1.4); sfx('jihwaja', { voice: true, vol: 0.8 }); sfx('janggu'); sfx('boing', { delay: 0.35 }); vib(40); }
          else if (x.k <= 0) { x.end2 = 'lose'; x.et = 0; say(pick(x.c.bad), '#ffb3a1', 1.4); sfx('wood', { delay: 0.35 }); sfx('laughN', { voice: true, delay: 0.6 }); } }
      } else if (x.end2) x.et += dt;
      ctx.save(); ctx.fillStyle = 'rgba(70,45,20,.28)'; ctx.beginPath(); ctx.ellipse(cx, GY - 4, 250, 26, 0, 0, 6.283); ctx.fill(); ctx.restore();
      const im = IMG[x.end2 ? `ss_${x.end2}_${Math.min(5, Math.floor(x.et * 6))}` : `ss_tug_${clamp(Math.floor(x.s * 6), 0, 5)}`];
      if (im) { const s = H / im.height, j = x.end2 ? 0 : Math.sin(x.t * 46) * (x.hit > 0 ? 5 : 1.2); ctx.drawImage(im, cx - im.width * s / 2 + j, GY - 606 * s, im.width * s, H); }
      const w = 560, y0 = 158, hh = 44, k = x.end2 ? (x.end2 === 'win' ? 1 : 0) : x.k, mx = cx - w / 2 + w * k;   // 파란 쪽 흥부 · 빨간 쪽 놀부
      rrect(cx - w / 2 - 4, y0 - 4, w + 8, hh + 8, 26, UI.ink, '#E9C27A', 3); ctx.save(); rrect(cx - w / 2, y0, w, hh, 22, '#C0392B', null); ctx.beginPath(); ctx.rect(cx - w / 2, y0, w * k, hh); ctx.clip(); rrect(cx - w / 2, y0, w, hh, 22, '#2F6FC1', null); ctx.restore();
      rrect(mx - 7, y0 - 8, 14, hh + 16, 7, '#FFFFFF', UI.ink, 3); ico('f_heung', cx - w / 2 - 50, y0 - 18, 80); ico('f_nolbu', cx + w / 2 + 50, y0 - 18, 80, 1); watch('단오 씨름 막대', y0 - 18, 80);
      if (x.end) return;
      evTop([{ text: `이긴 판 ${x.units}${EP().event.unit}`, size: 21 }]);
      if (!x.end2) { coachLine(x.c.coach, 'tap'); const p = 1 + Math.sin(x.t * 10) * 0.05, bx = VW() - 130, by = 590, r = 84; ctx.save(); ctx.translate(bx, by); ctx.scale(p, p); rrect(-r, -r + 5, r * 2, r * 2, r, UI.ink, null); rrect(-r, -r, r * 2, r * 2, r, UI.red, UI.ink, 4); txt('당겨!', 0, 0, { size: 46, color: '#FFFFFF', sw: 0 }); ctx.restore(); }
      drawMsg(dt, 250); tapAll(() => MH.tap(x));
    },
  };

  return { MINI: { timing: TM, stealth: ST, rhythm: RH, balance: BL, mash: MS }, EVT: { whack: WK, drift: DR, smash: MH } };
}
