// 18편 백로 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 가을 일곱 편, 제작지침 19-70)
// 본게임: 흥부가 포도을(를) 지고 멍석(으)로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 가을 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'autumn',
  test: { work: '나른 포도', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["podojige", "keunsokuri"]} },
  lab: { season: '18편 백로', work: { key: 'fixed', name: '나른 포도', unit: '소쿠리' }, itemer: { bag: ['podojige'], name: '포도 지게' }, over: {} },
  tune(T) {
    T.breach = {
      n: [4, 4, 4], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { podoal: 0.6, putgochu: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { jangdokddukkeong: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 260 };
    T.work.tapsPerSheet = [5, 5, 6];
    T.eat = { mul: 0.75 };   // 놀부가 뒤처지면 흥부가 따는 족족 먹어 그 소쿠리 값이 준다
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '포도 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'sweet', name: '포도 단 날', desc: '포도 값 1.2배, 대신 흥부가 더 먹는다', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); T.eat.mul = 0.65; } },
    { id: 'plain', name: '조용한 백로', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "백로(白露)는 무슨 뜻일까?", a: ["흰 이슬", "흰 눈", "흰 꽃"], ok: 0, tip: "백로 — 흰 이슬이 내린다" },
    { q: "露 는 무슨 뜻일까?", a: ["서리", "이슬", "안개"], ok: 1, tip: "露(이슬 로)" },
    { q: "백로 무렵 가장 맛있게 익는 과일은?", a: ["포도", "딸기", "참외"], ok: 0, tip: "포도가 제철이다" },
    { q: "고추를 말릴 때 펴 놓던 것은?", a: ["멍석", "이불", "대자리"], ok: 0, tip: "짚으로 엮은 멍석" },
    { q: "이슬이 맺히는 때는 하루 중 언제일까?", a: ["이른 아침", "한낮", "해 질 녘"], ok: 0, tip: "밤새 식은 풀잎에 아침 이슬이 맺힌다" },
    { q: "백로는 양력으로 언제쯤일까?", a: ["9월 8일 무렵", "6월 6일 무렵", "2월 19일 무렵"], ok: 0, tip: "9월 8일 무렵" },
  ],
};
