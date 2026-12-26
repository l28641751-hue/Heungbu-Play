// 17편 처서 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 가을 일곱 편, 제작지침 19-70)
// 본게임: 흥부를 잡은 자리에서 벌초(두드리기, 입춘 틀). 가을 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'autumn',
  test: { work: '마친 풀', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["ssukbul", "sutdol"]} },
  lab: { season: '17편 처서', work: { key: 'fixed', name: '마친 풀', unit: '자리' }, itemer: { bag: ['ssukbul'], name: '쑥불' }, over: {} },
  tune(T) {
    T.orders = [6, 6, 6];   // 제자리 일감(입춘 틀): 마당마다 같은 수(19-43)
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { cssuk: 0.6, cnat: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { cjipsin: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 180 };
    T.work.tapsPerSheet = [7, 7, 7];
    T.swarm = { first: [14, 10, 8], every: [13, 17], dur: 5, mul: 0.5, mulItem: 0.8 };   // 처서 모기 떼: 오면 두드리기 한 번이 반만(쑥불 0.8)
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '풀 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'cool', name: '바람 선선한 날', desc: '모기 떼가 늦게 온다', f: T => { T.swarm.first = T.swarm.first.map(v => v + 8); } },
    { id: 'plain', name: '조용한 처서', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "처서(處暑)는 무슨 뜻일까?", a: ["더위가 그친다", "더위가 시작된다", "눈이 온다"], ok: 0, tip: "처서 — 더위가 머물러 그친다" },
    { q: "草 는 무슨 뜻일까?", a: ["나무", "풀", "꽃"], ok: 1, tip: "草(풀 초) — 벌초는 풀을 베는 일" },
    { q: "처서 무렵 조상 산소의 풀을 베는 일은?", a: ["벌초", "김장", "모내기"], ok: 0, tip: "추석 전에 벌초를 한다" },
    { q: "\"처서가 지나면 ○○ 입도 비뚤어진다\"", a: ["모기", "참새", "개구리"], ok: 0, tip: "날이 선선해져 모기가 힘을 잃는다" },
    { q: "김매기를 마치고 여는 잔치는?", a: ["호미씻이", "강강술래", "화전놀이"], ok: 0, tip: "호미를 씻어 걸어 두고 쉬는 날" },
    { q: "처서는 양력으로 언제쯤일까?", a: ["8월 23일 무렵", "3월 21일 무렵", "1월 20일 무렵"], ok: 0, tip: "8월 23일 무렵" },
  ],
};
