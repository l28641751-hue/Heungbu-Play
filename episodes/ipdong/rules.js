// 23편 입동 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 겨울 여섯 편, 제작지침 19-70)
// 본게임: 흥부가 배추을(를) 지고 김칫독(으)로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 겨울 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'winter',
  test: { work: '나른 배추', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["baechujige", "gimjangsot"]} },
  lab: { season: '23편 입동', work: { key: 'fixed', name: '나른 배추', unit: '포기' }, itemer: { bag: ['baechujige'], name: '배추 지게' }, over: {} },
  tune(T) {
    T.breach = {
      n: [4, 4, 4], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { baechusok: 0.6, mucheong: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { ssaldog: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 260 };
    T.work.tapsPerSheet = [5, 5, 6];
    T.eat = { mul: 0.75 };   // 놀부가 뒤처지면 흥부가 따는 족족 먹어 그 소쿠리 값이 준다
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '배추 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'sweet', name: '속이 꽉 찬 날', desc: '배추 값 1.2배, 대신 흥부가 더 먹는다', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); T.eat.mul = 0.65; } },
    { id: 'plain', name: '조용한 입동', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "입동(立冬)은 무슨 뜻일까?", a: ["겨울이 들어선다", "봄이 들어선다", "눈이 녹는다"], ok: 0, tip: "입동 — 겨울이 들어서는 날" },
    { q: "冬 는 무슨 뜻일까?", a: ["여름", "겨울", "가을"], ok: 1, tip: "冬(겨울 동)" },
    { q: "입동 무렵 겨우내 먹을 김치를 담그는 일은?", a: ["김장", "모내기", "벌초"], ok: 0, tip: "이웃이 모여 함께 김장을 했다" },
    { q: "김장 김치를 보관하는 방법은?", a: ["독에 담아 땅에 묻는다", "지붕에 올린다", "물에 띄운다"], ok: 0, tip: "땅속이 시원해 겨우내 맛이 든다" },
    { q: "입동은 겨울의 몇 번째 절기일까?", a: ["첫째", "마지막", "셋째"], ok: 0, tip: "입동 다음은 소설" },
    { q: "입동은 양력으로 언제쯤일까?", a: ["11월 7~8일 무렵", "8월 8일 무렵", "2월 4일 무렵"], ok: 0, tip: "11월 7~8일 무렵" },
  ],
};
