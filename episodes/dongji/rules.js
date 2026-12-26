// 26편 동지 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 겨울 여섯 편, 제작지침 19-70)
// 본게임: 흥부를 잡은 자리에서 팥 삶기(두드리기, 입춘 틀). 겨울 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'winter',
  test: { work: '마친 팥', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["juggeok", "hwatbul"]} },
  lab: { season: '26편 동지', work: { key: 'fixed', name: '마친 팥', unit: '되' }, itemer: { bag: ['juggeok'], name: '큰 주걱' }, over: {} },
  tune(T) {
    T.orders = [7, 7, 7];   // 제자리 일감(입춘 틀): 마당마다 같은 수(19-43)
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 18, split: { patalw: 0.6, saealsim: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { jwiui: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 160 };
    T.work.tapsPerSheet = [7, 7, 8];
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '팥 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'bloom', name: '팥이 풍년인 날', desc: '마당 팥알이 두 배', f: T => { T.herb.n = T.herb.n.map(r => r.map(v => v * 2)); } },
    { id: 'plain', name: '조용한 동지', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "동지(冬至)는 어떤 날일까?", a: ["밤이 가장 긴 날", "낮이 가장 긴 날", "밤낮이 같은 날"], ok: 0, tip: "동지 — 일 년 중 밤이 가장 길다" },
    { q: "豆 는 무슨 뜻일까?", a: ["쌀", "콩", "보리"], ok: 1, tip: "豆(콩 두) — 팥과 콩" },
    { q: "동지에 먹는 대표 음식은?", a: ["팥죽", "송편", "화전"], ok: 0, tip: "붉은 팥죽" },
    { q: "팥죽 속 동그란 찹쌀 알갱이는?", a: ["새알심", "옹심이 없음", "고명"], ok: 0, tip: "새알심" },
    { q: "동지 팥죽을 대문에 뿌린 까닭은?", a: ["나쁜 기운을 쫓으려고", "새를 부르려고", "눈을 녹이려고"], ok: 0, tip: "붉은색이 귀신을 쫓는다고 믿었다" },
    { q: "동지는 양력으로 언제쯤일까?", a: ["12월 22일 무렵", "6월 21일 무렵", "9월 23일 무렵"], ok: 0, tip: "12월 22일 무렵" },
  ],
};
