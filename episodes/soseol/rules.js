// 24편 소설 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 겨울 여섯 편, 제작지침 19-70)
// 본게임: 흥부를 잡은 자리에서 시래기 엮기(두드리기, 입춘 틀). 겨울 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'winter',
  test: { work: '마친 시래기', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["ssukbulw", "jjikgae"]} },
  lab: { season: '24편 소설', work: { key: 'fixed', name: '마친 시래기', unit: '두름' }, itemer: { bag: ['ssukbulw'], name: '화롯불' }, over: {} },
  tune(T) {
    T.orders = [6, 6, 6];   // 제자리 일감(입춘 틀): 마당마다 같은 수(19-43)
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { gunbam: 0.6, sirae: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { jipsinw: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 170 };
    T.work.tapsPerSheet = [6, 6, 7];
    T.swarm = { first: [14, 10, 8], every: [13, 17], dur: 5, mul: 0.5, mulItem: 0.8 };   // 처서 모기 떼: 오면 두드리기 한 번이 반만(쑥불 0.8)
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '시래기 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'calm', name: '바람 잔잔한 날', desc: '눈보라가 늦게 온다', f: T => { T.swarm.first = T.swarm.first.map(v => v + 8); } },
    { id: 'plain', name: '조용한 소설', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "소설(小雪)은 무슨 뜻일까?", a: ["눈이 조금 내린다", "눈이 많이 내린다", "얼음이 녹는다"], ok: 0, tip: "소설 — 첫눈이 조금 내린다" },
    { q: "雪 는 무슨 뜻일까?", a: ["서리", "눈", "얼음"], ok: 1, tip: "雪(눈 설)" },
    { q: "무청을 말린 것을 무엇이라 할까?", a: ["시래기", "곶감", "고사리"], ok: 0, tip: "처마에 엮어 걸어 말린다" },
    { q: "시래기로 끓이는 겨울 음식은?", a: ["시래깃국", "화채", "냉면"], ok: 0, tip: "구수한 시래깃국" },
    { q: "소설은 겨울의 몇 번째 절기일까?", a: ["둘째", "첫째", "마지막"], ok: 0, tip: "소설 다음은 대설" },
    { q: "소설은 양력으로 언제쯤일까?", a: ["11월 22일 무렵", "8월 23일 무렵", "3월 21일 무렵"], ok: 0, tip: "11월 22일 무렵" },
  ],
};
