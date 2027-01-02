// 27편 소한 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 겨울 여섯 편, 제작지침 19-70)
// 본게임: 흥부가 얼음덩이을(를) 지고 얼음 자리(으)로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 겨울 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'winter',
  test: { work: '나른 얼음덩이', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["eoreumjige", "eoreumkkae"]} },
  lab: { season: '27편 소한', work: { key: 'fixed', name: '나른 얼음덩이', unit: '덩이' }, itemer: { bag: ['eoreumjige'], name: '얼음 지게' }, over: {} },
  tune(T) {
    T.breach = {
      n: [4, 4, 4], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { yeotgang: 0.6, eoreumjo: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { heonjangg: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 260 };
    T.work.tapsPerSheet = [5, 5, 6];
    T.kkachi = { at: [0.82, 0.2, 0.55], pen: 40 };   // 까치밥: 마당에 하나, 밟아 주우면 놀부 덤에서 깎인다
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '얼음덩이 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'embers', name: '불씨 좋은 날', desc: '따뜻한 기운 — 목표 상금 1.3배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.3)); } },
    { id: 'plain', name: '조용한 소한', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "소한(小寒)은 무슨 뜻일까?", a: ["작은 추위", "큰 추위", "봄이 온다"], ok: 0, tip: "소한 — 작은 추위" },
    { q: "寒 는 무슨 뜻일까?", a: ["덥다", "차다", "푸르다"], ok: 1, tip: "寒(찰 한)" },
    { q: "\"대한이 소한 집에 놀러 갔다가 얼어 죽는다\"는 말은?", a: ["소한이 대한보다 더 추울 때가 많다", "대한이 가장 따뜻하다", "둘의 추위는 늘 같다"], ok: 0, tip: "소한 추위가 매섭다는 속담" },
    { q: "얼음을 저장하던 창고는?", a: ["석빙고", "곳간", "뒤주"], ok: 0, tip: "겨울 얼음을 넣어 여름까지 썼다" },
    { q: "소한은 겨울의 몇 번째 절기일까?", a: ["다섯째", "첫째", "셋째"], ok: 0, tip: "소한 다음은 대한" },
    { q: "소한은 양력으로 언제쯤일까?", a: ["1월 5일 무렵", "10월 8일 무렵", "4월 5일 무렵"], ok: 0, tip: "1월 5일 무렵" },
  ],
};
