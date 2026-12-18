// 15편 대서 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-17 여름 일곱 편, 제작지침 19-61)
// 본게임: 흥부가 닭을 지고 삼계탕 솥으로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 여름 도깨비는 둘째·셋째 마당에 둘씩, 팥 주머니를 쓴다(19-53)
export const RULES = {
  season: 'summer',
  test: { work: '나른 닭', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'] } },
  lab: { season: '15편 대서', work: { key: 'fixed', name: '나른 닭', unit: '마리' }, itemer: { bag: ['jipsin'], name: '새 짚신' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { jukbuchae: 0.6, mulhang: 0.4 } };   // 마당에 떨어진 계절 재료 (도깨비 둘에 쫓겨 마당을 다시 하는 만큼 봄보다 조금 적게 — 한 판에 줍는 값은 봄과 비슷)
    T.mats.commonSplit = { satgat2: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 215 };
    T.work.tapsPerSheet = [7, 8, 8];
  },
  mods: [
    { id: 'goodday', name: '그늘 시원한 날', desc: '닭 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '이웃 품앗이 날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 대서', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '대서(大暑)는 무슨 뜻일까?', a: ["큰 더위", "작은 더위", "큰 추위"], ok: 0, tip: '대서 — 일 년 중 가장 더운 때' },
    { q: '복날에 먹는 대표 음식은?', a: ["삼계탕", "팥죽", "송편"], ok: 0, tip: '복달임으로 삼계탕을 먹는다' },
    { q: '더위를 쫓으려 쓰던 것은?', a: ["부채", "화로", "털옷"], ok: 0, tip: '부채질로 땀을 식혔다' },
    { q: '대서 무렵 즐겨 먹은 과일은?', a: ["참외와 수박", "감과 밤", "귤"], ok: 0, tip: '참외·수박으로 더위를 식혔다' },
    { q: '대서는 양력으로 언제쯤일까?', a: ["7월 23일 무렵", "4월 20일 무렵", "10월 23일 무렵"], ok: 0, tip: '7월 23일 무렵' },
    { q: '한 해 중 가장 더운 때는?', a: ["대서 무렵", "입춘 무렵", "동지 무렵"], ok: 0, tip: '대서 앞뒤로 한 해 가장 더운 날이 이어진다' },
  ],
};
