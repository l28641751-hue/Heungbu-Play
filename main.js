// 흥부야 부자되자 — 입춘편 : 화면·소리·입력
import { yang, purseItems } from './coins.js';
import { spotSize, SMALL, SITE_H } from './spots.js';
import { TUNING, SPOTS, SEARCH_SPOTS, MAT_IDS, nearSearch, layoutSpots, createGame, step, depthScale, bonusOn, simple, carryFar, epOrders, startRun, MODS, QUIZ } from './logic.js';
import { NUM } from './numbers.js';
const U = NUM.unit.score;   // 본게임에서 번 돈 단위 (닢). 100닢 = 1냥
const won = n => { n = Math.round(n); const y = Math.floor(Math.abs(n) / 100), p = Math.abs(n) % 100; return (n < 0 ? '−' : '') + (y ? `${y}냥${p ? ' ' + p + '닢' : ''}` : `${p}닢`); };   // 큰 돈은 냥과 닢으로: 5,760닢 → 57냥 60닢
import { line, pick, EXCUSES, VOICES, LINES, EP, PACKS, setEpisode } from './episodes/packs.js';
import { makePum, PUM, PUM_IMG } from './pum.js';
import { EPISODES, READY_COUNT } from './episodes/index.js';
const LAB = new URLSearchParams(location.search).has('lab');
const TERMTEST = new URLSearchParams(location.search).has('termday');   // 시험: 주소에 ?termday 를 붙이면 지금 고른 편이 절기날인 것으로 본다
const LINE_COUNT = () => Object.fromEntries(Object.entries(LINES).map(([k, v]) => [k, Array.isArray(v) ? v.length : Object.values(v).reduce((a, b) => a + b.length, 0)]));
import * as MT from './meta.js';
import { CHARS, scoreStroke, TOTAL_STROKES } from './episodes/ipchun/mini.js';
import { farSrc, getPack, packState, packOfEp, loadMan, tidy, keepAhead, DL, IMG_PACKS } from './packs_store.js';   // 계절별 그림 묶음(폰에 간직) — 제작지침 19-66
import { UPD, initUpdate, runUpdate, hasNew, checkRemote } from './update.js';
import * as DR from './dress.js';
import { ANCHORS } from './dress_anchors.js';
import { makeSpring } from './spring.js';
import { soloStars } from './event_stars.js';
import { withSmoke } from './episodes/smoke.js';
import { withFlow } from './episodes/flow.js';
import { makeBgfx } from './bgfx.js';   // 배경 움직임: 연기 · 구름 · 불빛 · 풀 · 둥지 · 새 (제작지침 19-71)   // 봄 네 편: 시작 이야기 · 미니게임 · 이벤트 게임
import { makeNotice } from './notice.js';   // 마을 게시판: 게임 설명은 모두 여기 공지에 (19-65)
import { makeHubRig, makeHubFlow } from './hubrig.js';   // 마을 지도의 사람 · 가축 · 제비 관절과 물길 (12-29 아강님 수정요청 그래픽 010)
import { makeHome, HOME_BOOT, HOME_FILM } from './home.js';   // 흥부네 집: 마당 · 텃밭 · 가축 · 집 넓히기 (제작지침 19-51)
import { SEQ, FACE_CROP, seqKey, seqOnce, seqProg, emoOf, seqImgNames } from './seq.js';   // 동작 시퀀스(초당 6컷)·표정 초상

const VH = 720;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let VW = 1480, SC = 1, DPR = 1;

// ---------- 그림 ----------
const IMG = {};
const IMG_LIST = ['ipchun/st_base', 'a_norigae', 'a_ttoljam', 'a_kkotsin', 'a_bokjumeoni', 'a_daenggi', 'a_jokduri', 'a_pinwheel', 'a_gulle', 'a_garakji', 'a_jobawi', 'a_paengi', 'a_kite', 'n_run1', 'n_run2', 'n_dive', 'n_flat', 'n_coins', 'n_bump', 'h_run1', 'h_run2', 'h_butt', 'h_write', 'h_cry', 'h_excuse',
  'd_run1', 'd_run2', 'd_eat', 'd_laugh', 'd_bonk', 'd_scold', 'd2_run1', 'd2_run2', 'd2_eat', 'd2_laugh', 'd2_bonk', 'd2_scold', 'd3_run1', 'd3_run2', 'd3_eat', 'd3_laugh', 'd3_bonk', 'd3_scold', 'd_broom1', 'd_broom2', 'd_broom3', 'p_wife', 'p_kids', 'p_granny', 'p_farmer', 'p_woman', 'p_scholar',
  'sq_pay', 'sq_saw', 'sq_gold', 'sq_coins', 'sq_mud', 'sq_bowl', 'sq_meal', 'sq_feast', 'sq_party', 's_straw', 's_jang', 's_well', 's_yeot', 's_tavern', 'sp_straw', 'sp_jar', 'fg_branch', 'fg_tree',
  'i_coin', 'i_muk', 'i_paper', 'i_gourd', 'i_gold', 'i_silver', 'i_goldingot', 'i_smoke', 'i_saw', 'i_mud', 'hub', 'hub_wheel', 'hub_rig', 'hub_swing', 'hub_flow', 'hubact/k1', 'hubact/k4', 'hubact/k56', 'start', 'logo', 'bakscene', 'bg1', 'bg2', 'bg3',
  'minibg', 'ep01', 'ep02', 'ep03', 'ep04', 'ep05', 'ep06', 'ep07', 'ep08', 'ep09', 'ep10', 'ep11', 'ep12', 'ep13', 'ep14', 'ep15', 'ep16', 'ep17', 'ep18', 'ep19', 'ep20', 'ep21', 'ep22', 'ep23', 'ep24', 'ep25', 'ep26', 'ep27', 'ep28', 'ic_brush', 'ic_meok', 'ic_hanji', 'ic_tteok', 'it_jipsin', 'ic_seed', 'ic_pass', 'ic_gat', 'ic_coins',
  'm_jip', 'm_memil', 'm_dotori', 'm_pat', 'm_silk', 'm_bead', 'm_feather',
  'it_jipsin', 'it_ggul', 'it_pat', 'it_bujeok', 'it_ojul', 'it_nureongi', 'it_yeot', 'it_bokjori',
  'st_feast', 'st_meal', 'st_bowl', 'st_seodang',
  'o_seolbim', 'o_vest', 'o_dopo', 'o_magoja', 'a_gatkkeun', 'a_fan', 'a_coins', 'a_amber', 'p_che', 'p_satba',
  'm_naengi', 'm_dallae', 'm_beodeul', 'it_piri', 'o_dorongi', 'it_dorongi', 'it_sap', 'it_gamani',
  ...HOME_BOOT, ...MT.META.mats.map(m => m.icon), ...MT.META.items.map(i => i.icon)].filter((n, i, a) => a.indexOf(n) === i);
const MAT_ICON = Object.fromEntries(MT.META.mats.map(m => [m.id, m.icon]));
const MAT_NAME = Object.fromEntries(MT.META.mats.map(m => [m.id, m.name]));
const NAME_OF = k => k === 'coins' ? '흥부 주머니' : k === 'hanji' ? '한지' : k === 'meok' ? '먹' : k === 'brush' ? '붓' : MAT_NAME[k] || k;
const costText = c => Object.entries(c).map(([k, v]) => k === 'coins' ? yang(v) : `${NAME_OF(k)} ${v}`).join(' + ');
// 판 중 누르는 아이템 (보따리에서 꺼낸 것)
const BTN_ITEMS = ['ggultteok', 'pat', 'bujeok', 'piri', 'sack'];
const ANIM = { nR: 12, nL: 12, nT: 7, hR: 12, hL: 12, hT: 6, dR: 12, dL: 12, dT: 6 };
for (const [k, n] of Object.entries(ANIM)) for (let i = 0; i < n; i++) IMG_LIST.push(`anim/${k}_${i}`);
for (const d of ['d2', 'd3']) for (const [k, n] of [['R', 12], ['L', 12], ['T', 6]]) for (let i = 0; i < n; i++) IMG_LIST.push(`anim/${d}${k}_${i}`);
for (const d of ['d', 'd2', 'd3']) for (const a of ['scold', 'laugh', 'eat', 'bonk']) for (let i = 0; i < 12; i++) IMG_LIST.push(`anim/${d}_${a}_${i}`);   // 도깨비 동작 12컷(꾸짖기 · 웃기 · 묵 먹기 · 방망이 휘두르기, 19-54)   // 여자 도깨비 · 덩치 큰 도깨비의 달리기와 돌아서기(19-54)
for (const n of seqImgNames()) IMG_LIST.push(n);
// 걷는 거리에 맞춰 발을 딛는 달리기 동작 + 방향 바꿀 때 돌아서기
const animState = new Map();
function runAnim(ent, who, cycleLen, moving) {
  let st = animState.get(ent);
  if (!st) { st = { px: ent.x, py: ent.y, phase: 0, face: ent.face, turnT: 9, turnTo: ent.face }; animState.set(ent, st); }
  const dist = Math.hypot(ent.x - st.px, (ent.y - st.py) * 1.2);
  st.px = ent.x; st.py = ent.y;
  st.moved = dist > 1.5; st.idleT = st.moved ? 0 : (st.idleT || 0) + frameDt;   // 가만히 있은 시간(초)
  if (dist > 60) st.phase = 0; // 순간이동(라운드 시작 등)
  else st.phase += dist / cycleLen;
  if (ent.face !== st.face) { st.turnT = 0; st.turnTo = ent.face; st.face = ent.face; }
  st.turnT += frameDt;
  const TT = 0.2;
  if (st.turnT < TT) {
    const n = ANIM[who + 'T'], k = Math.min(n - 1, Math.floor(st.turnT / TT * n));
    return `anim/${who}T_${st.turnTo < 0 ? k : n - 1 - k}`;
  }
  const key = who + (ent.face > 0 ? 'R' : 'L'), n = ANIM[key];
  const f = moving ? Math.floor(st.phase * n) % n : 0;
  return `anim/${key}_${(f + n) % n}`;
}
let frameDt = 0;
// 사건에 맞춰 잠깐 보여 주는 동작: emote('n', 'n_shock', 1.0) — 가만히 서 있을 때 재생(움직이면 달리기가 먼저)
const EMOTE = { n: null, h: null };
function emote(who, name, dur = 1.0) { EMOTE[who] = { name, t0: performance.now() / 1000, dur }; }
function emoteFrame(who, fps = 6) { const e = EMOTE[who]; if (!e) return null; const t = performance.now() / 1000 - e.t0; if (t > e.dur) { EMOTE[who] = null; return null; } return seqOnce(e.name, t, fps); }
// 미니·이벤트·결과 화면의 인물: 사건 동작(emote)이 있으면 그것을, 없으면 되풀이 동작을 낸다 (제작지침 19-25)
const actName = (who, base, t, fps = 6) => emoteFrame(who, 10) || seqKey(base, t, fps);
// 앱 안의 그림을 먼저 찾고, 없으면 계절 묶음(폰에 간직한 것 → 게임 사이트)에서 가져온다
function farImg(im, n, res) {
  let url = null; const ok = im.onload; im.onload = () => { if (url) URL.revokeObjectURL(url); ok(); };
  im.onerror = () => { if (url || !n.includes('/')) { res(); return; } farSrc(n).then(u => { if (u) { url = u; im.src = u; } else res(); }).catch(() => res()); };
  im.src = `assets/img/${n}.webp`;
}
function loadImg(n) {
  return new Promise(res => {
    const im = new Image();
    im.onload = () => { IMG[n] = im; res(); };
    farImg(im, n, res);
  });
}
const BGX = makeBgfx({ ctx, IMG, loadImg });   // 배경 움직임(제작지침 19-71)
// 편마다 바꿔 끼우는 그림: 편의 img 목록에 든 이름은 assets/img/<편 id>/ 의 그림이 공통 그림을 덮어쓴다
const IMG0 = {}, EPIMG = {};
function loadEpImg(id, n) {
  return new Promise(res => { const im = new Image();
    im.onload = () => { if (EPLOAD[id]) (EPIMG[id] || (EPIMG[id] = {}))[n] = im; res(); };
    farImg(im, `${id}/${n}`, res); });
}
// 편 그림은 많고 크다(한 편 7~10MB): 시작할 때는 지금 고른 편 것만 부르고, 다른 편은 고를 때 부른다. 펴 둔 것은 가장 최근 두 편만 남긴다
const EPLOAD = {}, EPUSED = [];
function loadEpisode(id, tick) {
  EPUSED.splice(0, EPUSED.length, id, ...EPUSED.filter(x => x !== id)); while (EPUSED.length > 2) { const o = EPUSED.pop(); delete EPIMG[o]; delete EPLOAD[o]; }
  if (!EPLOAD[id]) { const P0 = EPLOAD[id] = { done: false }; P0.p = Promise.all(((PACKS[id] && PACKS[id].ep.img) || []).map(n => loadEpImg(id, n).then(() => tick && tick()))).then(() => { P0.done = true; }); }
  return EPLOAD[id].p;
}
let epWait = null;   // 그림이 다 펴지면 이어서 할 일
const epOk = () => !EPLOAD[M.cur] || EPLOAD[M.cur].done;
function whenEp(fn) { if (epOk()) return false; epWait = fn; say2('그림을 펴는 중이에요'); return true; }
function applyEpImages() {
  LIT.clear();   // 편이 바뀌면 계절 빛을 입힌 그림을 비운다
  for (const k of Object.keys(SWAY)) delete SWAY[k];
  for (const k of Object.keys(IMG0)) { if (IMG0[k]) IMG[k] = IMG0[k]; else delete IMG[k]; }
  for (const k of Object.keys(IMG0)) delete IMG0[k];
  for (const [k, im] of Object.entries(EPIMG[EP.id] || {})) { IMG0[k] = IMG[k] || null; IMG[k] = im; }
  BGX.set(withSmoke(EP.id, withFlow(EP.id, EP.bgfx)));   // 편마다 배경 움직임 + 냇물 · 버들가지 · 굴뚝 연기(모든 편)
}

// ---------- 소리 ----------
const AU = { ctx: null, buf: {}, bgm: null, bgmName: null, master: null, muted: false };
const SND = {
  bgm_title: 'bgm_title', bgm_main: 'bgm_nongak2', bgm_game: 'bgm_game', bgm_event: 'bgm_event', bgm_mini: 'bgm_mini', bgm_bak: 'bgm_bak',
  coin: 'sfx_coin_small', coinBig: 'sfx_coin_big', bonk: 'sfx_dokkaebi_hammer', pop: 'sfx_dokkaebi_pop', thud: 'sfx_thud',
  whistle: 'sfx_slide_whistle', swing: 'sfx_hit_swing_01', catch: 'sfx_chase_catch', stamp: 'sfx_ui_stamp', tap: 'sfx_ui_tap',
  janggu: 'sfx_janggu_hit', scratch: 'sfx_record_scratch', saw: 'sfx_saw', saw2: 'sfx_saw2', burstGourd: 'sfx_gourd_burst', fanfare: 'sfx_promotion_fanfare',
  boing: 'sfx_boing', scream1: 'sfx_heungbu_scream_01', scream2: 'sfx_heungbu_scream_02', hwhistle: 'sfx_heungbu_whistle', wood: 'sfx_wood_tock',
  jihwaja: 'sfx_narr_jihwaja_01', eolssu: 'sfx_narr_eolssu_01', laughN: 'sfx_nolbu_laugh_02', pop2: 'sfx_pop_small', jump: 'sfx_jump', jingle: 'jingle_brand_cand_b',
  v_caught1: 'heungbu_caught_01', v_caught2: 'heungbu_caught_02', v_grumble: 'heungbu_grumble_work_01', v_back: 'heungbu_back_to_work_02',
  v_drowsy: 'heungbu_drowsy_02', v_praise1: 'nolbu_praise_01', v_praise3: 'nolbu_praise_03', v_scold2: 'nolbu_scold_02',
  v_narr1: 'narrator_line_01', v_narr3: 'narrator_line_03',
  d_angry: 'dok_angry', d_fine: 'dok_fine', d_muk: 'dok_muk', d_laugh: 'dok_laugh', v_granny: 'granny_thanks',
};
Object.assign(SND, { vil_cheer: 'vil_cheer', vil_laugh: 'vil_laugh' });   // 망종 모내기 경쟁: 동네 사람 응원 · 웃음
Object.assign(SND, { pum_hen: 'pum_hen', pum_wing: 'pum_wing', pum_basket: 'pum_basket', pum_flop: 'pum_flop', pv_butt: 'daeseo_hen_nolbu_09', pv_butt2: 'daeseo_hen_nolbu_11', pv_ow: 'daeseo_hen_nolbu_07', ph_ow: 'daeseo_hen_heungbu_07', ph_hen: 'daeseo_hen_heungbu_06', ph_heavy: 'gogu_heungbu1' });   // 품앗이: 소리 묶음에서 자른 것과 아강님 녹음
Object.assign(SND, { pour: 'sfx_pour', splash: 'sfx_splash', gush: 'sfx_gush' });   // 우수: 흙 붓기·첨벙·콸콸
// 봄 네 편: 개구리 · 물방울 · 뜰채 · 천둥 / 북 · 징 · 꽹과리 · 소 · 쟁기 / 삽 · 물 주기 · 새 · 지글지글 / 가마니 · 찻잎
for (const k of ['go', 'win', 'run', 'mowish', 'home', 'ride', 'again', 'do', 'gae', 'geol', 'yut', 'mo', 'catch', 'victory', 'fwin', 'fcatch', 'fmero', 'high', 'fire', 'hot', 'push', 'press']) SND['kid_' + k] = 'kid_' + k;   // 아이들 목소리(2026-12-27, 오픈아트로 한 번에 뽑아 잘랐다)
for (const k of ['h_start', 'h_cheer', 'h_good', 'h_again', 'h_home', 'h_yeobo', 'h_win', 'h_lose', 'n_start', 'n_cheer', 'n_good', 'n_oops', 'n_yeonggam', 'n_win', 'n_lose', 'e_bok1', 'e_bok2', 'e_health', 'e_grow', 'e_rich', 'e_love', ...['2', '3', '4', '5'].flatMap(p => ['m_a', 'm_b', 'w_a', 'w_b'].map(q => 'e' + p + q)).filter(k => k !== 'e5w_a')]) SND['v_' + k] = 'v_' + k;   // 흥부댁 h · 놀부댁 n · 세배 받는 어르신 e (2026-12-27, 오픈아트로 한 번에 뽑아 잘랐다)
for (const k of ['frog', 'drip', 'net', 'thunder', 'buk', 'jing', 'kkwaeng', 'cow', 'plow', 'shovel', 'gourdwater', 'birds', 'sizzle', 'sack', 'leaves']) SND[k] = 'sfx_' + k;
for (const p of Object.values(PACKS)) if (p.ep.story) for (const [, k, v] of p.ep.story.snd) if (v && !SND[k]) SND[k] = k;   // 시작 이야기의 목소리
for (const p of Object.values(PACKS)) for (const arr of Object.values(p.L.VOICES)) for (const id of arr) SND[id] = id;   // 모든 편의 녹음 목소리
// 아강님이 녹음 앱(record.html)으로 녹음한 목소리: voice_lines.json 에 적힌 이름은 wav·m4a 를 먼저 찾는다(있으면 옛 mp3 대신 쓴다)
const REC = new Set(), REC_TEXT = {}, SAYV = {}, recReady = fetch('voice_lines.json').then(r => r.json()).then(j => { for (const l of j.lines) { REC.add(l.file); REC_TEXT[l.file] = l.text; if (l.auto) { SAYV[l.text] = l.file; SND[l.file] = l.file; if (AU.ctx) loadSound(l.file); } } }).catch(() => {});
for (const k of ['read_ipchundaegil', 'read_ipchun_1', 'read_ipchun_2', 'read_ipchun_3', 'read_ipchun_4']) SND[k] = k;
// 말풍선 글과 똑같은 녹음("auto" 줄)이 있으면 함께 낸다. 녹음이 없으면 아무 소리도 없다. 앞말이 끝나기 전에만 겹쳐 내지 않는다(같은 말이라고 막지 않는다)
function sayVoice(text) { const f = SAYV[text]; if (!f || !AU.buf[f]) return; sfx(f, { voice: true }); }
async function loadSound(key) {
  const name = SND[key]; await recReady;
  for (const ext of REC.has(name) ? ['wav', 'm4a', 'mp3'] : ['mp3']) {
    try {
      const r = await fetch(`assets/snd/${name}.${ext}`);
      if (!r.ok) continue;
      const ab = await r.arrayBuffer();
      AU.buf[key] = await AU.ctx.decodeAudioData(ab);
      return;
    } catch (e) { /* 다음 확장자 */ }
  }
}
function audioInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  AU.ctx = new AC();
  AU.master = AU.ctx.createGain(); AU.master.gain.value = 0.9; AU.master.connect(AU.ctx.destination);
  AU.music = AU.ctx.createGain(); AU.music.gain.value = 0.42; AU.music.connect(AU.master);
  AU.fx = AU.ctx.createGain(); AU.fx.gain.value = 0.9; AU.fx.connect(AU.master);
  AU.voice = AU.ctx.createGain(); AU.voice.gain.value = 1.25; AU.voice.connect(AU.master);
  applyAudio();
  const keys = Object.keys(SND);
  keys.forEach(k => loadSound(k).then(() => { if (k === wantBgm) playBgm(k, true); }));
  loadSfxPack();
}
// 효과음 묶음(19-56): 한 파일(sfx_pack1)을 받아 자리표(sfx_pack.json)대로 잘라 쓴다. sx('thud') — 쓰기로 한 컷(use) 가운데 하나를 돌려 가며 낸다
const SXP = { kinds: {}, n: {} };
for (const k of ['a', 'b', 'c']) for (const i of ['01', '02']) SND[`dok_laugh_${k}_${i}`] = `dok_laugh_${k}_${i}`;   // 도깨비 웃음(보이스앱 녹음 — 없으면 예전 목소리)
async function loadSfxPack() {
  try {
    const J = await (await fetch('sfx_pack.json')).json(), ab = await (await fetch(`assets/snd/${J.file}.mp3`)).arrayBuffer(), B = await AU.ctx.decodeAudioData(ab), sr = B.sampleRate, ch = B.getChannelData(0);
    for (const [k, v] of Object.entries(J.kinds)) { SXP.kinds[k] = v.use || []; v.cuts.forEach(([t, d], i) => { const a = Math.floor(t * sr), n = Math.max(1, Math.floor(d * sr)), b = AU.ctx.createBuffer(1, n, sr); b.getChannelData(0).set(ch.subarray(a, a + n)); AU.buf[`sx_${k}_${i}`] = b; }); }
  } catch (e) { /* 묶음이 없으면 소리 없이 */ }
}
function sx(kind, o = {}) { const u = SXP.kinds[kind]; if (!u || !u.length) return; const i = u[(SXP.n[kind] = (SXP.n[kind] || 0) + 1) % u.length]; return sfx(`sx_${kind}_${i}`, { rate: 0.95 + Math.random() * 0.1, ...o }); }
function dokLaugh(kind, delay = 0.6) {   // 낸 녹음 이름을 돌려준다(말풍선 글을 맞추려고)
  const k = ['a', 'b', 'c'][kind || 0], c = ['01', '02'].map(i => `dok_laugh_${k}_${i}`).filter(n => AU.buf[n]); if (!c.length) return null; const n = c[Math.floor(Math.random() * c.length)]; talk({ key: n, cat: 'laugh', delay, wait: 2.5, urgent: true }); return n; }
let voiceEnd = 0, voiceSrc = [];
const voiceLeft = () => AU.ctx ? Math.max(0, voiceEnd - AU.ctx.currentTime) : 0;   // 지금 하는 말이 끝나기까지 남은 시간
const quiet = (v, sec) => { const t = AU.ctx.currentTime; try { v.g.gain.setTargetAtTime(0, t, sec / 3); v.s.stop(t + sec + 0.05); } catch (e) {} };   // 툭 끊지 않고 부드럽게 줄인다
function sfx(key, { vol = 1, rate = 1, voice = false, delay = 0, force = false, queue = false } = {}) {
  if (key.startsWith('say:')) return sayVoice(key.slice(4));
  if (window.__evlog && voice) window.__evlog.push([+S.t.toFixed(2), 'VOICE', key]);
  if (!AU.ctx || AU.muted) return;
  const b = AU.buf[key]; if (!b) return;
  const now = AU.ctx.currentTime;
  if (voice && !queue) {
    if (now < voiceEnd - 0.2 && !force) return;
    if (force) { for (const v of voiceSrc) quiet(v, 0.2); voiceSrc = []; TK.q.length = 0; }
    TK.cur = null;
  }
  const s = AU.ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
  const g = AU.ctx.createGain(); g.gain.value = vol;
  s.connect(g); g.connect(voice ? AU.voice : AU.fx); s.start(now + delay);
  if (voice) { voiceEnd = now + delay + b.duration / rate; voiceSrc = voiceSrc.slice(-2); voiceSrc.push({ s, g }); }
  return s;
}
let wantBgm = null;
function playBgm(key, force) {
  wantBgm = key;
  if (!AU.ctx) return;
  if (AU.bgmName === key && !force) return;
  const b = AU.buf[key];
  const now = AU.ctx.currentTime;
  if (AU.bgm) { const old = AU.bgm; old.g.gain.setTargetAtTime(0, now, 0.25); setTimeout(() => { try { old.s.stop(); } catch (e) {} }, 1500); AU.bgm = null; }
  AU.bgmName = key;
  if (!b) return;
  const s = AU.ctx.createBufferSource(); s.buffer = b; s.loop = true;
  const g = AU.ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, now, 0.3);
  s.connect(g); g.connect(AU.music); s.start();
  AU.bgm = { s, g, t0: now };   // t0: 곡이 시작한 때. 장치기 풍물패가 이 곡의 박에 맞춰 친다
}

// ---------- 화면 크기 ----------
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  // 그리는 해상도는 세로 1200픽셀까지만(게임 기준 720의 1.67배). PC 고해상도 모니터·전체 화면에서 픽셀이 몇 배로 늘어 느려지는 것을 막는다. 폰은 그대로.
  const q = (M && M.set && M.set.quality) || 'normal';
  DPR = q === 'low' ? 1 : Math.min(window.devicePixelRatio || 1, 2.5, q === 'high' ? 99 : 1200 / h);
  VW = Math.max(1100, Math.min(1800, Math.round(VH * w / h)));
  SC = Math.min(h / VH, w / VW); const ch = w / VW < h / VH - 0.001 ? VH * SC : h;   // 태블릿처럼 덜 긴 화면: 오른쪽이 잘리지 않게 전체를 줄이고 위아래를 비운다
  cv.width = Math.round(w * DPR); cv.height = Math.round(ch * DPR);
  cv.style.width = w + 'px'; cv.style.height = ch + 'px'; cv.style.marginTop = (h - ch) / 2 + 'px';
}
window.addEventListener('resize', resize);

// ---------- 배경 ----------
const BG = { segs: [], worldW: TUNING.worldW, trees: [] };
const OV = 170; // 이음 겹침
function buildBg() {
  const names = ['bg1', 'bg2', 'bg3'].filter(n => IMG[n]);
  let x = 0;
  BG.segs = []; BG.trees = [];
  names.forEach((n, i) => {
    const im = IMG[n];
    const w = Math.round(im.width * VH / im.height);
    const RS = im.height / VH;
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    if (i > 0) {
      g.globalCompositeOperation = 'destination-in';
      const gr = g.createLinearGradient(0, 0, OV * RS, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = gr; g.fillRect(0, 0, im.width, im.height);
      g.globalCompositeOperation = 'source-over';
    }
    if (i > 0) x -= OV;
    BG.segs.push({ c, x, w, n });
    if (i > 0) BG.trees.push(x + OV / 2);
    x += w;
  });
  if (BG.segs.length) BG.worldW = x;
  TUNING.worldW = BG.worldW;
  layoutSpots(TUNING);
}

// ---------- 상태 ----------
let S = createGame(TUNING, (Math.random() * 1e9) | 0);
const cam = { x: 0, shake: 0 };
const P = []; // 파티클
const popups = [];
const bubbles = [];
const extras = []; // 잠깐 나오는 사람들 (흥부 식구, 마을 사람)
const brooms = []; // 도깨비가 사라진 자리에서 튀다 넘어지는 몽당빗자루
let quitOpen = false;   // 본게임 중 '메인화면으로' 확인 창 (열려 있으면 게임 멈춤)
let purseShown = 0, purseBump = 0, lastPhase = null, goalShown = -1;
let flash = 0, slow = 0;

// ---------- 진행 화면 (메뉴·장터·일감·도감·보상·붓글씨) ----------
if (LAB) MT.CFG.noSave = true;
if (TERMTEST) MT.CFG.termForce = '*';
{ const q = new URLSearchParams(location.search).get('season'); if (q && NUM.dokSeason[q]) MT.CFG.seasonForce = q; }   // 시험: ?season=summer · autumn · winter — 그 계절의 도깨비 수와 팥 주머니 · 부적 자리를 본다
let M = LAB ? Object.assign(MT.newSave(), { seenIntro: true, seenHowto: true }) : MT.load();
// ---------- 설정 (M.set) — 설정창에서 바꾸고 저장한다 (제작지침 19-14) ----------
const SET0 = { vAll: 90, vMusic: 70, vFx: 90, vVoice: 90, mute: false, vibe: true, quality: 'normal', shake: true, calm: false, lefty: false, btnSize: 1, fps: !!MT.DEV, bigText: false, alert: 60, parent: true };
const ST = () => { const s = M.set || (M.set = {}); for (const k in SET0) if (!(k in s)) s[k] = SET0[k]; return s; };   // 늘 같은 설정을 돌려준다(부를 때마다 새로 만들면 방금 바꾼 값이 옛 사본에 적혀 사라진다 — 「소리 끄기」가 안 되던 까닭, 12-27)
DR.ensureLook(M);
function applyAudio() { const s = ST(); AU.muted = s.mute; if (!AU.master) return; AU.master.gain.value = s.mute ? 0 : 0.9 * s.vAll / 100; AU.music.gain.value = 0.42 * s.vMusic / 70; AU.fx.gain.value = 0.9 * s.vFx / 90; AU.voice.gain.value = 1.25 * s.vVoice / 90; }
function toggleMute() { const s = ST(); s.mute = !s.mute; applyAudio(); MT.save(M); }
const vib = p => { if (ST().vibe && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
{ const q = new URLSearchParams(location.search).get('ep'); if (q && PACKS[q]) { M.cur = q; MT.epState(M, q).unlocked = true; } }   // 시험·연구실: ?ep=usu
if (!PACKS[M.cur] || !MT.epState(M, M.cur).unlocked) M.cur = 'ipchun';
setEpisode(M.cur);
const dexBase = () => EP.dexBase || 0, inDex = i => M.dex.includes(i + dexBase()), dexCount = () => EXCUSES.filter((_, i) => inDex(i)).length;
const epIdsOpen = () => MT.META.episodes.map(e => e.id).filter(id => PACKS[id] && MT.epState(M, id).unlocked);
function playMini() { if (MT.curEp(M).miniOpen) startMiniCur(); else say2(EP.mini.open); }
// 다른 계절로 들어갈 때: 그 계절 그림 묶음이 폰에 없으면 받는 창을 먼저 띄운다(앱에서만. 웹은 그림이 곁에 있다)
let seasonDL = null; const PACK_TEST = new URLSearchParams(location.search).has('pack');
function needPack(id) { const k = packOfEp(id); if (!k || !(UPD.native || PACK_TEST)) return false; if ((M.packs || {})[k]) return false;   // 한 번 다 받은 계절은 바뀐 그림만 볼 때 조용히 새로 받는다
  seasonDL = { k, id, ready: false }; loadMan().then(() => { if (packState(k).ok) packDone(); else if (seasonDL) seasonDL.ready = true; }); return true; }
function packDone() { const d = seasonDL; seasonDL = null; if (!d) return; (M.packs || (M.packs = {}))[d.k] = 1; MT.save(M); chooseEpisode(d.id); }
function drawSeasonDL() {   // 그림 · 계절 이름 · 크기 · 단추 하나. 받는 동안은 막대
  ctx.fillStyle = 'rgba(20,12,6,.72)'; ctx.fillRect(0, 0, VW, VH); UIB = [{ x: 0, y: 0, w: VW, h: VH, onTap: () => {}, silent: true }];
  const d = seasonDL, w = 620, h = 470, x = VW / 2 - w / 2, y = VH / 2 - h / 2, st = packState(d.k), on = DL.key === d.k, mb = n => `${Math.max(1, Math.round(n / 1e6))}MB`;
  dialogBox(x, y, w, h); jtxt(IMG_PACKS[d.k].n, VW / 2, y + 62, { size: 60, align: 'center' });
  const t = performance.now() / 1000, run = Math.floor(t * 15) % 12, sway = Math.sin(t * 1.7) * 16;   // 받는 동안은 둘이 달린다: 본게임과 같은 달리기 12컷(한 바퀴 0.8초)
  if (on) { const ix = x + 60, iw = w - 120; ctx.save(); ctx.beginPath(); ctx.rect(ix, y + 90, iw, 232); ctx.clip(); ctx.fillStyle = 'rgba(42,28,18,.22)'; for (let i = 0; i < 7; i++) { const gx = ix + iw - ((t * 420 + i * iw / 6) % (iw + iw / 6)); rrect(gx, y + 308 + (i % 2) * 7, 46, 4, 2, 'rgba(42,28,18,.22)', null); } spr(`anim/nR_${run}`, VW / 2 - 130 + sway, y + 306, 0.5, 1); spr(`anim/hR_${(run + 5) % 12}`, VW / 2 + 120 - sway * 0.4, y + 306, 0.5, 1); ctx.restore(); } else { spr(seqKey('h_cheer', t), VW / 2 - 105, y + 312, 0.55, 1); spr(seqKey('n_cheer', t + 0.3), VW / 2 + 105, y + 312, 0.55, -1); }
  if (on) { const k = Math.min(1, DL.got / Math.max(1, DL.size)); rrect(x + 60, y + 330, w - 120, 40, 20, '#E2D3B0', UI.ink, 2.5); if (k > 0.03) rrect(x + 63, y + 333, (w - 126) * k, 34, 17, UI.red, null); jtxt(`${mb(DL.got)} / ${mb(DL.size)}`, VW / 2, y + 412, { size: FS.body, align: 'center' }); }
  else if (d.ready || DL.err) { const bad = DL.err || !st.known; picBtn(VW / 2 - 170, y + 345, 340, 88, bad ? [{ t: '다시 받기' }] : [{ t: `그림 받기 · ${mb(st.left)}` }], () => { DL.err = false; getPack(d.k).then(ok => { if (ok && seasonDL === d) packDone(); else if (ok) { (M.packs || (M.packs = {}))[d.k] = 1; MT.save(M); } }); }, { fill: UI.red }); }
  else jtxt('잠시만요…', VW / 2, y + 385, { size: FS.body, align: 'center' });
  closeBtn(x + w - 18, y + 18, () => { seasonDL = null; });   // 닫아도 받던 것은 이어 받는다
}
function chooseEpisode(id) { if (!PACKS[id] || !MT.epState(M, id).unlocked || needPack(id)) return; if (scene === 'spring' || scene === 'story') goScene('menu'); M.cur = id; setEpisode(id); applyEpImages(); buildBg(); MT.save(M);
  loadEpisode(id).then(() => { if (M.cur !== id) return; applyEpImages(); buildBg(); const f = epWait; epWait = null; if (f) f(); }); }   // 배경도 그 편 것으로 다시 짠다 (12-16: 우수에 들어가도 입춘 배경이 그대로였다)
// 미니게임 재료 그림: 아직 그림이 없으면(임시) 한지 동그라미에 첫 글자를 적는다
function matIcon(ic, name, x, y, r = 30) { if (ic && IMG[ic]) { spr(ic, x, y + r, (r * 2.2) / IMG[ic].height, 1); return; } ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#efe2c4'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#8a5a2b'; ctx.stroke(); ctx.restore(); txt(name[0], x, y + 1, { size: Math.round(r * 1.1), color: '#5b3a1c', sw: 0 }); }
MT.rollDaily(M); MT.tickTtoek(M); MT.save(M);
let scene = 'game';          // game | main(마을 지도) | menu | shop | bag | tasks | dex | reward | mini | miniEnd | modal
let shopTab = 'craft', shopPage = 0;
let sceneT = 0, UIB = [], toast = null, modal = null, lastReward = null, useSeedNext = false;
let runExcuses = [];

function goScene(s) { if (s !== 'spring') SP.leave(); if (s !== scene) for (const k in coachSeen) delete coachSeen[k]; scene = s; sceneT = 0; UIB = []; }
function say2(text, color = '#ffe27a') { toast = { text, color, t: 0 }; }
function button(x, y, w, h, label, onTap, { fill = UI.paper, stroke = '#ffe0a0', size = 30, disabled = false, sub = null, icon = null, dim = false } = {}) {
  // 정리안: 주홍 계열은 '할 일' 단추(주홍 바탕·흰 글씨), 나머지는 한지 바탕·먹 글씨·먹 테두리
  const prim = /^#(c0392b|9b3b26|8a1f12|b03a2e|d0443a|a8321f)$/i.test(fill) || fill === UI.red;
  if (Array.isArray(label) || SYMS[label]) { picBtn(x, y, w, h, Array.isArray(label) ? label : SYMS[label].map(k => ({ sy: k })), onTap, { fill: prim ? UI.red : UI.paper, dim: disabled || dim }); return; }
  const off = disabled || dim, prim2 = prim && !off; ctx.save();   // 못 쓰는 단추: 흐린 한지에 흐린 글 + 모서리 자물쇠 (19-64)
  rrect(x, y + 4, w, h, 16, 'rgba(42,28,18,.35)', null);
  rrect(x, y, w, h, 16, off ? '#D8CBB0' : prim ? UI.red : UI.paper, UI.ink, 2.5); if (off) ctx.globalAlpha = 0.6;
  let tx = x + w / 2;
  if (icon && IMG[icon]) { const s = (h - 16) / Math.max(IMG[icon].width, IMG[icon].height); spr(icon, x + 14 + IMG[icon].width * s / 2, y + h - 8, s, 1); tx += 24; }
  const sz = Math.min(size, 28), room = w - 16 - (icon ? h : 0); label = linesOf(label, room, sz, 1)[0]; if (sub) sub = linesOf(sub, w - 12, FS.label, 1)[0];
  jtxt(label, tx, y + h / 2 - (sub ? 17 : 0) + 1, { size: sz, color: prim2 ? '#FFFFFF' : UI.ink, align: 'center' });
  if (sub) jtxt(sub, tx, y + h / 2 + 18, { size: Math.max(14, Math.round(sz * 0.65)), color: prim2 ? '#FFE9D6' : UI.muted, align: 'center' });
  ctx.restore(); if (off) lockAt(x + w - 6, y + 1, 15);
  UIB.push({ x, y, w, h, onTap: disabled ? (() => { sfx('tap', { vol: 0.4 }); }) : onTap });
}
function sceneDown(p) {
  if (scene === 'mini') { miniDown(p); }
  for (let i = UIB.length - 1; i >= 0; i--) { const b = UIB[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { if (!b.silent) sfx('tap', { vol: 0.6 }); b.onTap(p); return; } }
}
// 시작 순서(12-29 아강님 수정요청 그래픽 010): 시작화면 영상(boot에서 재생) → 언제나 바로 마을 지도. 그날 첫 접속이면 출석 도장이 지도 위에 뜨고, 지도를 1.8초 보인 뒤다
function goMenuFromTitle() { enterMain(); }
function enterMain() {
  if (!M.seenIntro) { M.seenIntro = true; MT.save(M); }
  goScene('main');
  const a = MT.checkAttend(M);
  attendWait = a || null;
}
let attendWait = null;   // 지도를 먼저 보여 주고 잠시 뒤에 띄울 출석 도장
function showAttend() { modal = { kind: 'attend', a: attendWait, back: 'main' }; attendWait = null; goScene('modal'); sfx('fanfare', { vol: 0.6 }); }

// ---------- 메인화면: 마을 지도 (한지에 붓글씨) ----------
const INK = '#2a1c12', SEAL = '#c63b26';
let hanjiPat = null;
function hanjiFill() {   // 한지 결(섬유) 무늬를 한 번 만들어 둔다
  if (hanjiPat) return hanjiPat;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#f6ead0'; g.fillRect(0, 0, 256, 256);
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) {
    const x = rnd() * 256, y = rnd() * 256, a = rnd() * 6.283, l = 6 + rnd() * 22;
    g.strokeStyle = rnd() < 0.5 ? 'rgba(160,120,70,.10)' : 'rgba(255,255,255,.22)'; g.lineWidth = 0.6 + rnd() * 0.9;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (rnd() - 0.5) * 6, y + Math.sin(a) * l * 0.5 + (rnd() - 0.5) * 6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,85,45,${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * 256, rnd() * 256, 1.2, 1.2); }
  return (hanjiPat = ctx.createPattern(c, 'repeat'));
}
function hanji(x, y, w, h, r = 10, { seal = false, alpha = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.shadowColor = 'rgba(40,20,5,.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = hanjiFill(); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(58,36,18,.85)'; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x + 5, y + 5, w - 10, h - 10, Math.max(2, r - 4)); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(58,36,18,.35)'; ctx.stroke();
  if (seal) { ctx.fillStyle = SEAL; ctx.beginPath(); ctx.roundRect(x + w - 24, y + h - 24, 14, 14, 3); ctx.fill(); }   // 붉은 도장 점
  ctx.restore();
}
// 붓글씨: 나눔 붓글씨는 획이 가늘어 같은 색 테두리를 얇게 덧그려 또렷하게 한다
function btxt(s, x, y, { size = 36, color = INK, align = 'center' } = {}) { txt(s, x, y, { size, color, align, sw: Math.max(1, size * 0.04), stroke: color, font: 'NanumBrush' }); }
function bwidth(s, size) { ctx.font = `${size}px NanumBrush, sans-serif`; return ctx.measureText(s).width; }
// 지도 그림 위 자리(그림 너비·높이에 대한 비율)
const HUB = [
  { id: 'field', n: '논밭', s: '절기 본게임', x: 0.13, y: 0.33, open: 1 },
  { id: 'gourd', n: '뒷산 박밭', s: '이벤트', x: 0.61, y: 0.10, open: 1 },
  { id: 'nolbu', n: '놀부네', s: '지난 놀이 · 옷감 · 옷', x: 0.475, y: 0.40, open: 1 },
  { id: 'seodang', n: '서당', s: '공부', x: 0.81, y: 0.105 },
  { id: 'home', n: '흥부네 집', s: '살림', x: 0.89, y: 0.452, open: 1 },
  { id: 'yard', n: '놀이마당', s: '붓글씨 놀이', x: 0.52, y: 0.64, open: 1 },
  { id: 'board', n: '마을 게시판', s: '오늘의 일감', x: 0.915, y: 0.56, open: 1 },
  { id: 'market', n: '장터', s: '만들기 · 사고팔기', x: 0.34, y: 0.80, open: 1 },
  { id: 'gaekju', n: '객주', s: '돈 바꾸기', x: 0.80, y: 0.74, open: 1 },
  { id: 'mill', n: '물레방아', s: '떡 · 묵 짓기', x: 0.185, y: 0.535, open: 1 },   // 12-26 아강님 수정요청(그래픽 001)의 7번 · 6번
  { id: 'cattle', n: '쇠전', s: '가축 사고팔기', x: 0.615, y: 0.862, open: 1, low: 1 },   // low: 아래 단추 줄까지 내려가는 이름표(오늘 할 일 단추 왼쪽)
  { id: 'elder', n: '복덕방', s: '집 · 담장 · 땅', x: 0.12, y: 0.63, open: 1 },   // 12-26 아강님: 마을 어르신이 집문서를 맡아보는 집의 이름
  { id: 'tent', n: '비단 천막', s: '정식판', x: 0.95, y: 0.92 },
  { id: 'maru', n: '대동마루', s: '큰 날 · 친구', x: 0.705, y: 0.075 },   // 12-26 아강님: 뒷산 박밭 위 정자. 아직 자물쇠(지침 게임 4)
];
const open0 = p => !!p.open;
function hubPos(p) {
  const im = IMG.hub; if (!im) return { x: p.x * VW, y: p.y * VH };
  const s = Math.max(VW / im.width, VH / im.height);
  const bx = (im.width - 1920) / 2;   // 그림을 좌우로 넓혔다: 장소 좌표는 가운데 1920 폭(원래 그림) 기준
  return { x: (VW - im.width * s) / 2 + (bx + p.x * 1920) * s, y: (VH - im.height * s) / 2 + p.y * im.height * s };
}
function hubTap(p) {
  if (p.id === 'field') goScene('menu');
  else if (p.id === 'market') goScene('shop');
  else if (p.id === 'board') NB.enter('main');
  else if (p.id === 'yard') playMini();
  else if (p.id === 'gourd') startEvent();
  else if (p.id === 'home') HM.enter();
  else if (p.id === 'gaekju') HM.enter('swap', 'main');
  else if (p.id === 'elder') HM.enter('house', 'main');
  else if (p.id === 'mill') HM.enter('mill', 'main');
  else if (p.id === 'cattle') HM.enter('animal', 'main');
  else if (p.id === 'nolbu') { shopPage = 0; againTab = 'play'; goScene('again'); }
  else say2(`${p.n} — 준비 중이에요`);
}
// 메인화면 움직임 (2026-12-15): 배경 그림에서 인물·연기를 지우고(깨끗한 판) 그 위에 시퀀스·물·연기를 얹는다. 좌표는 넓힌 그림(2560×1080) 기준
const HUB_ACT = [   // 놀이마당에서 구경하며 노는 사람들(제자리 시퀀스): 이름, 발 자리, 박자, 초당 컷
  { n: 'k1', x: 1193, y: 698, ph: 0, fps: 5 }, { n: 'k4', x: 1309, y: 720, ph: 1.3, fps: 4 }, { n: 'k56', x: 1383, y: 764, ph: 2.1, fps: 4 },
];
const HUB_SMOKE = [[2065, 309]];   // 초가집 굴뚝
let hubRig, hubFlow;   // undefined 아직 · null 이 폰에서는 못 씀(그려진 그림 그대로)
const once = (v, im, mk) => { if (v !== undefined || !im || !im.width) return v; try { return mk(im); } catch (e) { return null; } };
function drawHubFx() {
  const im = IMG.hub; if (!im) return;
  const s = Math.max(VW / im.width, VH / im.height), ox = (VW - im.width * s) / 2, oy = (VH - im.height * s) / 2, t = sceneT;
  // 1) 물: 하천·못에 흐르는 결, 폭포 줄기
  hubFlow = once(hubFlow, IMG.hub_flow, makeHubFlow); if (hubFlow && hubFlow.ok) ctx.drawImage(hubFlow.at(t), ox, oy, im.width * s, im.height * s);
  // 2) 물레방아: 앞쪽 바퀴판만 축(중심)을 두고 돈다 — 축·기둥·집은 배경 그대로
  const wh = IMG.hub_wheel;
  if (wh) { const fr = Math.floor(t * 8) % 24, T = 80; ctx.drawImage(wh, (fr % 6) * T, Math.floor(fr / 6) * T, T, T, ox + 528 * s, oy + 470 * s, T * s, T * s); }
  // 3) 굴뚝 연기: 피어오르며 커지고 옅어진다
  for (const [cx, cy] of HUB_SMOKE) for (let i = 0; i < 8; i++) {
    const p = ((t / 6 + i / 8) % 1), r = (9 + p * 32) * s, x = ox + (cx + Math.sin(t * 0.7 + i * 1.9) * 7 + p * 34) * s, y = oy + (cy - p * 120) * s;
    const a = 0.8 * Math.sin(Math.PI * Math.min(1, p * 1.15)) * (1 - p * 0.55), gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(236,232,224,${a})`); gr.addColorStop(1, 'rgba(236,232,224,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  // 4) 사람 · 가축 · 제비: 그려진 사람 자리를 바닥으로 덮고 관절로 움직이는 조각을 앉힌다. 발 자리가 위인 사람부터 그린다
  hubRig = once(hubRig, IMG.hub_rig && IMG.hub_swing && IMG.hub_rig, im => makeHubRig(im, IMG.hub_swing)); const rig = hubRig && hubRig.ok ? hubRig : null;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  if (rig) { rig.tick(t); rig.base(ctx); }
  const L = HUB_ACT.map(a => ({ y: a.y, d: () => {
    const sh = IMG['hubact/' + a.n]; if (!sh) return; const tw = sh.width / 3, th = sh.height / 2, k = Math.floor(t * a.fps + a.ph * 3) % 6, S = 1.5;
    ctx.fillStyle = 'rgba(40,25,10,.18)'; ctx.beginPath(); ctx.ellipse(a.x, a.y - 2, tw / S * 0.32, th / S * 0.04, 0, 0, 7); ctx.fill();   // 발 그림자
    ctx.drawImage(sh, (k % 3) * tw, Math.floor(k / 3) * th, tw, th, a.x - tw / S / 2, a.y - (th - 4) / S, tw / S, th / S);
  } }));
  if (rig) L.push(...rig.list(ctx)); L.sort((p, q) => p.y - q.y).forEach(q => q.d());
  if (rig) rig.birds(ctx, -oy / s);
  ctx.restore();
}
function drawMain() {
  cover(IMG.hub);
  HM.drawHub((x, y) => { const im = IMG.hub, s = Math.max(VW / im.width, VH / im.height); return { x: (VW - im.width * s) / 2 + x * s, y: (VH - im.height * s) / 2 + y * s }; }, IMG.hub ? Math.max(VW / IMG.hub.width, VH / IMG.hub.height) : 1);   // 지금 흥부네 집
  drawHubFx();
  const now = Date.now(); MT.tickTtoek(M, now); MT.tickLiving(M, now);
  // 왼쪽 위: 정보 띠 하나 (냥 | 짚신)
  hudGroup([...purseItems('f_heung', M.coins), hudSep, { icon: 'f_nolbu', n: won(M.nolbu || 0) }, hudSep, { icon: 'it_jipsin', n: jipsinText().replace('짚신 ', '') }], 24);
  // 오른쪽 위: 꾸미기 · 설정
  { const sw = 112, dw = 124, sx = VW - 24 - sw, dx = sx - 12 - dw;
    pillBox(dx, 20, dw, 56); jtxt('꾸미기', dx + dw / 2, 49, { size: 22, align: 'center' });
    UIB.push({ x: dx, y: 14, w: dw, h: 68, onTap: () => { dressBack = 'main'; goScene('dress'); } });
    pillBox(sx, 20, sw, 56); jtxt('설정', sx + sw / 2, 49, { size: 22, align: 'center' });
    if (hasNew()) { rrect(sx + sw - 30, 8, 36, 24, 12, UI.red, UI.ink, 2); jtxt('새', sx + sw - 12, 21, { size: 15, color: '#FFFFFF', align: 'center' }); }
    UIB.push({ x: sx, y: 14, w: sw, h: 68, onTap: () => { setTab = hasNew() ? 'info' : setTab; if (setTab === 'info') checkRemote(); goScene('settings'); } }); }
  // 장소: 갈 수 있는 곳만 이름표, 준비 중인 곳은 자물쇠 점
  const E = MT.curEp(M), ev = MT.eventInfo(M), homeBusy = HM.busy();
  for (const p of HUB) {
    const q = hubPos(p);
    if (p.id === 'home' && IMG.hub) { const s = Math.max(VW / IMG.hub.width, VH / IMG.hub.height); UIB.push({ x: q.x - 140 * s, y: q.y - 190 * s, w: 280 * s, h: 190 * s, onTap: () => hubTap(p) }); }   // 집 그림을 눌러도 들어간다
    if (!open0(p)) {
      const x = Math.max(40, Math.min(VW - 40, q.x)), y = Math.max(110, Math.min(VH - 150, q.y));
      lockAt(x, y, 20);
      continue;
    }
    const isNew = (p.id === 'gourd' && E.mainDone && !ev.done) || (p.id === 'yard' && E.miniOpen && !E.stars) || (p.id === 'home' && homeBusy) || ((p.id === 'mill' || p.id === 'market' || p.id === 'cattle' || p.id === 'nolbu') && HM.busy(p.id)) || (p.id === 'board' && NB.unread());
    const w = bwidth(p.n, 32) + 40, h = 46;
    const x = Math.max(24, Math.min(p.low ? VW - 416 - w - 16 : VW - w - 24, q.x - w / 2)), y = Math.max(96, Math.min(VH - h - (p.low ? 24 : 130), q.y - h / 2));
    rrect(x, y + 3, w, h, h / 2, 'rgba(42,28,18,.45)', null); pillBox(x, y, w, h);
    brush(p.n, x + w / 2, y + h / 2 + 1, { size: 32 });
    if (isNew) { ctx.beginPath(); ctx.arc(x + w - 4, y + 4, 8, 0, 6.283); ctx.fillStyle = UI.red; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); }
    UIB.push({ x: x - 6, y: y - 8, w: w + 12, h: h + 16, onTap: () => hubTap(p) });
  }
  // 왼쪽 아래: 편 고르기
  { const ids = epIdsOpen(), ci = ids.indexOf(M.cur), turn = d => { const id = ids[(ci + d + ids.length) % ids.length]; if (id) chooseEpisode(id); };
    const t = EP.title.replace(' · ', ' '), w = jw(t, 24) + 120, x = 24, y = VH - 24 - 64;
    pillBox(x, y, w, 64); jtxt(t, x + w / 2, y + 33, { size: 24, align: 'center' });
    const ac = ids.length > 1 ? UI.ink : 'rgba(42,28,18,.3)';
    jtxt('◀', x + 28, y + 33, { size: 22, color: ac, align: 'center' }); jtxt('▶', x + w - 28, y + 33, { size: 22, color: ac, align: 'center' });
    UIB.push({ x, y, w: w / 2, h: 64, onTap: () => turn(-1) }); UIB.push({ x: x + w / 2, y, w: w / 2, h: 64, onTap: () => turn(1) }); }
  // 오른쪽 아래: 오늘 할 일 (큰 단추 하나). 쇠전 가축을 가리지 않게 한 줄로 낮춘다 (12-29 아강님)
  { const steps = [E.mainDone, !!E.stars, !!ev.done], k = steps.filter(Boolean).length;
    let label, fn;
    if (!E.mainDone) { label = `${EP.title.split(' · ').pop()} 본게임`; fn = () => goScene('menu'); }
    else if (!E.stars) { label = EP.mini.name; fn = playMini; }
    else if (!ev.done) { label = EP.event.name; fn = startEvent; }
    else { label = '다시 하기 · 본게임'; fn = () => goScene('menu'); }
    const S = 36, lw = bwidth(label, S), kw = jw(`${k}/3`, 24), w = lw + kw + 100, h = 64, x = VW - 24 - w, y = VH - 24 - h, pk = 1 + Math.sin(sceneT * 3) * 0.012;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(pk, pk);
    rrect(-w / 2, -h / 2 + 5, w, h, 32, UI.ink, null); rrect(-w / 2, -h / 2, w, h, 32, UI.red, UI.ink, 3);
    brush(label, -w / 2 + 26, 2, { size: S, color: '#FFFFFF', align: 'left' }); jtxt(`${k}/3`, -w / 2 + 40 + lw, 1, { size: 24, color: '#FFE9D6' }); jtxt('▶', w / 2 - 30, 1, { size: 26, color: '#FFFFFF', align: 'center' });
    ctx.restore();
    UIB.push({ x: x - 6, y: y - 8, w: w + 12, h: h + 16, onTap: fn }); }
}
// ================= 설정창 · 캐릭터 꾸미기 (제작지침 19-14) =================
let setTab = 'sound', dragSl = null, dressWho = 'nolbu', dressCat = 'body', dressPage = 0, dressBack = 'main', sessT = 0, alertDone = 0;
const DIMG = {};   // 꾸미기 전신 그림은 그 화면에 들어올 때만 불러온다
function dimg(n) { if (DIMG[n] === undefined) { DIMG[n] = null; const im = new Image(); im.onload = () => { DIMG[n] = im; }; im.src = `assets/img/dress/${n}.webp`; } return DIMG[n]; }
function backBtn(to) { const w = 150, x = VW - 24 - w; pillBox(x, 20, w, 56); jtxt('← 돌아가기', x + w / 2, 49, { size: 21, align: 'center' }); UIB.push({ x, y: 14, w, h: 68, onTap: () => { MT.save(M); goScene(to); } }); }
function askText(title, init, max, cb) {   // 글자 입력(이름 바꾸기): 화면 위에 입력 칸을 띄운다
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;background:rgba(20,10,4,.6);display:flex;align-items:center;justify-content:center;z-index:50';
  box.innerHTML = `<div style="background:#f6ecd6;border:4px solid #2a1c12;border-radius:16px;padding:22px 26px;font-family:Jua,sans-serif;color:#2a1c12;min-width:300px;text-align:center"><div style="font-size:26px;margin-bottom:12px">${title}</div><input maxlength="${max}" style="font-size:28px;font-family:Jua,sans-serif;width:240px;padding:8px 10px;border:3px solid #2a1c12;border-radius:10px;text-align:center"><div style="margin-top:14px;display:flex;gap:12px;justify-content:center"><button data-k="no" style="font-size:22px;font-family:Jua;padding:8px 22px;border-radius:10px;border:3px solid #2a1c12;background:#d8c9ad">그만두기</button><button data-k="ok" style="font-size:22px;font-family:Jua;padding:8px 22px;border-radius:10px;border:3px solid #2a1c12;background:#c0392b;color:#fff">정하기</button></div></div>`;
  document.body.appendChild(box); const inp = box.querySelector('input'); inp.value = init; setTimeout(() => { inp.focus(); inp.select(); }, 50);
  const close = ok => { const v = inp.value.trim(); box.remove(); if (ok) cb(v); };
  box.querySelector('[data-k=ok]').onclick = () => close(true); box.querySelector('[data-k=no]').onclick = () => close(false);
  inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') close(true); if (e.key === 'Escape') close(false); };
}
function renameNolbu() {
  askText('놀부 이름 정하기 (1~6글자)', M.nolbuName || '놀부', 6, v => {
    v = v.replace(/[<>&"']/g, '').slice(0, 6); if (!v) { say2('이름을 한 글자 이상 적어 주세요', '#ffb3a1'); return; }
    M.nolbuName = v; MT.save(M); say2(`이제부터 "${v}"! 말풍선에도 이 이름이 나와요`);
  });
}
const SET_TABS = [['sound', '소리·화면'], ['ctrl', '조작'], ['me', '나·보호자'], ['info', '정보']];
function setLabel(x, y, s) { jtxt(s, x, y + 22, { size: 22 }); }
function toggleRow(x, y, w, label, on, fn) {
  setLabel(x, y, label);
  const bw = 118, bx = x + w - bw; rrect(bx, y, bw, 44, 22, on ? '#2F6B2A' : '#B9AC96', UI.ink, 2);
  ctx.beginPath(); ctx.arc(on ? bx + bw - 22 : bx + 22, y + 22, 16, 0, 6.283); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  jtxt(on ? '켜짐' : '꺼짐', on ? bx + 42 : bx + bw - 42, y + 23, { size: 18, color: '#FFFFFF', align: 'center' });
  UIB.push({ x: bx - 8, y: y - 6, w: bw + 16, h: 56, onTap: () => { fn(!on); MT.save(M); } });
}
function choiceRow(x, y, w, label, opts, cur, fn) {
  setLabel(x, y, label);
  const bw = 84, x0 = x + w - opts.length * (bw + 6) + 6;
  opts.forEach(([v, n], i) => { const bx = x0 + i * (bw + 6), on = v === cur; rrect(bx, y, bw, 44, 12, on ? UI.ink : '#FFFFFF', UI.ink, 2); jtxt(n, bx + bw / 2, y + 23, { size: 18, color: on ? '#FFFFFF' : UI.ink, align: 'center' }); UIB.push({ x: bx, y: y - 4, w: bw, h: 52, onTap: () => { fn(v); MT.save(M); } }); });
}
function sliderRow(x, y, w, label, val, fn) {
  setLabel(x, y, label);
  const sx = x + 170, sw = w - 170 - 56; rrect(sx, y + 17, sw, 10, 5, UI.line, null); rrect(sx, y + 17, Math.max(10, sw * val / 100), 10, 5, UI.red, null);
  ctx.beginPath(); ctx.arc(sx + sw * val / 100, y + 22, 15, 0, 6.283); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = UI.ink; ctx.stroke();
  jtxt(`${Math.round(val)}`, x + w, y + 23, { size: 20, color: UI.muted, align: 'right' });
  const set = p => { fn(Math.max(0, Math.min(100, Math.round((p.x - sx) / sw * 100)))); applyAudio(); };
  UIB.push({ x: sx - 24, y: y - 8, w: sw + 48, h: 60, silent: true, onTap: p => { set(p); dragSl = { set }; } });
}
const appPlugin = () => { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.App ? C.Plugins.App : null; };   // 앱 끝내기(@capacitor/app)
function actRow(x, y, w, label, btnLabel, fn, { danger = false, disabled = false, value = null } = {}) {
  setLabel(x, y, label); if (value) jtxt(value, x + 170, y + 23, { size: 20, color: UI.redDark });
  const bw = Math.max(118, jw(btnLabel, 18) + 32), bx = x + w - bw; ctx.save(); if (disabled) ctx.globalAlpha = 0.6;
  rrect(bx, y, bw, 44, 12, disabled ? '#D8CBB0' : '#FFFFFF', danger ? UI.red : UI.ink, 2); jtxt(btnLabel, bx + bw / 2, y + 23, { size: 18, color: danger ? UI.red : UI.ink, align: 'center' }); ctx.restore(); if (disabled) lockAt(bx + bw - 4, y + 2, 14);
  UIB.push({ x: bx, y: y - 4, w: bw, h: 52, onTap: disabled ? () => {} : fn });
}
function subHead(x, y, s) { jtxt(s, x, y + 10, { size: 16, color: UI.muted }); ctx.fillStyle = UI.line; ctx.fillRect(x + jw(s, 16) + 10, y + 10, 200, 1.5); }
function closeBtn(x, y, onTap) { rrect(x - 24, y - 24, 48, 48, 24, '#FFFFFF', UI.ink, 2); ctx.save(); ctx.strokeStyle = UI.ink; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke(); ctx.restore(); UIB.push({ x: x - 32, y: y - 32, w: 64, h: 64, onTap }); }
function drawSettings() {
  cover(IMG.hub); ctx.fillStyle = 'rgba(20,12,6,.6)'; ctx.fillRect(0, 0, VW, VH);
  if (!SET_TABS.some(t => t[0] === setTab)) setTab = 'sound';
  const st = ST(), PW = 820, PH = 592, px = Math.round(VW / 2 - PW / 2), py = Math.round(VH / 2 - PH / 2);
  dialogBox(px, py, PW, PH);
  // 왼쪽 탭
  ctx.fillStyle = 'rgba(42,28,18,.06)'; ctx.fillRect(px + 3, py + 3, 206, PH - 6); ctx.fillStyle = UI.line; ctx.fillRect(px + 209, py + 16, 1.5, PH - 32);
  brush('설정', px + 104, py + 46, { size: 44 });
  SET_TABS.forEach(([id, n], i) => {
    const y = py + 96 + i * 64, on = setTab === id;
    if (on) rrect(px + 16, y, 178, 52, 14, UI.ink, null);
    jtxt(n, px + 36, y + 27, { size: 22, color: on ? '#FFFFFF' : UI.ink });
    if (id === 'info' && hasNew()) { rrect(px + 140, y + 14, 46, 24, 12, UI.red, null); jtxt('새 판', px + 163, y + 27, { size: 14, color: '#FFFFFF', align: 'center' }); }
    UIB.push({ x: px + 12, y, w: 186, h: 56, onTap: () => { setTab = id; if (id === 'info') checkRemote(); } });
  });
  closeBtn(px + PW - 36, py + 36, () => { MT.save(M); goScene('main'); });
  const x = px + 240, w = PW - 240 - 72; let y = py + 34;
  const row = (fn, h = 56) => { fn(y); y += h; }, head = s => { subHead(x, y, s); y += 32; };
  if (setTab === 'sound') {
    head('소리');
    row(y => sliderRow(x, y, w, '전체 소리', st.vAll, v => st.vAll = v));
    row(y => sliderRow(x, y, w, '배경 음악', st.vMusic, v => st.vMusic = v));
    row(y => sliderRow(x, y, w, '효과·목소리', st.vFx, v => { st.vFx = v; st.vVoice = v; }));
    row(y => toggleRow(x, y, w, '소리', !st.mute, v => { st.mute = !v; applyAudio(); }));
    row(y => toggleRow(x, y, w, '진동', st.vibe, v => st.vibe = v), 64);
    head('화면');
    row(y => choiceRow(x, y, w, '화질', [['low', '절약'], ['normal', '보통'], ['high', '선명']], st.quality, v => { st.quality = v; resize(); }));
    row(y => toggleRow(x, y, w, '번쩍임 줄이기', st.calm, v => st.calm = v));
    row(y => toggleRow(x, y, w, '프레임 수 보기', st.fps, v => st.fps = v));
  } else if (setTab === 'ctrl') {
    head('단추');
    row(y => choiceRow(x, y, w, '단추 크기', [[0.85, '작게'], [1, '보통'], [1.12, '크게']], st.btnSize, v => { st.btnSize = v; layoutButtons(); }));
    row(y => toggleRow(x, y, w, '왼손잡이', st.lefty, v => { st.lefty = v; layoutButtons(); }));
    row(y => toggleRow(x, y, w, '화면 흔들림', st.shake, v => st.shake = v));
    row(y => toggleRow(x, y, w, '큰 글씨', st.bigText, v => st.bigText = v), 64);
    head('다시 보기');
    const E0 = MT.curEp(M);
    row(y => actRow(x, y, w, '놀이 방법', '보기', () => NB.enter('settings')));
    row(y => actRow(x, y, w, '시작 이야기', '다시 보기', () => { E0.seenIntro = false; MT.save(M); say2('다음 본게임 때 시작 이야기가 나와요'); }, { disabled: !EP.intro && !EP.story }));
    y += 12; jtxt('PC: 방향키 · J 잡기 · K 묵 · 스페이스 뛰기 · Esc', x, y + 10, { size: 16, color: UI.muted });
  } else if (setTab === 'me') {
    head('나');
    row(y => actRow(x, y, w, '놀부 이름', '바꾸기', renameNolbu, { value: `「${M.nolbuName || '놀부'}」` }));
    row(y => actRow(x, y, w, '캐릭터 꾸미기', '열기', () => { dressBack = 'settings'; goScene('dress'); }, { value: `옷 ${DR.ownedCount(M)}/${DR.totalCount()}` }), 64);
    head('보호자');
    row(y => choiceRow(x, y, w, '놀이 시간 알림', [[0, '끔'], [30, '30분'], [60, '1시간'], [90, '1시간반']], st.alert, v => { st.alert = v; alertDone = Math.floor(sessT / 60 / (v || 1)); }));
    row(y => toggleRow(x, y, w, '결제 전 확인', st.parent, v => {
      if (!v) { const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), r = prompt(`보호자 확인: ${a} × ${b} = ?`); if (+r !== a * b) { say2('보호자 확인이 필요해요', '#ffb3a1'); return; } }
      st.parent = v; }));
    row(y => { setLabel(x, y, '이번에 논 시간'); jtxt(`${Math.floor(sessT / 60)}분`, x + w, y + 23, { size: 20, color: UI.muted, align: 'right' }); });
    y = py + PH - 92; ctx.fillStyle = UI.line; ctx.fillRect(x, y - 14, w, 1.5);
    row(y => actRow(x, y, w, '저장 지우기', '모두 지우기', () => { if (confirm('정말 저장을 모두 지울까요? 되돌릴 수 없어요.') && confirm('한 번 더 묻습니다. 모두 지울까요?')) { const keep = M.set; M = MT.newSave(); M.set = keep; DR.ensureLook(M); MT.save(M); say2('처음부터 다시 시작해요'); goScene('main'); } }, { danger: true }));
  } else if (setTab === 'info') {
    const nw = hasNew(), R = UPD.remote;
    head('게임');
    const line = (k, v) => row(y => { setLabel(x, y, k); jtxt(v, x + 150, y + 23, { size: 19, color: UI.muted }); }, 48);
    line('지금 판', `${UPD.label || '판 정보 없음'}`);
    line('최신 판', R ? `${R.label}` : '확인 중…');
    line('실행 곳', `${UPD.native ? '안드로이드 앱' : '웹 브라우저'}${MT.DEV ? ' · 개발 중' : ''}`);
    row(y => { setLabel(x, y, '바뀐 것'); linesOf(nw && R && R.note ? R.note : UPD.note || '-', w - 160, FS.label, 2).forEach((l, i) => jtxt(l, x + 150, y + 23 + i * 32, { size: FS.label, color: UI.muted })); }, 80);   // 칸을 넘지 않게 두 줄까지
    y += 16;
    { const bw = 300, bh = 64; ctx.save(); if (!nw || UPD.state) ctx.globalAlpha = nw ? 0.8 : 0.45;
      rrect(x, y, bw, bh, 16, nw ? UI.red : '#FFFFFF', UI.ink, 2.5);
      jtxt(nw ? `업데이트 받기 · ${R.label}` : UPD.state ? (UPD.state === 'down' ? `받는 중 ${UPD.pct}%` : '잠시만요…') : '최신판이에요', x + bw / 2, y + bh / 2 + 1, { size: 21, color: nw ? '#FFFFFF' : UI.ink, align: 'center' }); ctx.restore();
      UIB.push({ x, y, w: bw, h: bh, onTap: !nw || UPD.state ? () => {} : () => runUpdate(say2) });
      actRow(x + bw + 16 - 0, y + 10, w - bw - 16, '', '다시 확인', () => { checkRemote().then(() => say2(hasNew() ? '새 판이 있어요!' : '최신판이에요')); }); }
    if (appPlugin()) { y += 80; row(y => actRow(x, y, w, '게임 끝내기', '끝내기', () => { if (confirm('게임을 끝낼까요?')) { MT.save(M); appPlugin().exitApp(); } })); }   // 12-26 아강님: 안드로이드 앱에서만 보인다(@capacitor/app 이 깔린 APK부터)
    y = py + PH - 70;
    jtxt('공개 소프트웨어: Capacitor · capacitor-updater', x, y, { size: 14, color: UI.muted });
    jtxt('글꼴: Jua · 나눔손글씨 붓 (OFL)', x, y + 22, { size: 14, color: UI.muted });
  }
}
// ---- 캐릭터 꾸미기 ----
const DCATS = [['body', '옷'], ['face', '얼굴'], ['head', '머리'], ['neck', '목·허리'], ['hand', '손'], ['feet', '발']];
const ACC_AT = {   // 장신구를 그림 위 어디에 붙이나: 얼굴 기준(f: dx·dy는 얼굴 폭 배수) 또는 몸 기준(b: 그림 폭·높이 비율), s = 크기(얼굴 폭 배수)
  gatkkeun: { f: [0, 0.78], s: 0.9 }, jokduri: { f: [0, -0.86], s: 0.95 }, gulle: { f: [0, -0.74], s: 0.95 }, jobawi: { f: [0, -0.66], s: 1.0 }, ttoljam: { f: [0.42, -0.62], s: 0.75 }, daenggi: { f: [0.62, 1.05], s: 0.7 }, gat: null,
  norigae: { b: [0.62, 0.47], s: 1.0 }, amber: { b: [0.5, 0.36], s: 0.55 }, coinneck: { b: [0.5, 0.4], s: 0.9 },
  fan: { b: [0.13, 0.55], s: 1.15 }, bokjumeoni: { b: [0.14, 0.58], s: 0.95 }, pinwheel: { b: [0.12, 0.52], s: 1.3 }, garakji: { b: [0.13, 0.58], s: 0.6 }, paengi: { b: [0.13, 0.6], s: 0.95 }, kite: { b: [0.1, 0.46], s: 1.5 },
  kkotsin: { b: [0.5, 0.965], s: 1.1 },
};
function drawFace(face, fx, fy, fw) {
  if (!face || face === 'none') return;
  ctx.save();
  const blob = (x, y, r, col) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  if (face === 'blush') { blob(fx - fw * 0.27, fy + fw * 0.17, fw * 0.16, 'rgba(255,90,110,.55)'); blob(fx + fw * 0.27, fy + fw * 0.17, fw * 0.16, 'rgba(255,90,110,.55)'); }
  if (face === 'yeonji') { for (const [dx, dy, r] of [[-0.27, 0.2, 0.075], [0.27, 0.2, 0.075], [0, -0.32, 0.05]]) { ctx.beginPath(); ctx.arc(fx + dx * fw, fy + dy * fw, r * fw, 0, Math.PI * 2); ctx.fillStyle = 'rgba(214,30,40,.9)'; ctx.fill(); } }
  if (face === 'powder') { ctx.beginPath(); ctx.ellipse(fx, fy, fw * 0.46, fw * 0.56, 0, 0, Math.PI * 2); ctx.clip(); blob(fx, fy, fw * 0.6, 'rgba(255,255,255,.38)'); }
  if (face === 'tan') { ctx.beginPath(); ctx.ellipse(fx, fy, fw * 0.48, fw * 0.58, 0, 0, Math.PI * 2); ctx.clip(); ctx.globalCompositeOperation = 'multiply'; blob(fx, fy, fw * 0.62, 'rgba(176,112,64,.55)'); }
  if (face === 'freckle') { ctx.fillStyle = 'rgba(140,80,40,.75)'; for (const [dx, dy] of [[-0.3, 0.08], [-0.22, 0.14], [-0.16, 0.06], [-0.26, 0.2], [0.3, 0.08], [0.22, 0.14], [0.16, 0.06], [0.26, 0.2]]) { ctx.beginPath(); ctx.arc(fx + dx * fw, fy + dy * fw, fw * 0.022, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
}
function drawPerson(who, x, yBottom, h, look) {   // 꾸민 모습 그리기: 전신 그림 + 화장 + 장신구
  const c = DR.CLOTH(look.body) || DR.clothesFor(who)[0], im = dimg(c.img), A = ANCHORS[c.img];
  if (!im || !A) { txt('그림 불러오는 중…', x, yBottom - h / 2, { size: 24, color: '#fff' }); return; }
  const k = h / A.h, w = A.w * k, x0 = x - w / 2, y0 = yBottom - h;
  ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, yBottom - 4, w * 0.36, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.drawImage(im, x0, y0, w, h);
  const fx = x0 + A.fx * k, fy = y0 + A.fy * k, fw = A.fw * k;
  drawFace(look.face, fx, fy, fw);
  for (const slot of ['feet', 'neck', 'hand', 'head']) {
    const id = look[slot]; if (!id) continue; const a = DR.ACC(id), at = ACC_AT[id]; if (!a || !at) continue;
    const ic = IMG[a.icon]; if (!ic) continue;
    const size = fw * at.s * (at.b ? 1.25 : 1), px = at.f ? fx + at.f[0] * fw : x0 + at.b[0] * w, py = at.f ? fy + at.f[1] * fw : y0 + at.b[1] * h;
    const sc = size / Math.max(ic.width, ic.height);
    ctx.drawImage(ic, px - ic.width * sc / 2, py - ic.height * sc / 2, ic.width * sc, ic.height * sc);
  }
}
const dressPurse = who => DR.PERSON(who).home === 'nolbu' ? 'f_nolbu' : 'f_heung';
function dressCostParts(it, who) {   // 값: 그림 + 수. 해낸 일로 받는 것은 빈 목록(까닭은 글 한 줄)
  const g = it.get, c = g.k === 'buy' ? { coins: g.coins } : g.k === 'make' ? g.cost : {}, miss = Object.fromEntries((DR.canGet(M, it, who).miss || []));
  return Object.entries(c).map(([k, v]) => ({ ic: k === 'coins' ? dressPurse(who) : k === 'hanji' ? 'ic_hanji' : MAT_ICON[k], t: k === 'coins' ? yang(v) : v, bad: k in miss }));
}
function dressHead(who, x, y, r) {   // 사람 얼굴 동그라미 (지금 입은 옷 그림에서)
  const c = DR.CLOTH(M.look[who].body) || DR.clothesFor(who)[0], im = dimg(c.img), A = ANCHORS[c.img]; ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = '#EBD9B4'; ctx.fill(); ctx.clip();
  if (im && A) { const s = r * 1.15 / A.fw; ctx.drawImage(im, x - A.fx * s, y - A.fy * s, A.w * s, A.h * s); } ctx.restore(); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.lineWidth = 2.5; ctx.strokeStyle = UI.ink; ctx.stroke();
}
function drawDress() {
  cover(IMG.hub); ctx.fillStyle = 'rgba(25,14,6,.62)'; ctx.fillRect(0, 0, VW, VH);
  topBar(dressBack === 'again' ? '놀부네 · 옷' : '꾸미기', dressBack);
  // 왼쪽: 사람 고르기 — 얼굴
  DR.PEOPLE.forEach((p, i) => {
    const y = 96 + i * 76, on = dressWho === p.id;
    paper(18, y, 210, 66, { on }); dressHead(p.id, 54, y + 33, 27); jtxt(linesOf(DR.lookName(M, p.id), 126, FS.label, 1)[0], 92, y + 34, { size: FS.label, color: on ? UI.red : UI.ink });
    UIB.push({ x: 18, y, w: 210, h: 66, onTap: () => { dressWho = p.id; dressPage = 0; if (dressCat !== 'body' && dressCat !== 'face' && !DR.accsFor(p.id, dressCat).length) dressCat = 'body'; } });
  });
  // 가운데: 꾸민 모습
  const L = M.look[dressWho], cx = 240 + 210;
  rrect(250, 96, 400, VH - 112, 20, 'rgba(255,248,230,.18)', 'rgba(244,234,213,.5)', 2);
  drawPerson(dressWho, cx, VH - 40, VH - 170, L);
  if (dressWho === 'nolbu') button(cx + 108, VH - 88, 80, 56, '✎', renameNolbu, { size: 28 });
  // 오른쪽: 갈래 + 고를 것
  const rx = 672, rw = VW - rx - 24;
  const cats = DCATS.filter(([c]) => c === 'body' || c === 'face' || DR.accsFor(dressWho, c).length);
  const cw = Math.min(112, (rw - 8 * (cats.length - 1) - 250) / cats.length);
  cats.forEach(([c, n], i) => button(rx + i * (cw + 8), 96, cw, 56, n, () => { dressCat = c; dressPage = 0; }, { fill: dressCat === c ? UI.red : UI.paper, size: 24 }));
  let list;
  if (dressCat === 'body') list = DR.clothesFor(dressWho);
  else if (dressCat === 'face') list = DR.facesFor(dressWho).map(f => ({ ...f, isFace: true }));
  else list = [{ id: null, name: '벗기', none: true }, ...DR.accsFor(dressWho, dressCat)];
  const cols = rw > 760 ? 4 : 3, gw = (rw - (cols - 1) * 12) / cols, gh = 262, per = cols * 2, pages = Math.ceil(list.length / per); dressPage = Math.min(dressPage, pages - 1);
  list.slice(dressPage * per, dressPage * per + per).forEach((it, i) => {   // 그림을 누르면 입고, 다시 누르면 벗는다. 없는 것은 아래 단추로 얻는다
    const x = rx + (i % cols) * (gw + 12), y = 168 + Math.floor(i / cols) * (gh + 12), mx = x + gw / 2;
    const slot = dressCat, cur = L[slot] === it.id, own = it.isFace || it.none || M.owned.includes(it.id), can = own || (MT.DEV && !it.none);
    paper(x, y, gw, gh, { on: cur }); ctx.save(); if (!own) ctx.globalAlpha = 0.8;
    const ih = own ? 178 : 132, iy = y + 12 + ih / 2;
    if (slot === 'body') { const im = dimg(it.img), A = ANCHORS[it.img]; if (im && A) { const ww = A.w * ih / A.h; ctx.drawImage(im, mx - ww / 2, y + 12, ww, ih); } }
    else if (it.isFace) { const A = ANCHORS[(DR.CLOTH(L.body) || {}).img], im = A && dimg((DR.CLOTH(L.body) || {}).img); if (im) { const R = ih / 2 - 8, s2 = R * 1.05 / A.fw; ctx.save(); ctx.beginPath(); ctx.arc(mx, iy, R, 0, 6.2832); ctx.clip(); ctx.drawImage(im, mx - A.fx * s2, iy - A.fy * s2, A.w * s2, A.h * s2); drawFace(it.id, mx, iy, A.fw * s2); ctx.restore(); } }
    else if (!it.none) iconAt(DR.ACC(it.id).icon, mx, iy, ih - 8);
    else jtxt('✕', mx, iy, { size: 72, color: 'rgba(42,28,18,.35)', align: 'center' });
    ctx.restore();
    jtxt(linesOf(it.name, gw - 20, FS.label, 1)[0], mx, y + (own ? 224 : 166), { size: FS.label, align: 'center' });
    if (cur) { ctx.fillStyle = UI.red; ctx.beginPath(); ctx.arc(x + gw - 28, y + 28, 19, 0, 6.2832); ctx.fill(); jtxt('✓', x + gw - 28, y + 29, { size: FS.label, color: '#FFFFFF', align: 'center' }); }
    if (can) UIB.push({ x, y, w: gw, h: own ? gh : gh - 76, onTap: () => { if (DR.wear(M, dressWho, slot, it.id)) { sfx('pop2'); MT.save(M); } } });
    if (!own) getBtn(it, x + 10, y + gh - 68, gw - 20);
    else if (dressBack === 'again' && !it.isFace && !it.none && DR.sellBack(it)) sellCloth(it, x + 10, y + 10);
  });
  if (pages > 1) { button(VW - 24 - 72, 98, 72, 52, '▶', () => { dressPage = (dressPage + 1) % pages; }); jtxt(`${dressPage + 1}/${pages}`, VW - 24 - 72 - 40, 125, { size: FS.label, align: 'center', color: '#FFFFFF' }); button(VW - 24 - 72 * 2 - 80, 98, 72, 52, '◀', () => { dressPage = (dressPage + pages - 1) % pages; }); }
}
let sellAsk = null;   // 옷 팔기: 한 번 누르면 값을 묻고, 3초 안에 다시 누르면 판다
function sellCloth(it, x, y) {
  const on = sellAsk && sellAsk.id === it.id && sessT - sellAsk.t < 3, n = DR.sellBack(it), t = on ? `${yang(n)}에 팔까?` : '팔기', w = jw(t, FS.label) + 28;
  rrect(x, y, w, 44, 22, on ? UI.red : UI.paper, UI.ink, 2); jtxt(t, x + w / 2, y + 23, { size: FS.label, align: 'center', color: on ? '#FFFFFF' : UI.ink });
  UIB.push({ x: x - 6, y: y - 6, w: w + 12, h: 58, onTap: () => { if (!on) { sellAsk = { id: it.id, t: sessT }; sfx('pop2'); return; } sellAsk = null; const g = DR.sellItem(M, it, dressWho); if (g) { MT.save(M); sfx('coinBig'); say2(`${it.name} 팔았다! ${dressPurse(dressWho) === 'f_nolbu' ? '놀부' : '흥부'} 주머니 +${yang(g)}`); } } });
}
function getBtn(it, x, y, w) {   // 얻기 단추: 드는 것 그림. 해낸 일로 받는 것은 조건 한 줄. 짓기 · 사기 · 팔기는 놀부네 [옷]에서만(12-26 아강님) — 꾸미기는 가진 것을 입는 곳
  if (it.get.k !== 'event' && dressBack !== 'again') { button(x, y, w, 56, '놀부네에서', () => { dressBack = 'again'; sfx('pop2'); }, { size: 24 }); return; }
  const g = it.get, c = DR.canGet(M, it, dressWho);
  const list = g.k === 'event' ? [{ t: linesOf(c.ok ? '받기' : g.u.text.split(' · ').pop(), w - 16, FS.label, 1)[0] }] : dressCostParts(it, dressWho);
  picBtn(x, y, w, 56, list, () => {
    if (!c.ok) { if (g.k === 'event') say2(c.why, '#ffd9a8'); else say2(`${NAME_OF(c.miss[0][0]).replace('흥부 주머니', '돈')} 모자라요`, '#ffd9a8'); return; }
    if (DR.getItem(M, it, dressWho)) { const slot = it.who ? 'body' : it.slot; DR.wear(M, dressWho, slot, it.id); MT.save(M); sfx('fanfare', { vol: 0.6 }); say2(`${it.name}!`); }
  }, { dim: !c.ok });
}
function tickPlayTime(dt) {   // 보호자 설정: 놀이 시간 알림
  if (document.hidden) return; sessT += dt; const a = ST().alert; if (!a) return;
  const n = Math.floor(sessT / 60 / a); if (n > alertDone) { alertDone = n; say2(`${n * a}분 놀았어요. 눈을 쉬고 기지개를 켜 볼까요?`, '#bff0ff'); }
}
function startMainGame(forceMod, introDone) {
  if (whenEp(() => startMainGame(forceMod, introDone))) return;
  // 절기 본게임을 시작할 때마다 시작 이야기가 먼저 나온다: 내레이션(그 절기의 뜻) → 시퀀스 영상 → 본게임. 두 번째부터는 [건너뛰기]가 나온다(제작지침 게임 4, 2026-12-22 아강님 결정)
  if (!introDone && !LAB) { const E0 = MT.curEp(M), seen = !!E0.seenIntro, go = () => startMainGame(forceMod, true); if (!seen) { E0.seenIntro = true; MT.save(M); }
    if (EP.intro && !EP.story) {   // 시퀀스 영상이 없고 mp4 영상이 있는 편(우수): 영상과 함께 내레이션이 나온다. 영상이 먼저 끝나면 내레이션이 끝날 때까지 기다린다
      const k = (VOICES.narrStart || [])[0]; if (k) sfx(k, { voice: true, force: true });
      playVideo(EP.intro, () => { const left = vid && vid.ended && AU.ctx ? Math.max(0, voiceEnd - AU.ctx.currentTime) : 0; if (!left) SPV.stop(); setTimeout(go, left * 1000 + (left ? 250 : 0)); }, { noSkip: !seen }); return; }
    SP.startStory(() => go(), { skip: seen }); return; }
  // 놀부는 본게임 한 판에 짚신 1켤레를 신는다 (제작지침 19-50). 개발 기간에는 짚신이 떨어져도 들어간다
  const shod = MT.useJipsin(M);
  if (!shod && !MT.DEV) { say2('짚신이 없어요! 장터에서 삼아요', '#ffb3a1'); shopTab = 'craft'; shopPage = 0; goScene('shop'); return; }
  const tr = MT.treasureSpots(M);
  const opts = { muk: M.muk, seed: useSeedNext && M.seed > 0, mod: forceMod || MODS[Math.floor(Math.random() * MODS.length)].id, bag: MT.takeBag(M), ...MT.takeDokItems(M), jipsin: shod ? 1 : 0, season: MT.seasonOf(M.cur), treasure: tr.spots, hint: tr.hint };
  if (opts.seed) M.seed--;
  M.muk = 0; useSeedNext = false; MT.save(M);
  runExcuses = [];
  S = createGame(TUNING, (Math.random() * 1e9) | 0);
  resetRun();
  goScene('game');
  startRun(S, opts);   // 설명은 마을 게시판 공지에만 있다 (19-65)
}
function finishRun() {
  const r = S.result;
  loadMeal(r); lastReward = MT.applyRun(M, { ...r, excuses: runExcuses, dexBase: dexBase() });
  lastReward.run = r;
  goScene(LAB ? 'reward' : 'meal');
  sfx('coinBig');
}



// ---------- 이벤트 게임 (뒷산 박밭): 일주일 동안 열려 있고, 다 마쳐야 다음 편이 열린다 ----------
let EVG = null;
function startEvent() { if (whenEp(startEvent)) return; const info = MT.eventInfo(M); if (SP.has(EP.event.kind)) { SP.startEvent(); return; } playBgm('bgm_event'); if (info.expired) say2('이벤트를 처음부터 다시 해요', '#ffd9a8'); EVG = { quota: Math.min(MT.EVENT_PER_VISIT, Math.max(0, info.goal - info.n)), units: 0, taps: 0, t: 0, end: false, res: null, baskets: [], next: 0.8, hop: 0.52, combo: 0, msg: null }; goScene('event'); sfx('janggu'); }
const EV_TAPS = 8;
// 이벤트 게임(우수) 「이웃 논둑 품앗이」 — 놀이는 pum.js (2027-01-01 아강님: 삼태기가 손에서 손으로 가게). 여기서는 화면 틀과 품삯만
let PUMK = null;
const pumK = () => PUMK || (PUMK = makePum({ ctx, IMG, sfx, txt, vib: typeof vib === 'function' ? vib : null }));
function relayTap(p) { if (!EVG || EVG.end || !EVG.pum) return; pumK().down(p); }
function drawRelay(dt) {
  dt = frameDt;   // 초당 20장이 안 되는 폰에서 놀이가 반 속도로 늘어지던 것(2027-01-01): 실제 흐른 시간을 그대로 쓰고, 규칙은 pum.js가 0.05초씩 나눠 돌린다
  const V = bgView(IMG.evbg, PUM.z, 1318 - 313, PUM.feet, 0.655); BGX.hide = 'smoke'; V.draw(); BGX.hide = null;   // 흙더미부터 터진 곳까지 한눈에
  const K = pumK(); if (!EVG.pum) { EVG.pum = K.start(EVG.quota); filmReady(...PUM_IMG); } const P = EVG.pum;
  const info = MT.eventInfo(M), un = EP.event.unit;
  EVG.t += dt; EVG.units = P.units; EVG.miss = P.miss; EVG.combo = P.combo; EVG.msg = P.msg; EVG.cheer = P.cheer; if (P.cheer && P.cheer.t <= 0) P.cheer = null;
  const total = Math.min(info.goal, info.n + (EVG.end ? 0 : EVG.units)), prog = total / info.goal;
  K.draw(V, dt, prog, !EVG.end && sceneT > 0.4);
  if (P.at) watch('품앗이 동그라미', P.at.y0 - 270 * P.at.k, 150 * P.at.k);
  if (EVG.msg && EVG.msg.t > 0) { EVG.msg.t -= dt; watch('품앗이 결과 글', 104, 44); if (!(EVG.cheer && EVG.cheer.t > 0)) sceneT > 5.5 && txt(EVG.msg.s, VW / 2, 126, { size: 36, color: EVG.msg.c, sw: 7 }); }
  if (EVG.cheer && EVG.cheer.t > 0) { EVG.cheer.t -= dt; const c = EVG.cheer; txt(c.s, VW / 2, 130, { size: FS.head, color: '#FFE27A', sw: 8 }); }
  if (!EVG.end) {
    topBar3([{ icon: IMG.i_paper ? 'i_paper' : 'i_mud', n: EVG.units }], [hudBadge(EP.event.name), { text: `${total}/${info.goal}`, size: 21 }, hudBar(prog, 140), hudSep, { text: info.done ? '다 마침' : info.started ? `${info.daysLeft}일 남음` : '일주일', size: 19, color: UI.muted }], EVG.combo >= 3 ? [{ text: `${EVG.combo}번 이어!`, size: 21, color: '#2F6B2A' }] : null);
    if (!P.done) pauseBtn(() => goScene('menu'), 'close');   // 다 메운 뒤에는 ✕를 감춰 품삯을 잃지 않게
    coachLine('흥부가 내밀면 톡! 받아서 옆으로 밀어 넘기세요', 'tap');
    UIB.push({ x: 0, y: 140, w: VW, h: VH - 140, onTap: relayTap });
    // 왼쪽 아래 단추는 두지 않는다(2027-01-01 아강님): 다 메우면 만세 뒤 저절로 결과로, 중간에 ✕로 나가면 품삯 없이 끝난다
    if (P.done && (EVG.doneT = (EVG.doneT || 0) + dt) > 3.2) { EVG.stars = soloStars(EVG.units, EVG.quota, EVG.miss || 0); EVG.res = MT.eventVisit(M, EVG.units, EVG.stars); EVG.end = true; sfx(EVG.res.justDone ? 'fanfare' : 'coinBig'); }
  } else {
    ctx.fillStyle = 'rgba(25,14,6,.6)'; ctx.fillRect(0, 0, VW, VH);
    const r = EVG.res;
    spr(seqKey('h_cheer', EVG.t), 190, VH - 20, 0.85, 1); spr(seqKey('n_cheer', EVG.t + 0.5), VW - 190, VH - 20, 0.8, -1);
    txt(r.justDone ? `「${EP.event.name}」를 다 마쳤다!` : `오늘 품 ${EVG.units}${un}`, VW / 2, 250, { size: 46, color: r.justDone ? '#a6ff8f' : '#fff' });
    for (let i = 0; i < 3; i++) txt('★', VW / 2 + (i - 1) * 112, 160, { size: 96, color: i < EVG.stars ? '#ffd23f' : 'rgba(255,255,255,.25)', sw: 8 });
    jtxt(r.capped ? '오늘 돈 버는 판 5번을 다 했어요 — 품은 그대로 쌓였어요' : `품삯 +${yang(r.coins)}${x2()}`, VW / 2, 310, { size: FS.body, color: '#FFE27A', align: 'center' });
    if (r.opened) txt(`다음 편 「${r.opened.name}」가 열렸다!`, VW / 2, 366, { size: 40, color: '#a6ff8f' });
    else if (!r.best || r.justDone) jtxt(r.best ? '본게임과 미니게임도 별을 하나 이상 따면 다음 편이 열려요' : '별을 하나 이상 따야 다음 편으로 갈 수 있어요', VW / 2, 366, { size: FS.body, color: '#FFD9A8', align: 'center' });
    rrect(VW / 2 - 400, 410, 800, 64, 18, 'rgba(244,234,213,.95)', UI.ink, 3);
    jtxt('품앗이는 이웃끼리 일을 거들고 품으로 갚는 우리 풍습이에요.', VW / 2, 430, { size: FS.label, color: UI.ink, align: 'center' });
    jtxt('혼자서는 하루 걸릴 둑도 함께하면 한나절이면 메워요.', VW / 2, 456, { size: FS.label, color: UI.ink, align: 'center' });
    button(VW / 2 - 160, VH - 110, 320, 80, '메뉴로', () => goScene('menu'), { fill: '#5b4330', size: 32 });
  }
}
function drawEvent(dt) {
  if (EP.event.kind === 'relay') { drawRelay(dt); return; }
  cover(IMG.hub); ctx.fillStyle = 'rgba(25,14,6,.72)'; ctx.fillRect(0, 0, VW, VH);
  const info = MT.eventInfo(M), un = EP.event.unit; EVG.t += dt;
  const total = Math.min(info.goal, info.n + (EVG.end ? 0 : EVG.units));
  topBar3([{ text: `이번 ${EVG.units}${un}`, size: 21 }], [hudBadge(EP.event.name), { text: `${total}/${info.goal}`, size: 21 }, hudBar(total / info.goal, 140), hudSep, { text: info.done ? '다 마침' : info.started ? `${info.daysLeft}일 남음` : '일주일', size: 19, color: UI.muted }], null);
  pauseBtn(() => goScene('menu'), 'close');
  if (!EVG.end) {
    const left = Math.min(MT.EVENT_PER_VISIT - EVG.units, info.goal - info.n - EVG.units);   // 한 번에 할 수 있는 수와 남은 목표 중 작은 쪽
    coachLine(left > 0 ? `화면을 빠르게 누르세요 · ${left}${un} 더` : `이번 품은 여기까지`, 'tap');
    const k = EVG.taps / EV_TAPS; watch('입춘 이벤트 막대', 310, 30); rrect(VW / 2 - 200, 310, 400, 30, 15, 'rgba(0,0,0,.4)', '#e9c27a', 2); if (k > 0) rrect(VW / 2 - 200, 310, 400 * k, 30, 15, '#ffd36b', null);
    { const busy = EVG.tapT != null && EVG.t - EVG.tapT < 0.45;   // 누르는 동안 흥부는 붓을 놀리고 놀부는 엽전을 센다 (시퀀스 초당 6컷)
      spr(emoteFrame('h', 9) || (busy ? seqKey('h_write', EVG.t, 9) : 'h_write'), VW / 2, 580, 1.0, 1);
      const nq = emoteFrame('n', 9); if (nq) spr(nq, VW / 2 + 300, 580, 0.9, -1); }
    if (left > 0) UIB.push({ x: 0, y: 230, w: VW, h: VH - 350, onTap: () => { EVG.taps++; EVG.tapT = EVG.t; sfx('wood', { vol: 0.5 }); if (EVG.taps >= EV_TAPS) { EVG.taps = 0; EVG.units++; emote('h', 'h_cheer', 1.0); emote('n', 'n_cheer', 1.0); sfx('coin'); popup(`${EVG.units}${un}!`, VW / 2, 420, { world: false, size: 44 }); } } });
    button(VW - 24 - 260, VH - 24 - 80, 260, 80, EVG.units ? '품 마치기' : '돌아가기', () => { if (!EVG.units) { goScene('menu'); return; } EVG.stars = soloStars(EVG.units, EVG.quota, EVG.miss || 0); EVG.res = MT.eventVisit(M, EVG.units, EVG.stars); EVG.end = true; sfx(EVG.res.justDone ? 'fanfare' : 'coinBig'); }, { fill: '#3f7d3a', size: 32 });
  } else {
    const r = EVG.res;
    spr(seqKey('h_cheer', EVG.t), VW / 2 - 330, VH - 20, 0.9, 1); spr(seqKey('n_cheer', EVG.t + 0.5), VW / 2 + 330, VH - 20, 0.8, -1);
    txt(r.justDone ? `「${EP.event.name}」를 다 마쳤다!` : `오늘 품 ${EVG.units}${un}`, VW / 2, 300, { size: 46, color: r.justDone ? '#a6ff8f' : '#fff' });
    txt(r.capped ? '오늘 돈 버는 판 5번을 다 했어요 — 품은 그대로 쌓였어요' : `품삯 +${yang(r.coins)}${x2()}`, VW / 2, 360, { size: 30, color: '#ffe27a' });
    if (r.opened) txt(`다음 편 「${r.opened.name}」가 열렸다!`, VW / 2, 420, { size: 40, color: '#a6ff8f' });
    else if (r.justDone) txt('본게임과 미니게임도 별을 하나 이상 따면 다음 편이 열려요', VW / 2, 420, { size: 26, color: '#ffd9a8', sw: 5 });
    button(VW / 2 - 160, VH - 110, 320, 80, '메뉴로', () => goScene('menu'), { fill: '#5b4330', size: 32 });
  }
}

// ---------- 미니게임 「논둑 쌓기」(우수, 2026-12-14 다시 만듦 — 제작지침 19-21) ----------
// 터진 논둑 틈에 흥부가 흙 가마니를 한 단씩 쌓는다. 아래 막대의 표시가 초록 칸에 올 때 톡 → 가마니가 틈에 쌓이고 틈으로 쏟아지던 물줄기가 줄어든다.
// 3단마다 흥부가 메로 말뚝을 박아 다진다(두드리기 5번, 2.6초 — 못 다지면 초록 칸 0.75배). 이쪽 논에 물이 다 차기 전에 8단(둑 높이)을 채운다.
// 규칙 숫자(8단·40초·말뚝·별 기준)는 그대로다(19-12). 그림: 논둑 쌓기 배경 + 흥부 가마니 들기·메질, 놀부 부채(힉스필드).
let DK = null;
const DK_GOAL = 8, DK_TIME = 40;
function startMiniCur() { if (whenEp(startMiniCur)) return; if (SP.has(EP.mini.kind)) SP.startMini(); else if (EP.mini.kind === 'dike') startDike(); else startMini(); }
function startDike() { DK = { h: 0, x: 0, dir: 1, t: 0, water: 0, miss: 0, perfect: 0, end: false, endT: 0, flash: 0, fly: [], say: null, swing: 0, gush: 0 }; dkSay('start'); goScene('dike'); playBgm('bgm_mini'); sfx('janggu'); sfx('gush', { vol: 0.5 }); }
const DK_STAKE = { every: 3, taps: 5, time: 2.6, wob: 0.75 };   // 3단마다 말뚝 박기: 두드리기 5번을 2.6초 안에. 못 다지면 초록 칸이 좁아진다
const dikeZone = () => Math.max(0.16, 0.34 - DK.h * 0.02) * (DK.wob ? DK_STAKE.wob : 1);
// 놀부의 호령 (말풍선) — 칭찬과 잔소리가 섞인 해학
const DK_SAY = {
  start: ['흥부야, 가마니 들어라! 물 들어온다!', '둑이 터졌다! 어서 막아라!'],
  good: ['옳지, 잘한다!', '그렇지, 그렇게 쌓는 거다!', '한 단 더! 힘내라!'],
  perfect: ['딱이다! 우리 아우 솜씨 보게!', '칼같이 맞췄구나!', '이야, 장사로다!'],
  miss: ['에잇, 옆으로 샜다!', '물에 빠뜨리면 어쩌누!', '눈 크게 뜨고 놓아라!'],
  stake: ['말뚝을 박아라! 둑이 흔들린다!'], firm: ['단단하다! 이제 안 무너진다!'], wob: ['덜 다졌다… 흔들흔들하잖아!'],
};
function dkSay(k) { const a = DK_SAY[k]; DK.say = { s: a[Math.floor(Math.random() * a.length)], t: 1.8 };
  // 호령에 맞춰 놀부·흥부가 움직인다 (시퀀스 초당 6컷)
  if (k === 'start') emote('n', 'n_scold', 1.2); else if (k === 'perfect') { emote('n', 'n_cheer', 1.0); emote('h', 'h_cheer', 1.0); } else if (k === 'good') emote('n', 'n_laugh', 0.9);
  else if (k === 'miss') { emote('n', 'n_scold', 1.0); emote('h', 'h_excuse', 1.0); } else if (k === 'firm') emote('h', 'h_cheer', 1.0); else if (k === 'wob') emote('h', 'h_cry', 1.0); }
// 배경(1920×1080)을 터진 틈 쪽으로 당겨 그린다. 그림 좌표 → 화면 좌표. 틈: 위 y520(왼 640~오 1270), 바닥 y760(왼 760~오 1150)
const DKG = { z: 1.35, fx: 955, fy: 640, top: 520, bot: 760, tl: 640, tr: 1270, bl: 760, br: 1150, near: 800 };
// 좌우로 늘린 배경(21:9, 2026-12-17 아강님 결정): 좌표는 늘리기 전 16:9(1920×1080) 그림 기준 그대로 쓰고, 여기서 늘어난 왼쪽만큼 밀어 준다(wideShift)
const wideShift = im => im && (im === IMG.minibg || im === IMG.evbg) && im.width / im.height > 2.2 ? (im.width - im.height * 16 / 9) / 2 : 0;
function bgView(im, z, fx, fy, syFrac) {
  const W = im ? im.width : 1920, H = im ? im.height : 1080, s = Math.max(VW / W, VH / H) * z, sh = wideShift(im); fx += sh;
  let ox = VW / 2 - fx * s, oy = VH * syFrac - fy * s;
  ox = Math.min(0, Math.max(VW - W * s, ox)); oy = Math.min(0, Math.max(VH - H * s, oy));
  return { s, ox, oy, X: x => ox + (x + sh) * s, Y: y => oy + y * s, draw() { if (im) { ctx.drawImage(im, ox, oy, W * s, H * s); const nm = im === IMG.minibg ? 'minibg' : im === IMG.evbg ? 'evbg' : im === IMG.bg1 ? 'bg1' : im === IMG.bg2 ? 'bg2' : im === IMG.bg3 ? 'bg3' : null; if (nm) BGX.draw(nm, im, ox, oy, s); } else { ctx.fillStyle = '#7fb2e0'; ctx.fillRect(0, 0, VW, VH); } } };
}
const dkEdge = (y) => { const k = (y - DKG.top) / (DKG.bot - DKG.top); return [DKG.tl + (DKG.bl - DKG.tl) * k, DKG.tr + (DKG.br - DKG.tr) * k]; };
const dkRowY = (i) => DKG.bot - (i + 0.5) * (DKG.bot - DKG.top) / DK_GOAL;   // i단 가운데 높이(그림 좌표)
function dikeDrop() {
  if (!DK || DK.end) return;
  if (DK.stake) { DK.stake.taps++; DK.swing = 0.22; sfx('wood', { rate: 0.7 + DK.stake.taps * 0.08 }); cam.shake = 4; if (DK.stake.taps >= DK_STAKE.taps) { DK.stake = null; DK.firm = (DK.firm || 0) + 1; DK.wob = false; sfx('stamp'); dkSay('firm'); } return; }
  const off = Math.abs(DK.x);                    // 가운데에서 벗어난 정도 (-1~1)
  const zone = dikeZone(); // 초록 칸은 높이 쌓을수록 좁아진다 (말뚝을 못 다지면 더 좁다)
  if (off <= zone) { DK.h++; const pf = off <= zone * 0.4; if (pf) DK.perfect++; DK.fly.push({ t: 0, ok: true, row: DK.h - 1, side: 0 }); sfx('wood'); sfx('pour', { vol: 0.6, delay: 0.2 }); dkSay(pf ? 'perfect' : 'good'); }
  else { DK.miss++; DK.flash = 0.3; DK.water = Math.min(1, DK.water + 0.06); DK.fly.push({ t: 0, ok: false, row: DK.h, side: Math.sign(DK.x) || 1 }); sfx('scratch', { vol: 0.5 }); sfx('splash', { vol: 0.6, delay: 0.25 }); dkSay('miss'); }
  if (DK.h >= DK_GOAL) endDike();
  else if (off <= zone && DK.h % DK_STAKE.every === 0) { DK.stake = { taps: 0, t: 0 }; dkSay('stake'); }
}
function endDike() {
  DK.end = true; DK.endT = 0;
  const ok = DK.h >= DK_GOAL;
  DK.stars = !ok ? 0 : (DK.miss <= 1 && DK.perfect >= 4) ? 3 : DK.miss <= 3 ? 2 : 1;
  DK.res = MT.applyMini(M, DK.stars);
  if (ok) { sfx('fanfare'); sfx('jihwaja', { voice: true, delay: 0.5 }); }
  else if (IMG.flood) { DK.flood = 0; sfx('gush'); sfx('scratch', { delay: 0.35 }); sfx('splash', { delay: 0.6 }); sfx('gush', { delay: 0.7 }); sfx('splash', { delay: 1.3, vol: 0.7 }); sfx('gush', { delay: 1.6, vol: 0.7 }); vib([60, 40, 160]); }
  else sfx('scratch');
}
// 가마니 한 개(누운 모습)
function dkSack(x, y, s, face, alpha = 1) { if (IMG.ic_gamani) spr('ic_gamani', x, y, s, face, { rot: Math.PI / 2 * face, sx: 0.62, anchorY: 0.5, alpha }); else rrect(x - 30, y - 14, 60, 28, 10, '#c9a066', '#6b4a2b', 2); }
// 둑을 다 못 쌓으면: 물이 넘쳐 둑이 무너지는 영상 — 시퀀스 12컷(4×3 한 장, 초당 6컷), 다 흐르면 마지막 컷 위에 결과 (12-16 아강님, 제작지침 19-46)
const FLOOD = { cols: 4, rows: 3, n: 12, fps: 6, hold: 1.2 }, FLOOD_T = FLOOD.n / FLOOD.fps + FLOOD.hold;
function drawFlood(dt) {
  DK.flood += dt; const im = IMG.flood, t = DK.flood, fw = im.width / FLOOD.cols, fh = im.height / FLOOD.rows, i = Math.min(FLOOD.n - 1, Math.floor(t * FLOOD.fps));
  const s = Math.max(VW / fw, VH / fh) * 1.02, sway = i === FLOOD.n - 1 ? Math.sin(t * 2.2) * 5 : 0, q = i >= 3 && i < 10 ? (Math.random() - 0.5) * 8 : 0;
  const ox = (VW - fw * s) / 2 + q, pan = Math.min(1, Math.max(0, (t - 0.45) / 0.5)), oy = (VH - fh * s) * (0.02 + 0.43 * pan * pan * (3 - 2 * pan)) + sway + q * 0.5;
  ctx.drawImage(im, (i % FLOOD.cols) * fw + 1, Math.floor(i / FLOOD.cols) * fh + 1, fw - 2, fh - 2, ox, oy, fw * s, fh * s);
  if (t >= FLOOD_T) return;
  // 두 형제: 둑 위에서 놀라다가 물이 덮치면 허리까지 잠겨 동동 떠다닌다
  const swim = i >= 10, X = x => ox + x * s, Y = y => oy + y * s, cs = (swim ? 0.44 : 0.3) * s;   // 카메라는 위에서 시작해 둑이 무너질 때 아래로 내려온다
  const at = (name, x, y, dir, ph) => { if (!swim) { spr(name, X(x), Y(y), cs, dir); return; }
    const wy = Y(330) + Math.sin(t * 7 + ph) * 9; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, wy); ctx.clip(); spr(name, X(x), wy + 150 * cs, cs, dir, { rot: Math.sin(t * 5 + ph) * 0.12 }); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255,244,224,.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(X(x), wy, 190 * cs, 24 * cs, 0, 0, 6.283); ctx.stroke(); ctx.restore(); };
  at(seqKey('n_shock', t), swim ? 260 : 60, 148, 1, 0); at(seqKey('h_cry', t), swim ? 610 : 842, 148, -1, 2);
  txt(i < 3 ? '물이 넘친다!' : swim ? '둥둥… 논이 다 잠겼다' : '둑이 무너진다!', VW / 2, 96, { size: 72, color: '#fff3c4', stroke: '#5b2a10', sw: 12 });
  if (t > 0.8) UIB.push({ x: 0, y: 0, w: VW, h: VH, onTap: () => { if (DK && DK.flood < FLOOD_T) DK.flood = FLOOD_T; } });
}
function drawDike(dt) {
  if (DK.flood != null) { drawFlood(dt); if (DK.flood >= FLOOD_T) drawDikeEnd(dt); return; }
  const V = bgView(IMG.minibg || IMG.bg2, DKG.z, DKG.fx, DKG.fy, 0.55); V.draw();
  const sackS = 0.29 * V.s / 0.9;           // 누운 가마니 길이 ≈ 그림 70
  if (!DK.end) {
    DK.t += dt; DK.flash = Math.max(0, DK.flash - dt); DK.swing = Math.max(0, DK.swing - dt);
    if (DK.stake) { DK.stake.t += dt; if (DK.stake.t > DK_STAKE.time) { DK.stake = null; DK.wob = true; sfx('boing', { vol: 0.5 }); dkSay('wob'); } }
    const sp = DK.stake ? 0 : 1.5 + DK.h * 0.22; DK.x += DK.dir * sp * dt; if (DK.x > 1) { DK.x = 1; DK.dir = -1; } if (DK.x < -1) { DK.x = -1; DK.dir = 1; }
    DK.water = Math.min(1, DK.water + dt / DK_TIME);
    if (DK.water >= 1) endDike();
  }
  if (DK.say) DK.say.t -= dt;
  // 이쪽 논에 차오르는 물 (다 차면 둑 높이까지)
  const nearY = V.Y(DKG.near), wy = nearY - DK.water * (nearY - V.Y(DKG.top + 10));
  ctx.fillStyle = 'rgba(80,130,190,.42)'; ctx.fillRect(0, wy, VW, VH - wy);
  ctx.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 14; i++) ctx.fillRect((i * 151 + (DK.t * 50) % 151) % VW, wy + 3 + (i % 3) * 6, 54, 3);
  // 틈으로 쏟아지는 물줄기: 쌓은 단 위로만 흐른다 (다 쌓으면 멈춤)
  const topRow = DKG.bot - DK.h * (DKG.bot - DKG.top) / DK_GOAL, farY = DKG.top + 30;
  if (topRow > farY + 2) {
    const [l0, r0] = dkEdge(farY), [l1, r1] = dkEdge(topRow);
    ctx.save(); ctx.beginPath(); ctx.moveTo(V.X(l0 + 18), V.Y(farY)); ctx.lineTo(V.X(r0 - 18), V.Y(farY)); ctx.lineTo(V.X(r1 - 10), V.Y(topRow)); ctx.lineTo(V.X(l1 + 10), V.Y(topRow)); ctx.closePath();
    const g = ctx.createLinearGradient(0, V.Y(farY), 0, V.Y(topRow)); g.addColorStop(0, 'rgba(150,185,215,.55)'); g.addColorStop(1, 'rgba(220,235,245,.8)'); ctx.fillStyle = g; ctx.fill(); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) { const x = V.X(l0 + (r0 - l0) * (i + 0.5) / 16), y0 = V.Y(farY) + ((DK.t * 260 + i * 37) % 60) - 30; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + 2, y0 + 26); ctx.stroke(); }
    ctx.restore();
    // 물보라
    const fy = V.Y(topRow); ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 10; i++) { const x = V.X(l1 + 14 + (r1 - l1 - 28) * ((i * 0.37 + DK.t * 0.9) % 1)); ctx.beginPath(); ctx.arc(x, fy - 4 - Math.abs(Math.sin(DK.t * 9 + i)) * 12, 5 + (i % 3) * 2, 0, 6.283); ctx.fill(); }
  }
  // 쌓은 가마니 (아래부터, 단마다 엇갈려)
  for (let i = 0; i < DK.h; i++) {
    const fl = DK.fly.find(f => f.ok && f.row === i && f.t < 0.3); if (fl) continue;   // 날아가는 중인 단은 닿은 뒤에 그린다
    const y = dkRowY(i), [l, r] = dkEdge(y), len = 70, n = Math.max(3, Math.floor((r - l - 10) / (len * 0.84)));
    const w = n * len * 0.84, x0 = (l + r) / 2 - w / 2 + len * 0.42 + (i % 2 ? len * 0.2 : -len * 0.2);
    for (let j = 0; j < n; j++) dkSack(V.X(x0 + j * len * 0.84), V.Y(y), sackS, (i + j) % 2 ? -1 : 1, DK.wob && i === DK.h - 1 ? 0.85 : 1);
  }
  // 다진 말뚝 (3단마다 양쪽)
  if (IMG.ic_malttuk) for (let k = 0; k < (DK.firm || 0); k++) { const y = dkRowY((k + 1) * DK_STAKE.every - 1), [l, r] = dkEdge(y); spr('ic_malttuk', V.X(l + 16), V.Y(y) + 22 * V.s, 0.3 * V.s / 0.9, 1); spr('ic_malttuk', V.X(r - 16), V.Y(y) + 22 * V.s, 0.3 * V.s / 0.9, -1); }
  // 놀부(왼쪽 둑) · 흥부(오른쪽 둑)
  const nx = V.X(420), ny = V.Y(560), hx = V.X(1300), hy = V.Y(640), cs = 0.52 * V.s / 0.9;
  shadow(nx, ny, 70); { const nq = emoteFrame('n', 10); if (nq) spr(nq, nx, ny, cs * 0.95, 1); else spr(IMG.mg_n_fan ? 'mg_n_fan' : 'n_coins', nx, ny + (DK.say && DK.say.t > 1.4 ? -Math.abs(Math.sin(DK.t * 18)) * 6 : 0), cs, 1); }
  shadow(hx, hy, 70);
  if (DK.stake && IMG.mg_h_mallet) spr('mg_h_mallet', hx - 10, hy, cs, 1, { rot: DK.swing > 0 ? 0.12 : 0, sy: DK.swing > 0 ? 0.94 : 1 });
  else { const hq = emoteFrame('h', 10); if (hq) spr(hq, hx, hy, cs * 0.95, -1); else spr(IMG.mg_h_lift ? 'mg_h_lift' : 'h_carry1', hx, hy + Math.sin(DK.t * 6) * 3, cs, -1, { rot: DK.fly.some(f => f.t < 0.15) ? -0.12 : 0 }); }
  // 날아가는 가마니: 흥부 품에서 틈으로 (빗나가면 물에 풍덩)
  for (let i = DK.fly.length - 1; i >= 0; i--) {
    const f = DK.fly[i]; f.t += dt;
    const k = Math.min(1, f.t / 0.3), sx = hx - 70 * V.s, sy = hy - 150 * V.s;
    if (f.ok) { const ty = V.Y(dkRowY(f.row)), tx = V.X((DKG.tl + DKG.tr) / 2); const x = sx + (tx - sx) * k, y = sy + (ty - sy) * k - Math.sin(k * 3.14) * 80; if (k < 1) dkSack(x, y, sackS * 1.15, 1); else if (f.t > 0.3 && !f.popped) { f.popped = true; cam.shake = 3; } }
    else { const tx = V.X(f.side > 0 ? DKG.tr + 60 : DKG.tl - 60), ty = V.Y(DKG.near + 40); const x = sx + (tx - sx) * k, y = sy + (ty - sy) * k - Math.sin(k * 3.14) * 90; if (k < 1) dkSack(x, y, sackS * 1.15, 1, 0.9); else if (f.t < 0.7) { ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let j = 0; j < 7; j++) { ctx.beginPath(); ctx.arc(tx + Math.cos(j) * (f.t - 0.3) * 120, ty - Math.abs(Math.sin(j * 2)) * (f.t - 0.3) * 160, 6, 0, 6.283); ctx.fill(); } } }
    if (f.t > 0.8) DK.fly.splice(i, 1);
  }
  // 둑 높이 줄 (여기까지)
  const gy = V.Y(DKG.top), [gl, gr] = dkEdge(DKG.top);
  ctx.save(); ctx.setLineDash([12, 8]); ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(V.X(gl) - 20, gy); ctx.lineTo(V.X(gr) + 20, gy); ctx.stroke(); ctx.restore();
  // 놀부 말풍선
  if (DK.say && DK.say.t > 0 && !DK.end) {
    const s = DK.say.s, w = jw(s, FS.label) + 36, bx = Math.min(VW / 2 - 60, nx + 70), by = 238;   // 위쪽 타이밍 막대 아래
    ctx.save(); ctx.globalAlpha = Math.min(1, DK.say.t * 3); rrect(bx, by, w, 50, 18, 'rgba(255,250,240,.96)', UI.ink, 3);
    ctx.beginPath(); ctx.moveTo(bx + 2, by + 18); ctx.lineTo(bx + 2, by + 38); ctx.lineTo(bx - 22, by + 34); ctx.closePath(); ctx.fillStyle = 'rgba(255,250,240,.96)'; ctx.fill();
    jtxt(s, bx + w / 2, by + 26, { size: FS.label, color: UI.ink, align: 'center' }); ctx.restore();
  }
  if (!DK.end) {
    // 왼쪽 세로 막대: 이쪽 논 물 높이 · 오른쪽 세로 막대: 쌓은 단 (목표 그림 mg03의 배치)
    const gx0 = 22, gy0 = 110, gh = EYE_BOTTOM - gy0 - 44;   // 엄지가 놓이는 아래쪽을 비운다
    rrect(gx0, gy0, 48, gh, 24, 'rgba(244,234,213,.92)', UI.ink, 3);
    const wf = DK.water; rrect(gx0 + 7, gy0 + 7 + (gh - 14) * (1 - wf), 34, (gh - 14) * wf, 17, wf > 0.75 ? UI.red : '#4F86C6', null);
    jtxt('물', gx0 + 24, gy0 + gh + 22, { size: FS.label, color: '#FFFFFF', align: 'center' });
    const rx0 = VW - 70, ch = (gh - 14) / DK_GOAL;
    rrect(rx0, gy0, 48, gh, 14, 'rgba(244,234,213,.92)', UI.ink, 3);
    for (let i = 0; i < DK_GOAL; i++) rrect(rx0 + 7, gy0 + 7 + (DK_GOAL - 1 - i) * ch + 2, 34, ch - 4, 6, i < DK.h ? '#D9A93A' : 'rgba(42,28,18,.12)', null);
    jtxt('둑', rx0 + 24, gy0 + gh + 22, { size: FS.label, color: '#FFFFFF', align: 'center' });
    // 타이밍 막대: 지금 할 일 줄 바로 아래(화면 위쪽) — 화면 어디를 눌러도 손가락에 가리지 않는다 (12-16 아강님 요청, 19-45)
    const zone = dikeZone(), span = Math.min(300, hx - 96 * V.s - VW / 2), mx = VW / 2, my = 172, bh = 44;
    watch('논둑 쌓기 물 · 둑 막대', gy0, gh); if (!DK.stake) {
    if (IMG.ic_gamani) { rrect(mx - span - 80, my - 10, 64, 64, 32, 'rgba(244,234,213,.95)', UI.ink, 3); spr('ic_gamani', mx - span - 48, my + 47, 0.22, 1); }
    rrect(mx - span, my, span * 2, bh, bh / 2, 'rgba(42,28,18,.8)', '#E9C27A', 3);
    rrect(mx - span * zone, my + 4, span * zone * 2, bh - 8, 18, '#5FBF4A', null);
    rrect(mx - span * zone * 0.4, my + 4, span * zone * 0.8, bh - 8, 18, '#B6F59A', null);
    const kx = mx + DK.x * span; rrect(kx - 8, my - 8, 16, bh + 16, 8, DK.flash > 0 ? UI.red : '#FFFFFF', UI.ink, 3); watch('논둑 쌓기 타이밍 막대', my - 8, bh + 16); }
    topBar3([{ text: `빗나감 ${DK.miss}`, size: 21 }], [hudBadge('논둑 쌓기'), { text: `${DK.h}/${DK_GOAL}단`, size: 21 }, hudBar(DK.h / DK_GOAL, 120)], null);   // 목표는 칸이 아니라 글과 막대 (19-15)
    pauseBtn(() => goScene('menu'), 'close');
    if (DK.stake) {
      const k = DK.stake.taps / DK_STAKE.taps, tl = 1 - DK.stake.t / DK_STAKE.time, pw = 420, px0 = VW / 2 - pw / 2, py0 = 156;
      coachLine('화면을 빠르게 누르세요 · 말뚝 박기', 'tap', true);
      watch('말뚝 박기 판', py0, 74); rrect(px0, py0, pw, 74, 20, 'rgba(42,28,18,.84)', '#E9C27A', 3);
      jtxt(`${DK.stake.taps}/${DK_STAKE.taps}`, px0 + 24, py0 + 26, { size: FS.body, color: '#FFE27A' });
      rrect(px0 + 90, py0 + 14, pw - 110, 24, 12, 'rgba(255,255,255,.15)', null); if (k > 0) rrect(px0 + 90, py0 + 14, (pw - 110) * k, 24, 12, '#FFD36B', null);
      rrect(px0 + 90, py0 + 48, pw - 110, 10, 5, 'rgba(255,255,255,.12)', null); rrect(px0 + 90, py0 + 48, (pw - 110) * Math.max(0, tl), 10, 5, tl < 0.35 ? '#FF8A70' : '#8EC9FF', null);
    } else coachLine('하얀 표시가 초록 칸에 오면 톡!', 'tap');
    UIB.push({ x: 0, y: 130, w: VW, h: VH - 130, onTap: dikeDrop });
  } else drawDikeEnd(dt);
}
function drawDikeEnd(dt) {
    DK.endT += dt; ctx.fillStyle = 'rgba(25,14,6,.6)'; ctx.fillRect(0, 0, VW, VH);
    const ok = DK.stars > 0;
    spr(seqKey(ok ? 'h_cheer' : 'h_cry', DK.endT), 190, VH - 20, 0.85, 1); spr(seqKey(ok ? 'n_cheer' : 'n_shock', DK.endT + 0.5), VW - 190, VH - 20, 0.8, -1);
    txt(ok ? '논둑 완성!' : '둑이 무너졌어요…', VW / 2, 110, { size: 60, color: '#fff3c4', stroke: '#5b2a10', sw: 12 });
    for (let i = 0; i < 3; i++) { const on = i < DK.stars, kk = Math.min(1, Math.max(0, DK.endT * 2.5 - i * 0.5)); txt('★', VW / 2 + (i - 1) * 120, 260, { size: 110 * (0.5 + 0.5 * kk), color: on ? '#ffd23f' : 'rgba(255,255,255,.25)', sw: 8 }); }
    jtxt(`쌓은 높이 ${DK.h}/${DK_GOAL}단 · 딱 맞춘 가마니 ${DK.perfect}개 · 빗나감 ${DK.miss}번`, VW / 2, 370, { size: FS.body, color: '#FFFFFF', align: 'center' });
    let ly = 418;
    if (ok && DK.res.opened) { txt(`다음 편 「${DK.res.opened.name}」가 열렸다!`, VW / 2, ly, { size: 36, color: '#a6ff8f' }); ly += 46; }
    if (ok && DK.res.reward && DK.res.reward.coins) { jtxt(`흥부 몫 +${yang(DK.res.reward.coins)}`, VW / 2, ly, { size: FS.body, color: '#FFE27A', align: 'center' }); ly += 44; }
    // 배움 한 줄 (절기의 뜻)
    rrect(VW / 2 - 400, ly + 4, 800, 64, 18, 'rgba(244,234,213,.95)', UI.ink, 3);
    jtxt('우수에는 얼음 녹은 물이 불어나요. 미리 논둑을 쌓아야', VW / 2, ly + 24, { size: FS.label, color: UI.ink, align: 'center' });
    jtxt('봄에 논에 물을 가둬 모를 심을 수 있어요.', VW / 2, ly + 50, { size: FS.label, color: UI.ink, align: 'center' });
    if (DK.endT > 1) {
      button(VW / 2 - 330, VH - 120, 300, 84, '다시 쌓기', startDike, { fill: '#3f7d3a', size: 34 });
      button(VW / 2 + 30, VH - 120, 300, 84, '메뉴로', () => goScene('menu'), { fill: '#5b4330', size: 34 });
    }
}

// 판 시작 전 보따리 (1칸: NUM.bagSlots)
// ---------- 판 밖 화면 공통 (2026-12-15 다시 짬, 제작지침 19-34): 글자는 그릴 크기로 재서 칸 안에 넣는다 ----------
// 칸 너비에 맞춰 줄을 나눈다. 낱말이 길면 글자 단위로 자르고, 줄 수를 넘으면 …으로 줄인다
function linesOf(s, maxW, size, maxLines = 2) {
  const out = []; let line = '';
  const push = w => { const t = line ? line + ' ' + w : w; if (jw(t, size) <= maxW) { line = t; return; } if (line) { out.push(line); line = ''; } if (jw(w, size) <= maxW) { line = w; return; } for (const ch of w) { if (jw(line + ch, size) > maxW) { out.push(line); line = ch; } else line += ch; } };
  String(s).split(' ').forEach(push); if (line) out.push(line);
  if (out.length > maxLines) { let l = out[maxLines - 1]; while (l && jw(l + '…', size) > maxW) l = l.slice(0, -1); out.length = maxLines; out[maxLines - 1] = l + '…'; }
  return out;
}
function jwrap(s, x, y, maxW, { size = FS.label, lh = 30, max = 2, align = 'left', color = UI.ink } = {}) { const L = linesOf(s, maxW, size, max); L.forEach((t, i) => jtxt(t, x, y + i * lh, { size, color, align })); return L.length; }
function paper(x, y, w, h, { on = false, r = 16 } = {}) { rrect(x, y + 4, w, h, r, 'rgba(42,28,18,.35)', null); rrect(x, y, w, h, r, UI.paper, on ? UI.red : UI.ink, on ? 4 : 2.5); }
// 위 띠: 왼쪽 제목(붓글씨) · 오른쪽 두 주머니와 떡 · 돌아가기. 모든 판 밖 화면이 같은 자리
function topBar(title = '', back = 'menu', onBack = null) {
  const backLabel = back === 'main' ? '마을 지도' : '돌아가기';
  const now = Date.now(), left = MT.tickTtoek(M, now), cap = MT.ttoekCap(M, now); MT.tickLiving(M, now);
  const bw = jw(`◀ ${backLabel}`, FS.label) + 44, bx = VW - 24 - bw;
  pillBox(bx, 20, bw, 56); jtxt(`◀ ${backLabel}`, bx + bw / 2, 49, { size: FS.label, align: 'center' });
  UIB.push({ x: bx - 6, y: 10, w: bw + 12, h: 76, onTap: onBack || (() => goScene(back)) });
  const mm = Math.floor(left / 60000), ss = Math.floor(left / 1000) % 60;
  const items = [...purseItems('f_heung', M.coins), hudSep, { icon: 'f_nolbu', n: won(M.nolbu || 0) }, hudSep, { icon: 'it_jipsin', n: jipsinText().replace('짚신 ', '') }];
  const w = hudGroupW(items), x = bx - 14 - w; hudGroup(items, x);
  if (title) { let sz = 48; const room = x - 24 - 20; if (bwidth(title, fsz(sz)) + 44 > room) sz = 36; const tw = bwidth(title, fsz(sz)) + 44; pillBox(24, 20, tw, 56); brush(title, 24 + tw / 2, 50, { size: sz }); }
}
// 자리 나누기: 한 줄에 몇 칸, 몇 쪽
function grid(list, top, bottom, minW, cardH, draw, { gap = 14, maxCols = 5 } = {}) {
  const per = Math.max(2, Math.min(maxCols, Math.floor((VW - 48 + gap) / (minW + gap)))), rows = Math.max(1, Math.floor((bottom - top + gap) / (cardH + gap)));
  const pageN = per * rows, pages = Math.max(1, Math.ceil(list.length / pageN)); shopPage = Math.min(shopPage, pages - 1);
  const w = (VW - 48 - gap * (per - 1)) / per;
  list.slice(shopPage * pageN, shopPage * pageN + pageN).forEach((it, i) => draw(it, 24 + (i % per) * (w + gap), top + Math.floor(i / per) * (cardH + gap), w, cardH));
  return pages;
}
function pager(pages, y = 98) {   // 쪽 넘기기: 오른쪽 위, 갈래 단추와 같은 줄
  if (pages < 2) return;
  button(VW - 24 - 72, y, 72, 52, '▶', () => { shopPage = (shopPage + 1) % pages; }); jtxt(`${shopPage + 1}/${pages}`, VW - 24 - 72 - 40, y + 27, { size: FS.label, align: 'center', color: '#FFFFFF' });
  button(VW - 24 - 72 * 2 - 80, y, 72, 52, '◀', () => { shopPage = (shopPage + pages - 1) % pages; });
}
// ── 글자보다 그림(제작지침 19-62): 누구 주머니인지는 얼굴로, 값과 재료는 단추 안의 그림으로, 효과는 그림 + 짧은 말로 ──
function makeFaces() {   // 얼굴 동그라미: 놀부 · 흥부 · 도깨비 (있는 그림에서 얼굴만 오린다)
  for (const [id, src, cx, cy, r, bg] of [['f_nolbu', 'n_coins', 86, 62, 66, '#CFE3C4'], ['f_heung', 'h_excuse', 122, 74, 66, '#EBD9B4'], ['f_dok', 'd_laugh', 134, 66, 72, '#F0C9B4']]) {
    const im = IMG[src]; if (!im || IMG[id]) continue;
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.save(); g.beginPath(); g.arc(64, 64, 60, 0, 6.2832); g.clip(); g.fillStyle = bg; g.fillRect(0, 0, 128, 128); g.drawImage(im, cx - r, cy - r, r * 2, r * 2, 2, 2, 124, 124); g.restore();
    g.beginPath(); g.arc(64, 64, 60, 0, 6.2832); g.lineWidth = 5; g.strokeStyle = UI.ink; g.stroke(); IMG[id] = c;
  }
}
// ── 기호(제작지침 19-64): 잠긴 것은 어디서나 자물쇠 하나로, 단추와 이름은 글로 ──
function sym(k, x, y, s = 36, c = UI.ink) {
  const u = s / 36; ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = 3.6; ctx.lineCap = ctx.lineJoin = 'round'; const L = (...a) => { ctx.beginPath(); for (let i = 0; i < a.length; i += 2) i ? ctx.lineTo(a[i], a[i + 1]) : ctx.moveTo(a[0], a[1]); ctx.stroke(); }, C = (a, b, q, f) => { ctx.beginPath(); ctx.arc(a, b, q, 0, 6.2832); f ? ctx.fill() : ctx.stroke(); };
  if (k === 'lock') { ctx.beginPath(); ctx.arc(0, -4, 7.5, Math.PI, 0); ctx.lineTo(7.5, 0); ctx.moveTo(-7.5, 0); ctx.lineTo(-7.5, -4); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-12, -1, 24, 17, 4); ctx.fill(); ctx.fillStyle = c === '#FFFFFF' ? UI.ink : UI.paper; ctx.beginPath(); ctx.arc(0, 6, 2.8, 0, 7); ctx.fill(); ctx.fillRect(-1.3, 6, 2.6, 6); }
  else if (k === 'back') { L(12, 0, -12, 0); L(-3, -10, -13, 0, -3, 10); }
  else if (k === 'play') { ctx.beginPath(); ctx.moveTo(-9, -13); ctx.lineTo(14, 0); ctx.lineTo(-9, 13); ctx.closePath(); ctx.fill(); }
  else if (k === 'left') { ctx.beginPath(); ctx.moveTo(9, -12); ctx.lineTo(-13, 0); ctx.lineTo(9, 12); ctx.closePath(); ctx.fill(); }
  else if (k === 'x') { L(-9, -9, 9, 9); L(9, -9, -9, 9); }
  else if (k === 'ok') L(-12, 1, -3, 10, 13, -9);
  else if (k === 'plus') { L(-12, 0, 12, 0); L(0, -12, 0, 12); }
  else if (k === 'retry') { ctx.beginPath(); ctx.arc(0, 0, 11.5, -0.5, 4.5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(4, -17); ctx.lineTo(-7, -11); ctx.lineTo(3, -4); ctx.closePath(); ctx.fill(); }
  else if (k === 'home') { L(-14, 0, 0, -13, 14, 0); ctx.beginPath(); ctx.moveTo(-10, -1); ctx.lineTo(-10, 13); ctx.lineTo(10, 13); ctx.lineTo(10, -1); ctx.stroke(); ctx.fillRect(-3.5, 4, 7, 9); }
  else if (k === 'map') { L(-13, -9, -4, -12, 4, -8, 13, -11, 13, 9, 4, 12, -4, 8, -13, 11, -13, -9); L(-4, -12, -4, 8); L(4, -8, 4, 12); }
  else if (k === 'gear') { for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4); ctx.fillRect(-2.8, -15, 5.6, 7); ctx.restore(); } ctx.lineWidth = 6; C(0, 0, 8); }
  else if (k === 'tap') { const b = Math.sin(performance.now() / 110) * 3; ctx.lineWidth = 2.6; for (const a of [-2.5, -1.57, -0.64]) { ctx.beginPath(); ctx.moveTo(-3 + Math.cos(a) * 8, -8 + Math.sin(a) * 8); ctx.lineTo(-3 + Math.cos(a) * 12, -8 + Math.sin(a) * 12); ctx.stroke(); } ctx.translate(0, b); ctx.beginPath(); ctx.roundRect(-6, -8, 6.5, 19, 3.2); ctx.fill(); ctx.beginPath(); ctx.roundRect(-6, 1, 19, 15, 6); ctx.fill(); ctx.beginPath(); ctx.ellipse(-7, 8, 3.2, 6.5, -0.6, 0, 7); ctx.fill(); }
  else if (k === 'jump') { ctx.beginPath(); ctx.moveTo(-13, 10); ctx.quadraticCurveTo(-4, -15, 10, -3); ctx.stroke(); L(10, -14, 11, -2, -1, -1); }
  else if (k === 'sound' || k === 'mute') { ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(-8, -5); ctx.lineTo(0, -12); ctx.lineTo(0, 12); ctx.lineTo(-8, 5); ctx.lineTo(-14, 5); ctx.closePath(); ctx.fill(); if (k === 'mute') { L(6, -5, 14, 5); L(14, -5, 6, 5); } else { ctx.beginPath(); ctx.arc(1, 0, 8, -0.8, 0.8); ctx.stroke(); ctx.beginPath(); ctx.arc(1, 0, 14, -0.8, 0.8); ctx.stroke(); } }
  else if (k === 'help') { jtxt('?', 0, 1, { size: 36, color: c, align: 'center' }); }
  else if (k === 'info') { C(0, -10, 3, 1); L(0, -2, 0, 12); }
  else if (k === 'list') { for (const y of [-9, 0, 9]) { C(-11, y, 2.6, 1); L(-3, y, 13, y); } }
  else if (k === 'clock') { C(0, 1, 12); L(0, -6, 0, 1, 5, 5); }
  else if (k === 'sun') { C(0, 0, 6.5, 1); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; L(Math.cos(a) * 10.5, Math.sin(a) * 10.5, Math.cos(a) * 14.5, Math.sin(a) * 14.5); } }
  else if (k === 'noad') { ctx.lineWidth = 2.8; ctx.strokeRect(-14, -10, 28, 19); ctx.beginPath(); ctx.moveTo(-3, -5); ctx.lineTo(6, 0); ctx.lineTo(-3, 5); ctx.fill(); ctx.strokeStyle = UI.red; ctx.lineWidth = 3.6; L(-15, 13, 15, -14); }
  else if (k === 'ad') { ctx.lineWidth = 2.8; ctx.strokeRect(-14, -10, 28, 19); ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(7, 0); ctx.lineTo(-4, 6); ctx.fill(); }
  else if (k === 'pen') { L(-11, 11, -8, 3, 7, -12, 12, -7, -3, 8, -11, 11); }
  else if (k === 'thief') { ctx.lineWidth = 2.6; C(0, 0, 14); ctx.beginPath(); ctx.arc(0, 0, 14, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.roundRect(-16, -4, 32, 10, 4); ctx.fill(); ctx.fillStyle = UI.paper; C(-5.5, 1, 2.8, 1); C(5.5, 1, 2.8, 1); }
  else if (k === 'warn') { ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(15, 12); ctx.lineTo(-15, 12); ctx.closePath(); ctx.stroke(); L(0, -4, 0, 3); C(0, 8, 1.6, 1); }
  else if (k === 'star') jtxt('★', 0, 1, { size: 36, color: c, align: 'center' });
  else if (k === 'pause') { ctx.fillRect(-9, -12, 6.5, 24); ctx.fillRect(3, -12, 6.5, 24); }
  else if (k === 'find') { C(-3, -3, 9.5); L(4, 4, 13, 13); }
  else if (k === 'right') { L(-12, 0, 12, 0); L(3, -10, 13, 0, 3, 10); }
  else if (k === 'arrL') { L(12, 0, -12, 0); L(-3, -10, -13, 0, -3, 10); }
  ctx.restore();
}
function lockAt(x, y, r = 20) { rrect(x - r, y - r, r * 2, r * 2, r, UI.paper, UI.ink, 2.2); sym('lock', x, y - r * 0.06, r * 1.15); }   // 한지 동그라미에 자물쇠 — 잠긴 것의 단 하나뿐인 표시
function roundSym(x, y, k, onTap, { r = 28, fill = UI.paper, ic = null } = {}) { rrect(x - r, y - r, r * 2, r * 2, r, fill, UI.ink, 2); if (ic) iconAt(ic, x, y, r * 1.45); else sym(k, x, y, r * 1.1, fill === UI.red ? '#FFFFFF' : UI.ink); if (onTap) UIB.push({ x: x - r - 6, y: y - r - 6, w: r * 2 + 12, h: r * 2 + 12, onTap }); }
// 단추는 글로 쓴다(2026-12-18 아강님: 글자로 되돌림). 화살표와 연필만 기호
const SYMS = { '✎': ['pen'], '▶': ['play'], '◀': ['left'] };
const partFs = s => s >= 72 ? FS.big : s >= 58 ? FS.head : FS.label;   // 그림이 크면 숫자도 크게
const partW = (p, s) => (p.ic || p.sy ? s + (p.t != null ? 6 : 0) : 0) + (p.t != null ? jw(String(p.t), partFs(s)) : 0);
function parts(list, x, y, { size = 36, gap = 16, color = UI.ink } = {}) { for (const p of list) { if (p.ic) iconAt(p.ic, x + size / 2, y, size); else if (p.sy) sym(p.sy, x + size / 2, y, size * 0.92, p.bad ? UI.red : color); if (p.t != null) jtxt(String(p.t), x + (p.ic || p.sy ? size + 6 : 0), y + 1, { size: partFs(size), color: p.bad ? UI.red : color }); x += partW(p, size) + gap; } }
function picBtn(x, y, w, h, list, onTap, { dim = false, fill = UI.paper } = {}) {   // 그림 단추
  let size = Math.min(h > 90 ? 60 : 40, h - 14), gap = 14; const wide = () => list.reduce((a, p) => a + partW(p, size), 0) + gap * (list.length - 1); if (wide() > w - 20) { gap = 6; size = Math.max(22, size - Math.ceil((wide() - (w - 20)) / Math.max(1, list.filter(p => p.ic || p.sy).length))); } const tw = wide();
  if (dim) fill = '#D8CBB0';   // 잠김: 흐린 한지 + 모서리 자물쇠
  rrect(x, y + 4, w, h, 16, 'rgba(42,28,18,.35)', null); rrect(x, y, w, h, 16, fill, UI.ink, 2.5); ctx.save(); if (dim) ctx.globalAlpha = 0.6;
  parts(list, x + (w - tw) / 2, y + h / 2, { size, gap, color: fill === UI.red ? '#FFFFFF' : UI.ink }); ctx.restore(); if (dim) lockAt(x + w - 6, y + 1, 15); UIB.push({ x, y, w, h, onTap });
}
const costParts = cost => Object.entries(cost).map(([k, v]) => ({ ic: k === 'coins' ? 'f_heung' : k === 'hanji' ? 'ic_hanji' : MAT_ICON[k], t: v, bad: (k === 'coins' ? M.coins : M.mat[k] || 0) < v }));
// 놀이 아이템 효과: [그림, 짧은 말]. 그림 — 짚신: 걸음 · 도깨비/흥부 얼굴: 누가 어떻게 되나 · 일감: 일 · 엽전: 돈
const FX_WALK = 'it_jipsin', FX = {
  jipsin: ['f_nolbu', '한 판에 1켤레'], ggultteok: [FX_WALK, '8초 +30%'], pat: ['f_dok', '모두 펑!'], che: ['f_dok', '6초 멈춤'], bujeok: ['f_dok', '잡혀도 이어 하기'],
  ssukbul: [null, '모기 떼 막기'], ssukbulw: [null, '눈바람 막기'], hwaroo: [null, '추위 막기'], hwatbul: ['i_paper', '두드리기 −1'],   // 12-26 아강님: 카드에서 설명이 잘리던 것
  nureongi: [null, '도둑 막기'], piri: ['f_heung', '3초 멈춤'], bokjori: ['i_coin', '+10%'], dorong: [FX_WALK, '물길도 +20%'], shovel: ['i_paper', '두드리기 −2'], sack: ['i_paper', '바로 메움'],
  jong: ['i_paper', '두드리기 −3'], chae: ['i_coin', '개구리 9닢'], kkolb: [FX_WALK, '걸음 +40%'], songb: ['i_paper', '일 +75%'], beotim: ['i_paper', '두드리기 −2'], kkotb: [FX_WALK, '걸음 +44%'], mulji: [FX_WALK, '걸음 +40%'], mituri: [FX_WALK, '걸음 +10%'],
  muk: ['f_dok', '5초 멈춤'], seed: ['i_gold', '금은보화!'] };
function fxOf(it) { const f = FX[it.id] || (/걸음 \+40%/.test(it.desc) ? [FX_WALK, '걸음 +40%'] : /두드리기 −2번/.test(it.desc) ? ['i_paper', '두드리기 −2'] : [null, it.desc]); return f; }
const fxLate = it => it.locked || ((it.id === 'pat' || it.id === 'bujeok') && !MT.dokItemOk(M, it.id));   // 잠긴 아이템(누렁이 간식, 도둑이 생길 때까지)도 자물쇠   // 아직 그 계절이 아님 → 자물쇠
function itemFace(x, y, w, it, mid) {   // 카드 속: 큰 그림 · 이름 · 효과
  iconAt(it.icon, x + 76, y + mid, 116); jtxt(linesOf(it.name, w - 160, FS.body, 1)[0], x + 146, y + mid - 26, { size: FS.body });
  const [ic, t] = fxOf(it); parts([{ ic: ic || undefined, t: linesOf(t, w - 200, FS.label, 1)[0] }], x + 146, y + mid + 24, { size: 40, color: UI.muted }); if (fxLate(it)) lockAt(x + 118, y + mid + 42, 20);
}
// 편 화면: 왼쪽 편 카드, 오른쪽 놀이 셋(해냈는지도 여기서 보인다), 아래 작은 단추 셋
function drawMenu() {
  cover(IMG.start); ctx.fillStyle = 'rgba(25,14,6,.55)'; ctx.fillRect(0, 0, VW, VH);
  topBar(EP.title, 'main');
  const E = MT.curEp(M), EM = MT.epMeta(M.cur), ev = MT.eventInfo(M), need = EM.need;
  const cx = 24, cy = 100, cw = Math.round(Math.min(640, VW * 0.4)), chh = 596;
  paper(cx, cy, cw, chh, { r: 22 });
  const tw = cw - 32, th = Math.min(chh - 225, Math.round(tw * 0.72)), card = IMG[EP.card];
  if (card) { ctx.save(); ctx.beginPath(); ctx.roundRect(cx + 16, cy + 16, tw, th, 14); ctx.clip(); const sc = Math.max(tw / card.width, th / card.height) * (EP.cardZoom || 1), dw = card.width * sc, dh = card.height * sc; ctx.drawImage(card, cx + 16 + (tw - dw) / 2, cy + 16 + (th - dh) * 0.4, dw, dh); ctx.restore(); }
  // 그림 아래: 이 절기의 이름과 뜻(12-26 아강님 수정요청 그래픽 003 — 모든 편 같다). 앞뒤 편은 마을 지도에서 고르므로 여기에 두지 않는다
  const y0 = cy + 16 + th, bs = E.bestStars || 0, ty = y0 + 44;
  brush(EP.name, cx + 26, ty, { size: 60, align: 'left' });
  for (let i = 0; i < 3; i++) jtxt('★', cx + cw - 36 - (2 - i) * 36, ty, { size: 34, align: 'center', color: i < bs ? UI.red : 'rgba(42,28,18,.25)' });
  if (E.best) { const t = `최고 ${won(E.best)}`; if (jw(t, FS.label) + bwidth(EP.name, fsz(60)) < cw - 200) jtxt(t, cx + cw - 142, ty + 1, { size: FS.label, color: UI.muted, align: 'right' }); }
  { const mw = cw - 56, my = ty + 58, room = cy + chh - 14 - my + 18; let fs = FS.body, lh = 38, L = linesOf(EP.meaning, mw, fs, 9); if (L.length * lh > room) { fs = FS.label; lh = 32; L = linesOf(EP.meaning, mw, fs, 9); }
    L.forEach((t, i) => jtxt(t, cx + 28, my + i * lh, { size: fs })); }
  // 놀이 셋
  const rx = cx + cw + 20, rw = VW - rx - 24, canMain = MT.DEV || MT.hasPass(M) || (M.jipsin || 0) > 0, TI = MT.termInfo(M.cur);
  const go = () => { if (MT.META.items.some(it => M.items[it.id] > 0 && MT.bagFits(M, it))) goScene('bag'); else startMainGame(); };
  const row = (i, o) => {
    const h = 154, ry = cy + i * (h + 13), c = o.main ? '#FFFFFF' : UI.ink, c2 = o.main ? '#FFE9D6' : UI.muted;
    ctx.save(); if (o.off) ctx.globalAlpha = 0.6;
    rrect(rx, ry + 5, rw, h, 20, 'rgba(42,28,18,.4)', null); rrect(rx, ry, rw, h, 20, o.main ? UI.red : UI.paper, UI.ink, 3);
    brush(o.name, rx + 26, ry + 48, { size: 48, color: c, align: 'left' });
    jtxt(linesOf(o.sub, rw - bwidth(o.name, fsz(48)) - 200, FS.label, 1)[0], rx + 46 + bwidth(o.name, fsz(48)), ry + 50, { size: FS.label, color: c2 });
    const st = o.done ? '✓' : o.todo, sw = jw(st, FS.label) + 28; rrect(rx + rw - 22 - sw, ry + 30, sw, 38, 19, o.done ? UI.ink : 'rgba(255,255,255,.0)', o.main ? '#FFFFFF' : UI.ink, 2); jtxt(st, rx + rw - 22 - sw / 2, ry + 50, { size: FS.label, color: o.done || o.main ? '#FFFFFF' : UI.ink, align: 'center' });
    if (o.draw) o.draw(rx + 28, ry + 110); else jtxt(linesOf(o.line, rw - 60, FS.label, 1)[0], rx + 28, ry + 111, { size: FS.label, color: c2 });
    ctx.restore(); if (o.off) lockAt(rx + rw - 8, ry + 6, 20); UIB.push({ x: rx, y: ry, w: rw, h, onTap: o.fn });
  };
  const g = epOrders();
  row(0, { main: true, name: '본게임', sub: EP.work || EP.w.noun, done: E.mainDone, todo: '★ 1', off: !canMain, draw: (x, yy) => parts([...(MT.hasPass(M) ? [] : [{ ic: 'it_jipsin', t: '1켤레' }]), ...(TI.today ? [{ ic: 'f_heung', t: `오늘 ${NUM.econ.termMult}배!` }] : TI.days != null ? [{ ic: 'f_heung', t: `${+TI.date.slice(0, 2)}월 ${+TI.date.slice(3)}일 ${NUM.econ.termMult}배` }] : [])], x, yy, { size: 44, gap: 28, color: '#FFFFFF' }), fn: go });
  row(1, { name: '미니게임', sub: EP.mini.name, done: E.stars > 0, todo: E.miniOpen ? '★ 1' : '재료', off: !E.miniOpen, fn: playMini,
    draw: (x, yy) => { let px = x; for (const [k, n, ic] of EP.mini.mats) { const have = M.mat[k] || 0, t = `${Math.min(have, 99)}/${need[k]}`; if (ic && IMG[ic]) iconAt(ic, px + 22, yy, 44); else matIcon(null, n, px + 22, yy, 20); jtxt(t, px + 50, yy + 1, { size: FS.label, color: have >= need[k] ? UI.ink : UI.red }); px += 50 + jw(t, FS.label) + 24; } } });
  row(2, { name: '이벤트', sub: EP.event.name, done: ev.done, todo: ev.n >= ev.goal ? '★ 1' : `${ev.n}/${ev.goal}${EP.event.unit}`, draw: (x, yy) => { const bw = rw - 260, k = Math.min(1, ev.n / ev.goal); rrect(x, yy - 9, bw, 18, 9, UI.line, null); if (k > 0) rrect(x, yy - 9, Math.max(18, bw * k), 18, 9, UI.red, null); if (!MT.DEV && ev.started && !ev.done) jtxt(`${ev.daysLeft}일 남음`, x + bw + 20, yy + 1, { size: FS.label, color: UI.muted }); }, fn: startEvent });
  const td = M.tasks ? M.tasks.filter(id => M.taskDone[id]).length : 0, bw = (rw - 24) / 3, b2 = cy + chh - 96;
  picBtn(rx, b2, bw, 96, [{ ic: 'i_coin', t: '장터' }], () => goScene('shop'));
  picBtn(rx + bw + 12, b2, bw, 96, [{ ic: 'ic_brush', t: `일감 ${td}/3` }], () => NB.enter('menu', 'task'));
  picBtn(rx + (bw + 12) * 2, b2, bw, 96, [{ ic: 'f_heung', t: `도감 ${dexCount()}/${EXCUSES.length}` }], () => goScene('dex'));
}
// 도깨비 꾀는 소품(체)은 편마다 물건이 다르다(얼음 썰매 · 개구리 피리 · 상모 · 화전 · 지우산) — 그림뿐 아니라 이름과 설명도 그 편 것으로
const epItem = it => it && it.id === 'che' && EP.lure && EP.lure !== '체' ? { ...it, name: EP.lure, desc: '도깨비가 정신 팔려 6초 멈춤' } : it;
// 절기날 안내: 날짜는 그 해 절기표(NUM.terms)에서 읽는다 — 편 글에 해를 박아 두지 않는다
const jipsinText = () => MT.hasPass(M) ? `통행첩 ${MT.passDaysLeft(M)}일` : `짚신 ${M.jipsin || 0}켤레`;
function drawShop() {
  cover(IMG.bakscene); ctx.fillStyle = 'rgba(25,14,6,.7)'; ctx.fillRect(0, 0, VW, VH);
  topBar('장터');
  const tabs = [['craft', '아이템', 'it_pat'], ['sell', '팔기', 'i_coin'], ['coin', '재료', 'm_jip'], ['fair', '장날', 'it_jangbaguni'], ['cash', '꾸러미', 'ic_pass']];
  const wide = tabs.reduce((a, t) => a + jw(t[1], FS.label) + 88, 24) < VW - 260;   // 좁은 화면에서는 그림을 빼 쪽 단추와 겹치지 않게
  let tx = 24; tabs.forEach(([id, n, ic]) => { const w = jw(n, FS.label) + (wide ? 78 : 28); picBtn(tx, 96, w, 56, wide ? [{ ic, t: n }] : [{ t: n }], () => { if (id === 'fair') { HM.enter('market', 'shop'); return; } shopTab = id; shopPage = 0; }, { fill: shopTab === id ? UI.red : UI.paper }); tx += w + (wide ? 10 : 6); });
  const top = 168, bottom = VH - 18;
  if (shopTab === 'craft') {
    const list = [{ id: 'jipsin', name: '짚신 1켤레', icon: 'it_jipsin', desc: '', t: 'jipsin' }, ...MT.META.items.filter(it => !it.hold && (!it.ep || it.ep === M.cur || (M.items[it.id] || 0) > 0)).sort((a, b) => (b.ep === M.cur) - (a.ep === M.cur)).map(it => ({ ...epItem(it), t: 'item' })),   // 그 편 아이템이 맨 앞
      ...MT.META.extraCraft.map(x => ({ ...x, t: 'extra' }))];
    pager(grid(list, top, bottom, 340, 258, (it, x, y, w, h) => {
      if (it.t === 'jipsin') {   // 짚신: 짚으로 삼거나 놀부 주머니로 산다
        paper(x, y, w, h); itemFace(x, y, w, it, 88);
        const bw = (w - 44) / 2, by = y + h - 78, full = () => (M.jipsin || 0) >= MT.JIPSIN.hold && (say2(`짚신은 ${MT.JIPSIN.hold}켤레까지만 둘 수 있어요`, '#ffd9a8'), true);
        picBtn(x + 16, by, bw, 60, costParts({ jip: MT.JIPSIN.straw }), () => { if (full()) return; if (MT.makeJipsin(M)) { sfx('coinBig'); say2('짚신 한 켤레 삼았다!'); } else say2('짚 모자라요 · 줍기', '#ffd9a8'); }, { dim: (M.mat.jip || 0) < MT.JIPSIN.straw });
        picBtn(x + 28 + bw, by, bw, 60, [{ ic: 'f_nolbu', t: won(MT.JIPSIN.priceNolbu) }], () => { if (full()) return; if (MT.buyJipsin(M) === 'ok') { sfx('coinBig'); say2('짚신 한 켤레 샀다!'); } else say2('놀부 돈이 모자라요 · 팔기에서 보태요', '#ffd9a8'); }, { dim: (M.nolbu || 0) < MT.JIPSIN.priceNolbu });
        return;
      }
      if (it.locked) { paper(x, y, w, h); itemFace(x, y, w, it, 88); picBtn(x + 16, y + h - 78, w - 32, 60, [{ t: '도둑이 생기면' }], () => say2(`${it.name}은 도둑이 생기면 써요`, '#ffd9a8'), { dim: true }); return; }   // 12-21: 누렁이 간식은 흥부네 집 도둑 막기 — 도둑을 만들 때까지 잠금
      const item = it.t === 'item', ok = MT.canPay(M, it.cost);
      paper(x, y, w, h); itemFace(x, y, w, it, 88);   // 왼쪽 단추: 재료로 만들기 · 오른쪽 단추: 놀부 돈으로 사기
      const bw = item || it.id === 'muk' ? (w - 44) / 2 : w - 32, by = y + h - 78;
      picBtn(x + 16, by, bw, 60, costParts(it.cost), () => {
        if (!ok) { const [k0] = MT.missing(M, it.cost)[0], w0 = (MT.META.mats.find(m => m.id === k0) || { where: '본게임' }).where; say2(`${NAME_OF(k0)} 모자라요 · ${w0.split(' · ').pop()}`, '#ffd9a8'); return; }
        if (item) { const r = MT.craftItem(M, it.id); say2(`${it.name} 만들었다!`); } else { MT.craftExtra(M, it.id); say2(`${it.name} 만들었다!`); }
        sfx('coinBig');
      }, { dim: !ok });
      if (item) { const pr = MT.itemPrice(it.id), can = (M.nolbu || 0) >= pr;   // 놀부 주머니로 바로 사기
        picBtn(x + 28 + bw, by, bw, 60, [{ ic: 'f_nolbu', t: won(pr) }], () => { const r = MT.buyItem(M, it.id); if (r) { sfx('coinBig'); say2(`${it.name} 샀다!`); } else say2('놀부 돈이 모자라요 · 팔기에서 보태요', '#ffd9a8'); }, { dim: !can }); }
      else if (it.id === 'muk') { const can = (M.nolbu || 0) >= MT.mukNolbu; picBtn(x + 28 + bw, by, bw, 60, [{ ic: 'f_nolbu', t: won(MT.mukNolbu) }], () => { if (MT.buyMuk(M)) { sfx('coinBig'); say2('메밀묵 샀다!'); } else say2('놀부 돈이 모자라요 · 팔기에서 보태요', '#ffd9a8'); }, { dim: !can }); }
    }));
  } else if (shopTab === 'sell') {   // 주운 것 팔기: 물건마다 값이 다르고 판 돈은 놀부 주머니로
    const list = MT.META.mats.filter(m => MT.sellPrice(m.id) && m.id !== 'silk' && (m.id in { jip: 1, memil: 1, dotori: 1, pat: 1, bead: 1, feather: 1 } || (M.mat[m.id] || 0) > 0));
    pager(grid(list, top, bottom, 270, 190, (m, x, y, w, h) => { const have = M.mat[m.id] || 0, pr = MT.sellPay(M, m.id, 1);
      paper(x, y, w, h); iconAt(m.icon, x + 66, y + 62, 92); jtxt(m.name, x + 126, y + 46, { size: FS.body }); if (have) jtxt(`${have}`, x + 126, y + 86, { size: FS.head, color: UI.red });   // 파는 곳만 몇 개인지 한 번 적는다
      const bw = (w - 44) / 2;
      button(x + 16, y + h - 68, bw, 54, `1개 ${pr}닢`, () => { if (MT.sellMat(M, m.id, 1)) { sfx('coinBig'); say2(`${m.name} 하나 팔았다! 놀부 주머니 +${won(pr)}`); } }, { dim: !have });
      button(x + 28 + bw, y + h - 68, bw, 54, '모두', () => { const g = MT.sellMat(M, m.id, have); if (g) { sfx('coinBig'); say2(`${m.name} ${have}개 팔았다! 놀부 주머니 +${won(g)}`); } }, { dim: !have });
    }));
  } else if (shopTab === 'coin') {
    pager(grid(MT.META.coinShop, top, bottom, 270, 190, (it, x, y, w, h) => {
      paper(x, y, w, h); iconAt(it.icon, x + 66, y + 62, 92); jtxt(linesOf(it.name, w - 140, FS.body, 1)[0], x + 126, y + 62, { size: FS.body });
      picBtn(x + 16, y + h - 70, w - 32, 56, [{ ic: 'f_heung', t: `${it.price}냥` }], () => { if (MT.buyCoin(M, it)) { sfx('coinBig'); say2(`${it.name} 샀어요!`); } else say2('흥부 돈이 모자라요', '#ffb3a1'); }, { dim: M.coins < it.price });
    }));
  } else {
    // 비단 천막: 정식판 · 오늘의 짚신(광고) · 작은 꾸러미 넷. 든 것을 다 보여 주고, 살 수 없을 때는 까닭을 단추에 적는다 (제작지침 15장)
    const adL = MT.adLeft(M), C = MT.META.cashShop, sp = MT.monthSpent(M);
    const list = [C[0], { id: 'ad' }, ...C.slice(1)], cs = NUM.cash;
    const IN = { full: [{ ic: 'i_coin', t: '2배' }, { t: '광고 없음' }, { t: '온 가족 함께' }], c_jipsin: [{ ic: 'it_jipsin', t: `${cs.jipsinSet.jipsin}켤레` }, { ic: 'i_muk', t: cs.jipsinSet.muk }], c_mat: [...EP.mini.mats.map(m => ({ ic: m[2] || 'ic_hanji', t: m[1] }))], c_dok: [{ ic: 'i_muk', t: cs.dokSet.muk }, { ic: 'it_pat', t: cs.dokSet.pat, lk: fxLate({ id: 'pat' }) }, { ic: 'it_bujeok', t: cs.dokSet.bujeok, lk: fxLate({ id: 'bujeok' }) }], c_pass: [{ ic: 'it_jipsin', t: `${cs.pass.days}일 안 들어요` }, { ic: 'ic_hanji', t: `재료 ${cs.pass.matMul}배` }], ad: [{ ic: 'it_jipsin', t: '1켤레' }, { t: `오늘 ${adL}번` }] };
    const inside = (id, x, y) => IN[id].forEach((p, i) => { parts([p], x + 24, y + 92 + i * 48, { size: 42 }); if (p.lk) lockAt(x + 120, y + 92 + i * 48, 18); });
    pager(grid(list, top, bottom - 34, 220, 310, (it, x, y, w, h) => {
      paper(x, y, w, h);
      if (it.id === 'ad') {
        jtxt(M.full ? '오늘의 짚신' : '광고 짚신', x + w / 2, y + 40, { size: FS.body, align: 'center' }); inside('ad', x, y);
        button(x + 16, y + h - 64, w - 32, 50, adL <= 0 ? '오늘은 끝' : M.full ? '받기' : '보기', () => { if (adL <= 0) return; if (M.full) { if (MT.watchAd(M)) { sfx('pop2'); say2('짚신 1켤레 받았어요!'); } } else { modal = { kind: 'ad', t: 0, back: scene }; goScene('modal'); } }, { dim: adL <= 0 });
        return;
      }
      const full = it.id === 'full', why = MT.cashBlock(M, it);
      jtxt(linesOf(it.name, w - 24, FS.body, 1)[0], x + w / 2, y + 40, { size: FS.body, align: 'center' }); inside(it.id, x, y);
      button(x + 16, y + h - 64, w - 32, 50, full && M.full ? (MT.DEV ? '정식판 ✓ · 누르면 끄기' : '정식판 ✓') : why ? linesOf(why, w - 60, FS.label, 1)[0] : `${it.won.toLocaleString()}원`, () => { if (full && M.full) { if (MT.DEV) { M.full = false; MT.save(M); say2('무료판으로 돌아왔어요 (시험)'); } return; } if (why) { say2(why, '#ffd9a8'); return; } openBuy(it); }, { fill: why || (full && M.full) ? UI.paper : UI.red, dim: !!why && !(full && M.full) });
    }, { maxCols: 6 }));
    jtxt(linesOf(`시험판 · 결제 없음 · 이번 달 ${sp.won.toLocaleString()}원`, VW - 60, FS.label, 1)[0], VW / 2, bottom - 8, { size: FS.label, color: '#FFFFFF', align: 'center' });
  }
}
// 판 시작 전 보따리 (1칸: NUM.bagSlots) — 카드를 누르면 담기고, 다시 누르면 빠진다
function drawBag() {
  cover(IMG.start); ctx.fillStyle = 'rgba(25,14,6,.72)'; ctx.fillRect(0, 0, VW, VH);
  topBar('보따리 챙기기');
  const own = MT.META.items.filter(it => M.items[it.id] > 0 && MT.bagFits(M, it)).map(epItem); M.bag = M.bag.filter(id => MT.bagFits(M, MT.ITEM(id))); const sel = M.bag.map(id => epItem(MT.ITEM(id))).filter(Boolean);
  if (!sel.length) jtxt(own.length ? '하나만 골라요' : '장터에서 하나 장만해요', VW / 2, 124, { size: FS.body, color: '#FFFFFF', align: 'center' });
  if (own.length) { const pages = grid(own, 168, VH - 140, 340, 178, (it, x, y, w, h) => {
    const on = M.bag.includes(it.id); paper(x, y, w, h, { on }); itemFace(x, y, w, it, h / 2);
    if (on) { ctx.fillStyle = UI.red; ctx.beginPath(); ctx.arc(x + w - 30, y + 30, 20, 0, 6.2832); ctx.fill(); jtxt('✓', x + w - 30, y + 31, { size: FS.label, color: '#FFFFFF', align: 'center' }); }
    UIB.push({ x, y, w, h, onTap: () => { if (!on && M.bag.length >= NUM.bagSlots) M.bag.slice().forEach(id => MT.toggleBag(M, id)); MT.toggleBag(M, it.id); sfx('pop2'); } });
  }); pager(pages); }
  button(VW / 2 - 320, VH - 112, 300, 84, '장터', () => { shopTab = 'craft'; goScene('shop'); }, { size: 28 });
  picBtn(VW / 2 + 20, VH - 112, 300, 84, MT.hasPass(M) ? [{ t: '출발!' }] : [{ t: '출발!' }, { ic: 'it_jipsin', t: '1켤레' }], () => startMainGame(), { fill: UI.red });
}
function drawTaskList(X0, Y0, W0, H0) {   // 마을 게시판의 「일감」 (notice.js가 부른다)
  MT.rollDaily(M);
  const RW = { jipsin: ['it_jipsin', '', '켤레'], coins: ['f_heung', '', '냥'], muk: ['i_muk', '', ''], hanji: ['ic_hanji', '', ''] };
  (M.tasks || []).forEach((id, i) => {
    const t = MT.META.taskPool.find(x => x.id === id), prog = Math.min(t.goal, M.taskProg[id] || 0), done = M.taskDone[id], w = Math.min(1200, W0), x = X0 + (W0 - w) / 2, y = Y0 + i * (H0 / 3), h = H0 / 3 - 16;
    paper(x, y, w, h); jtxt(linesOf(t.text, w - 300, FS.body, 1)[0], x + 28, y + h / 2 - 24, { size: FS.body });
    const bw = w - 420; rrect(x + 28, y + h / 2 + 18, bw, 18, 9, UI.line, null); if (prog > 0) rrect(x + 28, y + h / 2 + 18, Math.max(18, bw * prog / t.goal), 18, 9, UI.red, null); jtxt(`${prog}/${t.goal}`, x + 28 + bw + 18, y + h / 2 + 28, { size: FS.label });
    const [k, v] = Object.entries(t.reward)[0], R = RW[k]; iconAt(R[0], x + w - 218, y + h / 2, 56); jtxt(done ? '받았어요 ✓' : `+${v}${R[2]}`, x + w - 180, y + h / 2 + 1, { size: FS.label, color: done ? UI.muted : UI.ink });
  });
}
// 놀부네: 마친 편의 미니게임 · 이벤트 다시 하기, 그리고 옷감과 옷 사고팔기(지침 게임 4, 12-26 아강님). 못 마친 것은 자물쇠
let againTab = 'play';
function againGo(id, fn) { if (M.cur !== id) { chooseEpisode(id); if (M.cur !== id) return; } fn(); }   // 그 계절 그림을 먼저 받아야 하면 받는 창이 뜬다
function drawAgain() {
  cover(IMG.start); ctx.fillStyle = 'rgba(25,14,6,.7)'; ctx.fillRect(0, 0, VW, VH); topBar('놀부네', 'main');
  let tx = 24; [['play', '지난 놀이', 'a_paengi'], ['cloth', '옷감', 'm_silk'], ['wear', '옷', 'o_seolbim'], ['sew', '옷 주문', 'o_vest']].forEach(([id, n, ic]) => { const w = jw(n, FS.label) + 78; picBtn(tx, 96, w, 56, [{ ic, t: n }], () => { if (id === 'wear') { dressBack = 'again'; goScene('dress'); return; } if (id === 'sew') { HM.enter('tailor', 'again'); return; } againTab = id; shopPage = 0; }, { fill: againTab === id ? UI.red : UI.paper }); tx += w + 10; });
  if (againTab === 'cloth') {   // 옷감: 흥부 돈으로 사고, 팔면 놀부 주머니로
    const it = MT.META.clothShop[0], have = M.mat[it.id] || 0, pr = MT.sellPay(M, it.id, 1), w = 560, h = 330, x = VW / 2 - w / 2, y = 210; paper(x, y, w, h); iconAt(it.icon, x + 130, y + 120, 180); brush(it.name, x + 250, y + 80, { size: 56, align: 'left' }); jtxt(`${have}개 있음`, x + 250, y + 140, { size: FS.body }); jtxt('옷을 지을 때 써요', x + 250, y + 182, { size: FS.label, color: UI.muted });
    picBtn(x + 20, y + h - 92, 200, 72, [{ t: '사기' }, { ic: 'f_heung', t: `${it.price}냥` }], () => { if (MT.buyCoin(M, it)) { sfx('coinBig'); say2(`${it.name} 샀어요!`); } else say2('흥부 돈이 모자라요', '#ffb3a1'); }, { fill: UI.red, dim: M.coins < it.price });
    [[1, `1개 팔기 ${won(pr)}`, 196], [have, '모두 팔기', 124]].reduce((bx, [n, t, bw]) => { button(bx, y + h - 92, bw - 4, 72, t, () => { const g = MT.sellMat(M, it.id, n); if (g) { sfx('coinBig'); say2(`${it.name} 팔았다! 놀부 주머니 +${won(g)}`); } }, { dim: !have, size: 24 }); return bx + bw + 4; }, x + 228);
    return;
  }
  const list = MT.META.episodes.filter(e => PACKS[e.id] && MT.epState(M, e.id).unlocked);
  pager(grid(list, 168, VH - 18, 300, 254, (e, x, y, w, h) => {
    const E = MT.epState(M, e.id), P = PACKS[e.id].ep, okM = MT.DEV || E.stars > 0, okE = MT.DEV || !!(E.event && E.event.done && E.event.stars > 0);
    paper(x, y, w, h); brush(e.name, x + w / 2, y + 38, { size: 40 });
    [[P.mini.name, okM, startMiniCur, '미니게임'], [P.event.name, okE, startEvent, '이벤트']].forEach(([n, ok, fn, k], i) => { const by = y + 72 + i * 90;
      button(x + 16, by, w - 32, 76, linesOf(n, w - 60, FS.body, 1)[0], () => { if (ok) againGo(e.id, fn); else say2(`${e.name} ${k}을 먼저 마쳐요`.replace('이벤트을', '이벤트를'), '#ffd9a8'); }, { size: FS.body, dim: !ok }); });
  }));
}
function drawDex() {
  cover(IMG.start); ctx.fillStyle = 'rgba(25,14,6,.75)'; ctx.fillRect(0, 0, VW, VH);
  topBar(`변명 ${dexCount()}/${EXCUSES.length}`);
  const cols = VW > 1350 ? 5 : 4, rows = VW > 1350 ? 6 : 5, per = cols * rows, pages = Math.ceil(EXCUSES.length / per), gap = 12, top = pages > 1 ? 164 : 106, w = (VW - 48 - gap * (cols - 1)) / cols, h = (VH - 20 - top - gap * (rows - 1)) / rows; shopPage = Math.min(shopPage, pages - 1);
  EXCUSES.slice(shopPage * per, shopPage * per + per).forEach((e, j) => {
    const i = shopPage * per + j, x = 24 + (j % cols) * (w + gap), y = top + Math.floor(j / cols) * (h + gap), got = inDex(i);
    if (!got) { rrect(x, y, w, h, 16, 'rgba(60,44,30,.7)', 'rgba(244,234,213,.5)', 2); lockAt(x + w / 2, y + h / 2, 24); return; }
    paper(x, y, w, h); const L = linesOf(e, w - 32, FS.label, 2); L.forEach((t, k) => jtxt(t, x + w / 2, y + h / 2 + 1 + (k - (L.length - 1) / 2) * 30, { size: FS.label, align: 'center' }));
  });
  pager(pages);
}
// 판이 끝난 뒤: 두 주머니에 들어온 돈 → 재료 → 새 소식 → 단추
function drawReward() {
  film('sq_party', sceneT, { still: 'start' }); ctx.fillStyle = 'rgba(25,14,6,.72)'; ctx.fillRect(0, 0, VW, VH);
  const R = lastReward, g = R.got, mm = EP.mini.mats, need = MT.epMeta(M.cur).need, E = MT.curEp(M);
  brush('오늘 들어온 것', VW / 2, 56, { size: 72, color: '#FFE27A' });
  const w = Math.min(560, (VW - 64) / 2), y = 106, h = 158;
  const x2 = g.mul > 1 ? `${+g.mul.toFixed(2)}배` : '';   // 얼굴 = 누구 주머니 · 정식판 2배와 집 덤(한 단계 +10%)을 곱한 값
  [['f_heung', `+${yang(g.coins)}`, g.capped ? '오늘은 가득!' : [g.feast ? `잔치 상 +${yang(g.feast)}` : g.term > 1 ? `${EP.name}날 ${g.term}배!` : '', x2].filter(Boolean).join(' · ')], ['f_nolbu', `+${won(g.nolbu || 0)}`, x2]].forEach(([ic, v, why], i) => {
    const x = VW / 2 + (i ? 8 : -8 - w), k = Math.min(1, Math.max(0, sceneT * 3 - i * 0.5)); ctx.save(); ctx.globalAlpha = k;
    paper(x, y, w, h); iconAt(ic, x + 84, y + h / 2, 116); jtxt(v, x + 164, y + (why ? 62 : h / 2 + 2), { size: jw(v, FS.big) > w - 180 ? FS.head : FS.big, color: UI.red }); if (why) jtxt(why, x + 164, y + 112, { size: FS.label, color: UI.muted }); ctx.restore();
  });
  // 얻은 재료: 그림 + 수만. 하나도 못 얻은 것은 빼고, 미니게임 재료는 모은 수/드는 수
  const chips = [...mm.slice().reverse().map(([k, n, ic], i) => ({ ic, n, v: [g.hanji, g.meok, g.brush][i] || 0, t: `${Math.min(M.mat[k] || 0, 99)}/${need[k]}` })).map(c => E.miniOpen ? { ...c, t: `+${c.v}` } : c).filter(c => c.v), ...Object.entries(g.mats || {}).map(([k, v]) => ({ ic: k === 'hanji' ? 'ic_hanji' : MAT_ICON[k], n: NAME_OF(k), t: `+${v}` })), ...(g.jipsin ? [{ ic: 'it_jipsin', n: '짚신', t: `+${g.jipsin}` }] : [])];
  const cw = Math.min(150, (VW - 48 - 10 * (chips.length - 1)) / Math.max(1, chips.length)), x0 = VW / 2 - (chips.length * (cw + 10) - 10) / 2;
  chips.forEach((c, i) => { const x = x0 + i * (cw + 10), tw = jw(c.t, FS.label), ox = x + (cw - 58 - tw) / 2; paper(x, 290, cw, 80, { r: 14 }); if (c.ic && IMG[c.ic]) iconAt(c.ic, ox + 25, 330, 50); else matIcon(null, c.n, ox + 25, 330, 22); jtxt(c.t, ox + 58, 331, { size: FS.label }); });
  // 새 소식은 중요한 것부터 두 줄까지
  const news = []; if (R.justOpened) news.push(`미니게임 「${EP.mini.name}」이 열렸다!`); if (R.opened) news.push(`다음 편 「${R.opened.name}」이 열렸다!`);
  for (const t of R.finished) news.push(`일감 끝! ${t.text}`); if (R.newDex.length) news.push(`새 변명 ${R.newDex.length}개!`);
  if (g.recommend) news.push(`다음엔 「${epItem(MT.ITEM(g.recommend)).name}」!`); if (R.mult > 1) news.push(`오늘은 재료 ${R.mult}배!${g.stamp ? ` · 절기날 도장 ${MT.termStamps(M)}개째` : ''}`); if (!news.length && R.run.bigBanks === 0) news.push(EP.w.tipBig);
  news.slice(0, 2).forEach((s, i) => jtxt(linesOf(s, VW - 80, FS.body, 1)[0], VW / 2, 424 + i * 42, { size: FS.body, color: i === 0 ? '#FFE27A' : '#FFFFFF', align: 'center' }));
  if (sceneT > 0.8) {
    const mini = E.miniOpen && E.stars === 0;
    button(VW / 2 - 320, VH - 108, 300, 84, '나가기', () => goScene('menu'), { size: 28 });
    picBtn(VW / 2 + 20, VH - 108, 300, 84, mini ? [{ t: '미니게임' }] : MT.hasPass(M) ? [{ t: '한 판 더' }] : [{ t: '한 판 더' }, { ic: 'it_jipsin', t: '1켤레' }], mini ? startMiniCur : startMainGame, { fill: UI.red });
  }
}
function wrap(text, cx, y, maxW, lh, color, size) { const L = linesOf(text, maxW, size, 3), h = Math.max(lh, fsz(size) + 4); L.forEach((t, i) => jtxt(t, cx, y + i * h, { size, color, align: 'center' })); }
function wrapTxt(s, x, y, w, size, color, max = 2) { return jwrap(s, x, y, w, { size, color, max, lh: 27 }); }
const x2 = () => M.full ? ' (정식판 2배)' : '';   // 정식판은 버는 돈 2배 (지침 15장)
function openBuy(it) {
  if (!ST().parent) { modal = { kind: 'confirm', it, back: scene }; goScene('modal'); return; }   // 설정에서 보호자 확인을 끈 경우
  const a = 3 + Math.floor(Math.random() * 7), b = 4 + Math.floor(Math.random() * 9), ans = a + b;
  const opts = [ans, ans + 1 + Math.floor(Math.random() * 3), ans - 1 - Math.floor(Math.random() * 3)].sort(() => Math.random() - 0.5);
  modal = { kind: 'adult', it, q: `${a} + ${b} = ?`, ans, opts, back: scene };
  goScene('modal');
}
function drawModal() {
  ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(0, 0, VW, VH);
  const w = 760, h = 420, x = (VW - w) / 2, y = 150;
  rrect(x, y, w, h, 26, '#fff8e8', '#8a5a2b', 5);
  const it = modal.it;
  if (modal.kind === 'attend') {
    brush('출석', VW / 2, y + 50, { size: 56, color: UI.red });
    const GI = { muk: 'i_muk', hanji: 'ic_hanji', coins: 'f_heung', meok: 'ic_meok', brush: 'ic_brush', seed: 'ic_seed' }, cw = (w - 60) / 7;
    MT.ATTEND.forEach((d, i) => {
      const cx = x + 30 + i * cw, done = i <= modal.a.idx, today = i === modal.a.idx, E = Object.entries(d.give);
      rrect(cx + 4, y + 96, cw - 8, 140, 14, today ? '#FFFFFF' : UI.paper, today ? UI.red : UI.line, today ? 5 : 2);
      jtxt(String(i + 1), cx + cw / 2, y + 118, { size: FS.label, color: today ? UI.red : UI.muted, align: 'center' });
      E.forEach(([k, v], j) => { const ix = cx + cw / 2 + (j - (E.length - 1) / 2) * 42; iconAt(GI[k], ix, y + 164, E.length > 1 ? 40 : 56); jtxt(String(v), ix, y + 216, { size: FS.label, align: 'center' }); });
      if (done) { ctx.save(); ctx.globalAlpha = today ? Math.min(1, sceneT * 3) : 0.55; ctx.lineWidth = 5; ctx.strokeStyle = UI.red; ctx.beginPath(); ctx.arc(cx + cw / 2, y + 164, 34, 0, 6.2832); ctx.stroke(); ctx.restore(); }
    });
    { const L = [{ ic: 'it_jipsin', t: `+${modal.a.jipsin}켤레` }, { ic: 'f_heung', t: `+${modal.a.coin}냥` }], lw = L.reduce((a, q) => a + partW(q, 56), 0) + 32; parts(L, VW / 2 - lw / 2, y + 286, { size: 56, gap: 32 }); }
    button(x + w / 2 - 120, y + 340, 240, 64, '받기', () => { goScene(modal.back || 'menu'); modal = null; }, { fill: '#c0392b', size: 30 });
    return;
  }
  if (modal.kind === 'ad') {
    modal.t += 1 / 60;
    const left = Math.max(0, 3 - Math.floor(modal.t));
    txt('광고 (시험판)', VW / 2, y + 60, { size: 40, color: '#b8341f', sw: 0 });
    iconAt('it_jipsin', VW / 2, y + 130, 90);
    txt(left > 0 ? `${left}초…` : '끝! 짚신 1켤레를 받아요', VW / 2, y + 210, { size: 48, color: '#3b2414', sw: 0 });
    if (left === 0) button(x + w / 2 - 120, y + 300, 240, 80, '짚신 받기', () => { MT.watchAd(M); sfx('pop2'); say2('짚신 1켤레 받았어요!'); goScene(modal.back); modal = null; }, { fill: '#c0392b', size: 32 });
    else button(x + w / 2 - 100, y + 310, 200, 64, '그만 보기', () => { goScene(modal.back); modal = null; }, { fill: '#7a6a5a', size: 26 });
    return;
  }
  if (modal.kind === 'adult') {
    txt('어른 확인', VW / 2, y + 50, { size: 40, color: '#b8341f', sw: 0 });
    txt(`${it.name} ${it.won.toLocaleString()}원`, VW / 2, y + 104, { size: 26, color: '#3b2414', sw: 0 });
    txt(modal.q, VW / 2, y + 170, { size: 56, color: '#3b2414', sw: 0 });
    modal.opts.forEach((o, i) => button(x + 60 + i * 220, y + 230, 200, 80, String(o), () => {
      if (o === modal.ans) { modal.kind = 'confirm'; } else { say2('틀렸어요', '#ffb3a1'); goScene(modal.back); modal = null; }
    }, { fill: '#5b4330', size: 40 }));
    button(x + w / 2 - 100, y + 330, 200, 64, '취소', () => { goScene(modal.back); modal = null; }, { fill: '#7a6a5a', size: 26 });
  } else {
    txt('결제 확인 (시험판)', VW / 2, y + 50, { size: 40, color: '#b8341f', sw: 0 });
    txt(`${it.name} · ${it.won.toLocaleString()}원`, VW / 2, y + 112, { size: 32, color: '#3b2414', sw: 0 });
    jwrap(it.desc, VW / 2, y + 152, w - 60, { align: 'center', max: 3, lh: 30 });
    jtxt('시험판이라 실제 돈은 나가지 않아요', VW / 2, y + 250, { size: FS.label, color: UI.muted, align: 'center' });
    button(x + 80, y + 270, 280, 90, '받기', () => { if (!MT.buyCash(M, it)) { say2(MT.cashBlock(M, it) || '지금은 살 수 없어요', '#ffd9a8'); goScene('shop'); modal = null; return; } sfx('fanfare'); say2(`${it.name} 받았어요!`); goScene('shop'); modal = null; }, { fill: '#c0392b', size: 28 });
    button(x + w - 360, y + 270, 280, 90, '취소', () => { goScene('shop'); modal = null; }, { fill: '#7a6a5a', size: 32 });
  }
}

// ---------- 붓글씨 미니게임 ----------
let MG = null;
function startMini() {
  MG = { ci: 0, si: 0, time: 75, scores: [], done: [], path: null, drawing: false, wrong: 0, flashT: 0, end: false };
  goScene('mini'); playBgm('bgm_mini'); sfx('janggu'); readBrush(0);
}
function readBrush(ci) {   // 붓글씨 읽어 주기(아강님 녹음, 2026-12-31): 처음에는 「입춘대길」을 읽고, 다음부터는 쓸 글자 하나를 읽는다
  if (ci === 0) sfx('read_ipchundaegil', { voice: true, force: true, delay: .5 }); else sfx(`read_ipchun_${ci + 1}`, { voice: true, force: true, delay: .55 });
}
function paperRect() {
  const im = IMG.minibg; if (!im) return { x: VW * 0.3, y: 30, w: VW * 0.4, h: VH - 60 };
  const s = Math.max(VW / im.width, VH / im.height), ox = (VW - im.width * s) / 2, oy = (VH - im.height * s) / 2;
  const sh = wideShift(im) / im.width;   // 늘린 그림: 종이 자리(옛 그림 기준 27%·폭 43%)를 늘어난 폭에 맞춰 옮긴다
  const k = sh ? 1920 / im.width : 1;
  return { x: ox + (0.27 * k + sh) * im.width * s, y: oy + 0.05 * im.height * s, w: 0.43 * k * im.width * s, h: 0.9 * im.height * s };
}
function charBox() { const p = paperRect(), top = 160, sz = Math.min(p.w * 0.97, VH - top - 14); return { x: p.x + (p.w - sz) / 2, y: top + (VH - top - 14 - sz) / 2, s: sz }; }   // 지금 할 일 줄 아래, 화면 가운데에 크게
const toCell = (p) => { const b = charBox(); return [(p.x - b.x) / b.s * 100, (p.y - b.y) / b.s * 100]; };
function miniDown(p) { if (!MG || MG.end) return; const b = charBox(); if (p.x < b.x - 40 || p.x > b.x + b.s + 40) return; MG.drawing = true; MG.path = [toCell(p)]; }
function miniMove(p) { if (MG && MG.drawing) MG.path.push(toCell(p)); }
function miniUp() {
  if (!MG || !MG.drawing) return; MG.drawing = false;
  const ch = CHARS[MG.ci], guide = ch.strokes[MG.si], sc = scoreStroke(guide, MG.path);
  if (sc >= 0.55) {
    MG.scores.push(sc); MG.done.push({ ci: MG.ci, path: MG.path, sc }); sfx('wood', { rate: 0.8 });
    if (sc > 0.85) { popup('명필!', VW / 2, 140, { world: false, size: 40, color: '#ffe27a', life: 0.7 }); emote('n', 'n_cheer', 1.0); }
    MG.si++;
    if (MG.si >= ch.strokes.length) { MG.si = 0; MG.ci++; sfx('stamp'); emote('h', 'h_cheer', 1.0); if (MG.ci >= CHARS.length) endMini(); else readBrush(MG.ci); }
  } else { MG.wrong++; MG.flashT = 0.4; sfx('boing', { vol: 0.5 }); emote('h', 'h_excuse', 0.9); emote('n', 'n_scold', 0.9); popup(sc < 0.2 ? '빨간 점부터!' : '다시!', VW / 2, 140, { world: false, size: 34, color: '#ffb3a1', life: 0.9 }); }
  MG.path = null;
}
function endMini() {
  MG.end = true; MG.endT = 0;
  const finished = MG.ci >= CHARS.length;
  const avg = MG.scores.length ? MG.scores.reduce((a, b) => a + b, 0) / MG.scores.length : 0;
  const pen = Math.min(0.2, MG.wrong * 0.015);
  MG.final = Math.round(Math.max(0, avg - pen) * 100);
  MG.stars = !finished ? 0 : MG.final >= 85 ? 3 : MG.final >= 70 ? 2 : 1;
  MG.res = MT.applyMini(M, MG.stars);
  if (MG.stars > 0) { sfx('fanfare'); sfx('jihwaja', { voice: true, delay: 0.5 }); } else sfx('scratch');
}
function drawInk(path, b, w = 0.075, alpha = 1) {
  // 붓 느낌: 눌러 시작(굵게) → 빠르면 가늘게 → 끝은 삐침처럼 가늘어짐, 먹 번짐 한 겹
  if (!path || path.length < 2) return;
  const P2 = path.map(([x, y]) => [b.x + x / 100 * b.s, b.y + y / 100 * b.s]);
  let L = 0; const seg = [0]; for (let i = 1; i < P2.length; i++) { L += Math.hypot(P2[i][0] - P2[i - 1][0], P2[i][1] - P2[i - 1][1]); seg.push(L); }
  const base = b.s * w;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 점마다 굵기를 정하고 부드럽게 이어서 울퉁불퉁하지 않게
  const K = P2.map((_, i) => { const u = L ? seg[i] / L : 1; const d = i ? seg[i] - seg[i - 1] : 0; let k = 1.08 - 0.18 * Math.min(1, d / (b.s * 0.05)); if (u < 0.1) k *= 1.2 - u * 2; if (u > 0.8) k *= Math.max(0.3, 1 - (u - 0.8) / 0.2 * 0.7); return k; });
  for (let r = 0; r < 3; r++) for (let i = 1; i < K.length - 1; i++) K[i] = (K[i - 1] + K[i] * 2 + K[i + 1]) / 4;
  for (const [col, mul] of [['rgba(40,30,25,0.16)', 1.3], ['#15100c', 1]]) {
    ctx.strokeStyle = col; ctx.globalAlpha = alpha;
    for (let i = 1; i < P2.length; i++) {
      ctx.lineWidth = base * mul * (K[i - 1] + K[i]) / 2;
      ctx.beginPath(); ctx.moveTo(P2[i - 1][0], P2[i - 1][1]); ctx.lineTo(P2[i][0], P2[i][1]); ctx.stroke();
    }
  }
  ctx.restore();
}
function drawMini(dt) {
  cover(IMG.minibg);
  const b = charBox();
  if (!MG.end) { MG.time -= dt; if (MG.time <= 0) { MG.time = 0; endMini(); } }
  // 지금 글자의 안내 획
  if (MG.ci < CHARS.length) {
    const ch = CHARS[MG.ci];
    ch.strokes.forEach((s, i) => {
      if (i < MG.si) return;
      ctx.save(); ctx.strokeStyle = i === MG.si ? 'rgba(200,60,40,.35)' : 'rgba(90,70,50,.18)'; ctx.lineWidth = b.s * 0.075; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); s.forEach(([x, y], k) => { const X = b.x + x / 100 * b.s, Y = b.y + y / 100 * b.s; k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.restore();
    });
    MG.done.filter(d => d.ci === MG.ci).forEach(d => drawInk(d.path, b));
    // 시작 점과 방향
    const s = ch.strokes[MG.si];
    if (s) {
      const [x0, y0] = s[0], [x1, y1] = s[1], X0 = b.x + x0 / 100 * b.s, Y0 = b.y + y0 / 100 * b.s;
      const pul = 1 + Math.sin(sceneT * 8) * 0.25;
      ctx.fillStyle = '#e03a2a'; ctx.beginPath(); ctx.arc(X0, Y0, 14 * pul, 0, 6.283); ctx.fill();
      txt(String(MG.si + 1), X0, Y0 - 34, { size: 30, color: '#e03a2a', stroke: '#fff', sw: 5 });
      const k = (sceneT * 0.8) % 1, ax = b.x + (x0 + (x1 - x0) * k) / 100 * b.s, ay = b.y + (y0 + (y1 - y0) * k) / 100 * b.s;
      ctx.fillStyle = 'rgba(224,58,42,.6)'; ctx.beginPath(); ctx.arc(ax, ay, 9, 0, 6.283); ctx.fill();
    }
    drawInk(MG.path, b, 0.075, 0.85);
  }
  // 완성된 글자 (왼쪽에 세로로)
  for (let ci = 0; ci < Math.min(MG.ci, CHARS.length); ci++) {
    const bb = { x: 40, y: 110 + ci * 140, s: 130 };
    rrect(bb.x - 6, bb.y - 6, bb.s + 12, bb.s + 12, 10, 'rgba(255,250,235,.92)', '#8a5a2b', 2);
    MG.done.filter(d => d.ci === ci).forEach(d => drawInk(d.path, bb, 0.08));
  }
  // 상단
  if (!MG.end) {
    const chars = CHARS.map((c, i) => ({ w: 34, draw: (x, cy) => { const on = i === MG.ci, done = i < MG.ci; rrect(x, cy - 17, 34, 34, 8, done ? UI.red : on ? UI.ink : '#FFFFFF', UI.ink, 2); ctx.font = '24px NanumBrush, Jua'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = done || on ? '#FFFFFF' : UI.ink; ctx.fillText(c.ch, x + 17, cy + 2); } }));
    topBar3(null, [hudBadge('붓글씨'), ...chars, hudSep, { text: `획 ${MG.scores.length}/${TOTAL_STROKES}`, size: 21 }, hudSep, hudClock(Math.ceil(MG.time), MG.time < 15)], null);
    pauseBtn(() => goScene('main'), 'close');
    coachLine(sceneT < 6 ? '빨간 점에서 시작해 붉은 획을 따라 그어요' : `${CHARS[Math.min(MG.ci, 3)].ch} 자 · ${MG.si + 1}번째 획`, 'draw');
  }
  if (!MG.end) {   // 붓글씨 장면의 인물 (시퀀스 초당 6컷): 흥부는 쓰는 동안 붓글씨 동작, 잘못 그으면 손사래 · 놀부는 지켜보며 웃고 호령
    const bx = paperRect().x + paperRect().w + 40, rx = Math.min(VW - 120, Math.max(bx + 100, VW - 150));
    spr(emoteFrame('h', 9) || (MG.drawing ? seqKey('h_write', sceneT, 8) : 'h_write'), rx, VH - 24, 0.75, -1);   // 쓰는 동안만 움직임, 아니면 그림 한 장
    const nq = emoteFrame('n', 9); if (nq) spr(nq, Math.max(bx + 100, rx - 210), VH - 24, 0.62, -1);   // 놀부는 반응할 때만
  }
  if (MG.flashT > 0) { MG.flashT -= dt; ctx.fillStyle = `rgba(255,80,60,${MG.flashT * 0.4})`; ctx.fillRect(0, 0, VW, VH); }
  if (MG.end) drawMiniEnd(dt);
}
function drawMiniEnd(dt) {
  MG.endT += dt;
  ctx.fillStyle = 'rgba(25,14,6,.7)'; ctx.fillRect(0, 0, VW, VH);
  const ok = MG.stars > 0;
  txt(ok ? '입춘대길 완성!' : '시간이 다 됐어요…', VW / 2, 80, { size: 60, color: '#fff3c4', stroke: '#5b2a10', sw: 12 });
  // 완성 글씨 4자 가로로
  CHARS.forEach((c, ci) => { const bb = { x: VW / 2 - 330 + ci * 170, y: 130, s: 150 }; rrect(bb.x - 6, bb.y - 6, bb.s + 12, bb.s + 12, 10, '#fff8e8', '#8a5a2b', 2); MG.done.filter(d => d.ci === ci).forEach(d => drawInk(d.path, bb, 0.08)); });
  for (let i = 0; i < 3; i++) { const on = i < MG.stars, kk = Math.min(1, Math.max(0, MG.endT * 2.5 - i * 0.5)); txt('★', VW / 2 + (i - 1) * 120, 380, { size: 110 * (0.5 + 0.5 * kk), color: on ? '#ffd23f' : 'rgba(255,255,255,.25)', stroke: '#5b2a10', sw: on ? 10 : 4 }); }
  txt(`점수 ${MG.final}점 · 다시 그은 획 ${MG.wrong}번`, VW / 2, 470, { size: 32, color: '#fff' });
  if (ok && MG.res.opened) txt(`다음 편 「${MG.res.opened.name}」가 열렸다!`, VW / 2, 520, { size: 36, color: '#a6ff8f' });
  else if (ok && MG.res.first) txt('본게임·이벤트 게임도 별을 하나 이상 따면 다음 편이 열려요', VW / 2, 520, { size: 28, color: '#ffd9a8' });
  if (ok && MG.res.reward && MG.res.reward.coins) txt(`흥부 몫 +${yang(MG.res.reward.coins)}`, VW / 2, 560, { size: 28, color: '#ffe27a' });
  else if (ok && MG.stars < 3) txt('별 3개를 받으면 황금 박씨 2개!', VW / 2, 520, { size: 30, color: '#ffd9a8' });
  { const win = ok; spr(seqKey(win ? 'h_cheer' : 'h_cry', MG.endT), 150, VH - 14, 0.85, 1); spr(seqKey(win ? 'n_cheer' : 'n_scold', MG.endT + 0.5), VW - 160, VH - 14, 0.75, -1); }
  if (MG.endT > 1) {
    button(VW / 2 - 330, VH - 120, 300, 84, '다시 쓰기', startMini, { fill: '#3f7d3a', size: 34 });
    button(VW / 2 + 30, VH - 120, 300, 84, '메뉴로', () => goScene('menu'), { fill: '#5b4330', size: 34 });
  }
}

window.__dbg = { IMG, BG, BGX: () => BGX, getPack, packState, DL, seasonDL: () => seasonDL, SP: () => SP, get NB() { return NB; }, HM: () => HM, startMiniCur, whenEp, epOk: () => epOk(), cam: () => cam, setDress: (w, c) => { dressWho = w; dressCat = c || 'body'; dressPage = 0; }, startEvent, startDike, dikeDrop, relayTap, chooseEpisode, DK: () => DK, EVG: () => EVG, EP: () => EP, openBuy, startMainGame, M: () => M, scene: () => scene, goScene, startMini, charBox, CHARS, MG: () => MG, finishRun, setShopTab: t => { shopTab = t; shopPage = 0; }, fakeResult: (purse, stars) => { S.result = { purse, stars, heungbuShare: Math.floor(purse / 100), nolbuPay: 408, sheets: 6, bursts: 0, catches: 3, goals: 1, bak: 'rice', rng: 0.5, thrown: 0, ground: 4, bigBanks: 1, mats: { jip: 2, memil: 1 }, bag: [], bagLeft: {}, mukLeft: 0 }; finishRun(); } };
function drawScene(dt) {
  sceneT += dt; UIB = [];
  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  if (scene === 'main') { drawMain(); playBgm('bgm_main'); if (attendWait && sceneT > 1.8) showAttend(); }
  else if (scene === 'menu') { drawMenu(); playBgm('bgm_main'); }
  else if (scene === 'shop') drawShop();
  else if (scene === 'bag') drawBag();
  else if (scene === 'board') NB.drawBoard(dt);
  else if (scene === 'notice') NB.drawNotice(dt);
  else if (scene === 'dex') drawDex();
  else if (scene === 'again') { drawAgain(); playBgm('bgm_main'); }
  else if (scene === 'reward') drawReward();
  else if (scene === 'meal') drawMeal();
  else if (scene === 'mini') drawMini(dt);
  else if (scene === 'dike') drawDike(dt);
  else if (scene === 'event') drawEvent(dt);
  else if (scene === 'spring') SP.draw(dt);
  else if (scene === 'story') SP.drawStory(dt);
  else if (scene === 'home') { HM.draw(dt); playBgm('bgm_main'); }
  else if (scene === 'settings') drawSettings();
  else if (scene === 'dress') drawDress();
  else if (scene === 'modal') { if (modal.back === 'main') drawMain(); else if (modal.back === 'menu') drawMenu(); else drawShop(); UIB = []; drawModal(); }
  if (seasonDL) drawSeasonDL();
  for (let i = popups.length - 1; i >= 0; i--) {
    const p = popups[i]; p.t += dt; if (p.t > p.life) { popups.splice(i, 1); continue; } if (p.t < 0) continue;
    ctx.save(); ctx.globalAlpha = Math.min(1, (1 - p.t / p.life) * 3); txt(p.text, p.x, p.y + p.vy * p.t, { size: p.size, color: p.color, sw: 7 }); ctx.restore();
  }
  if (toast) {
    toast.t += dt; if (toast.t > 2.4) toast = null;
    else { const sh = scene === 'shop', L = Array.isArray(toast.text), w = L ? toast.text.reduce((a, p) => a + partW(p, 40), 0) + 14 * (toast.text.length - 1) + 48 : Math.min(VW - 60, jw(toast.text, sh ? FS.label : 28) + 60), tx0 = sh ? (590 + VW - 250) / 2 : VW / 2, ty0 = sh ? 124 : VH / 2; ctx.save(); /* 장터에서는 단추를 가리지 않게 갈래 줄 빈 곳에 */ ctx.globalAlpha = Math.min(1, (2.4 - toast.t) * 3); rrect(tx0 - w / 2, ty0 - (sh ? 27 : 34), w, sh ? 54 : 68, sh ? 27 : 34, 'rgba(30,18,8,.9)', '#e9c27a', 3); if (L) parts(toast.text, tx0 - w / 2 + 24, ty0, { size: 40, gap: 14, color: '#FFFFFF' }); else txt(toast.text, tx0, ty0, { size: sh ? FS.label : 28, color: toast.color, sw: 0 }); ctx.restore(); }
  }
}


// ---------- 입력 ----------
const input = { jump: false, mx: 0, my: 0, catch: false, muk: false, tap: false, flee: false, start: false, search: false, useItem: null, quiz: null };
const bagBtns = () => BTN_ITEMS.filter(id => !MT.DOK_ITEMS.includes(id) && S.bag && S.bag[id] > 0).slice(0, NUM.bagSlots);
const joy = { id: null, ox: 0, oy: 0, x: 0, y: 0, active: false };
const keys = {};
const btn = {};
function layoutButtons() {
  // 오른손 단추 자리(제작지침 19-63, 2026-12-17 아강님 결정): 잡기(큰 주홍)를 모서리에 두고, 작은 단추 넷은 같은 크기로 그 둘레 부채꼴에 같은 거리로 —
  // 많이 쓰는 순서로 엄지에 가깝게: 뛰기(왼쪽) · 묵 던지기 · 팥 주머니(여름부터) · 부적(가을부터). 보따리 아이템은 뛰기 왼쪽 줄 끝.
  const AX = VW - 120, AY = VH - 120, AR = 205, arc = a => ({ x: Math.round(AX + AR * Math.cos(a * Math.PI / 180)), y: Math.round(AY + AR * Math.sin(a * Math.PI / 180)), r: 50 });
  btn.catch = { x: AX, y: AY, r: 88 };   // 큰 주홍 단추 하나 (엄지 자리)
  btn.jump = arc(178); btn.muk = arc(213); btn.pat = arc(248); btn.bujeok = arc(283);
  btn.home = { x: 50, y: 134, r: 30 };   // 메인화면으로 돌아가기
  btn.quitNo = { x: VW / 2 - 150, y: VH / 2 + 80, w: 270, h: 80 };
  btn.quitYes = { x: VW / 2 + 150, y: VH / 2 + 80, w: 270, h: 80 };
  btn.pause = { x: VW - 52, y: 48, r: 28 };
  btn.sound = { x: VW - 52, y: 50, r: 30 };
  btn.flee = { x: 150, y: VH - 122, r: 52 };   // 보너스 타임: 도망가기 (왼쪽 아래)
  btn.items = [{ x: btn.jump.x - 115, y: btn.jump.y, r: 50 }];   // 보따리 1칸: 뛰기 왼쪽
  btn.quiz = [0, 1, 2].map(i => ({ x: VW / 2 + (i - 1) * 340, y: VH - 150, w: 316, h: 112 }));   // 가운데 기준 (inRect와 같은 기준)
  { const st = ST(), k = st.btnSize || 1;   // 설정: 단추 크기 · 왼손잡이(행동 단추를 왼쪽으로)
    for (const b of [btn.catch, btn.muk, btn.jump, btn.pat, btn.bujeok, ...btn.items]) { b.r = Math.round(b.r * k); if (st.lefty) b.x = VW - b.x; } }
}
function toView(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * VW, y: (e.clientY - r.top) / r.height * VH }; }
function inCircle(p, b, pad = 1) { return Math.hypot(p.x - b.x, p.y - b.y) < b.r * pad; }
function inRect(p, b) { return Math.abs(p.x - b.x) < b.w / 2 && Math.abs(p.y - b.y) < b.h / 2; }

cv.addEventListener('pointerdown', e => {
  e.preventDefault(); audioInit();
  const p = toView(e);
  if (scene === 'spring' && SP.pad('down', p, e.pointerId)) return;   // 장치기: 달리는 손과 치는 손을 같이 받는다
  if (scene !== 'game') { sceneDown(p, e); return; }
  if (S.mode === 'title') { goMenuFromTitle(); return; }
  if (quitOpen) { if (inRect(p, btn.quitYes)) { sfx('tap', { vol: 0.6 }); quitToMenu(); } else if (inRect(p, btn.quitNo)) { sfx('tap', { vol: 0.6 }); quitOpen = false; } return; }
  if (pauseOpen) { pauseTap(p); return; }
  if ((S.mode === 'play') && inCircle(p, btn.pause, 1.3)) { pauseOpen = true; sfx('tap', { vol: 0.6 }); return; }
  if (S.mode === 'play') {
    if (S.ssireum) { input.tap = true; pressFx(btn.catch); return; }
    if (S.work) {
      if (S.nolbu.muk > 0 && S.dok.some(d => d.state === 'chase' || d.state === 'appear') && inCircle(p, btn.muk, 1.3)) { input.muk = true; pressFx(btn.muk); return; }
      if (dokBtnTap(p)) return;
      { const bb = bagBtns(); for (let i = 0; i < bb.length; i++) if ((bb[i] === 'pat' || (bb[i] === 'sack')) && inCircle(p, btn.items[i], 1.15)) { input.useItem = bb[i]; pressFx(btn.items[i]); return; } }   // 일하는 중에도: 팥 주머니, 우수 가마니
      if ((S.work.bonus || (simple(S) && (S.work.dokT != null || S.dokSoon))) && inCircle(p, btn.flee, 1.3)) { input.flee = true; pressFx(btn.flee); return; }
      input.tap = true; return;
    }
    if (inCircle(p, btn.catch, 1.25)) { input.catch = true; pressFx(btn.catch); return; }
    if (inCircle(p, btn.jump, 1.15)) { input.jump = true; pressFx(btn.jump); return; }
    if (dokBtnTap(p)) return;
    { const bb = bagBtns(); for (let i = 0; i < bb.length; i++) if (inCircle(p, btn.items[i], 1.15)) { input.useItem = bb[i]; pressFx(btn.items[i]); return; } }
    if (inCircle(p, btn.muk, 1.3)) { if (S.nolbu.muk > 0) { input.muk = true; pressFx(btn.muk); } else { popup('묵이 없다!', VW / 2, 300, { world: false, size: 34, color: '#e8ffd0' }); } return; }
    // 화면 속 인물을 직접 눌러도 된다
    const wx = p.x + cam.x, h = S.heung;
    if ((h.state === 'flee' || h.state === 'wander' || h.state === 'excuse') && Math.abs(wx - h.x) < 110 && p.y > h.y - 300 && p.y < h.y + 30) { input.catch = true; pressFx(btn.catch); return; }
    for (const d of S.dok) if ((d.state === 'chase' || d.state === 'appear') && Math.abs(wx - d.x) < 120 && p.y > d.y - 320 && p.y < d.y + 30) { if (S.nolbu.muk > 0) { input.muk = true; pressFx(btn.muk); } else popup('묵이 없다!', VW / 2, 300, { world: false, size: 34, color: '#ffb3a1' }); return; }
    if ((ST().lefty ? p.x > VW * 0.45 : p.x < VW * 0.55) && joy.id === null) { joy.id = e.pointerId; joy.ox = p.x; joy.oy = p.y; joy.x = p.x; joy.y = p.y; joy.active = true; }
    return;
  }
  if (S.mode === 'bak') { input.tap = true; input.start = true; return; }
  if (S.mode === 'quiz' && S.quiz && !S.quiz.done) { for (let i = 0; i < 3; i++) if (inRect(p, btn.quiz[i])) { input.quiz = i; return; } return; }
  input.start = true;
}, { passive: false });
cv.addEventListener('pointermove', e => {
  if (scene === 'event' && EVG && EVG.pum) { pumK().move(toView(e)); return; }
  if (scene === 'mini') { miniMove(toView(e)); return; }
  if (scene === 'spring') { SP.move(toView(e)); SP.pad('move', toView(e), e.pointerId); }
  if (dragSl) { dragSl.set(toView(e)); return; }
  if (e.pointerId !== joy.id) return;
  const p = toView(e); joy.x = p.x; joy.y = p.y;
});
function endJoy(e) { if (scene === 'event' && EVG && EVG.pum) pumK().up(); if (scene === 'spring') { SP.up(); SP.pad('up', null, e.pointerId); } if (dragSl) { dragSl = null; MT.save(M); } if (scene === 'mini') { miniUp(); return; } if (e.pointerId === joy.id) { joy.id = null; joy.active = false; } }
cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
window.addEventListener('keydown', e => { audioInit(); keyDown(e.code, e.repeat); });
function keyDown(code, repeat = false) {
  const e = { code };
  keys[e.code] = true;
  if (repeat) return;
  if (e.code === 'Escape' && scene === 'game' && S.mode === 'play') { if (quitOpen) quitOpen = false; else pauseOpen = !pauseOpen; return; }
  if (quitOpen) { if (e.code === 'Enter') quitToMenu(); return; }
  if ((e.code === 'Space' || e.code === 'KeyJ') && S.ssireum) { input.tap = true; return; }
  // PC 키: J = 흥부 잡기, K = 묵 던지기, (L = 뒤지기: 시험용, 평소엔 지나가면 저절로), 스페이스 = 뛰어(일하기·씨름·박 타기 때는 두드리기)
  if (S.work && (S.work.bonus || simple(S)) && S.mode === 'play' && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD'].includes(e.code)) input.flee = true;   // 보너스 타임: 움직이면 도망간다
  if (e.code === 'Space') { if (S.work) input.tap = true; else if (S.mode === 'bak') { input.tap = true; input.start = true; } else if (S.mode === 'play') { if (!S.work) input.jump = true; } else input.start = true; }
  if (e.code === 'KeyJ') { if (S.work) input.tap = true; else if (S.mode === 'bak') { input.tap = true; input.start = true; } else if (S.mode === 'play') input.catch = true; else input.start = true; }
  if (e.code === 'KeyK') input.muk = true;
  if (e.code === 'KeyL') input.search = true;
  if (S.mode === 'play' && ['Digit1', 'Digit2', 'Digit3'].includes(e.code) && !S.work) { const bb = bagBtns(); const id = bb[+e.code.slice(5) - 1]; if (id) input.useItem = id; }
  if (S.work && e.code === 'Digit3' && bagBtns().includes('pat')) input.useItem = 'pat';
  if (S.work && e.code === 'Digit3' && bagBtns().includes('sack')) input.useItem = 'sack';
  if (e.code === 'Enter') input.start = true;
  if (S.mode === 'quiz' && ['Digit1', 'Digit2', 'Digit3'].includes(e.code)) input.quiz = +e.code.slice(5) - 1;
}
window.addEventListener('keyup', e => { keys[e.code] = false; });
let pressed = [];
function pressFx(b) { pressed.push({ b, t: 0.15 }); }

function readMove() {
  let mx = 0, my = 0;
  if (keys.ArrowLeft || keys.KeyA) mx -= 1; if (keys.ArrowRight || keys.KeyD) mx += 1;
  if (keys.ArrowUp || keys.KeyW) my -= 1; if (keys.ArrowDown || keys.KeyS) my += 1;
  if (joy.active) {
    const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy), R = 80;
    if (d > R) { joy.ox = joy.x - dx / d * R; joy.oy = joy.y - dy / d * R; }
    mx = dx / R; my = dy / R;
    if (Math.hypot(mx, my) > 1) { const m = Math.hypot(mx, my); mx /= m; my /= m; }
  }
  input.mx = mx; input.my = my;
}

// ---------- 효과 ----------
function popup(text, x, y, { color = '#ffe27a', size = 40, world = true, life = 1.1, vy = -70 } = {}) {
  // 여러 일이 한꺼번에 터져도 글자가 겹치지 않게: 방금 뜬 글자와 자리가 겹치면 그 아래 줄로 비켜 띄운다
  size = Math.max(FS.body, size);   // 알림은 28 이상(나타날 때 0.86배로 커지며 시작해도 24 아래로 안 내려가게)
  const eh = s => { const f = fsz(s); return f >= 40 ? f * 1.22 : f; };   // 실제로 그려지는 글자 높이(40 이상은 붓글씨 1.22배)
  for (let k = 0; k < 6; k++) { const hit = popups.find(p => p.world === world && p.t < 0.5 && Math.abs(p.y - y) < (eh(p.size) + eh(size)) * 0.62 && Math.abs(p.x - x) < (p.text.length * eh(p.size) + text.length * eh(size)) * 0.55); if (!hit) break; y = hit.y + (eh(hit.size) + eh(size)) * 0.66; }
  // 한꺼번에 많이 터지면 동시에는 둘까지만 보이고 나머지는 0.35초씩 줄을 서서 뜬다 (재미연구소 U3·Q3)
  // 큰 알림(36 이상)은 화면 위 가운데 '알림 자리'에 줄지어 뜬다(그림 속 말풍선·단추와 겹치지 않게, 늘 같은 자리)
  const notice = fsz(size) >= FS.head;
  if (notice) {   // 큰 알림은 한 번에 하나씩 차례로(앞 알림이 끝나면 다음), 3초 넘게 밀리면 버린다
    life = Math.min(life, 1.4); const wait = popups.filter(p => p.notice).reduce((a, p) => Math.max(a, p.life - p.t), 0);
    if (wait > 3) return; popups.push({ text, x: VW / 2, y, color, size, world: false, life, t: -wait, vy: 0, notice }); return;
  }
  // 같은 자리에 아직 남아 있는 지난 알림(0.5초 넘은 것)은 바로 사라지게 해 새 글자와 겹치지 않게
  for (const p of popups) if (!p.notice && p.world === world && p.t >= 0.5 && Math.abs(p.x - x) < 220 && Math.abs((p.y + p.vy * p.t) - y) < eh(size) * 2) p.t = Math.max(p.t, p.life - 0.12);
  const live = popups.filter(p => p.t < p.life * 0.7 && !p.notice).length;
  popups.push({ text, x, y, color, size, world, life, t: live >= 2 ? -0.35 * (live - 1) : 0, vy });
}
// 말풍선은 꼭 필요한 것만: 안내·위기 대사는 늘 나오고, 나머지 잡담은 말풍선이 떠 있지 않고 6초가 지났을 때만 (산만하다는 지적, 2026-12-15)
const BUB = { last: -99 };
const BUB_ESS = new Set(['dokRun', 'roundStart', 'reveal', 'foundBySearch', 'dokAppearN', 'flood', 'hole', 'breachNew', 'breachCall', 'frogBump', 'slide', 'heungSlip', 'feed', 'windStart', 'planted', 'allFixed', 'fixed', 'more', 'moreH', 'ssireumWin', 'ssireumLose']);
function bubbleOk(key) { if (S.work) return false; if (key && BUB_ESS.has(key)) return true; if (bubbles.some(b => b.t < b.dur)) return false; return S.t - BUB.last >= 6; }
function say(who, text, dur = 1.7, ref = null, hint = false, emo = null) { BUB.last = S.t; sayVoice(text); if (window.__evlog) window.__evlog.push([+S.t.toFixed(2), 'SAY', who + ':' + text]); for (const o of bubbles) o.t = 99; bubbles.push({ who, text, t: 0, dur, ref, hint, emo }); }
// 상황 대사: 같은 줄이 금방 되풀이되지 않는다. 대사 길이에 맞춰 보여 주는 시간을 정한다
function sayL(key, sub, ref, extra = 0) { if (!bubbleOk(key)) return null; const [who, text] = line(key, sub); say(who, text, 1.0 + text.length * 0.07 + extra, ref, false, emoOf(key, who)); return who; }
// 녹음 목소리의 차례(2027-01-02 아강님: 필요할 때마다 나오되, 말이 잘리거나 꼭 나올 대사가 씹히지 않게)
//  꼭 나올 말(pri 2): 하던 말이 끝나기를 기다렸다가 나온다. 기다리는 동안 그 일이 지나가 버리면(ok) 그만둔다
//  양보할 말(pri 1: 뒤지기 · 투덜대기): 아무도 말하지 않고 기다리는 말도 없을 때만 나온다
//  하던 말은 낱말 가운데서 끊지 않는다. 긴 말(4초 넘는 것)은 기다리는 말이 있으면 말이 쉬는 자리에서 마친다. 도깨비가 나온 급한 말만 양보할 말을 줄이고 바로 들어온다
//  조는 소리 · 휘파람은 차례를 차지하지 않고 작게 깔린다(murmur)
// 같은 녹음이 한 판에 여러 번 나와도 막지 않는다. 녹음이 둘 이상이면 바로 앞 것만 피해 고른다
const VO = { prev: {}, n: 0 }, TK = { q: [], cur: null }, REST = new WeakMap();
function restsOf(b) {   // 녹음에서 말이 쉬는 자리(초). 0.24초 넘게 조용한 곳의 첫머리
  let R = REST.get(b); if (R) return R; R = []; const d = b.getChannelData(0), W = Math.floor(b.sampleRate * 0.02), E = []; let mx = 0;
  for (let i = 0; i + W <= d.length; i += W) { let s = 0; for (let k = 0; k < W; k += 6) s += d[i + k] * d[i + k]; s = Math.sqrt(s * 6 / W); E.push(s); if (s > mx) mx = s; }
  const th = Math.max(0.01, mx * 0.06); let q = 0, on = false; for (let i = 0; i < E.length; i++) { if (E[i] < th) { q++; if (on && q === 12) { R.push((i - 11) * 0.02 + 0.06); on = false; } } else { q = 0; if (i * 0.02 > 0.8) on = true; } }
  REST.set(b, R); return R;
}
function talkNow(o) { const b = AU.buf[o.key], now = AU.ctx.currentTime; sfx(o.key, { voice: true, queue: true, delay: o.delay || 0 }); TK.cur = { cat: o.cat, pri: o.pri, b, t0: now + (o.delay || 0), v: voiceSrc[voiceSrc.length - 1] }; if (murmurSrc) murmurSrc.g.gain.setTargetAtTime(0.08, now, 0.15); if (o.on) o.on(); if (window.__evlog) window.__evlog.push([+S.t.toFixed(2), 'TALK', o.cat, +b.duration.toFixed(1)]); }
function talkEndSoon() {   // 기다리는 말이 있을 때: 긴 말은 다음에 쉬는 자리에서 마친다
  const c = TK.cur; if (!c || c.cut || c.b.duration < 4) return; const now = AU.ctx.currentTime, r = restsOf(c.b).find(t => c.t0 + t > now + 0.05); if (r == null || c.t0 + r > voiceEnd - 0.5) return;
  if (window.__evlog) window.__evlog.push([+S.t.toFixed(2), 'REST', c.cat, +(c.b.duration - r).toFixed(1)]);
  c.cut = true; const at = c.t0 + r; try { c.v.g.gain.setTargetAtTime(0, at, 0.04); c.v.s.stop(at + 0.25); } catch (e) {} voiceEnd = at + 0.1;
}
function talk(o) {
  o = { pri: 2, wait: 4, delay: 0, ...o }; if (!AU.ctx || AU.muted || !AU.buf[o.key]) { if (o.on) o.on(); return false; }
  const left = voiceLeft(), c = TK.cur;
  if (o.pri < 2) { if (left > 0 || TK.q.length) return false; talkNow(o); return true; }
  if (left <= 0 && !TK.q.length) { talkNow(o); return true; }
  if (c && left > 0.5 && c.cat === o.cat && !c.cut) return true;   // 바로 그 말을 하고 있다
  o.exp = AU.ctx.currentTime + o.wait; TK.q = TK.q.filter(x => x.cat !== o.cat); TK.q.push(o); TK.q.sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0));
  if (o.urgent && c && c.pri < 2 && left > 0.3) { if (window.__evlog) window.__evlog.push([+S.t.toFixed(2), 'YIELD', c.cat, +left.toFixed(1)]); quiet(c.v, 0.3); c.cut = true; voiceEnd = AU.ctx.currentTime + 0.3; } else talkEndSoon();
  return true;
}
function talkTick() {
  if (!AU.ctx || !TK.q.length) return; const now = AU.ctx.currentTime; TK.q = TK.q.filter(o => { const live = now <= o.exp && (!o.ok || o.ok()); if (!live && window.__evlog) window.__evlog.push([+S.t.toFixed(2), 'DROP', o.cat, now > o.exp ? '늦음' : '지나감']); return live; });
  if (!TK.q.length) return; if (now < voiceEnd + 0.06) { talkEndSoon(); return; } talkNow({ ...TK.q.shift(), delay: 0 });
}
function talkClear() { TK.q.length = 0; murmurStop(); }
let murmurSrc = null;
function murmurStop() { if (murmurSrc) { quiet(murmurSrc, 0.25); murmurSrc = null; } }
function murmur(cat) {   // 숨어서 조는 소리 · 휘파람: 작게 깔린다. 누가 말하면 더 작아지고, 숨은 곳에서 나오면 그친다
  if (!AU.ctx || AU.muted || murmurSrc) return; let pool = (VOICES[cat] || []).filter(k => AU.buf[k]); if (!pool.length) return; if (pool.length > 1) pool = pool.filter(k => k !== VO.prev[cat]);
  const k = VO.prev[cat] = pool[Math.floor(Math.random() * pool.length)], s = AU.ctx.createBufferSource(), g = AU.ctx.createGain(), me = { s, g }; s.buffer = AU.buf[k]; g.gain.value = voiceLeft() > 0 ? 0.08 : 0.34; s.connect(g); g.connect(AU.voice); s.start(); murmurSrc = me; s.onended = () => { if (murmurSrc === me) murmurSrc = null; };
}
function murmurTick() { if (!murmurSrc) return; if (S.mode !== 'play' || S.heung.state !== 'hide' && !(S.work && S.work.wake)) { murmurStop(); return; } murmurSrc.g.gain.setTargetAtTime(voiceLeft() > 0 || TK.q.length ? 0.08 : 0.34, AU.ctx.currentTime, 0.2); }
function voice(cat, o = {}) {
  let pool = (VOICES[cat] || []).filter(k => AU.buf[k]); if (!pool.length) return false;
  if (pool.length > 1) pool = pool.filter(k => k !== VO.prev[cat]);
  const k = pool[Math.floor(Math.random() * pool.length)]; if (!talk({ key: k, cat, ...o })) return false; VO.prev[cat] = k; return true;
}
let hurryShown = -1, lastTick = -1;
// 도깨비 목소리: 여러 가지를 돌려 쓰고, 말풍선 글도 목소리와 맞춘다
const DV = {
  // 2026-12-12: 도깨비는 돈 걷는 존재가 아니라 일을 훼방 놓는 놀이꾼 — 옛 녹음 dok_angry3·dok_fine·dok_fine2·dok_fine3(벌금·엽전)은 쓰지 않는다(파일은 둠)
  angry: [['d_angry', null], ['dok_angry2', '뚝딱! 나왔다!'], ['dok_angry4', '방망이 맛 좀 볼래?'], ['dok_angry5', '일은 무슨 일! 놀자, 놀아!'], ['dok_angry6', '노는 흥부를 왜 일 시키느냐!'], ['dok_angry7', '놀부야~ 일 냄새 난다~']],
  fine: [['dok_fine4', '뚝딱! 일은 그만, 흐흐흐!'], ['dok_fine5', '흐흐, 이제 좀 놀아라!'], ['dok_fine6', '오늘도 훼방 완료!']],
  muk: [['d_muk', null], ['dok_muk2', '냠냠냠~ 이 맛에 산다!'], ['dok_muk3', '쫄깃쫄깃~ 오늘은 봐준다!']],
};
// 잡혔을 때 흥부 말 · 도깨비가 나타났을 때와 도깨비에게 잡혔을 때 놀부 말(12-27 아강님 수정요청 사운드 008 · 009, 모든 편). 글은 voice_lines.json 과 같게.
// 아강님 녹음(보이스앱)이 들어오면 말풍선과 함께 소리가 나고, 그 전에는 말풍선만 나온다
const HV = {
  caught: [['heungbu_caught_04', '에구에구, 잡혔네!'], ['heungbu_caught_05', '아이쿠야~ 또 잡혔네!'], ['ipchun_heungbu_caught_01', '내 글자가 왜 이렇게 삐뚤빼뚤하지?', 'ipchun']],
  dokAppear: [['nolbu_dokappear_01', '도깨비다! 묵 어디 뒀지?'], ['nolbu_dokappear_02', '어이쿠, 하필 지금!'], ['nolbu_dokappear_03', '저리 가라, 이 방망이 놈아!']],
  dokCaught: [['nolbu_dokcaught_01', '아이고, 도깨비한테 잡혔네!'], ['nolbu_dokcaught_02', '엉엉, 다 잃었다!'], ['nolbu_dokcaught_03', '분하다! 처음부터 다시 하자!']],
};
for (const arr of [...Object.values(DV), ...Object.values(HV)]) for (const [k] of arr) if (!SND[k]) SND[k] = k;
const hvPick = cat => { const L = HV[cat].filter(a => !a[2] || a[2] === EP.id); return pick(`hv_${cat}_${L.length}`, L); };
function hvSay(cat, who, delay = 0) { const [k, t] = hvPick(cat); talk({ key: k, cat, delay, wait: 4, urgent: true, ok: cat === 'caught' ? () => !!S.work : () => S.mode === 'play' && S.dok.length > 0, on: () => { say(who, t, 1.1 + t.length * 0.07); bubbles[bubbles.length - 1].keep = true; } }); return true; }   // 말풍선은 소리와 함께 뜬다
const talkQ = [];   // 조금 뒤에 이어지는 말(도깨비가 먼저 말하고 놀부가 받는다)
function dokSay(cat, poolKey, d, delay = 0.3) {
  const [k, t] = pick('dv_' + cat, DV[cat]);
  talk({ key: k, cat: 'dok', delay, wait: 2.5, urgent: true, ok: () => S.mode === 'play' && S.dok.length > 0, on: () => say('d', t || line(poolKey)[1], 1.8, d) });
}
function coinBurst(x, y, n, toHud = false) {
  for (let i = 0; i < n; i++) P.push({ k: 'coin', x, y: y - 80, vx: (Math.random() - 0.5) * 420, vy: -300 - Math.random() * 300, t: 0, life: toHud ? 1.1 : 0.9, toHud, r: Math.random() * 6 });
}
function dust(x, y, n = 6) { for (let i = 0; i < n; i++) P.push({ k: 'dust', x: x + (Math.random() - 0.5) * 40, y: y - 5, vx: (Math.random() - 0.5) * 160, vy: -40 - Math.random() * 60, t: 0, life: 0.6 + Math.random() * 0.3 }); }
function smoke(x, y, s = 1) { P.push({ k: 'smoke', x, y, t: 0, life: 0.9, s }); }
function stars(x, y) { for (let i = 0; i < 8; i++) P.push({ k: 'star', x, y, vx: Math.cos(i / 8 * 6.28) * 220, vy: Math.sin(i / 8 * 6.28) * 140 - 80, t: 0, life: 0.6 }); }
const petals = []; for (let i = 0; i < 26; i++) petals.push({ x: Math.random() * 1800, y: Math.random() * VH, v: 20 + Math.random() * 40, w: Math.random() * 6.28, s: 4 + Math.random() * 5 });

const GRANNIES = ['p_granny', 'p_farmer', 'p_woman', 'p_scholar'];
let nextDrowsy = 0;

function handleEvents() {
  const n = S.nolbu, h = S.heung;
  for (const e of S.events) {
    if (window.__evlog) window.__evlog.push([+S.t.toFixed(2), 'E', e.t]);
    switch (e.t) {
      case 'roundStart': playBgm('bgm_game', true); if (AU.bgm) AU.bgm.s.playbackRate.value = 1; hurryShown = -1; // 본게임 「추격 풍악」(12-27 아강님)
        if (e.round === 0) { talkClear(); voice('roundVoice', { delay: 0.3 }); /* 내레이션은 시작 이야기에서 나온다 */ } else sfx('janggu');
        sayL('roundStart', null, null, 0.5);
        if (e.round === 0 && S.mod && S.mod.id !== 'plain') popup(S.mod.name, VW / 2, 250, { world: false, size: 36, color: '#ffe27a', life: 3, vy: 0 }); break;
      case 'reveal': sfx(Math.random() < 0.5 ? 'scream1' : 'scream2', { vol: 0.9 }); if (e.bySearch) { sayL('foundBySearch'); popup('여기다!', e.x, e.y - 330, { color: '#a6ff8f', size: 40, life: 1.4 }); } else sayL('reveal'); popup('!', e.x, e.y - 270, { color: '#fff', size: 70, life: 0.6 }); break;
      case 'dive': sfx('swing'); sx('leap', { vol: 0.7 }); dust(n.x, n.y, 5); break;
      case 'faceplant': sfx('thud'); sx('flop', { vol: 0.8 }); sfx('whistle', { vol: 0.6, delay: 0.05 }); dust(n.x + n.face * 60, n.y, 10); cam.shake = 8; popup('헛!', n.x, n.y - 150, { color: '#fff' }); if (Math.random() < 0.7) sayL('faceplant'); else sayL('faceplantN'); break;
      case 'catch': sfx('catch'); sx('grab', { vol: 0.8 }); if (Math.random() < 0.6) hvSay('caught', 'h', 0.25); else if (!voice('caught', { delay: 0.25, wait: 4, urgent: true, ok: () => !!S.work })) { if (Math.random() < 0.5) sayL('caughtN'); else sayL('caughtH'); } cam.shake = 10; flash = 0.25; slow = 0.25; stars(e.x, e.y - 150); popup('잡았다!', e.x, e.y - 250, { color: '#fff3b0', size: 64, life: 1.2 }); vib(60); break;
      case 'bonusStart': sfx('coinBig'); sfx('fanfare', { vol: 0.6 }); sfx('eolssu', { delay: 0.5 }); coinBurst(e.x, e.y, 8, true); emote('n', 'n_cheer', 1.2); bonusT = S.t; say('h', '이제부터는 보너스요, 형님!', 2.2); break;
      case 'bonusCoin': sfx('coin', { vol: 0.7, rate: 1 + Math.min(1, (e.n % 12) * 0.06) }); coinPop = S.t; break;
      case 'bonusFlee': sfx('jump', { vol: 0.6 }); break;
      case 'brush': if (S.work && !S.work.wake) { if (S.work.taps < 2) S.work.said = false; else if (!S.work.said) { S.work.said = true; voice((VO.w = (VO.w || 0) + 1) % 2 ? 'backToWork' : 'grumble', { pri: 1 }); } }   /* 한 개 시작할 때마다 흥부가 일하며 한마디 */
        EL.tap = S.t; if (STACK[EP.id] && S.work && !S.work.wake && S.work.taps < S.work.need) stackPut(S.work.br || S.work.mk, S.work.taps / S.work.need); if (EP.id === 'sanggang' && S.work && S.work.taps < S.work.need) hangGam(S.work.br, S.work.taps / S.work.need); if (EP.id === 'daeboreum' && S.work && S.work.taps < S.work.need) { pourNuts(S.work.br, S.work.taps / S.work.need); sfx('scratch', { vol: 0.22, rate: 1.7 }); } sfx('wood', { vol: 0.5, rate: 0.9 + Math.random() * 0.3 }); if (EP.id === 'ipchun' && Math.random() < 0.5) sx('brush', { vol: 0.45 }); if (EP.id === 'ipchun') P.push({ k: 'ink', x: h.x + h.face * 40 + (Math.random() - 0.5) * 60, y: h.y - 40, t: 0, life: 0.4 }); break;
      case 'markDone': { const m = (S.marks || [])[e.i]; if (m) stackPut(m, 1); stars(e.x, e.y - 120); break; }
      case 'sheet': if (!S.breaches) voice('praise', { wait: 5 }); sfx('stamp'); sfx('coin', { vol: 0.8, rate: 1 + e.n * 0.08 }); P.push({ k: 'paper', x: h.x, y: h.y - 60, vx: (Math.random() - 0.5) * 100, vy: -260, t: 0, life: 0.9 }); break;
      case 'slip': { sfx('jump'); sx('zip', { vol: 0.7 }); dust(e.x, e.y, 10); popup('쏙!', e.x, e.y - 240, { color: '#fff3c4', size: 60, life: 0.9 }); if (LINES.slip) { const [w1, t1] = line('slip'); say(w1, t1, 1.5); } } break;   // 구석에 몰린 흥부가 놀부 옆을 빠져나간다
      case 'runAway': { sfx('jump'); sx('zip', { vol: 0.7 }); dust(e.x, e.y, 8); const [w1, t1] = line('trickRun'); say(w1, t1, 1.6); popup('튄다!', e.x, e.y - 250, { color: '#ffb3a1', size: 64, life: 1.0 }); } break;
      case 'bank': if (!voice('praise')) sayL('bank');   // 마당이 끝날 때 하던 일을 거둔다 (값은 한 장 · 한 곳마다 이미 받았다)
        extras.push({ img: GRANNIES[Math.floor(Math.random() * 4)], x: e.x + (h.face > 0 ? -1 : 1) * 210, y: Math.min(S.T.groundBot, e.y + 6), t: 0, life: 2.2, face: h.face }); break;
      case 'excuse': { const unseen = EXCUSES.map((_, i) => i).filter(i => !inDex(i) && !runExcuses.includes(i)); const i = unseen.length && Math.random() < 0.6 ? unseen[Math.floor(Math.random() * unseen.length)] : Math.floor(Math.random() * EXCUSES.length); runExcuses.push(i); say('h', EXCUSES[i], 1.2 + EXCUSES[i].length * 0.07); if (!inDex(i)) popup('새 변명! 도감에 기록', VW / 2, 230, { world: false, size: 28, color: '#cfe8ff' }); break; }
      case 'dokWarn': sfx('janggu', { vol: 0.8 }); say2(`도깨비가 온다! ${Math.round(e.t)}초 안에 도망!`, '#ffb3a1'); break;
      case 'dokWarnEnd': break;
      case 'dokRaid': emote('n', 'n_shock', 1.0); sfx('scratch'); cam.shake = 10; sayL('raid');
        for (let i = 0; i < 8; i++) P.push({ k: 'paper', x: e.x, y: e.y - 80, vx: (Math.random() - 0.5) * 520, vy: -300 - Math.random() * 200, t: 0, life: 1.2 });
        popup(e.lost > 0 ? `덮쳤다! −${won(e.lost)}` : '덮쳤다!', e.x, e.y - 300, { color: '#ff9b8a', size: 42, life: 1.8 }); break;
      case 'heungDokRun': sayL('dokRun'); dust(e.x, e.y, 5); break;   // 도깨비가 나온 틈에 놀부 반대편으로 달아난다
      case 'dokTaunt': { const who = line('dokTaunt'); say(who[0], who[1], 1.0 + who[1].length * 0.06, who[0] === 'd' ? (S.dok.find(x => Math.abs(x.x - e.x) < 2) || null) : null); } break;
      case 'workLost': if (e.lost > 0) popup(`−${won(e.lost)}`, n.x, n.y - 300, { color: '#ff9b8a', size: 40, life: 1.6 }); sayL('workLost'); break;
      case 'escaped': emote('n', 'n_scold', 1.2); sfx('hwhistle', { vol: 0.8 }); popup('놓쳤다…', n.x, n.y - 250, { color: '#d9e6ff', size: 36 }); if (!voice('scold', { wait: 4, ok: () => !S.work && S.mode === 'play' })) sayL('escaped'); break;
      case 'hide': break;
      case 'sneak': { const [, t] = line('sneak'); say('h', t, 1.4, null); break; }
      case 'fastCatch': emote('n', 'n_cheer', 1.2); sayL('fastCatch'); popup(`번개 잡기! +${won(e.bonus)}`, e.x, e.y - 360, { color: '#fff3a0', size: 46, life: 1.4 }); sfx('fanfare', { vol: 0.5 }); break;
      case 'peek': { const [, t] = line('hideHint'); say('h', t, 1.6, { x: e.x, y: e.y }, true); if (!murmurSrc) murmur(VO.n++ % 3 === 2 ? 'hideWhistle' : 'drowsy'); popup('?', e.x, e.y - 200, { color: '#ffe27a', size: 60, life: 0.8 }); break; }
      case 'spend': sfx('coin', { vol: 0.35, rate: 0.7 }); popup(((EP.tempt || {})[e.kind] || (e.kind === 'yeot' ? '엿 냠냠' : '꿀꺽')) + ' -1', e.x, e.y - 40, { color: '#ffb3a1', size: 30, life: 0.9 }); if (Math.random() < 0.35) { const [, t] = line('spend'); say('h', t, 1.4, { x: e.x, y: e.y + 120 }, true); } break;
      case 'dokSoon': emote('n', 'n_shock', 0.8); soonTick = 0; break;   // 3초 예고 (숫자와 북소리는 drawDokSoon)
      case 'dokAppear': emote('n', 'n_shock', 1.0); sfx('wood'); if (e.kind === 2) sx('stomp', { delay: 0.5 }); dust(e.x, e.y, 5); popup('도깨비다!', e.x, e.y - 300, { color: '#ff8a7a', size: 44 });
        { const d = S.dok.find(d => Math.abs(d.x - e.x) < 5) || { x: e.x, y: e.y }; dokSay('angry', 'dokAppear', d); talkQ.push({ at: S.t + 2.0, fn: () => { if (S.mode === 'play' && S.dok.length) hvSay('dokAppear', 'n'); } }); } break;   // 도깨비가 먼저, 놀부가 받는다
      case 'dokVanish': sfx('pop2'); smoke(e.x, e.y, 1.2); brooms.push({ x: e.x, y: e.y, t: 0, hit: 0, dir: Math.random() < 0.5 ? -1 : 1 }); break;   // 펑! 빗자루로 변한다
      case 'bonk': sfx('bonk'); sx('whoosh', { vol: 0.9 }); sx('thud', { delay: 0.3 }); { const dl = S.dok.find(d => d.state === 'laugh'); dokSaid = REC_TEXT[dokLaugh(dl ? dl.kind : 0)] || line('bonk')[1]; } cam.shake = 16; flash = 0.2; stars(e.x, e.y - 220); coinBurst(e.x, e.y, Math.min(10, e.fine), false); if (e.fine > 0) popup(`훼방 -${won(e.fine)}`, e.x, e.y - 300, { color: '#ff9b8a', size: 46, life: 1.5 }); { const d = S.dok.find(d => d.state === 'laugh'); if (d && Math.random() < 0.6) dokSay('fine', 'bonk', d, 0.35); else sayL('bonkN'); } vib([40, 40, 80]); break;
      case 'dokEat': { sx('clack', { vol: 0.7, delay: 0.1 }); for (const t of [0.6, 2.1, 3.6]) sx('munch', { vol: 0.7, delay: t }); const d = S.dok.find(d => d.state === 'eat') || { x: e.x, y: e.y }; dokSay('muk', 'dokEat', d, 0); } break;
      case 'throw': sfx('swing', { rate: 1.3 }); P.push({ k: 'mukfly', x: e.x, y: e.y - 120, tx: e.tx, ty: e.y, t: 0, life: 0.45 }); break;
      case 'mukSpawn': break;
      case 'mukGone': dust(e.x, e.y, 5); break;
      case 'jump': sfx('jump', { rate: 0.95 + Math.random() * 0.1 }); dust(e.x, e.y, 5); popup('뿅~', e.x, e.y - 230, { color: '#cfe8ff', size: 30, life: 0.6 }); break;
      case 'land': dust(e.x, e.y, 4); break;
      case 'jumpOver': { sfx('boing', { vol: 0.5, rate: 1.3 }); stars(e.x, e.y - 220); popup('훌쩍! 넘었다', e.x, e.y - 300, { color: '#a6ff8f', size: 36 }); const d = S.dok.find(x => Math.abs(x.x - e.x) < 5) || { x: e.x, y: e.y }; if (Math.random() < 0.6) say('d', line('jumpOverD')[1], 1.4, d); else sayL('jumpOver'); break; }
      case 'ssireumStart': { popups.length = 0; sfx('janggu'); sfx('boing', { delay: 0.1 }); cam.shake = 10; flash = 0.15; const d = S.ssireum && S.ssireum.d; if (d) say('d', line('ssireumD')[1], 1.6, d); popup('씨름 한 판!', e.x, e.y - 330, { color: '#fff3a0', size: 52, life: 1.2 }); vib(40); break; }
      case 'ssireumTap': sfx('wood', { vol: 0.35, rate: 0.8 + e.k * 0.8 }); cam.shake = Math.max(cam.shake, 3); break;
      case 'ssireumWin': emote('n', 'n_cheer', 1.4); sfx('thud'); sfx('coinBig', { delay: 0.2 }); sfx('eolssu', { delay: 0.35 }); cam.shake = 16; flash = 0.3; slow = 0.3; stars(e.x, e.y - 150); coinBurst(e.x, e.y - 100, 6, true); popup(`이겼다! 도깨비 방망이에서 +${won(e.reward)}`, e.x, e.y - 330, { color: '#a6ff8f', size: 44, life: 1.6 }); sayL('ssireumWin'); break;
      case 'ssireumLose': sayL('ssireumLose'); break;
      case 'roundRetry': talkQ.length = 0; talkClear(); retryN = hvPick('dokCaught'); retryV = false; bubbles.length = 0; popups.length = 0; sfx('scratch'); sfx('boing', { delay: 0.25 }); sfx('janggu', { delay: 0.6, vol: 0.7 }); cam.shake = 14; if (AU.bgm) AU.bgm.s.playbackRate.value = 1; vib([60, 40, 120]); break;
      case 'nolbuHide': sfx('whistle', { vol: 0.25, rate: 0.6 }); break;
      case 'dokLost': { const d = S.dok.find(x => x.state === 'lost') || { x: e.x, y: e.y }; say('d', line('dokLost')[1], 1.8, d); popup('?', e.x, e.y - 330, { color: '#fff', size: 60, life: 0.8 }); break; }
      case 'dokFound': { const d = S.dok.find(x => x.state === 'chase') || { x: e.x, y: e.y }; say('d', line('dokFound')[1], 1.4, d); sfx('pop'); break; }
      case 'dokGiveUp': sfx('pop2'); smoke(e.x, e.y, 1.2); brooms.push({ x: e.x, y: e.y, t: 0, hit: 0, dir: Math.random() < 0.5 ? -1 : 1 }); popup('도깨비가 포기했다!', e.x, e.y - 300, { color: '#a6ff8f', size: 38 }); sayL('dokGiveUp'); break;
      case 'dokCount': { sfx('boing'); const d = S.dok.find(x => x.state === 'count') || { x: e.x, y: e.y }; say('d', line('dokCount')[1], 1.8, d); popup(EP.w.lurePop, e.x, e.y - 330, { color: '#fff3a0', size: 36, life: 1.4 }); break; }
      case 'dokCountTick': if (e.n % 3 === 0) { const d = S.dok.find(x => x.state === 'count'); if (d) say('d', `${['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][(e.n - 1) % 10]}… ${e.n > 6 ? '어디까지 셌더라?' : ''}`, 1.2, d); } break;
      // ---- 경칩: 겨울잠 · 개구리 / 춘분: 송편 · 고랑 / 청명: 바람 · 묘목 / 곡우: 웅덩이 ----
      case 'sleepAgain': popup(e.first ? '쿨쿨… 또 잔다!' : '아이고, 또 잠들었다!', e.x, e.y - 240, { color: '#cfe8ff', size: 36, life: 1.1 }); { const [w0, t0] = line('wake'); say(w0, t0, 1.5); } murmur('drowsy'); break;
      case 'woke': sfx('thunder', { vol: 0.35, rate: 1.4 }); sfx('boing', { vol: 0.6 }); cam.shake = 6; popup('깼다!', e.x, e.y - 250, { color: '#a6ff8f', size: 48, life: 0.9 }); { const [w0, t0] = line('woke'); say(w0, t0, 1.4); } break;
      case 'frogHop': if (Math.abs(e.x - n.x) < 420 && Math.random() < 0.35) sfx('frog', { vol: 0.25, rate: 0.95 + Math.random() * 0.2 }); break;
      case 'frogOver': sfx('frog', { vol: 0.6 }); sfx('coin', { rate: 1.2 }); stars(e.x, e.y - 60); popup(`${EP.wt && EP.wt.frogPop || '개구리 훌쩍'}! +${e.pay}닢`, e.x, e.y - 260, { color: '#a6ff8f', size: 34 }); sayL('frogOver'); break;
      case 'frogNet': sfx('net'); sfx('frog', { delay: 0.1 }); sfx('coin', { delay: 0.15 }); popup(`채로 폭! +${e.pay}닢`, e.x, e.y - 260, { color: '#a6ff8f', size: 34 }); break;
      case 'frogBump': sfx('frog'); sfx('boing', { vol: 0.6 }); cam.shake = 6; popup(EP.wt && EP.wt.frogBumpPop || '개굴! 깜짝이야', e.x, e.y - 270, { color: '#ffb3a1', size: 38 }); if (!voice('frog')) sayL('frogBump'); vib(40); break;
      case 'feed': sfx('coin'); sfx('pop2'); popup(`${EP.wt && EP.wt.feedPop || '송편 냠'}! +${e.pay}닢`, e.x, e.y - 290, { color: '#a6ff8f', size: 32, life: 1.6 }); if (!voice('feed')) sayL('feed'); break;
      case 'dragStart': sx('grab', { vol: 0.6 }); say('n', '이놈! 논으로 가자!', 1.4); say('h', '아이고, 형님! 살살요!', 1.4, null, true); break;
      case 'dragEnd': sfx('cow', { vol: 0.6 }); popup('자, 갈아라!', e.x, e.y - 230, { color: '#fff3c4', size: 44, life: 0.9 }); break;
      case 'furrowDone': sfx('stamp'); sfx('cow', { vol: 0.5, delay: 0.1 }); cam.shake = 5; stars(e.x, e.y - 120); popup(e.help ? '뚝딱!' : wt('fixed'), e.x, e.y - 280, { color: '#a6ff8f', size: 42, life: 1.4 }); if (e.help && Math.random() < 0.6) sayL('help'); else sayL('fixed'); break;
      case 'planted': sfx('shovel', { vol: 0.8 }); sfx('stamp', { vol: 0.5 }); stars(e.x, e.y - 90); popup(wt('fixed'), e.x, e.y - 250, { color: '#a6ff8f', size: 34, life: 1.0 }); if (!voice('fixed', { wait: 5 }) && Math.random() < 0.5) sayL('planted'); break;
      case 'windStart': sfx('whistle', { vol: 0.5, rate: 0.5 }); popup(e.dir > 0 ? '봄바람 →→' : '←← 봄바람', VW / 2, 230, { world: false, size: 34, color: '#ffe0ee', life: 1.8 }); if (Math.random() < 0.6) sayL('windStart'); break;
      case 'windEnd': break;
      // 정월대보름 더위팔기
      case 'deowiCall': sfx('whistle', { vol: 0.5, rate: 1.4 }); say('h', '형님~! 형님~!', 1.2, null, true); popup('대답하면 진다! 먼저 외쳐라!', VW / 2, 230, { world: false, size: 34, color: '#ffe08a', life: 1.3 }); break;
      case 'deowiWon': sfx('fanfare', { vol: 0.45 }); say('n', '내 더위 사 가라!', 1.5); popup('더위 팔았다!', e.x, e.y - 300, { color: '#a6ff8f', size: 50, life: 1.3 }); popup('아이고 더워…', e.hx, e.hy - 250, { color: '#ffb3a1', size: 36, life: 1.6 }); emote('n', 'n_cheer', 1.0); break;
      case 'deowiLost': sfx('whistle', { vol: 0.6, rate: 0.6 }); say('n', '왜 부르느냐?', 1.0); say('h', '내 더위 사 가시오!', 1.6, null, true); popup('더위를 샀다…', e.nx, e.ny - 300, { color: '#ffb3a1', size: 44, life: 1.5 }); cam.shake = 4; break;
      case 'slide': sfx('whistle', { vol: 0.6, rate: 1.3 }); sfx('splash', { vol: 0.6 }); popup('주르륵~ 미끄러진다!', e.x, e.y - 270, { color: '#cfe8ff', size: 38 }); sayL('slide'); vib(40); break;
      case 'skid': dust(e.x, e.y, 4); if ((S.stats.skids || 0) <= 3) { popup(S.stats.skids === 1 ? '짚신이 없어 미끄럽다!' : '주르륵!', e.x, e.y - 260, { color: '#cfe8ff', size: 34 }); sfx('whistle', { vol: 0.4, rate: 1.5 }); } break;   // 가을 · 겨울 짚신 없이 돌아설 때 (19-73)
      case 'slideEnd': sfx('thud'); sfx('splash', { vol: 0.5 }); dust(e.x, e.y, 6); break;
      case 'slideCatch': popup('미끄러지다 잡았다!', e.x, e.y - 330, { color: '#fff3a0', size: 44, life: 1.4 }); sfx('fanfare', { vol: 0.5 }); break;
      case 'heungSlip': S.lastSlip = S.t; sfx('splash'); sfx('thud', { delay: 0.1 }); popup('흥부가 꽈당! 지금이다', e.x, e.y - 320, { color: '#a6ff8f', size: 42, life: 1.3 }); if (!voice('slip2')) sayL('heungSlip'); break;
      // ---- 우수: 터진 논둑 ----
      case 'carryStart': if (EP.id === 'seollal' && EL.s && S.t >= EL.t && S.t - EL.t < 1) { sfx('janggu', { vol: 0.3 }); break; }   /* 어르신이 덕담하는 동안은 다른 말을 얹지 않는다 */ sfx('janggu', { vol: 0.5 }); popup(e.n || (S.work && S.work.n) ? wt('carryNext') || '다음 터진 곳으로!' : wt('carryFirst') || '가자!', e.x, e.y - 320, { color: '#ffe27a', size: 36, life: 1.4 }); if (!voice('carry', { wait: 5, ok: () => !!S.work })) sayL('carry'); break;
      case 'carryTap': dust(e.x, e.y, 3); sfx('wood', { vol: 0.35, rate: 1.1 + Math.random() * 0.2 }); break;
      case 'carryLag': sfx('boing', { vol: 0.5 }); sayL('carryLag'); vib(30); break;
      // 가을 편 고유 규칙(2026-12-20, 제작지침 19-70)
      case 'helpCarry': sfx('pop2'); popup('제비가 까치를 데려왔다!', e.x, e.y - 300, { color: '#a6ff8f', size: 32, life: 1.6 }); sayL('help'); break;
      case 'swarmStart': sfx('whistle', { vol: 0.35, rate: 2.2 }); popup('앵앵~ 모기 떼!', VW / 2, 230, { world: false, size: 34, color: '#ffb3a1', life: 1.8 }); sayL('swarmStart'); vib(20); break;
      case 'swarmEnd': popup('모기가 물러갔다', VW / 2, 230, { world: false, size: 30, color: '#e8ffd0', life: 1.4 }); sayL('swarmEnd'); break;
      case 'ate': sfx('pop2', { rate: 0.8 }); popup({ seollal: '냠! 엿을 사 먹었다', ipdong: '냠! 배춧속을 먹었다' }[EP.id] || '냠! 포도를 먹었다', e.x, e.y - 290, { color: '#e6b3ff', size: 32, life: 1.6 }); sayL('ate'); break;
      case 'kkachiTaken': sfx('scratch'); popup(e.pen ? `까치밥을 주웠다… −${e.pen}닢` : '까치밥을 주웠다…', e.x, e.y - 260, { color: '#ffb3a1', size: 34, life: 1.8 }); sayL('kkachiTaken'); break;   // 놀부가 처진다: 흥부가 뒤를 힐끔거린다
      case 'carryLost': sfx('thud', { vol: 0.7 }); emote('n', 'n_shock', 1.0); cam.shake = 8; for (let i = 0; i < 10; i++) P.push({ k: 'dust', x: e.x + (Math.random() - 0.5) * 90, y: e.y - 30, vx: (Math.random() - 0.5) * 260, vy: -60 - Math.random() * 140, t: 0, life: 0.6 }); popup(wt('lost') || '놓쳤다! 흙짐을 버리고 튄다!', VW / 2, 340, { world: false, color: '#ffb3a1', size: 44, life: 1.4 }); break;
      case 'carryStep': dust(e.x, e.y, 4); sfx('wood', { vol: 0.3, rate: 0.7 }); sayL('carryTalk'); break;
      case 'carryEnd': sfx('thud', { vol: 0.5 }); dust(e.x - 40, e.y, 6); break;
      case 'load': if (STACK[EP.id]) { stackPut((S.breaches || []).find(b => b.x === e.x), 1); if (STACK[EP.id].wet) sfx('splash', { vol: 0.35, delay: 0.25 }); popup(wt('load'), e.x, e.y - 270, { color: '#f1d7a8', size: 30, life: 0.8 }); break; }
        if (EP.id === 'seollal') { const b = (S.breaches || []).find(b => b.x === e.x); giveBok(b); if (b) b.kid = S.t; }
        if (EP.id === 'sanggang') { hangGam((S.breaches || []).find(b => b.x === e.x), 1); sfx('wood', { vol: 0.6, delay: 0.2 }); popup(wt('load'), e.x, e.y - 300, { color: '#f1d7a8', size: 30, life: 0.8 }); break; }
        if (EP.id === 'daeboreum') { pourNuts((S.breaches || []).find(b => b.x === e.x), 1); sfx('pour', { vol: 0.6, rate: 1.35 }); sfx('wood', { vol: 0.5, delay: 0.3 }); popup(wt('load'), e.x, e.y - 230, { color: '#f1d7a8', size: 30, life: 0.8 }); break; }
        if (EP.wt) { sfx(EP.id === 'gogu' ? 'sack' : 'drip', { vol: 0.9 }); sfx('splash', { vol: 0.3, delay: 0.1 }); popup(wt('load'), e.x, e.y - 230, { color: '#f1d7a8', size: 30, life: 0.8 }); break; } sfx('pour', { vol: 0.9 }); for (let i = 0; i < 9; i++) P.push({ k: 'dust', x: e.x - 30 + (Math.random() - 0.5) * 70, y: e.y - 30, vx: (Math.random() - 0.2) * 160, vy: -60 - Math.random() * 120, t: 0, life: 0.5 }); popup(`흙짐 ${e.fill}/${e.of}`, e.x, e.y - 230, { color: '#f1d7a8', size: 30, life: 0.8 }); break;
      case 'breachFixed': if (EP.id === 'seollal') { { const b = (S.breaches || []).find(q => Math.abs(q.x - e.x) < 200 && q.done); if (b) { giveBok(b); b.kid = S.t; } } sfx('coin', { vol: 0.7 }); stars(e.x, S.spotY - 150); const b = S.breaches && S.breaches.find(q => Math.abs(q.x - e.x) < 200 && q.done) || { x: e.x }; elderBless(b); break; } sfx('stamp'); sfx('fanfare', { vol: 0.45 }); cam.shake = 6; stars(e.x, S.spotY - 120); popup(wt('fixed') || '둑을 막았다!', e.x, S.spotY - 260, { color: '#a6ff8f', size: 42, life: 1.5 }); if (!voice('fixed', { wait: 5 }) && !voice('praise', { wait: 5 })) sayL('fixed'); break;
      case 'breachNew': if (EP.wt) { sayL('breachNew'); break; } sfx('gush'); cam.shake = 8; popup('둑이 또 터졌다!', e.x, S.spotY - 260, { color: '#9fd0ff', size: 40, life: 1.6 }); if (Math.abs(e.x - n.x) > VW * 0.6) popup(e.x > n.x ? '둑이 또 터졌다! →' : '← 둑이 또 터졌다!', VW / 2, 250, { world: false, size: 34, color: '#9fd0ff', life: 1.6 }); if (!voice('breach')) sayL('breachNew'); break;
      case 'breachCall': if (EP.wt) { sfx(EP.id === 'gogu' ? 'splash' : 'drip', { vol: 0.35 }); popup(e.dir > 0 ? `${wt('call')} →` : `← ${wt('call')}`, VW / 2, 210, { world: false, size: 32, color: '#cfe8ff', life: 1.5 }); if (Math.random() < 0.5) sayL('breachCall'); break; } sfx('gush', { vol: 0.35 }); popup(e.dir > 0 ? `터진 곳 → ${e.water > 0.6 ? ' 물이 차오른다!' : ''}` : `← 터진 곳${e.water > 0.6 ? ' 물이 차오른다!' : ''}`, VW / 2, 210, { world: false, size: 32, color: e.water > 0.6 ? '#ff9b8a' : '#9fd0ff', life: 1.5 }); if (Math.random() < 0.5) sayL('breachCall'); break;
      case 'dokToBreach': { const d = S.dok.find(x => x.state === 'toBreach') || { x: e.x, y: e.y }; say('d', line('dokToBreach')[1], 1.8, d); popup(e.bx > n.x ? '도깨비가 둑으로 간다! →' : '← 도깨비가 둑으로 간다!', VW / 2, 250, { world: false, size: 34, color: '#ff8a7a', life: 1.8 }); break; }
      case 'dokSplash': { sfx('splash'); const d = S.dok.find(x => x.state === 'splash') || { x: e.x, y: e.y }; say('d', line('dokSplash')[1], 2.0, d); break; }
      case 'dokShoo': { const d = S.dok.find(x => Math.abs(x.x - e.x) < 8) || { x: e.x, y: e.y }; say('d', line('dokShoo')[1], 1.4, d); popup('물장난을 막았다!', e.x, e.y - 320, { color: '#a6ff8f', size: 34 }); sfx('pop'); break; }
      case 'breachHole': sfx('gush'); sfx('scratch', { vol: 0.5, delay: 0.1 }); cam.shake = 10; popup('도깨비가 둑에 구멍을 냈다!', e.x, S.spotY - 260, { color: '#ff9b8a', size: 40, life: 1.8 }); sayL('hole'); break;
      case 'flood': { sfx('scratch', { vol: 0.6 }); sayL('flood'); popup('물이 넘쳤다!', VW / 2, 250, { world: false, size: 34, color: '#9fd0ff', life: 1.6 }); break; }
      case 'dokCountEnd': { const d = S.dok.find(x => x.state === 'chase') || { x: e.x, y: e.y }; say('d', line('dokCountEnd')[1], 1.4, d); break; }
      case 'matGet': { sfx('pop2', { rate: 1.2 }); sfx('coin', { vol: 0.4, rate: 1.4 }); const rare = ['silk', 'bead', 'feather'].includes(e.k); P.push({ k: 'mat', ic: MAT_ICON[e.k], x: e.x, y: e.y, vy: -160, t: 0, life: 1.1 }); popup(`${MAT_NAME[e.k]} +1${e.src === 'pouch' ? ' (흥부 주머니에서!)' : ''}`, e.x, e.y - 110, { color: rare ? '#ffd0ff' : '#e8ffd0', size: rare ? 44 : 32, life: rare ? 1.8 : 1.2 }); if (rare) { sfx('fanfare', { vol: 0.5 }); flash = 0.15; sayL(e.k === 'feather' ? 'matFeather' : 'matRare'); } else if (e.src === 'search' && Math.random() < 0.35) sayL('matFound'); else if (e.src === 'pouch') sayL('matPouch'); else if (e.src === 'herb' && VOICES.herb) voice('herb', { pri: 1 }); break; }
      case 'dokMatGet': sfx('pop2', { rate: 1.2 }); sfx('coin', { vol: 0.4, rate: 1.4 }); P.push({ k: 'mat', ic: 'm_pat', x: e.x, y: e.y, vy: -160, t: 0, life: 1.2 }); popup(`팥 ${NUM.dokRule.matDrop.pat} · 한지 ${NUM.dokRule.matDrop.hanji} (도깨비 막이 재료)`, e.x, e.y - 150, { color: '#ffd9c0', size: 34, life: 1.6 }); break;
      case 'jipsinGet': sfx('fanfare', { vol: 0.5 }); sfx('pop2'); P.push({ k: 'mat', ic: 'it_jipsin', x: e.x, y: e.y, vy: -160, t: 0, life: 1.4 }); popup('짚신 +1', e.x, e.y - 110, { color: '#ffd0c0', size: 44, life: 1.8 }); stars(e.x, e.y); break;
      case 'searchStart': sfx('wood', { vol: 0.6, rate: 0.8 }); dust(e.x + 40, e.y, 8); if (!(S.heung.state === 'flee' && Math.abs(S.heung.x - n.x) < 420) && !S.dokSoon && voice('search', { pri: 1 })) { if (bubbleOk()) say('n', '여기엔 무엇이 들었을까?', 2.0); } else if (Math.random() < 0.12) sayL('search'); break;
      case 'searchJunk': sfx('boing', { vol: 0.4 }); popup(e.kind === 'dust' ? '먼지만 풀풀…' : '먹다 남은 엿…', e.x, e.y - 60, { color: '#d9d0c0', size: 30 }); dust(e.x, e.y + 60, 10); if (Math.random() < 0.15) sayL('searchJunk'); break;   // 지나가며 자주 뒤지므로 말은 가끔만
      case 'swallow': sfx('whistle', { vol: 0.4, rate: 1.6 }); popup('제비다!', VW / 2, 230, { world: false, size: 34, color: '#cfe8ff' }); break;
      case 'swallowMiss': popup('에이…', e.x, e.y - 280, { color: '#cfe8ff', size: 26 }); break;
      case 'itemUse': {
        const it = epItem(MT.ITEM(e.id)); sfx('pop'); popup(it.name + '!', e.x, e.y - 300, { color: '#fff3a0', size: 44 });
        if (e.id === 'pat') { cam.shake = 10; for (let i = 0; i < 14; i++) P.push({ k: 'dust', x: e.x + (Math.random() - 0.5) * 300, y: e.y - 40, vx: (Math.random() - 0.5) * 500, vy: -200 - Math.random() * 200, t: 0, life: 0.8, red: true }); sayL('itemPat'); }
        else if (e.id === 'nureongi') { popup('멍멍! 누렁이가 찾았다', e.hx, (e.hy || 600) - 320, { color: '#ffe27a', size: 40, life: 1.6 }); sfx('boing'); sayL('itemDog'); }
        else if (e.id === 'yeot') { sayL('itemYeot'); }
        else if (e.id === 'piri') { emote('h', 'h_cheer', 1.5); sfx('whistle', { rate: 1.4 }); popup('삐리리~ 흥부가 춤춘다', e.hx, (e.hy || 600) - 320, { color: '#c8ffb0', size: 40, life: 1.6 }); sayL('itemPiri'); }
        else if (e.id === 'sack') { sfx('thud'); cam.shake = 6; popup('흙 가마니를 털썩!', e.hx, (e.hy || 600) - 320, { color: '#ffe27a', size: 40, life: 1.4 }); sayL('itemSack'); }
        else if (e.id === 'ggultteok') { sayL('itemGgul'); }
        else if (e.id === 'bujeok') { flash = 0.2; sayL('itemBujeok'); }
        break; }
      case 'boostEnd': popup('꿀떡 기운 끝', n.x, n.y - 260, { color: '#ffd9a8', size: 28 }); break;
      case 'bokjori': popup(`복조리 +${won(e.add)}`, VW / 2, 360, { world: false, size: 48, color: '#ffe27a', life: 1.6 }); break;
      case 'mukGet': sfx('pop2'); popup('메밀묵 +1', n.x, n.y - 260, { color: '#e8ffd0', size: 32, life: 1.5 }); break;
      case 'coin': sfx('coin', { vol: 0.55, rate: 0.95 + Math.random() * 0.2 }); P.push({ k: 'coin', x: e.x, y: e.y - 20, vx: 0, vy: -200, t: 0, life: 0.9, toHud: true, r: 0 }); break;
      case 'roundEnd': loadBak(); bubbles.length = 0; goodJob = ''; let gv = false; talkClear(); if (e.met && LINES.goodJob) { const i = Math.floor(Math.random() * LINES.goodJob.length), k = (VOICES.goodJob || [])[i]; goodJob = LINES.goodJob[i][1]; if (k && AU.buf[k]) { talk({ key: k, cat: 'goodJob', delay: 0.3, wait: 6, urgent: true }); gv = true; } }   // 놀부의 '수고했다' — 녹음이 있으면 목소리, 없으면 말풍선만
        if (AU.bgm) AU.bgm.s.playbackRate.value = 1; if (!gv && !voice('narrRound')) sfx('eolssu'); sfx('janggu', { delay: 0.1 }); break;
      case 'bakStart': bakNow = ''; filmReady(...Object.keys(BAK).map(o => bakParts(o)[0]), 'sq_saw', 'sq_gold', 'sq_coins', 'sq_mud', 'sq_pay'); sawP = 0; sawTap = -9; playBgm('bgm_bak'); voice('bak', { delay: 0.3 }); break;
      case 'saw': sawTap = S.t; sfx(S.bak.taps % 2 ? 'saw' : 'saw2', { vol: 0.8, rate: 0.95 + Math.random() * 0.1 });   /* 쓱 · 싹 번갈아: 짧은 손톱질이라 겹쳐 웅웅거리지 않는다 */ for (let i = 0; i < 3; i++) P.push({ k: 'sawdust', x: VW / 2 + (Math.random() - 0.5) * 120, y: VH * 0.42, vx: (Math.random() - 0.5) * 300, vy: -100 - Math.random() * 150, t: 0, life: 0.7, world: false }); break;
      case 'bakOpen': bakNow = bakKey(e.outcome); if (FILM[bakNow].parts) filmReady(...bakParts(e.outcome)); flash = 0.6; cam.shake = 14;
        if (e.outcome === 'gold') { sfx('burstGourd'); sfx('coinBig', { delay: 1.0 }); sfx('fanfare', { delay: 1.1 }); for (let i = 0; i < 9; i++) sfx('coin', { delay: 1.9 + i * 0.24, vol: 0.5, rate: 0.9 + i * 0.05 }); sfx('coinBig', { delay: 2.6 }); sfx('jihwaja', { voice: true, delay: 3.2 }); sfx('laughN', { voice: true, delay: 5.2 }); }   // 옛 영상 대신 시퀀스 (19-46 · 19-52)
        else if (e.outcome === 'rice') { sfx('burstGourd'); if (!voice('narrBak', { delay: 0.4 })) sfx('eolssu', { voice: true, delay: 0.4 }); }
        else { sfx('burstGourd'); sfx('scratch', { delay: 0.2 }); sfx('boing', { delay: 0.5 }); }
        if (FILM[bakNow].parts) for (const [d, k, o] of BAKSND[e.outcome]) sfx(k, { delay: d, ...o });
        break;
      case 'trailDrop': sfx('coin', { vol: 0.25, rate: 1.5 }); break;
      case 'trailCoin': sfx('coin', { vol: 0.6, rate: 1.25 }); P.push({ k: 'coin', x: e.x, y: e.y - 20, vx: 0, vy: -200, t: 0, life: 0.9, toHud: true, r: 0 }); popup('+1', e.x, e.y - 120, { color: '#ffe27a', size: 30, life: 0.9 }); break;
      case 'quizStart': sfx('janggu', { vol: 0.6 }); sfx('wood', { delay: 0.2 }); break;
      case 'quizAnswer': if (e.right) { sfx('fanfare', { vol: 0.6 }); sfx('coinBig', { delay: 0.15 }); } else { sfx('boing', { vol: 0.6 }); } break;
      case 'result': for (const k of Object.keys(IMG)) if (k.startsWith('bak/')) delete IMG[k];   /* 큰 그림이라 다 보고 나면 비운다 */ playBgm('bgm_title'); sfx('jingle'); break;
    }
  }
  S.events.length = 0;
}

// ---------- 그리기 도우미 ----------
const K = { char: 0.74, ppl: 0.74 * 0.62 / 0.55, prop: 0.64, item: 0.2 };
// 계절 빛(제작 2-8): 인물 그림에 그 계절 공기 색을 살짝 섞어 배경에서 튀지 않게 한다. 그림 파일은 그대로 두고, 처음 그릴 때 한 번 만들어 둔다.
const LIT = new Map(), LIT_NAME = /^(n_|h_|d\d?_|[ae]_[wgb]_|mg_h|ev_n|p_(wife|kids|granny|farmer|woman|scholar))/;
function litImg(name, im) {
  const L = NUM.seasonLight && NUM.seasonLight[MT.seasonOf(M.cur)]; if (!L || !LIT_NAME.test(name) || !im.width) return im;
  let c = LIT.get(im); if (c) return c;
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = L.mix; g.fillStyle = L.tint; g.fillRect(0, 0, c.width, c.height);
  LIT.set(im, c); return c;
}
function spr(name, x, y, scale, face = 1, { rot = 0, alpha = 1, sx = 1, sy = 1, anchorY = 1 } = {}) {
  const im0 = IMG[name], im = im0 && litImg(name, im0);
  if (!im) { ctx.fillStyle = '#c33'; ctx.fillRect(x - 30, y - 120, 60, 120); return; }
  const w = im.width * scale, h = im.height * scale;
  ctx.save();
  ctx.translate(x, y); if (rot) ctx.rotate(rot);
  ctx.scale(face * sx, sy);
  ctx.globalAlpha = alpha;
  ctx.drawImage(im, -w / 2, -h * anchorY, w, h);
  ctx.restore();
}
// 바람에 흔들리는 나무(우수 버드나무): 그림을 가로 줄 × 세로 칸으로 잘라 줄마다 옆으로 민다.
// 줄기·뿌리(가운데·아래)는 그대로, 늘어진 가지는 아래로 갈수록·줄기에서 멀수록 더 흔들린다.
const SWAY = {};
const SUMMER_FG = ['ipha','soman','mangjong','dano','haji','soseo','daeseo','ipchu','cheoseo','baengno','chuseok','chubun','hallo','sanggang'];   // 여름 · 가을: 같은 그림 틀(앞 나무는 화면 왼쪽에 따로)
const AUT_FG = ['ipha','soman','mangjong','dano','haji','soseo','daeseo','ipchu','cheoseo','baengno','chuseok','chubun','hallo','sanggang'];   // 여름 · 가을: 앞 나무는 화면이 아니라 땅(배경 이음매 자리)에 고정 — 놀부를 따라오지 않는다(12-22 아강님 지적, 여름은 온전한 푸른 나무로 바꿔 같은 날 고침)
const NO_FG = ['ipchu', 'seollal', 'daeboreum'];   // 앞 나무 · 앞 가지를 그리지 않는 편 — 입추는 배경 세 장에 감나무가 이미 그려져 있다(12-22 아강님 결정). 설날 · 정월대보름도 배경 세 장에 나무가 그려져 있다(12-23)
function swayTree(name, x, y, scale, phase = 0) {
  const im = IMG[name]; if (!im) return;
  const W = im.width, H = im.height, ROWS = 40, COLS = 9, rh = Math.ceil(H / ROWS), cw = Math.ceil(W / COLS);
  let m = SWAY[name];
  if (!m) {   // 속이 빈(투명한) 칸은 그리지 않는다 (한 번만 계산)
    m = SWAY[name] = new Uint8Array(ROWS * COLS).fill(1);
    try {
      const c = document.createElement('canvas'); c.width = COLS * 4; c.height = ROWS * 4; const g = c.getContext('2d');
      g.drawImage(im, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data;
      for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
        let a = 0; for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 4; xx++) a += d[(((r * 4 + yy) * c.width) + q * 4 + xx) * 4 + 3];
        m[r * COLS + q] = a > 0 ? 1 : 0;
      }
    } catch (e) { /* 막히면 전부 그린다 */ }
  }
  const t = S.t + phase, A = 15 * (S.wind ? 2.2 : EP.id === 'usu' ? 1 : 0.55);   // 가장 많이 흔들릴 때 옆으로 15(그림 기준 픽셀)
  const gust = 0.3 + 0.25 * Math.sin(t * 0.45);   // 바람이 한쪽으로 미는 정도 (천천히 세졌다 약해짐)
  ctx.save(); ctx.translate(x - W * scale / 2, y - H * scale); ctx.scale(scale, scale);
  const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  for (let r = 0; r < ROWS; r++) {
    const sy = r * rh, hh = Math.min(rh, H - sy); if (hh <= 0) break;
    const v = (sy + hh / 2) / H;
    const wy = ss(0.05, 0.62, v) * (1 - ss(0.74, 0.82, v));   // 위(가지 뿌리)는 고정 → 가지 끝에서 최대 → 뿌리는 고정
    for (let q = 0; q < COLS; q++) {
      if (!m[r * COLS + q]) continue;
      const sx = q * cw, ww = Math.min(cw + 2, W - sx), u = (sx + cw / 2) / W;
      const wx = ss(0.10, 0.42, Math.abs(u - 0.47));   // 줄기 가까이는 덜 흔들림
      const wave = gust + 0.75 * Math.sin(t * 1.3 + v * 3.4 + u * 2.6) + 0.25 * Math.sin(t * 3.1 + v * 6 + u * 4.5);
      const dx = A * wy * wx * wave;
      ctx.drawImage(im, sx, sy, ww, Math.min(hh + 1, H - sy), sx + dx, sy, ww, Math.min(hh + 1, H - sy));
    }
  }
  ctx.restore();
}
function shadow(x, y, w) { ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.22, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
// ===== 글자 체계 (제작지침 19-15·19-17, 재미연구소 v2.2 Q2·Q7·Q8) =====
// 크기는 다섯 단계(이름표 24 · 본문 28 · 제목 36 · 큰 알림 48 · 화면 제목 72)로만 쓴다. 폰 가로 화면에서 24 = 12dp(안드로이드 최소 권장).
// 움직이는 글자(크기가 소수)는 그 크기를 살리되 24보다 작아지지 않게 한다. '큰 글씨' 설정이면 1.2배.
const FS = { label: 24, body: 28, head: 36, big: 48, title: 72 };
function fsz(size) {
  if (!Number.isFinite(size)) return size;
  const big = M && M.set && M.set.bigText ? 1.2 : 1;
  if (size !== Math.round(size)) return Math.max(FS.label, size) * big;
  const s = size <= 26 ? FS.label : size <= 31 ? FS.body : size <= 37 ? FS.head : size <= 60 ? FS.big : size <= 84 ? FS.title : size;
  return s * big;
}
// 글자 색은 넷: 먹 · 흰(한지 위 어두운 바탕·그림 위) · 주홍(경고) · 금빛(돈·보상 강조). 다른 색은 가장 가까운 뜻의 색으로 바꾼다.
const TXT = { ink: '#2A1C12', white: '#FFFFFF', red: '#C0392B', gold: '#FFE27A' };
const TC_CACHE = {};
function tc(c) {
  if (typeof c !== 'string') return c;
  if (TC_CACHE[c]) return TC_CACHE[c];
  let out = c; const m = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (m) {
    let h = m[1]; if (h.length === 3) h = h.split('').map(x => x + x).join('');
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16), L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    if (L < 0.6) out = (r > g + 50 && r > b + 50) ? TXT.red : TXT.ink;           // 어둡거나 중간 색(한지 위 글씨): 붉으면 주홍, 아니면 먹
    else if (r > g + 45 && r > b + 45) out = TXT.red;                                 // 밝은 붉은색(경고)
    else if (r > 200 && g > 170 && r - b > 55) out = TXT.gold;                       // 노랑·크림: 금빛
    else out = TXT.white;                                                            // 연두·하늘·회색·흰: 흰
  }
  return (TC_CACHE[c] = out);
}
function txt(s, x, y, { size = 32, color = '#fff', align = 'center', stroke = '#3b2414', sw = 7, base = 'middle', font = 'Jua' } = {}) {
  size = fsz(size); color = tc(color); if (color === TXT.red && sw && stroke === '#3b2414') stroke = '#FFF4E0';   // 주홍 글자는 밝은 테두리로 읽히게
  if (font === 'Jua' && size >= 40) { font = 'NanumBrush, Jua'; size = Math.round(size * 1.22); sw = Math.min(sw, 5); }   // 화면 글씨는 붓글씨 (작은 글씨는 읽기 쉽게 그대로)
  ctx.font = `${size}px ${font}, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
  if (sw) { ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function rrect(x, y, w, h, r, fill, stroke, lw = 4) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function panel(x, y, w, h) { rrect(x, y, w, h, 18, 'rgba(58,34,18,0.82)', '#e9c27a', 4); }

// ---------- 그리기: 놀이 ----------
function worldEntities() {
  const L = [];
  const n = S.nolbu, h = S.heung;
  for (const sp of SPOTS) L.push({ y: S.spotY - 2, draw: () => drawSpot(sp) });
  L.push({ y: n.y + (n.jumpT > 0 ? 80 : 0), draw: drawNolbu });   // 뛰어오른 놀부는 도깨비 앞에
  if (h.state !== 'hide') L.push({ y: h.y + (h.state === 'work' ? 1 : 0), draw: drawHeung });
  for (const d of S.dok) if (d.state !== 'gone') L.push({ y: d.y, draw: () => drawDok(d) });
  for (const e of extras) L.push({ y: e.y, draw: () => drawExtra(e) });
  for (const f of S.frogs || []) L.push({ y: f.y, draw: () => drawFrog(f) });
  for (const w of S.workers || []) L.push({ y: w.y, draw: () => drawWorker(w) });
  for (const t of S.trees || []) L.push({ y: t.y - 1, draw: () => drawSapling(t) });
  for (const m of S.marks || []) L.push({ y: m.y, draw: () => drawMark(m) });
  if (EP.id === 'seollal') for (const b of S.breaches || []) if (Math.abs(b.x - cam.x - VW / 2) <= VW) L.push({ y: S.T.groundTop + 70, draw: () => { const y = S.T.groundTop + 22; drawSite(b, y); drawBokKids(b); if (b.done && !(EL.b === b && S.t - EL.t < 3.2)) txt('✓', b.x, y - 180, { size: 44, color: '#a6ff8f', sw: 7 }); } });
  L.sort((a, b) => a.y - b.y);
  return L;
}
function drawSpot(sp) {
  const map = { straw: 's_straw', jang: 's_jang', yeot: 's_yeot', well: 's_well', tavern: 's_tavern' };
  const ds = depthScale(S, S.spotY);
  const h = S.heung;
  const hiding = h.state === 'hide' && SPOTS[h.spot] === sp, im = IMG[map[sp.kind]], H = spotSize(EP.id, sp.kind)[0] * ds, sc = im ? H / im.height : 0, wd = im ? im.width * sc : 200;   // 그림 크기와 상관없이 실제 크기표(spots.js)대로
  if (hiding) { // 엉덩이가 삐져나온다
    const wig = Math.sin(S.t * 9) * 0.06;
    spr('h_butt', sp.x + Math.max(46, wd / 2 - 18), S.spotY + 4, K.char * ds * 0.92, -1, { rot: wig });
  }
  shadow(sp.x, S.spotY + 4, wd * 0.5);
  if (sp.kind === 'tavern' && IMG.p_kids_j_0) spr(`p_kids_j_${Math.floor(S.t * 6) % 6}`, sp.x + 150 * ds, S.spotY + 2, K.prop * ds * 0.86);   // 설날: 제기 놓인 멍석 옆에서 제기 차는 아이들(12-23 아강님)
  if (im) spr(map[sp.kind], sp.x, S.spotY + 8, sc);
  if (hiding) {
    const ph = (S.t % 2.4);
    if (ph < 1.2) {
      const icon = sp.tempt ? ((EP.tempt || {})[sp.kind] || (sp.kind === 'yeot' ? '냠냠' : '꿀꺽')) : 'Zzz';
      txt(icon, sp.x + Math.max(60, wd / 2), S.spotY - Math.max(150, H * 0.8) - ph * 20, { size: 30, color: '#fff', sw: 6 });
    }
  }
}
function drawNolbu() {
  const n = S.nolbu, ds = depthScale(S, n.y), sc = K.char * ds;
  shadow(n.x, n.y, 70 * ds);
  let name = 'n_run1', bob = 0, rot = 0, sy = 1;
  let face = n.face;
  if (n.state === 'run') {
    if (n.moving || (animState.get(n) && animState.get(n).turnT < 0.2)) { name = runAnim(n, 'n', 300, true); face = 1; }
    else {
      runAnim(n, 'n', 300, false);
      // 흥부가 일을 안 하고 숨어 있으니 서 있는 놀부는 호령한다: 호령 시퀀스를 돌린다(2026-12-15 아강님: 호령이 맞다). 엽전 세는 그림은 흥부가 일할 때만
      if (IMG['seq/n_scold_0'] && S.heung.state !== 'work') name = seqKey('n_scold', S.t, 3.5);   // 호령 6컷 전체(팔짱→삿대질→주먹→발 구르기)를 초당 3.5컷으로
      else { name = 'n_coins'; sy = 1 + Math.sin(S.t * 3) * 0.012; }
    }
  } else if (n.state === 'dive') { name = 'n_dive'; bob = -40 * Math.sin(Math.min(1, n.st / S.T.nolbu.diveTime) * 3.14); }
  else if (n.state === 'faceplant') name = 'n_flat';
  else if (n.state === 'bonked') { name = 'n_bump'; }
  else if (n.state === 'startle') { name = seqKey('n_shock', n.st, 10); bob = -Math.abs(Math.sin(n.st * 10)) * 14; }
  else if (n.state === 'work' && S.work && S.breaches && n.moving) { name = runAnim(n, 'n', 300, true); face = 1; }
  else if (n.state === 'work' && S.work && S.work.phase === 'carry' && S.work.br && S.work.br.drag) { name = runAnim(n, 'n', 300, true); face = 1; }
  else if (n.state === 'work' && S.work && S.work.phase === 'carry' && S.work.lead <= 0) name = seqKey('n_scold', S.t, 6);   // 손을 멈추면 서서 호령만 한다 — 흥부는 멀어진다
  else if (n.state === 'work' && emoteFrame('n')) name = emoteFrame('n');
  else if (n.state === 'work') { name = 'n_coins'; sy = 1 + Math.sin(S.t * 6) * 0.02; }
  else if (n.state === 'ssireum') { const g = S.ssireum, k = g ? g.taps / g.need : 0; name = 'n_run1'; face = g && g.d.x > n.x ? 1 : -1; rot = (0.18 + k * 0.2 + Math.sin(S.t * 24) * 0.05) * face; rot /= face; }
  if (n.slideT > 0) { name = 'n_dive'; face = n.slideD; rot = 0; sy = 0.94; bob = 0; }   // 주르륵
  if (n.wading && n.state === 'run' && IMG.n_wade) { name = 'n_wade'; face = n.face; bob = Math.sin(S.t * 16) * 5; }
  let blink = n.invuln > 0 && n.state === 'run' ? 0.55 + 0.45 * Math.sin(S.t * 30) : 1;
  if (n.hidden) { blink = 0.55; sy *= 0.9; }
  let jz = 0;
  if (n.jumpT > 0) { const J = S.T.jump, k = 1 - n.jumpT / J.time; jz = J.height * 4 * k * (1 - k) * ds; name = k < 0.5 ? 'n_run2' : 'n_run1'; rot = (k < 0.5 ? -0.12 : 0.1); sy = 1 + (k < 0.15 ? -0.08 : 0.05); }
  const wear = M.wear || {}, body = MT.OUTFIT(wear.body);
  if (body && body.tint) { // 옷 색 (그림이 나오기 전까지 색으로 표시)
    spr(name, n.x, n.y + bob - jz, sc, face, { rot: rot * face, sy, alpha: blink });
    ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = body.tint; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(n.x, n.y - 2, 64 * ds, 14 * ds, 0, 0, 6.283); ctx.stroke(); ctx.restore();
  } else spr(name, n.x, n.y + bob - jz, sc, face, { rot: rot * face, sy, alpha: blink });
  if (n.hidden && !S.dokSoon) txt('쉿… 숨었다', n.x, n.y - 250 * ds, { size: 28, color: '#cfe8ff', sw: 6 });
  if (S.fx && S.fx.boostT > 0) { ctx.save(); ctx.globalAlpha = 0.35; spr(name, n.x - n.face * 40, n.y + bob, sc, face, { sy }); ctx.restore(); }
  if (wear.hand === 'fan' && n.state === 'run' && !n.moving) txt('🪭', n.x + n.face * 60, n.y - 200 * ds + Math.sin(S.t * 8) * 6, { size: 34, sw: 0 });

}
function drawHeung() {
  const h = S.heung, ds = depthScale(S, h.y), sc = K.char * ds; let K1 = 1;
  if (EP.id === 'seollal' && h.state === 'work' && S.work && S.work.phase === 'write') shadow(h.x - h.face * 100 * ds, h.y - 4, 165 * ds); else shadow(h.x, h.y, 55 * ds);   // 세배할 때는 엎드린 식구 넷 모두 아래에
  let name = 'h_run1', bob = 0, alpha = 1, sy = 1;
  let face = h.face;
  if (h.state === 'flee' || h.state === 'wander' || h.state === 'excuse') {
    name = runAnim(h, 'h', 330, true); face = 1;
    if (h.state === 'flee' && h.stamina < 0.35) { bob *= 0.5; const k = 1 + Math.sin(S.t * 12) * 0.1; ctx.save(); ctx.translate(h.x, h.y - 300 * ds); ctx.scale(k, k); if (!byBless(h.x)) txt('헉헉… 지금 잡아라!', 0, 0, { size: 30, color: '#a6ff8f', sw: 6 }); ctx.restore(); ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#a6ff8f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(h.x, h.y, 90 * ds, 22 * ds, 0, 0, 6.283); ctx.stroke(); ctx.restore(); }
  } else if (h.state === 'work' && S.work && EP.anim) {   // 봄 네 편: 편마다의 동작 시퀀스(초당 6컷) — 자는 중 · 옮기는 중 · 제자리 일
    const A = EP.anim, w = S.work, a = w.wake ? A.wake : w.phase === 'carry' ? A.carry : A.work, n = a[0]; K1 = a[1];
    let f = 0; if (w.wake) f = Math.floor(S.t * 3) % 6; else if (w.phase === 'carry') f = w.lead > 0 ? 0 : Math.floor(S.t * 8) % 6;
    else if (a[2] === 'throw' || a[2] === 'plant') { const u = S.t - EL.tap; f = !w.taps ? 0 : u < 0.07 ? 1 : u < 0.24 ? 2 : u < 1 ? 0 : 3; if (a[2] === 'plant') f = !w.taps ? 0 : u < 0.12 ? 1 : u < 0.26 ? 2 : u < 1 ? 0 : 3; }   // 던져 쌓기 · 모심기. 손을 멈추면 딴청(3)
    else if (a[2] === 'hang') { const u = S.t - EL.tap; f = !w.taps ? 0 : u < 0.06 ? 2 : u < 0.22 ? 3 : u < 0.4 ? 1 : u < 0.9 ? 2 : 4; }   // 상강: 누를 때마다 곶감 줄 하나를 들어 건다. 멈추고 있으면 몰래 한 입 먹는다
    else if (a[2] === 'fill') { f = w.taps ? 1 + Math.min(3, Math.floor((w.taps - 1) / Math.max(1, w.need - 1) * 4)) : 0; const u = S.t - EL.tap; if (w.taps && u > 0 && u < 0.18) { sy = 1 - 0.045 * Math.sin(u * 17.4); bob = -5 * Math.sin(u * 17.4); } }   // 대보름: 누를 때마다 광주리를 더 기울여 상의 바구니에 붓는다
    else if (a[2] === 'prog') f = Math.min(5, Math.floor(w.taps / w.need * 6)); else if (EP.id === 'seollal') { f = sebae(w); if (f === 4) { giveBok(w.br); if (IMG.mg_h_6 && S.t - w.br.giv > 0.26) f = 6; } const u = S.t - EL.tap; sy = u > 0 && u < 0.2 ? 1 - 0.05 * Math.sin(u * 15.7) : 1; } else if (a[2] === 'tap') f = w.taps ? 1 + Math.floor(S.t * 6) % 4 : 0;
    if (EP.id === 'seollal' && w.phase === 'carry' && w.lead > 0 && w.taps === 0 && EL.b && EL.b.giv && S.t - EL.b.giv < 2.6 && IMG.mg_h_6) { name = 'mg_h_6'; } else name = `${n}_${f}`; if (w.wake) { bob = Math.sin(S.t * 40) * (w.taps ? 1.5 : 0); sy = 1 + Math.sin(S.t * 3) * 0.02; }
    const dragged = w.phase === 'carry' && w.br && w.br.drag; if (dragged) { name = seqKey('h_caught', S.t); K1 = 1; bob = -Math.abs(Math.sin(S.t * 12)) * 5; }   // 논까지 끌려가는 동안은 버둥거리는 흥부(소와 쟁기는 논에서)
    if (A.plow && IMG.i_paper && !dragged) spr('i_paper', h.x - h.face * 205 * ds, h.y + 4, 0.44 * ds, -h.face, { rot: Math.sin(S.t * 14) * 0.03 });   // 소 뒤를 따르는 쟁기
  } else if (h.state === 'work' && S.work && S.work.phase === 'carry') { name = IMG.h_carry1 ? (S.work.lead > 0 || Math.floor(S.t * 7) % 2 ? 'h_carry1' : 'h_carry2') : runAnim(h, 'h', 330, true); if (!IMG.h_carry1) face = 1; bob = S.work.lead > 0 ? 0 : -Math.abs(Math.sin(S.t * 14)) * 6; }
  else if (h.state === 'work') { if ((EP.img || []).includes('h_write')) { name = 'h_write'; sy = 1 + Math.sin(S.t * 18) * 0.015; } else name = seqKey('h_write', S.t); }   // 우수처럼 편이 자기 일하는 그림(흙 메우기)을 가졌으면 그것을 그대로
  else if (h.state === 'cry') { name = seqKey('h_cry', S.t); }
  if (h.state === 'excuse' && h.st < 0.9) { name = seqKey('h_excuse', h.st); face = h.face; }
  { // 잡히는 순간엔 버둥, 사건에 맞춘 동작(서 있는 자세는 그림 한 장 그대로 — 움직임은 필요한 곳에만)
    const hst = animState.get(h), now = performance.now() / 1000, pv = drawHeung.pv || (drawHeung.pv = { s: null, caught: -9 });
    if (pv.s !== h.state) { if (h.state === 'work' && pv.s) pv.caught = now; pv.s = h.state; }
    if (h.state === 'work' && now - pv.caught < (EP.anim ? 0.45 : 1.0)) { name = seqKey('h_caught', now - pv.caught); K1 = 1; bob = 0; }
    const em = h.state !== 'flee' && h.state !== 'work' ? emoteFrame('h') : null; if (em) name = em;
  }
  if (h.grace > 0 && h.state !== 'work') alpha = 0.6 + 0.4 * Math.sin(S.t * 40);
  let ox = 0, oy = 0; { const w = S.work, pl = EP.id === 'mangjong' && h.state === 'work' && w && w.phase === 'write' && w.br && name.startsWith('pl_h'); if (!pl) EL.ox = null; else { const i = Math.min(4, Math.floor(Math.max(0, ((w.br.s || []).length - 1)) / 3)), to = w.taps ? w.br.x + h.face * ([104, 52, 0, -52, -104][i] - 74) - h.x : 0; EL.ox = EL.ox == null ? to : EL.ox + (to - EL.ox) * Math.min(1, frameDt * 12); ox = EL.ox; oy = w.taps ? -32 : 0; } }   // 모내기: 먼 줄부터 심으며 뒷걸음친다
  spr(name, h.x + ox, h.y + oy + bob, sc * K1, face, { alpha, sy });
  if (S.work && S.work.wake) for (let i = 0; i < 3; i++) { const k = (S.t * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - k; txt('쿨', h.x - h.face * (90 + k * 30), h.y - (110 + k * 110) * ds, { size: 24 + k * 14, color: '#FFFFFF', sw: 5 }); ctx.restore(); }
  if (h.freezeT > 0) txt(S.T.puddles && !S.fx.yeotT && S.lastSlip > S.t - 1.3 ? '꽈당!' : '꼼짝!', h.x, h.y - 300 * ds, { size: 36, color: '#ffe27a', sw: 6 });
}
// 도깨비 동작 12컷: dkAct(d, 'eat', 흐른 초, 초당 컷, 되풀이). 그림이 없으면 한 컷짜리 그림으로
function dkAct(d, act, t, fps, loop) { const p = ['d', 'd2', 'd3'][d.kind || 0]; let i = Math.floor(Math.max(0, t) * fps); i = loop ? i % 12 : Math.min(11, i); const n = `anim/${p}_${act}_${i}`; return IMG[n] ? n : dkName(d, 'd_' + act); }
// 도깨비 셋(19-54): 0 기본(d_) · 1 여자 도깨비(d2_) · 2 덩치 큰 도깨비(d3_). 그림이 없으면 기본 도깨비로
const DOK_PRE = ['d_', 'd2_', 'd3_'], DOK_SIZE = [1, 0.97, 1.24];
function dkName(d, name) { const k = d.kind || 0; if (!k) return name; let n = null; if (/^anim\/d[23]?_/.test(name)) return name; if (name.startsWith('anim/d')) n = 'anim/d' + (k + 1) + name.slice(6); else if (name.startsWith('d_') && !name.startsWith('d_broom')) n = DOK_PRE[k] + name.slice(2); return n && IMG[n] ? n : name; }   // 달리기 12컷·돌아서기 6컷도 도깨비마다(anim/d2R_0 …)
function drawDok(d) {
  const ds = depthScale(S, d.y), sc = K.char * ds * (DOK_SIZE[d.kind || 0] || 1);
  if (d.state === 'ssireum') { const g = S.ssireum, k = g ? g.taps / g.need : 0, wob = Math.sin(S.t * 26) * 0.08; shadow(d.x, d.y, 65 * ds); spr(dkAct(d, 'scold', S.t, 10, true), d.x, d.y, sc, d.x > S.nolbu.x ? -1 : 1, { rot: wob * (d.x > S.nolbu.x ? -1 : 1) - k * 0.35 * (d.x > S.nolbu.x ? -1 : 1) }); return; }
  if (d.state === 'flip') { const k = Math.min(1, d.st / 0.6); spr(dkName(d, 'd_bonk'), d.x + (d.x > S.nolbu.x ? 1 : -1) * k * 120, d.y - Math.sin(k * 3.14) * 160, sc, d.face, { rot: k * 3.14 * (d.x > S.nolbu.x ? 1 : -1), alpha: 1 - Math.max(0, d.st - 0.6) * 2.5 }); return; }
  if (d.state === 'count') { shadow(d.x, d.y, 65 * ds); spr(dkAct(d, 'eat', d.st, 8, true), d.x, d.y, sc, 1); const k = d.st / S.T.sieve.time; ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(d.x - 50, d.y - 290 * ds, 100, 10); ctx.fillStyle = '#ffd36b'; ctx.fillRect(d.x - 50, d.y - 290 * ds, 100 * (1 - k), 10); txt(`구멍 ${Math.max(1, (d.cnt || 0) + 1) * 37}개째…`, d.x, d.y - 320 * ds, { size: 24, color: '#fff3c4', sw: 5 }); return; }
  if (d.state === 'chase' && d.dazeT > 0) { shadow(d.x, d.y, 65 * ds); spr(dkAct(d, 'laugh', S.t, 10, true), d.x, d.y, sc, d.face, { rot: Math.sin(S.t * 9) * 0.06 }); txt('@_@', d.x, d.y - 290 * ds, { size: 34, color: '#fff3c4', sw: 6 }); return; }
  if (d.state === 'lost') { shadow(d.x, d.y, 65 * ds); spr(dkName(d, runAnim(d, 'd', 520, true)), d.x, d.y, sc, 1); txt(Math.floor(S.t * 2) % 2 ? '?' : '??', d.x, d.y - 300 * ds, { size: 46, color: '#fff', sw: 6 }); return; }
  if (d.state === 'splash') { shadow(d.x, d.y, 65 * ds); spr(IMG.d_splash && !d.kind ? 'd_splash' : dkAct(d, 'laugh', S.t, 10, true), d.x, d.y + Math.abs(Math.sin(S.t * 10)) * -10, sc, -1, { rot: Math.sin(S.t * 10) * 0.06 }); const k = d.st / S.T.breach.dokHole; ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(d.x - 50, d.y - 300 * ds, 100, 10); ctx.fillStyle = '#6fc3ff'; ctx.fillRect(d.x - 50, d.y - 300 * ds, 100 * k, 10); txt('첨벙첨벙! (다가가서 쫓아내라)', d.x, d.y - 330 * ds, { size: 26, color: '#cfe8ff', sw: 6 }); if (Math.random() < 0.3) P.push({ k: 'dust', x: d.x - 60 + (Math.random() - 0.5) * 60, y: d.y - 20, vx: (Math.random() - 0.5) * 200, vy: -180 - Math.random() * 120, t: 0, life: 0.45 }); return; }
  if (d.state !== 'appear') d.poofed = false;
  if (d.state === 'appear') {   // 몽당빗자루가 콩콩 뛰다가 펑! 하고 도깨비가 된다
    const k = Math.min(1, d.st / 0.7), B = 0.55;
    if (k < B) { const u = k / B, hop = Math.abs(Math.sin(u * 6.283)) * 46 * (1 - u * 0.3); shadow(d.x, d.y, 30 * ds); spr('d_broom1', d.x, d.y - hop, 0.95 * ds, 1, { rot: Math.sin(u * 12.6) * 0.22 }); return; }
    if (!d.poofed) { d.poofed = true; smoke(d.x, d.y, 1.4); sfx('pop'); }
    const u = (k - B) / (1 - B); shadow(d.x, d.y, 65 * ds * u); spr(dkAct(d, 'scold', u * 0.3, 10, false), d.x, d.y, sc * (0.45 + 0.55 * u + Math.sin(u * 3.14) * 0.12), d.face, { alpha: Math.min(1, u * 2) }); return;
  }
  shadow(d.x, d.y, 65 * ds);
  let name = runAnim(d, 'd', 260, true), bob = 0, face = 1;
  if (d.state === 'eat') { name = dkAct(d, 'eat', d.st, 8, true); face = d.face; }
  if (d.state === 'laugh') { name = d.st < 0.55 ? dkAct(d, 'bonk', d.st, 22, false) : dkAct(d, 'laugh', d.st - 0.55, 12, true); face = d.face; }   // 방망이를 휘두른 뒤(0.55초) 배를 잡고 웃는다
  spr(dkName(d, name), d.x, d.y + bob, sc, face);
  if (d.state === 'eat') { const k = d.st / (d.eatFor || S.T.dokkaebi.eatTime); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(d.x - 50, d.y - 290 * ds, 100, 10); ctx.fillStyle = '#9be36b'; ctx.fillRect(d.x - 50, d.y - 290 * ds, 100 * (1 - k), 10); }
}
// 사라진 도깨비: 펑 하고 몽당빗자루로 변해 땅에 탕, 탕, 탕 튀다가 옆으로 넘어진다
const BROOM_HOPS = [[0.34, 120], [0.28, 64], [0.22, 28]];   // [걸리는 초, 튀는 높이]
function drawBrooms(dt) {
  for (let i = brooms.length - 1; i >= 0; i--) {
    const b = brooms[i]; b.t += dt;
    const ds = depthScale(S, b.y), LIE = 0.84, END = 1.9;
    if (b.t > END) { brooms.splice(i, 1); continue; }
    let t = b.t, hop = 0, n = 0;
    for (const [dur, h] of BROOM_HOPS) { if (t < dur) { hop = Math.sin(t / dur * 3.1416) * h; break; } t -= dur; n++; }
    if (n > b.hit) { b.hit = n; sfx('wood', { vol: 1 - n * 0.22, rate: 1 + n * 0.12 }); dust(b.x + b.dir * n * 26, b.y, 3); }   // 땅에 닿을 때마다 탕!
    const x = b.x + b.dir * Math.min(b.t, LIE) * 92;
    shadow(x, b.y, (34 - hop * 0.12) * ds);
    if (b.t < LIE) spr('d_broom2', x, b.y - hop * ds, 0.95 * ds, b.dir, { rot: b.t * 9 * b.dir, anchorY: 0.5 });
    else { const u = b.t - LIE, wob = Math.sin(u * 22) * 0.16 * Math.max(0, 1 - u * 3); spr('d_broom3', x, b.y + 6, 0.95 * ds, b.dir, { rot: wob, alpha: Math.min(1, (END - b.t) * 3) }); }
  }
}
function drawExtra(e) {
  const ds = depthScale(S, e.y);
  const k = Math.min(1, e.t / 0.25), out = Math.max(0, (e.t - (e.life - 0.3)) / 0.3);
  shadow(e.x, e.y, 50 * ds);
  spr(e.img, e.x, e.y - Math.abs(Math.sin(e.t * 12)) * 6, K.ppl * ds, e.face, { alpha: k * (1 - out) });
}

function drawWorld(dt) {
  // 배경
  ctx.fillStyle = '#9fc8f0'; ctx.fillRect(0, 0, VW, VH);
  const shk = ST().shake ? cam.shake : 0;
  const cx = Math.round(cam.x + (shk ? (Math.random() - 0.5) * shk : 0));
  const cy = shk ? (Math.random() - 0.5) * shk : 0;
  ctx.save(); ctx.translate(-cx, cy);
  for (const s of BG.segs) if (s.x + s.w > cx && s.x < cx + VW) { ctx.drawImage(s.c, s.x, 0, s.w, VH); BGX.draw(s.n, s.c, s.x, 0, s.w / s.c.width); }   // 배경 움직임은 인물보다 뒤
  if (EP.tint) { ctx.fillStyle = EP.tint; ctx.fillRect(cx - 4, 0, VW + 8, VH); }
  // 이음 나무: 길 뒤쪽 가장자리에 서 있는 나무 (인물보다 뒤)
  for (const tx of BG.trees) { if (NO_FG.includes(EP.id)) break; if (tx > cx - 400 && tx < cx + VW + 400) { if (AUT_FG.includes(EP.id)) swayTree('fg_tree', tx, TUNING.groundTop + 6, 0.40, tx * 0.003); else if (SUMMER_FG.includes(EP.id)) { /* 여름: 앞 나무는 화면 왼쪽에 따로 */ } else if (EP.id !== 'ipchun') swayTree('fg_tree', tx, TUNING.groundTop + 6, 0.46 * 1367 / (IMG.fg_tree ? IMG.fg_tree.height : 1367), tx * 0.003); else spr('fg_tree', tx, TUNING.groundTop + 6, 0.46, 1); } }
  // 바닥 물건
  for (const c of S.coins) { const ds = depthScale(S, c.y); shadow(c.x, c.y, 16 * ds); spr('i_coin', c.x, c.y - 6 - Math.abs(Math.sin(S.t * 3 + c.bob)) * 8, 0.17 * ds, Math.cos(S.t * 3 + c.bob) > 0 ? 1 : -1, { sx: Math.max(0.2, Math.abs(Math.cos(S.t * 3 + c.bob))) }); }
  if (S.muk) { const ds = depthScale(S, S.muk.y); shadow(S.muk.x, S.muk.y, 30); spr('i_muk', S.muk.x, S.muk.y - Math.abs(Math.sin(S.t * 4)) * 10, 0.26 * ds); if (S.mode === 'play' && !S.work) txt('메밀묵 (주우세요)', S.muk.x, S.muk.y - 80 - Math.abs(Math.sin(S.t * 4)) * 8, { size: 24, sw: 5, color: '#e8ffd0' }); }
  if (S.thrown) spr('i_muk', S.thrown.x, S.thrown.y, 0.24, 1, {});
  // 체: 도깨비가 지나가면 구멍을 세느라 멈춘다
  for (const v of S.sieves || []) { if (v.used) continue; const ds = depthScale(S, v.y); shadow(v.x, v.y, 40 * ds); if (IMG.p_che) spr('p_che', v.x, v.y + 4, 100 / IMG.p_che.width * ds); else { ctx.save(); ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(v.x, v.y - 14, 42 * ds, 20 * ds, 0, 0, 6.283); ctx.stroke(); ctx.restore(); } if (Math.abs(v.x - S.nolbu.x) < 700) txt(wt('lureName'), v.x, v.y - 70 * ds - Math.abs(Math.sin(S.t * 2)) * 6, { size: 22, color: '#fff3c4', sw: 5 }); }
  // 우수: 터진 곳 (둑 뒤쪽 가장자리)과 논두렁 나물
  drawSpringGround();
  if (S.breaches && !S.T.breach.plow) drawBreaches();
  for (const c of S.herbs || []) { const ds = depthScale(S, c.y), ic = MAT_ICON[c.k], im = IMG[ic]; shadow(c.x, c.y, 16 * ds); if (im) spr(ic, c.x, c.y + 2, 62 / Math.max(im.width, im.height) * ds, 1, { rot: Math.sin(S.t * 2 + c.bob) * 0.06 }); else txt('🌿', c.x, c.y - 20, { size: 34, sw: 0 }); }
  // 재료 반짝이
  for (const c of S.sparks || []) {
    const ds = depthScale(S, c.y), b = Math.abs(Math.sin(S.t * 3 + c.bob)) * 8, im = IMG[MAT_ICON[c.k]];
    shadow(c.x, c.y, 18 * ds);
    if (im) spr(MAT_ICON[c.k], c.x, c.y - 4 - b, 54 / Math.max(im.width, im.height) * ds, 1);
    const tw = 0.5 + 0.5 * Math.sin(S.t * 7 + c.bob * 3);
    txt('✦', c.x + 22, c.y - 60 - b, { size: 20 + tw * 12, color: `rgba(255,250,200,${0.4 + tw * 0.6})`, sw: 0 });
  }
  // 뒤질 곳: 놀부 가까이 오면 표시, 보물 자리는 금빛 (통행첩)
  if (S.searched) {
    const ns = nearSearch(S);
    SEARCH_SPOTS.forEach((sp, i) => {
      if (S.searched.has(i) || Math.abs(sp.x - S.nolbu.x) > 700) return;
      const gold = S.opts && S.opts.hint && S.treasure.includes(i), y = S.spotY - (sp.hide != null ? 250 : 40);
      if (sp.hide == null) { const ds = depthScale(S, S.spotY); const n = sp.kind === 'jangdok' ? 'sp_jar' : 'sp_straw', im = IMG[n], sc = im ? SMALL[sp.kind] * ds / im.height : 0; if (im) { shadow(sp.x, S.spotY + 4, im.width * sc * 0.5); spr(n, sp.x, S.spotY + 6, sc); } }   // 작은 볏단 · 단지: 뒤질 수는 있어도 놀부가 숨지는 못한다
      const pul = i === ns ? 1 + Math.sin(S.t * 10) * 0.12 : 0.8;
      txt(gold ? '★' : '?', sp.x + 20, y - 40, { size: (gold ? 40 : 34) * pul, color: gold ? '#ffd23f' : i === ns ? '#fff3a0' : 'rgba(255,255,255,.6)', sw: 5 });
    });
  }
  if (S.nolbu.state === 'search') { const n = S.nolbu, k = n.st / S.T.mats.searchTime; rrect(n.x - 60, n.y - 290, 120, 16, 8, 'rgba(0,0,0,.5)'); rrect(n.x - 60, n.y - 290, Math.max(16, 120 * k), 16, 8, '#ffe27a'); }
  // 인물들 (깊이 순서)
  for (const e of worldEntities()) e.draw();
  if (S.breaches && !S.T.breach.plow && S.mode === 'play') drawBreachLabels();
  if (EL.s) drawBless();
  // 우수: 차오르는 물 (마당 아래쪽부터 잠긴다)
  if (S.T.breach && S.water > 0.03 && S.mode === 'play') { const T = S.T, L = S.water * (T.groundBot - T.groundTop) * T.breach.floodH, wy = T.groundBot - L + 14;
    const g = ctx.createLinearGradient(0, wy, 0, VH); g.addColorStop(0, 'rgba(120,180,230,.38)'); g.addColorStop(1, 'rgba(50,110,190,.62)'); ctx.fillStyle = g; ctx.fillRect(cx - 4, wy, VW + 8, VH - wy + 20);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 9; i++) { const rx = cx + ((i * 197 + S.t * 50) % (VW + 120)) - 60; ctx.fillRect(rx, wy + 3 + (i % 3) * 4, 70, 3); }
  }
  // 파티클(세계)
  drawBrooms(dt);
  drawParticles(dt, true);
  // 말풍선
  placedBubbles.length = 0;
  for (const b of bubbles) drawBubble(b);
  ctx.restore();
  // 제비 (하늘을 지나감)
  if (S.swallow) { const w = S.swallow, sx = w.x - cx, sy = 200 + Math.sin(w.t * 4) * 30, fl = Math.sin(S.t * 22) * 14;
    ctx.save(); ctx.translate(sx, sy); ctx.scale(w.dir, 1); ctx.fillStyle = '#1f2a4a'; ctx.beginPath(); ctx.moveTo(30, 0); ctx.quadraticCurveTo(0, -4 - fl, -26, -18 - fl); ctx.lineTo(-6, 2); ctx.lineTo(-40, 14); ctx.lineTo(-10, 8); ctx.quadraticCurveTo(10, 10, 30, 0); ctx.fill(); ctx.fillStyle = '#e8e2d0'; ctx.beginPath(); ctx.ellipse(10, 4, 12, 5, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(26, 0, 3, 0, 6.283); ctx.fill(); ctx.restore(); }
  // 꽃잎
  ctx.fillStyle = '#ffc0d6';
  const wd = S.wind ? S.wind.dir : 0;
  if (EP.weather === 'clear') { /* 보름달 뜬 맑은 밤: 꽃잎이 날리지 않는다 */ }
  else if (EP.weather === 'drip') { ctx.save(); ctx.fillStyle = 'rgba(220,238,255,.8)'; for (const p of petals.slice(0, 14)) { p.y += (300 + p.v * 4) * dt; if (p.y > VH) { p.y = -30; p.x = Math.random() * (VW + 200); } const x = ((p.x - cx * 0.2) % VW + VW) % VW; ctx.beginPath(); ctx.ellipse(x, p.y, 2.4, 7, 0, 0, 6.283); ctx.fill(); } ctx.restore(); }   // 경칩: 눈 녹은 물방울
  else if (EP.weather === 'rain') { ctx.save(); ctx.strokeStyle = 'rgba(215,232,250,.55)'; ctx.lineWidth = 2; ctx.beginPath(); for (const p of petals) { p.y += (520 + p.v * 6) * dt; p.x -= 90 * dt; if (p.y > VH) { p.y = -20; p.x = Math.random() * (VW + 200); } const x = ((p.x - cx * 0.2) % VW + VW) % VW; ctx.moveTo(x, p.y); ctx.lineTo(x - 5, p.y + 26); } ctx.stroke(); ctx.restore(); }   // 우수: 꽃잎 대신 봄비
  else if (EP.weather === 'leaf') { ctx.save(); ctx.fillStyle = 'rgba(96,170,70,.8)'; for (const p of petals.slice(0, 12)) { p.y += p.v * 0.8 * dt; p.x += Math.sin(S.t * 0.8 + p.w) * 26 * dt + wd * 420 * dt; if (p.y > VH) { p.y = -10; p.x = Math.random() * VW; } ctx.save(); ctx.translate(((p.x - cx * 0.2) % VW + VW) % VW, p.y); ctx.rotate(Math.sin(S.t + p.w) * 0.9); ctx.beginPath(); ctx.ellipse(0, 0, p.s * 1.5, p.s * 0.7, 0, 0, 6.283); ctx.fill(); ctx.restore(); } ctx.restore(); }
  else if (EP.weather === 'maple') { ctx.save(); for (const p of petals.slice(0, 14)) { p.y += p.v * 0.7 * dt; p.x += Math.sin(S.t * 0.9 + p.w) * 30 * dt + wd * 420 * dt; if (p.y > VH) { p.y = -20; p.x = Math.random() * (VW + 200); } ctx.fillStyle = p.w % 2 < 1 ? 'rgba(214,96,40,.85)' : 'rgba(232,170,52,.85)'; ctx.translate(p.x, p.y); ctx.rotate(S.t * 1.5 + p.w); ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566; ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); ctx.lineTo(Math.cos(a + 0.63) * 4, Math.sin(a + 0.63) * 4); } ctx.fill(); ctx.setTransform(1, 0, 0, 1, 0, 0); } ctx.restore(); }   // 가을 단풍잎
  else if (EP.weather === 'frost') { ctx.save(); for (const p of petals.slice(0, 18)) { p.y += (20 + p.v * 0.15) * dt; p.x += Math.sin(S.t * 0.5 + p.w) * 10 * dt; if (p.y > VH) { p.y = -10; p.x = Math.random() * VW; } const a = 0.35 + 0.4 * Math.sin(S.t * 3 + p.w * 5); ctx.fillStyle = `rgba(240,248,255,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 6.283); ctx.fill(); } ctx.restore(); }   // 상강 서리 반짝임
  else if (EP.weather === 'glow') { ctx.save(); for (const p of petals.slice(0, 16)) { p.y += Math.sin(S.t * 0.6 + p.w) * 12 * dt - 6 * dt; if (p.y < -10) p.y = VH; const a = 0.35 + 0.45 * Math.sin(S.t * 2.2 + p.w * 3); ctx.fillStyle = `rgba(255,236,140,${Math.max(0, a)})`; ctx.beginPath(); ctx.arc(((p.x + Math.sin(S.t * 0.5 + p.w) * 40 - cx * 0.2) % VW + VW) % VW, p.y, 3 + p.s * 0.3, 0, 6.283); ctx.fill(); } ctx.restore(); }
  else for (const p of petals) { p.y += p.v * dt; p.x += Math.sin(S.t + p.w) * 20 * dt - 15 * dt + wd * 620 * dt; if (p.y > VH) { p.y = -10; p.x = Math.random() * VW; } ctx.save(); ctx.translate(((p.x - cx * 0.2) % VW + VW) % VW, p.y); ctx.rotate(S.t + p.w); ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.6, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
  // 앞 가지
  // 우수의 앞 가지(버들강아지)는 가지 뿌리가 화면 왼쪽 위 모서리 밖에 걸려 바람에 살랑살랑(허공에 붙어 보이던 것 고침, 12-15). 다른 편은 뿌리 아래 가운데를 축으로 살짝 흔들림
  if (NO_FG.includes(EP.id)) { /* 앞 나무 없음 */ } else if (SUMMER_FG.includes(EP.id) && IMG.fg_branch && IMG.fg_tree) {
    // 여름: 자리를 맞바꿈 — 나무는 왼쪽 아래(잘린 줄기 쪽이 화면 밖), 가지는 오른쪽 위(잘린 뿌리 쪽이 화면 밖)
    const sw = (Math.sin(S.t * 0.9) * 0.018 + Math.sin(S.t * 2.3) * 0.006) * (S.wind ? 3 : 1);
    const ts = 0.46, tw = IMG.fg_tree.width * ts;
    if (!AUT_FG.includes(EP.id)) swayTree('fg_tree', tw / 2 - 28, TUNING.groundTop + 6, ts, 0.7);   // 가을 나무는 위에서 땅에 그렸다
    const im = IMG.fg_branch, k = 0.8;
    ctx.save(); ctx.translate(VW + 24, -16); ctx.rotate(sw); ctx.globalAlpha = 0.96; ctx.drawImage(im, -im.width * k, 0, im.width * k, im.height * k); ctx.restore();
  } else if (EP.id !== 'ipchun' && IMG.fg_branch) {
    const im = IMG.fg_branch, k = 0.82, sw = (Math.sin(S.t * 0.9) * 0.018 + Math.sin(S.t * 2.3) * 0.006) * (S.wind ? 3 : 1);
    ctx.save(); ctx.translate(-26, -14); ctx.rotate(0.1 + sw); ctx.globalAlpha = 0.96; ctx.drawImage(im, 0, 0, im.width * k, im.height * k); ctx.restore();
  } else spr('fg_branch', 60 - (cx * 0.15) % 40, 240, 0.7, -1, { alpha: 0.95, rot: Math.sin(S.t * 0.9) * 0.02 });
}
// ---- 봄 네 편의 절기 그림: 고랑 · 웅덩이 · 개구리 · 일꾼 · 묘목 · 고로쇠나무 · 물독 ----
const wt = k => (EP.wt && EP.wt[k]) || { lureName: '체', follow: '흥부 따라붙기', wake: '화면을 빠르게 누르세요', wakeLab: '깨우기' }[k] || '';
function furrow(x0, x1, y, live) {   // 갈아 놓은 고랑: 촉촉한 흙 두둑
  const a = Math.min(x0, x1), b = Math.max(x0, x1); if (b - a < 8) return; ctx.save(); ctx.globalAlpha = live ? 0.95 : 0.82;
  ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.ellipse((a + b) / 2, y + 4, (b - a) / 2 + 14, 13, 0, 0, 6.283); ctx.rect(a, y - 7, b - a, 22); ctx.fill();
  for (let x = a; x < b; x += 26) { const k = (x * 0.37) % 3; ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(x + 6, y - 4 + k, 17, 7, -0.25, 0, 6.283); ctx.fill(); ctx.fillStyle = '#4a2c18'; ctx.beginPath(); ctx.ellipse(x + 12, y + 8 + k, 15, 5, 0.2, 0, 6.283); ctx.fill(); }
  ctx.restore();
}
function drawSpringGround() {
  for (const f of S.furrows || []) furrow(f.x0, f.x1, f.y, false);
  if (S.work && S.work.phase === 'carry' && S.work.br && S.work.br.plow) { const b = S.work.br, h = S.heung; if (!b.walk) furrow(b.x0, b.x0 + Math.sign(b.x - b.x0) * Math.max(0, Math.abs(h.x - b.x0) - 150), b.y, true); if (!b.walk && S.work.lead <= 0 && Math.random() < 0.35) P.push({ k: 'dust', x: h.x - h.face * 190 + (Math.random() - 0.5) * 40, y: h.y - 4, vx: -h.face * (40 + Math.random() * 80), vy: -60 - Math.random() * 90, t: 0, life: 0.5 });
    const ds = depthScale(S, b.y); if (Math.abs(b.x - cam.x - VW / 2) < VW) { shadow(b.x, b.y, 30); rrect(b.x - 4, b.y - 130 * ds, 8, 130 * ds, 3, '#6b4a2b', '#3b2414', 2); ctx.fillStyle = UI.red; ctx.beginPath(); ctx.moveTo(b.x + 4, b.y - 128 * ds); ctx.lineTo(b.x + 64, b.y - 106 * ds + Math.sin(S.t * 6) * 5); ctx.lineTo(b.x + 4, b.y - 84 * ds); ctx.fill(); } }
  for (const p of S.puddles || []) { if (Math.abs(p.x - cam.x - VW / 2) > VW) continue; const w = p.w, hh = 24;
    ctx.save(); ctx.fillStyle = 'rgba(70,48,30,.5)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, w + 12, hh + 7, 0, 0, 6.283); ctx.fill(); const g = ctx.createLinearGradient(0, p.y - hh, 0, p.y + hh); g.addColorStop(0, 'rgba(96,120,128,.9)'); g.addColorStop(1, 'rgba(168,186,186,.88)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p.x, p.y, w, hh, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const k = (S.t * 0.9 + i * 0.37 + p.x) % 1, rx = p.x + ((i * 61) % 90 - 45) * w / 110; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.ellipse(rx, p.y + (i - 1) * 7, 5 + k * 26, 2 + k * 7, 0, 0, 6.283); ctx.stroke(); } ctx.restore(); }
}
function drawFrog(f) { const ds = depthScale(S, f.y); if (Math.abs(f.x - cam.x - VW / 2) > VW) return; shadow(f.x, f.y, (26 - f.z * 0.12) * ds); const im = IMG.frog; if (im) spr('frog', f.x, f.y - f.z * ds + 3, 62 / im.height * ds, f.dir, { rot: f.air > 0 ? (f.air > 0.25 ? -0.2 : 0.2) * f.dir : 0, sy: f.air > 0 ? 1.08 : 1 + Math.sin(S.t * 5 + f.x) * 0.04 }); }
function drawWorker(w) { const ds = depthScale(S, w.y), nm = ['p_farmer', 'p_scholar', 'p_woman', 'p_farmer', 'p_granny'][w.i % 5]; shadow(w.x, w.y, 50 * ds); spr(nm, w.x, w.y - (w.fed ? Math.abs(Math.sin(S.t * 7 + w.i)) * 8 : 0), K.ppl * ds, S.nolbu.x > w.x ? 1 : -1);
  const im = IMG.songpyeon; if (w.fed) txt('냠냠!', w.x, w.y - 330 * ds, { size: 24, color: '#a6ff8f', sw: 5 }); else if (im) { const y = w.y - 345 * ds + Math.sin(S.t * 4 + w.i) * 5; ctx.save(); ctx.fillStyle = 'rgba(255,250,240,.94)'; ctx.strokeStyle = UI.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(w.x, y, 46, 34, 0, 0, 6.283); ctx.fill(); ctx.stroke(); const s = 58 / im.width; ctx.drawImage(im, w.x - im.width * s / 2, y - im.height * s / 2, im.width * s, im.height * s); ctx.restore(); } }
function drawSapling(t) { const im = IMG.sapling; if (!im) return; t.age = (t.age || 0) + frameDt; const ds = depthScale(S, t.y), g = Math.min(1, t.age * 2.5), w = S.wind ? S.wind.dir * 0.14 : 0; spr('sapling', t.x, t.y + 3, 128 / im.height * ds * (0.6 + 0.4 * g + (t.age < 0.6 ? Math.sin(t.age * 10) * 0.08 : 0) + Math.min(0.35, t.age * 0.008)), t.k % 2 ? -1 : 1, { rot: w + Math.sin(S.t * 1.8 + t.k) * 0.03 }); }
// 설날: 평상 방석에 앉은 어르신 두 분, 그 앞에 떡국상(평상 → 어르신 → 상 차례로 그린다. 2026-12-27 아강님). 세배를 두드릴 때마다 함께 반절하고, 다 받으면 덕담을 한다
// 집마다 다른 어르신 다섯 쌍(2026-12-27 아강님). 쌍마다 제 목소리 · 제 덕담 [글, 소리, 누가], 한 마당 지날 때마다 다음 말
const BLESS = [
  [['새해 복 많이 받아라!', 'e_bok1', 'm'], ['아이고, 많이 컸구나!', 'e_grow', 'w'], ['부자 되거라, 허허허!', 'e_rich', 'm'], ['우애 있게 지내거라!', 'e_love', 'w'], ['올해도 건강하거라!', 'e_health', 'm'], ['새해 복 많이 받으렴!', 'e_bok2', 'w']],
  [['새해 복 많이 받으렴!', 'e2w_a', 'w'], ['글공부 열심히 하거라!', 'e2m_b', 'm'], ['항상 웃고 지내렴!', 'e2w_b', 'w'], ['새해 복 많이 받아라!', 'e2m_a', 'm']],
  [['올해도 풍년이다!', 'e3m_b', 'm'], ['새해 복 많이 받으렴!', 'e3w_a', 'w'], ['새해 복 많이 받아라!', 'e3m_a', 'm'], ['떡국 많이 먹고 쑥쑥 커라!', 'e3w_b', 'w']],
  [['새해 복 많이 받아라!', 'e4m_a', 'm'], ['원하는 일 다 이루렴!', 'e4w_b', 'w'], ['큰사람이 되거라!', 'e4m_b', 'm'], ['새해 복 많이 받으렴!', 'e4w_a', 'w']],
  [['아이고, 이쁘다, 내 강아지!', 'e5w_b', 'w'], ['새해 복 많이 받아라!', 'e5m_a', 'm'], ['건강이 제일이다!', 'e5m_b', 'm']]];
const pairOf = b => { const i = S.breaches ? S.breaches.indexOf(b) : -1; return i < 0 ? 0 : (i + S.round) % 5; };   // 같은 마당의 다섯 집은 모두 다른 쌍
const sebae = w => { const k = w.taps / w.need; return !w.taps ? 0 : k < 0.2 ? 1 : k < 0.35 ? 2 : k < 0.55 ? 3 : 4; };   // 세배 한 번: 서서 손 모으기 → 무릎 꿇기 → 큰절 → 일어나기. 두드린 만큼 나아가고 어르신이 같이 반절한다
const EL = { tap: -9, n: [0, 0, 0, 0, 0], b: null, t: -9, s: null };
function elderBless(b) { const p = pairOf(b), q = BLESS[p][EL.n[p]++ % BLESS[p].length]; EL.b = b; EL.t = S.t; EL.s = q; talk({ key: 'v_' + q[1], cat: 'elder', delay: 0.25, wait: 4, on: () => { EL.t = S.t; } }); }
const byBless = x => EP.id === 'seollal' && EL.s && EL.b && S.t >= EL.t && S.t - EL.t < 3.2 && Math.abs(x - EL.b.x) < 330;   // 덕담 말풍선 가까이: 흥부 글씨와 말풍선이 겹치지 않게 비킨다
function drawElders(b, y) {
  if (!IMG.elder_1m_0) { const im = IMG.jar; if (im) spr('jar', b.x, y + 14, 168 / im.height, 1); return; }
  const w = S.work, on = w && w.br === b && w.phase === 'write' && !w.wake, say = EL.b === b && S.t - EL.t < 3.2, left = on || say ? (S.heung.x <= b.x) : S.nolbu.x <= b.x, near = w && w.br === b && w.phase === 'carry';
  // 평상 앞다리 끝이 by + 20. 어르신은 방석 위(돗자리 뒤쪽), 상은 다리 넷이 모두 앞쪽 돗자리 안에 든다
  const by = y + 30; shadow(b.x, by + 13, 136); if (IMG.sb_bench) spr('sb_bench', b.x, by + 20, 270 / IMG.sb_bench.width, 1);
  for (const [k, dx] of [['m', -49], ['w', 49]]) {
    let f = 0; const sy = 1 + Math.sin(S.t * 2.2 + dx) * 0.008;
    if (on && w.taps) f = [0, 0, 1, 2, 3][sebae(w)]; else if (say) f = EL.s[2] === k ? 3 : 0; else if (near || b.done) f = Math.sin(S.t * 1.6 + dx) > 0.55 ? 3 : 0;
    shadow(b.x + dx, by - 77, 42); spr(`elder_${pairOf(b) + 1}${k}_${f}`, b.x + dx, by - 72, 0.41, left ? 1 : -1, { sy });
  }
  if (b.giv && !b.done && !(w && w.br === b)) { b.giv = b.hx = 0; }   // 세배를 마치지 못하고 떠나면 복주머니가 제자리로
  if (b.done && !b.giv) b.giv = S.t - 9;
  if (IMG.bok_0) drawBok(b, by); else if (IMG.sb_table) { shadow(b.x, by - 34, 40); spr('sb_table', b.x, by - 26, 85 / IMG.sb_table.width, 1); }
}
function drawBless() {   // 덕담 말풍선은 이름표 위에 그린다
  if (!EL.s || !EL.b || S.t - EL.t > 3.2 || S.t < EL.t || EP.id !== 'seollal' || S.mode !== 'play') return; const a = Math.min(1, (S.t - EL.t) * 6, (3.2 - S.t + EL.t) * 4), x0 = EL.b.x + (EL.s[2] === 'm' ? -49 : 49), y = S.T.groundTop + 22 - 212, t = EL.s[0]; ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.font = '32px Jua, sans-serif'; const w = ctx.measureText(t).width + 44, x = Math.min(cam.x + VW - w / 2 - 12, Math.max(cam.x + w / 2 + 12, x0)); labelRects.push({ x: x - cam.x, y, hw: w / 2, h: 60 }); rrect(x - w / 2, y - 29, w, 58, 28, '#fff8e6', '#8a4b1c', 4); ctx.beginPath(); ctx.moveTo(x0 - 11, y + 27); ctx.lineTo(x0, y + 46); ctx.lineTo(x0 + 12, y + 27); ctx.fillStyle = '#fff8e6'; ctx.fill(); txt(t, x, y + 1, { size: 32, color: '#a3271b', sw: 0 }); ctx.restore();
}
// 상강: 빈 걸이에 곶감 줄이 하나씩 걸린다(2027-01-01 아강님 「완료 전과 완료 후가 구별되게」). b.s = 걸린 줄 [칸, 던진 시각, 손 x, 손 y]
const GAM = { x: [129, 181, 238, 294, 351, 411], beam: 66, pv: 37 };
function hangGam(b, k) {
  if (!b) return; const h = S.heung, n = k >= 1 ? 6 : Math.min(5, Math.round(k * 6)), L = b.s = b.s || []; let j = 0;
  for (let i = L.length; i < n; i++) L.push([h.face < 0 ? 5 - i : i, S.t + 0.06 + j++ * 0.09, h.x + h.face * 78, h.y - 262]);
  if (j) sfx('swing', { vol: 0.25, rate: 1.5 });
}
function drawGamRack(b, y) {
  const im = IMG.gg_rack, g = IMG.gg_s; if (!im || !g) return false; if (b.was && !b.done) b.s = []; b.was = b.done; if (b.done && !(b.s && b.s.length)) b.s = [0, 1, 2, 3, 4, 5].map(i => [i, -9, 0, 0]);
  const s = SITE_H.sanggang / im.height, cw = g.width / 6, x0 = b.x - im.width * s / 2, y0 = y + 14 - im.height * s, L = b.s || [], full = L.length === 6 ? Math.max(...L.map(q => q[1])) + 0.28 : 1e9, v = S.t - full, j = v > 0 && v < 0.5 ? Math.sin(v * 25) * 0.02 * (1 - v * 2) : 0;
  shadow(b.x, y + 10, im.width * s * 0.5); ctx.save(); ctx.translate(b.x, y + 14); ctx.scale(1 - j, 1 + j); ctx.drawImage(im, -im.width * s / 2, -im.height * s, im.width * s, im.height * s); ctx.restore();
  for (const [i, t0, hx, hy] of L) { const u = (S.t - t0) / 0.24; if (u < 0) continue; const k = Math.min(1, u), tx = x0 + GAM.x[i] * s, ty = y0 + GAM.beam * s, x = hx * (1 - k) + tx * k, yy = hy * (1 - k) + ty * k - Math.sin(k * 3.14) * 22, a = S.t - t0 - 0.24, r = k < 1 ? (hx < tx ? 0.35 : -0.35) * Math.sin(k * 3.14) : Math.sin(a * 9) * 0.22 * Math.exp(-a * 2.6) + Math.sin(S.t * 1.5 + i * 0.7) * 0.018;
    ctx.save(); ctx.translate(x, yy); ctx.rotate(r); ctx.drawImage(g, i * cw, 0, cw, g.height, -cw * s / 2, -GAM.pv * s, cw * s, g.height * s); ctx.restore(); }
  return true;
}
// 정월대보름: 부은 부럼이 상의 바구니에 차오른다(2027-01-01 아강님 「채웠는데도 빈 바구니만 보여서」). bureom_f 3×3칸 — 0 빈 상, 호두 · 땅콩 · 밤 · 잣이 반씩 차서 8 가득
const BR_TO = [[-47, -138], [47, -118], [-23, -82], [55, -58]];   // 바구니 넷의 자리(상 가운데 · 발밑 기준)
function pourNuts(b, k) {   // k: 이번 자리의 두드리기가 찬 만큼(1이면 가득)
  const h = S.heung; if (!b) return; const last = k >= 1, lv = last ? 8 : Math.min(7, Math.round(k * 8)), from = b.to || 0; if (lv <= from && !last) return; b.to = Math.max(from, lv); (b.q = b.q || []).push([S.t + 0.3, b.to]);
  const y = S.T.groundTop + 36, x0 = h.x + h.face * 112, y0 = h.y - 168; for (let i = 0, n = last ? 12 : 9; i < n; i++) { const g = Math.min(3, Math.floor((from + (b.to - from) * (i + 0.5) / n) / 2)), q = BR_TO[g]; P.push({ k: 'nut', i: g === 3 ? 3 : g === 0 ? 2 : g === 1 ? 0 : 1, x: x0 + (Math.random() - 0.5) * 34, y: y0 + (Math.random() - 0.5) * 26, x1: b.x + q[0] + (Math.random() - 0.5) * 46, y1: y + q[1], up: 10 + Math.random() * 22, a: Math.random() * 6, t: -i * 0.022, life: 0.3 + Math.random() * 0.08 }); }
}
function drawBureom(b, y) {
  const im = IMG.bureom_f; if (!im) return false; if (b.was && !b.done) { b.lv = b.to = 0; b.q = []; } b.was = b.done; if (b.done && !b.to) { b.to = 8; b.lv = 8; }
  while (b.q && b.q.length && b.q[0][0] <= S.t) { b.lv = b.q.shift()[1]; b.pop = S.t; if (b.lv === 8) { b.full = S.t; sfx('coin', { vol: 0.3, rate: 1.3 }); } }
  const f = b.lv || 0, cw = im.width / 3, ch = im.height / 3, s = 0.469, u = S.t - (b.pop ?? -9), v = S.t - (b.full ?? -9), k = u < 0.25 ? Math.sin(u * 12.6) * 0.03 : 0, j = v < 0.5 ? Math.sin(v * 12.6) * 0.07 * (1 - v * 2) : 0;
  shadow(b.x, y + 10, 108); ctx.save(); ctx.translate(b.x, y + 25); ctx.scale(s * (1 + k - j), s * (1 - k + j)); ctx.drawImage(im, f % 3 * cw, Math.floor(f / 3) * ch, cw, ch, -cw / 2, -ch, cw, ch); ctx.restore();
  if (f === 8) for (let i = 0; i < 4; i++) { const t = (S.t * 0.55 + i * 0.27 + b.x * 0.01) % 1, a = t < 0.35 || v < 0.9 ? Math.sin(Math.min(1, t / 0.35) * 3.14) : 0; if (a <= 0.02) continue; const q = BR_TO[i], x = b.x + q[0] + (i % 2 ? 14 : -12), yy = y + 14 + q[1] - 12, r = 11 * a; ctx.save(); ctx.globalAlpha = 0.9 * a; ctx.strokeStyle = '#FFF6C8'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r, yy); ctx.lineTo(x + r, yy); ctx.moveTo(x, yy - r); ctx.lineTo(x, yy + r); ctx.stroke(); ctx.restore(); }   // 가득 찬 상은 이따금 반짝인다
  return true;
}
// 완료 전후 1묶음(2027-01-01 아강님 「완료 전과 완료 후가 구별되게」): 빈 일터(st_base)에 물건이 하나씩 쌓이거나 심긴다. at = [가로, 바닥에서 높이, 기울기], 앞의 것부터 놓인다
const STACK = {
  ipha: { bw: 300, p: 'i_paper', pw: 92, fr: [0, 1, 1, 1, 2, 2, 2, 2, 3], at: [[30, 70, 1], [70, 50, 1], [10, 40, 1], [50, 80, 1], [90, 60, 1], [20, 90, 1], [60, 100, 1], [40, 130, 1]] },   // st_f 2×2칸: 빈 두엄간 → 한 켜 → 반 → 수북이. 던진 풀단은 떨어지며 더미에 묻힌다
  daeseol: { bw: 290, p: 'i_paper', pw: 112, ck: 268, at: [[-76, 26, 0], [4, 26, 0], [84, 26, 0], [-36, 84, 0], [44, 84, 0], [4, 142, 0]] },
  sohan: { bw: 290, p: 'st_p', pw: 92, ck: 268, at: [[-78, 50, 0], [6, 50, 0], [90, 50, 0], [-36, 104, 0], [48, 104, 0], [6, 158, 0]] },
  mangjong: { bw: 340, p: 'st_p', pw: 58, plant: 1, at: [104, 52, 0, -52, -104].flatMap((x, i) => [[x * 0.86, 92, 0], [x + 6, 68, 0], [x * 0.84, 44, 0]]) },
  // 2묶음: 일터 하나가 네 모습(st_f: 빈 것 · 조금 · 반 · 가득). ck = ✓ 높이, steam = 김 오르는 곳
  soman: { bw: 300, p: 'i_paper', pw: 58, ck: 262, steam: [14, 196], wet: 1, fr: [0, 1, 1, 2, 2, 2, 3], at: [[-22, 158, 0.4], [40, 156, -0.3], [10, 160, 0.2], [-22, 158, 0.4], [40, 156, -0.3], [10, 160, 0.2]] },
  dano: { bw: 300, p: 'i_paper', pw: 62, ck: 262, steam: [14, 196], wet: 1, fr: [0, 1, 1, 2, 2, 2, 3], at: [[-22, 158, 0.4], [40, 156, -0.3], [10, 160, 0.2], [-22, 158, 0.4], [40, 156, -0.3], [10, 160, 0.2]] },
  soseo: { bw: 300, p: 'i_paper', pw: 84, ck: 262, steam: [14, 196], wet: 1, fr: [0, 1, 1, 2, 2, 2, 3], at: [[-22, 158, 0.4], [40, 156, -0.3], [10, 160, 0.2], [-22, 158, 0.4], [40, 156, -0.3], [10, 160, 0.2]] },
  daeseo: { bw: 300, p: 'i_paper', pw: 78, ck: 262, steam: [14, 196], wet: 1, fr: [0, 1, 1, 2, 2, 2, 3], at: [[-22, 158, 0.4], [40, 156, -0.3], [10, 160, 0.2], [-22, 158, 0.4], [40, 156, -0.3], [10, 160, 0.2]] },
  ipdong: { bw: 245, p: 'i_paper', pw: 74, ck: 250, fr: [0, 1, 1, 2, 2, 2, 3], at: [[6, 150, 0.3], [50, 150, -0.3], [28, 154, 0], [6, 150, 0.3], [50, 150, -0.3], [28, 154, 0]] },
  gogu: { bw: 245, p: 'st_p', pw: 92, ck: 244, wet: 1, fr: [0, 1, 1, 2, 2, 2, 3], at: [[8, 142, 0.3], [48, 142, -0.3], [28, 146, 0], [8, 142, 0.3], [48, 142, -0.3], [28, 146, 0]] },
  gyeongchip: { bw: 104, dx: 64, ck: 200, wet: 1, fr: [0, 1, 1, 2, 2, 3], at: [[0, 60, 0], [0, 60, 0], [0, 60, 0], [0, 60, 0], [0, 60, 0]] },
  baengno: { bw: 340, p: 'i_paper', pw: 66, ck: 210, fr: [0, 1, 1, 2, 2, 2, 3], at: [[10, 112, 0], [-40, 84, 0], [70, 80, 0], [-90, 60, 0], [30, 52, 0], [0, 80, 0]] },
  chuseok: { bw: 360, p: 'i_paper', pw: 76, ck: 268, fr: [0, 1, 1, 2, 2, 2, 3], at: [[-30, 126, 0], [40, 126, 0], [-90, 128, 0], [90, 128, 0], [0, 134, 0], [0, 130, 0]] },
  haji: { bw: 340, p: 'st_p', pw: 76, ck: 280, fr: [0, 1, 1, 2, 2, 2, 3], at: [[-40, 70, 0], [40, 70, 0], [0, 64, 0], [-20, 84, 0], [30, 84, 0], [0, 96, 0]] },
  ipchu: { bw: 430, p: 'st_p', p2: 'st_p2', pw: 84, ck: 224, fr: [0, 1, 1, 2, 2, 2, 3], at: [[-70, 120, 0], [-40, 140, 0], [60, 130, 0], [20, 150, 0], [-10, 150, 0], [0, 150, 0]] },
  // 3묶음: 일한 자리에 남는 것(S.marks)
  ipchun: { bw: 240, ck: 226, door: 1, at: [[-29, 72, -0.07], [29, 72, 0.07]] },
  cheoseo: { bw: 300, p: 'i_paper', pw: 74, ck: 214, fr: [0, 1, 1, 2, 2, 2, 3], at: [[96, 10, 0], [96, 10, 0], [96, 10, 0], [96, 10, 0], [96, 10, 0], [96, 10, 0]] },
  chubun: { bw: 290, p: 'i_paper', pw: 86, ck: 230, fr: [0, 1, 1, 2, 2, 2, 3], at: [[-60, 60, 0], [0, 90, 0], [60, 60, 0], [-60, 60, 0], [0, 90, 0], [60, 60, 0]] },
  hallo: { bw: 310, ck: 176, fr: [0, 1, 1, 2, 2, 2, 3], at: [[0, 40, 0], [0, 40, 0], [0, 40, 0], [0, 40, 0], [0, 40, 0], [0, 40, 0]] },
  soseol: { bw: 240, p: 'i_paper', pw: 66, ck: 232, fr: [0, 1, 1, 2, 2, 2, 3], at: [[-60, 96, 3.1], [-20, 96, 3.1], [20, 96, 3.1], [60, 96, 3.1], [-60, 96, 3.1], [-20, 96, 3.1]] },
  dongji: { bw: 205, p: 'i_paper', pw: 62, ck: 222, steam: [0, 176], fr: [0, 1, 1, 2, 2, 2, 3], at: [[-24, 146, 0], [20, 146, 0], [0, 150, 0], [-24, 146, 0], [20, 146, 0], [0, 150, 0]] },
  daehan: { bw: 240, p: 'i_paper', pw: 50, ck: 228, fr: [0, 1, 1, 2, 2, 2, 3], at: [[-50, 120, 0], [-18, 120, 0], [18, 120, 0], [50, 120, 0], [-50, 120, 0], [-18, 120, 0]] },
};
let STEAM = null; const steamG = () => { if (!STEAM) { STEAM = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); STEAM.addColorStop(0, 'rgba(255,255,255,.95)'); STEAM.addColorStop(0.5, 'rgba(255,255,255,.45)'); STEAM.addColorStop(1, 'rgba(255,255,255,0)'); } return STEAM; };   // 가장자리가 흐린 김
function stackPut(b, k) {
  const c = STACK[EP.id], h = S.heung; if (!c || !b) return; const n = k >= 1 ? c.at.length : Math.min(c.at.length - 1, Math.round(k * c.at.length)), L = b.s = b.s || []; let j = 0;
  for (let i = L.length; i < n; i++) L.push([h.face < 0 && c.plant ? -1 : 1, S.t + (c.plant ? 0.08 : 0.07) + j++ * (c.plant ? 0.05 : 0.09), h.x + h.face * 118, h.y - 196]);
  if (j) c.plant ? sx('splash', { vol: 0.3, rate: 1.5 }) : sfx('swing', { vol: 0.25, rate: 1.2 }); if (j && !c.plant) sfx('wood', { vol: 0.35, delay: 0.3, rate: EP.id === 'ipha' ? 0.6 : 1 });
}
function drawStack(b, y) {
  const c = STACK[EP.id], im = IMG[c.fr ? 'st_f' : EP.id === 'ipchun' ? 'ipchun/st_base' : 'st_base'], g = IMG[c.p]; if (!im || c.p && !g) return false; if (b.was && !b.done) b.s = []; b.was = b.done; if (b.done && !(b.s && b.s.length)) b.s = c.at.map(() => [1, -9, 0, 0]);
  const y0 = y + 22, L = b.s || [], s = g ? c.pw / g.width : 1, bx = b.x + (c.dx || 0); shadow(bx, y + 10, c.bw * (c.dx ? 0.36 : 0.5));
  if (c.fr) { const A = L.map(q => S.t - q[1] - 0.26).filter(v => v >= 0), v = A.length ? Math.min(...A) : 9, j = v < 0.22 ? Math.sin(v * 14.3) * 0.035 : 0, f = c.fr[A.length], w = im.width / 2, h = im.height / 2, k = c.bw / w; ctx.save(); ctx.translate(bx, y0); ctx.scale(k * (1 + j), k * (1 - j)); ctx.drawImage(im, f % 2 * w, (f >> 1) * h, w, h, -w / 2, -h, w, h); ctx.restore();
    if (c.steam && f) for (let i = 0; i < 1 + f; i++) { const t = (S.t * 0.42 + i * 0.29 + b.x * 0.013) % 1; ctx.save(); ctx.globalAlpha = 0.17 * (1 + f) * Math.sin(t * 3.14); ctx.translate(bx + c.steam[0] + (i - f / 2) * 30 + Math.sin(t * 5 + i) * 10, y0 - c.steam[1] - 8 - t * 84); ctx.scale(20 + t * 22, 30 + t * 30); ctx.fillStyle = steamG(); ctx.beginPath(); ctx.arc(0, 0, 1, 0, 6.283); ctx.fill(); ctx.restore(); } }
  else spr(EP.id === 'ipchun' ? 'ipchun/st_base' : 'st_base', b.x, y0, c.bw / im.width, 1);
  if (c.door) { for (const [i, q] of L.entries()) { const a = S.t - q[1]; if (a < 0) continue; const p = c.at[i], u = Math.min(1, a / 0.3), v = a - 0.3, e = u * u * (3 - 2 * u), z = v > 0 && v < 0.25 ? 1 + 0.12 * Math.sin(v * 12.6) : 1; ctx.save(); ctx.translate(q[2] * (1 - e) + (b.x + p[0]) * e, (q[3] + 130) * (1 - e) + (y0 - p[1]) * e - Math.sin(u * 3.14) * 60); ctx.rotate(p[2] + (1 - e) * 1.4); ctx.scale(z, z); ctx.fillStyle = '#FFFBEF'; ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 2; ctx.fillRect(-16, -50, 32, 100); ctx.strokeRect(-16, -50, 32, 100); for (let j = 0; j < 4; j++) brush(['입춘대길', '건양다경'][i][j], 0, -35 + j * 23.5, 22, '#1d1712', 'center'); ctx.restore(); } return true; }   // 입춘: 맨 대문에 입춘첩 두 장이 날아와 붙는다
  if (!c.p) return true;
  const D = L.map((q, i) => [q, c.at[i], i]); if (c.plant) D.sort((a, b) => b[1][1] - a[1][1]);
  for (const [q, p, i] of D) { const a = S.t - q[1]; if (a < 0 || c.fr && a > 0.26) continue; const tx = bx + p[0] * q[0], ty = y0 - p[1];
    if (c.plant) { const k = a < 0.3 ? Math.sin(Math.min(1, a / 0.3) * 2.2) / Math.sin(2.2) : 1; if (a < 0.5) { ctx.save(); ctx.globalAlpha = 1 - a * 2; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tx, ty, 10 + a * 50, 3 + a * 14, 0, 0, 6.283); ctx.stroke(); ctx.restore(); } ctx.save(); ctx.translate(tx, ty); ctx.rotate(Math.sin(S.t * 1.6 + i) * 0.03); ctx.drawImage(g, -c.pw / 2, -g.height * s * k, c.pw, g.height * s * k); ctx.restore(); continue; }
    const u = Math.min(1, a / 0.26), v = a - 0.26, x = q[2] * (1 - u) + tx * u, yy = (q[3] + 40) * (1 - u) + ty * u - Math.sin(u * 3.14) * 46, sq = v > 0 && v < 0.22 ? Math.sin(v * 14.3) * 0.12 : 0; ctx.save(); ctx.translate(x, yy); ctx.rotate(p[2] + (1 - u) * -0.8 * (q[2] < tx ? 1 : -1)); ctx.scale((1 + sq) * (c.p2 && q[2] > tx ? -1 : 1), 1 - sq); ctx.drawImage(c.p2 && Math.floor(S.t * 12) % 2 && IMG[c.p2] || g, -c.pw / 2, -g.height * s, c.pw, g.height * s); ctx.restore(); }
  return true;
}
// 일한 자리에 남는 것: 잡힌 자리 옆에 톡 놓이고, 누르는 대로 바뀌고, 마치면 ✓와 함께 마당 끝까지 남는다
function drawMark(m) {
  if (Math.abs(m.x - cam.x - VW / 2) > VW) return; const a = S.t - m.t, k = a < 0.3 ? Math.sin(Math.min(1, a / 0.3) * 2.2) / Math.sin(2.2) : 1, c = STACK[EP.id]; if (!c) return;
  ctx.save(); ctx.translate(m.x, m.y); ctx.scale(k, k); ctx.translate(-m.x, -m.y); drawStack(m, m.y - 22); ctx.restore(); if (m.done) txt('✓', m.x, m.y - c.ck, { size: 40, color: '#a6ff8f', sw: 7 });
}
// 설날: 세배 전에는 어르신 앞에 큼직한 복주머니 넷, 세배하면 한 사람씩 받고, 그 집에는 떡국상이 남는다
const BOK = [[-102, 0], [-34, 1], [34, 2], [102, 0]];
function giveBok(b) { if (b && !b.giv) { b.giv = S.t; sfx('coin', { vol: 0.5, rate: 1.2 }); } }
function drawBok(b, by) {
  const h = S.heung, a = b.giv ? S.t - b.giv : -1, f = h.x <= b.x ? 1 : -1; if (b.giv && !b.hx) { b.hx = h.x; b.hf = f; b.hy = h.y; }
  if (a > 0.3 && IMG.bok_sang) { const u = Math.min(1, (a - 0.3) / 0.25), k = u < 1 ? Math.sin(u * 2.2) / Math.sin(2.2) : 1; shadow(b.x, by - 8, 70 * u); spr('bok_sang', b.x, by + 6, 128 / IMG.bok_sang.width * k, 1); for (let i = 0; i < 2; i++) { const t = (S.t * 0.5 + i * 0.5) % 1; ctx.save(); ctx.globalAlpha = 0.5 * Math.sin(t * 3.14) * u; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(b.x + (i ? 20 : -22) + Math.sin(t * 7) * 4, by - 104 - t * 34, 7 + t * 8, 10 + t * 9, 0, 0, 6.283); ctx.fill(); ctx.restore(); } }
  for (let i = 0; i < 4; i++) { const [dx, c] = BOK[i], im = IMG['bok_' + c]; if (!im) continue; const u = b.giv ? Math.min(1, Math.max(0, (a - i * 0.05) / 0.32)) : 0; if (u >= 1) continue; const tx = (b.hx || 0) + (b.hf || 1) * [-208, -128, -68, 84][i], ty = (b.hy || by) - [96, 190, 110, 220][i], x = (b.x + dx) * (1 - u) + tx * u, y = (by + 8) * (1 - u) + ty * u - Math.sin(u * 3.14) * 70, bo = b.giv ? 0 : Math.abs(Math.sin(S.t * 2.4 + i * 1.1)) * 4; ctx.save(); ctx.translate(x, y - bo); ctx.rotate(Math.sin(S.t * 2.4 + i) * 0.04 + u * 0.5); ctx.drawImage(im, -36, -77, 72, 77); ctx.restore(); }
}
function drawBokKids(b) {   // 흥부가 튀어도 아이들은 받은 복주머니를 들고 잠깐 좋아한다
  const t = S.t - (b.kid ?? -9); if (t > 2.2 || t < 0 || !IMG.bok_kids || !b.hx) return; if (S.work || S.heung.state === 'work') { b.kid = -9; return; }   // 다음 집으로 데려가는 중이면 그리지 않는다(아이들이 두 벌로 보이지 않게)
  const s = K.char * 0.88 * depthScale(S, b.hy), al = Math.min(1, (2.2 - t) * 2.5); ctx.save(); ctx.globalAlpha = al; ctx.translate(b.hx, b.hy - Math.abs(Math.sin(t * 9)) * 9); ctx.scale(b.hf * s, s); ctx.drawImage(IMG.bok_kids, -437, -445); ctx.restore();
}
function drawSite(b, y) {   // 고로쇠나무(경칩) · 물독(곡우)
  if (EP.id === 'gyeongchip') { const im = IMG.fg_tree; if (im) spr('fg_tree', b.x, y + 8, 492 / im.height, 1); drawStack(b, y);
    if (!b.done) { const k = (S.t * 1.3) % 1; ctx.fillStyle = '#cfeaff'; ctx.beginPath(); ctx.ellipse(b.x + 52, y - 116 + k * k * 46, 4, 7, 0, 0, 6.283); ctx.fill(); rrect(b.x + 8, y - 128, 48, 9, 4, '#c9a45a', '#6b4a2b', 2); } return; }
  if (EP.id === 'seollal') { drawElders(b, y); return; }
  if (EP.id === 'daeboreum' && drawBureom(b, y)) return;
  if (EP.id === 'sanggang' && drawGamRack(b, y)) return;
  if (STACK[EP.id] && drawStack(b, y)) return;
  const im = IMG.jar; if (!im) return; const jh = SITE_H[EP.id] || 168; shadow(b.x, y + 10, Math.max(70, im.width * jh / im.height * 0.5)); spr('jar', b.x, y + 14, jh / im.height, 1);
}
// 터진 곳: 터짐 → 반쯤 → 다 메움. 그림이 없으면 흙더미로 그린다
function drawBreaches() {
  const T = S.T, y = T.groundTop + 22;
  if (EP.id === 'seollal') return;   // 설날 평상은 사람과 앞뒤를 가려 그린다(worldEntities)
  if (EP.wt) { for (const b of S.breaches) if (Math.abs(b.x - cam.x - VW / 2) <= VW) { drawSite(b, y); if (b.done) txt('✓', b.x, y - ((STACK[EP.id] || {}).ck || 180), { size: 44, color: '#a6ff8f', sw: 7 }); } return; }
  for (const b of S.breaches) {
    if (Math.abs(b.x - cam.x - VW / 2) > VW) continue;
    const st = b.done ? 'br_done' : b.fill > 0 ? 'br_half' : 'br_open', im = IMG[st];
    if (im) spr(st, b.x, y + 14, 330 / im.width, 1);
    else { rrect(b.x - 150, y - 70, 300, 76, 20, b.done ? '#8a6a3c' : '#6b4a2b', '#3b2414', 4); if (!b.done) rrect(b.x - 50, y - 70, 100, 76, 8, 'rgba(90,160,230,.8)', null); }
    if (!b.done) {   // 쏟아지는 물
      ctx.save(); ctx.strokeStyle = 'rgba(190,225,255,.85)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) { const k = (S.t * 1.6 + i / 6) % 1, wx = b.x - 46 + i * 18 + Math.sin(i * 3) * 6; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.moveTo(wx, y - 6 + k * 46); ctx.lineTo(wx + 3, y + 8 + k * 46); ctx.stroke(); }
      ctx.restore();
    }
  }
}
function drawBreachLabels() {   // 이름표는 사람·숨는 곳 그림 위에 따로 그린다 (가려지지 않게)
  const T = S.T, y = T.groundTop + 22 - Math.max(0, ((STACK[EP.id] || {}).ck || 0) - 196);   // 키 큰 일터는 글씨를 그 위로 올려 안이 보이게
  // 이름표 글자는 가장 가까운 터진 곳(또는 일하는 곳) 하나만, 나머지는 ▼ 표시만 (한 화면 글자 덩어리 줄이기)
  const open = S.breaches.filter(b => !b.done && Math.abs(b.x - cam.x - VW / 2) <= VW);
  const near = (S.work && S.work.br) || open.reduce((a, b) => (!a || Math.abs(b.x - S.nolbu.x) < Math.abs(a.x - S.nolbu.x) ? b : a), null);
  labelRects.length = 0;
  const noticeOn = popups.some(q => q.notice && q.t >= 0 && q.t <= q.life);   // 큰 알림이 떠 있으면 이름표 글자는 잠깐 ▼만
  for (const b of open) {
      const pul = 1 + Math.sin(S.t * 6) * 0.08, tgt = S.work && S.work.br === b;
      if (b !== near || noticeOn) { txt('▼', b.x, y - 190, { size: 36 * pul, color: '#FFFFFF', sw: 6 }); continue; }
      const lab = EP.wt ? (tgt ? wt('target') : wt('site')) : tgt ? `▼ 여기! 흙짐 ${b.fill}/${T.breach.loads}` : b.fill > 0 ? '터진 곳 (반쯤 메움)' : '터진 곳', lsz = tgt ? 34 : 28, lhw = jw(lab, lsz) / 2 + 8, m3 = Math.ceil(VW * 0.035);
      const sx = Math.max(m3 + lhw, Math.min(VW - m3 - lhw, b.x - cam.x));   // 화면 가장자리 3% 안으로 당겨 그린다
      labelRects.push({ x: sx, y: y - 190, hw: lhw, h: fsz(lsz) });
      txt(lab, sx + cam.x, y - 190, { size: lsz * pul, color: tgt ? '#ffe27a' : '#cfe8ff', sw: 6 });
  }
}
const placedBubbles = [];
const labelRects = [];   // 이번 화면의 세상 이름표 자리(화면 좌표) — 알림 글자가 피해 간다
function drawBubble(b) {
  if (S.mode === 'roundIntro' || S.mode === 'roundEnd' || S.mode === 'roundRetry') return;
  const o = b.ref || (b.who === 'n' ? S.nolbu : b.who === 'h' ? S.heung : null);
  if (!o || b.t > b.dur) return;
  if (S.work && !b.hint && !b.keep) return;   // (keep: 잡힌 순간 흥부의 한마디는 보인다) 일하는 중에는 카드·막대와 겹치니 말풍선을 쉰다
  if (b.who === 'h' && S.heung.state === 'hide' && !b.hint) return;
  const ds = depthScale(S, o.y);
  let x = o.x, y = o.y - 285 * ds - Math.min(1, b.t * 6) * 6; if (byBless(o.x)) y = Math.min(y, S.T.groundTop - 268);
  if (b.text0 == null) { b.text0 = b.text; const nm = M.nolbuName; if (nm && nm !== '놀부') b.text = b.text.split('놀부').join(nm); }   // 놀부 이름 바꾸기(설정)
  ctx.font = '28px Jua, sans-serif';
  const w = Math.max(90, ctx.measureText(b.text).width + 36);
  const ox = x;   // 말하는 사람 자리 (꼬리가 가리킴)
  if (b.keep && S.work) x += (S.heung.x >= S.nolbu.x ? 1 : -1) * (w / 2 + 110);   // 잡힌 순간 한마디: 두 사람 얼굴을 가리지 않게 놀부 반대쪽으로
  { const lo = cam.x + w / 2 + 84, hi = cam.x + VW - w / 2 - 24; if (lo < hi) x = Math.min(hi, Math.max(lo, x)); }   // 얼굴 틀까지 화면 안에 들게
  // 말풍선끼리 겹치면 위로 올린다
  // 일하는 판(y 160~310)·알림 자리(y 340 둘레)와 겹치면 그 아래(y 410)로 내리고, 말풍선끼리 겹치면 더 아래로 비킨다
  const under = S.work && Math.abs(x - cam.x - VW / 2) < 220 + w / 2 && y > 130 && y < 400;
  if (under) y = 410;
  for (let tries = 0; tries < 8; tries++) { const hit = placedBubbles.find(r => Math.abs(r.x - x) < (r.w + w) / 2 + 6 && Math.abs(r.y - y) < 58); if (!hit) break; y = under ? hit.y + 62 : hit.y - 62; }
  placedBubbles.push({ x: x - 30, y, w: w + 60 });   // 얼굴 초상 자리까지
  ctx.save(); ctx.globalAlpha = Math.min(1, (b.dur - b.t) * 4);
  rrect(x - w / 2, y - 26, w, 52, 24, '#fffaf0', '#4a2c16', 3);
  { const tx = Math.min(x + w / 2 - 26, Math.max(x - w / 2 + 26, ox)); ctx.beginPath(); ctx.moveTo(tx - 10, y + 25); ctx.lineTo(tx, y + 42); ctx.lineTo(tx + 12, y + 25); } ctx.fillStyle = '#fffaf0'; ctx.fill();
  txt(b.text, x, y + 1, { size: 28, color: '#3b2414', sw: 0 });
  { // 말하는 사람의 표정 초상(둥근 틀)
    const fi = (b.who === 'h' || b.who === 'n') && IMG[`seq/face_${b.who}_${b.emo || 'normal'}`];
    if (fi) { const c = FACE_CROP[b.who], r = 36, px = x - w / 2 - r + 8, py = y;
      ctx.save(); ctx.beginPath(); ctx.arc(px, py, r, 0, 6.283); ctx.clip(); ctx.fillStyle = '#fffaf0'; ctx.fillRect(px - r, py - r, 2 * r, 2 * r);
      ctx.drawImage(fi, c.x * fi.width, c.y * fi.height, c.w * fi.width, c.h * fi.height, px - r, py - r, 2 * r, 2 * r); ctx.restore();
      ctx.beginPath(); ctx.arc(px, py, r, 0, 6.283); ctx.lineWidth = 3; ctx.strokeStyle = '#4a2c16'; ctx.stroke(); }
  }
  ctx.restore();
}
function drawParticles(dt, world) {
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    const isWorld = p.world !== false && !p.toHud;
    if (world !== isWorld) continue;
    p.t += dt;
    if (p.t > p.life) { P.splice(i, 1); continue; }
    const k = p.t / p.life;
    if (p.k === 'coin') {
      if (p.toHud) {
        // 세계 → 화면 왼쪽 위 지갑
        if (!p.sx) { p.sx = p.x - cam.x; p.sy = p.y; }
        const e = k * k;
        const x = p.sx + p.vx * 0.25 * Math.sin(k * 3.14) + (70 - p.sx) * e, y = p.sy + p.vy * 0.25 * Math.sin(k * 3.14) + (52 - p.sy) * e;
        spr('i_coin', x, y, 0.15, 1, { anchorY: 0.5, sx: Math.abs(Math.cos(p.t * 12)) + 0.2 });
        if (k > 0.95 && !p.hit) { p.hit = true; purseBump = 0.25; }
      } else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; spr('i_coin', p.x, p.y, 0.14, 1, { anchorY: 0.5, alpha: 1 - k }); }
    } else if (p.k === 'dust') { p.x += p.vx * dt; p.y += p.vy * dt; ctx.fillStyle = p.red ? `rgba(170,40,40,${0.8 * (1 - k)})` : `rgba(214,190,150,${0.6 * (1 - k)})`; ctx.beginPath(); ctx.arc(p.x, p.y, 10 + k * 22, 0, 6.283); ctx.fill(); }
    else if (p.k === 'nut') { const u = Math.max(0, k), x = p.x + (p.x1 - p.x) * u, y = p.y + (p.y1 - p.y) * u - Math.sin(u * 3.14) * p.up; if (p.t < 0) continue; if (p.i === 3) { ctx.save(); ctx.translate(x, y); ctx.rotate(p.a + u * 7); ctx.fillStyle = '#EAD9A6'; ctx.strokeStyle = '#a88a4c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, 7, 4.5, 0, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.restore(); } else if (IMG.bureom_n) { ctx.save(); ctx.translate(x, y); ctx.rotate(p.a + u * 7); ctx.drawImage(IMG.bureom_n, p.i * 48, 0, 48, 48, -12, -12, 24, 24); ctx.restore(); } }   // 광주리에서 상으로 쏟아지는 부럼
    else if (p.k === 'smoke') spr('i_smoke', p.x, p.y + 20, 0.55 * p.s * (0.6 + k * 0.7), 1, { alpha: 1 - k });
    else if (p.k === 'star') { p.x += p.vx * dt; p.y += p.vy * dt; txt('★', p.x, p.y, { size: 34, color: '#ffe46b', sw: 4 }); }
    else if (p.k === 'ink') { ctx.fillStyle = `rgba(20,20,20,${1 - k})`; ctx.beginPath(); ctx.arc(p.x, p.y - k * 30, 6 + k * 6, 0, 6.283); ctx.fill(); }
    else if (p.k === 'paper') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; spr('i_paper', p.x, p.y, 0.35, 1, { rot: k * 2, alpha: 1 - k * 0.6 }); }
    else if (p.k === 'mukfly') { const x = p.x + (p.tx - p.x) * k, y = p.y + (p.ty - p.y) * k - Math.sin(k * 3.14) * 140; spr('i_muk', x, y, 0.22, 1, { rot: k * 6 }); }
    else if (p.k === 'mat') { p.y += p.vy * dt; p.vy += 220 * dt; const im = IMG[p.ic]; if (im) spr(p.ic, p.x, p.y, 70 / Math.max(im.width, im.height) * (1 + 0.3 * Math.sin(k * 6)), 1, { alpha: 1 - k * 0.5 }); }
    else if (p.k === 'sawdust') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; ctx.fillStyle = `rgba(235,215,160,${1 - k})`; ctx.fillRect(p.x, p.y, 7, 7); }
  }
}

// ---------- HUD ----------
// ================= 정리안 UI 도구 (제작지침 19-15): 한지·먹·주홍 세 색, 붓글씨는 제목만, 큰 단추는 하나 =================
const UI = { paper: '#F4EAD5', ink: '#2A1C12', red: '#C0392B', redDark: '#8A1F12', muted: '#5C4128', line: 'rgba(42,28,18,.18)' };
function jtxt(s, x, y, { size = 22, color = UI.ink, align = 'left', base = 'middle' } = {}) {   // 숫자·설명 글씨 (Jua, 테두리 없음)
  size = fsz(size); color = tc(color);
  ctx.font = `${size}px Jua, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function jw(s, size = 22) { ctx.font = `${fsz(size)}px Jua, sans-serif`; return ctx.measureText(String(s)).width; }
function brush(s, x, y, { size = 40, color = UI.ink, align = 'center' } = {}) {   // 제목·장소 이름 (붓글씨)
  size = fsz(size); color = tc(color);
  ctx.font = `${size}px NanumBrush, Jua, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function pillBox(x, y, w, h, fill = UI.paper, lw = 2) { rrect(x, y, w, h, h / 2, fill, UI.ink, lw); }
function iconAt(name, cx, cy, size, alpha = 1) { const im = IMG[name]; if (!im) return; const s = size / Math.max(im.width, im.height); ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(im, cx - im.width * s / 2, cy - im.height * s / 2, im.width * s, im.height * s); ctx.restore(); }
// 위 띠 조각: {icon, n, off} 그림+숫자 · {text, color} 글 · {w, draw(x, cy)} 직접 그리기
const HUD_GAP = 14;
function hudW(it) { return it.w != null ? it.w : it.text != null ? jw(it.text, it.size || 24) : 40 + jw(it.n, 24); }
function hudGroupW(items) { return items.reduce((a, it) => a + hudW(it), 0) + Math.max(0, items.length - 1) * HUD_GAP + 34; }
function hudGroup(items, x, y = 20) {
  const w = hudGroupW(items); pillBox(x, y, w, 56); let cx = x + 17;
  for (const it of items) {
    const cy = y + 28;
    if (it.draw) it.draw(cx, cy);
    else if (it.text != null) jtxt(it.text, cx, cy + 1, { size: it.size || 24, color: it.color || UI.ink });
    else { iconAt(it.icon, cx + 18, cy, 36, it.off ? 0.35 : 1); jtxt(String(it.n), cx + 40, cy + 1, { size: 24, color: it.off ? 'rgba(42,28,18,.4)' : UI.ink }); }
    cx += hudW(it) + HUD_GAP;
  }
  return w;
}
function topBar3(left, mid, right) {   // 왼쪽 = 쓸 수 있는 것 · 가운데 = 어디까지 · 오른쪽 = 모은 것 (설명 글 없이 그림과 숫자만)
  // 세 칸이 겹치지 않게: 가운데를 옮기고, 그래도 모자라면 오른쪽 재료를 '재료 n'
  const lEnd = left && left.length ? 24 + hudGroupW(left) + 10 : 24;
  const fits = (r) => { const rs = VW - 96 - hudGroupW(r) - 10, mw = hudGroupW(mid); return rs - lEnd >= mw; };
  if (right && right.length > 2 && mid && mid.length && !fits(right)) { const mats = right.slice(1), n = mats.reduce((a, it) => a + (it.n || 0), 0); right = [right[0], { icon: mats[0].icon, n }]; }
  if (left && left.length) hudGroup(left, 24);
  const rx = right && right.length ? Math.round(VW - 96 - hudGroupW(right)) : VW - 96;
  if (mid && mid.length) { const mw = hudGroupW(mid); let mx = Math.round(VW / 2 - mw / 2); if (mx + mw > rx - 10) mx = rx - 10 - mw; if (mx < lEnd) mx = lEnd; hudGroup(mid, mx); }
  if (right && right.length) hudGroup(right, rx);
}
const hudBadge = s => ({ w: jw(s, FS.label) + 20, draw: (x, cy) => { rrect(x, cy - 16, jw(s, FS.label) + 20, 32, 16, UI.ink, null); jtxt(s, x + 10, cy + 1, { size: FS.label, color: '#FFFFFF' }); } });
const hudSlots = (n, done) => { const k = Math.max(1, n), sz = k > 6 ? 18 : 22; return { w: k * (sz + 5) - 5 + (done > n ? jw(`+${done - n}`, 20) + 6 : 0), draw: (x, cy) => {
  for (let i = 0; i < k; i++) rrect(x + i * (sz + 5), cy - sz / 2, sz, sz, 5, i < done ? UI.red : '#FFFFFF', UI.ink, 2);
  if (done > n) jtxt(`+${done - n}`, x + k * (sz + 5) + 1, cy + 1, { size: 20, color: UI.redDark }); } }; };
const hudSep = { w: 2, draw: (x, cy) => { ctx.fillStyle = 'rgba(42,28,18,.25)'; ctx.fillRect(x, cy - 14, 2, 28); } };
const hudClock = (secs, low) => ({ w: 28 + jw(String(secs), 24), draw: (x, cy) => {
  const c = low ? UI.red : UI.ink; ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + 11, cy + 1, 9, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 11, cy - 4); ctx.lineTo(x + 11, cy + 1); ctx.lineTo(x + 15, cy + 4); ctx.moveTo(x + 7, cy - 11); ctx.lineTo(x + 15, cy - 11); ctx.stroke(); ctx.restore();
  jtxt(String(secs), x + 28, cy + 1, { size: 24, color: c }); } });
const hudBar = (k, w = 120, col = UI.red) => ({ w, draw: (x, cy) => { rrect(x, cy - 5, w, 10, 5, UI.line, null); if (k > 0) rrect(x, cy - 5, Math.max(10, w * Math.min(1, k)), 10, 5, col, null); } });
const hudStars = n => ({ w: 3 * 26, draw: (x, cy) => { for (let i = 0; i < 3; i++) jtxt('★', x + i * 26, cy + 1, { size: 26, color: i < n ? UI.red : 'rgba(42,28,18,.22)' }); } });
function pauseBtn(onTap, kind = 'pause') {   // 오른쪽 위 동그라미 하나: 본게임은 멈춤(‖), 미니·이벤트는 닫기(✕)
  const x = VW - 52, y = 48; rrect(x - 28, y - 28, 56, 56, 28, UI.paper, UI.ink, 2);
  ctx.save(); ctx.strokeStyle = UI.ink; ctx.fillStyle = UI.ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
  if (kind === 'pause') { ctx.fillRect(x - 8, y - 9, 5, 18); ctx.fillRect(x + 3, y - 9, 5, 18); } else { ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8); ctx.moveTo(x + 8, y - 8); ctx.lineTo(x - 8, y + 8); ctx.stroke(); }
  ctx.restore();
  if (onTap) UIB.push({ x: x - 34, y: y - 34, w: 68, h: 68, onTap });
}
// 손가락 자리(제작지침 19-45): 누르는 동안 눈으로 봐야 하는 것은 모두 화면 위 60% 안에 둔다. 아래 40%는 엄지가 가린다.
// 그런 것을 그릴 때 watch(이름, 위, 높이)를 부르면 tools/check_touch.py가 자리를 검사한다
const EYE_BOTTOM = VH * 0.6;
function watch(name, y, h) { if (window.__watch) window.__watch[name] = [Math.round(y), Math.round(y + h), y + h <= EYE_BOTTOM]; }
function glyph(kind, x, y, c = '#FFE27A') {   // 지금 할 일 줄의 작은 그림
  ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  if (kind === 'find') { ctx.arc(x - 2, y - 2, 6, 0, 6.283); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + 8, y + 8); ctx.stroke(); }
  else if (kind === 'warn') { ctx.moveTo(x, y - 9); ctx.lineTo(x + 9, y + 7); ctx.lineTo(x - 9, y + 7); ctx.closePath(); ctx.stroke(); jtxt('!', x, y + 1, { size: 13, color: c, align: 'center' }); }
  else if (kind === 'tap') { ctx.arc(x, y, 7, 0, 6.283); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 6.283); ctx.fill(); }
  else if (kind === 'go') { ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 6, y); ctx.lineTo(x - 7, y + 7); ctx.stroke(); }
  else { ctx.moveTo(x - 7, y + 7); ctx.lineTo(x + 7, y - 7); ctx.moveTo(x + 3, y - 8); ctx.lineTo(x + 8, y - 3); ctx.stroke(); }
  ctx.restore();
}
const coachSeen = {};   // 안내는 짧은 글 한 줄(2026-12-18 아강님: 기호 → 글자). 처음 잠깐만 보이고 과녁을 가리지 않게 사라진다. 긴 설명은 마을 게시판 공지에(19-65)
function coachLine(text, kind = 'go', danger = false, y = 104, cx = VW / 2) {   // 지금 할 일: 짧은 한 줄
  if (typeof text !== 'string') { if (!text) return; const w = text.reduce((a, p) => a + partW(p, 36), 0) + 16 * (text.length - 1) + 40; rrect(cx - w / 2, y - 3, w, 52, 26, danger ? UI.red : UI.ink, null); parts(text, cx - w / 2 + 20, y + 23, { size: 36, color: '#FFFFFF' }); return; }
  if (!danger && kind !== 'warn') { const key = text.replace(/[0-9]+/g, '#'), now = performance.now() / 1000; if (now - (coachSeen[key] ?? (coachSeen[key] = now)) > 5) return; }
  const w = jw(text, FS.label) + 66; rrect(cx - w / 2, y, w, 44, 22, danger ? UI.red : UI.ink, null);
  glyph(kind, cx - w / 2 + 26, y + 22, danger ? '#FFFFFF' : '#FFE27A'); jtxt(text, cx - w / 2 + 46, y + 23, { size: FS.label, color: '#FFFFFF' });
}
function roundBtn(b, { label, badge, icon, draw, off = false, pulse = 1, pressedK = 1 } = {}) {   // 작은 한지 동그라미 단추: 속을 꽉 채워 배경이 비치지 않게 · 개수는 모서리 동그라미 (19-63)
  ctx.save(); ctx.translate(b.x, b.y); ctx.scale(pressedK * pulse, pressedK * pulse);
  rrect(-b.r, -b.r + 5, b.r * 2, b.r * 2, b.r, 'rgba(0,0,0,.35)', null);
  rrect(-b.r, -b.r, b.r * 2, b.r * 2, b.r, UI.paper, UI.ink, 4);   // 못 쓸 때도 속은 불투명하게 (배경이 비치지 않게), 어둡게만
  if (icon) iconAt(icon, 0, 0, b.r * 1.3, off ? 0.55 : 1); if (draw) { ctx.save(); if (off) ctx.globalAlpha = 0.55; draw(); ctx.restore(); }
  if (off) rrect(-b.r, -b.r, b.r * 2, b.r * 2, b.r, 'rgba(70,58,44,.38)', null);
  if (badge === 0) lockAt(b.r * 0.72, b.r * 0.72, 17);   // 하나도 없으면 자물쇠 (19-64)
  else if (badge != null) { const t = String(badge), bw = Math.max(34, jw(t, 22) + 16); rrect(b.r * 0.72 - bw / 2, b.r * 0.72 - 17, bw, 34, 17, UI.ink, null); jtxt(t, b.r * 0.72, b.r * 0.72 + 1, { size: 22, color: '#FFFFFF', align: 'center' }); }
  ctx.restore();
  if (label && S.t < 6) { ctx.save(); ctx.globalAlpha = (off ? 0.6 : 1) * Math.min(1, (6 - S.t) * 1.5); const lw = jw(label, FS.label) + 20; const low = b.y > VH - 200, side = b === btn.muk, lx = side ? b.x + (b.x < VW / 2 ? 1 : -1) * (b.r + 8 + lw / 2) : b.x, ly = side ? b.y : low ? b.y + b.r + 22 : b.y - b.r - 22; rrect(lx - lw / 2, ly - 16, lw, 32, 16, UI.ink, null); jtxt(label, lx, ly + 1, { size: FS.label, color: '#FFFFFF', align: 'center' }); ctx.restore(); }   // 이름은 판 처음 6초만, 옆 단추를 가리지 않는 쪽에(아래 줄은 아래 · 묵은 옆 · 위쪽은 위)
}
function bigBtn(b, top, { sub, icon, pulse = 1, pressedK = 1 } = {}) {   // 큰 주홍 단추 (화면에 하나)
  ctx.save(); ctx.translate(b.x, b.y); ctx.scale(pressedK * pulse, pressedK * pulse);
  rrect(-b.r, -b.r + 5, b.r * 2, b.r * 2, b.r, UI.ink, null); rrect(-b.r, -b.r, b.r * 2, b.r * 2, b.r, UI.red, UI.ink, 4);
  if (icon) { iconAt(icon, 0, top ? -b.r * 0.22 : 0, b.r * (top ? 1.15 : 1.45)); if (top) brush(top, 0, b.r * 0.48, { size: Math.round(b.r * 0.55), color: '#FFFFFF' }); }
  else { brush(top, 0, sub ? -b.r * 0.14 : 0, { size: Math.round(b.r * 0.68), color: '#FFFFFF' }); if (sub) jtxt(sub, 0, b.r * 0.42, { size: 16, color: '#FFE9D6', align: 'center' }); }
  ctx.restore();
}
function dialogBox(x, y, w, h) { rrect(x, y + 6, w, h, 20, UI.ink, null); rrect(x, y, w, h, 20, UI.paper, UI.ink, 3); }

// 마당과 장수 적는 법(12-15 아강님, 제작지침 19-27): 위 띠는 늘 「마당 1/3」과 시계만, 장수는 그 아래 한 곳에서 「4장 중 2장」으로 적는다
const madang = (i = S.round) => `마당 ${i + 1}/${S.T.rounds}`;
const eul = w => (w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '을' : '를';   // 장을 · 그루를
const goalOf = () => S.T.orders[S.round] || 0;
const ofGoal = (n, tail = '') => `${goalOf()}${EP.w.unit} 중 ${n}${EP.w.unit}${tail}`;   // 4장 중 2장 · 4장 중 3장째
function drawHud(dt) {
  purseShown += (S.purse - purseShown) * Math.min(1, dt * 8);
  purseBump = Math.max(0, purseBump - dt);
  const n = S.nolbu, mukN = (n.muk || 0);
  // 위 띠 세 칸: 쓸 수 있는 것 | 어디까지 | 모은 것
  const left = [{ icon: 'i_muk', n: mukN, off: !mukN }];
  for (const id of bagBtns()) { const it = MT.ITEM(id), c = S.bag[id] || 0; left.push({ icon: it.icon, n: c, off: !c }); }
  const mid = [hudBadge(madang()), hudClock(Math.ceil(S.roundLeft), S.roundLeft < 10)];
  const right = [{ icon: 'i_coin', n: won(purseShown) }, ...MAT_IDS.filter(k => S.mats && S.mats[k] > 0).map(k => ({ icon: MAT_ICON[k], n: S.mats[k] }))];
  topBar3(left, mid, right);
  pauseBtn();
  // 불어나는 물 (우수 편): 가운데 칸 아래 얇은 막대
  if (S.T.water && S.mode === 'play') { const wk = S.water || 0, w = 260, x = VW / 2 - w / 2;
    rrect(x, 82, w, 12, 6, 'rgba(244,234,213,.85)', UI.ink, 1.5); if (wk > 0) rrect(x + 1, 83, Math.max(10, (w - 2) * wk), 10, 5, S.flooded ? UI.red : wk > 0.75 ? UI.red : UI.ink, null); }
  if (S.fx && S.fx.fineHalfRound === S.round) jtxt('부적: 훼방 반', 30, 92, { size: 18, color: UI.redDark });
  if (!S.work && !S.ssireum) drawMission();
  // 화면 밖 흥부: 가장자리에 얼굴 + 화살표 + 걸음
  const h = S.heung, sx = h.x - cam.x;
  if ((sx < 30 || sx > VW - 30) && h.state !== 'work') {
    const lft = sx < 30, ax = lft ? 96 : VW - 96, ay = 300;   // 화면 가장자리 3% 안전 여백 안
    ctx.save(); ctx.translate(ax, ay);
    rrect(-38, -38, 76, 76, 38, UI.paper, UI.ink, 3);
    const im = IMG.h_excuse; if (im) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 34, 0, 6.283); ctx.clip(); ctx.drawImage(im, im.width * 0.25, 0, im.width * 0.55, im.width * 0.55, -34, -34, 68, 68); ctx.restore(); }
    const d = lft ? -1 : 1; ctx.beginPath(); ctx.moveTo(d * 58, 0); ctx.lineTo(d * 44, -12); ctx.lineTo(d * 44, 12); ctx.fillStyle = UI.ink; ctx.fill();
    ctx.restore();
    const s = `${Math.round(Math.abs(h.x - n.x) / 60)}걸음`, lw = jw(s, FS.label) + 20; rrect(ax - lw / 2, ay + 44, lw, 32, 16, UI.ink, null); jtxt(s, ax, ay + 61, { size: FS.label, color: '#FFFFFF', align: 'center' });
  }
  // 화면 밖 도깨비
  for (const d of S.dok) { if (d.state !== 'chase') continue; const dx = d.x - cam.x;
    if (dx < -20 || dx > VW + 20) { const lft = dx < 0, s = lft ? '◀ 도깨비' : '도깨비 ▶', w = jw(s, FS.label) + 24, m3 = Math.ceil(VW * 0.035), x = lft ? m3 : VW - m3 - w; rrect(x, 408, w, 36, 18, UI.red, UI.ink, 2); jtxt(s, x + w / 2, 427, { size: FS.label, color: '#FFFFFF', align: 'center' }); } }
  drawDokSoon();
  if (S.ssireum) { drawSsireum(); return; }
  if (S.work) { drawWorkPanel(); if (MT.dokItemOk(M, 'pat') && S.dok.some(d => d.state === 'chase')) drawDokBtns(); { if (bagBtns().includes('pat') && S.dok.some(d => d.state === 'chase')) drawItemBtns('pat'); if (bagBtns().includes('sack') && S.bag.sack > 0) drawItemBtns('sack'); if (mukN > 0 && S.dok.some(d => d.state === 'chase' || d.state === 'appear')) drawMukBtn(); } }
  else drawControls();
}
// 도깨비 예고 3·2·1: 오는 쪽 가장자리가 붉게 뛰고, 오는 쪽 옆에서 숫자를 센다 (가운데와 사람을 가리지 않게 — 12-16)
let soonTick = 0;
function drawDokSoon() {
  const q = S.dokSoon; if (!q) return;
  const k = Math.max(1, Math.ceil(q.t)), f = k - q.t, lft = q.side < 0;   // f: 이 숫자가 뜬 뒤 흐른 시간
  if (soonTick !== k) { soonTick = k; sfx('janggu', { vol: 0.75 + (3 - k) * 0.12, rate: 0.85 + (3 - k) * 0.12 }); }
  const w = VW * 0.22, g = ctx.createLinearGradient(lft ? 0 : VW, 0, lft ? w : VW - w, 0), a = 0.5 * (1 - 0.55 * Math.min(1, f));
  g.addColorStop(0, `rgba(198,40,30,${a})`); g.addColorStop(1, 'rgba(198,40,30,0)');
  ctx.fillStyle = g; ctx.fillRect(lft ? 0 : VW - w, 0, w, VH);
  const x = S.work ? (lft ? 150 : VW - 150) : (lft ? 260 : VW - 260), y = S.work ? 290 : 232, R = 54, pop = 1 + 0.3 * Math.max(0, 1 - f * 5);
  ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.2832); ctx.fillStyle = UI.red; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = UI.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, R - 9, -1.5708, -1.5708 + 6.2832 * (1 - Math.min(1, f))); ctx.lineWidth = 6; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();   // 1초가 줄어드는 고리
  jtxt(String(k), 0, R * 0.05, { size: R * 1.25, color: '#FFFFFF', align: 'center' });
  ctx.restore();
  const s = lft ? '◀ 도깨비가 온다!' : '도깨비가 온다! ▶', z = FS.label, lw = jw(s, z) + 36, lh = 38;
  rrect(x - lw / 2, y + R + 14, lw, lh, lh / 2, UI.ink, '#FFFFFF', 2); jtxt(s, x, y + R + 15 + lh / 2, { size: z, color: '#FFFFFF', align: 'center' });
}
// 지금 할 일: 짧은 한 줄 [글, 그림, 위험]
function missionText() {
  const n = S.nolbu, h = S.heung;
  const dokNear = S.dok.find(d => (d.state === 'chase' || d.state === 'appear') && Math.abs(d.x - n.x) < 520);
  if (n.state === 'bonked') return ['아이고! 도깨비에게 맞았다', 'warn', true];
  if (n.hidden && S.dokSoon) return ['그대로 숨어 있어요! 움직이면 들켜요', 'warn', true];
  if (S.dokSoon) { const r = S.dokSoon.side < 0, room = r ? S.T.worldW - n.x : n.x; return [room < 600 ? '길 끝이에요! 뛰어넘을 준비' : `${r ? '오른쪽' : '왼쪽'}으로 피해요!`, 'warn', true]; }
  const dir0 = h.x > n.x ? '→' : '←', hasMuk = (n.muk || 0) > 0;
  if (n.hidden) return [S.dok.some(d => d.state !== 'gone') ? `쉿! 숨는 중 · 흥부는 달아나요 ${dir0}` : '쉿! 숨는 중 · 움직이면 들켜요', 'tap', false];
  if (S.dok.some(d => d.state === 'toMuk' || d.state === 'eat')) return [`도깨비가 묵 먹는 사이 흥부를 쫓아요 ${dir0}`, 'go', false];
  // 도깨비가 나오면 고른다: 숨기(안전, 흥부가 멀어짐) · 묵 주기(바로 쫓아감) · 뛰어넘기(가장 빠름, 부딪힐 수 있음)
  if (dokNear && Math.abs(dokNear.x - n.x) < 300) return [hasMuk ? '도깨비! 묵을 던지거나 뛰어넘어요' : '도깨비! 지금 뛰어넘어요', 'warn', true];
  if (S.dok.some(d => d.state === 'chase' || d.state === 'appear')) return [`흥부가 달아나요! 숨기 · ${hasMuk ? '묵 던지기 · ' : ''}뛰어넘기`, 'warn', true];
  const dir = h.x > n.x ? '→' : '←';
  if (bonusOn(S)) return [h.state === 'hide' ? `흥부를 찾아 엽전을 더 벌어요 ${dir}` : `흥부를 잡으면 누를 때마다 엽전! ${dir}`, h.state === 'hide' ? 'find' : 'go', false];
  if (h.state === 'hide') return [`흥부를 찾아요 ${dir}`, 'find', false];
  if (h.state === 'wander') return [`흥부가 숨으러 가요 ${dir}`, 'go', false];
  if (h.state === 'cry') return ['흥부가 울어요 · 다시 잡아요', 'go', false];
  if (h.stamina < 0.35) return ['흥부가 지쳤다! 지금 잡기', 'tap', false];
  return [`흥부를 쫓아요 ${dir}`, 'go', false];
}
// 위 띠 아래 한 줄: [입춘첩 4장 중 2장] [흥부를 찾아요 →]. 도깨비가 오면 오른쪽 말만 주홍으로 바뀐다
function drawMission() {
  const [t, k, d] = missionText();
  const g = goalOf(), got = S.roundOrders >= g, c = got ? (bonusOn(S) ? `보너스 타임 · +${won(S.roundBonus)}` : '목표 달성 ✓') : `${EP.w.doneName || EP.w.sheet} ${ofGoal(S.roundOrders)}`;
  const y = 104, cw = jw(c, FS.label) + 40, tw = jw(t, FS.label) + 66, x = Math.round(VW / 2 - (cw + 8 + tw) / 2);
  pillBox(x, y, cw, 44); jtxt(c, x + cw / 2, y + 23, { size: FS.label, color: got ? '#2F6B2A' : UI.ink, align: 'center' });
  coachLine(t, k, d, y, x + cw + 8 + tw / 2);   // 위험할 때도 몇 장째인지는 늘 보인다
}
// 멈춤 창: 계속하기 · 도움말 · 소리 · 메인화면
let pauseOpen = false;
function pauseRects() { const w = 440, x = VW / 2 - w / 2 + 40, y0 = VH / 2 - 120; return [0, 1, 2, 3].map(i => ({ x: VW / 2, y: y0 + 34 + i * 74, w: w - 80, h: 60 })); }
function drawPause() {
  ctx.fillStyle = 'rgba(20,12,6,.55)'; ctx.fillRect(0, 0, VW, VH);
  const w = 440, h = 400, x = VW / 2 - w / 2, y = VH / 2 - h / 2 - 20; dialogBox(x, y, w, h); brush('멈춤', VW / 2, y + 44, { size: 48 });
  const R = pauseRects(), labels = ['계속하기', '도움말 보기', ST().mute ? '소리 켜기' : '소리 끄기', '메인화면으로'];
  R.forEach((b, i) => { const prim = i === 0; rrect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 14, prim ? UI.red : '#FFFFFF', UI.ink, 2.5); jtxt(labels[i], b.x, b.y + 1, { size: 24, color: prim ? '#FFFFFF' : UI.ink, align: 'center' }); });
}
function pauseTap(p) { const R = pauseRects(); const i = R.findIndex(b => inRect(p, b)); if (i < 0) return;
  sfx('tap', { vol: 0.6 }); pauseOpen = false;
  if (i === 1) { pauseOpen = true; NB.enter('game'); } else if (i === 2) toggleMute(); else if (i === 3) quitOpen = true; }
// 본게임 중 메인화면으로 돌아가기: 확인 창 (열려 있는 동안 게임은 멈춘다)
function drawQuit() {
  ctx.fillStyle = 'rgba(20,12,6,.55)'; ctx.fillRect(0, 0, VW, VH);
  const w = 640, h = 300, x = VW / 2 - w / 2, y = VH / 2 - h / 2 - 30;
  dialogBox(x, y, w, h);
  brush('메인화면으로 갈까요?', VW / 2, y + 56, { size: 46 });
  jtxt('이번 판에 번 돈과 짚신이 사라져요', VW / 2, y + 112, { size: 19, color: UI.muted, align: 'center' });
  const bn = btn.quitNo, by = btn.quitYes;
  rrect(bn.x - bn.w / 2, bn.y - bn.h / 2, bn.w, bn.h, 16, UI.red, UI.ink, 3); jtxt('계속하기', bn.x, bn.y + 1, { size: 26, color: '#FFFFFF', align: 'center' });
  rrect(by.x - by.w / 2, by.y - by.h / 2, by.w, by.h, 16, '#FFFFFF', UI.ink, 3); jtxt('메인화면으로', by.x, by.y + 1, { size: 26, color: UI.ink, align: 'center' });
}
function quitToMenu() {
  quitOpen = false; pauseOpen = false;
  MT.returnUnused(M, S.bag);   // 안 쓴 버튼 아이템은 돌려준다
  if (AU.bgm) AU.bgm.s.playbackRate.value = 1;
  S.mode = 'done'; lastMode = 'done';   // 보상 화면 없이 판을 끝낸다
  bubbles.length = 0; popups.length = 0;
  goScene('main');
}
function drawControls() {
  // 움직이기: 손가락 닿은 곳에 둥근 판
  const bx = joy.active ? joy.ox : (ST().lefty ? VW - 160 : 160), by = joy.active ? joy.oy : VH - 150;
  ctx.save(); ctx.globalAlpha = joy.active ? 0.85 : 0.5;
  ctx.setLineDash([8, 6]); rrect(bx - 75, by - 75, 150, 150, 75, 'rgba(244,234,213,.18)', 'rgba(244,234,213,.9)', 3); ctx.setLineDash([]);
  const kx = joy.active ? joy.x : bx, ky = joy.active ? joy.y : by;
  rrect(kx - 32, ky - 32, 64, 64, 32, 'rgba(244,234,213,.85)', UI.ink, 2);
  ctx.restore();
  if (!joy.active && S.t < 8) { const s = '손가락으로 움직이기', lw = jw(s, FS.label) + 20; rrect(bx - lw / 2, by + 82, lw, 32, 16, UI.ink, null); jtxt(s, bx, by + 99, { size: FS.label, color: '#FFFFFF', align: 'center' }); }
  // 큰 단추: 잡기
  const n = S.nolbu, h = S.heung;
  const close = Math.hypot(h.x - n.x, (h.y - n.y) * 1.3) < S.T.nolbu.diveAim && (h.state === 'flee' || h.state === 'wander' || h.state === 'excuse');
  if (S.deowi) {   // 더위팔기: 흥부가 부르는 동안 단추가 「더위 팔기!」로 바뀌고, 둘레 고리가 줄어든다
    bigBtn(btn.catch, '더위 팔기!', { sub: '먼저 외쳐라', pulse: 1 + Math.sin(S.t * 18) * 0.08, pressedK: pressed.find(p => p.b === btn.catch) ? 0.9 : 1 });
    const b = btn.catch, k = Math.max(0, S.deowi.t / S.deowi.of); ctx.save(); ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.restore();
  } else
  bigBtn(btn.catch, '', { icon: 'n_dive', pulse: close ? 1 + Math.sin(S.t * 14) * 0.06 : 1, pressedK: pressed.find(p => p.b === btn.catch) ? 0.9 : 1 });
  drawMukBtn();
  drawItemBtns(); drawDokBtns();
  { const b = btn.jump, ready = n.state === 'run' && !(n.jumpT > 0) && !(n.jumpCd > 0);
    const danger = S.dok.some(d => d.state === 'chase' && Math.abs(d.x - n.x) < 380);
    roundBtn(b, { label: '뛰기', off: !ready, pulse: danger && ready ? 1 + Math.sin(S.t * 10) * 0.06 : 1, pressedK: pressed.find(q => q.b === b) ? 0.88 : 1,
      draw: () => { ctx.strokeStyle = UI.ink; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const r = b.r * 0.42; ctx.beginPath(); ctx.moveTo(-r, r * 0.8); ctx.quadraticCurveTo(-r * 0.2, -r, r, -r * 0.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(r * 0.3, -r * 1.1); ctx.lineTo(r, -r * 0.6); ctx.lineTo(r * 0.5, 0); ctx.stroke(); } }); }
}
function drawSsireum() {
  const g = S.ssireum, k = Math.min(1, g.taps / g.need), left = Math.max(0, S.T.ssireum.time - g.t);
  const p = 1 + Math.sin(S.t * 16) * 0.05;
  ctx.save(); ctx.translate(VW / 2, 130); ctx.scale(p, p);
  txt('도깨비가 씨름을 걸었다!', 0, 0, { size: 50, color: '#fff3c4', stroke: '#7a2a10', sw: 10 }); ctx.restore();
  coachLine('화면을 빠르게 누르세요 · 왼다리를 걸어요', 'tap', true, 168);
  const bw = 520, bx = VW / 2 - bw / 2;
  watch('씨름 막대', 216, 34); rrect(bx, 216, bw, 34, 17, 'rgba(0,0,0,.5)', '#ffe0a0', 3); rrect(bx, 216, Math.max(34, bw * k), 34, 17, k > 0.7 ? '#a6ff8f' : '#ffd36b');
  if (IMG.p_satba) spr('p_satba', bx - 44, 270, 70 / IMG.p_satba.width, 1);
  txt(`${g.taps}/${g.need}  ·  ${left.toFixed(1)}초`, VW / 2, 274, { size: 26, sw: 5 });
  const b = btn.catch, pr = pressed.find(q => q.b === b) ? 0.88 : 1;
  ctx.save(); ctx.translate(b.x, b.y); ctx.scale(pr * p, pr * p); rrect(-b.r, -b.r, b.r * 2, b.r * 2, b.r, '#d9472f', '#ffe0a0', 6); txt('영차!', 0, 6, { size: 44, color: '#fff' }); ctx.restore();
}
// 도깨비 막이 두 자리(19-53): 늘 같은 자리에 보이고, 그 계절이 아니면 흐리게 「여름부터」「가을부터」
const DOKBTN = [['pat', '팥 주머니', 'it_pat'], ['bujeok', '부적', 'it_bujeok']];
function dokBtnTap(p) {
  for (const [id] of DOKBTN) if (MT.dokItemOk(M, id) && inCircle(p, btn[id], 1.15)) {
    if ((S.bag[id] || 0) > 0) { input.useItem = id; pressFx(btn[id]); }
    else popup('묵이 없다!', VW / 2, 300, { world: false, size: 34, color: '#e8ffd0' });
    return true;
  }
  return false;
}
function drawDokBtns() {
  for (const [id, name, icon] of DOKBTN) { const b = btn[id], ok = MT.dokItemOk(M, id), c = S.bag[id] || 0; if (!ok) continue;   // 그 계절이 아니면 단추 자체를 안 그린다 (봄 둘 · 여름 셋 · 가을부터 넷)
    const used = id === 'bujeok' && S.fx.fineHalfRound === S.round;
    const danger = ok && c > 0 && !used && S.dok.some(d => d.state === 'chase' || d.state === 'appear');
    roundBtn(b, { label: name, badge: c, icon, off: !c || used, pulse: danger ? 1 + Math.sin(S.t * 14) * 0.06 : 1, pressedK: pressed.find(q => q.b === b) ? 0.9 : 1 }); }
}
function drawItemBtns(only) {
  const bb = bagBtns();
  bb.forEach((id, i) => {
    if (only && id !== only) return;
    const b = btn.items[i], it = epItem(MT.ITEM(id)), c = S.bag[id] || 0;
    const used = (id === 'ggultteok' && S.fx.boostT > 0) || (id === 'bujeok' && S.fx.fineHalfRound === S.round);
    roundBtn(b, { label: it.name, badge: c, icon: it.icon, off: used || !c, pressedK: pressed.find(p => p.b === b) ? 0.9 : 1 });
  });
}
function drawMukBtn() {
  const n = S.nolbu, m = btn.muk, has = (n.muk || 0) > 0;
  const danger = has && S.dok.some(d => (d.state === 'chase' || d.state === 'appear') && Math.abs(d.x - n.x) < 600);
  roundBtn(m, { label: '묵 던지기', badge: n.muk || 0, icon: 'i_muk', off: !has, pulse: danger ? 1 + Math.sin(S.t * 14) * 0.07 : 1, pressedK: pressed.find(p => p.b === m) ? 0.9 : 1 });
}
// 보너스 타임: 목표를 채운 뒤. 누를 때마다 엽전이 하나씩 쌓인다. 도깨비가 오면 [도망가기]
let bonusT = -9, coinPop = -9;
function drawBonusPanel() {
  const w = S.work, n = S.nolbu, h = S.heung, near = w.dokT != null || !!S.dokSoon, dsec = w.dokT != null ? Math.max(0, Math.ceil(w.dokT)) : 0;
  // 쌓이는 엽전: 놀부와 흥부 사이 바닥에, 열두 닢씩 한 줄
  const bx = (n.x + h.x) / 2 - cam.x, by = Math.max(n.y, h.y) + 14, per = 12, cols = 7, shown = Math.min(w.coins, per * cols), pop = Math.max(0, 1 - (S.t - coinPop) * 7);
  for (let i = 0; i < shown; i++) {
    const c = Math.floor(i / per), k = i % per, x = bx + (c - Math.min(cols - 1, Math.floor((shown - 1) / per)) / 2) * 50, last = i === shown - 1, y = by - k * 9 - (last ? pop * 26 : 0);
    ctx.beginPath(); ctx.ellipse(x, y, 22, 9, 0, 0, 6.2832); ctx.fillStyle = '#B8860B'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y - 4, 22, 9, 0, 0, 6.2832); ctx.fillStyle = last ? '#FFE98A' : '#F2C230'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#7A5200'; ctx.stroke();
    ctx.fillStyle = '#7A5200'; ctx.fillRect(x - 4, y - 6, 8, 4);
  }
  if (w.coins > 0) txt(`+${won(w.coins)}`, bx, by - Math.min(per, shown) * 9 - 46 - pop * 10, { size: 40, color: '#ffe27a', sw: 7 });
  // 위 카드
  const cw = 440, cx = VW / 2 - cw / 2, cy = 160, k0 = Math.min(1, (S.t - bonusT) * 4), sc = bonusT > 0 && S.t - bonusT < 1.2 ? 1 + 0.12 * Math.sin((S.t - bonusT) * 16) * (1 - (S.t - bonusT) / 1.2) : 1;
  if (near) coachLine('도깨비가 온다! 잡히면 다 잃어요 · 도망가기', 'warn', true); else coachLine('화면을 누를 때마다 엽전 하나!', 'tap');
  ctx.save(); ctx.translate(VW / 2, cy + 50); ctx.scale(sc, sc); ctx.translate(-VW / 2, -(cy + 50));
  dialogBox(cx, cy, cw, 100);
  brush('보너스 타임!', cx + 22, cy + 34, { size: 40, align: 'left', color: UI.red });
  jtxt(`목표 ${goalOf()}${EP.w.unit} 달성 ✓`, cx + cw - 22, cy + 34, { size: FS.label, color: '#2F6B2A', align: 'right' });
  jtxt(`이번 마당 보너스 +${won(S.roundBonus)}`, cx + 22, cy + 76, { size: FS.label, color: UI.ink }); jtxt(`남은 ${Math.ceil(S.roundLeft)}초`, cx + cw - 22, cy + 76, { size: FS.label, color: UI.muted, align: 'right' });
  ctx.restore();
  if (w.dokT != null) { const k = Math.max(0, w.dokT / (w.dokOf || 7)); rrect(cx, cy + 108, cw, 30, 15, UI.red, UI.ink, 2); rrect(cx + 6, cy + 116, Math.max(14, (cw - 12) * k), 14, 7, '#FFFFFF', null); txt(`도깨비 ${dsec}초`, cx + cw / 2, cy + 123, { size: FS.label, color: '#FFFFFF', sw: 5 }); }
  fleeBtn(near);
  bigBtn(btn.catch, '누르기', { sub: '엽전 +1닢', pressedK: pressed.find(p => p.b === btn.catch) ? 0.9 : 1, pulse: 1 + Math.sin(S.t * 12) * 0.03 });
}
// 일하는 중(단순한 본게임): 몇 장째인지와 막대 하나, 큰 단추 하나. 도깨비가 오면 [도망가기]가 함께 뜬다
function drawSimpleWork() {
  const w = S.work, near = w.dokT != null || !!S.dokSoon, cw = Math.max(440, Math.round(bwidth(ofGoal(S.roundOrders + 1, '째'), fsz(48)) + jw(`+${won(S.T.simple.value)}`, FS.label) + 110)), cx = VW / 2 - cw / 2, cy = 160, br = S.breaches && w.br, carry = w.phase === 'carry';
  if (near) coachLine('잡히면 다 잃는다! 도망가기', 'warn', true); else if (carry && w.br && w.br.drag) coachLine('흥부를 논으로 끌고 가는 중', 'tap'); else if (carry) { if (w.lag) coachLine('흥부가 튄다! 더 빠르게 누르세요', 'warn', true); else coachLine('계속 누르세요 · 멈추면 흥부가 튀어요', 'tap'); } else if (w.wake) coachLine(wt('wake'), 'tap'); else if (w.n === 0 && w.taps < 3) coachLine('화면을 빠르게 누르세요', 'tap');
  watch('일하는 판', cy, w.dokT != null ? 130 : 92); dialogBox(cx, cy, cw, 92);
  brush(ofGoal(S.roundOrders + 1, '째'), cx + 22, cy + 36, { size: 48, align: 'left' }); { const gw = `+${won(S.T.simple.value)}`, lw = jw(gw, FS.label); if (!carry && !w.wake) { iconAt('f_heung', cx + cw - 22 - lw - 24, cy + 36, 36); jtxt(gw, cx + cw - 22, cy + 37, { size: FS.label, align: 'right' }); } else if (IMG.i_paper && EP.id !== 'ipchun') iconAt('i_paper', cx + cw - 44, cy + 34, 46); }   // 나르는 중엔 짐 그림, 일할 때는 흥부가 받을 돈 — 글이 겹치지 않게(19-62)
  // 막대 하나: 지금 하는 한 장(한 곳)을 얼마나 했나. 우수처럼 여러 번 붓는 일감은 짐 수까지 합쳐 센다
  // 흙짐을 지고 가는 동안은 흥부와의 사이: 가득이면 바짝, 비면 놓친다
  const prog = carry ? 1 - carryFar(S) : w.wake ? w.taps / w.need : br ? (w.br.fill + w.taps / w.need) / S.T.breach.loads : w.taps / w.need;
  rrect(cx + 22, cy + 64, cw - 44, 14, 7, UI.line, null); if (prog > 0) rrect(cx + 22, cy + 64, Math.max(14, (cw - 44) * Math.min(1, prog)), 14, 7, carry && !w.lag ? UI.ink : UI.red, null);
  if (w.dokT != null) { const k = Math.max(0, w.dokT / w.dokOf); rrect(cx, cy + 100, cw, 30, 15, UI.red, UI.ink, 2); rrect(cx + 6, cy + 108, Math.max(14, (cw - 12) * k), 14, 7, '#FFFFFF', null); txt(`도깨비 ${Math.ceil(w.dokT)}초`, cx + cw / 2, cy + 115, { size: FS.label, color: '#FFFFFF', sw: 5 }); }
  if (near) fleeBtn(true);
  bigBtn(btn.catch, '누르기', { sub: '빠르게', pressedK: pressed.find(p => p.b === btn.catch) ? 0.9 : 1, pulse: 1 + Math.sin(S.t * 12) * 0.03 });
}
function fleeBtn(near) { roundBtn(btn.flee, { label: '도망가기', draw: () => { ctx.fillStyle = UI.ink; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(6, -16); ctx.lineTo(6, -6); ctx.lineTo(20, -6); ctx.lineTo(20, 6); ctx.lineTo(6, 6); ctx.lineTo(6, 16); ctx.closePath(); ctx.fill(); }, pulse: near ? 1 + Math.sin(S.t * 14) * 0.1 : 1, pressedK: pressed.find(p => p.b === btn.flee) ? 0.9 : 1 }); }
function drawWorkPanel() {
  if (S.work.bonus) { drawBonusPanel(); return; }
  drawSimpleWork();
}

// ---------- 그리기: 장면 ----------
function cover(im, alpha = 1) {
  if (!im) { ctx.fillStyle = '#7fb2e0'; ctx.fillRect(0, 0, VW, VH); return; }
  const s = Math.max(VW / im.width, VH / im.height);
  ctx.globalAlpha = alpha; ctx.drawImage(im, (VW - im.width * s) / 2, (VH - im.height * s) / 2, im.width * s, im.height * s); ctx.globalAlpha = 1;
}
// ---------- 장면 영상 (제작지침 19-48): 배경과 인물이 한 그림인 시퀀스를 화면 가득 이어 돌린다 — 멈춘 배경 위에 인물만 따로 움직이지 않는다 ----------
// cols×rows 한 장, list는 컷 순서(초당 fps컷). from이 있으면 한 번 흐른 뒤 from번째부터 되풀이. fy: 위아래로 어디를 보여 줄까(0 위 ~ 1 아래)
const FILM = {
  // 박 장면 넷: 컷 1500×744(2:1, 폰 화면 비율)로 모두 같은 자리 · 같은 크기 (12-16 아강님: 흐릿하고 비율이 다르다 → 새로 그림, 19-52)
  sq_saw: { cols: 2, rows: 2, fps: 12, fy: 0.3, list: [0, 1, 2, 3, 3, 2, 1, 0] },
  sq_gold: { cols: 2, rows: 3, fps: 5, fy: 0.3, list: [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 3, 3, 2, 2, 3, 3, 2, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 4, 4, 5, 5], from: 24 },
  sq_coins: { cols: 2, rows: 3, fps: 5, fy: 0.3, list: [0, 0, 0, 1, 1, 2, 2, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 4, 4, 3, 3], from: 13 },
  sq_mud: { cols: 2, rows: 3, fps: 5, fy: 0.3, list: [0, 0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 4, 5, 5, 5, 5], from: 16 },
  sq_bowl: { cols: 3, rows: 2, fps: 5, fy: 0.1, list: [0, 1, 2, 3, 2, 3, 2, 3, 4, 5, 4, 5] },
  sq_meal: { cols: 3, rows: 2, fps: 5, fy: 0.15, list: [0, 1, 2, 3, 2, 3, 2, 3, 4, 5, 4, 3, 4, 5] },
  sq_feast: { cols: 3, rows: 2, fps: 5, fy: 0.15, list: [0, 5, 0, 1, 2, 3, 2, 3, 2, 3, 4, 3, 4, 5] },
  sq_pay: { cols: 4, rows: 3, fps: 5, fy: 0.3, list: [0, 0, 0, 0, 0, 0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11], from: 23 },
  pay: { parts: 3, cols: 2, rows: 3, fps: 6, fy: 0.3, list: [...Array(18).keys()], from: 17 },   // 품삯 1초 6컷 세 장(편 폴더 pay_1~3)
  sq_party: { cols: 4, rows: 3, fps: 6, fy: 0.5, list: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1] },
};
Object.assign(FILM, HOME_FILM);
// 여름 밥상: 한 상에 4초(24컷) — 되풀이로 시간을 채우지 않는다(19-46). 못 받았으면 편마다의 짧은 밥상
for (const s of ['sum', 'aut', 'win']) for (const m of ['bowl', 'meal', 'feast']) FILM[`${s}/${s}${m}`] = { parts: 4, cols: 3, rows: 2, fps: 6, fy: 0.15, list: [...Array(24).keys()] };   // 여름 sum · 가을 aut(가을 공통 한 벌, 19-70)
for (const m of ['bowl', 'meal', 'feast']) for (const s of ['aut', 'win']) Object.assign(FILM[`${s}/${s}${m}`], { cols: 2, rows: 3, fy: 0.5 });   // 겨울 win도 같은 2칸×3줄(19-72)   // 가을 밥상은 2칸×3줄(컷 약 2.25:1, 0-1 · 해 질 녘 저녁상 12-21)
// 박이 열리는 장면: 금은보화 10초(60컷) · 엽전과 똥물 7초(42컷). 첫 마당이 끝나면 미리 받아 두고, 아직이면 짧은 6컷으로
const BAK = { gold: ['bak/gold', 10, 'sq_gold'], rice: ['bak/coins', 7, 'sq_coins'], dung: ['bak/mud', 7, 'sq_mud'] };
for (const [k, n] of Object.values(BAK)) FILM[k] = { parts: n, cols: 2, rows: 3, fps: 6, fy: 0.3, list: [...Array(n * 6).keys()], from: n * 6 - 1 };
const bakParts = o => Array.from({ length: BAK[o][1] }, (_, i) => `${BAK[o][0]}_${i + 1}`);
function loadBak() { for (const o in BAK) for (const n of bakParts(o)) if (!IMG[n]) loadImg(n); }
const bakKey = o => bakParts(o).every(n => IMG[n]) ? BAK[o][0] : BAK[o][2];
const BAKSND = {   // 긴 장면의 동작에 맞춘 소리(초)
  gold: [[4.3, 'janggu'], [4.7, 'janggu'], [5.2, 'coinBig'], [6.5, 'wood'], [6.65, 'boing'], [7.2, 'janggu'], [7.6, 'janggu'], [8.2, 'coinBig'], [8.5, 'coin'], [8.7, 'coin'], [8.85, 'pop2'], [9.2, 'fanfare', { vol: 0.6 }]],
  rice: [[0.85, 'coinBig'], [1.2, 'coin'], [1.5, 'coin'], [1.8, 'coin'], [2.5, 'pop2'], [3.3, 'coin'], [3.6, 'coin'], [4.1, 'janggu'], [4.5, 'janggu'], [5.2, 'coin'], [5.6, 'coin'], [6.6, 'fanfare', { vol: 0.6 }]],
  dung: [[1.0, 'splash', { vol: 0.5 }], [1.8, 'splash'], [2.3, 'splash'], [3.5, 'splash', { vol: 0.6 }], [4.6, 'pop2'], [5.2, 'boing', { vol: 0.6 }], [5.65, 'burstGourd'], [5.7, 'splash'], [6.1, 'laughN', { voice: true }]] };
let bakNow = '';
const mealLv = r => { const st = r.stars || 0, hb = r.herbs || 0; return EP.mealBy === 'herbs' ? (hb >= EP.mealAt[1] ? 2 : hb >= EP.mealAt[0] ? 1 : 0) : (st >= 3 ? 2 : st >= 1 ? 1 : 0); };
const MEAL_DIR = { summer: 'sum', autumn: 'aut', winter: 'win' }, mealDir = () => MEAL_DIR[MT.seasonOf(M.cur)] || 'sum';
const mealKey = r => `${mealDir()}/${mealDir()}${['bowl', 'meal', 'feast'][mealLv(r)]}`, mealParts = k => [1, 2, 3, 4].map(i => `${k}_${i}`);
function loadMeal(r) { if (!MEAL_DIR[MT.seasonOf(M.cur)]) return; for (const k of Object.keys(IMG)) if (k.startsWith('sum/') || k.startsWith('aut/') || k.startsWith('win/')) delete IMG[k]; for (const n of mealParts(mealKey(r))) loadImg(n).then(() => IMG[n] && IMG[n].decode && IMG[n].decode().catch(() => {})); }
function film(key, t, { zoom = 1, fx = 0.5, fy, dx = 0, still = null } = {}) {   // 시퀀스를 화면 가득. 아직 못 불러왔으면 멈춘 그림으로
  const F = FILM[key], L = F.list, n = Math.max(0, Math.floor(t * F.fps)), cut = L[n < L.length ? n : F.from != null ? F.from + (n - L.length) % (L.length - F.from) : n % L.length];
  const per = F.cols * F.rows; let im = F.parts ? IMG[`${key}_${Math.floor(cut / per) + 1}`] : IMG[key], i = F.parts ? cut % per : cut;
  if (!im && F.parts) for (let p = Math.floor(cut / per); p >= 1; p--) if (IMG[`${key}_${p}`]) { im = IMG[`${key}_${p}`]; i = per - 1; break; }   // 뒤 장이 아직 없으면 있는 장의 마지막 컷에서 멈춘다(입추 품삯 1초 · 12-21 아강님)
  if (!im) { cover(IMG[still]); return; }   // parts: 1초(6컷)에 그림 한 장씩 여러 장
  const fw = im.width / F.cols, fh = im.height / F.rows, sc = Math.max(VW / fw, VH / fh) * 1.03 * zoom;
  ctx.drawImage(im, (i % F.cols) * fw + 1, Math.floor(i / F.cols) * fh + 1, fw - 2, fh - 2, (VW - fw * sc) * fx + dx, (VH - fh * sc) * (fy ?? (F.pan ? panY(F.fys, t) : F.fys ? F.fys[Math.floor(cut / per)] : F.fy)), fw * sc, fh * sc);
}
const panY = (Y, t) => { const u = Math.max(0, Math.min(Y.length - 1, t - 0.5)), i = Math.min(Y.length - 2, Math.floor(u)), k = u - i, e = k * k * (3 - 2 * k); return Y[i] + (Y[i + 1] - Y[i]) * e; };   // 1초마다 볼 곳 사이를 부드럽게 잇는다
const filmReady = (...ks) => ks.forEach(k => { const im = IMG[k]; if (im && im.decode) im.decode().catch(() => {}); });   // 나오기 전에 미리 풀어 둬서 첫 컷이 버벅이지 않게
// 시작화면: 두 집이 함께 부자가 된 잔치 장면. 시작 영상(assets/vid/start.mp4)이 있으면 그 영상이 이 위에서 되풀이된다
let introStillOn = false;   // 시작 영상을 못 트는 기기에서만: 넓힌 그림 위에 꽃잎이 날리고 화면이 천천히 숨 쉰다
function drawIntroStill() {
  const im = IMG.start; if (!im) { cover(null); return; }
  const t = performance.now() / 1000, k = 1.02 + 0.02 * Math.sin(t * 0.35);
  ctx.save(); ctx.translate(VW / 2, VH / 2); ctx.scale(k, k); ctx.translate(-VW / 2, -VH / 2); cover(im);
  ctx.restore();
  for (let i = 0; i < 46; i++) {   // 꽃잎: 위에서 아래로 흔들리며 떨어진다
    const sp = 38 + (i * 53 % 40), x = ((i * 211 + t * (14 + i % 5 * 6) + Math.sin(t * 0.9 + i) * 40) % (VW + 80) + VW + 80) % (VW + 80) - 40, y = ((i * 97 + t * sp) % (VH + 60)) - 30, r = 5 + i % 4 * 1.6;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + i % 3) + i); ctx.scale(1, 0.55 + 0.45 * Math.sin(t * 3 + i));
    ctx.fillStyle = i % 3 ? 'rgba(255,196,214,.85)' : 'rgba(255,230,238,.9)'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.6, 0, 0, 7); ctx.fill(); ctx.restore();
  }
}
function drawTitle() {
  if (introStillOn) { drawIntroStill(); return; }
  cover(IMG.start);
  // 제목: 새 로고(두 줄, 투명 배경, tools/logo). 나무 현판은 쓰지 않는다(2026-12-30 아강님 결정)
  const t = S.t, lg = IMG.logo; if (lg) { const h = VH * 0.46, w = h * lg.width / lg.height; ctx.drawImage(lg, (VW - w) / 2, VH * 0.255 - h / 2, w, h); }
  ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4); hanji(VW / 2 - 200, VH - 96, 400, 66, 12); btxt('화면을 눌러 시작', VW / 2, VH - 62, { size: 48 }); ctx.restore();
}
function drawRoundIntro() {
  ctx.fillStyle = 'rgba(30,18,8,.35)'; ctx.fillRect(0, 0, VW, VH);
  const k = Math.min(1, S.modeT * 3);
  ctx.save(); ctx.translate(VW / 2, VH / 2 - 40); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
  // 한 판에 마당이 몇 개이고 마당마다 몇 장인지 먼저 보여 준다 (지금 마당만 크게)
  txt(madang(), 0, -120, { size: 84, color: '#fff3c4', stroke: '#5b2a10', sw: 14 });
  txt(`${EP.w.sheet} ${goalOf()}${EP.w.unit}${eul(EP.w.unit)} ${EP.w.doVerb || "채우면"} ${S.T.bonusTime && !S.breaches ? '보너스 타임' : S.round < S.T.rounds - 1 ? '다음 마당으로' : '박 타러'}!`, 0, -42, { size: 44, color: '#fff' });
  S.T.orders.slice(0, S.T.rounds).forEach((g, i) => { const on = i === S.round, w = 190, x = (i - (S.T.rounds - 1) / 2) * (w + 34), h = 92, y = 14;
    ctx.save(); ctx.globalAlpha *= on ? 1 : 0.82; rrect(x - w / 2, y, w, h, 18, on ? UI.red : UI.paper, UI.ink, 3);
    jtxt(i < S.round ? `마당 ${i + 1} ✓` : `마당 ${i + 1}`, x, y + 28, { size: FS.label, color: on ? '#FFFFFF' : UI.ink, align: 'center' }); jtxt(`${g}${EP.w.unit}`, x, y + 64, { size: 34, color: on ? '#FFFFFF' : UI.ink, align: 'center' }); ctx.restore(); });
  ctx.restore();
}
// 도깨비에게 잡혔다: 쓴 것을 다 잃고 놀부가 엉엉 운다 → 이 마당을 처음부터 다시
let dokSaid = '', retryN = null, retryV = false;   // 이번에 도깨비가 한 말, 놀부가 받는 말
function drawRoundRetry() {
  ctx.fillStyle = 'rgba(30,18,8,.6)'; ctx.fillRect(0, 0, VW, VH);
  const t = S.modeT, lost = (S.retry && S.retry.lost) || 0, sob = Math.sin(t * 16) * 5;
  txt(lost > 0 ? (EP.w.lostSay ? EP.w.lostSay.replace('{n}', lost) : `도깨비에게 ${EP.w.sheet} ${lost}${EP.w.unit}${eul(EP.w.unit)} 다 잃었다!`) : '도깨비에게 잡혔다!', VW / 2, 150, { size: 64, color: '#ffb3a1', stroke: '#5b2a10', sw: 12 });
  txt(`${madang()}을 처음부터 다시!`, VW / 2, 236, { size: 50, color: '#fff3c4', stroke: '#5b2a10', sw: 10 });
  { const m = (S.retry && S.retry.money) || 0; if (m > 0) txt(`이 마당에서 번 ${won(m)}도 사라졌다`, VW / 2, 298, { size: 34, color: '#ffb3a1' }); }
  const nx = VW / 2, ny = VH - 34;
  ctx.save(); ctx.translate(nx + sob * 0.4, ny + Math.abs(sob) * 0.6); spr('n_bump', 0, 0, 0.62, 1); ctx.restore();
  for (let i = 0; i < 10; i++) {   // 눈물이 양옆으로 포물선을 그리며 튄다
    const k = ((t * 1.5 + i * 0.1) % 1), sd = i % 2 ? 1 : -1, x = nx + sd * (36 + k * 150), y = ny - 250 - Math.sin(k * 3.14) * 70 + k * 120, r = 7 * (1 - k * 0.4);
    ctx.save(); ctx.globalAlpha = 1 - k * 0.8; ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.moveTo(x, y - r * 1.7); ctx.quadraticCurveTo(x + r * 1.3, y + r * 0.4, x, y + r); ctx.quadraticCurveTo(x - r * 1.3, y + r * 0.4, x, y - r * 1.7); ctx.fill(); ctx.restore();
  }
  // 도깨비가 먼저 웃으며 한마디(녹음과 같은 글), 2.4초 뒤 놀부가 받는다
  const tag = (q, bx, by, line) => { const w = jw(q, 30) + 44; rrect(bx - w / 2, by - 28, w, 56, 26, '#fffaf0', line, 3); jtxt(q, bx, by + 1, { size: 30, color: '#3b2414', align: 'center' }); };
  if (dokSaid && t > 0.5) { const w = jw(dokSaid, 30) + 44, x = nx - 170 - w / 2; tag(dokSaid, x, ny - 250, UI.red); jtxt('도깨비', x - w / 2 + 14, ny - 296, { size: FS.label, color: '#ffb3a1' }); }
  if (t > 2.4 && !retryV) { retryV = true; if (retryN && AU.buf[retryN[0]]) sfx(retryN[0], { voice: true, force: true }); }
  const cry = '엉엉~ 내 ' + (EP.w.mine || EP.w.sheet) + '…', q = t < 2.4 ? cry : [retryN ? retryN[1] : cry, cry][Math.floor((t - 2.4) / 2.6) % 2]; tag(q, nx + 90 + (jw(q, 30) + 44) / 2, ny - 300, '#4a2c16');
  if (t > 1.6) { ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(S.t * 5); txt('눌러서 다시 시작', VW - 220, VH - 50, { size: 32, color: '#fff' }); ctx.restore(); }
}
let goodJob = '';
function drawRoundEnd() {
  ctx.fillStyle = 'rgba(30,18,8,.55)'; ctx.fillRect(0, 0, VW, VH);
  const goal = S.T.orders[S.round];
  const met = S.roundOrders >= goal;
  txt(madang() + ' 끝!', VW / 2, 200, { size: 80, color: '#fff3c4', stroke: '#5b2a10', sw: 12 });
  const extra = S.roundOrders - goal, how = (EP.w.doneName || EP.w.sheet) + ' ' + ofGoal(Math.min(S.roundOrders, goal)) + (extra > 0 ? ` + 보너스 ${extra}${EP.w.unit}` : '');
  txt(`${how} · ${met ? (S.flooded ? '달성 (물이 넘쳐 보너스 없음)' : '달성! 목표 상금 +' + won(S.T.orderBonus[S.round])) : '목표를 못 채웠다'}`, VW / 2, 320, { size: 40, color: met ? '#a6ff8f' : '#ffb3a1' });
  const sm = S.roundSum || {};
  const bt = S.roundBonus > 0;
  if (sm.timeB > 0) txt(`남은 시간 ${sm.leftSec}초 → +${won(sm.timeB)}`, VW / 2, 384, { size: 40, color: '#fff' });
  else if (bt) txt(`보너스 타임 엽전 +${won(S.roundBonus)}`, VW / 2, 384, { size: 40, color: '#fff' });
  txt(`놀부가 번 돈 ${won(S.purse)}`, VW / 2, sm.timeB > 0 || bt ? 448 : 390, { size: 48, color: '#ffe27a' });
  spr(met ? 'n_coins' : 'n_bump', VW / 2, VH - 30, 0.55, 1);
  if (met && goodJob) { const w = jw(goodJob, 34) + 60; dialogBox(VW / 2 + 110, VH - 300, w, 64); jtxt(goodJob, VW / 2 + 110 + w / 2, VH - 268, { size: 34, color: UI.ink, align: 'center' }); }   // 마당을 마치면 놀부가 흥부에게 수고했다고 한다 (12-16 아강님)
}
// 박 타기: 그림 전체가 톱질한다. 누르는 만큼 빨리 켜고, 손을 멈추면 느려진다. 박이 열리면 그 장면이 통째로 움직인다 (12-16 아강님, 19-48)
let sawP = 0, sawTap = -9;
function drawBak(dt) {
  const b = S.bak;
  if (!b.done) {
    sawP += dt * (S.t - sawTap < 0.45 ? 1.15 : 0.35);
    film('sq_saw', sawP, { dx: Math.sin(S.t * 30) * Math.min(5, b.taps * 0.3) * (S.t - sawTap < 0.2 ? 1 : 0), still: 'bakscene' });
    txt('마지막! 흥부네 박 타기', VW / 2, 60, { size: 56, color: '#fff3c4', stroke: '#5b2a10', sw: 12 });
    const k = Math.min(1, b.taps / S.T.bak.taps);
    rrect(VW / 2 - 300, 160, 600, 40, 20, 'rgba(0,0,0,.5)'); watch('박 타기 막대', 160, 40);   // 손가락에 가리지 않게 화면 위쪽 (19-45)
    rrect(VW / 2 - 300, 160, Math.max(40, 600 * k), 40, 20, '#ffe27a');
    coachLine('♪ 슬근슬근 톱질하세~ 화면을 빠르게 누르세요', 'tap');
    txt(`남은 시간 ${Math.max(0, Math.ceil(S.T.bak.time - b.t))}`, VW / 2, 228, { size: 28, color: '#fff' });
  } else {
    film(bakNow || BAK[b.outcome][2], b.t, { zoom: 1 + Math.min(0.06, b.t * 0.007), still: 'bakscene' });
    if (bakNow === 'bak/gold') { const g = 1 - Math.abs(b.t - 7) / 0.3; if (g > 0) { ctx.fillStyle = `rgba(255,236,160,${Math.min(1, g * 1.6)})`; ctx.fillRect(0, 0, VW, VH); } }   // 박이 보물 더미로 바뀌는 순간은 금빛으로 덮는다
    if (b.t < (b.outcome === 'gold' ? 1.8 : 0.6)) return;   // 박이 열리는 순간은 그림만
    const msg = b.outcome === 'gold' ? ['금은보화가 쏟아진다!', `+${won(b.amount)}`, '#ffe27a'] : b.outcome === 'rice' ? ['엽전 한 꾸러미!', `+${won(b.amount)}`, '#ffe27a'] : ['으악, 똥물이다! 욕심이 지나쳤구나', `-${won(b.amount)}`, '#ffffff'];
    const st = msg[2] === '#ffffff' ? '#8a1c10' : '#5b2a10';
    { const w = msg[0].length * 27 + 50; rrect(VW / 2 - w / 2, 8, w, 124, 26, 'rgba(30,18,8,.5)', null); }   // 글자가 지붕과 엽전에 묻히지 않게, 갓은 가리지 않게 글 너비만
    txt(msg[0], VW / 2, 42, { size: 46, color: msg[2], stroke: st, sw: 10 });
    txt(msg[1], VW / 2, 98, { size: 54, color: msg[2], stroke: st, sw: 11 });
  }
}
function drawQuiz() {   // 서당 한 문제 — 정리안(19-15): 가운데 창 하나, 답 단추 셋 (btn.quiz는 가운데 기준)
  const Q = S.quiz; if (!Q) return;
  cover(IMG.st_seodang); ctx.fillStyle = 'rgba(20,12,6,.55)'; ctx.fillRect(0, 0, VW, VH);
  const left = Math.max(0, S.T.quiz.time - Q.t);
  topBar3(null, [hudBadge('서당 한 문제'), hudSep, { text: `맞히면 +${won(S.T.quiz.reward)}`, size: 20, color: '#2F6B2A' }, ...(Q.done ? [] : [hudSep, hudClock(Math.ceil(left), left < 4)])], null);
  const W = Math.min(1040, VW - 96), x = VW / 2 - W / 2; dialogBox(x, 112, W, 150);
  brush(Q.q, VW / 2, 187, { size: Q.q.length > 16 ? 40 : 48 });
  if (!Q.done) { rrect(x + 40, 236, W - 80, 8, 4, UI.line, null); rrect(x + 40, 236, Math.max(8, (W - 80) * left / S.T.quiz.time), 8, 4, left < 4 ? UI.red : UI.ink, null); }
  for (let i = 0; i < 3; i++) {
    const b = btn.quiz[i], bx = b.x - b.w / 2, by = b.y - b.h / 2;
    let fill = '#FFFFFF', col = UI.ink;
    if (Q.done) { if (i === Q.ok) { fill = '#2F6B2A'; col = '#FFFFFF'; } else if (i === Q.pick) { fill = UI.red; col = '#FFFFFF'; } else { fill = 'rgba(244,234,213,.6)'; col = UI.muted; } }
    rrect(bx, by + 5, b.w, b.h, 20, 'rgba(42,28,18,.4)', null); rrect(bx, by, b.w, b.h, 20, fill, UI.ink, 3);
    rrect(bx + 16, b.y - 18, 36, 36, 18, Q.done && (i === Q.ok || i === Q.pick) ? '#FFFFFF' : UI.ink, null);
    jtxt(String(i + 1), bx + 34, b.y + 1, { size: 20, color: Q.done && (i === Q.ok || i === Q.pick) ? fill : '#FFFFFF', align: 'center' });
    jtxt(Q.a[i], b.x + 18, b.y + 1, { size: Q.a[i].length > 8 ? 24 : 30, color: col, align: 'center' });
  }
  if (Q.done) {
    const right = Q.pick === Q.ok;
    coachLine(right ? `맞았다! +${won(S.T.quiz.reward)}` : Q.pick == null ? '시간이 다 됐어요' : '아쉽다!', right ? 'go' : 'warn', !right, 290);
    if (Q.tip) { const w = Math.min(W, jw(Q.tip, 22) + 60); rrect(VW / 2 - w / 2, 350, w, 52, 14, 'rgba(244,234,213,.95)', UI.ink, 2); jtxt(Q.tip, VW / 2, 377, { size: 22, align: 'center' }); }
  } else coachLine('답을 눌러 고르세요 (PC: 1·2·3)', 'tap', false, 290);
}
// 밥상 장면: 판이 끝나면 흥부 몫으로 차린 밥상 + 절기 뜻 한 줄 (본 적 있으면 짧게)
function drawMeal() {
  const r = lastReward.run, st = r.stars || 0, g = lastReward.got || {}, share = g.coins ?? r.heungbuShare ?? 0;   // 실제로 들어온 흥부 몫 (하루 5판·주 은화 5냥 안에서)
  const hb = r.herbs || 0, ms = mealLv(r);   // 우수: 캔 나물 수로 밥상이 정해진다
  const wait = M.seenMeal ? 4 : 10, half = wait * 0.5, pan = Math.min(1, Math.max(0, (sceneT - half * 0.35) / (half * 0.65)));   // 앞 절반: 밥상에서 얼굴로 천천히 올라간다. 뒤 절반: 배움 글이 나온다
  if (sceneT < 1.5 && !(sceneT > 0.1 && drawMeal.k) || drawMeal.k == null) { const k = !!MEAL_DIR[MT.seasonOf(M.cur)] && mealKey(r); drawMeal.k = k && mealParts(k).every(n => IMG[n]) ? k : ''; }   // 장면 도중에 바뀌지 않게 처음에 정한다
  film(drawMeal.k || ['sq_bowl', 'sq_meal', 'sq_feast'][ms], sceneT, { fy: 0.9 - 0.78 * pan * pan * (3 - 2 * pan), still: ['st_bowl', 'st_meal', 'st_feast'][ms] });   // 온 식구가 먹는 장면이 통째로 움직인다
  const k = Math.min(1, sceneT * 2);
  ctx.save(); ctx.globalAlpha = k;
  const mt = EP.mealTitle ? EP.mealTitle[ms] : ['밥 한 그릇', '따뜻한 밥상', '잔칫상!'][st >= 3 ? 2 : st >= 1 ? 1 : 0], pay = [{ ic: 'f_heung', t: `+${yang(share)}` }, { ic: 'f_nolbu', t: `+${won(g.nolbu ?? r.nolbuPay ?? 0)}` }, ...(g.term > 1 ? [{ t: `${EP.name}날 ${g.term}배!` }] : []), ...(g.feast ? [{ t: `잔치 상 +${yang(g.feast)}!` }] : []), ...(g.capped ? [{ t: '오늘은 가득!' }] : [])];
  const tw = jw(mt, FS.head), pw = pay.reduce((a, q) => a + partW(q, 44) + 24, 0), bw = tw + pw + 76; pillBox(VW / 2 - bw / 2, 18, bw, 68); jtxt(mt, VW / 2 - bw / 2 + 28, 53, { size: FS.head, color: UI.red }); parts(pay, VW / 2 - bw / 2 + 28 + tw + 28, 52, { size: 44, gap: 24 });
  ctx.restore();
  const k2 = Math.min(1, Math.max(0, (sceneT - half) * 3));   // 배움 글은 아래 한 줄 띠로 — 밥 먹는 모습을 가리지 않게
  ctx.save(); ctx.globalAlpha = k2;
  const SE = EP.hanja ? { char: EP.hanja, name: EP.name, meaning: EP.meaning, read: EP.hanjaRead } : { ...NUM.season, read: '立 (설 립)' }, cy0 = VH - 136;
  rrect(40, cy0, VW - 80, 116, 22, 'rgba(255,248,232,.93)', '#8a5a2b', 3);
  txt(SE.char, 120, cy0 + 74, { size: 76, color: '#7a2a10', sw: 0 });
  jtxt(SE.read.replace(SE.char, '').replace(/[()]/g, '').trim(), 196, cy0 + 38, { size: FS.body, color: UI.red });
  jtxt(linesOf(SE.meaning, VW - 80 - 400, FS.label, 1)[0], 196, cy0 + 80, { size: FS.label });
  ctx.restore();
  const canSkip = 1.5;   // 12-16 아강님: 밥 먹는 모습을 두 배로 (전에는 2초 · 5초). 앞 화면을 두드리던 손에 바로 넘어가지 않게 1.5초 뒤부터 넘긴다
  if (sceneT > canSkip) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(sceneT * 4); if (sceneT > half) jtxt('▶', VW - 70, cy0 + 60, { size: FS.head, color: UI.red, align: 'center' }); else txt('▶', VW - 70, VH - 50, { size: 36, color: '#fff' }); ctx.globalAlpha = 1; }
  UIB.push({ x: 0, y: 0, w: VW, h: VH, onTap: () => { if (sceneT > canSkip) { M.seenMeal = true; MT.save(M); goScene('reward'); } } });
  if (sceneT > wait) { M.seenMeal = true; MT.save(M); goScene('reward'); }
}
// 품삯 장면: 본게임이 끝나면 놀부가 번 돈을 흥부에게 건넨다 (6컷 시퀀스 한 장 sq_pay.webp, 4×3 12컷. 영상을 새로 만들지 않는다 — 제작지침 19-25)
let payT0 = -1, paySkip = false;
const PAYTEST = new URLSearchParams(location.search).has('pay');   // 시험: 재미 연구실 주소에 &pay 를 붙이면 품삯 장면을 본다
const payLen = () => IMG.pay_1 ? 3.4 : 5.6;   // 여름부터: 1초 6컷 시트 셋(pay_1~3) = 3초 (19-46)
const payOn = () => S.mode === 'result' && (!LAB || PAYTEST) && !!(IMG.pay_1 || IMG.sq_pay) && !paySkip && payT0 >= 0 && performance.now() / 1000 - payT0 < payLen();
function drawPay() {
  const t = performance.now() / 1000 - payT0;
  const P = !!IMG.pay_1; if (P) film('pay', t); else film('sq_pay', t, t < 3 ? {} : { zoom: 1.2 + 0.02 * (t - 3), fx: 0.62, fy: 0.22 });   // 건네기(멀리) → 받고 기뻐하기(가까이)
  const q = t < (P ? 1 : 1.8) ? '흥부야, 네가 열심히 일해서 번 돈이다.' : t < (P ? 2 : 3) ? '옜다, 받아라!' : '아이고 형님, 고맙습니다!', w = Math.min(VW - 80, jw(q, 36) + 80);
  rrect(VW / 2 - w / 2, VH - 150, w, 72, 30, '#fffaf0', '#4a2c16', 3); jtxt(q, VW / 2, VH - 113, { size: 36, color: '#3b2414', align: 'center' });
  const r = S.result || {}; txt(`흥부 몫 +${yang(MT.gain(M, (r.heungbuShare || 0) * MT.shareMul(M)))}`, VW / 2, 86, { size: 54, color: '#ffe27a', stroke: '#5b2a10', sw: 10 });
  if (t > 0.9) { ctx.save(); ctx.globalAlpha = 0.7; txt('눌러서 넘기기', VW - 170, VH - 40, { size: 24, color: '#fff' }); ctx.restore(); }
}
function drawResult() {
  if (payOn()) { drawPay(); return; }
  film('sq_party', S.t, { still: 'start' });   // 잔치 장면이 통째로 움직인다 (멈춘 그림 위에 인물을 덧얹지 않는다)
  ctx.fillStyle = 'rgba(30,18,8,.62)'; ctx.fillRect(0, 0, VW, VH);
  const r = S.result;
  txt(EP.w.result, VW / 2, 52, { size: 60, color: '#fff3c4', stroke: '#5b2a10', sw: 12 });
  for (let i = 0; i < 3; i++) {
    const on = i < r.stars, k = Math.min(1, Math.max(0, S.modeT * 2.5 - i * 0.6));
    txt('★', VW / 2 + (i - 1) * 130, 182, { size: 104 * (0.5 + 0.5 * k), color: on ? '#ffd23f' : 'rgba(255,255,255,.25)', stroke: '#5b2a10', sw: on ? 10 : 4 });
  }
  txt(`놀부가 번 돈: ${won(r.purse)}`, VW / 2, 290, { size: 56, color: '#ffe27a' });
  txt(r.newBest ? '새 최고 기록!' : `최고 기록 ${won(best)}`, VW / 2 + 330, 290, { size: 28, color: r.newBest ? '#a6ff8f' : '#ffd9a8' });
  const lines = [`흥부 잡은 횟수 ${r.catches}번 · ${EP.w.gotWord || '받아낸'} ${EP.w.sheet} ${r.sheets}${EP.w.unit}${r.selfSheets ? ` (스스로 한 ${EP.w.unit} ${r.selfSheets})` : ''}`, `목표 채운 마당 ${['없음', '하나', '둘', '셋 모두'][r.goals] || r.goals} · 서당 문제 ${r.quizRight || 0}/${r.quizAsked || 0}`, `흥부 몫 ${MT.gain(M, (r.heungbuShare || 0) * MT.shareMul(M))}냥 · 놀부 몫 ${won(MT.nolbuGain(M, r.nolbuPay || 0))}`];
  lines.forEach((l, i) => txt(l, VW / 2, 356 + i * 44, { size: 30, color: '#fff' }));
  const tip = r.pct == null ? '' : (r.stars >= 3 ? '다 채웠다! 지화자!' : `채운 것 ${Math.round(r.pct * 100)}%`) + (r.starBonus ? ` · 별 덤 +${r.starBonus}냥` : '');
  txt(tip, VW / 2, 506, { size: 30, color: '#ffd9a8' });
  const p = 0.6 + 0.4 * Math.sin(S.t * 4);
  ctx.globalAlpha = p; txt('눌러서 곳간 보러 가기', VW / 2, VH - 70, { size: 42, color: '#fff' }); ctx.globalAlpha = 1;
}

// ---------- 영상 ----------
const vid = document.getElementById('v'), skipEl = document.getElementById('skip');
let videoPlaying = false, videoDone = null, videoT = 0;
const startUi = document.getElementById('startui');
let videoLoop = false, videoHeld = false;   // 시작화면 영상: 멈추지 않고 되풀이된다. 한 바퀴 돌면(또는 누르면) 그 위에 제목을 띄운다(videoHeld)
let videoGuard = 600;   // 이 시간(밀리초) 안의 두드림은 넘기기로 보지 않는다
let videoNoSkip = false;
function playVideo(src, onEnd, { loop = false, guard = 600, noSkip = false } = {}) {
  if (!vid) { onEnd && onEnd(); return; }
  videoNoSkip = noSkip && !loop;
  videoPlaying = true; videoDone = onEnd; videoT = performance.now(); videoLoop = loop; videoHeld = false; videoGuard = guard;
  if (AU.bgm && !loop) AU.music.gain.value = 0.05;   // 시작화면 영상은 소리가 없으니 메인 배경음악을 그대로 둔다
  if (loop) playBgm('bgm_main');
  vid.loop = loop; introCue = 0; introPrev = -1; introLap = 0; if (startUi) startUi.style.display = 'none';
  vid.src = src; vid.style.display = 'block'; skipEl.style.display = loop || guard > 600 || videoNoSkip ? 'none' : 'block';
  if (!loop && guard > 600) setTimeout(() => { if (videoPlaying && !videoLoop && !videoNoSkip && performance.now() - videoT >= guard - 50) skipEl.style.display = 'block'; }, guard);
  vid.currentTime = 0; vid.muted = AU.muted;
  const p = vid.play(); if (p && p.catch) p.catch(() => { vid.muted = true; vid.play().catch(() => { if (videoLoop) introFallback(); else endVideo(); }); });
}
function endVideo() {
  if (!videoPlaying) return;
  videoPlaying = false; videoHeld = false; introStillOn = false; vid.pause(); vid.loop = false; vid.style.display = 'none'; skipEl.style.display = 'none'; if (startUi) startUi.style.display = 'none';
  if (AU.music) AU.music.gain.value = 0.42;
  const f = videoDone; videoDone = null; f && f();
}
function holdStart() {   // 한 바퀴 뒤: 움직이는 영상 위에 제목과 '화면을 눌러 시작' (영상은 계속 돈다)
  if (videoHeld) return;
  videoHeld = true; videoT = performance.now(); playBgm('bgm_main');
  if (startUi) startUi.style.display = 'block';
}
function introFallback() {   // 영상을 못 틀면 그림 시작화면
  introStillOn = true; vid.style.display = 'none'; holdStart();
}
// 시작 영상 소리: 영상의 동작에 맞춘다 [때(초), 소리, 크기, 빠르기]. 목소리는 첫 바퀴와 그 뒤 세 바퀴마다만(지겹지 않게)
const INTRO_CUES = [[0.85, 'laughN', 0.75, 1, 1], [3.95, 'wood', 0.35, 1.25], [4.1, 'wood', 0.3, 1.4], [6.45, 'swing', 0.5, 1.1], [7.29, 'wood', 0.95, 1.12], [7.34, 'wood', 0.85, 0.96], [7.37, 'wood', 0.9, 1.22], [7.41, 'wood', 0.8, 1.04], [7.55, 'wood', 0.35, 1.3], [7.62, 'janggu', 0.6, 1]];
let introCue = 0, introPrev = -1, introLap = 0;
function introTick() {   // 매 프레임: 영상 시각을 보고 소리를 내고, 한 바퀴 돌면 제목을 띄운다
  if (!videoPlaying || !videoLoop || introStillOn || vid.paused) return;
  const t = vid.currentTime;
  if (t < introPrev - 1) { introLap++; introCue = 0; holdStart(); }
  introPrev = t;
  while (introCue < INTRO_CUES.length && t >= INTRO_CUES[introCue][0]) {
    const [at, k, vol, rate, talk] = INTRO_CUES[introCue++];
    if (AU.ctx && AU.ctx.state === 'running' && t - at < 0.25 && !(talk && introLap % 3)) sfx(k, { vol, rate, voice: !!talk });
  }
}
vid && vid.addEventListener('ended', () => { if (!videoLoop) endVideo(); });
vid && vid.addEventListener('error', () => { if (!videoPlaying) return; if (videoLoop) introFallback(); else endVideo(); });
const skipVideo = e => { e.preventDefault(); audioInit(); if (videoNoSkip && !videoLoop) return; if (performance.now() - videoT < (videoLoop ? 600 : videoGuard)) return; if (videoLoop && !videoHeld) holdStart(); else endVideo(); };
startUi && startUi.addEventListener('pointerdown', skipVideo);
vid && vid.addEventListener('pointerdown', skipVideo);
skipEl && skipEl.addEventListener('pointerdown', skipVideo);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (AU.ctx) AU.ctx.suspend(); if (videoPlaying) vid.pause(); }
  else { if (AU.ctx) AU.ctx.resume(); if (videoPlaying && !introStillOn) vid.play().catch(() => {}); lastT = performance.now(); }
});
let best = 0; try { best = +localStorage.getItem('ipchun_best') || 0; } catch (e) {}

// ---------- 루프 ----------
let lastT = performance.now();
const SPEED = Math.max(1, Math.min(8, +(new URLSearchParams(location.search).get('speed')) || 1));
let ready = false, lastMode = null;
let fpsAcc = 0, fpsN = 0, fpsShow = 0;   // 개발 중 프레임 수 표시
function frame(now) {
  // 프레임이 늦어도 게임 시간은 실제 시간대로 흐른다: 0.05초씩 나눠 규칙을 여러 번 돌린다(최대 0.25초). 예전에는 0.05초에서 잘라 20프레임 아래면 느린 화면이 됐다.
  const rawDt = Math.min(0.25, Math.max(0, (now - lastT) / 1000)); lastT = now;
  const subN = Math.max(1, Math.ceil(rawDt / 0.05));
  let dt = rawDt / subN; frameDt = rawDt;
  fpsAcc += rawDt; fpsN++; if (fpsAcc >= 0.5) { fpsShow = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; }
  introTick();
  if (window.__labBot) { try { window.__labBot(dt); } catch (err) { console.error(err); } }
  if (slow > 0) { slow -= rawDt; dt *= 0.35; }
  readMove();
  const prevMode = S.mode;
  if (payOn()) { if (input.start && performance.now() / 1000 - payT0 > 0.9) { paySkip = true; sfx('tap', { vol: 0.5 }); } input.start = false; }   // 품삯 장면 동안은 결과 화면을 넘기지 않는다
  tickPlayTime(rawDt);
  if (scene !== 'game' && ready) { drawScene(dt); requestAnimationFrame(frame); return; }
  if (ready && !videoPlaying && !document.hidden && !quitOpen && !pauseOpen) {
    step(S, dt, input);
    for (let i = 1; i < SPEED * subN; i++) { const keep = { mx: input.mx, my: input.my }; step(S, dt, keep); }
  }
  if (S.mode === 'title' && prevMode !== 'title') resetRun();
  if (S.mode === 'done' && lastMode !== 'done') finishRun();
  lastMode = S.mode;
  if (S.mode === 'result' && prevMode !== 'result') { payT0 = performance.now() / 1000; paySkip = false; if ((!LAB || PAYTEST) && (IMG.pay_1 || IMG.sq_pay)) { sfx('coinBig'); sfx('laughN', { voice: true, delay: 0.3 }); } if (S.result.purse > best) { S.result.newBest = true; best = S.result.purse; if (!LAB) try { localStorage.setItem('ipchun_best', String(best)); } catch (e) {} } }
  input.flee = input.catch = input.muk = input.tap = input.start = input.search = input.jump = false; input.useItem = null; input.quiz = null;
  handleEvents();
  { const W = M.wear || {}, n = S.nolbu; if (S.mode === 'play' && n.moving && n.state === 'run' && Math.random() < dt * 10) {
    if (W.body === 'seolbim') P.push({ k: 'star', x: n.x + (Math.random() - 0.5) * 60, y: n.y - 80 - Math.random() * 80, vx: (Math.random() - 0.5) * 60, vy: -40, t: 0, life: 0.5 });
    if (W.waist === 'coinneck' && Math.random() < 0.3) sfx('coin', { vol: 0.15, rate: 1.6 });
    if (W.waist === 'amber' || W.head === 'gatkkeun') P.push({ k: 'star', x: n.x + (Math.random() - 0.5) * 40, y: n.y - 160 - Math.random() * 60, vx: 0, vy: -30, t: 0, life: 0.35 });
  } }
  if (M.gat && (!M.wear || M.wear.head === 'gat') && S.mode === 'play' && Math.random() < dt * 14) { const n = S.nolbu; if (n.moving && n.state === 'run') P.push({ k: 'star', x: n.x + (Math.random() - 0.5) * 50, y: n.y - 6, vx: (Math.random() - 0.5) * 40, vy: -60 - Math.random() * 40, t: 0, life: 0.5 }); }
  const ph = S.work ? S.work.phase : null;
  lastPhase = ph;
  if (S.mode === 'play' && S.roundOrders >= (S.T.orders[S.round] || 99) && !S.T.endOnGoal && goalShown !== S.round) { goalShown = S.round; if (!S.T.bonusTime || S.breaches) { popup('목표 달성! 남은 시간은 보너스!', VW / 2, 300, { world: false, size: 50, color: '#a6ff8f', life: 2 }); sfx('eolssu', { delay: 0.6 }); } }
  // 마감 10초: 음악이 빨라지고 똑딱 소리 (막판 긴장)
  if (S.mode === 'play' && S.roundLeft < 10) {
    if (hurryShown !== S.round) { hurryShown = S.round; if (AU.bgm) AU.bgm.s.playbackRate.value = 1.1; if (!S.work) sayL('hurry'); popup('마감 10초!', VW / 2, 300, { world: false, size: 54, color: '#ff8a7a', life: 1.4 }); }
    const sec = Math.ceil(S.roundLeft); if (sec !== lastTick) { lastTick = sec; sfx('wood', { vol: sec <= 3 ? 0.9 : 0.5, rate: sec <= 3 ? 1.4 : 1.1 }); }
  }
  // 일하는 중 도깨비 접근 경고 대사 (한 번)
  if (S.work && !S.work.warned && S.dok.some(d => d.state === 'chase' && Math.abs(d.x - S.nolbu.x) < 520)) { S.work.warned = true; if (S.t - (S.warnT || -99) > 25) { S.warnT = S.t; sayL('dokNearWork'); } sfx('boing', { vol: 0.5 }); }
  // 지친 흥부 대사
  if (S.mode === 'play' && S.heung.state === 'flee' && S.heung.stamina < 0.3 && !S.heung.saidTired) { S.heung.saidTired = true; sayL('tired'); }
  if (S.heung.state !== 'flee') S.heung.saidTired = false;
  if (S.mode === 'title') goalShown = -1;
  talkTick(); murmurTick();
  for (const b of bubbles) b.t += dt;
  for (let i = talkQ.length - 1; i >= 0; i--) if (S.t >= talkQ[i].at) talkQ.splice(i, 1)[0].fn(); else if (talkQ[i].at > S.t + 5) talkQ.splice(i, 1);   // 새 판이면(시각이 되돌아감) 버린다
  for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].t > bubbles[i].dur) bubbles.splice(i, 1);
  for (const e of extras) e.t += dt;
  for (let i = extras.length - 1; i >= 0; i--) if (extras[i].t > extras[i].life) extras.splice(i, 1);
  pressed = pressed.filter(p => (p.t -= dt) > 0);
  cam.shake = Math.max(0, cam.shake - dt * 40);
  flash = Math.max(0, flash - dt);
  // 숨은 흥부 코골이 단서

  // 카메라: 보는 쪽을 더 넓게 보여 준다 — 흥부와 엽전이 오른쪽 단추 뒤로 숨지 않게 (12-16)
  const target = Math.max(0, Math.min(BG.worldW - VW, S.nolbu.x - VW * (S.nolbu.face > 0 ? 0.3 : 0.7)));
  cam.x += (target - cam.x) * Math.min(1, dt * 4);

  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  if (!ready) { ctx.fillStyle = '#2b1a0e'; ctx.fillRect(0, 0, VW, VH); txt(`불러오는 중… ${loadPct}%`, VW / 2, VH / 2, { size: 44, color: '#ffe27a' }); requestAnimationFrame(frame); return; }
  if (S.mode === 'title') drawTitle();
  else if (S.mode === 'bak') { drawBak(dt); drawParticles(dt, false); }
  else if (S.mode === 'result') drawResult();
  else if (S.mode === 'quiz') drawQuiz();
  else {
    drawWorld(dt);
    drawParticles(dt, false);
    if (S.mode === 'play') drawHud(dt);
    if (quitOpen && S.mode !== 'play') quitOpen = false;
    if (S.mode === 'roundIntro') drawRoundIntro();
    if (S.mode === 'roundEnd') drawRoundEnd();
    if (S.mode === 'roundRetry') drawRoundRetry();
    const placedP = [], ehP = s => { const f = fsz(s); return f >= 40 ? f * 1.22 : f; }, nbase = !S.work ? 200 : EP.id === 'seollal' && EL.s && S.t >= EL.t && S.t - EL.t < 3.2 ? 283 : 350;   /* 어르신 덕담 말풍선이 떠 있으면 그 위로 */   // 이번 화면에 놓인 알림 글자 자리(서로 겹치면 아래로 비킨다)
    for (const r of labelRects) placedP.push(r);
    for (const b of [btn.catch, btn.muk, btn.jump, btn.pat, btn.bujeok, ...(btn.items || [])]) if (b && b.r) placedP.push({ x: b.x, y: b.y + 12, hw: b.r + 10, h: b.r * 2 + 44, up: true });   // 단추·이름표 자리도 피한다
    { const nv = popups.find(q => q.notice && q.t >= 0 && q.t <= q.life); if (nv) placedP.push({ x: VW / 2, y: nbase, hw: jw(nv.text, nv.size) * 0.7 + 20, h: ehP(nv.size) }); }
    if (S.mode === 'roundIntro' || S.mode === 'roundEnd' || S.mode === 'roundRetry') popups.length = 0;   // 마당 시작·끝 안내와 겹치지 않게 남은 알림은 지운다
    for (let i = popups.length - 1; i >= 0; i--) {   // 고르는 창이 떠 있는 동안 알림 글자는 멈춰 기다린다(창 위에 겹치지 않게)
      const p = popups[i]; p.t += dt; if (p.t > p.life) { popups.splice(i, 1); continue; } if (p.t < 0) continue;
      { const px = p.world ? p.x - cam.x : p.x; if (S.dokSoon && Math.abs(px - (S.dokSoon.side < 0 ? 260 : VW - 260)) < 220 && p.y < 360) continue; }   // 도깨비 예고 숫자를 가리지 않는다
      if (p.notice) {   // 알림 자리: 일하는 판이 있으면 그 아래, 없으면 지금 할 일 줄 아래. 먼저 뜬 것이 위
        const slot = 0, lh = 0;
        const base = nbase, k2 = p.t / p.life, a = Math.min(1, (1 - k2) * 3), sc1 = k2 < 0.12 ? 0.86 + k2 / 0.12 * 0.14 : 1;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(VW / 2, base + slot * lh); ctx.scale(sc1, sc1); txt(p.text, 0, 0, { size: p.size, color: p.color, sw: 8 }); ctx.restore(); continue;
      }
      const k = p.t / p.life, sc0 = k < 0.15 ? 0.86 + k / 0.15 * 0.24 : 1.1 - Math.min(0.1, (k - 0.15));
      const hw = (p.hw = p.hw || jw(p.text, p.size) * (fsz(p.size) >= 40 ? 1.25 : 1) * 0.55 + 44);   // 글자 폭 반 + 화면 끝 여백(3%)
      const x = Math.max(hw, Math.min(VW - hw, p.world ? p.x - cam.x : p.x)), ph = ehP(p.size); let y = Math.max(S.work ? 340 : 180, p.y + p.vy * p.t);   // 지금 할 일 줄(104~148)·일하는 판(160~310) 아래에서만
      for (let tr = 0; tr < 6; tr++) { const hit = placedP.find(q => Math.abs(q.x - x) < (q.hw + hw - 44) && Math.abs(q.y - y) < (q.h + ph) * 0.55); if (!hit) break; y = hit.up ? hit.y - (hit.h + ph) * 0.6 : hit.y + (hit.h + ph) * 0.6; }
      placedP.push({ x, y, hw: hw - 44, h: ph });
      ctx.save(); ctx.globalAlpha = Math.min(1, (1 - k) * 3); ctx.translate(x, y); ctx.scale(sc0, sc0);
      txt(p.text, 0, 0, { size: p.size, color: p.color, sw: 8 }); ctx.restore();
    }
  }
  if (pauseOpen && S.mode === 'play') drawPause();
  if (quitOpen && S.mode === 'play') drawQuit();   // 말풍선·알림 글씨 위에 그린다
  if (flash > 0) { ctx.fillStyle = `rgba(255,255,240,${flash * (ST().calm ? 0.25 : 1)})`; ctx.fillRect(0, 0, VW, VH); }
  if (ST().fps && fpsShow && !LAB) txt(`${fpsShow}프레임 · ${cv.width}×${cv.height}`, VW / 2, VH - 12, { size: 18, color: fpsShow < 30 ? '#ff8a7a' : '#d8f5c0', align: 'center', base: 'bottom', sw: 4 });
  if (S.mode === 'title') playBgm('bgm_main'); else if (S.mode === 'howto' || S.mode === 'result') playBgm('bgm_title');
  requestAnimationFrame(frame);
}
function resetRun() { purseShown = 0; P.length = 0; popups.length = 0; bubbles.length = 0; extras.length = 0; brooms.length = 0; }

// 봄 네 편의 시작 이야기 · 미니게임 · 이벤트 게임(spring.js)에 그리기 도우미를 넘긴다
const SPV = { stop: () => { if (voiceSrc.length && AU.ctx) { for (const v of voiceSrc) quiet(v, 0.2); voiceSrc = []; voiceEnd = 0; } } };
const SP = makeSpring({ BGX, segs: () => BG.segs, load: loadImg, keys, set: () => ST(), audio: () => AU, lit: im => litImg('n_', im), narr: () => { const k = (VOICES.narrStart || [])[0]; return k ? { key: k, dur: AU.buf[k] ? AU.buf[k].duration : 0, text: REC_TEXT[k] || '' } : null; }, stopVoice: () => SPV.stop(), ctx, IMG, FS, UI, EYE: EYE_BOTTOM, spr, txt, jtxt, jw, rrect, shadow, sym, parts, partW, button, topBar3, hudBadge, hudBar, hudSep, coachLine, pauseBtn, watch, sfx, vib, popup, goScene, seqKey, emote, emoteFrame, MT, bgView, cam, playBgm, won, VW: () => VW, M: () => M, EP: () => EP, tap: b => UIB.push(b) });
const NB = makeNotice({ ctx, IMG, FS, UI, jtxt, jw, brush, rrect, sym, parts, partW, picBtn, iconAt, roundSym, linesOf, seqKey, MT, sfx, goScene, loadImg, won, topBar, drawTaskList, cover, epOrders, tap: b => UIB.push(b), VW: () => VW, M: () => M, EP: () => EP });   // 마을 게시판
const HM = makeHome({ cover, ctx, IMG, FS, UI, spr, txt, jtxt, jw, brush, rrect, sym, parts, partW, picBtn, lockAt, roundSym, say2, button, hudGroup, hudGroupW, pillBox, coachLine, watch, sfx, vib, popup, goScene, seqKey, MT, film, loadImg, keepAhead: L => { if (UPD.native || PACK_TEST) keepAhead(L); }, dialogBox, closeBtn, linesOf, VW: () => VW, M: () => M, tap: b => UIB.push(b) });
let loadPct = 0;
async function boot() {
  if (!LAB) { initUpdate(); setTimeout(tidy, 20000); }   // 앱 업데이트: 판 확인·notifyAppReady는 그림 불러오기 전에 먼저
  resize(); layoutButtons();
  window.addEventListener('resize', layoutButtons);
  requestAnimationFrame(frame);
  try { await Promise.all([document.fonts.load('40px Jua', '냥 1'), document.fonts.load('40px NanumBrush', '냥 1')]); } catch (e) {}   // Jua는 한글 · 영숫자 파일이 따로라 둘 다 적어야 한글까지 미리 온다
  let done = 0;
  const totalImg = IMG_LIST.length + ((PACKS[M.cur] && PACKS[M.cur].ep.img) || []).length, tick = () => { done++; loadPct = Math.round(done / totalImg * 100); };
  await Promise.all([...IMG_LIST.map(n => loadImg(n).then(tick)), loadEpisode(M.cur, tick)]);
  if (packOfEp(M.cur) && ((PACKS[M.cur].ep.img) || []).some(n => !(EPIMG[M.cur] || {})[n])) { M.cur = 'ipchun'; setEpisode('ipchun'); await loadEpisode('ipchun'); }   // 받지 못한 편(인터넷 없음)이면 앱 안에 있는 입춘으로 연다
  applyEpImages();
  buildBg();
  S = createGame(TUNING, (Math.random() * 1e9) | 0);
  ready = true;
  makeFaces(); window.__S = () => S; // 시험용
  // ── 재미 연구실(lab.html) 연결 규칙: 모든 편이 같은 이름으로 내놓는다 ──
  window.__lab = {
    v: 1, get episode() { return EP.id; }, get title() { return EP.title; },
    S: () => S, M: () => M, keys, input, SPOTS, press: keyDown, MODS: MODS.map(m => ({ id: m.id, name: m.name })),
    rules: { stars: [], roundSec: TUNING.roundSec, rounds: TUNING.rounds, need: MT.epMeta(M.cur).need, linesTotal: Object.values(LINE_COUNT()).reduce((a, b) => a + b, 0) + EXCUSES.length },
    features: { materials: MT.META.mats.length, items: MT.META.items.filter(i => !i.hold).length, outfits: MT.META.outfits.length, attendance: !!MT.checkAttend, dailyTasks: !!MT.rollDaily, energy: !!MT.tickTtoek, collection: EXCUSES.length, shop: MT.META.cashShop.length, mini: true, runModifiers: MODS.length },
    nearSearch,
    start(mod, o = {}) { window.__evlog = []; M.jipsin = 99; M.seenHowto = true; M.items = {}; M.bag = []; for (const id of o.bag || []) { M.items[id] = (M.items[id] || 0) + 1; if (!M.bag.includes(id)) M.bag.push(id); } startMainGame(mod, !o.intro); },
    gains(result) { const c = JSON.parse(JSON.stringify(M)); return MT.applyRun(c, { ...result, excuses: [] }); },
  };
  // 게임이 시작되면 시작화면(잔치 장면)을 먼저 보여 주고, 화면을 누르면 메인화면(마을 지도)으로 간다
  if (!LAB && !new URLSearchParams(location.search).has('nointro')) playVideo('assets/vid/start.mp4', enterMain, { loop: true });   // 시작화면: 잔치 장면 영상(되풀이) → 한 바퀴 뒤 제목 → 누르면 메인화면
  else if (!LAB) enterMain();
}
// 시작과 함께 음악: 브라우저·웹뷰는 손길 없이는 소리를 막는다. 안드로이드 앱은 MainActivity에서 막힘을 풀었고(setMediaPlaybackRequiresUserGesture(false)),
// 여기서는 시작하자마자 소리 장치를 켜 보고, 막혀 있으면 화면 어디든 처음 닿는 순간(영상 위·제목 위 포함) 바로 켠다.
for (const ev of ['pointerdown', 'touchstart', 'mousedown', 'keydown']) document.addEventListener(ev, () => audioInit(), { capture: true });
try { audioInit(); } catch (e) {}
boot();
