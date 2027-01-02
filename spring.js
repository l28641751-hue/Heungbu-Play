// 흥부야 부자되자 — 봄 네 편(경칩 · 춘분 · 청명 · 곡우)의 시작 이야기 · 미니게임 · 이벤트 게임 (2026-12-16, 제작지침 19-49)
// main.js 가 그리기 도우미 묶음 G 를 넘겨 준다. 장면 이름은 'story'(시작 이야기)와 'spring'(미니·이벤트).
//   미니: frog 개구리 깨우기 · pungmul 머슴날 풍물 · water 나무 심기 · seed 볍씨 담그기
//   이벤트: root 보리 뿌리 점 · race 밭 갈기 경주 · hwajeon 화전 부치기 · sparrow 못자리 참새 쫓기
// 누르는 동안 봐야 하는 막대 · 과녁 · 글은 화면 위 60% 안에 두고 G.watch 로 알린다(제작지침 19-45).
import { yang } from './coins.js';
import { makeFrogs, FROG } from './frog_rules.js';
import { makeSummer } from './summer.js';
import { makeMosim } from './mosim.js';
import { makeYut } from './yut.js';
import { makeTug } from './tug.js';
import { makeCha } from './cha.js';
import { makeGil } from './gil.js';
import { makeNeol } from './neol.js';
import { makeHen } from './hen.js';
import { makeJwi } from './jwi.js';
import { makeJang } from './jang.js';
import { makeAutumn } from './autumn.js';
import { STARS, soloStars } from './event_stars.js';
export function makeSpring(G) {
  const { ctx, FS, UI, EYE, spr, txt, jtxt, jw, rrect, shadow, sym, parts, partW, button, topBar3, hudBadge, hudBar, hudSep, coachLine, pauseBtn, watch, sfx, vib, popup, goScene, seqKey, emote, emoteFrame, MT, bgView, cam, playBgm, won } = G;
  const IMG = G.IMG, R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
  let X = null, story = null;
  const EP = () => G.EP(), VW = () => G.VW(), VH = 720;
  // 높이 h 로 세우기. 동작 그림은 이름_컷
  const fig = (name, x, y, h, face = 1, o = {}) => { const im = IMG[name]; if (im) spr(name, x, y, h / im.height, face, o); };
  const frame = (base, t, fps = 6) => `${base}_${Math.floor(Math.max(0, t) * fps) % 6}`;
  const once = (base, t, fps = 10) => `${base}_${Math.min(5, Math.floor(Math.max(0, t) * fps))}`;
  const tapAll = fn => G.tap({ x: 0, y: 130, w: VW(), h: VH - 130, silent: true, onTap: fn });
  const say = (s, c = '#FFE27A', t = 0.9) => { X.msg = { s, c, t }; };
  const drawMsg = (dt, y = 190) => { const m = X.msg; if (!m || m.t <= 0) return; m.t -= dt; ctx.save(); ctx.globalAlpha = Math.min(1, m.t * 4); txt(m.s, VW() / 2, y, { size: FS.big, color: m.c, sw: 8 }); ctx.restore(); watch('봄 놀이 결과 글', y - 30, 60); };
  const bar = (x, y, w, h, k, col) => { rrect(x, y, w, h, h / 2, 'rgba(42,28,18,.82)', '#E9C27A', 3); if (k > 0) rrect(x + 4, y + 4, Math.max(h - 8, (w - 8) * Math.min(1, k)), h - 8, (h - 8) / 2, col, null); };
  const drop = (x, y, r, c = 'rgba(190,225,255,.9)') => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); };

  // ================= 시작 이야기: 시트(3칸씩)를 컷마다 정한 시간만큼 보여 주고 자막과 소리를 얹는다 =================
  // 시작 이야기: 내레이션(그 절기의 뜻)이 먼저 나오고 이어서 시퀀스 영상. o.skip 이면 [건너뛰기]가 보인다(두 번째부터).
  function startStory(onEnd, o = {}) {
    // 시작 영상의 소리는 내레이션뿐이다(2026-12-22 아강님 결정). 내레이션은 영상과 함께 나오고, 내레이션이 더 길면 영상을 그만큼 천천히 돌린다.
    const st = EP().story || null, n = G.narr ? G.narr() : null, has = n && (n.dur || n.text), nd = has ? (n.dur || 6) + 0.5 : 0;
    const lead = !st && has ? { t: 0, dur: nd, key: n.key, text: n.text || '', on: false } : null;
    if (!st && !lead) { onEnd && onEnd(); return; }
    const total = !st ? 0 : st.seq ? st.seq : st.list.reduce((a, c) => a + c[1], 0);
    story = { st, t: 0, rt: 0, snd: 0, onEnd, skip: !!o.skip, lead, total, rate: st && nd > total ? total / nd : 1, nkey: st && has ? n.key : null, ntext: st && has ? (n.text || '') : '', ndur: nd }; goScene('story'); playBgm('bgm_title');
  }
  function skipBtn() { const s = story; if (!s || !s.skip) return; const w = jw('건너뛰기', FS.body) + 56, x = VW() - 24 - w, y = 20; rrect(x, y, w, 58, 29, 'rgba(30,18,8,.78)', '#E9C27A', 3); jtxt('건너뛰기', x + w / 2, y + 30, { size: FS.body, color: '#FFFFFF', align: 'center' });
    G.tap({ x: x - 16, y: 0, w: w + 40, h: 100, onTap: () => { G.stopVoice && G.stopVoice(); endStory(true); } }); }
  function narrCap(text, t, dur) { const cut = text.indexOf('! '), a = cut > 0 ? text.slice(0, cut + 1) : text, b = cut > 0 ? text.slice(cut + 2) : ''; return b && t > (dur - 0.5) * a.length / (a.length + b.length) ? b : a; }
  function storyTick(s, dt) { if (s.nkey && !s.non) { s.non = true; sfx(s.nkey, { voice: true, force: true }); } s.rt += dt; s.t += dt * s.rate; }
  function capBox(cap) { if (!cap) return; const big = jw(cap, FS.head) + 80 <= VW() - 60, size = big ? FS.head : FS.body, w = Math.min(VW() - 40, jw(cap, size) + 80); rrect(VW() / 2 - w / 2, VH - 118, w, 74, 28, 'rgba(30,18,8,.82)', '#E9C27A', 3); jtxt(cap, VW() / 2, VH - 80, { size, color: '#FFF3C4', align: 'center' }); }
  function drawLead(dt) {
    const s = story, L = s.lead; if (!L.on) { L.on = true; if (L.key) sfx(L.key, { voice: true, force: true }); } L.t += dt;
    const z = 1.03 + 0.07 * Math.min(1, L.t / L.dur); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW(), VH);
    const cell = (im, fx, fy, fw, fh, ay) => { const sc = Math.max(VW() / fw, VH / fh) * z; ctx.drawImage(im, fx, fy, fw, fh, (VW() - fw * sc) / 2, (VH - fh * sc) * ay, fw * sc, fh * sc); };
    if (s.st && s.st.seq && IMG.intro_0) { const im = IMG.intro_0; cell(im, 2, 2, im.width / 2 - 4, im.height / 3 - 4, 0.5); }
    else if (s.st && IMG.intro) { const im = IMG.intro, fw = im.width / 3, fh = fw * 577 / 900; cell(im, 2, 2, fw - 4, fh - 4, (s.st.fy || [0.42])[0] ?? 0.42); }
    else if (IMG.bg1) { const im = IMG.bg1, fw = Math.min(im.width, im.height * VW() / VH); cell(im, (im.width - fw) / 2, 0, fw, im.height, 0.5);
      const sc = Math.max(VW() / fw, VH / im.height) * z; G.BGX.draw('bg1', im, (VW() - im.width * sc) / 2, (VH - im.height * sc) / 2, sc); }   // 굴뚝 연기도 함께 피어오른다
    if (!s.st && IMG['anim/hR_0'] && IMG['anim/nR_0']) {   // 시퀀스 영상이 없는 편(입춘): 달아나는 흥부와 쫓는 놀부가 마당을 가로지르는 장면을 내레이션과 함께 보여 준다
      // 달리기는 본게임과 같은 12컷(제작지침 제작 2-6). 나아간 거리에 맞춰 발을 바꾸므로 발이 미끄러지지 않는다
      const gy = VH * 0.9, u = L.t / L.dur, W = VW(), run = (who, x, sc, cyc) => { if (x < -200 || x > W + 200) return; const i = Math.floor((x + 400) / (cyc * sc / 0.74) * 12) % 12; shadow(x, gy, 78 * sc / 0.87); spr(`anim/${who}R_${i}`, x, gy, sc, 1); };
      run('h', -160 + (W + 520) * Math.min(1, u / 0.72), 0.82, 330); run('n', -160 + (W + 520) * Math.max(0, (u - 0.22) / 0.78), 0.87, 300);
    }
    capBox(narrCap(L.text, L.t, L.dur));
    rrect(24, 22, jw(EP().title, FS.body) + 40, 52, 26, UI.paper, UI.ink, 3); jtxt(EP().title, 44, 49, { size: FS.body });
    skipBtn();
    if (L.t > L.dur) { s.lead = null; if (!s.st) endStory(); }
  }
  function drawStory(dt) {
    const s = story; if (s && s.lead) { drawLead(dt); return; } if (s && !s.st) { endStory(); return; } if (s && s.st.seq) { drawSeqStory(dt); return; }   // 1초 6컷 시퀀스(19-46): 시트 intro_0~ (2칸×3줄, 컷 2:1)
    const im = IMG.intro; if (!s || !im) { endStory(); return; }
    storyTick(s, dt);
    let acc = 0, cell = 0, u = 0; for (const [c, d] of s.st.list) { if (s.t < acc + d || c === s.st.list[s.st.list.length - 1][0]) { cell = c; u = d ? clamp((s.t - acc) / d, 0, 1) : 0; if (s.t < acc + d) break; } acc += d; }
    const fw = im.width / 3, fh = fw * 577 / 900, i = cell, half = Math.floor(i / 6), z = 1.05 + 0.07 * Math.min(1, s.t / s.total * 2 - half) + 0.012 * u, sc = Math.max(VW() / fw, VH / fh) * z, q = s.st.shake && s.st.shake.includes(cell) ? (Math.random() - 0.5) * 8 : 0;
    ctx.drawImage(im, (i % 3) * fw + 2, Math.floor(i / 3) * fh + 2, fw - 4, fh - 4, (VW() - fw * sc) / 2 + q, (VH - fh * sc) * ((s.st.fy || [0.42, 0.42])[half] ?? 0.42), fw * sc, fh * sc);
    const cap = s.ntext ? narrCap(s.ntext, s.rt, s.ndur) : '';
    capBox(cap);
    rrect(24, 22, jw(EP().title, FS.body) + 40, 52, 26, UI.paper, UI.ink, 3); jtxt(EP().title, 44, 49, { size: FS.body });
    skipBtn();
    if (s.t > s.total) endStory();
  }
  function drawSeqStory(dt) {
    const s = story; storyTick(s, dt);
    const f = Math.min(s.st.seq * 6 - 1, Math.floor(s.t * 6)), im = IMG[`intro_${Math.floor(f / 6)}`] || IMG.intro_0; if (!im) { endStory(); return; }
    const c = f % 6, fw = im.width / 2, fh = im.height / 3, sc = Math.max(VW() / fw, VH / fh);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW(), VH); ctx.drawImage(im, (c % 2) * fw + 2, Math.floor(c / 2) * fh + 2, fw - 4, fh - 4, (VW() - fw * sc) / 2, (VH - fh * sc) / 2, fw * sc, fh * sc);
    const cap = s.ntext ? narrCap(s.ntext, s.rt, s.ndur) : '';
    capBox(cap);
    rrect(24, 22, jw(EP().title, FS.body) + 40, 52, 26, UI.paper, UI.ink, 3); jtxt(EP().title, 44, 49, { size: FS.body });
    skipBtn();
    if (s.t > s.total + 0.3) endStory();
  }
  function endStory(skipped) { const f = story && story.onEnd; story = null; if (f) f(!!skipped); else goScene('menu'); }

  // ================= 공통: 시작 · 끝 =================
  const MINI = { frog: frogInit, pungmul: pungInit, water: waterInit, seed: seedInit }, EVT = { root: rootInit, race: raceInit, hwajeon: hwaInit, sparrow: sparInit };
  const DRAW = { frog: frogDraw, pungmul: pungDraw, water: waterDraw, seed: seedDraw, root: rootDraw, race: raceDraw, hwajeon: hwaDraw, sparrow: sparDraw };
  // 여름 일곱 편: 틀 여덟 가지(summer.js). X 는 이 안에서 바뀌므로 도우미는 늦게 묶는다
  let SUM = null; const sum = () => SUM || (SUM = makeSummer({ lit: G.lit, ctx, FS, UI, txt, jtxt, jw, rrect, bgView, IMG, VW, fig, frame, once, say: (...a) => say(...a), drawMsg: (...a) => drawMsg(...a), bar, miniTop, evTop, clock, endMini: (...a) => endMini(...a), unit: () => unit(), R, clamp, pick, hudBar, hudSep, coachLine, watch, sfx, vib, tapAll, emoteFrame, spr, EP }));
  for (const k of ['timing', 'stealth', 'rhythm', 'balance', 'mash']) { MINI[k] = () => sum().MINI[k].init(X); DRAW[k] = dt => sum().MINI[k].draw(X, dt); }
  // 가을 새 틀 셋(autumn.js, 19-70): 칠석 오작교 · 포도 받기 · 곶감 깎기
  let AUT = null; const aut = () => AUT || (AUT = makeAutumn({ ctx, FS, UI, txt, rrect, bgView, IMG, VW, say: (...a) => say(...a), drawMsg: (...a) => drawMsg(...a), bar, miniTop, clock, endMini: (...a) => endMini(...a), R, clamp, pick, hudBar, coachLine, watch, sfx, vib, tapAll, spr, EP }));
  for (const k of ['chain', 'catch', 'draw']) { MINI[k] = () => aut().MINI[k].init(X); DRAW[k] = dt => aut().MINI[k].draw(X, dt); }
  for (const k of ['whack', 'drift', 'smash']) { EVT[k] = () => sum().EVT[k].init(X); DRAW[k] = dt => sum().EVT[k].draw(X, dt); }
  // 망종 이벤트 「모내기 경쟁」(mosim.js): 한 판을 끝까지 하면 이번 방문 품을 모두 채운다
  let MOS = null; const mos = () => MOS || (MOS = makeMosim({ ctx, IMG, sfx, AU: G.audio }));
  EVT.mosim = () => { X.quota = evLeft(); X.bgm = null; X.staged = true; mos().reset(evLevel()); };
  DRAW.mosim = dt => {
    const m = mos(); if (!X.end) m.tick(dt, VW()); m.draw(VW());
    const want = m.scene === 'fly' ? 'bgm_event' : 'none'; if (X.bgm !== want) { X.bgm = want; playBgm(X.end ? 'bgm_event' : want); }   // 풍악은 들어올 때만
    if (X.end) return;
    const me = m.G.me, over = m.scene === 'end';
    X.units = Math.min(X.quota, over ? Math.ceil(X.quota * me.done / m.N) : Math.floor(X.quota * me.done / m.N));
    tapAll(() => m.press());   // 닫기보다 먼저 깔아야 닫기가 눌린다
    evTop([{ text: `심은 모 ${me.done}/${m.N}`, size: 21 }]);
    if (over && !X.doneT) { X.doneT = X.t + 4; X.line = me.rank === 1 ? '흥부가 으뜸!' : `흥부 ${me.rank}등`; sfx(me.rank === 1 ? 'fanfare' : 'coin'); }
  };
  // 설날 이벤트 「가족 윷놀이」(yut.js): 윷은 당겼다 놓아 던진다(pad). 이기면 이번 방문 몫을 모두, 지면 절반.
  let YUT = null; const yut = () => YUT || (YUT = makeYut({ ctx, IMG, BGX: G.BGX, sfx, AU: G.audio, vib, tap: o => G.tap(o) }));
  EVT.yut = () => { X.quota = evLeft(); X.staged = true; X.m = yut(); X.m.reset(evLevel()); };
  DRAW.yut = dt => {
    const m = yut(); if (!X.end) m.tick(dt, VW());
    m.draw(VW(), X.end); if (X.end) return;
    const g = m.G, all = g.pcs.me.length, out = g.pcs.me.filter(p => p.pos === 99).length, over = m.scene === 'end';
    X.units = Math.min(X.quota, over ? (g.winner === 'me' ? X.quota : Math.max(1, Math.floor(X.quota / 2))) : Math.floor(X.quota * out / (all * 2)));
    evTop([{ text: `${out} 대 ${g.pcs.foe.filter(p => p.pos === 99).length}`, size: 21 }]);
    if (over && !X.doneT) { X.doneT = X.t + 4; X.line = g.winner === 'me' ? '놀부네가 이겼다!' : '흥부네가 이겼다'; sfx(g.winner === 'me' ? 'fanfare' : 'coin'); }
  };
  // 정월대보름 이벤트 「줄다리기」(tug.js): 세 판 두 승. 이기면 이번 방문 몫을 모두, 지면 이긴 판만큼
  let TUG = null; const tug = () => TUG || (TUG = makeTug({ ctx, IMG, sfx, AU: G.audio }));
  EVT.tug = () => { X.quota = evLeft(); X.staged = true; X.m = tug(); X.m.reset(evLevel()); };
  DRAW.tug = dt => {
    const m = tug(); if (!X.end) m.tick(dt, VW());
    if (!X.end) tapAll(() => m.press());
    m.draw(VW(), X.end); if (X.end) return;
    const g = m.G, over = m.scene === 'end';
    X.units = Math.min(X.quota, over ? (g.winner === 'me' ? X.quota : Math.max(1, Math.floor(X.quota * (1 + g.wins.me) / 4))) : Math.floor(X.quota * g.wins.me / 3));
    evTop([{ text: `${['', '첫', '둘', '셋'][g.round] || g.round}째 판`, size: 21 }]);
    if (over && !X.doneT) { X.doneT = X.t + 4; X.line = g.winner === 'me' ? '아랫마을이 이겼다!' : '윗마을이 이겼다'; sfx(g.winner === 'me' ? 'fanfare' : 'coin'); }
  };
  // 정월대보름 이벤트 「차전놀이」(cha.js, 2026-12-27 줄다리기 자리): 세 판 두 승. 이기면 이번 방문 몫을 모두, 지면 이긴 판만큼(적어도 하나)
  let CHA = null; const cha = () => CHA || (CHA = makeCha({ ctx, IMG, BGX: G.BGX, load: G.load, sfx, AU: G.audio, vib, watch, keys: G.keys, set: G.set, tap: o => G.tap(o) }));
  EVT.cha = () => { X.quota = evLeft(); X.staged = true; X.m = cha(); X.m.reset(evLevel()); };
  DRAW.cha = dt => {
    const m = cha(); if (!X.end) m.tick(dt, VW());
    m.draw(VW(), X.end); if (X.end) return;
    const g = m.G, over = m.scene === 'end', inf = info(); X.units = Math.min(X.quota, over ? (g.winner === 0 ? X.quota : Math.max(1, Math.floor(X.quota * (1 + g.wins[0]) / 4))) : Math.floor(X.quota * g.wins[0] / 3));
    const total = Math.min(inf.goal, inf.n + X.units); topBar3([{ text: `${['', '첫', '둘', '셋'][g.round] || g.round}째 판`, size: 21 }], [hudBadge(EP().event.name), { text: `${total}/${inf.goal}`, size: 21 }, hudBar(total / inf.goal, 140)], null);
    evClose();
    if (over && !X.doneT) { X.doneT = X.t + 4; X.line = g.winner === 0 ? '놀부네가 이겼다!' : '흥부네가 이겼다'; sfx(g.winner === 0 ? 'fanfare' : 'coin'); }
    if (X.doneT && X.t > X.doneT) endEvent();
  };
  // 입춘 이벤트 「입춘 장치기」(jang.js): 놀부 아들을 직접 몰고 다니며 1:1~3:3. 이기면 이번 방문 몫을 모두, 지면 넣은 만큼(적어도 하나)
  let JAN = null; const jan = () => JAN || (JAN = makeJang({ ctx, IMG, BGX: G.BGX, segs: G.segs, load: G.load, sfx, AU: G.audio, vib, watch, keys: G.keys, set: G.set, tap: o => G.tap(o) }));
  EVT.jang = () => { X.quota = evLeft(); X.staged = true; X.m = jan(); X.m.reset(evLevel()); };
  DRAW.jang = dt => {
    const m = jan(); if (!X.end) m.tick(dt, VW());
    m.draw(VW(), X.end); if (X.end) return;
    const g = m.G, over = m.scene === 'end', inf = info(); if (m.scene !== 'pick') X.units = Math.min(X.quota, over && g.winner === 0 ? X.quota : Math.max(over ? 1 : 0, Math.floor(X.quota * Math.min(5, g.score[0]) / 5)));
    const total = Math.min(inf.goal, inf.n + X.units); topBar3([{ text: m.scene === 'pick' ? '편 고르기' : `${g.n} 대 ${g.n}`, size: 21 }], [hudBadge(EP().event.name), { text: `${total}/${inf.goal}`, size: 21 }, hudBar(total / inf.goal, 140)], null);
    evClose();
    if (over && !X.doneT) { X.doneT = X.t + 4; X.line = g.winner === 0 ? '놀부네가 이겼다!' : g.winner === 1 ? '흥부네가 이겼다' : '비겼다!'; sfx(g.winner === 0 ? 'fanfare' : 'coin'); }
    if (X.doneT && X.t > X.doneT) endEvent();
  };
  // 대서 이벤트 「씨암탉 열 마리 먼저 잡기」(hen.js, 2026-12-28): 놀부 등 뒤 추격전. 이기면 이번 방문 몫을 모두, 지면 잡은 만큼(적어도 하나)
  let HEN = null; const hen = () => HEN || (HEN = makeHen({ ctx, IMG, load: G.load, sfx, AU: G.audio, vib, watch, keys: G.keys, set: G.set, tap: o => G.tap(o) }));
  EVT.hen = () => { X.quota = evLeft(); X.staged = true; X.m = hen(); X.m.reset(evLevel()); };
  DRAW.hen = dt => {
    const m = hen(); if (!X.end) m.tick(dt, VW());
    m.draw(VW(), X.end); if (X.end) return;
    const g = m.G, over = m.scene === 'end', win = over && g.win === g.me, inf = info(); X.units = Math.min(X.quota, win ? X.quota : Math.max(over ? 1 : 0, Math.floor(X.quota * g.me.n / 10)));
    const total = Math.min(inf.goal, inf.n + X.units); topBar3(null, [hudBadge(EP().event.name), { text: `${total}/${inf.goal}`, size: 21 }, hudBar(total / inf.goal, 140)], null);
    evClose();
    if (over && !X.doneT) { X.doneT = X.t + 3.6; X.line = win ? '놀부가 이겼다!' : '흥부가 이겼다'; sfx(win ? 'fanfare' : 'coin'); }
    if (X.doneT && X.t > X.doneT) endEvent();
  };
  // 추석 이벤트 「길쌈 내기」(gil.js, 2026-12-30): 놀부 부인 대 흥부 부인, 열 필 먼저. 가배 이야기는 첫판에만. 이기면 이번 방문 몫을 모두, 지면 짠 만큼(적어도 하나)
  let GIL = null; const gil = () => GIL || (GIL = makeGil({ ctx, IMG, BGX: G.BGX, load: G.load, sfx, AU: G.audio, vib, watch, keys: G.keys, set: G.set }));
  EVT.gil = () => { X.quota = evLeft(); X.staged = true; X.m = gil(); X.m.reset(evLevel(), !evRec().tale); evRec().tale = 1; };
  DRAW.gil = dt => {
    const m = gil(); if (!X.end) m.tick(dt, VW());
    m.draw(VW(), X.end); if (X.end) return;
    const g = m.G, over = m.scene === 'end', win = over && g.winner === 0, inf = info(); X.units = Math.min(X.quota, win ? X.quota : Math.max(over ? 1 : 0, Math.floor(X.quota * g.S[0].bolt / 10)));
    if (m.scene !== 'tale') { const total = Math.min(inf.goal, inf.n + X.units); topBar3(null, [hudBadge(EP().event.name), { text: `${total}/${inf.goal}`, size: 21 }, hudBar(total / inf.goal, 140)], null); }
    evClose();
    if (over && !X.doneT) { X.doneT = X.t + 5; X.line = win ? '놀부 부인이 이겼다!' : '흥부 부인이 이겼다'; sfx(win ? 'fanfare' : 'coin'); }
    if (X.doneT && X.t > X.doneT) endEvent();
  };
  // 뛰어다니는 미니게임(2026-12-27 아강님: 재미의 기준은 절기의 본게임): 설날 하늘 널뛰기(neol.js) · 정월대보름 쥐불놀이(jwi.js). 겨룸이 끝나면 별을 매긴다
  const ACT = {}, act = () => ACT[X.kind] || (ACT[X.kind] = MAKE[X.kind]({ ctx, IMG, BGX: G.BGX, load: G.load, sfx, AU: G.audio, vib, watch, keys: G.keys, set: G.set, tap: o => G.tap(o) })), MAKE = { neol: makeNeol, jwi: makeJwi };
  for (const k of Object.keys(MAKE)) { MINI[k] = () => { X.staged = true; X.m = act(); X.m.reset(miniLevel()); }; DRAW[k] = dt => {
    const m = act(); if (!X.end) m.tick(dt, VW()); m.draw(VW(), X.end); if (X.end) return;
    topBar3(null, [hudBadge(EP().mini.name)], null); pauseBtn(() => goScene('menu'), 'close');
    if (m.scene === 'end' && m.overT > (m.endWait || 2.4)) endMini(m.stars(), m.line(), m); }; }
  const pad = (k, p, id) => { if (!X || X.end) return false; if (X.kind === 'yut') return k === 'up' ? yut().up(id) : yut()[k](p, id); if (X.m && X.m.down && X.kind !== 'jang') return k === 'up' ? X.m.up(id) : X.m[k](p, id); if (X.kind !== 'jang') return false; return k === 'down' ? jan().down(p, id) : k === 'move' ? jan().move(p, id) : jan().up(id); };
  function leave() { if (MOS) MOS.stop(); if (JAN) JAN.stop(); if (CHA) CHA.stop(); if (GIL) GIL.stop(); for (const m of Object.values(ACT)) if (m.stop) m.stop(); }
  function startMini() { X = { kind: EP().mini.kind, t: 0, end: false, endT: 0, msg: null }; MINI[X.kind](); goScene('spring'); playBgm('bgm_mini'); sfx('janggu'); }
  function startEvent() { X = { kind: EP().event.kind, ev: true, units: 0, t: 0, end: false, endT: 0, msg: null }; EVT[X.kind](); X.quota0 = evLeft(); goScene('spring'); playBgm('bgm_event'); sfx('janggu'); }
  // 겨루는 미니게임(쥐불 대작전)도 세 번 이어 지면 이길 때까지 상대가 쉬워진다. pay()가 있으면 별 대신 놀이에서 번 냥을 품삯으로 준다(2027-01-02 아강님)
  const miniLevel = () => (MT.curEp(G.M()).miniLose || 0) >= EASE ? 'easy' : 'normal';
  function endMini(stars, line, m) { if (X.end) return; X.end = true; X.stars = stars; X.line = line; X.res = MT.applyMini(G.M(), stars, m && m.pay ? m.pay() : null); if (m && m.stop) m.stop(); if (m && m.noFail) { const e = MT.curEp(G.M()); e.miniLose = stars > 0 ? 0 : (e.miniLose || 0) + 1; X.eased = !stars && miniLevel() === 'easy'; if (!stars) { sfx('coin'); return; } } if (stars > 0) { sfx('fanfare'); sfx('jihwaja', { voice: true, delay: 0.5 }); } else { sfx('scratch'); if (IMG.fail_1 || IMG.fail) { X.fail = 0; X.fs = 0; } } }
  function endEvent() { if (X.end) return; if (!X.units) { goScene('menu'); return; } X.stars = evStars(); countLose(); X.res = MT.eventVisit(G.M(), X.units, X.stars); X.end = true; sfx(X.res.justDone ? 'fanfare' : 'coinBig'); }
  // 이벤트 별: 겨루는 놀이는 끝까지 해야 매긴다. 상대가 없는 놀이는 놓치거나 진 수로
  function evStars() { const f = STARS[X.kind]; if (f) { const m = X.kind === 'mosim' ? mos() : X.m; return m.scene === 'end' ? f(m.G) : 0; } return soloStars(X.units, X.quota0, (X.miss || 0) + (X.lose || 0) + (X.burn || 0) + (X.ate || 0) + (X.no || 0)); }
  // 겨루는 이벤트에서 세 번 이어 지면 이길 때까지 상대를 한 단계 쉽게(2026-12-30 아강님). 끝까지 한 판만 센다
  const EASE = 3, evRec = () => MT.curEp(G.M()).event, evLevel = () => (evRec().lose || 0) >= EASE ? 'easy' : 'normal';
  function countLose() { if (!STARS[X.kind]) return; if (X.stars > 0) evRec().lose = 0; else if ((X.kind === 'mosim' ? mos() : X.m).scene === 'end') evRec().lose = (evRec().lose || 0) + 1; X.eased = X.stars === 0 && evLevel() === 'easy'; }
  // 이벤트 화면에 [품 마치기] · [돌아가기] 단추를 두지 않는다(2027-01-01 아강님): 다 하면 저절로 결과로, 중간에 ✕로 나가면 품삯 없이 끝난다. 끝난 뒤에는 ✕를 감춘다
  const evClose = () => { if (!X.doneT) pauseBtn(() => goScene('menu'), 'close'); };
  const info = () => MT.eventInfo(G.M()), evLeft = () => Math.min(MT.EVENT_PER_VISIT, Math.max(0, info().goal - info().n || info().goal)) - X.units;
  function unit() { X.units++; sfx('coin'); if (evLeft() <= 0) X.doneT = X.t + 0.9; }
  function evTop(left) {
    const inf = info(), un = EP().event.unit, total = Math.min(inf.goal, inf.n + (X.end ? 0 : X.units));
    topBar3(left || [{ text: `이번 ${X.units}${un}`, size: 21 }], [hudBadge(EP().event.name), { text: `${total}/${inf.goal}`, size: 21 }, hudBar(total / inf.goal, 140), hudSep, { text: inf.done ? '다 마침' : inf.started ? `${inf.daysLeft}일 남음` : '일주일', size: 19, color: UI.muted }], null);
    evClose();
    if (X.doneT && X.t > X.doneT) endEvent();
  }
  const LEARN = {
    frog: ['경칩에는 겨울잠 자던 개구리가 깨어나요. 첫 천둥이', '벌레를 깨운다고 해서 놀랄 경(驚) 자를 써요.'],
    pungmul: ['머슴날에는 일꾼에게 나이만큼 송편을 주고 풍물을 쳤어요.', '한 해 농사를 잘 부탁한다는 고마운 마음이에요.'],
    water: ['청명 무렵은 땅이 촉촉해 나무가 뿌리를 잘 내려요.', '물은 넘치지 않게, 뿌리까지 스미게 주는 것이 좋아요.'],
    seed: ['소금물에 볍씨를 담그면 속이 빈 쭉정이만 떠올라요.', '가라앉은 튼튼한 볍씨만 골라 못자리에 뿌렸어요.'],
    root: ['경칩에 보리 뿌리를 캐어 세 가닥이면 풍년, 두 가닥이면', '보통, 한 가닥이면 흉년이 든다고 점쳤어요.'],
    race: ['춘분에는 밭을 갈아 흙을 뒤집어요. 하루 밭 갈지 않으면', '한 해 내내 배고프다는 말이 있을 만큼 바쁜 때예요.'],
    hwajeon: ['진달래 꽃잎을 얹은 찹쌀전이 화전이에요. 봄날 들에 나가', '꽃을 보며 전을 부쳐 먹는 것을 화전놀이라 했어요.'],
    sparrow: ['못자리는 볍씨를 뿌려 어린 모를 기르는 곳이에요.', '제비는 벌레를 잡아 주는 고마운 새라 쫓지 않았어요.'],
  };
  function learnBox(y) { const L = LEARN[X.kind] || (X.ev ? EP().event : EP().mini).learn || ['', '']; rrect(VW() / 2 - 400, y, 800, 72, 18, 'rgba(244,234,213,.96)', UI.ink, 3); jtxt(L[0], VW() / 2, y + 22, { size: FS.label, align: 'center' }); jtxt(L[1], VW() / 2, y + 50, { size: FS.label, align: 'center' }); }
  function drawEnd(dt) {
    X.endT += dt; ctx.fillStyle = 'rgba(25,14,6,.62)'; ctx.fillRect(0, 0, VW(), VH);
    const ok = X.ev || X.stars > 0, r = X.res, cx = VW() / 2;
    if (X.fail == null && !X.staged) { spr(seqKey(ok ? 'h_cheer' : 'h_cry', X.endT), 190, VH - 20, 0.85, 1); spr(seqKey(ok ? 'n_cheer' : 'n_shock', X.endT + 0.5), VW() - 190, VH - 20, 0.8, -1); }   // 실패 장면 위에는 인물을 덧얹지 않는다 (19-48)
    if (X.ev) {
      if (X.line) txt(X.line, cx, 66, { size: FS.head, color: '#fff3c4', stroke: '#5b2a10', sw: 10 });
      for (let i = 0; i < 3; i++) { const on = i < X.stars, k = clamp(X.endT * 2.5 - i * 0.5, 0, 1); txt('★', cx + (i - 1) * 112, 178, { size: 92 * (0.5 + 0.5 * k), color: on ? '#ffd23f' : 'rgba(255,255,255,.25)', sw: 8 }); }
      txt(r.justDone ? `「${EP().event.name}」를 다 마쳤다!` : `오늘 품 ${X.units}${EP().event.unit}`, cx, 252, { size: FS.head, color: r.justDone ? '#a6ff8f' : '#fff' });
      jtxt(r.capped ? '오늘 돈 버는 판 5번을 다 했어요 — 품은 그대로 쌓였어요' : `품삯 +${yang(r.coins)}`, cx, 304, { size: FS.body, color: '#FFE27A', align: 'center' });
      if (r.opened) txt(`다음 편 「${r.opened.name}」가 열렸다!`, cx, 354, { size: FS.head, color: '#a6ff8f' });
      else jtxt(X.eased ? '다음 판은 상대가 조금 살살 해요. 한 번 더!' : !r.best ? '별을 하나 이상 따야 다음 편으로 갈 수 있어요' : r.justDone ? '본게임과 미니게임도 별을 하나 이상 따면 다음 편이 열려요' : X.stars < 3 ? '점수 차가 클수록, 놓친 것이 적을수록 별과 품삯이 많아져요' : '별 셋! 품삯도 으뜸이에요', cx, 354, { size: FS.body, color: '#FFD9A8', align: 'center' });
      learnBox(400); button(cx - 160, VH - 110, 320, 80, '메뉴로', () => goScene('menu'), { fill: '#5b4330', size: 32 }); return;
    }
    txt(ok ? `${EP().mini.name} 해냈다!` : '아쉽다! 다시 해 보자', cx, 106, { size: FS.title, color: '#fff3c4', stroke: '#5b2a10', sw: 12 });
    for (let i = 0; i < 3; i++) { const on = i < X.stars, k = clamp(X.endT * 2.5 - i * 0.5, 0, 1); txt('★', cx + (i - 1) * 120, 240, { size: 104 * (0.5 + 0.5 * k), color: on ? '#ffd23f' : 'rgba(255,255,255,.25)', sw: 8 }); }
    jtxt(X.line, cx, 346, { size: FS.body, color: '#FFFFFF', align: 'center' });
    let y = 392; if (r.opened) { txt(`다음 편 「${r.opened.name}」가 열렸다!`, cx, y, { size: FS.head, color: '#a6ff8f' }); y += 44; }
    if (r.reward && r.reward.coins) { jtxt(`흥부 몫 +${yang(r.reward.coins)}`, cx, y, { size: FS.body, color: '#FFE27A', align: 'center' }); y += 34; }
    if (X.eased) { jtxt('다음 판은 상대가 조금 살살 해요. 한 번 더!', cx, y, { size: FS.body, color: '#FFD9A8', align: 'center' }); y += 34; }
    learnBox(y + 6);
    if (X.endT > 1) { button(cx - 330, VH - 112, 300, 80, '다시 하기', startMini, { fill: '#3f7d3a', size: 32 }); button(cx + 30, VH - 112, 300, 80, '메뉴로', () => goScene('menu'), { fill: '#5b4330', size: 32 }); }
  }
  function draw(dt) { if (!X) { goScene('menu'); return; } if (!X.end) X.t += dt; DRAW[X.kind](X.end ? 0 : dt); if (X.end && X.fail != null) drawFail(dt); if (X.end && (X.fail == null || X.fail >= failT())) drawEnd(dt); }
  // 미니게임에서 지면: 그 절기의 우스운 실패 장면(시트 6컷)이 흐른 뒤 마지막 컷 위에 결과가 나온다 (제작지침 ★-3 · 19-48)
  const FAIL_L = [0.6, 0.6, 0.5, 0.45, 0.8, 1.3], FAIL_T = FAIL_L.reduce((a, b) => a + b, 0);
  const failT = () => IMG.fail_1 ? 3.15 : FAIL_T;   // 여름부터: 1초 6컷 시트 셋(fail_1~3, 2칸×3줄) = 3초 (제작지침 19-46)
  const FAIL = { frog: { cap: ['개구리가 쏙쏙 다 숨었다…', '하아암~ 나까지 졸리오…', '어허, 나도 눈이 감긴다…', '잠깐만 앉았다 가자…', '드르렁~ 쿨쿨~', '개구리 이불이 따뜻하구나~'], snd: ['frog', null, null, null, 'frog', 'whistle'] },
    pungmul: { cap: ['신나게 치다가…', '너무 세게 쳤다!', '북이 굴러간다!', '어이쿠!', '징~ 머리가 울린다…', '하하하! 이것도 풍물이지!'], snd: ['kkwaeng', 'buk', 'boing', 'thud', 'jing', 'laughN'] },
    water: { cap: ['콸콸콸~ 많이 마셔라!', '어? 물이 넘친다!', '나무가 기우뚱…', '미끄덩!', '온통 진흙탕이다…', '형님 갓에 나무가 났소!'], snd: ['gourdwater', 'gush', null, 'whistle', 'splash', 'laughN'] },
    seed: { cap: ['쭉정이가 동동 떴다…', '참새 떼다!', '훠이! 저리 가라!', '독이 넘어간다!', '볍씨를 다 쏟았다…', '참새만 배부르구나~'], snd: [null, 'birds', 'swing', 'splash', 'thud', 'birds'] } };
  function drawFail(dt) {
    if (IMG.fail_1) {   // 1초에 6컷씩 세 장을 잇는다. 자막과 소리는 1초마다 하나
      X.fail += dt; const F = EP().mini.fail || {}, n = Math.min(17, Math.floor(X.fail * 6)), j = Math.floor(n / 6), im = IMG[`fail_${j + 1}`] || IMG.fail_1, k = n % 6, fw = im.width / 2, fh = im.height / 3, s = Math.max(VW() / fw, VH / fh) * 1.02;
      while (X.fs <= j) { const q = (F.snd3 || [])[X.fs++]; if (q) sfx(q, { vol: 0.8 }); }
      ctx.drawImage(im, (k % 2) * fw + 1, Math.floor(k / 2) * fh + 1, fw - 2, fh - 2, (VW() - fw * s) / 2, (VH - fh * s) * 0.3, fw * s, fh * s);
      if (X.fail >= failT()) return; const c = (F.cap3 || [])[j]; if (c) { const w = jw(c, FS.head) + 80; rrect(VW() / 2 - w / 2, VH - 118, w, 74, 28, 'rgba(30,18,8,.82)', '#E9C27A', 3); jtxt(c, VW() / 2, VH - 80, { size: FS.head, color: '#FFF3C4', align: 'center' }); }
      if (X.fail > 0.8) G.tap({ x: 0, y: 0, w: VW(), h: VH, silent: true, onTap: () => { X.fail = failT(); } });
      return;
    }
    if (!IMG.fail) { X.fail = null; return; }
    X.fail += dt; let a = 0, i = 0; while (i < 5 && X.fail >= a + FAIL_L[i]) a += FAIL_L[i++]; const F = FAIL[X.kind] || EP().mini.fail, im = IMG.fail, fw = im.width / 3, fh = im.height / 2, z = 1.04 + Math.min(0.05, X.fail * 0.012), s = Math.max(VW() / fw, VH / fh) * z, q = i === 3 ? R(-5, 5) : 0;
    while (X.fs <= i) { const k = F.snd[X.fs++]; if (k) sfx(k, { vol: 0.8 }); }
    ctx.drawImage(im, (i % 3) * fw + 2, Math.floor(i / 3) * fh + 2, fw - 4, fh - 4, (VW() - fw * s) / 2 + q, (VH - fh * s) * 0.55, fw * s, fh * s);
    if (X.fail >= FAIL_T) return; const c = F.cap[i], w = jw(c, FS.head) + 80; rrect(VW() / 2 - w / 2, VH - 118, w, 74, 28, 'rgba(30,18,8,.82)', '#E9C27A', 3); jtxt(c, VW() / 2, VH - 80, { size: FS.head, color: '#FFF3C4', align: 'center' });
    if (X.fail > 0.8) G.tap({ x: 0, y: 0, w: VW(), h: VH, silent: true, onTap: () => { X.fail = FAIL_T; } });
  }
  function up() { if (X && !X.end && X.kind === 'water') waterUp(); if (X && X.kind === 'draw') aut().MINI.draw.up(X); }
  function move(p) { if (X && !X.end && X.kind === 'draw') aut().MINI.draw.move(X, p); }   // 곶감 깎기: 손가락을 따라간다
  const miniTop = (left, mid, right) => { topBar3(left, [hudBadge(EP().mini.name), ...mid], right || null); pauseBtn(() => goScene('menu'), 'close'); };
  const clock = s => ({ text: `${Math.max(0, Math.ceil(s))}초`, size: 21, color: s < 8 ? UI.red : UI.ink });

  // ================= 경칩 미니 「개구리 깨우기」: 굴과 얼음 뒤에서 얼굴을 내밀었다 쏙 들어가는 개구리를, 나와 있는 동안 눌러 뜰채로 떠낸다 (규칙 frog_rules.js, 제작지침 19-52) =================
  // 배경(1920×1080) 좌표. 굴: 가운데와 반지름. 얼음: ice = 얼음 뒤쪽 물가 선(그 위로만 보인다)
  const FR_SPOT = [{ x: 465, y: 715, rx: 82, ry: 45 }, { x: 788, y: 815, rx: 92, ry: 54 }, { x: 377, y: 896, rx: 116, ry: 67 }, { x: 1402, y: 682, rx: 65, ry: 39 }, { x: 1808, y: 773, rx: 67, ry: 43 }, { x: 1640, y: 925, rx: 118, ry: 66 }, { x: 1008, y: 890, rx: 72, ice: 1 }, { x: 1292, y: 864, rx: 84, ice: 1 }, { x: 606, y: 996, rx: 86, ice: 1 }];
  const frH = s => s.rx * 1.9, frUp = 0.72, frBase = s => s.ice ? s.y + 4 : s.y + s.ry * 0.72;
  function frogInit() { X.L = makeFrogs(FR_SPOT.length); X.fly = []; X.puff = []; X.h = { x: 1000, y: 1000, t: 9, face: 1 }; say('개구리가 나오면 얼른!'); }
  function frogTap(p) {
    const L = X.L, V = X.V; if (L.lag > 0) return; let bi = -1, bd = 1e9;
    // 손가락 자리: 먼 굴도 폰에서 누를 수 있게 반지름을 넉넉히(폰 화면에서 9mm쯤). 나와 있는 개구리를 먼저 본다
    FR_SPOT.forEach((s, i) => { const r = Math.max(74, s.rx * 1.05 * V.s), d = Math.hypot(p.x - V.X(s.x), p.y - V.Y(frBase(s) - frH(s) * 0.4)); if (d > r) return; const f = L.f.find(q => q.s === i && !q.hit), k = d - (f && f.up >= FROG.show ? 1000 : f ? 500 : 0); if (k < bd) { bd = k; bi = i; } });
    const r = L.tap(bi), s = FR_SPOT[bi], gx = s ? s.x : (p.x - V.ox) / V.s, gy = s ? frBase(s) : (p.y - V.oy) / V.s;
    X.h = { x: gx, y: gy, t: 0, face: gx > 960 ? -1 : 1 }; sfx('net', { vol: 0.8 });
    if (r === 'hit') { sfx('frog'); sfx('coin', { vol: 0.5, rate: 1 + L.got * 0.015 }); vib(15); say(pick(['떴다! 개굴!', '폴짝! 봄이다!', '개굴개굴~']), '#a6ff8f', 0.5); X.fly.push({ x: s.x, y: frBase(s) - frH(s) * 0.4, h: frH(s), t: 0, d: Math.random() < 0.5 ? -1 : 1 }); }
    else say(r === 'late' ? pick(['쏙! 숨었다!', '메롱~ 늦었지!', '눈만 빼꼼이었네!']) : '헛손질!', '#ffb3a1', 0.6);
  }
  function frogDraw(dt) {
    const V = X.V = bgView(IMG.minibg, 1, 960, 800, 0.55), L = X.L; V.draw(); const un = V.s / 0.69;
    if (!X.end) {
      L.step(dt);
      for (const [k, s] of L.ev.splice(0)) {
        if (k === 'thunder') { X.flash = 0.35; sfx('thunder'); sfx('frog', { delay: 0.1 }); cam.shake = 6; vib(40); say('우르릉! 다 같이 깜짝!', '#FFE27A', 0.8); }
        else if (k === 'pop') X.puff.push({ s, t: 0 });
        else if (k === 'fled' && Math.random() < 0.5) sfx('frog', { vol: 0.3, rate: 1.25 });
      }
      if (L.over()) endMini(L.stars(), `떠낸 개구리 ${L.got}마리 · 놓친 개구리 ${L.fled}마리 · 헛손질 ${L.miss}번`);
    }
    for (const f of L.f) {
      if (f.hit || f.up <= 0) continue; const s = FR_SPOT[f.s], h = frH(s) * V.s, x = V.X(s.x), y = V.Y(frBase(s)), im = f.feint ? 'frog_awake' : f.pose === 'tease' && f.t < 0.3 ? 'frog_awake' : 'frog_' + f.pose;
      ctx.save(); ctx.beginPath();
      if (s.ice) ctx.rect(x - h * 2, -50, h * 4, V.Y(s.y) + 50);   // 얼음 뒤 물가 선 위로만
      else { const cy = V.Y(s.y), rx = s.rx * V.s, ry = s.ry * V.s; ctx.rect(x - h * 2, -50, h * 4, cy + 50); ctx.ellipse(x, cy, rx, ry, 0, 0, Math.PI); }   // 굴 아래쪽 테두리에 가린다
      ctx.clip(); fig(im, x, y + h * (1 - f.up * frUp), h, f.s % 2 ? -1 : 1, { sy: 1 + Math.sin(X.t * 9 + f.s) * 0.02 }); ctx.restore();
    }
    for (let i = X.puff.length - 1; i >= 0; i--) { const q = X.puff[i], s = FR_SPOT[q.s]; q.t += dt; const k = q.t / 0.35; if (k >= 1) { X.puff.splice(i, 1); continue; } ctx.save(); ctx.globalAlpha = 1 - k; for (let j = -1; j <= 1; j++) drop(V.X(s.x + j * s.rx * (0.6 + k * 0.5)), V.Y((s.ice ? s.y : s.y - s.ry * 0.3) - k * 46 * (j ? 0.7 : 1.2)), (s.ice ? 5 : 6) * un, s.ice ? 'rgba(215,238,255,.95)' : 'rgba(120,86,58,.95)'); ctx.restore(); }
    for (let i = X.fly.length - 1; i >= 0; i--) { const q = X.fly[i]; q.t += dt; const k = q.t / 0.75; if (k >= 1) { X.fly.splice(i, 1); sfx('splash', { vol: 0.25 }); continue; } fig('frog_leap', V.X(q.x + q.d * k * 240), V.Y(q.y) - Math.sin(k * 3.14) * 190 + k * 40, q.h * V.s * 1.1, q.d, { rot: k * 0.9 * q.d, alpha: 1 - Math.max(0, k - 0.7) * 3 }); }
    X.h.t += dt; { const hh = 250 * un, hx = V.X(X.h.x) - X.h.face * hh * 0.36, hy = Math.min(VH - 6, V.Y(X.h.y) + 16); if (X.h.t < 0.45) { shadow(hx, hy, 60); fig(once('mg_h', X.h.t + 0.1, 11), hx, hy, hh, X.h.face); } else { const rx = V.X(838), ry = VH - 6; shadow(rx, ry, 44); fig('mg_h_0', rx, ry, 170 * un, 1); } }   // 기다릴 때는 굴과 얼음을 가리지 않는 개울가로 물러난다
    if (X.flash > 0) { X.flash -= dt; ctx.fillStyle = `rgba(255,255,240,${clamp(X.flash * 2, 0, 0.6)})`; ctx.fillRect(0, 0, VW(), VH); }
    if (X.end) return;
    const warn = L.th < 1.5 && L.t < FROG.time - 4; miniTop([{ text: `${L.got}/${FROG.goal}마리`, size: 21 }], [clock(FROG.time - L.t), hudBar(L.got / FROG.goal, 120)]);
    coachLine(warn ? '우르릉… 천둥이 치면 한꺼번에 튀어나온다!' : '얼굴을 쑥 내밀 때 얼른 누르세요 · 눈만 빼꼼은 속임수!', warn ? 'warn' : 'tap', warn);
    drawMsg(dt, 190); tapAll(frogTap);
  }

  // ================= 춘분 미니 「머슴날 풍물」: 다가오는 북·꽹과리·징 표시가 동그라미에 닿을 때 북은 왼쪽, 꽹과리는 가운데, 징은 오른쪽을 친다(북 저음 · 징 중음 · 꽹과리 고음) =================
  const PM = { beat: 0.78, lead: 3.0, good: 0.17, pf: 0.08, y: 236, hitX: 0.3 };
  // 한 마디 8칸: b 북 · k 꽹과리 · j 징 · . 쉼 (북이 큰 박, 징이 마디 머리, 꽹과리가 잔가락)
  const PM_BARS = ['b...b...', 'b.k.b.k.', 'j...b.k.', 'b.k.j...', 'b.kkb.k.', 'j..kb.k.', 'b.k.j.b.', 'j.bkb.j.', 'k.kkj.bb', 'j.k.j.bk'];
  const PM_K = { b: ['북', 'ic_buk', '#C0392B', 0.14], k: ['꽹과리', 'ic_kkwaeng', '#2E7D6B', 0.5], j: ['징', 'ic_jing', '#B8860B', 0.86] };
  function pungInit() { X.n = []; let t = 3; for (const bar0 of PM_BARS) for (let i = 0; i < 8; i++) { const c = bar0[i]; if (c !== '.') X.n.push({ t, k: c }); t += PM.beat / 2 * 1.08; } X.len = t + 1.2; X.pf = X.ok = X.bad = X.combo = 0; X.hs = X.ns = X.ks = 9; X.nb = 0; say('북은 왼쪽, 꽹과리는 가운데, 징은 오른쪽!', '#FFE27A', 2.4); }
  function pungHit(k) {
    if (k === 'b') { X.hs = 0; sfx('buk'); } else if (k === 'k') { X.ks = 0; sfx('kkwaeng', { vol: 0.7 }); } else { X.ns = 0; sfx('jing', { vol: 0.8 }); }
    let best = null, bd = 0.3; for (const n of X.n) { if (n.r) continue; const d = Math.abs(n.t - X.t); if (d < bd) { bd = d; best = n; } }
    if (!best) return; if (best.k !== k) { best.r = 'x'; X.bad++; X.combo = 0; say(PM_K[best.k][0] + (best.k === 'k' ? '였다!' : '이었다!'), '#ffb3a1', 0.5); return; }
    if (bd <= PM.good) { best.r = 'o'; X.combo++; if (bd <= PM.pf) { X.pf++; say('얼쑤!', '#a6ff8f', 0.45); } else { X.ok++; say('좋다!', '#FFE27A', 0.45); } if (X.combo % 10 === 0) { sfx('eolssu', { voice: true }); emote('n', 'n_cheer', 1); } } else { best.r = 'x'; X.bad++; X.combo = 0; say(best.t > X.t ? '빠르다!' : '늦었다!', '#ffb3a1', 0.45); }
  }
  function pungDraw(dt) {
    const V = bgView(IMG.minibg, 1, 960, 620, 0.6); V.draw(); X.hs += dt; X.ns += dt; X.ks += dt;
    if (!X.end) {
      const b = PM.beat * 1.08; if (X.t > 3 - b * 4 && X.t >= X.nb) { X.nb = X.nb ? X.nb + b : X.t + b; if (X.t < 3) sfx('kkwaeng', { vol: 0.5 }); else sfx('wood', { vol: 0.16, rate: 1.3 }); }   // 시작은 상쇠의 꽹과리 네 번(갱 갱 갱 갱), 그다음은 조용한 박
      for (const n of X.n) if (!n.r && X.t > n.t + PM.good + 0.03) { n.r = 'x'; X.bad++; X.combo = 0; }
      if (X.t > X.len) { const a = (X.pf + X.ok * 0.7) / X.n.length; endMini(a >= 0.85 ? 3 : a >= 0.65 ? 2 : a >= 0.45 ? 1 : 0, `얼쑤 ${X.pf}번 · 좋다 ${X.ok}번 · 놓침 ${X.bad}번`); }
    }
    const py = VH - 70, hb = X.combo >= 5 ? Math.abs(Math.sin(X.t * 6)) * 8 : 0;
    shadow(VW() * 0.27, py, 110); fig(X.hs < 0.4 ? once('mg_h', X.hs, 14) : 'mg_h_0', VW() * 0.27, py - hb, 290, 1);
    shadow(VW() * 0.73, py, 100); fig(X.ns < 0.5 ? once('ev_n', X.ns, 12) : 'ev_n_0', VW() * 0.73, py - hb, 300, -1);
    if (X.combo >= 5) for (let i = 0; i < 2; i++) { const p = ['p_woman', 'p_scholar'][i]; fig(p, VW() * (0.41 + i * 0.18), py - 70 - Math.abs(Math.sin(X.t * 6 + i)) * 12, 160, 1); }
    { const kh = X.ks < 0.25 ? Math.sin(X.ks / 0.25 * Math.PI) * 26 : 0; shadow(VW() * 0.5, py - 10, 70); fig('p_farmer', VW() * 0.5, py - 10 - hb - kh, 200, 1); if (IMG.ic_kkwaeng) { const q = IMG.ic_kkwaeng, sc = 62 / Math.max(q.width, q.height) * (X.ks < 0.12 ? 1.25 : 1); ctx.drawImage(q, VW() * 0.5 + 34 - q.width * sc / 2, py - 120 - hb - kh - q.height * sc / 2, q.width * sc, q.height * sc); } }   // 가운데는 꽹과리 치는 상쇠(마을 일꾼)
    // 장단 띠 (화면 위쪽)
    const y = PM.y, hx = VW() * PM.hitX, w = VW() - 80; rrect(40, y - 50, w, 100, 50, 'rgba(42,28,18,.8)', '#E9C27A', 3); watch('풍물 장단 띠', y - 50, 100);
    ctx.lineWidth = 5; ctx.strokeStyle = '#FFFFFF'; ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.beginPath(); ctx.arc(hx, y, 43, 0, 6.283); ctx.fill(); ctx.stroke();
    for (const n of X.n) { const d = n.t - X.t; if (n.r === 'o' || d > PM.lead || d < -0.35) continue; const x = hx + d / PM.lead * (w - hx - 10), im = PM_K[n.k][1]; if (x > 40 + w - 30) continue;
      ctx.globalAlpha = n.r === 'x' ? 0.3 : 1; ctx.fillStyle = n.k === 'b' ? '#C0392B' : n.k === 'k' ? '#2E7D6B' : '#E0A92E'; ctx.beginPath(); ctx.arc(x, y, 37, 0, 6.283); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#FFF3C4'; ctx.stroke(); if (IMG[im]) { const q = IMG[im], s = 46 / Math.max(q.width, q.height); ctx.drawImage(q, x - q.width * s / 2, y - q.height * s / 2, q.width * s, q.height * s); } ctx.globalAlpha = 1; }
    if (X.end) return;
    miniTop([{ text: `이어치기 ${X.combo}`, size: 21 }], [hudBar(X.t / X.len, 160)]); coachLine('동그라미에 닿을 때 북 왼쪽 · 꽹과리 가운데 · 징 오른쪽!', 'tap');
    drawMsg(dt, 330);
    { const w3 = VW() / 3; ['b', 'k', 'j'].forEach((k, i) => G.tap({ x: w3 * i, y: 130, w: w3, h: VH - 130, silent: true, onTap: () => pungHit(k) })); }
    for (const k of ['b', 'k', 'j']) { const [s, , c, fx] = PM_K[k], x = VW() * fx, bw = k === 'k' ? 150 : 104; rrect(x - bw / 2, VH - 118, bw, 78, 24, c, UI.ink, 3); jtxt(s, x, VH - 78, { size: FS.head, color: '#FFFFFF', align: 'center' }); }
  }

  // ================= 청명 미니 「나무 심기」: 꾹 눌러 물을 붓고 초록 칸에서 손을 뗀다. 넘치면 뿌리가 썩는다 =================
  const WT_N = 8;
  function waterInit() { X.i = 0; X.ok = 0; X.pf = 0; X.trees = []; waterNext(); say('꾹 눌러 물을 주고, 초록 칸에서 떼세요!', '#FFE27A', 1.8); }
  function waterNext() { const w = Math.max(0.13, 0.24 - X.i * 0.014); X.zone = [0, 0]; X.zone[0] = R(0.42, 0.86 - w); X.zone[1] = X.zone[0] + w; X.lv = 0; X.hold = false; X.sp = 0.42 + X.i * 0.055; X.res1 = null; X.rt = 0; }
  function waterDown() { if (X.res1 || X.hold) return; X.hold = true; sfx('gourdwater', { vol: 0.8 }); }
  function waterUp() { if (!X.hold || X.res1) return; X.hold = false; waterJudge(); }
  function waterJudge() {
    const [a, b] = X.zone, m = (a + b) / 2, l = X.lv, pf = Math.abs(l - m) < (b - a) * 0.2, ok = l >= a && l <= b;
    X.res1 = ok ? (pf ? 'p' : 'o') : l > b ? 'over' : 'dry'; X.rt = 0; if (ok) { X.ok++; if (pf) X.pf++; }
    say(ok ? (pf ? '딱 알맞다!' : '잘 자라겠다!') : l > b ? '물이 넘쳤다!' : '아직 목마르다!', ok ? '#a6ff8f' : '#ffb3a1', 1);
    if (ok) { sfx('coin'); sfx('birds', { vol: 0.5 }); emote('n', 'n_cheer', 0.9); } else { sfx(l > b ? 'splash' : 'boing', { vol: 0.6 }); emote('n', 'n_scold', 0.9); }
  }
  function waterDraw(dt) {
    const V = bgView(IMG.minibg, 1, 960, 640, 0.6); V.draw(); ctx.fillStyle = 'rgba(40,52,22,.34)'; ctx.fillRect(0, 0, VW(), VH); const cx = VW() / 2, gy = VH - 96;
    if (!X.end) {
      if (X.hold) { X.lv += X.sp * dt; if (X.lv >= 1) { X.lv = 1; X.hold = false; waterJudge(); } }
      if (X.res1) { X.rt += dt; if (X.rt > 1.05) { X.trees.push(X.res1); X.i++; if (X.i >= WT_N) { endMini(X.ok >= 8 || (X.ok >= 7 && X.pf >= 3) ? 3 : X.ok >= 6 ? 2 : X.ok >= 4 ? 1 : 0, `잘 자란 나무 ${X.ok}/${WT_N}그루 · 딱 맞춘 물 ${X.pf}번`); } else waterNext(); } }
    }
    // 심은 나무들이 뒤에 줄지어 선다
    X.trees.forEach((r, i) => { const x = cx + (i - (WT_N - 1) / 2) * Math.min(150, VW() / 9.5), good = r === 'p' || r === 'o'; shadow(x, gy - 150, 26); fig(good && i % 2 ? 'ic_myomok' : 'sapling', x, gy - 146, good ? (r === 'p' ? 128 : 108) : 62, 1, { alpha: good ? 1 : 0.65, rot: good ? Math.sin(X.t * 1.6 + i) * 0.03 : 0.5 }); });
    // 지금 나무: 물을 머금을수록 자란다
    const tx = cx + 96, good = X.res1 === 'p' || X.res1 === 'o', g = good ? 1 + Math.min(1, X.rt * 3) * 0.75 : 1 + X.lv * 0.12; { const q = ctx.createRadialGradient(tx, gy - 70, 10, tx, gy - 70, 190); q.addColorStop(0, 'rgba(255,250,200,.55)'); q.addColorStop(1, 'rgba(255,250,200,0)'); ctx.fillStyle = q; ctx.fillRect(tx - 190, gy - 260, 380, 380); } shadow(tx, gy, 80);
    if (X.lv > 0) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#5b3a1e'; ctx.beginPath(); ctx.ellipse(tx, gy - 2, 46 + X.lv * 40, 13 + X.lv * 7, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
    if (X.res1 === 'over') { ctx.fillStyle = 'rgba(120,180,230,.6)'; ctx.beginPath(); ctx.ellipse(tx, gy, 120, 24, 0, 0, 6.283); ctx.fill(); }
    fig('sapling', tx, gy + 4, 175 * g, 1, { rot: X.res1 && !good ? Math.min(0.6, X.rt * 1.5) : Math.sin(X.t * 2) * 0.03 });
    fig(X.hold ? `h_pour_${1 + Math.floor(X.t * 8) % 3}` : 'h_pour_0', cx - 70, gy + 6, 320, 1);
    if (X.hold) for (let i = 0; i < 7; i++) { const k = (X.t * 2.4 + i / 7) % 1; drop(cx + 52 + k * 40, gy - 158 + k * k * 150, 6 - k * 2); }
    { const nq = emoteFrame('n', 10); if (nq) spr(nq, VW() - 170, gy + 10, 0.72, -1); else fig(frame('ev_n', X.t, 3), VW() - 170, gy + 10, 280, -1); }
    if (X.end) return;
    // 물 막대 (화면 위쪽)
    const w = Math.min(620, VW() * 0.5), x0 = cx - w / 2, y0 = 168, h = 48; rrect(x0, y0, w, h, 24, 'rgba(42,28,18,.84)', '#E9C27A', 3); rrect(x0 + w * X.zone[0], y0 + 5, w * (X.zone[1] - X.zone[0]), h - 10, 12, '#5FBF4A', null); { const m = (X.zone[0] + X.zone[1]) / 2, q = (X.zone[1] - X.zone[0]) * 0.2; rrect(x0 + w * (m - q), y0 + 5, w * q * 2, h - 10, 8, '#B6F59A', null); }
    if (X.lv > 0) { ctx.save(); ctx.globalAlpha = 0.72; rrect(x0 + 5, y0 + 10, Math.max(20, (w - 10) * X.lv), h - 20, 12, '#5FB3F0', null); ctx.restore(); } rrect(x0 + w * X.lv - 6, y0 - 7, 12, h + 14, 6, '#FFFFFF', UI.ink, 3); watch('나무 심기 물 막대', y0 - 7, h + 14);
    miniTop([{ text: `잘 자란 ${X.ok}그루`, size: 21 }], [{ text: `${Math.min(WT_N, X.i + 1)}/${WT_N}그루째`, size: 21 }, hudBar(X.i / WT_N, 120)]);
    coachLine(X.hold ? '초록 칸에 오면 손을 떼세요!' : '화면을 꾹 눌러 물을 주세요', 'tap'); drawMsg(dt, 258); tapAll(waterDown);
  }

  // ================= 곡우 미니 「볍씨 담그기」: 소금물을 알맞게 맞추고(초록 칸에서 톡), 떠오른 쭉정이를 걷어 낸다 =================
  const SD_N = 5;
  function seedInit() { X.i = 0; X.sc = 0; X.salt = 0; X.clean = 0; seedNext(); }
  function seedNext() { X.ph = 'salt'; X.x = -1; X.dir = 1; X.c = []; X.pt = 0; }
  function seedTap(p) {
    if (X.ph === 'salt') {
      const z = 0.3 - X.i * 0.03, o = Math.abs(X.x), g = o <= z * 0.4 ? 2 : o <= z ? 1 : 0; X.sc += g; if (g) X.salt++; X.ph = 'pour'; X.pt = 0; X.g = g; sfx(g ? 'coin' : 'boing', { vol: 0.7 }); sfx('leaves', { delay: 0.2 });
      say(g === 2 ? '소금물이 딱 맞다!' : g ? '알맞다!' : X.x > 0 ? '너무 짜다!' : '싱겁다!', g ? '#a6ff8f' : '#ffb3a1', 1); return;
    }
    if (X.ph === 'skim') { let b = null, bd = 66; for (const c of X.c) { if (c.got) continue; const d = Math.hypot(p.x - c.sx, p.y - c.sy); if (d < bd) { bd = d; b = c; } } if (b) { b.got = true; b.gt = 0; sfx('pop2', { rate: 1.1 }); sfx('splash', { vol: 0.2 }); } else sfx('tap', { vol: 0.3 }); }
  }
  function seedDraw(dt) {
    const V = bgView(IMG.minibg, 1.12, 900, 620, 0.55); V.draw(); const cx = VW() / 2, jy = 300, rx = 232, ry = 78;   // 큰 독의 아가리
    if (!X.end) {
      X.pt += dt;
      if (X.ph === 'salt') { X.x += X.dir * (1.25 + X.i * 0.22) * dt; if (X.x > 1) { X.x = 1; X.dir = -1; } if (X.x < -1) { X.x = -1; X.dir = 1; } }
      else if (X.ph === 'pour' && X.pt > 1.1) { X.ph = 'skim'; X.pt = 0; const n = 5 + Math.floor(X.i / 2); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(-0.3, 0.3), r = R(0.35, 0.8); X.c.push({ a, r, v: R(0.15, 0.4) * (Math.random() < 0.5 ? -1 : 1), b: R(0, 6) }); } say('떠오른 쭉정이를 걷어 내라!', '#FFE27A', 0.9); }
      else if (X.ph === 'skim') { const left = X.c.filter(c => !c.got).length; if (!left || X.pt > 4) { if (!left) { X.sc++; X.clean++; sfx('coinBig', { vol: 0.5 }); say('튼튼한 볍씨만 남았다!', '#a6ff8f', 0.9); emote('n', 'n_cheer', 1); } else { say(`쭉정이가 ${left}개 남았다!`, '#ffb3a1', 0.9); emote('n', 'n_scold', 1); } X.ph = 'rest'; X.pt = 0; } }
      else if (X.ph === 'rest' && X.pt > 1) { X.i++; if (X.i >= SD_N) endMini(X.sc >= 12 ? 3 : X.sc >= 8 ? 2 : X.sc >= 4 ? 1 : 0, `소금물 맞춤 ${X.salt}/${SD_N}번 · 깨끗이 걷어 냄 ${X.clean}/${SD_N}번`); else seedNext(); }
    }
    // 흥부(볍씨 붓기)와 놀부
    const gy = VH - 60; { const t = X.ph === 'pour' ? X.pt : 9; fig(X.ph === 'pour' ? `mg_h_${Math.min(4, 1 + Math.floor(t * 6) % 4)}` : 'mg_h_0', cx - 400, gy, 300, 1); const nq = emoteFrame('n', 10); if (nq) spr(nq, cx + 410, gy, 0.74, -1); else fig(frame('ev_n', X.t, 3), cx + 410, gy, 290, -1); }
    // 독: 몸통과 물
    const g = ctx.createLinearGradient(cx - 300, 0, cx + 300, 0); g.addColorStop(0, '#3d2213'); g.addColorStop(0.35, '#8a5230'); g.addColorStop(0.55, '#6b3c20'); g.addColorStop(1, '#2e180c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - rx - 14, jy); ctx.bezierCurveTo(cx - rx - 90, jy + 150, cx - rx - 40, jy + 330, cx - 150, VH + 20); ctx.lineTo(cx + 150, VH + 20); ctx.bezierCurveTo(cx + rx + 40, jy + 330, cx + rx + 90, jy + 150, cx + rx + 14, jy); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(30,14,6,.45)'; ctx.lineWidth = 5; for (const yy of [118, 136, 250]) { ctx.beginPath(); ctx.ellipse(cx, jy + yy - 60, rx + 70, 74, 0, 0.1, 3.04); ctx.stroke(); } ctx.lineWidth = 6; for (let i = -3; i <= 3; i++) { const a = cx + i * 84, b = jy + 198 - i * i * 4; ctx.beginPath(); ctx.arc(a - 12, b, 15, 0.4, 5.2); ctx.stroke(); ctx.beginPath(); ctx.arc(a + 20, b + 4, 13, 3.4, 8.2); ctx.stroke(); } const hl = ctx.createRadialGradient(cx - 130, jy + 140, 10, cx - 130, jy + 140, 150); hl.addColorStop(0, 'rgba(255,225,190,.34)'); hl.addColorStop(1, 'rgba(255,225,190,0)'); ctx.fillStyle = hl; ctx.fillRect(cx - 300, jy, 340, 320); ctx.restore();
    ctx.fillStyle = '#7a4727'; ctx.beginPath(); ctx.ellipse(cx, jy, rx + 18, ry + 14, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#2a160b'; ctx.beginPath(); ctx.ellipse(cx, jy + 2, rx, ry, 0, 0, 6.283); ctx.fill();
    const wg = ctx.createLinearGradient(0, jy - ry, 0, jy + ry); wg.addColorStop(0, '#4d7f93'); wg.addColorStop(1, '#8fc0c9'); ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(cx, jy + 10, rx - 12, ry - 12, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const k = (X.t * 0.35 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.ellipse(cx, jy + 10, (rx - 20) * k, (ry - 18) * k, 0, 0, 6.283); ctx.stroke(); } ctx.globalAlpha = 1;
    const grain = (x, y, rot, pale, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = pale ? '#E9DDB4' : '#C08A2E'; ctx.strokeStyle = pale ? '#8d7a4a' : '#6b4510'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 21, 9, 0, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(17, 0); ctx.stroke(); ctx.restore(); };
    if (X.ph !== 'salt') { ctx.save(); ctx.globalAlpha = 0.45; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 0.8; grain(cx + Math.cos(a) * r * (rx - 40), jy + 20 + Math.sin(a) * r * (ry - 34), a, false, 0.6); } ctx.restore(); }
    if (X.ph === 'pour') for (let i = 0; i < 16; i++) { const k = (X.pt * 1.8 + i / 16) % 1; grain(cx - 170 + k * 130 + (i % 4) * 16, jy - 120 + k * k * 130, k * 8 + i, false, 0.6); }
    for (const c of X.c) { c.a += c.v * dt; const bx = cx + Math.cos(c.a) * c.r * (rx - 45), by = jy + 6 + Math.sin(c.a) * c.r * (ry - 26) + Math.sin(X.t * 3 + c.b) * 3; c.sx = bx; c.sy = by; if (c.got) { c.gt += dt; if (c.gt < 0.4) grain(bx + c.gt * 200, by - c.gt * 260, c.b + c.gt * 12, true, 1.3); continue; } if (X.ph === 'skim' || X.ph === 'rest') { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(bx, by + 3, 34, 14, 0, 0, 6.283); ctx.fill(); grain(bx, by, c.b + Math.sin(X.t + c.b) * 0.3, true, 1.3); } }
    watch('볍씨 담그기 독 아가리', jy - ry, ry * 2);
    if (X.end) return;
    if (X.ph === 'salt') { const w = 560, y0 = 160, h = 44, z = 0.3 - X.i * 0.03; rrect(cx - w / 2, y0, w, h, 22, 'rgba(42,28,18,.86)', '#E9C27A', 3); rrect(cx - w / 2 * z, y0 + 4, w * z, h - 8, 16, '#5FBF4A', null); rrect(cx - w / 2 * z * 0.4, y0 + 4, w * z * 0.4, h - 8, 12, '#B6F59A', null); jtxt('싱겁다', cx - w / 2 - 14, y0 + 23, { size: FS.label, color: '#FFFFFF', align: 'right' }); jtxt('짜다', cx + w / 2 + 14, y0 + 23, { size: FS.label, color: '#FFFFFF' }); rrect(cx + X.x * w / 2 - 8, y0 - 8, 16, h + 16, 8, '#FFFFFF', UI.ink, 3); watch('볍씨 소금물 막대', y0 - 8, h + 16); }
    if (X.ph === 'skim') { bar(cx - 200, 166, 400, 24, 1 - X.pt / 4, X.pt > 2.8 ? '#FF8A70' : '#8EC9FF'); watch('쭉정이 걷기 시간 막대', 166, 24); }
    miniTop([{ text: `점수 ${X.sc}`, size: 21 }], [{ text: `${Math.min(SD_N, X.i + 1)}/${SD_N}번째 독`, size: 21 }, hudBar(X.i / SD_N, 120)]);
    coachLine(X.ph === 'salt' ? '소금물이 초록 칸에 오면 톡!' : X.ph === 'skim' ? '물에 뜬 쭉정이를 콕콕 눌러 걷어 내세요' : X.ph === 'pour' ? '볍씨를 부어요…' : '다음 독으로!', 'tap');
    if (X.ph !== 'skim' || X.pt < 0.6) drawMsg(dt, 236); tapAll(seedTap);
  }

  // ================= 경칩 이벤트 「보리 뿌리 점」: 뿌리가 세 가닥인 보리를 눈으로 좇아 고른다 =================
  function rootInit() { X.round = 0; rootNext(); }
  function rootNext() { const n = [1, 2, 3].sort(() => Math.random() - 0.5); X.p = n.map((r, i) => ({ r, pos: i, from: i })); X.ph = 'show'; X.pt = 0; X.left = 2 + Math.min(4, Math.floor(X.round / 2)); X.sp = Math.max(0.3, 0.55 - X.round * 0.028); X.pickI = null; X.round++; }
  function rootSwap() { const a = Math.floor(R(0, 3)), b = (a + 1 + Math.floor(R(0, 2))) % 3; for (const p of X.p) { p.from = p.pos; if (p.pos === a) p.pos = b; else if (p.pos === b) p.pos = a; } X.st = 0; X.left--; sfx('wood', { vol: 0.4, rate: 1.2 }); }
  function rootTap(p) { if (X.ph !== 'pick') return; const i = Math.max(0, Math.min(2, Math.floor((p.x / VW() - 0.2) / 0.2))); if (p.x < VW() * 0.16 || p.x > VW() * 0.84) return; const b = X.p.find(q => q.pos === i); X.pickI = b; X.ph = 'open'; X.pt = 0; sfx('shovel', { vol: 0.7 }); if (b.r === 3) { unit(); say('세 가닥! 풍년이로구나!', '#a6ff8f', 1.4); emote('n', 'n_cheer', 1.2); emote('h', 'h_cheer', 1.2); } else { X.lose = (X.lose || 0) + 1; say(b.r === 2 ? '두 가닥… 보통이네' : '한 가닥! 흉년이라니!', '#ffb3a1', 1.4); emote('n', 'n_shock', 1.2); emote('h', 'h_excuse', 1.2); sfx('boing', { vol: 0.5, delay: 0.2 }); } }
  function barley(x, y, r, up, hot) {   // 화분 · 보리싹 · (들어 올리면) 뿌리. 싹 그림은 어느 화분이나 같고 뿌리 수만 다르다
    shadow(x, y + 2, 92); const pot = IMG.pot, rt = IMG[`root_${r}`]; if (!pot || !rt) return;
    const ps = 162 / pot.width, ph = pot.height * ps, rs = 0.56, rw = rt.width * rs, rh = rt.height * rs, sway = Math.sin(X.t * 1.5 + x) * 0.02;
    if (hot) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#FFE27A'; ctx.beginPath(); ctx.ellipse(x, y - ph / 2, 118, 92, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
    spr('pot', x, y + 8, ps, 1);
    const rim = y + 8 - ph + 24, by = rim + rh * 0.36 - up * rh * 0.46;   // 싹 밑동(그림의 64%)이 아가리에 꽂힌다
    ctx.save(); ctx.beginPath(); if (up < 0.98) ctx.rect(x - 200, 0, 400, rim + 6); else ctx.rect(x - 200, 0, 400, VH); ctx.clip(); ctx.translate(x, by); ctx.rotate(sway); ctx.drawImage(rt, -rw / 2, -rh, rw, rh); ctx.restore();
  }
  function rootDraw(dt) {
    const V = bgView(IMG.evbg, 1, 960, 600, 0.55); V.draw(); ctx.fillStyle = 'rgba(30,18,8,.18)'; ctx.fillRect(0, 0, VW(), VH); X.pt += dt;
    if (!X.end) {
      if (X.ph === 'show' && X.pt > 1.8) { X.ph = 'mix'; X.pt = 0; X.st = 9; }
      if (X.ph === 'mix') { X.st += dt; if (X.st >= X.sp) { for (const p of X.p) p.from = p.pos; if (X.left > 0) rootSwap(); else { X.ph = 'pick'; X.pt = 0; } } }
      if (X.ph === 'open' && X.pt > 1.7 && !X.doneT) rootNext();
    }
    const gy = VH - 40; { const hq = emoteFrame('h', 10), nq = emoteFrame('n', 10); if (hq) spr(hq, VW() * 0.1, gy - 40, 0.74, 1); else fig('mg_h_0', VW() * 0.1, gy - 40, 290, 1); if (nq) spr(nq, VW() * 0.9, gy - 40, 0.72, -1); else fig(frame('ev_n', X.t, 4), VW() * 0.9, gy - 40, 300, -1); }
    rrect(VW() * 0.17, 470, VW() * 0.66, 30, 12, '#7a4d2a', '#3b2414', 4);
    const PX = i => VW() * (0.3 + 0.2 * i), order = X.p.slice().sort((a, b) => a.r - b.r);
    for (const p of order) { let x = PX(p.pos), y = 470; if (X.ph === 'mix' && p.from !== p.pos) { const k = clamp(X.st / X.sp, 0, 1), e = k * k * (3 - 2 * k); x = PX(p.from) + (PX(p.pos) - PX(p.from)) * e; y -= Math.sin(k * 3.14) * (p.pos > p.from ? 46 : -16); }
      const up = X.ph === 'show' ? Math.min(1, X.pt * 4) * Math.min(1, Math.max(0, (1.8 - X.pt) * 4)) : X.ph === 'open' ? (p === X.pickI || X.pt > 0.6 ? Math.min(1, X.pt * 5) : 0) : 0; barley(x, y, p.r, up, X.ph === 'open' && p === X.pickI); if (up > 0.6) txt(`${['한', '두', '세'][p.r - 1]} 가닥`, x, y - 62, { size: FS.head, color: p.r === 3 ? '#a6ff8f' : '#FFFFFF', sw: 7 }); }
    if (X.end) return; watch('보리 화분', 130, 300); evTop();
    coachLine({ show: '뿌리가 세 가닥인 보리를 잘 봐 두세요', mix: '눈으로 좇으세요!', pick: '뿌리 세 가닥은 어느 화분일까요?', open: '뿌리를 뽑아 보자!' }[X.ph], X.ph === 'pick' ? 'tap' : 'find'); if (X.ph === 'open') drawMsg(dt, 190); tapAll(rootTap);
  }

  // ================= 춘분 이벤트 「밭 갈기 경주」: 소 힘을 초록에 두고 이웃집 소보다 먼저 고랑 끝에 닿는다 =================
  function raceInit() { X.lane = 0; raceNext(); }
  function raceNext() { X.me = 0; X.you = 0; X.pw = 0.3; X.tired = 0; X.ph = 'go'; X.pt = 0; X.ys = Math.min(0.15, 0.112 + X.lane * 0.004) * 0.9; X.lane++; }
  function raceTap() { if (X.ph !== 'go' || X.pt < 0.7 || X.tired > 0) return; X.pw = Math.min(1.05, X.pw + 0.105); sfx('wood', { vol: 0.3, rate: 0.9 + X.pw * 0.5 }); if (X.pw > 0.96) { X.tired = 1.1; X.pw = 0.25; sfx('cow', { vol: 0.7 }); say('소가 지쳤다! 워워~', '#ffb3a1', 1); } }
  function raceDraw(dt) {
    const im = IMG.evbg; if (im) { const H = Math.max(822, VW() * im.height / im.width), W = H * im.width / im.height; ctx.drawImage(im, -(W - VW()) / 2, 440 - 0.58 * H, W, H); } X.pt += dt;   // 고랑이 가로로 난 그림 — 소가 가는 방향(가로)과 같다. 두 고랑 가운데가 소 발 줄(470 · 640) 위에 오도록 맞춤
   
    const good = X.pw >= 0.5 && X.pw <= 0.8;
    if (!X.end) {
      if (X.ph === 'go' && X.pt > 0.7) { X.tired = Math.max(0, X.tired - dt); X.pw = Math.max(0, X.pw - 0.46 * dt); X.me += (X.tired > 0 ? 0.02 : good ? 0.18 : 0.085) * dt; X.you += X.ys * (1 + Math.sin(X.t * 1.7) * 0.25) * dt; X.pl = (X.pl || 0) - dt; if (X.pl <= 0) { X.pl = 1.3; sfx('plow', { vol: 0.35 }); }
        if (X.me >= 1 || X.you >= 1) { X.ph = 'fin'; X.pt = 0; if (X.me >= 1) { unit(); say('우리가 먼저다! 이랴~', '#a6ff8f', 1.4); sfx('cow'); emote('n', 'n_cheer', 1.3); } else { X.lose = (X.lose || 0) + 1; say('아깝다! 이웃 소가 빨랐다', '#ffb3a1', 1.4); sfx('boing'); emote('n', 'n_scold', 1.2); } } }
      if (X.ph === 'fin' && X.pt > 1.6 && !X.doneT) raceNext();
    }
    const x0 = 190, x1 = VW() - 250, run = X.ph === 'go' && X.pt > 0.7;
    for (const [y, k, me] of [[452, X.you, false], [622, X.me, true]]) {
      ctx.fillStyle = 'rgba(74,44,22,.55)'; ctx.fillRect(x0 - 120, y - 8, (x1 - x0) * Math.min(1, k) + 60, 22); ctx.fillStyle = 'rgba(40,22,10,.6)'; for (let i = 0; i < 40 * Math.min(1, k); i++) { const x = x0 - 110 + i * (x1 - x0) / 40; ctx.beginPath(); ctx.ellipse(x, y + 2 + (i % 2) * 6, 16, 6, 0, 0, 6.283); ctx.fill(); }
      rrect(x1 + 120, y - 130, 8, 140, 3, '#6b4a2b', '#3b2414', 2); ctx.fillStyle = me ? UI.red : '#2f5d8a'; ctx.beginPath(); ctx.moveTo(x1 + 128, y - 128); ctx.lineTo(x1 + 190, y - 108 + Math.sin(X.t * 6) * 4); ctx.lineTo(x1 + 128, y - 86); ctx.fill();
      const x = x0 + (x1 - x0) * Math.min(1, k), f = run ? X.t * (me ? (good ? 1.5 : 1) : 1.2) : 0; shadow(x, y + 6, 120);
      if (me) { fig('i_paper', x - 190, y + 12, 82, -1, { rot: -0.1 }); fig(frame('h_walk', f, 8), x, y + 8, 216, 1); if (run && Math.random() < 0.5) drop(x - 190 + R(-20, 20), y - R(0, 26), R(3, 8), 'rgba(110,70,36,.7)'); }
      else { fig('p_farmer', x - 150, y + 4 - (run ? Math.abs(Math.sin(X.t * 8)) * 5 : 0), 165, 1); fig(frame('cow', f, 8), x + 10, y + 6, 150, 1); }
      txt(me ? '우리 소' : '이웃 소', x + (me ? 40 : 10), y - (me ? 226 : 168), { size: FS.label, color: '#FFFFFF', sw: 6 });
    }
    if (X.end) return; evTop();
    const w = 560, bx = VW() / 2 - w / 2, by = 164; rrect(bx, by, w, 46, 23, 'rgba(42,28,18,.86)', '#E9C27A', 3); rrect(bx + w * 0.5, by + 5, w * 0.3, 36, 12, '#5FBF4A', null); rrect(bx + w * 0.92, by + 5, w * 0.08 - 6, 36, 10, '#C0392B', null); rrect(bx + w * Math.min(0.985, X.pw) - 8, by - 8, 16, 62, 8, X.tired > 0 ? UI.red : '#FFFFFF', UI.ink, 3); jtxt('소 힘', bx - 14, by + 24, { size: FS.label, color: '#FFFFFF', align: 'right' }); watch('소 힘 막대', by - 8, 62);
    coachLine(X.pt < 0.7 && X.ph === 'go' ? '준비…' : X.tired > 0 ? '소가 숨을 고르는 중…' : X.pw > 0.8 ? '너무 세다! 천천히' : X.pw < 0.5 ? '톡톡 눌러 소를 몰아요' : '좋다, 이대로!', 'tap', X.pw > 0.8 || X.tired > 0);
    drawMsg(dt, 256); tapAll(raceTap);
  }

  // ================= 청명 이벤트 「화전 부치기」: 테두리가 노릇해질 때 눌러 뒤집고, 한 번 더 노릇할 때 꺼낸다 =================
  const HW = { slots: [[-205, -34], [-128, 62], [128, 62], [205, -34]], cook: 2.3, win: [0.62, 0.86] };
  function hwaInit() { X.c = HW.slots.map((_, i) => ({ st: 'wait', t: -i * 0.8, side: 0, sp: 1 })); X.burn = 0; }
  function hwaTap(p) {
    const cx = VW() / 2, cy = 318; let b = null, bd = 84; X.c.forEach((c, i) => { if (c.st !== 'cook') return; const d = Math.hypot(p.x - cx - HW.slots[i][0], (p.y - cy - HW.slots[i][1]) * 1.3); if (d < bd) { bd = d; b = c; } }); if (!b) return;
    const k = b.t / (HW.cook / b.sp); if (k < HW.win[0]) { say('아직 덜 익었다!', '#ffb3a1', 0.6); sfx('boing', { vol: 0.4 }); b.t = Math.max(0, b.t - 0.35); return; }
    sfx('net', { vol: 0.5 }); b.flip = 0.35; if (b.side === 0) { b.side = 1; b.t = 0; say('노릇노릇! 휙~', '#FFE27A', 0.6); } else { b.st = 'out'; b.ot = 0; unit(); say(pick(['한 장 다 됐다!', '꽃이 활짝 피었네!', '고소하다!']), '#a6ff8f', 0.8); emote('h', 'h_cheer', 0.9); }
  }
  function cake(x, y, k, side, sc = 1) {   // k 익은 정도 0~1.2: 흰 반죽 → 노릇 → 까맣게
    const a = IMG.cake_0, b = IMG.cake_1; if (!a || !b) return; const w = 128, h = 84, g = clamp((k - 0.35) / 0.35, 0, 1);
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(2, 9, w / 2, h / 2, 0, 0, 6.283); ctx.fill();
    if (side) { ctx.drawImage(a, -w / 2, -h / 2, w, h); ctx.globalAlpha = g; ctx.drawImage(b, -w / 2, -h / 2, w, h); ctx.globalAlpha = 1; }
    else { const q = ctx.createRadialGradient(-10, -10, 6, 0, 0, w / 2); q.addColorStop(0, `rgb(${250 - g * 14},${243 - g * 36},${226 - g * 96})`); q.addColorStop(1, `rgb(${232 - g * 26},${220 - g * 72},${190 - g * 110})`); ctx.fillStyle = q; ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, 6.283); ctx.fill(); }
    if (k > 0.96) { ctx.globalAlpha = Math.min(0.8, (k - 0.96) * 6); ctx.fillStyle = '#2a160b'; ctx.beginPath(); ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, 6.283); ctx.fill(); } ctx.restore();
  }
  function hwaDraw(dt) {
    const V = bgView(IMG.evbg, 1, 960, 620, 0.55); V.draw(); ctx.fillStyle = 'rgba(30,18,8,.2)'; ctx.fillRect(0, 0, VW(), VH); const cx = VW() / 2, cy = 318;
    if (!X.end) { X.sz = (X.sz || 0) - dt; if (X.sz <= 0) { X.sz = 1.1; sfx('sizzle', { vol: 0.22 }); }
      for (const c of X.c) { if (c.st === 'wait') { c.t += dt; if (c.t > 0 && evLeft() - X.c.filter(q => q.st === 'cook').length > 0) { c.st = 'cook'; c.t = 0; c.side = 0; c.flip = 0; c.sp = 0.85 + Math.min(0.5, X.units * 0.05) + R(-0.08, 0.12); sfx('sizzle', { vol: 0.4 }); } }
        else if (c.st === 'cook') { c.flip = Math.max(0, (c.flip || 0) - dt); c.t += dt; if (c.t * c.sp / HW.cook > 1.08) { c.st = 'burnt'; c.ot = 0; X.burn++; say('탔다! 도깨비나 주자', '#ffb3a1', 0.9); sfx('scratch', { vol: 0.5 }); emote('h', 'h_cry', 0.9); } }
        else { c.ot += dt; if (c.ot > 0.7) { c.st = 'wait'; c.t = -0.4; } } } }
    // 놀부는 몰래 집어 먹고, 흥부는 뒤집개를 든다
    const gy = VH - 30; { const hq = emoteFrame('h', 10); if (hq) spr(hq, cx - 470, gy, 0.8, 1); else fig('h_work_5', cx - 470, gy, 320, 1); fig(frame('ev_n', X.t, 3), cx + 470, gy, 330, -1); }
    // 솥뚜껑 번철
    { const q = IMG.griddle; if (q) { const k = 760 / q.width; ctx.drawImage(q, cx - 380, cy - q.height * k * 0.36, 760, q.height * k); } }
    X.c.forEach((c, i) => { const x = cx + HW.slots[i][0], y = cy + HW.slots[i][1]; if (c.st === 'cook') { const k = c.t * c.sp / HW.cook, f = c.flip > 0 ? 1 - c.flip / 0.35 : 1, hop = Math.sin(f * 3.14) * 60; cake(x, y - (c.flip > 0 ? hop : 0), k, c.side, c.flip > 0 ? Math.max(0.2, Math.abs(Math.cos(f * 3.14))) : 1);
        const hot = k >= HW.win[0] && k < 0.97; ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y, 76, 54, 0, 0, 6.283); ctx.stroke(); ctx.strokeStyle = k < HW.win[0] ? '#FFFFFF' : hot ? '#7CFF6B' : '#FF5A3C'; ctx.beginPath(); ctx.ellipse(x, y, 76, 54, 0, -1.571, -1.571 + 6.283 * Math.min(1, k / 1.08)); ctx.stroke(); ctx.restore(); if (hot) txt('지금!', x, y - 66, { size: FS.body, color: '#7CFF6B', sw: 6 }); if (Math.random() < 0.2) { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(x + R(-30, 30), y - R(30, 80), R(6, 14), 0, 6.283); ctx.fill(); } }
      else if (c.st === 'out') { const k = c.ot / 0.7; cake(x + (cx + 300 - x) * k, y - Math.sin(k * 3.14) * 130 + k * 200, 0.7, 1, 1 - k * 0.3); } else if (c.st === 'burnt') { ctx.globalAlpha = 1 - c.ot / 0.7; cake(x, y - c.ot * 60, 1.2, c.side); ctx.globalAlpha = 1; } });
    fig('hwajeon', cx + 250, VH - 92, 110, 1); if (X.units) txt(`${X.units}장`, cx + 250, VH - 70, { size: FS.body, color: '#FFE27A', sw: 6 }); watch('화전 번철', cy - 118, 232);
    if (X.end) return; evTop([{ text: `이번 ${X.units}장`, size: 21 }, hudSep, { text: `탄 것 ${X.burn}`, size: 21, color: X.burn ? UI.red : UI.muted }]); coachLine('테두리가 초록빛일 때 눌러 뒤집고, 한 번 더 눌러 꺼내요', 'tap'); drawMsg(dt, 190); tapAll(hwaTap);
  }

  // ================= 곡우 이벤트 「못자리 참새 쫓기」: 참새 떼가 내려앉기 전에 그쪽을 눌러 훠이! 제비는 쫓지 않는다 =================
  function sparInit() { X.b = []; X.nx = 0.8; X.ate = 0; X.n = 0; X.fan = 9; X.fl = 1; X.no = 0; }
  function sparTap(p) {
    const l = Math.min(2, Math.floor(p.x / VW() * 3)); X.fan = 0; X.fl = l; sfx('swing', { vol: 0.6 });
    let b = null; for (const q of X.b) if (q.l === l && !q.gone && q.k > 0.22 && (!b || q.k > b.k)) b = q; if (!b) return;
    b.gone = 0.01; if (b.swallow) { X.no++; say('제비는 쫓지 마라, 고마운 새다!', '#ffb3a1', 1.1); sfx('whistle', { vol: 0.4 }); emote('h', 'h_excuse', 0.9); } else { unit(); sfx('birds', { vol: 0.6 }); say(pick(['훠이~!', '훠이훠이!', '저리 가라!']), '#a6ff8f', 0.6); }
  }
  function bird(x, y, s, t, sw, dir) { const n = `${sw ? 'jebi' : 'sparrow'}_${Math.floor(t * 9) % 2}`; if (IMG[n]) spr(n, x, y, s * 0.36, dir, { anchorY: 0.5 }); }
  function sparDraw(dt) {
    const V = bgView(IMG.evbg, 1, 960, 620, 0.55); V.draw(); X.fan += dt; const LX = l => VW() * (0.5 + (l - 1) * 0.29), top = 150, land = 400;
    if (!X.end) {
      X.nx -= dt; if (X.nx <= 0 && evLeft() > 0 && !X.doneT) { X.n++; const sw = X.n > 3 && Math.random() < 0.22, used = X.b.filter(b => !b.gone).map(b => b.l), fr = [0, 1, 2].filter(l => !used.includes(l)); if (fr.length) X.b.push({ l: pick(fr), k: 0, sp: 1 / Math.max(1.5, 3 - X.n * 0.08), swallow: sw, w: R(0, 6), dir: Math.random() < 0.5 ? -1 : 1 }); X.nx = Math.max(0.75, 1.7 - X.n * 0.05); }
      for (let i = X.b.length - 1; i >= 0; i--) { const b = X.b[i]; if (b.gone) { b.gone += dt; if (b.gone > 0.9) X.b.splice(i, 1); continue; } b.k += b.sp * dt; if (b.k >= 1) { if (b.swallow) { say('제비가 벌레를 잡아 준다!', '#cfe8ff', 1); sfx('coin', { vol: 0.5 }); } else { X.ate++; say('냠냠… 볍씨를 쪼아 먹었다!', '#ffb3a1', 1); sfx('boing', { vol: 0.5 }); emote('h', 'h_cry', 0.9); } X.b.splice(i, 1); } }
    }
    for (let l = 0; l < 3; l++) { const x = LX(l), hot = X.b.some(b => b.l === l && !b.gone && !b.swallow && b.k > 0.55); ctx.save(); ctx.globalAlpha = hot ? 1 : 0.85; ctx.lineWidth = hot ? 9 : 6; ctx.setLineDash([16, 10]); ctx.strokeStyle = hot ? '#FF6A4A' : '#FFF3C4'; ctx.fillStyle = hot ? 'rgba(255,120,80,.28)' : 'rgba(255,250,210,.2)'; ctx.beginPath(); ctx.ellipse(x, land + 12, 130, 34, 0, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.restore(); }
    for (const b of X.b) { const x = LX(b.l), n = b.swallow ? 1 : 4; for (let i = 0; i < n; i++) { let bx = x + (b.swallow ? Math.sin(b.k * 9 + b.w) * 90 : Math.cos(i * 1.7 + b.w) * 56 + Math.sin(X.t * 3 + i) * 8), by = top + (land - 24 - top) * b.k + Math.sin(i * 2.3) * 26, d = b.dir; if (b.gone) { bx += (bx > x ? 1 : -1) * b.gone * 420; by -= b.gone * 420; d = bx > x ? 1 : -1; } bird(bx, by, (b.swallow ? 1.5 : 1.05) * (0.75 + b.k * 0.5), X.t + i * 0.3, b.swallow, d); } }
    const gy = VH - 24; { const x = LX(X.fl), hq = emoteFrame('h', 10); fig(X.fan < 0.5 ? once('ev_n', X.fan, 12) : 'ev_n_0', x + 10, gy, 250, 1); if (hq) spr(hq, LX((X.fl + 2) % 3), gy, 0.62, 1); else fig(frame('h_work', X.t, 4), LX((X.fl + 2) % 3), gy, 220, 1); }
    ctx.strokeStyle = 'rgba(215,232,250,.4)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 40; i++) { const x = (i * 97 + X.t * 60) % VW(), y = (i * 53 + X.t * 620) % VH; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 22); } ctx.stroke();
    if (X.end) return; evTop([{ text: `쫓은 떼 ${X.units}`, size: 21 }, hudSep, { text: `놓침 ${X.ate}`, size: 21, color: X.ate ? UI.red : UI.muted }]); watch('못자리와 참새', top, land + 30 - top);
    coachLine('참새가 내려앉기 전에 그쪽을 눌러 훠이! 제비는 그대로', 'tap'); drawMsg(dt, 200); tapAll(sparTap);
  }

  return { pad, leave, startStory, drawStory, startMini, startEvent, draw, up, move, X: () => X, has: k => !!(MINI[k] || EVT[k]), hasEvent: k => !!EVT[k] };
}
