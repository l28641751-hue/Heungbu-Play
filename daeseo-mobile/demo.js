// 대서 이벤트 「씨암탉 열 마리 먼저 잡기」 단독 실행 하네스 (웹·모바일 공용)
// 게임 본체(hen.js · hen_rules.js · playkit.js · street3d.js · crowd.js · fxkit.js)는 Heungbu-Web 원본을 고치지 않고 그대로 쓴다.
// 이 파일은 원본 main.js · spring.js 가 하던 일 가운데 이 놀이에 필요한 것만 옮긴 것이다:
//   그림·소리 불러오기, 화면 크기, 키·손가락 입력, 결과 화면, 다시 하기. 나머지 에피소드·프롤로그·저장 데이터는 없다.
import { makeHen } from './hen.js';
import { IMG_PATH } from './assetmap.js';
import { getLang, setLang, t, wrapText } from './i18n.js';
import { makeVoice } from './voice.js';

let VC = null;   // 목소리
const VARIANT = (document.documentElement.dataset.variant || 'web').toLowerCase();   // web | mobile
const MOBILE = VARIANT === 'mobile';
const PC = matchMedia('(hover: hover) and (pointer: fine)').matches; document.documentElement.classList.toggle('pc', PC);   // 모바일 주소를 PC에서 열어도 단축키 안내를 보인다(12-29 아강님)
const VH = 720, MIN_VW = 1000;   // 원본 main.js 의 세로 기준 720. 가로 최소는 대서 이벤트 화면이 잘리지 않는 1000
// 원본 main.js SND 표에서 이 놀이가 쓰는 것만
const SND = { coin: 'sfx_coin_small', kkwaeng: 'sfx_kkwaeng', jing: 'sfx_jing', buk: 'sfx_buk', vil_cheer: 'vil_cheer', vil_laugh: 'vil_laugh', bgm_event: 'bgm_event' };

const $ = id => document.getElementById(id);
const cv = $('c'), ctx = cv.getContext('2d'); wrapText(ctx, (s, foe) => VC && VC.heard(s, foe));
const IMG = {}, IMG_NAMES = Object.keys(IMG_PATH);
let VW = 1280, SC = 1, DPR = 1, ch = 720, cvTop = 0;

// ---------- 그림 ----------
function loadImg(n) {
  return new Promise(res => {
    if (IMG[n] && IMG[n].width) return res();
    const im = new Image();
    im.onload = () => { IMG[n] = im; res(); };
    im.onerror = () => { console.warn('[daeseo] 그림을 불러오지 못했다:', n, IMG_PATH[n]); res(); };
    im.src = IMG_PATH[n] || `assets/img/${n}.webp`;
  });
}

// ---------- 소리 (원본 main.js AU · sfx · playBgm 을 이 놀이에 필요한 만큼) ----------
const AU = { ctx: null, buf: {}, master: null, music: null, fx: null, muted: false, bgm: null };
try { AU.muted = localStorage.getItem('daeseo_muted') === '1'; } catch (_) {}

VC = makeVoice(AU);
function audioInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  AU.ctx = new AC();
  AU.master = AU.ctx.createGain(); AU.master.gain.value = AU.muted ? 0 : 0.9; AU.master.connect(AU.ctx.destination);
  AU.music = AU.ctx.createGain(); AU.music.gain.value = 0.42; AU.music.connect(AU.master);
  AU.fx = AU.ctx.createGain(); AU.fx.gain.value = 0.9; AU.fx.connect(AU.master);
  VC.load();
  Promise.all(Object.keys(SND).map(async k => {
    try {
      const r = await fetch('assets/snd/' + SND[k] + '.mp3');
      if (!r.ok) throw new Error(String(r.status));
      AU.buf[k] = await AU.ctx.decodeAudioData(await r.arrayBuffer());
    } catch (e) { console.warn('[daeseo] 소리를 불러오지 못했다:', k); }
  })).then(() => { startBgm(); });
}

function sfx(key, { vol = 1, rate = 1, delay = 0 } = {}) {
  if (!AU.ctx || AU.muted) return;
  const b = AU.buf[key]; if (!b) return;
  const now = AU.ctx.currentTime;
  const s = AU.ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
  const g = AU.ctx.createGain(); g.gain.value = vol;
  s.connect(g); g.connect(AU.fx); s.start(now + Math.max(0, delay));
  return s;
}

function startBgm() {
  if (!AU.ctx || AU.bgm) return;
  const b = AU.buf.bgm_event; if (!b) return;
  const s = AU.ctx.createBufferSource(); s.buffer = b; s.loop = true;
  const g = AU.ctx.createGain(); g.gain.value = 0;
  g.gain.setTargetAtTime(1, AU.ctx.currentTime, 0.3);
  s.connect(g); g.connect(AU.music); s.start();
  AU.bgm = { s, g };
}

function setMuted(m) {
  AU.muted = !!m;
  try { localStorage.setItem('daeseo_muted', AU.muted ? '1' : '0'); } catch (_) {}
  audioInit();
  if (AU.master && AU.ctx) AU.master.gain.setTargetAtTime(AU.muted ? 0 : 0.9, AU.ctx.currentTime, 0.05);
  updateSoundBtn();
}
function updateSoundBtn() { const b = $('btnSound'); if (b) { b.classList.toggle('off', AU.muted); b.setAttribute('aria-pressed', AU.muted ? 'true' : 'false'); b.title = t(AU.muted ? 'soundOn' : 'soundOff'); b.setAttribute('aria-label', b.title); } }

// ---------- 입력 ----------
const keys = {};
const GAME_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'KeyL', 'Space', 'Enter']);
let m = null, scene0 = '', last = 0, endT = 0, resultShown = false;

function toView(e) {
  const r = cv.getBoundingClientRect();
  if (rot === 90) return { x: (e.clientY - r.top) / r.height * VW, y: (r.right - e.clientX) / r.width * VH };    // 눕힌 화면: 손가락 자리도 같이 돌린다
  if (rot === -90) return { x: (r.bottom - e.clientY) / r.height * VW, y: (e.clientX - r.left) / r.width * VH };
  return { x: (e.clientX - r.left) / r.width * VW, y: (e.clientY - r.top) / r.height * VH };
}

window.addEventListener('keydown', e => {
  if (!$('loading').hidden) return;   // 시작 창에서는 단추(Tab · Enter)가 키를 받는다
  if (GAME_KEYS.has(e.code)) e.preventDefault();
  audioInit();
  if (e.repeat) { keys[e.code] = true; return; }
  keys[e.code] = true;
  if (resultShown && e.code === 'KeyR') { restart(); return; }
  if (m && m.scene === 'intro' && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyJ')) m.down({ x: VW / 2, y: 300 }, -100);   // 인트로 넘기기
  if (e.code === 'Escape' && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

cv.addEventListener('pointerdown', e => {
  e.preventDefault(); audioInit();
  if (m) m.down(toView(e), e.pointerId);
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
}, { passive: false });
cv.addEventListener('pointermove', e => { if (m) m.move(toView(e), e.pointerId); }, { passive: false });
const pointerUp = e => { if (m) m.up(e.pointerId); };
cv.addEventListener('pointerup', pointerUp);
cv.addEventListener('pointercancel', pointerUp);
cv.addEventListener('lostpointercapture', pointerUp);
document.addEventListener('contextmenu', e => e.preventDefault());

// ---------- 화면 크기 (원본 main.js resize 와 같은 식) ----------
// X·인스타·틱톡 같은 인앱 브라우저는 회전·주소줄 접기 뒤에 resize 이벤트를 늦게 주거나 안 주기도 해서
// 보이는 영역(visualViewport)을 기준으로 재고, 400ms 마다 한 번 더 확인해 달라지면 다시 맞춘다.
let vpW = 0, vpH = 0;
// 가로로 눕히기(모바일판): 카카오톡 같은 앱 안 브라우저나 자동 회전을 끈 폰은 돌려도 화면이 세로 그대로라, 게임이 스스로 화면을 90도 눕힌다.
// 열면 언어 고르는 창부터 바로 가로다(2026-12-29 아강님). turn = 눕히는 쪽(90 · -90), rot = 지금 실제로 눕힌 쪽. 폰이 화면을 진짜 가로로 돌려 주면 rot 은 0 이 된다
let turn = 90, rot = 0;
function setTurn(a) { if (a !== turn) { turn = a; resize(); } }
// 폰을 반대쪽으로 눕혀 들면 화면도 뒤집어 준다. 세워 들었을 때는 그대로 둔다
function watchTilt() {
  let want = 0, since = 0;
  window.addEventListener('devicemotion', e => {
    const g = e.accelerationIncludingGravity; if (!g || g.x == null || g.y == null) return;
    if (Math.abs(g.x) < 6.5 || Math.abs(g.y) > 5) { since = 0; return; }
    const w = g.x > 0 ? 90 : -90, now = performance.now();
    if (w !== want || !since) { want = w; since = now; return; }
    if (now - since > 600) setTurn(w);
  });
}
function viewport() {
  const vv = window.visualViewport;
  const w = Math.max(320, Math.round(vv && vv.width > 0 ? vv.width : window.innerWidth));
  const h = Math.max(320, Math.round(vv && vv.height > 0 ? vv.height : window.innerHeight));
  return { w, h };
}
function resize() {
  let { w, h } = viewport(); vpW = w; vpH = h;
  rot = MOBILE && h > w ? turn : 0;
  const bs = document.body.style;
  if (rot) {
    bs.width = h + 'px'; bs.height = w + 'px'; bs.right = bs.bottom = 'auto'; bs.transformOrigin = '0 0';
    bs.transform = rot > 0 ? `translate(${w}px, 0) rotate(90deg)` : `translate(0, ${h}px) rotate(-90deg)`;
    [w, h] = [h, w];
  } else bs.width = bs.height = bs.right = bs.bottom = bs.transformOrigin = bs.transform = '';
  document.body.classList.toggle('short', h <= 480);
  document.body.classList.toggle('tall', h > w);
  DPR = Math.min(window.devicePixelRatio || 1, 2.5, 1200 / h);
  VW = Math.max(MIN_VW, Math.min(1800, Math.round(VH * w / h)));
  SC = Math.min(h / VH, w / VW);
  ch = w / VW < h / VH - 0.001 ? VH * SC : h;
  cvTop = Math.round((h - ch) / 2);
  cv.width = Math.round(w * DPR); cv.height = Math.round(ch * DPR);
  cv.style.width = w + 'px'; cv.style.height = ch + 'px'; cv.style.marginTop = cvTop + 'px';
  if (!MOBILE || PC) positionKeys();
}

function positionKeys() {
  const el = $('keys'); if (!el) return;
  const r = rot ? { left: 0, top: cvTop } : cv.getBoundingClientRect();   // 눕힌 화면에서는 몸통 안의 자리로
  const ksc = Math.max(0.6, Math.min(Math.max(0.85, SC), 1.35, ((rot ? window.innerHeight : window.innerWidth) - 20) / 430));
  el.style.left = Math.round(r.left + 10 * ksc) + 'px';
  el.style.top = Math.round(r.top + 10 * ksc) + 'px';
  el.style.transform = `scale(${ksc})`;
}

// ---------- 하네스: 원본 main.js · spring.js 가 makeHen 에 넘겨주던 것 ----------
const UIB = [];
const harness = {
  ctx, IMG, load: loadImg,
  sfx, AU: () => AU,
  vib: v => { if (navigator.vibrate) { try { navigator.vibrate(v); } catch (_) {} } },
  watch: () => {},
  keys,
  set: () => ({ lefty: false, btnSize: MOBILE ? 1.18 : 1 }),   // 모바일: 엄지 단추를 조금 크게
  tap: o => UIB.push(o),
};

// ---------- 결과 · 다시 하기 (원본 spring.js 의 끝 화면을 단독 실행판에 맞게) ----------
function showResult() {
  resultShown = true;
  const G = m.G, win = G.win === G.me;
  $('resTitle').textContent = t(win ? 'win' : 'lose');
  $('resTitle').dataset.win = win ? '1' : '0';
  $('resScore').textContent = t('score')(G.me.n, G.foe.n);
  $('resSub').textContent = win ? t('winSub')(G.me.n >= 10) : t('loseSub');
  $('resLearn').innerHTML = t('learn').map(s => `<div>${s}</div>`).join('');
  $('result').hidden = false;
}

function restart() {
  $('result').hidden = true; resultShown = false; endT = 0;
  for (const k in keys) keys[k] = false;
  VC.stop();
  if (m) m.reset();
  if (!AU.ctx) audioInit();
}

// ---------- 언어 ----------
// 주소 ?lang=ko · ?lang=en 이면 창을 건너뛰고 그 말로 바로 시작한다(홍보 글에 붙일 때). 아니면 언제나 창에서 고른다
const q = new URLSearchParams(location.search).get('lang'), direct = q === 'ko' || q === 'en';
let picked = direct, ready = false, started = false;
function applyLang(l) {
  setLang(l); document.documentElement.lang = getLang(); document.title = t('doc');
  for (const e of document.querySelectorAll('[data-t]')) e.innerHTML = t(e.dataset.t);
  for (const e of document.querySelectorAll('[data-a]')) { e.setAttribute('aria-label', t(e.dataset.a)); if (e.tagName === 'BUTTON') e.title = t(e.dataset.a); }
  for (const b of document.querySelectorAll('.lbtns button')) b.classList.toggle('on', picked && b.dataset.lang === getLang());
  updateSoundBtn(); if (resultShown) showResult(); if (!MOBILE || PC) positionKeys();
}
function pick(l) { picked = true; applyLang(l); try { localStorage.setItem('daeseo_lang', l); } catch (_) {} audioInit(); VC.stop(); VC.load(); go(); }
function openLang() { $('loading').hidden = false; picked = false; applyLang(getLang()); }
// 그림을 다 받고 말도 골랐을 때 시작한다. 놀이 중에 말을 바꾸면 하던 판을 그대로 잇는다
function go() {
  if (!ready || !picked) return;
  $('loading').hidden = true; last = performance.now();
  if (!started) { started = true; m.reset(); requestAnimationFrame(frame); }
}

// ---------- 그림자 돌리기 ----------
// 느린 기기·인앱 브라우저에서도 게임 시간이 실제 시간대로 흐르게, 원본 main.js 처럼 0.05초씩 나눠 여러 번 돌린다
function frame(now) {
  const rawDt = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now;
  const subN = Math.max(1, Math.ceil(rawDt / 0.05)), dt = rawDt / subN;
  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  if (m) {
    if ($('loading').hidden) for (let i = 0; i < subN; i++) m.tick(dt, VW);
    m.draw(VW, false);
    if (m.scene !== scene0) { scene0 = m.scene; if (scene0 === 'count') VC.say('heungbu', '문을 분명히 닫았는데…'); }   // 셋을 세는 동안에는 본체가 말풍선을 감춰서 여기서 들려준다
    if (m.scene === 'end' && $('loading').hidden) { endT += rawDt; if (endT > 2.6 && !resultShown) showResult(); }   // 원본 이벤트 게임처럼 3초 남짓 뒤 결과
  }
  requestAnimationFrame(frame);
}

async function boot() {
  resize();
  window.addEventListener('resize', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
  window.addEventListener('orientationchange', () => { resize(); setTimeout(resize, 150); setTimeout(resize, 500); });
  window.addEventListener('pageshow', resize);
  try { if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', () => { resize(); setTimeout(resize, 200); }); } catch (_) {}
  setInterval(() => { const s = viewport(); if (s.w !== vpW || s.h !== vpH) resize(); }, 400);   // 인앱 브라우저: resize 이벤트가 안 와도 따라간다
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    last = performance.now(); resize();
    if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume().catch(() => {});
  });
  let saved = ''; try { saved = localStorage.getItem('daeseo_lang') || ''; } catch (_) {}
  applyLang(direct ? q : saved || (/^ko/i.test(navigator.language || '') ? 'ko' : 'en'));
  for (const b of document.querySelectorAll('.lbtns button')) b.addEventListener('click', () => pick(b.dataset.lang));
  $('btnLang').addEventListener('click', e => { e.currentTarget.blur(); openLang(); });
  $('btnSound').addEventListener('click', e => { e.currentTarget.blur(); setMuted(!AU.muted); });
  $('btnRestart').addEventListener('click', e => { e.currentTarget.blur(); restart(); });
  $('btnAgain').addEventListener('click', e => { e.currentTarget.blur(); restart(); });
  if (MOBILE) watchTilt();
  const fb = $('btnFull');
  if (fb) {
    if (!document.documentElement.requestFullscreen) fb.hidden = true;
    else fb.addEventListener('click', e => {
      e.currentTarget.blur();
      if (document.fullscreenElement) { if (document.exitFullscreen) document.exitFullscreen().catch(() => {}); }
      else document.documentElement.requestFullscreen().catch(() => {});
    });
  }

  // 원본처럼 한글 샘플 글자까지 넣어 글꼴을 미리 받는다 (Jua 는 한글·라틴 파일이 따로다)
  try { await Promise.all([document.fonts.load('40px Jua', '냥 1'), document.fonts.load('40px NanumBrush', '냥 A1')]); } catch (_) {}

  let done = 0; const total = IMG_NAMES.length, bar = $('lbar'), cnt = $('lcnt');
  await Promise.all(IMG_NAMES.map(n => loadImg(n).then(() => {
    done++; if (bar) bar.style.width = Math.round(done / total * 100) + '%';
    if (cnt) cnt.textContent = t('loading') + ' ' + Math.round(done / total * 100) + '%';
  })));

  $('lload').classList.add('done');
  m = makeHen(harness); ready = true; go();
}

// 시험용 들여다보기 (원본 main.js 의 window.__dbg 와 같은 목적)
window.__daeseo = {
  get voices() { return VC.played; }, get voiceBufs() { return Object.keys(VC.buf).length; },
  get lang() { return getLang(); }, draw: q => m.draw(VW, q),
  get variant() { return VARIANT; },
  get scene() { return m && m.scene; },
  get G() { return m && m.G; },
  get VW() { return VW; }, get VH() { return VH; }, get SC() { return SC; }, get cvTop() { return cvTop; },
  get rot() { return rot; },
  get resultShown() { return resultShown; },
  get audioReady() { return !!(AU.ctx && AU.ctx.state === 'running'); },
  get bgm() { return !!AU.bgm; },
  get muted() { return AU.muted; },
  get loadedImages() { return Object.keys(IMG).length; },
};
boot();
