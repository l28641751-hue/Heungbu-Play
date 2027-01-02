// 이벤트 게임의 별(2026-12-30 아강님: 점수 차에 따라 별 1 · 2 · 3개, 보상금도 다르게). 그리기 없음 — 게임과 자동 시험이 같이 쓴다
// 겨루는 놀이: 지면 0개, 이기면 점수 차로 1~3개. 상대가 없는 놀이: 이번 몫을 다 채우면 1개, 놓친 것이 적으면 2 · 3개
const band = (d, two, three) => d <= 0 ? 0 : d >= three ? 3 : d >= two ? 2 : 1;
export const STARS = {
  jang: g => g.winner === 0 ? band(g.score[0] - g.score[1], 2, 3) : 0,                                              // 넣은 골 차 1 · 2 · 3
  hen: g => g.win === g.me ? band(g.me.n - g.foe.n, 3, 5) : 0,                                                     // 열 마리 먼저: 닭 차 1~2 · 3~4 · 5부터
  yut: g => g.winner === 'me' ? band(g.pcs.foe.filter(p => p.pos !== 99).length, 2, 3) : 0,                        // 아직 못 돌아온 놀부네 말 1 · 2 · 3부터
  cha: g => g.winner !== 0 ? 0 : g.wins[1] ? 1 : g.T[0].bal >= 50 ? 3 : 2,                                        // 2:1 하나 · 2:0 둘 · 2:0에 마지막 판 버팀 힘이 절반 넘게 남으면 셋
  gil: g => { const d = g.S.map(p => p.bolt + p.part / 6.5); return g.winner === 0 ? band(d[0] - d[1], 1, 1.7) : 0; },          // 길쌈 내기 필 차이: 이김 · 한 필 남짓 · 두 필 남짓
  tug: g => g.winner !== 'me' ? 0 : g.wins.foe ? 1 : g.miss <= 3 ? 3 : 2,
  mosim: g => g.me.rank && g.me.rank <= 3 ? 4 - g.me.rank : 0,                                                    // 다섯이 겨루니 등수로: 으뜸 셋 · 둘째 둘 · 셋째 하나
};
// got 채운 수 · quota 이번 몫 · miss 놓치거나 진 수
export const soloStars = (got, quota, miss) => { if (!quota || got < quota) return 0; const k = got / (got + miss); return k >= .9 ? 3 : k >= .7 ? 2 : 1; };
