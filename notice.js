// 마을 게시판 — 게임 설명은 모두 여기 「공지」에 그림과 함께 있다 (제작지침 19-65, 2026-12-17 아강님 결정)
// 게임 화면에는 설명을 쓰지 않는다. 새 규칙 · 아이템 · 놀이가 생기면 여기에 한 장을 더한다.
// 숫자는 여기 손으로 적지 않고 숫자표(NUM) · 편(EP) · 장터 목록(MT.META)에서 읽는다 → 규칙을 고치면 공지도 저절로 맞는다.
import { NUM } from './numbers.js';
import { TUNING } from './logic.js';

// 미니게임 · 이벤트 하는 법. 여름 편부터는 편 파일(ep.js)의 cfg.coach를 그대로 쓴다
const HOW = {
  ipchun: ['빨간 점에서 시작해 획을 따라 그어요', '화면을 빠르게 두드려 대문마다 붙여요'],
  usu: ['하얀 표시가 초록 칸에 올 때 톡! 말뚝은 빠르게 두드려요', '흙 삼태기가 놀부 앞 동그라미에 들어올 때 톡!'],
  gyeongchip: ['얼굴을 쑥 내밀 때 눌러요. 눈만 빼꼼은 속임수! 천둥이 치면 한꺼번에 튀어나와요', '뿌리가 세 가닥인 보리를 봐 두었다가, 섞은 뒤에 찾아요'],
  chunbun: ['표시가 하얀 동그라미에 닿을 때 쳐요. 북은 왼쪽, 꽹과리는 가운데, 징은 오른쪽', '톡톡 눌러 소 힘을 초록 칸에 둬요. 너무 세면 소가 지쳐요'],
  cheongmyeong: ['꾹 눌러 물을 주다가 초록 칸에서 손을 떼요', '노릇할 때 눌러 뒤집고, 한 번 더 노릇할 때 꺼내요'],
  gogu: ['소금물이 초록 칸에 올 때 톡! 떠오른 쭉정이는 눌러 걷어 내요', '참새가 내려앉기 전에 눌러 쫓아요. 제비는 그대로 둬요'],
};
export const howTo = (EP, i) => { const g = i ? EP.event : EP.mini; return (g.cfg && g.cfg.coach) || (HOW[EP.id] || [])[i] || ''; };

export function makeNotice(G) {
  const { ctx, IMG, FS, UI, jtxt, jw, brush, rrect, sym, parts, partW, picBtn, iconAt, roundSym, linesOf, seqKey, MT, sfx, goScene, loadImg, won, topBar, drawTaskList, cover, epOrders, tap } = G;
  const VW = () => G.VW(), VH = 720, M = () => G.M(), EP = () => G.EP();
  let icons = 0, tab = 'notice', cur = null, page = 0, T = 0, back = 'main';

  // ---------- 그림 칸: 게임 배경 위에 실제 게임 그림을 세운다. 자리는 칸 너비 · 높이에 대한 비율 ----------
  let BX = 0, BY = 0, BW = 1, BH = 1;
  const X = k => BX + BW * k, Y = k => BY + BH * k;
  const pic = n => IMG[n] || null;
  function put(n, x, foot, h, flip = false, rot = 0) { const im = pic(n); if (!im) return; const s = BH * h / im.height; ctx.save(); ctx.translate(X(x), Y(foot)); if (flip) ctx.scale(-1, 1); ctx.rotate(rot); ctx.drawImage(im, -im.width * s / 2, -im.height * s, im.width * s, im.height * s); ctx.restore(); }
  const fit = (n, x, foot, w) => { const im = pic(n); if (im) put(n, x, foot, BW * w * im.height / im.width / BH); };   // 너비에 맞춰 세운다
  const shade = (x, foot, w) => { ctx.fillStyle = 'rgba(30,18,8,.28)'; ctx.beginPath(); ctx.ellipse(X(x), Y(foot), BW * w, BH * 0.025, 0, 0, 6.283); ctx.fill(); };
  const who = (n, x, foot, h, flip) => { shade(x, foot, h * 0.16); put(n, x, foot, h, flip); };
  const run = (k, fps = 14) => `anim/${k}_${Math.floor(T * fps) % 12}`;
  function bg(n) { const im = pic(n); if (!im) { ctx.fillStyle = '#cdb98e'; ctx.fillRect(BX, BY, BW, BH); return; } const s = Math.max(BW / im.width, BH / im.height); ctx.drawImage(im, BX + (BW - im.width * s) / 2, BY + (BH - im.height * s) * 0.8, im.width * s, im.height * s); }
  const plain = () => { ctx.fillStyle = '#E6D6B4'; ctx.fillRect(BX, BY, BW, BH); };
  const badge = (x, y, r, fn, red = false) => { const cx = X(x), cy = Y(y), R = BH * r; rrect(cx - R, cy - R + 4, R * 2, R * 2, R, 'rgba(0,0,0,.35)', null); rrect(cx - R, cy - R, R * 2, R * 2, R, red ? UI.red : UI.paper, UI.ink, 3); fn(cx, cy, R); };
  const bIcon = n => (cx, cy, R) => iconAt(n, cx, cy, R * 1.45), bSym = (k, c) => (cx, cy, R) => sym(k, cx, cy, R * 1.15, c || UI.ink);
  const chip = (list, x, y, size = 44, fill = UI.paper, color = UI.ink) => { const w = list.reduce((a, p) => a + partW(p, size), 0) + 12 * (list.length - 1) + 40, h = size + 26; rrect(X(x) - w / 2, Y(y) - h / 2, w, h, h / 2, fill, UI.ink, 2.5); parts(list, X(x) - w / 2 + 20, Y(y), { size, gap: 12, color }); };
  const workImg = () => { const a = EP().anim; return a ? (a.carry || a.work)[0] + '_0' : `seq/h_write_${Math.floor(T * 6) % 6}`; };

  // ---------- 공지: 제목 · 표지 그림 · 장마다 { t 제목, d 그림, l 줄들(글 또는 {ic,sy,t}) } 또는 { t, list 목록 } ----------
  const itemRow = it => ({ ic: it.icon, t: it.name, s: it.desc, r: [Object.entries(it.cost || {}).map(([k, v]) => ({ ic: matIcon(k), t: v }))].flat() });
  const matIcon = k => k === 'hanji' ? 'ic_hanji' : k === 'coins' ? 'f_heung' : (MT.META.mats.find(m => m.id === k) || {}).icon;
  const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
  const yang = v => won(v);
  function book() {
    const E = EP(), O = epOrders(), D = TUNING.dokkaebi, sp = TUNING.starPct, H = NUM.jipsin, EM = MT.epMeta(M().cur), C = NUM.econ;
    const items = MT.META.items.filter(i => !i.hold && !i.locked && (!i.ep || i.ep === M().cur)), mats = MT.META.mats.filter(m => !m.ep || m.ep === M().cur), sell = k => (NUM.sellPrice[k] != null ? NUM.sellPrice[k] : MT.sellPrice ? MT.sellPrice(k) : null);
    return [
      { id: 'play', n: '놀이 방법', ic: 'n_dive', p: [
        { t: '찾는다', l: ['흥부는 짚더미와 장독 뒤에 숨어요.', '삐죽 나온 엉덩이를 찾아 다가가요.', '지나가기만 해도 저절로 뒤져요.'],
          d() { bg('bg1'); put('h_butt', 0.84, 0.88, 0.36); put('s_jang', 0.68, 0.92, 0.42); who(run('nR'), 0.24, 0.94, 0.55); badge(0.86, 0.3, 0.11, bSym('find')); } },
        { t: '덮친다', l: ['도망가는 흥부에게 바짝 붙어요.', '큰 주홍 단추를 누르면 몸을 날려요.', '헛방이면 넘어지니 서두르지 마요!'],
          d() { bg('bg1'); who(run('hR', 16), 0.68, 0.92, 0.5); put(`seq/n_dive_${2 + Math.floor(T * 4) % 2}`, 0.33, 0.92, 0.46); badge(0.88, 0.22, 0.14, bIcon('n_dive'), true); } },
        { t: '일을 시킨다', l: [[{ ic: 'i_paper', t: E.work }], '화면을 빠르게 두드릴수록 일이 빨라요.', '일한 만큼 흥부 주머니에 돈이 들어와요.'],
          d() { bg('bg1'); who(workImg(), 0.36, 0.94, 0.5); who(seqKey('n_scold', T), 0.7, 0.95, 0.58); chip([{ sy: 'tap' }, { sy: 'tap' }, { sy: 'tap' }], 0.36, 0.2, 50); } },
        { t: '튀면 또 잡는다', l: ['조금 일하면 흥부가 쏙 빠져나가요.', '얼른 쫓아가 다시 덮쳐요.', '오래 쫓으면 흥부가 지쳐서 느려져요.'],
          d() { bg('bg1'); who(run('hR', 18), 0.72, 0.92, 0.5); who(run('nR', 16), 0.28, 0.94, 0.55); } },
        { t: '목표를 채운다', l: [`한 판은 마당 ${TUNING.rounds}개, 한 마당은 ${TUNING.roundSec}초예요.`, [{ ic: 'i_paper', t: `마당마다 ${O[0]}` }], '다 채우면 바로 다음 마당으로 가요.'],
          d() { bg('bg1'); ctx.fillStyle = 'rgba(30,18,8,.35)'; ctx.fillRect(BX, BY, BW, BH); O.slice(0, TUNING.rounds).forEach((o, i) => { const w = BW * 0.26, h = BH * 0.5, x = X(0.5) + (i - 1) * BW * 0.3 - w / 2, y = Y(0.25); rrect(x, y, w, h, 20, i ? UI.paper : UI.red, UI.ink, 3); const c = i ? UI.ink : '#FFFFFF'; brush(`마당 ${i + 1}`, x + w / 2, y + 48, { size: 44, color: c }); iconAt('i_paper', x + w / 2 - 34, y + h * 0.52, 62); jtxt(String(o), x + w / 2 + 12, y + h * 0.52, { size: 44, color: c }); parts([{ sy: 'clock', t: `${TUNING.roundSec}초` }], x + w / 2 - 52, y + h * 0.82, { size: 34, color: c }); }); } },
        { t: '별을 딴다', l: ['세 마당에서 채운 만큼 별을 받아요.', '별이 많을수록 흥부 주머니에 덤이 붙어요.', '밥상도 더 푸짐해져요.'],
          d() { bg('bg1'); ctx.fillStyle = 'rgba(30,18,8,.4)'; ctx.fillRect(BX, BY, BW, BH); sp.forEach((k, i) => { const y = 0.22 + i * 0.28; rrect(X(0.12), Y(y) - 48, BW * 0.76, 96, 20, UI.paper, UI.ink, 3); for (let j = 0; j < 3; j++) sym('star', X(0.2) + j * 56, Y(y), 54, j <= i ? UI.red : 'rgba(42,28,18,.22)'); jtxt(`${Math.round(k * 100)}%`, X(0.5), Y(y) + 2, { size: 40, align: 'center' }); parts([{ ic: 'f_heung', t: `+${NUM.starBonus[i + 1]}냥` }], X(0.64), Y(y), { size: 60 }); }); } },
        { t: '박을 탄다', l: ['세 마당이 끝나면 박이 나와요.', '빠르게 두드려 톱질해요.', '금은보화일지, 엽전일지, 똥물일지!'],
          d() { bg('bakscene'); [['i_gold', 0.2], ['ic_coins', 0.5], ['i_mud', 0.8]].forEach(([n, x], i) => badge(x, 0.8, 0.13, bIcon(n))); } },
      ] },
      { id: 'dok', n: '도깨비', ic: 'f_dok', p: [
        { t: '언제 나오나', l: [`나오기 ${D.soon}초 전에 화면 끝에서 수를 세요.`, '둘 이상이면 서로 다른 도깨비예요.', [{ sy: 'right', t: '첫째 · 둘째 · 셋째 마당' }]],
          d() { plain(); [['spring', '봄'], ['summer', '여름'], ['autumn', '가을'], ['winter', '겨울']].forEach(([k, n], i) => { const y = 0.14 + i * 0.24; rrect(X(0.04), Y(y) - 48, BW * 0.92, 96, 18, UI.paper, UI.ink, 2.5); brush(n, X(0.13), Y(y), { size: 44 }); NUM.dokSeason[k].count.forEach((c, j) => { const cx = X(0.34 + j * 0.24); if (!c) sym('x', cx, Y(y), 30, UI.muted); for (let q = 0; q < c; q++) iconAt('f_dok', cx + (q - (c - 1) / 2) * 50, Y(y), 54); }); }); } },
        { t: '잡히면', l: ['그 마당에서 일한 것을 다 잃어요.', '그 마당을 처음부터 다시 해요.', '앞서 끝낸 마당은 그대로예요.'],
          d() { bg('bg2'); who('d_bonk', 0.66, 0.95, 0.72); who('n_bump', 0.32, 0.95, 0.5); chip([{ ic: 'i_paper' }, { sy: 'right' }, { t: '0' }, { sy: 'retry' }], 0.34, 0.2, 46); } },
        { t: '달린다 · 뛰어넘는다', l: [`${D.chaseMax}초쯤 도망치면 도깨비가 포기해요.`, `뛰어넘으면 도깨비가 어리둥절 ${TUNING.jump.daze}초 멈춰요.`, '일하다가도 왼쪽 아래 단추로 달아나요.'],
          d() { bg('bg2'); const u = (T * 0.45) % 1; who(run('dL', 14), 0.5, 0.95, 0.5); put('n_run1', 0.2 + u * 0.6, 0.93 - Math.sin(u * 3.1416) * 0.48, 0.42); badge(0.88, 0.2, 0.11, bSym('jump')); } },
        { t: '묵을 던진다', l: ['도깨비는 메밀묵이라면 사족을 못 써요.', [{ ic: 'i_muk', t: `${D.eatTime}초 멈춤` }], `먹고 돌아간 도깨비는 ${D.cooldown}초쯤 뒤에야 와요.`],
          d() { bg('bg2'); who('d_eat', 0.66, 0.95, 0.66); who(run('nL'), 0.2, 0.95, 0.5); badge(0.88, 0.2, 0.11, bIcon('i_muk')); } },
        { t: '숨는다 · 씨름한다', l: ['짚더미 · 장독처럼 큰 것 옆에 서면 숨어요.', '붙잡히면 씨름! 빠르게 두드려 넘겨요.', '씨름은 마당마다 한 번뿐이에요.'],
          d() { bg('bg2'); put('n_run1', 0.2, 0.9, 0.46); put('s_straw', 0.24, 0.95, 0.46); who('n_run1', 0.62, 0.95, 0.5); who('d_scold', 0.82, 0.95, 0.6, true); chip([{ sy: 'tap' }, { sy: 'tap' }, { sy: 'tap' }], 0.72, 0.16, 44, UI.red, '#FFFFFF'); } },
        { t: '팥 주머니 · 부적', l: [[{ ic: 'it_pat', t: '여름부터 · 도깨비가 연기로' }], [{ ic: 'it_bujeok', t: '가을부터 · 잡혀도 이어서' }], `재료는 봄부터 모아요. 한 판에 ${NUM.dokRule.carry}개씩 들고 가요.`],
          d() { bg('bg2'); who('d_laugh', 0.5, 0.95, 0.6); badge(0.2, 0.4, 0.17, bIcon('it_pat')); badge(0.8, 0.4, 0.17, bIcon('it_bujeok')); } },
      ] },
      { id: 'btn', n: '단추', ic: null, sy: 'tap', p: [
        { t: '왼손', l: ['화면 왼쪽을 누른 채 밀면 달려요.', '위아래로도 움직여요.', '땅에 떨어진 것은 지나가면 주워요.'],
          d() { bg('bg1'); who(run('nR'), 0.6, 0.94, 0.55); const cx = X(0.2), cy = Y(0.7), r = BH * 0.16, a = Math.sin(T * 1.6) * 0.5; rrect(cx - r, cy - r, r * 2, r * 2, r, 'rgba(255,255,255,.35)', UI.paper, 4); rrect(cx + a * r - r * 0.45, cy - r * 0.45, r * 0.9, r * 0.9, r * 0.45, UI.paper, UI.ink, 3); sym('arrL', cx - r - 26, cy, 34, '#FFFFFF'); sym('right', cx + r + 26, cy, 34, '#FFFFFF'); } },
        { t: '오른손', l: [[{ ic: 'n_dive', t: '덮치기' }, { sy: 'jump', t: '뛰기' }], [{ ic: 'i_muk', t: '묵' }, { ic: 'it_pat', t: '팥' }, { ic: 'it_bujeok', t: '부적' }], '도깨비나 흥부를 바로 눌러도 돼요.'],
          d() { bg('bg1'); const A = [0.72, 0.72], at = (deg, r) => [A[0] + Math.cos(deg * Math.PI / 180) * r * BH / BW, A[1] + Math.sin(deg * Math.PI / 180) * r]; badge(A[0], A[1], 0.2, bIcon('n_dive'), true); [[178, bSym('jump')], [213, bIcon('i_muk')], [248, bIcon('it_pat')], [283, bIcon('it_bujeok')]].forEach(([g, f]) => { const [x, y] = at(g, 0.46); badge(x, y, 0.115, f); }); } },
        { t: 'PC 글쇠', l: [[{ sy: 'arrL' }, { sy: 'right', t: '달리기' }], 'J 덮치기 · K 묵 · 스페이스 뛰기', '1 보따리 · Esc 멈춤'],
          d() { bg('bg1'); ctx.fillStyle = 'rgba(30,18,8,.4)'; ctx.fillRect(BX, BY, BW, BH); [['J', 'n_dive', null, 0.22], ['K', 'i_muk', null, 0.5], ['스페이스', null, 'jump', 0.78]].forEach(([k, ic, sy, x]) => { const w = Math.max(96, jw(k, 36) + 44); rrect(X(x) - w / 2, Y(0.62), w, 84, 14, UI.paper, UI.ink, 3); jtxt(k, X(x), Y(0.62) + 43, { size: 36, align: 'center' }); badge(x, 0.36, 0.13, ic ? bIcon(ic) : bSym(sy)); }); } },
      ] },
      { id: 'item', n: '아이템', ic: 'it_ggul', p: [
        { t: '구해서 들고 간다', l: ['주운 재료로 장터에서 만들어요.', '놀부 돈으로 바로 살 수도 있어요.', `판마다 보따리에 ${NUM.bagSlots}가지를 담아 가요.`],
          d() { bg('bg1'); ctx.fillStyle = 'rgba(30,18,8,.3)'; ctx.fillRect(BX, BY, BW, BH); badge(0.16, 0.5, 0.17, bIcon('m_memil')); sym('right', X(0.33), Y(0.5), 56, '#FFFFFF'); badge(0.5, 0.5, 0.17, bIcon('it_ggul')); sym('right', X(0.67), Y(0.5), 56, '#FFFFFF'); who(run('nR'), 0.84, 0.82, 0.55); chip([{ ic: 'f_nolbu', t: yang(NUM.itemPrice.ggultteok) }], 0.5, 0.84, 40); } },
        ...chunk(items, 6).map((L, i, a) => ({ t: a.length > 1 ? `아이템 ${i + 1}/${a.length}` : '아이템', list: L.map(itemRow) })),
        { t: '메밀묵 · 황금 박씨', list: MT.META.extraCraft.map(itemRow) },
      ] },
      { id: 'mat', n: '줍기와 팔기', ic: 'm_jip', p: [
        { t: '주워서 판다', l: ['땅에서 반짝이는 것은 지나가며 주워요.', '짚더미와 장독에서도 나와요.', '장터에 팔면 놀부 주머니에 들어가요.'],
          d() { bg('bg1'); who(run('nR'), 0.22, 0.94, 0.55); [['m_jip', 0.46], ['m_memil', 0.62], ['m_dotori', 0.77], ['i_coin', 0.9]].forEach(([n, x], i) => put(n, x, 0.93 - Math.abs(Math.sin(T * 2 + i)) * 0.04, 0.17)); chip([{ sy: 'right' }, { ic: 'i_coin' }, { ic: 'f_nolbu' }], 0.64, 0.24, 52); } },
        ...chunk(mats, 8).map((L, i, a) => ({ t: a.length > 1 ? `재료 ${i + 1}/${a.length}` : '재료', list: L.map(m => ({ ic: m.icon, t: m.name, s: m.where, r: sell(m.id) ? [{ ic: 'i_coin', t: yang(sell(m.id)) }] : [] })) })),
      ] },
      { id: 'money', n: '돈과 짚신', ic: 'i_coin', p: [
        { t: '주머니는 둘', l: [[{ ic: 'f_heung', t: '일해서 번 돈 · 집과 가축' }], [{ ic: 'f_nolbu', t: '주운 돈 · 판 돈 · 아이템' }], [{ ic: 'i_coin', t: '100닢 = 1냥 = 한 끼' }]],
          d() { bg('bg1'); who(seqKey('h_cheer', T), 0.28, 0.94, 0.5); who(seqKey('n_coins', T), 0.7, 0.95, 0.6); } },
        { t: '짚신을 신어야 일을 시킨다', l: [[{ ic: 'it_jipsin', t: `본게임 한 판에 ${H.perPlay}켤레` }], `아침 ${H.giftHour}시마다 ${H.daily}켤레와 엽전 ${H.dailyCoin}냥을 받아요.`, `${H.hold}켤레까지 모아요. 장터에서 짚 ${H.straw}개로 삼아요.`],
          d() { bg('bg1'); who(seqKey('n_cheer', T), 0.34, 0.95, 0.6); put('it_jipsin', 0.7, 0.78, 0.36); } },
        { t: `절기날에는 ${C.termMult}배`, l: ['진짜 절기날에 그 절기를 하면', [{ sy: 'sun' }, { ic: 'f_heung', t: `×${C.termMult}` }], '그날 첫 판을 마치면 잔치 상도 받아요!'],
          d() { bg('bg1'); who(seqKey('h_cheer', T), 0.3, 0.94, 0.48); who(seqKey('n_cheer', T), 0.66, 0.95, 0.58); sym('sun', X(0.86), Y(0.2), 110, '#FFD25A'); } },
      ] },
      { id: 'ep', n: `${E.name} 놀이`, ic: 'a_paengi', p: [
        { t: E.mini.name, l: [howTo(E, 0), E.mini.mats.map(([k, , ic]) => ({ ic, t: `${EM.need[k]}` })), '재료는 본게임에서 모아요.'],
          d() { bg('minibg'); if (IMG.a_w_0) { const f = Math.floor(T * 6) % 6; who(`a_w_${f}`, EP().mini.kind === 'swing' ? 0.3 : 0.32, 0.95, 0.62); if (IMG.n_w_0) who(`n_w_${f}`, 0.78, 0.96, 0.6); } badge(0.14, 0.2, 0.13, bIcon('a_paengi')); } },   // 여름부터: 놀이 화면과 같은 1초 6컷 동작
        { t: E.event.name, l: [howTo(E, 1), [{ ic: 'i_gourd', t: `${E.event.goal}${E.event.unit}` }], `${C.eventOpenDays}일 안에 다 채우면 돼요.`],
          d() { bg(IMG.evbg ? 'evbg' : 'bg2'); const f = Math.floor(T * 6) % 6, k = IMG.e_w_0 ? 'e_w' : IMG.a_w_0 && E.event.kind !== 'smash' ? 'a_w' : null; if (E.event.kind === 'smash' && IMG.ss_tug_0) put(`ss_tug_${f}`, 0.5, 0.95, 0.62); else if (k) { who(`${k}_${f}`, 0.36, 0.95, 0.6); if (IMG.n_w_0) who(`n_w_${f}`, 0.78, 0.96, 0.6); } else { who(seqKey('h_cheer', T), 0.4, 0.95, 0.42); who(seqKey('n_cheer', T + 0.3), 0.64, 0.96, 0.5); } badge(0.14, 0.2, 0.13, bIcon('i_gourd')); } },
        { t: '다음 절기를 연다', l: ['세 놀이에서 별을 하나 이상 따면 열려요.', '마친 절기도 다시 해서 돈을 벌어요.', '별은 가장 잘한 판으로 남아요.'],
          d() { bg(E.card && IMG[E.card] ? E.card : 'bg1'); ctx.fillStyle = 'rgba(30,18,8,.35)'; ctx.fillRect(BX, BY, BW, BH); [['n_dive', 0.14], ['a_paengi', 0.36], ['i_gourd', 0.58]].forEach(([n, x]) => { badge(x, 0.5, 0.15, bIcon(n)); sym('ok', X(x) + BH * 0.12, Y(0.36), 44, '#FFE27A'); }); sym('right', X(0.74), Y(0.5), 56, '#FFFFFF'); badge(0.88, 0.5, 0.15, bSym('plus')); } },
      ] },
      { id: 'home', n: '흥부네 집', ic: 'home/hi_hut', imgs: ['home/yard', 'home/house1', 'home/house3', 'home/house6', 'home/fence2', 'home/garden', 'home/coop', 'home/coop_f1', 'home/coop_f2', 'home/barn', 'home/hi_hut', 'home/hi_deed', 'home/hi_wall', 'home/hi_water', 'home/hi_seed', 'home/hi_grain', 'home/hi_egg', 'home/hi_milk', 'home/hi_chicks', 'home/hi_piglet', 'home/hi_calf', 'home/crop_mu', 'home/crop_insam'], p: [
        { t: '집을 넓힌다', l: [[{ ic: 'i_coin', t: '흥부 돈' }, { ic: 'home/hi_deed', t: '집문서' }], '복덕방에서 집문서를 보고 사요.', '기와집 값은 주머니 돈에서 바로 내고, 살림 도장도 들어요.', [{ ic: 'f_heung', t: `집마다 게임 벌이 ×${C.gameGrow}` }]],
          d() { bg('home/yard'); fit('home/house1', 0.17, 0.8, 0.24); fit('home/house3', 0.48, 0.8, 0.26); fit('home/house6', 0.81, 0.8, 0.32); sym('right', X(0.32), Y(0.36), 56, UI.red); sym('right', X(0.63), Y(0.36), 56, UI.red); } },
        { t: '텃밭을 가꾼다', l: [[{ ic: 'home/hi_seed', t: '심고' }, { ic: 'home/hi_water', t: '날마다 물 주고' }], `물을 ${C.cropDry}일 거르면 시들어요.`, '비싼 씨앗은 오래 걸리고 비싸게 팔려요.'],
          d() { bg('home/yard'); put('home/garden', 0.5, 0.92, 0.5); badge(0.2, 0.24, 0.13, bIcon('home/hi_seed')); badge(0.5, 0.24, 0.13, bIcon('home/hi_water')); badge(0.8, 0.24, 0.13, bIcon('i_coin')); sym('right', X(0.35), Y(0.24), 44, UI.ink); sym('right', X(0.65), Y(0.24), 44, UI.ink); } },
        { t: '가축을 키운다', l: [`새끼부터 기르면 몇 배! 닭 ${C.raise['닭'][0]}일, 염소 ${C.raise['염소'][0]}일, 돼지 ${C.raise['돼지'][0]}일, 소 ${C.raise['소'][0]}일`, '먹이를 준 날만 자라요. 쇠전에서 사고팔아요.', [{ ic: 'home/hi_egg', t: '날마다' }, { ic: 'home/hi_milk', t: '날마다' }], [{ ic: 'home/hi_piglet', t: `${C.stock['돼지'][2][0]}일` }, { ic: 'home/hi_calf', t: `${C.stock['소'][2][0]}일` }]],
          d() { bg('home/yard'); put('home/coop', 0.27, 0.92, 0.5); put('home/barn', 0.71, 0.94, 0.58); badge(0.5, 0.2, 0.12, bIcon('home/hi_grain')); } },
        { t: '장날에 사고판다', l: [`${C.market.every}일마다 장이 서요. 쌀은 장터, 가축은 쇠전!`, [{ ic: 'home/hi_grain', t: '쌀 때 사서' }, { sy: 'right' }, { ic: 'i_coin', t: '비쌀 때' }], '다음 장 소문은 틀릴 때도 있어요.'],
          d() { bg('home/yard'); [['home/hi_grain', 0.18, 0.62], ['home/hi_chicks', 0.4, 0.4], ['home/hi_piglet', 0.62, 0.66], ['home/hi_calf', 0.84, 0.34]].forEach(([n, x, y]) => { badge(x, y, 0.13, bIcon(n)); }); } },
        { t: '떡 · 묵 · 옷 주문', l: ['물레방아에서 떡과 묵, 놀부네에서 옷을 지어 줘요.', '재료를 사서 지으면 남는 돈이 줄어요.', `한 주에 ${C.lifeDays}일 살림하면 살림 도장 하나!`],
          d() { bg('home/yard'); [['m_memil', 'i_muk', 0.32], ['m_silk', 'o_vest', 0.7]].forEach(([a, b, y]) => { badge(0.26, y, 0.14, bIcon(a)); sym('right', X(0.5), Y(y), 56, UI.red); badge(0.74, y, 0.14, bIcon(b)); }); } },
        { t: '우리가 차면 넓힌다', l: [`마당에서는 ${C.stock['닭'][3]}마리씩 놀고 나머지는 우리에 들어가요.`, `우리 안 가축은 ${Math.round(C.insideYield * 100)}%만 벌어요.`, [{ ic: 'home/hi_hut', t: '기와집부터' }, { ic: 'home/hi_wall', t: '집터 넓히기' }]],
          d() { bg('home/yard'); put('home/coop', 0.18, 0.92, 0.3); put('home/coop_f1', 0.5, 0.92, 0.3); put('home/coop_f2', 0.82, 0.92, 0.3); sym('right', X(0.34), Y(0.5), 44, UI.red); sym('right', X(0.66), Y(0.5), 44, UI.red); } },
      ] },
    ];
  }
  let B = null, Bkey = ''; const all = () => { const k = M().cur + MT.META.items.length; if (Bkey !== k) { B = book(); Bkey = k; } return B; };
  const seen = () => M().noticeSeen || (M().noticeSeen = {}), keyOf = b => b.id === 'ep' ? 'ep_' + M().cur : b.id;
  const unread = () => all().some(b => !seen()[keyOf(b)]);

  // ---------- 나무 게시판 ----------
  function wood(x, y, w, h) {
    rrect(x - 14, y - 8, w + 28, h + 22, 18, 'rgba(0,0,0,.4)', null); rrect(x - 14, y - 14, w + 28, h + 28, 18, '#5A3519', '#2A1608', 4); rrect(x, y, w, h, 10, '#A87443', '#3B2110', 3);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip(); const n = 6; for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? 'rgba(70,38,14,.16)' : 'rgba(255,220,160,.08)'; ctx.fillRect(x, y + h * i / n, w, h / n); ctx.fillStyle = 'rgba(50,26,10,.4)'; ctx.fillRect(x, y + h * i / n, w, 2); } ctx.restore();
  }
  const pin = (x, y) => { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + 2, y + 4, 10, 0, 6.283); ctx.fill(); ctx.fillStyle = UI.red; ctx.beginPath(); ctx.arc(x, y, 10, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(x - 3, y - 3, 3, 0, 6.283); ctx.fill(); };
  const base = () => { cover(IMG.hub); ctx.fillStyle = 'rgba(25,14,6,.62)'; ctx.fillRect(0, 0, VW(), VH); };
  function leave() { if (back === 'game') goScene('game'); else goScene(back); back = 'main'; }
  function drawBoard(dt) {
    T += dt; if (!icons) { icons = 1; for (const b of all()) if (b.ic && !IMG[b.ic]) loadImg(b.ic); } base(); topBar('마을 게시판', back === 'game' ? null : back, leave);
    const x = 46, y = 176, w = VW() - 92, h = 510; wood(x, y, w, h);
    [['notice', '공지', { sy: 'info' }], ['task', '일감', { sy: 'list' }]].forEach(([id, n, s], i) => { picBtn(46 + i * 182, 94, 170, 60, [s, { t: n }], () => { tab = id; sfx('pop2'); }, { fill: tab === id ? UI.red : UI.paper }); if (id === 'notice' && unread()) { ctx.beginPath(); ctx.arc(46 + 164, 98, 9, 0, 6.283); ctx.fillStyle = UI.red; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#FFFFFF'; ctx.stroke(); } });
    if (tab === 'task') { drawTaskList(x + 24, y + 18, w - 48, h - 36); return; }
    const L = all(), cols = 4, rows = Math.ceil(L.length / cols), cw = (w - 40) / cols, ch = (h - 30) / rows;
    L.forEach((b, i) => { const row = Math.floor(i / cols), inRow = Math.min(cols, L.length - row * cols), cx = x + w / 2 + (i % cols - (inRow - 1) / 2) * cw, cy = y + 18 + ch * (row + 0.5), pw = cw - 34, ph = ch - 30;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate([-0.016, 0.012, -0.008, 0.018, 0.014, -0.014, 0.01][i % 7]);
      rrect(-pw / 2 + 4, -ph / 2 + 7, pw, ph, 5, 'rgba(0,0,0,.35)', null); rrect(-pw / 2, -ph / 2, pw, ph, 5, UI.paper, 'rgba(42,28,18,.55)', 2);
      if (b.ic) iconAt(b.ic, 0, -ph * 0.1, ph * 0.56); else sym(b.sy, 0, -ph * 0.08, ph * 0.46); brush(b.n, 0, ph / 2 - 34, { size: 40 }); pin(0, -ph / 2 + 10);
      if (!seen()[keyOf(b)]) { ctx.beginPath(); ctx.arc(pw / 2 - 18, -ph / 2 + 20, 10, 0, 6.283); ctx.fillStyle = UI.red; ctx.fill(); } ctx.restore();
      tap({ x: cx - pw / 2, y: cy - ph / 2, w: pw, h: ph, onTap: () => open(i) }); });
  }
  function open(i) { cur = i; page = 0; const b = all()[i]; seen()[keyOf(b)] = 1; MT.save(M()); for (const n of b.imgs || []) if (!IMG[n]) loadImg(n); sfx('pop2'); goScene('notice'); }
  function turn(d) { const b = all()[cur], n = page + d; if (n < 0) return; if (n >= b.p.length) { goScene('board'); sfx('pop2'); return; } page = n; sfx('pop2'); }
  function drawNotice(dt) {
    T += dt; base(); const b = all()[cur], P = b.p[page], x = 40, y = 24, w = VW() - 80, h = 672;
    rrect(x + 4, y + 8, w, h, 10, 'rgba(0,0,0,.4)', null); rrect(x, y, w, h, 10, UI.paper, UI.ink, 3); pin(VW() / 2, y + 14);
    tap({ x, y, w, h, onTap: () => {} });
    iconAtOr(b, x + 56, y + 52); brush(b.n, x + 96, y + 54, { size: 44, align: 'left' });
    if (P.list) {
      brush(P.t, VW() / 2, y + 62, { size: 46 });
      const cols = 2, rows = Math.max(3, Math.ceil(P.list.length / cols)), cw = (w - 60) / cols, ch = Math.min(150, (h - 210) / rows);
      P.list.forEach((r, i) => { const rx = x + 24 + (i % cols) * (cw + 12), ry = y + 108 + Math.floor(i / cols) * ch; rrect(rx, ry, cw, ch - 12, 14, '#FFF9E8', 'rgba(42,28,18,.35)', 2); iconAt(r.ic, rx + 62, ry + (ch - 12) / 2, Math.min(92, ch - 30));
        const rw = (r.r || []).reduce((a, p) => a + partW(p, 38) + 10, 0), tw = cw - 136 - rw - 18, two = linesOf(r.s, tw, FS.label, 2), H = ch - 12; jtxt(r.t, rx + 122, ry + H / 2 - (two.length > 1 ? 34 : 18), { size: FS.body }); two.forEach((t, k) => jtxt(t, rx + 122, ry + H / 2 + (two.length > 1 ? 2 : 20) + k * 30, { size: FS.label, color: UI.muted }));
        if (rw) parts(r.r, rx + cw - rw - 8, ry + H / 2, { size: 38, gap: 10 }); });
    } else {
      BX = x + 24; BY = y + 100; BW = Math.round((w - 72) * 0.57); BH = h - 208;
      ctx.save(); ctx.beginPath(); ctx.roundRect(BX, BY, BW, BH, 16); ctx.clip(); P.d(); ctx.restore(); ctx.beginPath(); ctx.roundRect(BX, BY, BW, BH, 16); ctx.lineWidth = 3; ctx.strokeStyle = UI.ink; ctx.stroke();
      const tx = BX + BW + 34, tw = x + w - 24 - tx; let ty = BY + 44; for (const t of linesOf(P.t, tw, 52, 2)) { brush(t, tx, ty, { size: 54, align: 'left', color: UI.red }); ty += 58; } ty += 22;
      for (const l of P.l) { if (Array.isArray(l)) { let size = 64; while (size > 40 && l.reduce((a, p) => a + partW(p, size) + 20, -20) > tw) size -= 4; parts(l, tx, ty + 14, { size, gap: 20 }); ty += 92; } else { const L = linesOf(l, tw, 34, 4); L.forEach((t, k) => jtxt(t, tx, ty + k * 44, { size: 34 })); ty += L.length * 44 + 30; } }
    }
    // 아래: ◀ · 몇째 장 · ▶ / 오른쪽 위: 게시판으로
    const by = y + h - 84, n = b.p.length; if (page > 0) picBtn(x + 24, by, 150, 64, [{ sy: 'left' }], () => turn(-1));
    picBtn(x + w - 174, by, 150, 64, [{ sy: page < n - 1 ? 'play' : 'ok' }], () => turn(1), { fill: UI.red });
    for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(VW() / 2 + (i - (n - 1) / 2) * 32, by + 32, i === page ? 10 : 7, 0, 6.283); ctx.fillStyle = i === page ? UI.red : 'rgba(42,28,18,.3)'; ctx.fill(); }
    roundSym(x + w - 46, y + 48, 'x', () => { goScene('board'); });
  }
  const iconAtOr = (b, x, y) => b.ic ? iconAt(b.ic, x, y, 60) : sym(b.sy, x, y, 50);
  return { drawBoard, drawNotice, unread, enter(from = 'main', t = 'notice') { back = from; tab = t; goScene('board'); }, open, turn, pages: () => all().map(b => [b.id, b.p.length]), tabTo: t => { tab = t; } };
}
