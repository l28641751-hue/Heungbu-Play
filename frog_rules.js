// 경칩 미니 「개구리 깨우기」 규칙 (그리기 없음, 2026-12-16 아강님: 너무 쉽다 → 얼굴을 내밀었다 쏙 들어가는 개구리를 빨리 떠낸다, 제작지침 19-52)
export const FROG = {
  time: 45, goal: 30, stars: [10, 18, 25],
  rise: 0.13, sink: 0.12, show: 0.45,            // 올라오는 · 들어가는 시간, 이만큼 나와야 떠진다
  stay: [0.8, 0.36], early: 0.8,                // 나와 있는 시간: 처음 → 끝 (early = 다 짧아지는 때, 전체 시간의 비율)
  gap: [0.85, 0.5], max: [[0, 1], [8, 2], [24, 3]], // 다음 개구리까지, 한꺼번에 나오는 수
  feint: 0.24, feintFrom: 8, feintUp: 0.3, feintStay: 0.34,   // 눈만 빼꼼 내밀고 속이기
  thunder: 11, thunderN: 5, thunderStay: 1.0,    // 천둥: 여러 마리가 놀라 한꺼번에 쑥
  lagHit: 0.24, lagMiss: 0.5,                    // 뜰채를 다시 드는 시간 (헛손질은 더 오래)
};
export function makeFrogs(spots, rnd = Math.random, T = FROG) {
  const L = { f: [], t: 0, got: 0, miss: 0, fled: 0, lag: 0, next: 0.5, th: T.thunder, last: -1, ev: [] };
  const p = () => Math.min(1, L.t / (T.time * T.early)), mix = a => a[0] + (a[1] - a[0]) * p();
  const free = () => Array.from({ length: spots }, (_, i) => i).filter(i => i !== L.last && !L.f.some(f => f.s === i));
  const add = (stay, feint = false) => { const a = free(); if (!a.length) return; const s = a[Math.floor(rnd() * a.length)]; L.last = s; L.f.push({ s, t: 0, stay, feint, up: 0, pose: rnd() < 0.3 ? 'tease' : rnd() < 0.4 ? 'sleepy' : 'awake' }); L.ev.push(['pop', s, feint]); };
  L.step = dt => {
    L.t += dt; L.lag = Math.max(0, L.lag - dt);
    L.th -= dt; if (L.th <= 0 && L.t < T.time - 2) { L.th = T.thunder; L.ev.push(['thunder']); while (L.f.filter(f => !f.hit).length < T.thunderN && free().length) { const n = L.f.length; add(T.thunderStay); L.f[n].pose = 'shock'; } L.next = T.thunderStay + 0.3; }
    for (let i = L.f.length - 1; i >= 0; i--) {
      const f = L.f[i]; if (f.hit) { L.f.splice(i, 1); continue; }
      f.t += dt; const top = f.feint ? T.feintUp : 1, end = T.rise + f.stay;
      f.up = f.t < T.rise ? top * f.t / T.rise : f.t < end ? top : top * Math.max(0, 1 - (f.t - end) / T.sink);
      if (f.t >= end + T.sink) { L.f.splice(i, 1); if (!f.feint) { L.fled++; L.ev.push(['fled', f.s]); } }
    }
    const cap = T.max.reduce((a, [at, n]) => L.t >= at ? n : a, 1);
    L.next -= dt; if (L.next <= 0 && L.f.length < cap) { const fe = L.t > T.feintFrom && rnd() < T.feint; add(fe ? T.feintStay : mix(T.stay) * (0.85 + rnd() * 0.3), fe); L.next = mix(T.gap) * (0.7 + rnd() * 0.6); }
  };
  // s = 누른 자리(없으면 -1). 돌려주는 값: 'hit' · 'miss' · 'late'(들어가는 중 · 눈만) · null(뜰채를 아직 못 듦)
  L.tap = s => { if (L.lag > 0) return null; const f = L.f.find(q => q.s === s && !q.hit); if (f && f.up >= T.show) { f.hit = true; L.got++; L.lag = T.lagHit; return 'hit'; } L.miss++; L.lag = T.lagMiss; return f ? 'late' : 'miss'; };
  L.stars = () => T.stars.filter(n => L.got >= n).length;
  L.over = () => L.got >= T.goal || L.t >= T.time;
  return L;
}
