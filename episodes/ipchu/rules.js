// 16편 입추 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 가을 일곱 편, 제작지침 19-70)
// 본게임: 흥부가 까치을(를) 지고 오작교 자리(으)로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 가을 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'autumn',
  test: { work: '나른 까치', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["chilbuchae", "mogitbul"]} },
  lab: { season: '16편 입추', work: { key: 'fixed', name: '나른 까치', unit: '마리' }, itemer: { bag: ['chilbuchae'], name: '칠석 부채' }, over: {} },
  tune(T) {
    T.groundTop = 578;   // 입추 배경은 돌담 · 논이 화면 아래까지 내려와 있다 — 사람 · 독 · 숨는 곳이 담 위에 서지 않게 땅 띠를 길에 맞춘다(2026-12-23 아강님 지적)
    T.breach = {
      n: [3, 3, 3], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { oksusu: 0.6, putkong: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { boksunga: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 370 };
    T.work.tapsPerSheet = [7, 7, 8];
    T.feed = { n: [1, 2, 2], pay: 20, help: 0, lead: 1.2, close: 60 };   // 다친 제비: 지나가면 다리를 감아 준다 → 다음 짐 길을 까치가 앞서 준다
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '까치 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'swallows', name: '제비가 많은 날', desc: '다친 제비가 둘 더! 대신 감아 줄 때마다 덤', f: T => { T.feed.n = T.feed.n.map(v => v + 2); } },
    { id: 'plain', name: '조용한 입추', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "입추(立秋)는 무슨 뜻일까?", a: ["가을이 들어선다", "겨울이 온다", "모를 심는다"], ok: 0, tip: "입추 — 가을이 들어서는 날" },
    { q: "秋 는 무슨 뜻일까?", a: ["봄", "가을", "겨울"], ok: 1, tip: "秋(가을 추) — 벼(禾)가 불(火)처럼 누렇게 익는 철" },
    { q: "칠석에 견우와 직녀가 만나는 다리는?", a: ["오작교", "돌다리", "외나무다리"], ok: 0, tip: "까치(烏)와 까마귀(鵲)가 놓은 다리, 오작교" },
    { q: "칠석은 음력 몇 월 며칠일까?", a: ["칠월 칠일", "오월 오일", "팔월 보름"], ok: 0, tip: "음력 7월 7일" },
    { q: "흥부가 다리를 고쳐 준 새는?", a: ["까치", "제비", "참새"], ok: 1, tip: "제비가 은혜를 갚으러 박씨를 물어 왔다" },
    { q: "입추는 양력으로 언제쯤일까?", a: ["8월 8일 무렵", "5월 5일 무렵", "12월 22일 무렵"], ok: 0, tip: "8월 8일 무렵" },
  ],
};
