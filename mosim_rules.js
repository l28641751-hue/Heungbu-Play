// 모내기 경쟁 시험판 — 규칙만(그리기 없음). 브라우저와 node 시뮬레이션이 같은 파일을 쓴다.
export const N = 64;              // 한 고랑에 심을 모(포기)
export const LV = { easy: 1.27, normal: 1.1, hard: 0.98 };   // 상대가 마치는 시간에 곱한다

// 경쟁자 넷: T = 넘어지지 않을 때 다 심는 시간(초), fall = 넘어지는 때(진행 비율), rest = 한눈파는 때
const FOES = [
  { id: 'gran', name: '할머니', T: 30, wob: 0.03, fall: [], rest: [] },
  { id: 'big', name: '힘센 총각', T: 25, wob: 0.25, fall: [0.3, 0.62, 0.88], rest: [] },
  { id: 'clum', name: '덜렁이', T: 29.5, wob: 1, fall: [0.55], rest: [] },
  { id: 'kid', name: '꼬마', T: 30, wob: 0.4, fall: [], rest: [0.35, 0.7] },
];

export function newGame(level = 'normal', rnd = Math.random) {
  const men = FOES.map(f => {
    const v = (0.97 + rnd() * 0.08) * LV[level];
    return { ...f, T: f.T * v, fall: f.fall.map(k => k + (rnd() - .5) * .08), rest: f.rest.map(k => k + (rnd() - .5) * .1), done: 0, state: 'work', st: 0, next: 0.3 + rnd() * .3, act: 9, clumps: [], rank: 0, end: 0 };
  });
  men.push({ id: 'me', name: '흥부', wob: 0, done: 0, state: 'work', st: 0, act: 9, clumps: [], rank: 0, end: 0, tilt: 0, combo: 0, best: 0, falls: 0, good: 0, taps: 0 });
  return { t: 0, beat: 0, beatN: 0, beatLen: 0.62, hit: -1, men, me: men[4], ranks: 0, over: false, ev: [], rnd };
}
const ev = (G, n, d = {}) => G.ev.push({ n, ...d });

function plant(G, m, off) {            // 한 포기 심기. off = 비뚤어진 정도(-1~1)
  const i = m.clumps.length;
  m.clumps.push({ i, off, tilt: off * 0.5 + (G.rnd() - .5) * .12, t: G.t });
  m.done = m.clumps.length; m.act = 0;
  if (m.done >= N && !m.rank) { m.rank = ++G.ranks; m.state = 'end'; m.st = 0; m.end = G.t; ev(G, 'finish', { m }); if (m === G.me) G.over = true; }
}
function tumble(G, m, dur) { m.state = 'fall'; m.st = 0; m.dur = dur; ev(G, 'fall', { m }); }

export function step(G, dt) {
  if (G.over) { for (const m of G.men) { m.st += dt; m.act += dt; } G.t += dt; return; }
  G.t += dt;
  // 장단: 흥부가 끝에 가까울수록 빨라진다
  G.beat += dt;
  G.beatLen = 0.62 - 0.14 * Math.min(1, G.me.done / N);
  if (G.beat >= G.beatLen) { G.beat -= G.beatLen; G.beatN++; ev(G, 'beat', { k: G.beatN }); if (G.me.state === 'work' && G.hit < G.beatN - 2 && G.me.combo) G.me.combo = 0; }
  for (const m of G.men) {
    m.st += dt; m.act += dt;
    if (m.state === 'fall' && m.st > m.dur) { m.state = 'work'; m.st = 0; if (m === G.me) m.tilt = 0; else m.next = 0.1; }
    if (m === G.me) { if (m.state === 'work') m.tilt = Math.max(0, m.tilt - dt * 0.22); continue; }
    if (m.state === 'rest' && m.st > m.dur) { m.state = 'work'; m.st = 0; }
    if (m.state !== 'work') continue;
    const k = m.done / N;
    if (m.fall.length && k > m.fall[0]) { m.fall.shift(); tumble(G, m, 2.3); continue; }
    if (m.rest.length && k > m.rest[0]) { m.rest.shift(); m.state = 'rest'; m.st = 0; m.dur = 1.9; ev(G, 'rest', { m }); continue; }
    m.next -= dt;
    if (m.next <= 0) { m.next += m.T / N; plant(G, m, m.id === 'clum' ? Math.sin(m.done * 0.33) : (G.rnd() - .5) * 2 * m.wob); }
  }
  if (G.ranks >= 4 && !G.me.rank) { G.me.rank = 5; G.me.state = 'end'; G.me.st = 0; G.me.end = G.t; G.over = true; ev(G, 'finish', { m: G.me, late: true }); }
}

export const WIN = 0.16;   // 장단에 맞은 것으로 보는 폭(초)
export function tap(G) {
  const m = G.me; if (G.over || m.state !== 'work') return;
  m.taps++; const quick = G.t - (m.lastTap ?? -9) < 0.3; m.lastTap = G.t;
  const near = G.beat < G.beatLen / 2 ? G.beatN : G.beatN + 1, d = G.beat < G.beatLen / 2 ? G.beat : G.beat - G.beatLen;
  if (Math.abs(d) <= WIN && G.hit !== near && !(quick && m.combo === 0 && m.tilt > 0.3)) {
    G.hit = near; m.combo++; m.best = Math.max(m.best, m.combo); m.good++; m.tilt = Math.max(0, m.tilt - 0.22);
    plant(G, m, 0); ev(G, 'good', { c: m.combo });
    if (m.combo >= 5 && m.combo % 2 && !G.over) plant(G, m, 0);      // 다섯 번 이어 맞으면 두 박에 한 번은 두 포기씩
  } else {
    m.combo = 0; m.tilt += quick ? 0.34 : 0.26; if (!quick) plant(G, m, (G.rnd() < .5 ? -1 : 1) * (0.5 + G.rnd() * .5));   // 마구 누르면 심기지 않고 휘청거리기만 한다
    ev(G, 'bad', { early: d < 0 });
    if (m.tilt >= 1 && !G.over) { m.falls++; m.tilt = 1; const lost = Math.min(3, m.clumps.length); m.clumps.length -= lost; m.done = m.clumps.length; tumble(G, m, 2.1); ev(G, 'lost', { k: lost });  }   // 넘어지면 방금 심은 모 셋이 떠내려간다
  }
}
