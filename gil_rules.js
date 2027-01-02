// 추석 이벤트 「길쌈 내기」 — 규칙만(그리기 없음). 화면 gil.js 와 자동 시험 tools/sim_gil.mjs 이 같은 파일을 쓴다. 2026-12-30 아강님: 길쌈은 여자들의 놀이이니 놀부 부인과 흥부 부인이 겨룬다
// 옛 「가배」: 두 편이 베를 짜 많이 짠 쪽이 이긴다. 여기서는 열 필을 먼저 짜면 이긴다. S[0] = 놀부 부인(사람), S[1] = 흥부 부인(컴퓨터)
// 손놀림: [북]과 [바디]를 번갈아. 북은 날실 사이를 가로질러 날아가고, 저쪽에 닿을 때(초록 칸) [바디], 바디가 돌아올 때(초록 칸) [북]
//  딱 맞추면 많이, 비슷하면 보통, 늦으면 조금 짠다. 초록 칸보다 먼저 누르거나 다른 단추를 누르면 실이 엉켜 잠깐 멈춘다. 늦는 것은 벌이 없다(느린 손도 끝까지 놀 수 있게)
//  이어서 여덟 번 맞추면 「신바람」: 더 많이 짠다
export const STEP = 1 / 60, GOAL = 10, NEED = 6.5, LIMIT = 110;           // NEED: 한 필에 드는 양 · LIMIT 초가 지나면 많이 짠 쪽이 이긴다
export const GOOD = .15, BEST = .065, DEAD = .1, GAIN = { best: .62, good: .55, late: .5 }, HOT = 8, HOTX = 1.12;   // DEAD: 손이 겹쳐 눌린 것은 못 본 척하는 시간
export const TANGLE = .9, BEAT = .5335, CARRY = .2;                              // BEAT: 북이 건너가는 시간 = 이벤트 노래(bgm_event)의 한 박. 화면이 박 자리를 노래에 맞춰 준다
// base 한 번에 걸리는 시간 · gain 한 번에 짜는 양 · slip 엉킬 확률(한 번마다) · pull 앞서면 늦추고 뒤지면 서두르는 정도(필 하나 차이마다) · form 그날 손이 얼마나 도는지(판마다 다르다)
// 심술꾸러기 아이들(2026-12-30 아강님: 아이들이 방해한다): 구경꾼 틈에서 뛰어나와 실타래를 채 간다. 베틀에 닿기 전에 아이를 톡 누르면 쫓고, 아이가 떨어뜨린 실로 베가 조금 늘어난다. 못 쫓으면 실이 엉킨다. 흥부 부인에게도 간다
export const KID = { first: 8, gap: [7.5, 11], run: 2.5, fast: 2, late: 7, gift: .8, stun: 1.25, foe: .5 };   // run 베틀까지 뛰는 시간 · late 이 필부터 더 자주 빠르게 · foe 흥부 부인이 쫓아낼 확률
export const LV = { easy: { base: .6, gain: .55, slip: .034, pull: .16, form: .3 }, normal: { base: .51, gain: .56, slip: .026, pull: .16, form: .3 }, hard: { base: .46, gain: .58, slip: .018, pull: .14, form: .25 } };
const ev = (G, n, d = {}) => G.ev.push({ n, ...d });
export function newGame(level = 'normal', rnd = Math.random) {
  const mk = s => ({ s, bolt: 0, part: 0, step: 0, t: 0, combo: 0, best: 0, stun: 0, n: 0, tangles: 0, act: 9 });
  return { t: 0, level, rnd, S: [mk(0), mk(1)], form: (rnd() + rnd() - 1) * LV[level].form, over: false, winner: null, ev: [], left: LIMIT, kids: [], kidIn: KID.first, kidN: 0 };
}
export const done = p => p.bolt + p.part / NEED;
// 실북이 건너가는 빠르기는 늘 같지 않다(2026-12-31 아강님): 실 넣기 → 다지기 한 짝이 두 박인 것은 그대로 두고, 그 안에서 느리게+빠르게, 빠르게+느리게로 갈린다. 그래서 노래 장단은 안 깨진다
// 처음 한 필은 고르게, 필이 늘수록 자주 · 크게 갈린다. sw: 건너가는 쪽이 한 박보다 얼마나 긴가
export const SWING = [[0, 0, 0], [1, .35, .15], [4, .5, .22], [7, .65, .27]];   // [내가 짠 필부터, 갈릴 확률, 크기]
export const span = p => BEAT * (1 + (p.step ? 1 : -1) * (p.sw || 0));
function swing(G, p) { let r = SWING[0]; for (const x of SWING) if (p.bolt >= x[0]) r = x; p.sw = G.rnd() < r[1] ? (G.rnd() < .5 ? -1 : 1) * r[2] : 0; }
// step 0: [북]을 기다림(바디가 돌아오는 중), 1: [바디]를 기다림(북이 건너가는 중)
function weave(G, p, q, how) {
  p.n++; p.act = 0; ev(G, 'weave', { p, how, k: p.step, lost: p.t - span(p) > CARRY }); p.step ^= 1; p.t = 0; if (!p.s && p.step === 1) swing(G, p); grow(G, p, q);
}
function grow(G, p, q) {
  p.part += q;
  if (p.part >= NEED && !G.over) { p.part -= NEED; p.bolt++; ev(G, 'bolt', { p }); if (p.bolt >= GOAL) { p.part = 0; end(G, p.s); } }
}
function tangle(G, p, why) { p.stun = why === 'kid' ? KID.stun : TANGLE; p.combo = 0; p.t = 0; p.tangles++; ev(G, 'tangle', { p, why }); }
function end(G, w) { G.over = true; G.winner = w; ev(G, 'over', { side: w }); }
export function press(G, k) {                                              // k 0 = 북, 1 = 바디
  const p = G.S[0]; if (G.over || p.stun > 0 || p.act < DEAD) return; const T = span(p), d = p.t - T;
  if (k !== p.step) return tangle(G, p, 'wrong'); if (d < -GOOD) return tangle(G, p, 'early');
  const a = Math.abs(d), how = a <= BEST ? 'best' : a <= GOOD || G.t < (p.grace || 0) ? 'good' : 'late'; if (how === 'late') p.combo = 0; else { p.combo++; p.best = Math.max(p.best, p.combo); if (p.combo === HOT) ev(G, 'hot', { p }); }
  weave(G, p, GAIN[how] * (p.combo >= HOT ? HOTX : 1), how); if (!G.over) p.t = d > CARRY ? 0 : d;   // 조금 이르거나 늦어도 장단은 제 박으로 간다
}
function foe(G, dt) {
  const p = G.S[1], L = LV[G.level]; if (p.stun > 0) return; const lead = done(p) - done(G.S[0]);
  if (p.T0 == null || p.fresh !== p.n) { p.fresh = p.n; p.T0 = L.base * (1 + G.form) * (.88 + G.rnd() * .24) * (1 + Math.max(-3, Math.min(3, lead)) * L.pull); p.bad = G.rnd() < L.slip; }
  if (p.t >= p.T0) { if (p.bad) { p.bad = false; tangle(G, p, 'slip'); } else weave(G, p, L.gain, 'good'); }
}
export function shoo(G, k) {                                               // 내 베틀로 오는 아이를 쫓는다. 쫓느라 박을 놓쳐도 잠깐은 봐준다(이어 맞추기가 끊기지 않게)
  if (G.over || !k || k.st !== 'run' || k.s || k.t < .2) return false; const p = G.S[0]; k.st = 'caught'; k.at = k.t / k.T; k.t = 0; p.grace = G.t + 1.1; ev(G, 'shoo', { k, p }); grow(G, p, KID.gift); return true;
}
function kids(G, dt) {
  G.kidIn -= dt; const top = Math.max(G.S[0].bolt, G.S[1].bolt), hurry = top >= KID.late; if (G.kidIn <= 0 && G.left > 5) { const n = G.kidN++, s = n === 0 ? 0 : n === 1 ? 1 : G.rnd() < .62 ? 0 : 1, k = { id: n, s, t: 0, T: hurry ? KID.fast : KID.run, st: 'run', at: 0 }; G.kids.push(k); G.kidIn = (KID.gap[0] + G.rnd() * (KID.gap[1] - KID.gap[0])) * (hurry ? .62 : 1); ev(G, 'kid', { k }); }
  for (const k of G.kids) { k.t += dt; if (k.st !== 'run' || k.t < k.T) continue; const p = G.S[k.s]; k.at = 1; k.t = 0; if (k.s && G.rnd() < KID.foe) { k.st = 'caught'; ev(G, 'shoo', { k, p }); } else { k.st = 'steal'; ev(G, 'steal', { k, p }); if (p.stun <= 0) tangle(G, p, 'kid'); } } G.kids = G.kids.filter(k => k.st === 'run' || k.t < 2.4);
}
export function step(G, dt) {
  if (G.over) return; G.t += dt; G.left -= dt; for (const p of G.S) { p.act += dt; if (p.stun > 0) { p.stun -= dt; if (p.stun <= 0) { p.stun = 0; p.t = 0; ev(G, 'free', { p }); } } else p.t += dt; }
  foe(G, dt); if (!G.over) kids(G, dt); if (G.left <= 0 && !G.over) { const [a, b] = G.S.map(done); end(G, a >= b ? 0 : 1); }
}
// 시험용 손: sd 때를 맞추는 어긋남(초) · lag 늦게 누르는 버릇(빠르기가 바뀌면 앞 박에 끌려 조금 어긋난다) · slip 다른 단추를 누를 확률
export function hand(G, h) { const p = G.S[0], kd = G.kids.find(k => !k.s && k.st === 'run'); if (kd && h.id !== kd.id) { h.id = kd.id; h.see = G.rnd() < (h.kid ?? .8) ? .8 + G.rnd() * 1 : 9; } if (kd && kd.t >= h.see) { shoo(G, kd); h.at = null; h.busy = G.t + .35; } if (G.over || p.stun > 0 || G.t < (h.busy || 0)) { h.at = null; return; } if (h.at == null || h.n !== p.n) { h.n = p.n; const g = (G.rnd() + G.rnd() + G.rnd() - 1.5) * 1.6; h.at = span(p) - (span(p) - BEAT) * (h.sd > .05 ? .3 : .15) + h.lag + g * h.sd; h.k = G.rnd() < h.slip ? 1 - p.step : p.step; } if (p.t >= h.at) { h.at = null; press(G, h.k); } }
