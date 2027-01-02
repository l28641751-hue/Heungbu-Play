// 흥부야 부자되자 — 흥부네 집 화면: 마당 · 텃밭 · 사기 · 사건 장면 (규칙은 home_rules.js, 제작지침 19-51)
// main.js 가 그리기 도우미 묶음 G 를 넘겨 준다. 장면 이름은 'home' 하나이고 안에서 마당(yard)과 텃밭(field)을 오간다.
// 마당 좌표는 그림 크기 2520×1080 기준. 가운데 1920 폭 안에 누를 것을 모두 둔다(16:9 화면에서도 보이게).
import * as H from './home_rules.js';
import { NUM } from './numbers.js';
import { yang, coinParts, purseItems, makeMoney } from './coins.js';
const W0 = 2520, H0 = 1080, VH = 720, E = NUM.econ;

// 처음부터 불러 두는 것(마을 지도의 흥부네 집)과 집에 들어올 때 불러오는 것
export const HOME_BOOT = [1, 2, 3, 4, 5, 6].map(i => `home/house${i}`);
const YARD_IMG = ['yard', 'field', 'fence1', 'fence2', 'fence3', 'fence4', 'stake', 'coop', 'pen', 'barn', 'coop_f1', 'coop_f2', 'pen_f1', 'pen_f2', 'barn_f1', 'barn_f2', 'garden', 'doghouse',
  ...H.CROP_IDS.map(c => 'crop_' + c), 'act_water', 'act_sow', 'act_harvest', 'act_feed', 'act_walk', 'wife', 'kids',
  ...['chick', 'goat', 'pig', 'cow', 'dog'].flatMap(a => [a + '_walk', a + '_eat']),
  ...['water', 'egg', 'milk', 'grain', 'grass', 'seed', 'deed', 'tools', 'basket', 'bone', 'chicks', 'piglet', 'calf', 'hut', 'wall'].map(n => 'hi_' + n)].map(n => 'home/' + n);

// 사건 장면(시퀀스 6컷, 배경째): 컷 순서는 초당 5컷
const BUILD = [0, 0, 0, 0, 0, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 5, 5, 4, 4, 5, 5, 4, 4, 5, 5];
const TALE = [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 4, 4, 5, 5, 5, 5, 5];
const LANDS = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 4, 4, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5, 5];
const PLOT = [0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 3, 3, 2, 2, 3, 3, 4, 4, 4, 4, 5, 5, 4, 4, 5, 5, 5, 5];
export const HOME_FILM = {};
for (const i of [2, 3, 4, 5, 6]) HOME_FILM[`home/f_house${i}`] = { list: BUILD, fy: 0.7 };
for (const i of [2, 3, 4]) HOME_FILM[`home/f_fence${i}`] = { list: BUILD, fy: 0.5 };
HOME_FILM['home/f_garden'] = { list: LANDS, fy: 0.6 };
for (const k of ['coop', 'pen', 'barn']) HOME_FILM['home/f_' + k] = { list: PLOT, fy: 0.6 };
for (const k of ['yard2', 'yard3']) HOME_FILM['home/f_' + k] = { list: LANDS, fy: 0.75 };   // 집터 넓히기: 긴 장면을 못 받았을 때
for (const k of ['chick', 'goat', 'pig', 'cow', 'dog', 'market', 'piglet', 'calf']) HOME_FILM['home/f_' + k] = { list: TALE, fy: 0.6 };
for (const f of Object.values(HOME_FILM)) Object.assign(f, { cols: 3, rows: 2, fps: 5, from: f.list.length - 4 });
// 긴 장면 (제작지침 19-68, 2026-12-19 아강님): 짧은 장면(f_)의 원본 6컷을 열쇠 그림으로 그대로 두고, 사이마다 4K 한 장(6컷 = 1초)을 넣어 5초 30컷. 끝은 마지막 원본 그림에 머문다
export const LONG = ['house2', 'house3', 'house4', 'house5', 'house6', 'fence2', 'fence3', 'fence4', 'garden', 'coop', 'pen', 'barn', 'market', 'chick', 'goat', 'pig', 'cow', 'dog', 'piglet', 'calf'];
const LONGN = { house3: 6, house5: 6, fence3: 6 };   // 변화가 큰 장면은 사이 한 장을 더 넣어 6초 (12-20)
for (const n of LONG) { const p = LONGN[n] || 5, c = p * 6; HOME_FILM['home/s/' + n] = { parts: p, cols: 3, rows: 2, fps: 6, fy: HOME_FILM['home/f_' + n].fy, list: [...Array(c).keys(), c - 1, c - 1, c - 1, c - 1, c - 1, c - 1], from: c + 5 }; }
const longOf = key => LONG.includes(key.slice(2)) ? 'home/s/' + key.slice(2) : null, partsOf = k => { const h = HOME_FILM[k.startsWith('home/') ? k : 'home/' + k]; return [...Array(h && h.parts || 5).keys()].map(i => `${k}_${i + 1}`); };

// 마당 자리
const HOUSE = { x: 1260, y: 470, w: [0, 700, 640, 800, 850, 840, 1000] };
const RING = { x: 320, y: 205, w: 1880, h: 857, cut: 315 };
const SPOT = { barn: { x: 612, y: 552, w: 390 }, pen: { x: 650, y: 800, w: 400 }, coop: { x: 1885, y: 552, w: 360 }, garden: { x: 1870, y: 806, w: 440 } };
const ROAM = { cow: [870, 1030, 560, 640, 210], goat: [900, 1060, 690, 740, 130], pig: [860, 1010, 800, 860, 160], chick: [1490, 1690, 560, 720, 92] };
const DOG = { hx: 1610, hy: 835, x: 1490, y: 850 };
// 뒷마당(집터를 넓히면): 둘째 · 셋째 우리 자리. [우리, 몇째 채, x, y, 폭] — 지침 22-11
const BACK = [['barn', 2, 612, 552, 390], ['coop', 2, 1885, 552, 360], ['pen', 2, 650, 800, 400], ['coop', 3, 1870, 806, 380]];   // 마당의 우리 자리와 같게
const FILLPIC = (at, f) => f ? `${at}_f${f}` : at;
// 텃밭 이랑 넷: 그림 속 자리
const ROW = [{ y: 424, x0: 560, x1: 1990, k: 0.62 }, { y: 552, x0: 420, x1: 2110, k: 0.74 }, { y: 726, x0: 340, x1: 2180, k: 0.9 }, { y: 968, x0: 320, x1: 2200, k: 1.06 }];


export function makeHome(G) {
  const { ctx, IMG, FS, UI, spr, txt, jtxt, jw, brush, rrect, sym, parts, partW, picBtn, lockAt, roundSym, say2, button, hudGroup, pillBox, coachLine, watch, sfx, vib, popup, goScene, seqKey, MT, film, loadImg, dialogBox, closeBtn, linesOf } = G;
  const money = makeMoney({ jtxt, jw, iconAt: (n, x, y, z) => icon(n, x, y, z) }), purse = (x, y, l = '흥부 ') => hudGroup(purseItems('ic_coins', M().coins, l), x, y);
  const VW = () => G.VW(), M = () => G.M(), tap = (x, y, w, h, onTap, silent) => G.tap({ x, y, w, h, onTap, silent });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  let from = null, view = 'yard', backPop = null, panel = null, ask = null, pickK = null, fm = null, seedAt = -1, seedAll = true, loaded = false, loading = null, T = 0;
  let pop = {}, fx = [], crowd = null, talk = null;
  const H1 = { x: 1180, y: 640, tx: 1180, ty: 640, face: 1, job: null, t: 0, q: [] };   // 흥부

  // ---------- 좌표 ----------
  const S = () => Math.max(VW() / W0, VH / H0), OX = () => (VW() - W0 * S()) / 2, OY = () => (VH - H0 * S()) / 2;
  const X = x => OX() + x * S(), Y = y => OY() + y * S(), unX = vx => (vx - OX()) / S();
  const pic = n => IMG['home/' + n];
  function put(n, x, y, w, { alpha = 1, sy = 1, dark = 0 } = {}) {   // 아래 가운데가 (x, y), 너비 w — 마당 좌표
    const im = pic(n); if (!im) return; const s = S(), dw = w * s, dh = im.height * w / im.width * s * sy;
    ctx.save(); ctx.globalAlpha *= alpha; if (dark) ctx.filter = `brightness(${1 - dark})`; ctx.drawImage(im, X(x) - dw / 2, Y(y) - dh, dw, dh); ctx.restore();
  }
  function cell(n, i, x, y, h, face = 1, { cols = 3, rows = 2, alpha = 1, rot = 0, filter } = {}) {   // 시트의 한 컷: 발 밑 가운데, 높이 h(마당 좌표)
    const im = pic(n); if (!im) return; const cw = im.width / cols, ch = im.height / rows, s = h / ch * S();
    ctx.save(); ctx.globalAlpha *= alpha; if (filter) ctx.filter = filter; ctx.translate(X(x), Y(y)); if (rot) ctx.rotate(rot); ctx.scale(face, 1);
    ctx.drawImage(im, (i % cols) * cw, Math.floor(i / cols) * ch, cw, ch, -cw * s / 2, -ch * s, cw * s, ch * s); ctx.restore();
  }
  const shade = (x, y, w, a = 0.2) => { ctx.save(); ctx.fillStyle = `rgba(60,36,14,${a})`; ctx.beginPath(); ctx.ellipse(X(x), Y(y), w * S(), w * 0.2 * S(), 0, 0, 7); ctx.fill(); ctx.restore(); };
  function icon(n, cx, cy, size) { const im = IMG[n] || pic(n); if (!im) return; const s = size / Math.max(im.width, im.height); ctx.drawImage(im, cx - im.width * s / 2, cy - im.height * s / 2, im.width * s, im.height * s); }

  // ---------- 들어오기 ----------
  function load() { if (!loading) loading = Promise.all(YARD_IMG.map(n => IMG[n] ? 0 : loadImg(n))).then(() => { loaded = true; }); return loading; }
  // 곧 살 수 있는 것의 긴 장면을 미리 받아 둔다: 사는 순간 기다리지 않게 (제작지침 19-66)
  function ahead() { if (!G.keepAhead) return; const h = H.home(M()), L = ['house' + ((M().house || 1) + 1), 'fence' + (h.fence + 1), ...['garden', 'coop', 'pen', 'barn'].filter(k => !h.land || !h.land[k]), ...['chick', 'goat', 'pig', 'cow'].filter(k => !h.seen[k]), 'dog', ...(H.yardNext(M()) ? ['yard' + H.yardNext(M()).lv] : [])].filter(n => LONG.includes(n)); setTimeout(() => G.keepAhead(L.slice(0, 5).flatMap(n => partsOf('home/s/' + n))), 1500); }
  function enter(tab, back = null) { from = tab ? back : null; trail = []; H.home(M());   // back: 지도나 장터에서 바로 들어온 창은 닫으면 그리로 돌아간다(12-26)
    H.devTopUp(M()); view = 'yard'; panel = ask = fm = talk = null; if (tab) panel = tab; seedAt = -1; pop = {}; fx = []; crowd = null; H1.q = []; H1.job = null; H1.x = H1.tx = 1180; H1.y = H1.ty = 640; load(); ahead(); goScene('home'); sfx('birds', { vol: 0.5 }); }
  const say = (s, t = 2.2) => { talk = { s, t }; };
  const dust = (x, y, n = 12, w = 160) => { for (let i = 0; i < n; i++) fx.push({ k: 'dust', x: x + R(-w, w), y: y + R(-40, 10), vx: R(-60, 60), vy: R(-90, -20), t: 0, life: R(0.5, 1.1), r: R(18, 46) }); };
  const spark = (x, y, n = 14, w = 200) => { for (let i = 0; i < n; i++) fx.push({ k: 'star', x: x + R(-w, w), y: y + R(-220, 0), vx: 0, vy: R(-40, -10), t: -R(0, 0.5), life: R(0.5, 1), r: R(10, 22) }); };
  const coins = (x, y, n) => { fx.push({ k: 'txt', s: `+${yang(n)}`, x, y: y - 40, vx: 0, vy: -55, t: 0, life: 1.6 }); for (let i = 0; i < 8; i++) fx.push({ k: 'coin', x, y: y - 30, vx: R(-140, 140), vy: R(-420, -240), t: -i * 0.03, life: 0.9, r: 34 }); sfx('coin'); };
  const poor = p => { say(pick(['에고, 돈이 모자라오…', '주머니에 먼지만 나오!', '형님 일을 좀 더 해야겠소…'])); popup(`${yang(p - M().coins)} 모자라요`, VW() / 2, 210, { world: false, size: 40, color: '#ffb3a1', vy: -20, life: 1.6 }); sfx('boing', { vol: 0.5 }); };

  // ---------- 사건 장면 ----------
  const SOUND = { build: [[0, 'janggu'], [1.1, 'wood'], [1.5, 'saw2'], [2.0, 'wood'], [2.6, 'wood'], [3.0, 'wood'], [3.5, 'fanfare'], [4.3, 'jihwaja', 1]],
    build6: [[0, 'janggu'], [0.8, 'leaves'], [0.95, 'thud'], [1.5, 'wood'], [1.85, 'wood'], [2.35, 'boing'], [2.7, 'pop2'], [3.1, 'leaves'], [3.45, 'thud'], [3.8, 'fanfare'], [4.35, 'jihwaja', 1], [4.9, 'janggu'], [5.5, 'eolssu', 1]],
    fence26: [[0, 'janggu'], [1.0, 'wood'], [1.5, 'boing'], [1.7, 'thud'], [2.8, 'leaves'], [3.15, 'leaves'], [3.7, 'fanfare'], [4.35, 'jihwaja', 1], [5.2, 'thud'], [5.65, 'boing']],
    fence36: [[0, 'janggu'], [0.2, 'wood'], [1.5, 'thud'], [1.65, 'leaves'], [2.6, 'wood'], [2.9, 'wood'], [3.2, 'wood'], [3.6, 'wood'], [4.0, 'wood'], [4.4, 'fanfare'], [4.8, 'jihwaja', 1]],
    fence46: [[0, 'janggu'], [0.7, 'wood'], [1.2, 'wood'], [1.65, 'wood'], [2.8, 'thud'], [3.0, 'leaves'], [3.5, 'fanfare'], [4.35, 'jihwaja', 1], [4.9, 'janggu']],
    land: [[0.1, 'stamp'], [0.9, 'boing'], [1.7, 'thud'], [2.4, 'shovel'], [2.9, 'shovel'], [3.3, 'shovel'], [4.1, 'fanfare']], tale: [[0.1, 'janggu'], [1.0, 'whistle'], [1.9, 'thud'], [3.0, 'pop2'], [4.5, 'fanfare']],
    cow: [[0.1, 'cow'], [1.0, 'janggu'], [2.8, 'boing'], [3.9, 'cow'], [4.5, 'fanfare']], market: [[0.1, 'janggu'], [1.9, 'pop2'], [2.9, 'coin'], [3.8, 'coinBig'], [4.6, 'eolssu', 1]],
    // 긴 장면(7.2초)은 장면마다 동작에 맞춰(2026-12-17 새 그림의 컷 번호 ÷ 6)
    garden6: [[0, 'janggu'], [1.45, 'boing'], [1.65, 'whistle'], [1.85, 'thud'], [2.65, 'shovel'], [3.35, 'shovel'], [3.85, 'shovel'], [4.2, 'shovel'], [4.5, 'fanfare'], [5.45, 'jihwaja', 1]],
    coop6: [[0, 'janggu'], [1.45, 'boing'], [1.65, 'whistle'], [2.15, 'wood'], [2.5, 'wood'], [2.85, 'wood'], [3.2, 'leaves'], [3.6, 'leaves'], [4.05, 'thud'], [4.6, 'fanfare'], [5.3, 'jihwaja', 1]],
    pen6: [[0, 'janggu'], [1.4, 'boing'], [1.65, 'whistle'], [2.15, 'wood'], [2.5, 'wood'], [2.85, 'thud'], [3.15, 'leaves'], [3.5, 'leaves'], [4.05, 'thud'], [4.6, 'fanfare'], [5.35, 'jihwaja', 1]],
    barn6: [[0, 'janggu'], [1.3, 'boing'], [1.65, 'whistle'], [1.85, 'thud'], [2.2, 'wood'], [2.65, 'thud'], [3.35, 'leaves'], [3.65, 'leaves'], [4.05, 'thud'], [4.6, 'fanfare'], [5.3, 'jihwaja', 1]],
    market6: [[0.1, 'janggu'], [1.65, 'pop2'], [2.1, 'coin'], [3.0, 'pop2'], [3.4, 'coin'], [4.3, 'coinBig'], [4.8, 'coin'], [5.3, 'eolssu', 1]],
    chick6: [[0.1, 'janggu'], [0.7, 'leaves'], [1.2, 'leaves'], [1.65, 'pop2'], [2.2, 'whistle'], [2.5, 'thud'], [3.8, 'pop2'], [4.7, 'pop2'], [5.3, 'fanfare']],
    goat6: [[0.1, 'janggu'], [1.3, 'whistle'], [1.65, 'thud'], [3.1, 'leaves'], [3.5, 'leaves'], [4.35, 'pop2'], [4.7, 'pop2'], [5.5, 'fanfare']],
    pig6: [[0.1, 'janggu'], [0.6, 'janggu'], [1.3, 'splash'], [2.3, 'splash'], [2.65, 'splash'], [3.1, 'janggu'], [3.8, 'wood'], [4.3, 'pop2'], [5.2, 'fanfare']],
    cow6: [[0.1, 'cow'], [1.0, 'janggu'], [2.35, 'pop2'], [3.1, 'cow'], [4.05, 'boing'], [5.1, 'fanfare'], [5.4, 'eolssu', 1]],
    dog6: [[0.2, 'pop2'], [1.5, 'pop2'], [2.1, 'janggu'], [2.65, 'whistle'], [2.85, 'thud'], [3.3, 'pop2'], [4.2, 'pop2'], [5.3, 'fanfare']],
    piglet6: [[0.5, 'leaves'], [1.4, 'pop2'], [1.9, 'pop2'], [2.3, 'pop2'], [2.7, 'pop2'], [3.85, 'leaves'], [4.5, 'thud'], [4.8, 'boing'], [5.2, 'fanfare'], [5.5, 'eolssu', 1]],
    calf6: [[0.3, 'cow'], [1.5, 'pop2'], [3.2, 'pop2'], [4.0, 'leaves'], [4.6, 'cow'], [5.15, 'fanfare'], [5.4, 'eolssu', 1]] };
  function play(key, cap, snd, done) {   // 그림을 불러온 뒤 튼다
    const short = 'home/' + key, long = longOf(key), my = fm = { key: short, cap, snd: SOUND[snd], t: -1, i: 0, done, dur: HOME_FILM[short].list.length / 5 + 0.7 };
    const ready = k => Promise.all((HOME_FILM[k].parts ? partsOf(k) : [k]).map(n => IMG[n] ? 0 : loadImg(n))).then(() => (HOME_FILM[k].parts ? partsOf(k) : [k]).every(n => IMG[n]) && (HOME_FILM[k].parts ? Promise.all(partsOf(k).map(n => IMG[n].decode ? IMG[n].decode().catch(() => 0) : 0)).then(() => true) : true));
    const wait = long ? Promise.race([ready(long), new Promise(r => setTimeout(r, 12000, false))]) : Promise.resolve(false);   // 인터넷이 없거나 느리면 짧은 장면으로
    wait.then(ok => { if (ok) { if (fm === my) Object.assign(my, { key: long, snd: SOUND[snd], dur: HOME_FILM[long].parts + 1.2, mid: 3.4, t: 0 }); } else return ready(short).then(() => { if (fm === my) my.t = 0; }); });
  }
  function endFilm() { const f = fm; fm = null; if (f && HOME_FILM[f.key].parts) for (const n of partsOf(f.key)) delete IMG[n];   // 큰 그림은 다 본 뒤 치운다(폰 기억 공간)
    if (f && f.done) f.done(); }
  function drawFilm(dt) {
    if (fm.t < 0) { ctx.fillStyle = '#2a1c12'; ctx.fillRect(0, 0, VW(), VH); jtxt('장면을 펴는 중…', VW() / 2, VH / 2, { size: FS.body, color: '#FFF3C4', align: 'center' }); return; }
    if (!HOME_FILM[fm.key].parts && !IMG[fm.key]) { endFilm(); return; }
    fm.t += dt; while (fm.i < fm.snd.length && fm.t >= fm.snd[fm.i][0]) { const [, k, v] = fm.snd[fm.i++]; sfx(k, { voice: !!v, vol: 0.8 }); }
    film(fm.key, fm.t, { zoom: HOME_FILM[fm.key].parts ? 1 : 1 + 0.05 * Math.min(1, fm.t / fm.dur) });   // 긴 장면은 확대하지 않는다(원본 구도 그대로)
    const cap = Array.isArray(fm.cap) ? fm.cap[fm.t < (fm.mid || fm.dur * 0.55) ? 0 : 1] : fm.cap, w = Math.min(VW() - 60, jw(cap, FS.head) + 80);
    const cy = HOME_FILM[fm.key].parts ? 18 : VH - 118;   // 긴 장면은 사람이 아래에서 움직이니 자막을 위에
    rrect(VW() / 2 - w / 2, cy, w, 74, 28, 'rgba(30,18,8,.82)', '#E9C27A', 3); jtxt(cap, VW() / 2, cy + 38, { size: FS.head, color: '#FFF3C4', align: 'center' });
    if (fm.t > 1) { { const t = '▶▶', sw = jw(t, FS.label) + 36; rrect(VW() - sw - 20, 18, sw, 44, 22, 'rgba(30,18,8,.6)', null); jtxt(t, VW() - sw / 2 - 20, 41, { size: FS.label, color: '#FFFFFF', align: 'center' }); } tap(0, 0, VW(), VH, endFilm, true); }
    if (fm.t > fm.dur) endFilm();
  }

  // ---------- 사기 ----------
  const notDay = () => { popup('장날에만 사고팔아요', VW() / 2, 210, { world: false, size: 40, color: '#ffb3a1', life: 1.4 }); sfx('boing', { vol: 0.5 }); };
  function result(r, price) { if (r === 'poor') { poor(price); return false; } if (r === 'closed') { notDay(); return false; } if (r === 'deed') { popup('아직 집문서가 없어요', VW() / 2, 210, { world: false, size: 40, color: '#ffb3a1', life: 1.6 }); return false; } if (r === 'land') { say('살 곳부터 지어야 하오!'); return false; } if (r === 'house') { say('집부터 넓혀야 하오!'); return false; } if (r === 'barn') { say('우리가 꽉 찼소! 뒷마당에 한 채 더 짓세'); return false; } if (r === 'yard') { say('우리가 꽉 찼소! 집터부터 넓혀야겠소'); return false; } return r === 'ok'; }
  function buyHouse() { const lv = (M().house || 1) + 1, d = H.deedOf(lv), old = M().house || 1; if (!d || !result(H.buyHouse(M()), d.price - (d.metal ? MT.metal(M()) : 0))) return; panel = ask = null; view = 'yard'; sfx('coinBig');
    play('f_house' + lv, ['동네 사람들이 품앗이로 집을 지어요', `${H.HOUSE_N[lv]}가 생겼어요!`], 'build', () => { pop.house = { t: 0, old }; dust(HOUSE.x, HOUSE.y, 26, 420); spark(HOUSE.x, HOUSE.y, 22, 420); sfx('thud'); sfx('jihwaja', { voice: true, delay: 0.3 }); say(lv >= 5 ? '기와집이라니! 꿈이면 깨우지 마시오!' : '새 집이다! 비가 와도 끄떡없소!', 3.2); }); }
  function buyFence() { const h = H.home(M()), lv = h.fence + 1, p = H.fencePrice(lv), old = h.fence; if (p == null || !result(H.buyFence(M()), p)) return; panel = ask = null; view = 'yard'; sfx('coinBig');
    play('f_fence' + lv, ['영차, 영차! 담장을 새로 쳐요', `${H.FENCE_N[lv]} 완성! 도둑이 들기 어려워졌어요`], 'build', () => { pop.fence = { t: 0, old }; sfx('thud'); say('이제 도둑도 못 넘어오겠소!', 2.6); }); }
  function buyLand(k) { if (!result(H.buyLand(M(), k), E.land[k])) return; panel = ask = null; view = 'yard'; sfx('coinBig'); const q = SPOT[k];
    play('f_' + k, ['말뚝을 뽑고 새 터를 닦아요', { garden: '텃밭이 생겼어요! 씨앗을 심어 보세요', coop: '닭장이 생겼어요! 닭을 사 보세요', pen: '우리가 생겼어요! 염소와 돼지를 길러요', barn: '외양간이 생겼어요! 소를 들일 수 있어요' }[k]], 'land',
      () => { pop[k] = { t: 0 }; dust(q.x, q.y - 60, 18, 200); spark(q.x, q.y, 12, 160); sfx('pop'); say({ garden: '무엇부터 심어 볼까?', coop: '꼬꼬댁, 어서 오너라!', pen: '염소냐 돼지냐, 그것이 고민이로다!', barn: '소만 있으면 나도 부자요!' }[k], 2.6); }); }
  function buyYard() { const n = H.yardNext(M()); if (!n || !result(H.buyYard(M()), n.price)) return; panel = ask = null; view = 'yard'; sfx('coinBig');
    play('f_yard' + n.lv, ['일꾼들이 담을 밀어 집터를 넓혀요', `${H.YARD_N[n.lv]}가 생겼어요! 우리를 더 지을 수 있어요`], 'land', () => { spark(2100, 600, 16, 220); sfx('pop'); say('땅이 넓으니 마음도 넓어지오!', 2.8); }); }
  function buyMore(at) { if (!result(H.buyMore(M(), at), H.morePrice(at))) return; panel = ask = null; view = 'back'; sfx('coinBig'); const b = BACK.find(q => q[0] === at && q[1] === H.barns(M(), at));
    play('f_' + at, ['말뚝을 뽑고 우리를 한 채 더 지어요', `${H.LAND[at]}이 ${H.barns(M(), at)}채가 됐어요!`], 'land', () => { if (b) { backPop = { at, n: b[1], t: 0 }; dust(b[2], b[3] - 60, 18, 200); spark(b[2], b[3], 12, 160); } sfx('pop'); say('식구가 늘어도 걱정 없소!', 2.6); }); }
  const FIRST = { chick: '첫 닭이 왔어요! 달걀을 낳아 줄 거예요', goat: '염소가 왔어요! 날마다 젖을 짜요', pig: '돼지가 왔어요! 일주일마다 새끼를 낳아요', cow: '소가 왔어요! 흥부네 큰 일꾼이에요' };
  function buyAnimal(k) { const p = H.beastPrice(M(), k); if (!result(H.buyAnimal(M(), k), p)) return; ask = null; crowd = null; sfx('coinBig'); const h = H.home(M()), first = !h.seen[k]; h.seen[k] = 1; MT.save(M());
    const after = () => { if (!first) { popup(`${H.AN[k].n} 한 마리 샀어요!`, VW() / 2, 210, { world: false, size: 44, color: '#ffe27a', life: 1.2 }); return; } panel = pickK = null; view = 'yard'; const r = ROAM[k]; dust((r[0] + r[1]) / 2, r[3], 12, 100); spark((r[0] + r[1]) / 2, r[3], 8, 100); sfx(k === 'cow' ? 'cow' : 'pop2'); say(`${H.AN[k].n}${k === 'pig' || k === 'cow' ? '야' : k === 'goat' ? '야' : '아'}, ${H.AN[k].feed} 먹자!`); };
    if (first) pickK = null; if (first) play('f_' + k, FIRST[k], k === 'cow' ? 'cow' : 'tale', after); else after(); }
  function buyYoung(k) { if (!result(H.buyYoung(M(), k), H.youngPrice(M(), k))) return; ask = null; crowd = null; sfx('coinBig'); sfx(k === 'cow' ? 'cow' : 'pop2'); popup(`${H.youngName(k)} 한 마리 샀어요!`, VW() / 2, 210, { world: false, size: 44, color: '#ffe27a', life: 1.2 }); }
  function buyDog() { if (!result(H.buyDog(M()), H.beastPrice(M(), 'dog'))) return; ask = panel = null; view = 'yard'; sfx('coinBig'); play('f_dog', '강아지가 왔어요! 밥을 주면 도둑을 쫓아요', 'tale', () => { dust(DOG.x, DOG.y, 10, 80); say('누렁아, 집 잘 지켜라!'); }); }

  // ---------- 흥부가 할 일 ----------
  const go = (x, y, act, dur, at, fn, face = 1) => H1.q.push({ x, y, act, dur, at, fn, face });
  const FEEDTALK = { chick: '구구구, 모이 먹어라!', goat: '염소야, 풀 대령이오!', pig: '꿀꿀아, 많이 먹고 새끼 많이 낳아라!', cow: '소야, 네 덕에 먹고산다!' };
  function feed(k) { const r = ROAM[k]; if (!H.needFeed(M(), k) || H1.q.some(q => q.tag === k)) return; const x = k === 'chick' ? r[0] - 130 : r[1] + 120, face = k === 'chick' ? 1 : -1;
    go(x, (r[2] + r[3]) / 2 + 20, 'act_feed', 1.3, 0.55, () => { const f = H.feed(M(), k); if (!f) return; sfx('leaves'); say(FEEDTALK[k]); if (f.grown) { const n = f.grown > 1 ? ` ${f.grown}마리` : ''; fx.push({ k: 'later', t: -1.4, life: 0.01, fn: () => { sfx('fanfare'); popup(`${H.youngName(k)}${n} 다 컸어요! ${k === 'cow' ? pick(['늠름한 황소', '순한 암소']) : `어엿한 ${H.AN[k].n}`}!`, VW() / 2, 190, { world: false, size: 48, life: 2.4, vy: -10, color: '#ffe27a' }); } }); } if (crowd) for (const a of crowd[k]) a.eat = 3.5;
      if (k === 'chick' || k === 'goat') fx.push({ k: 'later', t: -1.6, life: 0.01, fn: () => { sfx('pop2'); spark(SPOT[H.AN[k].at].x, SPOT[H.AN[k].at].y - 60, 8, 90); } });
      if (f.baby) { const key = k === 'pig' ? 'f_piglet' : 'f_calf'; fx.push({ k: 'later', t: -1.2, life: 0.01, fn: () => play(key, k === 'pig' ? '새끼 돼지가 태어났어요!' : '송아지가 태어났어요!', k === 'cow' ? 'cow' : 'tale', () => spark(SPOT[H.AN[k].at].x, SPOT[H.AN[k].at].y, 14, 160)) }); } }, face); H1.q[H1.q.length - 1].tag = k; }
  function collect(k) { const q = SPOT[H.AN[k].at], n = H.collect(M(), k); if (!n) return; spark(q.x, q.y - 80, 8, 90); coins(q.x, q.y - 160, n); say({ chick: '따끈따끈한 달걀이오!', goat: '고소한 염소젖이오!', pig: '새끼 돼지, 좋은 집으로 가거라!', cow: '송아지 팔아 은화가 생겼소!' }[k]); }
  function cowWork() { const c = H.cowWork(M()); if (!c.ok) { if (c.why === 'wait') popup(`${Math.floor(c.wait / 3600000)}시간 ${Math.ceil(c.wait % 3600000 / 60000)}분 뒤에 또 일해요`, VW() / 2, 210, { world: false, size: 36, color: '#fff3c4', life: 1.6 }); else if (c.why === 'day') say('오늘 소는 그만 쉬게 하오'); return; } const n = H.cowTap(M()); sfx('cow'); coins(ROAM.cow[1], ROAM.cow[2], n); say('이랴, 이랴! 밭 한 뙈기 갈았소!'); }
  function feedDog() { if (!H.feedDog(M())) return; sfx('pop2'); spark(DOG.x, DOG.y, 8, 80); say('멍멍아, 오늘 밤도 부탁한다!'); pop.dog = { t: 0 }; }
  function todoTap(q) { if (q.k === 'collect') collect(q.a); else if (q.k === 'garden') openField(); else if (q.k === 'feed') feed(q.a); else if (q.k === 'dog') feedDog(); else if (q.k === 'cow') cowWork(); }
  const homeTodo = () => H.todo(M()).filter(q => q.k !== 'market' && q.k !== 'shop');   // 장날 · 주문은 그 장소의 할 일이다
  function openField() { view = 'field'; panel = ask = null; seedAt = -1; H1.q = []; H1.job = null; fx = []; talk = null; H1.x = H1.tx = unX(262); H1.y = H1.ty = ROW[1].y + 34; H1.face = 1; sfx('leaves', { vol: 0.5 }); }

  // ---------- 움직이기 ----------
  function stepMan(dt, fast = 900) {
    if (talk) { talk.t -= dt; if (talk.t <= 0) talk = null; }
    if (!H1.job && H1.q.length) { H1.job = H1.q.shift(); H1.t = 0; H1.done = false; H1.tx = H1.job.x; H1.ty = H1.job.y; }
    const dx = H1.tx - H1.x, dy = H1.ty - H1.y, d = Math.hypot(dx, dy); H1.moving = d > 6;
    if (H1.moving) { const v = Math.min(d, fast * dt); H1.x += dx / d * v; H1.y += dy / d * v; if (Math.abs(dx) > 4) H1.face = dx > 0 ? 1 : -1; return; }
    const j = H1.job; if (!j) return; H1.face = j.face; H1.t += dt;
    if (!H1.done && H1.t >= j.dur * j.at) { H1.done = true; j.fn && j.fn(); }
    if (H1.t >= j.dur) H1.job = null;
  }
  const MANH = { act_water: 1, act_sow: 0.94, act_harvest: 1.18, act_feed: 0.94 };
  function drawMan(h) {
    shade(H1.x, H1.y, h * 0.26);
    if (H1.moving) cell('act_walk', Math.floor(T * 14) % 6, H1.x, H1.y, h, H1.face);
    else if (H1.job && H1.job.act) { const j = H1.job; cell(j.act, Math.min(5, Math.floor(H1.t / j.dur * 6)), H1.x, H1.y, h * MANH[j.act], H1.face); }
    else { const key = seqKey('h_yawn', T * 0.6), im = IMG[key]; if (im) spr(key, X(H1.x), Y(H1.y), h * S() / im.height, 1); }
    if (talk) { const w = jw(talk.s, FS.label) + 44, x = clamp(X(H1.x) - w / 2, 16, VW() - w - 16), y = Math.max(84, Y(H1.y - h) - 70); rrect(x, y, w, 50, 22, '#FFFFFF', UI.ink, 2.5); ctx.beginPath(); ctx.moveTo(X(H1.x) - 9, y + 48); ctx.lineTo(X(H1.x), y + 64); ctx.lineTo(X(H1.x) + 11, y + 48); ctx.fillStyle = '#FFFFFF'; ctx.fill(); jtxt(talk.s, x + w / 2, y + 26, { size: FS.label, align: 'center' }); }
  }
  function drawFx(dt) {
    for (let i = fx.length - 1; i >= 0; i--) { const p = fx[i]; p.t += dt; if (p.t < 0) continue; if (p.t >= p.life) { fx.splice(i, 1); if (p.fn) p.fn(); continue; } if (p.k === 'later') continue;
      const k = p.t / p.life; p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
      if (p.k === 'dust') { ctx.fillStyle = `rgba(214,184,140,${0.55 * (1 - k)})`; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), p.r * (0.6 + k) * S(), 0, 7); ctx.fill(); }
      else if (p.k === 'star') { const r = p.r * Math.sin(Math.PI * k) * S(); ctx.save(); ctx.translate(X(p.x), Y(p.y)); ctx.rotate(k * 2); ctx.fillStyle = '#FFE27A'; ctx.beginPath(); for (let a = 0; a < 8; a++) { const q = a % 2 ? r * 0.35 : r * 1.3; ctx.lineTo(Math.cos(a * Math.PI / 4) * q, Math.sin(a * Math.PI / 4) * q); } ctx.fill(); ctx.restore(); }
      else if (p.k === 'coin') { p.vy += 1100 * dt; const im = IMG.i_coin; if (im) { const s = p.r * S() / im.width; ctx.drawImage(im, X(p.x) - im.width * s / 2, Y(p.y) - im.height * s / 2, im.width * s, im.height * s); } }
      else if (p.k === 'txt') { ctx.save(); ctx.globalAlpha = Math.min(1, (1 - k) * 3); txt(p.s, clamp(X(p.x), 120, VW() - 120), Math.max(110, Y(p.y)), { size: FS.big, color: '#FFE27A', sw: 7 }); ctx.restore(); }
      else if (p.k === 'drop') { p.vy += 900 * dt; ctx.fillStyle = `rgba(150,205,255,${0.95 - k * 0.5})`; ctx.beginPath(); ctx.ellipse(X(p.x), Y(p.y), 5 * S() + 1, 9 * S() + 1, 0, 0, 7); ctx.fill(); }
      else if (p.k === 'veg') { p.vy += 1000 * dt; cell('crop_' + p.c, 3, p.x, p.y + 60, p.h, 1, { cols: 4, rows: 1, rot: k * 3, alpha: 1 - k * 0.4 }); }
    }
  }
  function bubble(vx, vy, n, label, onTap, hot) {   // 물건 위 동그라미: 누르면 바로 한다
    const y = vy + Math.sin(T * 3 + vx) * 4, r = 33; ctx.save(); rrect(vx - r, y - r + 4, r * 2, r * 2, r, 'rgba(42,28,18,.4)', null); rrect(vx - r, y - r, r * 2, r * 2, r, hot ? '#FFF3C4' : UI.paper, hot ? UI.red : UI.ink, hot ? 4 : 3); icon('hi_' + n, vx, y, 46); ctx.restore();
    if (label) { const w = jw(label, FS.label) + 18; rrect(vx - w / 2, y + r - 4, w, 30, 15, UI.ink, null); jtxt(label, vx, y + r + 12, { size: FS.label, color: '#FFFFFF', align: 'center' }); }
    tap(vx - r - 8, vy - r - 8, r * 2 + 16, r * 2 + (label ? 34 : 16), onTap);
  }

  // ---------- 마당 ----------
  function drawFence(lv, part, reveal = 1) {
    const im = pic('fence' + lv); if (!im) return; const s = S(), top = part === 'back', sy = top ? 0 : RING.cut, sh = top ? RING.cut : im.height - RING.cut;
    ctx.save(); if (reveal < 1) { const half = reveal * 1000; ctx.beginPath(); ctx.rect(X(HOUSE.x - half), 0, half * 2 * s, VH); ctx.clip(); }
    ctx.drawImage(im, 0, sy, im.width, sh, X(RING.x), Y(RING.y + sy * RING.h / im.height), RING.w * s, sh * RING.h / im.height * s); ctx.restore();
  }
  function fences(part, dt) { const h = H.home(M()), p = pop.fence; if (p && p.t < 1.6) { if (part === 'back') { p.t += dt; const e = Math.min(1, p.t / 1.4) * 1000; if (Math.random() < 0.6) for (const q of [-1, 1]) if (e < 900) dust(HOUSE.x + q * e, 900 - Math.max(0, e - 500) * 0.6, 1, 20); }
      const k = Math.min(1, p.t / 1.4); ctx.save(); const s = S(), half = k * 1000; ctx.beginPath(); ctx.rect(0, 0, X(HOUSE.x - half), VH); ctx.rect(X(HOUSE.x + half), 0, VW(), VH); ctx.clip(); drawFence(p.old, part); ctx.restore(); drawFence(h.fence, part, k); } else drawFence(h.fence, part); }
  function drawHouse(dt) { const lv = M().house || 1, p = pop.house; if (p && p.t < 1) { p.t += dt; const k = Math.min(1, p.t / 0.7), b = 1 + Math.sin(k * Math.PI) * 0.12; if (p.t < 0.18) put('house' + p.old, HOUSE.x, HOUSE.y, HOUSE.w[p.old], { alpha: 1 - p.t / 0.18 }); put('house' + lv, HOUSE.x, HOUSE.y, HOUSE.w[lv] * (0.85 + 0.15 * k), { sy: b, alpha: Math.min(1, p.t / 0.15) }); } else put('house' + lv, HOUSE.x, HOUSE.y, HOUSE.w[lv]); }
  function drawPlot(k, dt) { const h = H.home(M()), q = SPOT[k], p = pop[k];
    if (!h.land[k]) { put('stake', q.x, q.y, q.w); return; }
    if (p && p.t < 0.9) { p.t += dt; const u = Math.min(1, p.t / 0.6); if (u < 0.5) put('stake', q.x, q.y + u * 60, q.w, { alpha: 1 - u * 2 }); put(k, q.x, q.y, q.w, { alpha: Math.min(1, u * 2), sy: 0.6 + 0.4 * u + Math.sin(u * Math.PI) * 0.12 }); } else put(k === 'garden' ? k : FILLPIC(k, H.fill(M(), k)[0]), q.x, q.y, q.w);
    if (k === 'garden') h.beds.forEach((b, i) => { if (!b) return; const s = q.w / 500, L = (a, c, u) => a + (c - a) * u, v = (i + 0.35) / 4, ax = L(75, 235, v), ay = L(200, 292, v), bx = L(262, 425, v), by = L(100, 170, v), st = H.bedStage(b);
      for (let j = 0; j < 4; j++) { const u = 0.08 + j * 0.25, px = q.x + (L(ax, bx, u) - 250) * s, py = q.y - (324 - L(ay, by, u)) * s + 8; cell('crop_' + b.c, st, px, py, [34, 46, 58, 66][st], 1, { cols: 4, rows: 1, filter: b.dead ? 'sepia(1) brightness(.6)' : undefined }); } });
  }
  function herd(dt) {   // 가축: 걷다가 멈춰 먹는다 (걷기 · 먹기 시트)
    const h = H.home(M()); if (!crowd) { crowd = {}; for (const k of Object.keys(ROAM)) { const r = ROAM[k]; crowd[k] = Array.from({ length: H.outside(M(), k) }, (_, i) => ({ k, i, x: R(r[0], r[1]), y: r[2] + (r[3] - r[2]) * (i + 0.5) / Math.max(1, H.outside(M(), k)), tx: R(r[0], r[1]), face: 1, t: R(0, 5), eat: R(0, 2), ph: R(0, 6) })); } }
    for (const k in crowd) for (const a of crowd[k]) { const r = ROAM[k]; a.t += dt; a.moving = false;
      if (a.eat > 0) { a.eat -= dt; if (a.eat <= 0) a.tx = R(r[0], r[1]); continue; }
      const d = a.tx - a.x; if (Math.abs(d) < 6) { a.eat = R(1.5, 4); continue; } a.face = d > 0 ? 1 : -1; a.x += a.face * (k === 'chick' ? 55 : 38) * dt; a.moving = true; }
    return Object.values(crowd).flat();
  }
  function drawBeast(a) { const w = ROAM[a.k][4] * H.kidSize(M(), a.k, a.i), n = a.k + (a.moving ? '_walk' : '_eat'), im = pic(n); if (!im) return; const fed = !H.needFeed(M(), a.k), h = w * (im.height / 2) / (im.width / 3) * (a.moving ? 1 : a.k === 'cow' ? 1.1 : 1.05); shade(a.x, a.y, w * 0.42); cell(n, a.moving || fed || a.k === 'chick' ? Math.floor((a.t + a.ph) * 6) % 6 : 0, a.x, a.y, h, a.face); }
  function drawYard(dt) {
    const h = H.home(M()), im = pic('yard'), s = S(); ctx.drawImage(im, OX(), OY(), W0 * s, H0 * s); stepMan(dt);
    fences('back', dt); drawHouse(dt);
    // 굴뚝 연기: 새로 지은 집일수록 푸근하다
    const lv = M().house || 1; for (let i = 0; i < 5; i++) { const p = (T / 5 + i / 5) % 1, x = HOUSE.x + HOUSE.w[lv] * (lv === 4 ? 0.2 : 0.3) + Math.sin(T * 0.8 + i) * 8 + p * 40, y = HOUSE.y - HOUSE.w[lv] * 0.5 - p * 130; ctx.fillStyle = `rgba(240,236,228,${0.34 * Math.sin(Math.PI * p)})`; ctx.beginPath(); ctx.arc(X(x), Y(y), (12 + p * 34) * s, 0, 7); ctx.fill(); }
    drawPlot('barn', dt); drawPlot('coop', dt);
    const L = herd(dt).map(a => ({ y: a.y, d: () => drawBeast(a) }));
    L.push({ y: SPOT.pen.y - 40, d: () => drawPlot('pen', dt) }, { y: SPOT.garden.y - 40, d: () => drawPlot('garden', dt) }, { y: H1.y, d: () => drawMan(165) });
    if (h.dog) L.push({ y: DOG.hy, d: () => { put('doghouse', DOG.hx, DOG.hy, 150); const ate = !H.needDog(M()); shade(DOG.x, DOG.y, 50); cell('dog_eat', ate ? Math.floor(T * 5) % 6 : 3 + Math.floor(T * 2) % 2, DOG.x, DOG.y, 108, 1); } });
    L.push({ y: 520, d: () => { shade(1500, 528, 40); cell('wife', Math.floor(T * 5) % 6, 1500, 528, 150, 1); } });
    { const u = T * 0.35, kx = 1290 + Math.sin(u) * 130, d = Math.cos(u) >= 0 ? 1 : -1; L.push({ y: 715, d: () => { shade(kx, 715, 70, 0.16); cell("kids", Math.floor(T * 7) % 6, kx, 715, 124, d); } }); }   // 아이 둘이 마당을 뛰어다닌다
    L.sort((a, b) => a.y - b.y).forEach(o => o.d());
    fences('front', dt); drawFx(dt);
    if (panel || ask || fm) return;
    // 누르는 곳: 흥부네 집에는 텃밭 · 먹이 주기 · 거두기만 있고, 사고파는 것은 없다
    for (const k of Object.keys(SPOT)) { const q = SPOT[k], own = h.land[k], vx = X(q.x), vy = Y(q.y - 190);
      if (!own || k === 'garden') tap(X(q.x - q.w / 2), Y(q.y - 250), q.w * s, 250 * s, () => !own ? openPanel('land') : openField());
      if (!own) { const t = `${H.LAND[k].split('·')[0] === '염소' ? '우리' : H.LAND[k]} 터`, w = jw(t, FS.label) + 34; rrect(vx - w / 2, Y(q.y) - 78, w, 40, 20, UI.paper, UI.ink, 2); jtxt(t, vx, Y(q.y) - 57, { size: FS.label, align: 'center' }); continue; }
      if (k === 'garden') { const st = h.beds.map((_, i) => H.bedState(M(), i)); if (st.includes('ripe')) bubble(vx, vy, 'basket', '거두기', openField, true); else if (st.includes('dry')) bubble(vx, vy, 'water', '물 주기', openField); else if (st.some(x => x === 'empty' || x === 'dead')) bubble(vx, vy, 'seed', '심기', openField); continue; }
      const ks = Object.keys(H.AN).filter(a => H.AN[a].at === k), act = []; for (const a of ks) { if (H.ready(M(), a)) act.push([H.AN[a].oic, H.AN[a].out, () => collect(a), true]); else if (H.needFeed(M(), a)) act.push([H.AN[a].ic, H.AN[a].feed, () => feed(a)]); else if (a === 'cow' && H.cowWork(M()).ok) act.push(['calf', '일 시키기', cowWork, true]); }
      if (!act.length && ks.every(a => !H.count(M(), a))) act.push([k === 'coop' ? 'egg' : k === 'pen' ? 'piglet' : 'calf', '쇠전 가기', () => openPanel('animal')]);
      if (act.length) tap(X(q.x - q.w / 2), Y(q.y - 250), q.w * s, 250 * s, act[0][2]);
      act.forEach((a, i) => bubble(vx + (i - (act.length - 1) / 2) * 104, vy, ...a)); }
    if (h.dog && H.needDog(M())) bubble(X(DOG.x), Y(DOG.y - 150), 'bone', '밥', feedDog);
    if (h.yard >= 2) { const bw = 150, bx = VW() - bw - 20, by = VH / 2 - 40; rrect(bx, by, bw, 80, 22, UI.paper, UI.ink, 3); sym('right', bx + 34, by + 40, 26); jtxt(H.YARD_N[2], bx + 92, by + 41, { size: FS.label, align: 'center' }); tap(bx - 10, by - 10, bw + 20, 100, openBack); }
    hud('마을로', () => { MT.save(M()); goScene('main'); });
    const L2 = homeTodo(), tw0 = L2.length ? Math.max(330, jw(L2[0].t, FS.body) + 120) : 0; let bx = 24;
    for (const [n, w, t, ic] of [['복덕방 가기', 230, 'house', 'home/hi_deed'], ['쇠전 가기', 180, 'animal']]) { if (bx + w + 12 > VW() - 24 - tw0) break; button(bx, VH - 96, w, 72, n, () => openPanel(t), { size: 28, icon: ic }); bx += w + 12; }
 if (L2.length) { const q = L2[0], w = Math.max(330, jw(q.t, FS.body) + 120); button(VW() - 24 - w, VH - 96, w, 72, q.t, () => todoTap(q), { fill: UI.red, sub: `오늘 할 일 ${L2.length}가지` }); }
    else if (Object.keys(h.land).length) coachLine('오늘 일을 다 했어요! 내일 아침 9시에 또 와요', 'ok', false, VH - 82, VW() / 2 + 60);
    if (MT.DEV) devBar();
  }
  // ---------- 뒷마당 (지침 22-11): 둘째 · 셋째 우리. 마당 그림을 뒤집어 깔고 같은 담장으로 두른다 ----------
  function openBack() { view = 'back'; panel = ask = null; H1.q = []; H1.job = null; fx = []; talk = null; H1.x = H1.tx = 1260; H1.y = H1.ty = 700; sfx('leaves', { vol: 0.5 }); }
  function drawBack(dt) {
    const h = H.home(M()), im = pic('yard'), s = S(); ctx.save(); ctx.translate(OX() + W0 * s, OY()); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, W0 * s, H0 * s); ctx.restore(); stepMan(dt);
    drawFence(h.fence, 'back');
    const L = BACK.map(([at, n, x, y, w]) => ({ y, d: () => { const own = H.barns(M(), at) >= n, p = backPop && backPop.at === at && backPop.n === n ? backPop : null;
      if (!own) { put('stake', x, y, w * 0.9, { alpha: H.barnsMax(M(), at) >= n ? 1 : 0.4 }); return; }
      const f = H.fill(M(), at)[n - 1]; if (p && p.t < 0.9) { p.t += dt; const u = Math.min(1, p.t / 0.6); put(at, x, y, w, { alpha: Math.min(1, u * 2), sy: 0.6 + 0.4 * u + Math.sin(u * Math.PI) * 0.12 }); } else put(FILLPIC(at, f), x, y, w); } }));
    L.push({ y: H1.y, d: () => drawMan(165) }); L.sort((a, b) => a.y - b.y).forEach(o => o.d());
    drawFence(h.fence, 'front'); drawFx(dt);
    if (panel || ask || fm) return;
    for (const [at, n, x, y, w] of BACK) { const own = H.barns(M(), at) >= n, can = H.barnsMax(M(), at) >= n && H.barns(M(), at) === n - 1 && H.barns(M(), at) > 0, vx = X(x);
      if (own) { const ks = Object.keys(H.AN).filter(a => H.AN[a].at === at), c = ks.reduce((q, a) => q + H.inside(M(), a), 0), cap = ks.reduce((q, a) => q + (E.inside[H.AN[a].n] || 0), 0) * H.barns(M(), at);
        const t = `${c}/${cap}`, tw = jw(t, FS.label) + 30; rrect(vx - tw / 2, Y(y) - 70, tw, 38, 19, UI.paper, UI.ink, 2); jtxt(t, vx, Y(y) - 50, { size: FS.label, align: 'center' }); continue; }
      if (H.barnsMax(M(), at) < n) { lockAt(vx, Y(y) - 90, 26); continue; }   // 집터를 더 넓혀야 한다(자물쇠만, 19-64)
      if (!can) continue; const t = `${H.LAND[at].split('·')[0] === '염소' ? '우리' : H.LAND[at]} 터`, tw = jw(t, FS.label) + 34;
      rrect(vx - tw / 2, Y(y) - 78, tw, 40, 20, UI.paper, UI.ink, 2); jtxt(t, vx, Y(y) - 57, { size: FS.label, align: 'center' }); tap(X(x - w / 2), Y(y - 250), w * s, 250 * s, () => openPanel('land')); }
    hud('마당으로', () => { view = 'yard'; fx = []; talk = null; H1.q = []; H1.job = null; H1.x = H1.tx = 1180; H1.y = H1.ty = 640; });
    if (MT.DEV) devBar();
  }
  function hud(back, fn) {
    purse(24);
    const w = 170, x = VW() - 24 - w; pillBox(x, 20, w, 56); jtxt('← ' + back, x + w / 2, 49, { size: 22, align: 'center' }); tap(x, 14, w, 68, fn);
  }
  function devBar() {   // 개발 기간에만: 하루를 넘겨 보고 돈을 넣어 본다
    H.devTopUp(M());   // 흥부 돈 무한(개발 기간)
    const b = (x, w, t, fn) => { ctx.save(); ctx.globalAlpha = 0.85; pillBox(x, 24, w, 48, '#E7D9BC'); jtxt(t, x + w / 2, 49, { size: FS.label, align: 'center' }); ctx.restore(); tap(x, 18, w, 60, fn); };
    const x = VW() / 2 - 40; b(x, 150, '하루 넘기기', () => { H.skipDay(M()); say('꼬끼오! 새 아침이오'); sfx('birds'); }); b(x + 160, 170, '시험 돈 +금화', () => { M().coins += 10000; MT.save(M()); sfx('coinBig'); });
  }

  // ---------- 묻는 창 ----------
  function askLand(k) { ask = { title: `${H.LAND[k]} 터`, pic: 'home/' + k, lines: [{ garden: '씨앗을 심고 날마다 물을 주면 채소가 자라요', coop: '닭 3마리가 마당에서 놀고 30마리가 닭장에 들어요. 먹이를 주면 달걀을 낳아요', pen: '염소 · 돼지 3마리씩 마당에서, 염소 10 · 돼지 20마리가 우리에 들어요', barn: '소 3마리가 마당에서, 10마리가 외양간에 들어요' }[k]], price: E.land[k], yes: () => buyLand(k) }; sfx('pop2'); }
  function askMore(at) { ask = { title: `${H.LAND[at]} 한 채 더`, pic: 'home/' + FILLPIC(at, 2), lines: [{ coop: '닭 30마리가 더 들어요', pen: '염소 10 · 돼지 20마리가 더 들어요', barn: '소 10마리가 더 들어요' }[at]], price: H.morePrice(at), yes: () => buyMore(at) }; sfx('pop2'); }
  function askYard() { const n = H.yardNext(M()); if (!n) return; ask = { title: `${H.YARD_N[n.lv]} 넓히기`, pic: 'home/' + (n.lv === 2 ? 'pen_f1' : 'coop_f2'), lines: [n.lv === 2 ? '닭장 · 우리 · 외양간을 한 채씩 더 지어요' : '닭장을 한 채 더 지어요'], price: n.price, yes: buyYard }; sfx('pop2'); }
  const rateTxt = r => `${r >= 100 ? '▲' : '▼'}${Math.abs(r - 100)}%`, rateCol = r => r >= 100 ? UI.red : '#2F6FB0';
  const KIDPIC = { chick: 'hi_chicks', pig: 'hi_piglet', cow: 'hi_calf' };   // 새끼 그림(새끼 염소는 염소를 작게)
  function askSell(k, i = 0) {   // 팔기 창: 값이 같은 것끼리 묶음. 제값을 받는 것부터
    const L = H.sellGroups(M(), k), g = L[i]; if (!g) return; const nm = g.kid ? H.youngName(k) : k === 'cow' && g.ripe ? '큰 소' : H.AN[k].n, sell = n => () => { const got = H.sellAnimal(M(), k, i, n); ask = null; crowd = null; if (got) { sfx('coinBig'); popup(`+${yang(got)}`, VW() / 2, 220, { world: false, size: 48, color: '#ffe27a' }); } };
    const kp = g.kid && KIDPIC[k]; ask = { title: `${nm} ${g.n}마리`, pic: kp ? `home/${kp}` : `home/${k}_walk`, sheet: kp ? 0 : 1, lines: [g.ripe ? `다 길러서 제값! 이번 장 시세 ${rateTxt(H.beastRate(M(), k))}` : g.kid ? `아직 어려요. ${g.left}일 더 먹이면 제값` : `${g.left}일 더 먹이면 제값을 받아요`], gain: g.p, yesT: '1마리 팔기', yes: sell(1), all: g.n > 1 && { t: [{ t: '모두 +' }, ...coinParts(g.p * g.n)], fn: sell(g.n) }, next: L.length > 1 && { t: `다른 ${H.AN[k].n} ▶`, fn: () => askSell(k, (i + 1) % L.length) } }; sfx('pop2'); }
  const NOSELL = { yard: '뒷마당부터 팔아야 해요', crop: '밭에 채소가 자라고 있어요', animal: '가축부터 쇠전에서 팔아야 해요', more: '늘려 지은 우리부터 팔아야 해요' };
  function askBack(title, pic, gain, fn, metal) { ask = { title, pic: 'home/' + pic, lines: ['산 값의 1/3을 돌려받아요', '정말 팔까요?'], gain, yesT: '팔기', yes: () => { const r = fn(M()); ask = null; if (r !== 'ok') { popup(NOSELL[r] || '팔 수 없어요', VW() / 2, 210, { world: false, size: 40, color: '#ffb3a1', life: 1.8 }); sfx('boing', { vol: 0.5 }); return; } crowd = null; pop = {}; sfx('coinBig'); popup(`+${metal ? yang(gain) : yang(gain)}`, VW() / 2, 210, { world: false, size: 48, color: '#ffe27a', life: 1.4 }); } }; sfx('pop2'); }
  const sellPill = (cx, y, fn) => { const tw = jw('팔기', FS.label) + 40; pillBox(cx - tw / 2, y, tw, 48); jtxt('팔기', cx, y + 25, { size: FS.label, align: 'center' }); tap(cx - tw / 2 - 10, y - 8, tw + 20, 62, fn); };
  function drawAsk() {
    ctx.fillStyle = 'rgba(25,14,6,.55)'; ctx.fillRect(0, 0, VW(), VH); tap(0, 0, VW(), VH, () => {}, true);
    const w = 780, h = 430, x = (VW() - w) / 2, y = 130; dialogBox(x, y, w, h); brush(ask.title, x + w / 2, y + 52, { size: FS.big });
    const im = IMG[ask.pic]; if (im) { const cw = ask.sheet ? im.width / 3 : im.width, ch = ask.sheet ? im.height / 2 : im.height, s = Math.min(270 / cw, 210 / ch); ctx.drawImage(im, 0, 0, cw, ch, x + 180 - cw * s / 2, y + 205 - ch * s / 2, cw * s, ch * s); }
    let ty = y + 130; for (const l of ask.lines) for (const q of linesOf(l, 380, FS.label, 3)) { jtxt(q, x + 350, ty, { size: FS.label }); ty += 34; }
    const p = ask.price || ask.gain, lack = ask.price && M().coins < ask.price; money(p, x + 350, ty + 30, { size: FS.head, color: lack ? UI.red : UI.ink, maxW: 400 });
    if (ask.next) button(x + w - 184, y + 24, 160, 56, ask.next.t, ask.next.fn, { size: 26 });
    if (ask.all) { const bw = (w - 100 - 32) / 3; button(x + 50, y + h - 100, bw, 72, '다음에', () => { ask = null; }); button(x + 66 + bw, y + h - 100, bw, 72, ask.yesT, ask.yes, { fill: UI.red }); button(x + 82 + bw * 2, y + h - 100, bw, 72, ask.all.t, ask.all.fn, { fill: UI.red }); return; }
    button(x + 50, y + h - 100, 320, 72, '다음에', () => { ask = null; }); button(x + w - 370, y + h - 100, 320, 72, ask.yesT || '사기', ask.yes, { fill: UI.red, dim: lack });
  }

  // ---------- 사기 창: 집 · 담장 · 땅 · 가축 ----------
  // 파는 곳은 물건마다 한 군데(2026-12-26 아강님, 지침 게임 4). 창마다 제 장소가 있고, 다른 장소의 칸을 함께 넣지 않는다
  const PLACE = { house: ['복덕방', '집문서를 보고 집을 사고팔아요'], fence: ['복덕방', '담장을 사고팔아요'], land: ['복덕방', '땅을 사고팔아요'], animal: ['쇠전', '가축을 사고팔아요'], swap: ['객주', '엽전을 은화 · 금화로 바꿔요'], mill: ['물레방아', '떡과 묵을 지어요'], market: ['장터 · 장날', '닷새마다 서는 장'], tailor: ['놀부네 · 옷 주문', '옷을 지어 줘요'] };
  const TABS = { 복덕방: [['house', '집'], ['fence', '담장'], ['land', '땅']] };
  let trail = [];   // 창에서 다른 장소로 건너갔을 때 되돌아올 창
  function visit(t) { if (panel) trail.push(panel); openPanel(t); }
  function openPanel(t) { if (!panel) { from = null; trail = []; } panel = t; ask = pickK = null; sfx('pop2'); if (t === 'market' && H.marketDay(M())) { const h = H.home(M()); h.mkSeen = H.today(h); MT.save(M()); } const lv = (M().house || 1) + 1, f = H.home(M()).fence + 1; for (const n of t === 'house' ? ['f_house' + lv, ...(LONG.includes('house' + lv) ? partsOf('s/house' + lv) : [])] : t === 'fence' ? ['f_fence' + f, ...(LONG.includes('fence' + f) ? partsOf('s/fence' + f) : [])] : []) if ((HOME_FILM['home/' + n] || n.startsWith('s/')) && !IMG['home/' + n]) loadImg('home/' + n); }
  function drawPanel() {
    ctx.fillStyle = 'rgba(25,14,6,.6)'; ctx.fillRect(0, 0, VW(), VH); tap(0, 0, VW(), VH, () => {}, true);
    const w = Math.min(1240, VW() - 48), x = (VW() - w) / 2, y = 92, h = 604; dialogBox(x, y, w, h); purse(24);
    let tx = x + 24; const pill = (n, on, fn, bg = '#FFFFFF') => { const tw = Math.max(130, jw(n, FS.body) + 44); rrect(tx, y + 20, tw, 56, 28, on ? UI.ink : bg, UI.ink, 2); jtxt(n, tx + tw / 2, y + 49, { size: FS.body, color: on ? '#FFFFFF' : UI.ink, align: 'center' }); tap(tx, y + 14, tw, 68, fn); tx += tw + 12; };
    const [pn, pd0] = PLACE[panel], pd = panel === 'animal' ? (H.marketDay(M()) ? '오늘은 장날!' : '') : pd0; brush(pn, x + 40, y + 48, { size: FS.big, align: 'left' }); if (TABS[pn]) { tx = x + 170; for (const [id, t] of TABS[pn]) pill(t, panel === id, () => openPanel(id)); } else tx = x + 60 + 220;
    if (tx + jw(pd, FS.body) < x + w - 112) jtxt(pd, x + w - 100, y + 50, { size: FS.body, color: UI.muted, align: 'right' });
    closeBtn(x + w - 46, y + 48, () => { if (trail.length) { panel = trail.pop(); return; } panel = null; if (from) { const f = from; from = null; goScene(f); } });
    ({ house: pHouse, fence: pFence, land: pLand, animal: pAnimal, swap: pSwap, market: (...a) => pMarket(['grain'], ...a), mill: (...a) => pShop('mill', ...a), tailor: (...a) => pShop('tailor', ...a) })[panel](x + 24, y + 96, w - 48, h - 120);
  }
  const frameBox = (x, y, w, h, hot) => rrect(x, y, w, h, 18, hot ? '#FFF9E8' : 'rgba(255,255,255,.45)', hot ? UI.red : 'rgba(42,28,18,.35)', hot ? 3 : 2);
  const fitPic = (n, cx, by, mw, mh, alpha = 1) => { const im = pic(n); if (!im) return; const s = Math.min(mw / im.width, mh / im.height); ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(im, cx - im.width * s / 2, by - im.height * s, im.width * s, im.height * s); ctx.restore(); };
  let seeBig = false;   // 집 창에서 큰 기와집 조건을 보는 중
  function pHouse(x, y, w, h) {   // 지금 집 ▶ 다음 집, 그 옆에 큰 기와집(입동이 열리면 활성화 — 제작지침 10-4)
    const lv = M().house || 1, next = H.deedCheck(M(), lv + 1), LAST = 6, big = next && next.lv < LAST, open = H.houseOpen(M(), LAST); if (!big || !open) seeBig = false;
    const d = seeBig ? H.deedCheck(M(), LAST) : next, gap = 44, bw = big ? 300 : 0, cw = big ? (w - bw - gap * 2) / 2 : (w - 60) / 2;
    const card = (cx, cw, n, tag, hot, a = 1) => { frameBox(cx, y, cw, 330, hot); fitPic('house' + n, cx + cw / 2, y + 262, cw - 40, 225, a); jtxt(tag, cx + 20, y + 28, { size: FS.label, color: hot ? UI.red : UI.muted }); brush(H.HOUSE_N[n], cx + cw / 2, y + 296, { size: FS.head }); const up = Math.round((MT.houseMul(M(), n) - 1) * 100); if (up) jtxt(`버는 돈 +${up}%`, cx + cw - 18, y + 28, { size: FS.label, color: UI.red, align: 'right' }); };   // 집마다 버는 돈 덤(22-10)
    card(x, cw, lv, '지금 집', false); if (H.houseBack(M())) sellPill(x + cw - 56, y + 272, () => askBack(`${H.HOUSE_N[lv]} 팔기`, 'house' + lv, H.houseBack(M()), H.sellHouse, H.deedOf(lv).metal));
    if (!next) { jtxt('마지막 집까지 다 지었어요! 손수 지은 집이에요', x + w / 2, y + 420, { size: FS.body, align: 'center' }); return; }
    const g = big ? gap : 60, nx = x + cw + g; jtxt('▶', x + cw + g / 2, y + 160, { size: FS.head, color: UI.red, align: 'center' }); card(nx, cw, next.lv, '다음 집', !seeBig); if (big) tap(nx, y, cw, 330, () => { seeBig = false; sfx('pop2'); });
    if (big) { const bx = x + w - bw; jtxt('▶', bx - gap / 2, y + 160, { size: FS.head, color: open ? UI.red : UI.muted, align: 'center' }); card(bx, bw, LAST, '', seeBig, open ? 1 : 0.35); if (!open) lockAt(bx + bw / 2, y + 165, 44);
      tap(bx, y, bw, 330, () => { if (open) { seeBig = true; sfx('pop2'); } }); }
    let ly = y + 366; icon('hi_deed', x + 34, ly + 18, 56); jtxt('집문서', x + 74, ly, { size: FS.label, color: UI.muted }); let lx = x + 74; for (const c of d.list) { const t = `${c.have >= c.n ? '✓' : '○'} ${c.t} (${Math.min(c.have, c.n)}/${c.n})`; jtxt(t, lx, ly + 34, { size: FS.label, color: c.have >= c.n ? UI.ink : UI.red }); lx += jw(t, FS.label) + 26; }
    const have = H.houseMoney(M(), d), lack = have < d.price, sub = lack ? `${yang(d.price - have)} 모자라요` : ''; const pw = money(d.price, x + 20, ly + 88, { size: FS.head, color: lack ? UI.red : UI.ink }); jtxt(sub, x + 44 + pw, ly + 90, { size: FS.label, color: UI.muted });   // 바꿔 둔 은화 · 금화와 주머니 엽전을 함께 쓴다 (12-27 아강님)
    if (seeBig) button(x + w - 330, ly + 46, 330, 72, '새 집 짓기', () => { seeBig = false; }, { fill: UI.red, dim: true });
    else button(x + w - 330, ly + 46, 330, 72, '새 집 짓기', buyHouse, { fill: UI.red, dim: lack || (!d.ok && !MT.DEV) });
  }
  function pSwap(x, y, w) {   // 객주: 엽전을 은화 · 금화로 바꾼다(도로 바꿀 수도 있다). 그림은 배 모양 은덩이 · 금덩이(원보) — 12-11에 만든 「UI_엽전_은화_금화」에서 오려 냄(12-26 아강님)
    const cw = (w - 28) / 2; [['silver', '은화', MT.SILVER], ['gold', '금화', MT.GOLD]].forEach(([k, n, u], i) => { const cx = x + i * (cw + 28), can = M().coins >= u || MT.DEV, got = M()[k] || 0, im = IMG[k === 'silver' ? 'i_silver' : 'i_goldingot']; frameBox(cx, y, cw, 400, can);
      if (im) { const s = Math.min(210 / im.width, 150 / im.height); ctx.save(); ctx.drawImage(im, cx + 40 + (210 - im.width * s) / 2, y + 66 + (150 - im.height * s) / 2, im.width * s, im.height * s); ctx.restore(); }
      brush(n, cx + 300, y + 74, { size: FS.head, align: 'left' }); jtxt(`바꿔 둔 것 ${got.toLocaleString()}냥`, cx + 300, y + 128, { size: FS.body }); jtxt(`엽전 ${u.toLocaleString()}냥 = ${n} 1냥`, cx + 300, y + 170, { size: FS.label, color: UI.muted });
      const go = (c, m) => { const q = H.swap(M(), k, c); if (q) { sfx('coinBig'); popup(m, VW() / 2, 210, { world: false, size: 40, color: '#ffe27a', life: 1.2 }); } else poor(u); }, bw = (cw - 56) / 2;
      button(cx + 20, y + 236, bw, 68, '1냥 바꾸기', () => go(1, `${n} 1냥!`), { fill: UI.red, dim: !can }); button(cx + 36 + bw, y + 236, bw, 68, '모두 바꾸기', () => go(Math.floor(M().coins / u), `모두 ${n}로!`), { fill: UI.red, dim: !can });
      button(cx + 20, y + 318, cw - 40, 64, '1냥 도로 엽전으로', () => go(-1, `엽전 ${u.toLocaleString()}냥!`), { dim: !got }); });
    jtxt('바꿔 둔 은화 · 금화는 기와집을 살 때 먼저 써요', x + w / 2, y + 438, { size: FS.body, align: 'center' });
  }
  // 장날(지침 9-7): 닷새마다. 쌀 때 사 두었다가 비쌀 때 판다. 막대 여섯은 지난 장들의 시세(오른쪽 끝이 이번 장)
  function pMarket(ks, x, y, w) {   // 쌀은 장터, 병아리 · 새끼 돼지 · 송아지는 쇠전 (12-26: 가축은 쇠전에서만). 시세 · 한도는 함께 쓴다
    const open = H.marketDay(M()), no = H.marketNo(M()), n0 = ks.length, cw = Math.min(400, (w - 16 * (n0 - 1)) / n0), x0 = x + (w - cw * n0 - 16 * (n0 - 1)) / 2, sw = E.market.swing;
    ks.forEach((k, i) => { const g = H.GOODS[k], cx = x0 + i * (cw + 16), r = H.rateAt(no, k), p = H.goodPrice(no, k), own = H.held(M(), k), n = H.canBuyN(M(), k), val = own.n * p, win = val - own.cost, c = r >= 100 ? UI.red : '#2F6FB0'; frameBox(cx, y, cw, 400, open && (n > 0 || own.n > 0));
      ctx.save(); if (!open) ctx.globalAlpha = 0.6; icon('hi_' + g.ic, cx + 58, y + 66, 88); ctx.restore(); brush(g.n, cx + 112, y + 40, { size: FS.head, align: 'left' }); money(p, cx + 112, y + 88, { size: FS.body, color: c, maxW: cw - 124 }); 
      for (let j = 0; j < 6; j++) { const q = H.rateAt(no - 5 + j, k), bw = (cw - 40 - 74) / 6, hh = 14 + 60 * (q - 100 + sw) / (2 * sw), bx = cx + 20 + j * bw; rrect(bx, y + 206 - hh, bw - 6, hh, 5, j === 5 ? c : 'rgba(42,28,18,.22)', null); }
      jtxt(`${r >= 100 ? '▲' : '▼'}${Math.abs(r - 100)}%`, cx + cw - 16, y + 180, { size: FS.label, color: c, align: 'right' });
      jtxt(own.n ? `${own.n.toLocaleString()}${g.u} 있음` : '없음', cx + cw / 2, y + 234, { size: FS.label, align: 'center', color: own.n ? UI.ink : UI.muted });
      button(cx + 14, y + 256, cw - 28, 60, n ? `${n.toLocaleString()}${g.u} 사기` : '사기', () => { const b = H.buyGood(M(), k, n); if (b) { sfx('coin'); popup(`${g.n} ${b.toLocaleString()}${g.u}!`, VW() / 2, 210, { world: false, size: 40, color: '#ffe27a', life: 1.2 }); } }, { fill: UI.red, dim: !open || !n, size: FS.label });
      button(cx + 14, y + 326, cw - 28, 60, own.n ? [{ t: `팔기 ${win >= 0 ? '+' : '−'}` }, ...coinParts(win > 0 ? MT.gain(M(), win) : Math.abs(win))] : '팔기', () => { const s = H.sellGood(M(), k); if (s) { sfx(s.got >= 0 ? 'coinBig' : 'boing'); popup(s.got >= 0 ? `+${yang(s.got)}!` : `${yang(-s.got)} 밑졌어요`, VW() / 2, 210, { world: false, size: 44, color: s.got >= 0 ? '#ffe27a' : '#ffb3a1', life: 1.4 }); } }, { dim: !open || !own.n, size: FS.label }); });
    const L = open ? `소문: 다음 장엔 ${H.GOODS[H.rumor(M())].n} 값이 오른대요` : `다음 장날은 ${H.nextMarket(M())}`; jtxt(L, x + 6, y + 438, { size: FS.body }); money(H.marketRoom(M()), x + w - 6, y + 438, { size: FS.label, color: UI.muted, align: 'right', pre: '더 살 수 있는 돈' });
  }
  // 방앗간 · 옷가게(지침 9-7): 주문 하나씩. 재료를 내면 남는 돈이 온전하고, 사서 지으면 절반
  const asked = new Set(), SHOPIC = { '메밀묵': 'i_muk', '팥시루떡': 'ic_tteok', '비단 조끼': 'o_vest', '도롱이': 'it_dorongi' };
  function pShop(only, x, y, w) {
    const cw = Math.min(720, w); [only].forEach(s => { const o = H.order(M(), s), cx = x + (w - cw) / 2, m = MT.META.mats.find(q => q.id === o.mat); frameBox(cx, y, cw, 400, o.open); brush('오늘의 주문', cx + cw / 2, y + 40, { size: FS.head });
      for (const n of [SHOPIC[o.n], m.icon]) if (!IMG[n] && !asked.has(n)) { asked.add(n); loadImg(n); }
      ctx.save(); if (!o.open) ctx.globalAlpha = 0.45; icon(m.icon, cx + cw * 0.27, y + 146, 120); jtxt('▶', cx + cw / 2, y + 146, { size: FS.head, color: UI.red, align: 'center' }); icon(SHOPIC[o.n], cx + cw * 0.73, y + 146, 140); ctx.restore();
      jtxt(`${m.name} ${o.need}개`, cx + cw * 0.27, y + 232, { size: FS.body, align: 'center', color: o.own ? UI.ink : UI.red }); jtxt(o.n, cx + cw * 0.73, y + 232, { size: FS.body, align: 'center' });
      if (!o.open) { jtxt(o.next > 1 ? `다음 주문은 ${o.next}일 뒤` : '다음 주문은 내일', cx + cw / 2, y + 340, { size: FS.body, align: 'center', color: UI.muted }); return; }
      jtxt(o.own ? '품만 내고 지어요' : `재료를 사서 지어요 · 재료가 있으면 +${yang(MT.gain(M(), o.full))}`, cx + cw / 2, y + 278, { size: FS.label, align: 'center', color: UI.muted });
      button(cx + 20, y + 310, cw - 40, 72, [{ t: '지어 주기 +' }, ...coinParts(MT.gain(M(), o.pay))], () => { const g = H.makeOrder(M(), s); sfx('coinBig'); popup(`${o.n} 완성! +${yang(g)}`, VW() / 2, 210, { world: false, size: 44, color: '#ffe27a', life: 1.4 }); }, { fill: UI.red }); });
    const l = H.lifeWeek(M()); jtxt(l.have >= l.n ? `이번 주 살림 도장을 받았어요 (모두 ${H.lifeStamps(M())}개)` : `이번 주 살림한 날 ${l.have}/${l.n}일 · 채우면 살림 도장 하나`, x + w / 2, y + 438, { size: FS.body, align: 'center' });
  }
  function pFence(x, y, w, h) {
    const lv = H.home(M()).fence, cw = (w - 48) / 4; for (let i = 1; i <= 4; i++) { const cx = x + (i - 1) * (cw + 16), next = i === lv + 1; frameBox(cx, y, cw, 400, next); const im = pic('fence' + i); if (im) { const sx = im.width * 0.2, sw = im.width * 0.6, sy = im.height * 0.55, sh = im.height * 0.45, s = (cw - 20) / sw; ctx.save(); if (i > lv + 1) ctx.globalAlpha = 0.45; ctx.drawImage(im, sx, sy, sw, sh, cx + 10, y + 60, sw * s, sh * s); ctx.restore(); }
      brush(H.FENCE_N[i], cx + cw / 2, y + 34, { size: FS.head }); jtxt(`도둑 들 확률 ${H.fenceRisk(i)}%`, cx + cw / 2, y + 250, { size: FS.label, align: 'center', color: UI.muted });
      if (i === lv && H.fenceBack(M())) sellPill(cx + cw / 2, y + 412, () => askBack(`${H.FENCE_N[i]} 팔기`, 'fence' + i, H.fenceBack(M()), H.sellFence));
      if (i <= lv) jtxt(i === lv ? '지금 담장' : '지남', cx + cw / 2, y + 340, { size: FS.body, align: 'center', color: i === lv ? UI.red : UI.muted });
      else { money(H.fencePrice(i), cx + cw / 2, y + 288, { size: FS.body, align: 'center', color: next && M().coins < H.fencePrice(i) ? UI.red : UI.ink }); if (next) button(cx + 14, y + 314, cw - 28, 68, '담장 치기', buyFence, { fill: UI.red, dim: M().coins < H.fencePrice(i) }); else button(cx + 14, y + 314, cw - 28, 68, '담장 치기', () => {}, { dim: true }); } }
  }
  function pLand(x, y, w) {
    const ks = Object.keys(SPOT).sort((a, b) => E.land[a] - E.land[b]), h = H.home(M()), cw = (w - 64) / 5; pYard(x + 4 * (cw + 16), y, cw); ks.forEach((k, i) => { const cx = x + i * (cw + 16), own = h.land[k], lack = M().coins < E.land[k]; frameBox(cx, y, cw, 400, !own && !lack); fitPic(k, cx + cw / 2, y + 250, cw - 40, 180, own ? 1 : 0.75); brush(H.LAND[k], cx + cw / 2, y + 34, { size: FS.head });
      if (own) { sellPill(cx + cw / 2, y + 412, () => askBack(`${H.LAND[k]} ${own > 1 ? '한 채 ' : ''}팔기`, k, H.landBack(M(), k), m => H.sellLand(m, k)));
        if (k !== 'garden' && own < H.barnsMax(M(), k)) { const p = H.morePrice(k), no = M().coins < p; money(p, cx + cw / 2, y + 288, { pre: `${own}채 ·`, maxW: cw - 12, size: FS.label, align: 'center', color: no ? UI.red : UI.ink }); button(cx + 14, y + 314, cw - 28, 68, '한 채 더', () => askMore(k), { fill: UI.red, dim: no }); }
        else jtxt(own > 1 ? `✓ ${own}채` : '✓ 샀어요', cx + cw / 2, y + 340, { size: FS.body, align: 'center', color: UI.red }); } else { money(E.land[k], cx + cw / 2, y + 288, { size: FS.body, align: 'center', color: lack ? UI.red : UI.ink }); button(cx + 14, y + 314, cw - 28, 68, '땅 사기', () => askLand(k), { fill: UI.red, dim: lack }); } });
  }
  function pYard(cx, y, cw) {   // 집터 넓히기 카드: 다음 단계 · 값 · 집이 모자라면 자물쇠
    const n = H.yardNext(M()), h = H.home(M()); if (H.yardBack(M())) sellPill(cx + cw / 2, y + 412, () => askBack(`${H.YARD_N[h.yard]} 팔기`, 'pen_f1', H.yardBack(M()), H.sellYard)); frameBox(cx, y, cw, 400, !!n && (M().house || 1) >= n.house && M().coins >= n.price); fitPic(n && n.lv === 3 ? 'coop_f2' : 'pen_f1', cx + cw / 2, y + 250, cw - 40, 180, n ? 0.85 : 1); brush(n ? H.YARD_N[n.lv] : H.YARD_N[h.yard], cx + cw / 2, y + 34, { size: FS.head });
    if (!n) { jtxt('✓ 넓혔어요', cx + cw / 2, y + 340, { size: FS.body, align: 'center', color: UI.red }); return; }
    if ((M().house || 1) < n.house && !MT.DEV) { fitPic('house' + n.house, cx + cw / 2, y + 300, 90, 60); lockAt(cx + cw / 2, y + 340, 26); return; }
    const lack = M().coins < n.price; money(n.price, cx + cw / 2, y + 288, { size: FS.body, align: 'center', color: lack ? UI.red : UI.ink }); button(cx + 14, y + 314, cw - 28, 68, '넓히기', askYard, { fill: UI.red, dim: lack });
  }
  // 쇠전(12-27 아강님: 단순하게): 그림 · 값 · [사기] · [팔기]만. 새끼와 다 큰 것은 [사기]를 누른 다음 고른다. 마릿수 · 칸 이름 · 장날 단추는 두지 않는다
  const ANIMALS = ['chick', 'goat', 'pig', 'cow', 'dog'], beast = (k, cx, by, mw, mh, a = 1) => { const im = pic(k + '_walk'); if (!im) return; const f = Math.floor(T * 6) % 6, aw = im.width / 3, ah = im.height / 2, z = Math.min(mw / aw, mh / ah); ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(im, (f % 3) * aw, Math.floor(f / 3) * ah, aw, ah, cx - aw * z / 2, by - ah * z, aw * z, ah * z); ctx.restore(); };
  function pAnimal(x, y, w) {
    const cw = (w - 56) / 5, day = H.marketDay(M()); ANIMALS.forEach((k, i) => { const cx = x + i * (cw + 14), mid = cx + cw / 2, dog = k === 'dog', has = dog && H.home(M()).dog, p = H.beastPrice(M(), k); ctx.save(); if (!day) { ctx.globalAlpha *= 0.42; ctx.filter = 'grayscale(1)'; } frameBox(cx, y, cw, 420, false);   // 장날이 아니면 칸째 흐리게(비활성)
      brush(dog ? '개' : H.AN[k].n, mid, y + 34, { size: FS.head }); beast(k, mid, y + 184, cw - 26, 128);
      if (has) jtxt('우리 집 지킴이', mid, y + 238, { size: FS.body, align: 'center' }); else { jtxt('오늘의 시세', mid, y + 208, { size: FS.label, align: 'center', color: UI.muted }); money(p, mid, y + 240, { size: FS.body, align: 'center', maxW: cw - 16 }); }
      if (!has) button(cx + 12, y + 266, cw - 24, 66, '사기', () => { if (!day) notDay(); else if (dog) buyDog(); else { pickK = k; sfx('pop2'); } }, { fill: UI.red, dim: !day });
      if (!dog) button(cx + 12, y + 342, cw - 24, 66, '팔기', () => { if (!day) notDay(); else if (H.count(M(), k)) askSell(k); else { popup(`팔 ${H.AN[k].n}${k === 'chick' || k === 'cow' ? k === 'cow' ? '가' : '이' : '가'} 없어요`, VW() / 2, 210, { world: false, size: 40, color: '#ffb3a1', life: 1.4 }); sfx('boing', { vol: 0.5 }); } }, { dim: !day }); ctx.restore(); });
    jtxt(`다음 장날은 ${H.nextMarket(M())}`, x + w / 2, y + 456, { size: FS.head, align: 'center', color: UI.red });
  }
  function drawPick() {   // [사기] 다음: 새끼와 다 큰 것을 나란히 놓고 고른다
    const k = pickK, w = 900, h = 520, x = (VW() - w) / 2, y = 100, no = H.roomFor(M(), k), nm = H.AN[k].n, D = H.growDays(k), day = { 14: '2주', 30: '한 달', 60: '두 달', 180: '여섯 달' }[D] || `${D}일`; ctx.fillStyle = 'rgba(25,14,6,.55)'; ctx.fillRect(0, 0, VW(), VH); tap(0, 0, VW(), VH, () => {}, true);
    dialogBox(x, y, w, h); brush(`${nm} 사기`, x + w / 2, y + 48, { size: FS.big }); closeBtn(x + w - 46, y + 46, () => { pickK = null; });
    if (no) { const [t, b, to] = { land: [`${H.LAND[H.AN[k].at]} 터가 있어야 해요`, '복덕방에서 땅 사기', 'land'], barn: ['우리가 꽉 찼어요', '복덕방에서 한 채 더 짓기', 'land'], yard: ['우리가 꽉 찼어요', '복덕방에서 집터 넓히기', 'land'], house: [`${H.HOUSE_N[H.stockOf(k).house]}부터 키울 수 있어요`, '복덕방에서 집 보기', 'house'], max: ['더는 키울 자리가 없어요'] }[no]; beast(k, x + w / 2, y + 290, 300, 190); jtxt(t, x + w / 2, y + 340, { size: FS.head, align: 'center' }); if (to) button(x + w / 2 - 220, y + 400, 440, 78, b, () => visit(to), { fill: UI.red }); return; }
    const cw = (w - 72) / 2, live = { chick: '바로 날마다 달걀을 낳아요', goat: '바로 날마다 젖을 짜요', pig: '바로 새끼를 낳아요', cow: '바로 일하고 송아지를 낳아요' }[k];
    [[H.youngName(k), H.youngPrice(M(), k), `${day} 먹이면 다 커요`, () => buyYoung(k)], [`다 큰 ${nm}`, H.beastPrice(M(), k), live, () => buyAnimal(k)]].forEach(([n, p, t, fn], i) => { const cx = x + 24 + i * (cw + 24), mid = cx + cw / 2, lack = M().coins < p; frameBox(cx, y + 92, cw, 404, false); brush(n, mid, y + 126, { size: FS.head });
      if (!i && KIDPIC[k]) fitPic(KIDPIC[k], mid, y + 290, 170, 130); else beast(k, mid, y + 290, i ? 230 : 130, i ? 140 : 96); jtxt(t, mid, y + 324, { size: FS.body, align: 'center' }); money(p, mid, y + 370, { size: FS.head, align: 'center', color: lack ? UI.red : UI.ink, maxW: cw - 30 }); button(cx + 20, y + 408, cw - 40, 72, '사기', fn, { fill: UI.red, dim: lack }); });
  }

  // ---------- 텃밭 ----------
  const span = i => { const r = ROW[i], left = unX(330), right = unX(VW() - (i === 3 ? 400 : 30)); return [Math.max(r.x0, left), Math.min(r.x1, right)]; };
  const bedX = (i, j, n = 6) => { const [a, b] = span(i); return a + (b - a) * (j + 0.5) / n; };
  let rowPop = [9, 9, 9, 9], wetT = [0, 0, 0, 0];
  function doWater(i) { if (H.bedState(M(), i) !== 'dry' || H1.q.some(q => q.tag === 'w' + i) || (H1.job && H1.job.tag === 'w' + i)) return; const [a, b] = span(i), r = ROW[i];
    go(a - 95, r.y + 34, 'act_water', 0.95, 0.5, () => { if (!H.water(M(), i)) return; sfx('gourdwater'); for (let k = 0; k < 46; k++) fx.push({ k: 'drop', x: a - 10, y: r.y - 110 * r.k, vx: R(0.2, 1) * (b - a) * 1.7, vy: R(-330, -160), t: -k * 0.006, life: R(0.5, 0.72) }); rowPop[i] = 0; if (Math.random() < 0.5) say(pick(['쑥쑥 자라라!', '물 먹고 힘내라!', '어이구, 시원하겠다!', '내 배보다 네 배가 먼저다!'])); }, 1); Object.assign(H1.q[H1.q.length - 1], { tag: 'w' + i, row: i }); }
  const busyRow = i => H1.q.some(q => q.row === i) || !!(H1.job && H1.job.row === i);   // 이미 흥부가 그 이랑으로 가고 있다
  function doPlant(i, id) { const c = H.crop(id), r = ROW[i], [a] = span(i); go(a - 95, r.y + 34, 'act_sow', 0.9, 0.55, () => { const q = H.plant(M(), i, id); if (q === 'poor') { poor(c.seed); H1.q = []; return; } if (q !== 'ok') return; sfx('leaves'); rowPop[i] = 0; dust((a + span(i)[1]) / 2, r.y, 8, 500); say(`${c.name} 씨앗 ${yang(c.seed)}어치 뿌렸소!`); }, 1); H1.q[H1.q.length - 1].row = i; }
  function doHarvest(i) { if (H.bedState(M(), i) !== 'ripe' || H1.q.some(q => q.tag === 'h' + i) || (H1.job && H1.job.tag === 'h' + i)) return; const b = H.home(M()).beds[i], r = ROW[i], [a] = span(i);
    go(a - 95, r.y + 34, 'act_harvest', 1.2, 0.3, () => { const g = H.harvest(M(), i); if (!g) return; sfx('pop2'); sfx('sack', { delay: 0.2 }); for (let j = 0; j < 6; j++) fx.push({ k: 'veg', c: b.c, x: bedX(i, j), y: r.y - 40, vx: R(-60, 60) - 160, vy: R(-560, -420), t: -j * 0.05, life: 0.85, h: 190 * r.k }); coins((a + span(i)[1]) / 2, r.y - 130, g.got); say(`${g.c.name} 팔아 ${yang(g.got)} 벌었소!`);
      const h = H.home(M()); if (g.opened) fx.push({ k: 'later', t: -1.2, life: 0.01, fn: () => { sfx('fanfare'); popup(`새 씨앗 열림! ${H.crop(g.opened).name}`, VW() / 2, 190, { world: false, size: 52, life: 2.4, vy: -10 }); } });
      if (!h.seen.market) { h.seen.market = 1; MT.save(M()); fx.push({ k: 'later', t: -1.0, life: 0.01, fn: () => play('f_market', '첫 채소를 장에 내다 팔았어요!', 'market') }); } }, 1); Object.assign(H1.q[H1.q.length - 1], { tag: 'h' + i, row: i }); }
  function rowTap(i) { if (busyRow(i)) return; const st = H.bedState(M(), i); if (st === 'dry') doWater(i); else if (st === 'ripe') doHarvest(i); else if (st === 'empty') { seedAt = i; sfx('pop2'); } else if (st === 'dead') { H.clearBed(M(), i); dust((span(i)[0] + span(i)[1]) / 2, ROW[i].y, 14, 500); sfx('shovel'); say('다음엔 물을 꼭 주겠소…'); } else say(pick(['오늘 물은 다 줬소!', '내일 또 물 주러 오겠소'])); }
  function drawField(dt) {
    const im = pic('field'), s = S(), h = H.home(M()); ctx.drawImage(im, OX(), OY(), W0 * s, H0 * s); stepMan(dt, 1500);
    const st = ROW.map((_, i) => H.bedState(M(), i));
    let manRow = ROW.findIndex(r => H1.y <= r.y + 40); if (manRow < 0) manRow = 3;
    ROW.forEach((r, i) => {
      rowPop[i] += dt; const b = h.beds[i], [a, e] = span(i); wetT[i] += ((st[i] === 'wet' ? 1 : 0) - wetT[i]) * Math.min(1, dt * 4);
      if (wetT[i] > 0.02) { ctx.save(); ctx.globalAlpha = 0.3 * wetT[i]; ctx.fillStyle = '#1d0f06'; ctx.beginPath(); ctx.ellipse(X((a + e) / 2), Y(r.y - 4), ((e - a) / 2 + 60) * s, 46 * r.k * s, 0, 0, 7); ctx.fill(); ctx.restore(); }
      if (b) { const g = H.bedStage(b), sh = pic('crop_' + b.c); if (sh) for (let j = 0; j < 6; j++) { const k = Math.min(1, Math.max(0, rowPop[i] * 3 - j * 0.18)), bob = rowPop[i] < 1.2 ? 1 + Math.sin(k * Math.PI) * 0.18 : 1, hh = 250 * sh.height / (sh.width / 4) * r.k * 0.78; cell('crop_' + b.c, g, bedX(i, j), r.y + 16, hh * bob, 1, { cols: 4, rows: 1, rot: Math.sin(T * 1.4 + j + i * 2) * 0.018, filter: b.dead ? 'sepia(1) saturate(.5) brightness(.6)' : undefined }); } }
      if (i === manRow) drawMan(230 * r.k + 30);
    });
    drawFx(dt);
    if (fm) return;
    ROW.forEach((r, i) => {   // 왼쪽 이름표: 무엇이 얼마나 자랐나
      const b = h.beds[i], c = b && H.crop(b.c), t = st[i] === 'empty' ? '빈 이랑' : st[i] === 'dead' ? '말랐어요' : st[i] === 'ripe' ? `${c.name} 거두기` : `${c.name} ${c.days - b.g}일 남음`, y = clamp(Y(r.y) - 24, 96, VH - 150), w = 178, hot = st[i] === 'ripe' || st[i] === 'dry';
      if (seedAt < 0) { pillBox(20, y, w, 46, hot ? '#FFF3C4' : UI.paper, hot ? 3 : 2); icon('hi_' + (st[i] === 'ripe' ? 'basket' : st[i] === 'dry' ? 'water' : 'seed'), 20 + 24, y + 23, 34); jtxt(t, 20 + 46, y + 24, { size: FS.label, color: st[i] === 'dead' ? UI.red : UI.ink }); tap(0, Y(r.y) - 66 * r.k - 8, VW() - (i === 3 ? 380 : 0), 92 * r.k + 8, () => rowTap(i)); } });
    if (seedAt >= 0) { drawSeeds(); return; }
    hud('마당으로', () => { view = 'yard'; fx = []; talk = null; H1.q = []; H1.job = null; H1.x = H1.tx = 1600; H1.y = H1.ty = 760; });
    const n = k => st.filter((x, i) => x === k && !busyRow(i)).length; let lab = null, fn = null, sub = null;
    if (n('ripe')) { lab = '모두 거두기'; sub = `${n('ripe')}이랑`; fn = () => st.forEach((x, i) => x === 'ripe' && doHarvest(i)); } else if (n('dry')) { lab = '모두 물 주기'; sub = `${n('dry')}이랑`; fn = () => st.forEach((x, i) => x === 'dry' && doWater(i)); } else if (n('empty')) { lab = '씨앗 고르기'; sub = `빈 이랑 ${n('empty')}`; fn = () => { seedAt = st.findIndex((x, i) => x === 'empty' && !busyRow(i)); sfx('pop2'); }; }
    if (lab) button(VW() - 24 - 330, VH - 104, 330, 80, lab, fn, { fill: UI.red, sub }); else if (!H1.q.length && !H1.job) coachLine('오늘 물은 다 줬어요. 내일 또 와요', 'ok', false, 100);
    if (MT.DEV) devBar();
  }
  function drawSeeds() {
    ctx.fillStyle = 'rgba(25,14,6,.55)'; ctx.fillRect(0, 0, VW(), VH); tap(0, 0, VW(), VH, () => {}, true);
    const w = Math.min(1180, VW() - 48), x = (VW() - w) / 2, y = 24, hh = 672, empt = ROW.map((_, i) => i).filter(i => H.bedState(M(), i) === 'empty' && !busyRow(i)); if (!empt.includes(seedAt)) { seedAt = -1; return; } dialogBox(x, y, w, hh); brush('무엇을 심을까?', x + 40, y + 48, { size: FS.big, align: 'left' }); purse(x + w - 90 - G.hudGroupW(purseItems('ic_coins', M().coins)), y + 20, ''); closeBtn(x + w - 46, y + 48, () => { seedAt = -1; });
    const cw = (w - 48 - 36) / 4, ch = 236; H.CROP_IDS.forEach((id, k) => { const c = H.crop(id), cx = x + 24 + (k % 4) * (cw + 12), cy = y + 96 + Math.floor(k / 4) * (ch + 12), open = H.cropOpen(M(), id), list = seedAll ? empt : [seedAt], cost = c.seed * list.length, lack = M().coins < c.seed; frameBox(cx, cy, cw, ch, open && !lack);
      const im = pic('crop_' + id), z = Math.min(120 / (im.width / 4), 116 / im.height); ctx.save(); if (!open) { ctx.globalAlpha = 0.35; ctx.filter = 'grayscale(1)'; } ctx.drawImage(im, im.width * 3 / 4, 0, im.width / 4, im.height, cx + 10, cy + 148 - im.height * z, im.width / 4 * z, im.height * z); ctx.restore();
      brush(c.name, cx + cw - 70, cy + 36, { size: FS.head }); jtxt(`${c.days}일`, cx + cw - 70, cy + 76, { size: FS.label, align: 'center', color: UI.muted });
      if (open) { jtxt(`씨앗 ${c.seed}냥`, cx + cw - 70, cy + 110, { size: FS.label, align: 'center', color: lack ? UI.red : UI.ink }); rrect(cx + 10, cy + 162, cw - 20, 60, 14, UI.red, UI.ink, 2); jtxt(`거두면 ${yang(MT.gain(M(), c.sell))}`, cx + cw / 2, cy + 193, { size: FS.body, align: 'center', color: '#FFFFFF' }); tap(cx, cy, cw, ch, () => { if (lack) { poor(c.seed); return; } list.slice(0, Math.max(1, Math.floor(M().coins / c.seed))).forEach(i => doPlant(i, id)); seedAt = -1; }); }
      else { const pv = H.crop(H.CROP_IDS[k - 1]), have = H.home(M()).cut[pv.id] || 0; lockAt(cx + cw / 2, cy + 190, 30); } });
    const by = y + hh - 74; [[false, '이 이랑만'], [true, `빈 이랑 모두 (${empt.length})`]].forEach(([v, t], i) => { const bw = 270, bx = x + w / 2 + (i ? 8 : -bw - 8); rrect(bx, by, bw, 54, 27, seedAll === v ? UI.ink : '#FFFFFF', UI.ink, 2); jtxt(t, bx + bw / 2, by + 28, { size: FS.label, align: 'center', color: seedAll === v ? '#FFFFFF' : UI.ink }); tap(bx, by - 6, bw, 66, () => { seedAll = v; }); });
  }

  function draw(dt) {
    T += dt; H.home(M());
    if (!loaded) { ctx.fillStyle = '#E9D3A6'; ctx.fillRect(0, 0, VW(), VH); const im = pic('house' + (M().house || 1)); if (im) { const s = 420 / im.width; ctx.drawImage(im, VW() / 2 - 210, 190, 420, im.height * s); } jtxt('마당을 펴는 중…', VW() / 2, 520, { size: FS.body, align: 'center' }); hud('마을로', () => goScene('main')); return; }
    if (fm) { drawFilm(dt); return; }
    if (panel) G.cover(IMG.hub); else if (view === 'field') drawField(dt); else if (view === 'back') drawBack(dt); else drawYard(dt);
    if (fm) return;
    if (panel) drawPanel(); if (panel === 'animal' && pickK) drawPick(); if (ask) drawAsk();
  }
  // 마을 지도 위의 흥부네 집: 지금 집 · 텃밭 · 닭장이 그대로 보인다. at(x, y)는 지도 좌표 → 화면, s는 배율
  const HUBW = [0, 250, 225, 262, 280, 285, 318];
  function drawHub(at, s) { const lv = M().house || 1, im = IMG['home/house' + lv]; if (!im) return; const w = HUBW[lv] * s, p = at(2034, 456); ctx.save(); ctx.fillStyle = 'rgba(50,30,10,.22)'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 3 * s, w * 0.48, 12 * s, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.drawImage(im, p.x - w / 2, p.y - im.height * w / im.width, w, im.height * w / im.width); }
  const busy = (at = 'home') => at === 'home' ? homeTodo().some(q => !q.soft) : at === 'mill' ? H.order(M(), 'mill').open : at === 'nolbu' ? H.order(M(), 'tailor').open : at === 'market' || at === 'cattle' ? H.marketDay(M()) : false;   // 마을 지도의 붉은 점도 제 장소에
  return { enter, draw, drawHub, busy, HUBW, dbg: { H, st: () => ({ view, panel, ask: !!ask, fm: fm && fm.key, loaded }), openPanel, openField, setSeed: i => { seedAt = i; }, play, endFilm, buyHouse, buyFence, buyLand, buyAnimal, buyYoung, askSell, pick: k => { pickK = k; }, buyDog, buyYard, buyMore, openBack, askYard, feed, collect, rowTap, skip: () => H.skipDay(M()) } };
}
