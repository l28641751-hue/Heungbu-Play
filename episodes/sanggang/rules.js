// 22편 상강 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 가을 일곱 편, 제작지침 19-70)
// 본게임: 흥부가 감을(를) 지고 처마(으)로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 가을 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'autumn',
  test: { work: '나른 감', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["gamjige", "jangdae"]} },
  lab: { season: '22편 상강', work: { key: 'fixed', name: '나른 감', unit: '바구니' }, itemer: { bag: ['gamjige'], name: '감 지게' }, over: {} },
  tune(T) {
    T.breach = {
      n: [4, 4, 4], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { hongsi: 0.6, danpung: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { saegeorit: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 260 };
    T.work.tapsPerSheet = [5, 5, 6];
    T.kkachi = { at: [0.82, 0.2, 0.55], pen: 40 };   // 까치밥: 마당에 하나, 밟아 주우면 놀부 덤에서 깎인다
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '감 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'magpie', name: '까치 우는 날', desc: '반가운 손님이 온다 — 목표 상금 1.3배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.3)); } },
    { id: 'plain', name: '조용한 상강', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "상강(霜降)은 무슨 뜻일까?", a: ["서리가 내린다", "비가 내린다", "눈이 녹는다"], ok: 0, tip: "상강 — 서리가 내린다" },
    { q: "霜 는 무슨 뜻일까?", a: ["이슬", "서리", "얼음"], ok: 1, tip: "霜(서리 상)" },
    { q: "감나무 끝에 남겨 두는 감은?", a: ["까치밥", "참새밥", "제비밥"], ok: 0, tip: "겨울 새들의 몫" },
    { q: "감 껍질을 깎아 말린 것은?", a: ["곶감", "홍시", "연시"], ok: 0, tip: "처마에 걸어 말린다" },
    { q: "상강은 가을의 몇 번째 절기일까?", a: ["마지막 여섯째", "첫째", "셋째"], ok: 0, tip: "상강 다음은 입동" },
    { q: "상강은 양력으로 언제쯤일까?", a: ["10월 23일 무렵", "8월 8일 무렵", "5월 21일 무렵"], ok: 0, tip: "10월 23일 무렵" },
  ],
};
