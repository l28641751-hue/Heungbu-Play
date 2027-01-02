// 28편 대한 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 겨울 여섯 편, 제작지침 19-70)
// 본게임: 흥부를 잡은 자리에서 메주 쑤기(두드리기, 입춘 틀). 겨울 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'winter',
  test: { work: '마친 메주', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["merujubeol", "hwaroo"]} },
  lab: { season: '28편 대한', work: { key: 'fixed', name: '마친 메주', unit: '덩이' }, itemer: { bag: ['merujubeol'], name: '메주 틀' }, over: {} },
  tune(T) {
    T.orders = [7, 7, 7];   // 제자리 일감(입춘 틀): 마당마다 같은 수(19-43)
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { meju: 0.6, jibul: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { heonbogja: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 160 };
    T.work.tapsPerSheet = [7, 7, 8];
    T.feed = { n: [3, 3, 3], pay: 15, help: 0.4 };   // 마당마다 굶은 참새 셋 · 먹이를 줄 때 받는 닢 · 다음 일감이 이만큼 짧아진다
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '메주 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'sparrows', name: '참새가 많은 날', desc: '굶은 참새가 둘 더! 대신 먹일 때마다 덤', f: T => { T.feed.n = T.feed.n.map(v => v + 2); } },
    { id: 'plain', name: '조용한 대한', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "대한(大寒)은 무슨 뜻일까?", a: ["큰 추위", "작은 추위", "봄이 온다"], ok: 0, tip: "대한 — 큰 추위" },
    { q: "福 는 무슨 뜻일까?", a: ["복", "눈", "불"], ok: 0, tip: "福(복 복) — 새해에 복을 빈다" },
    { q: "대한은 24절기에서 몇 번째일까?", a: ["마지막", "첫째", "열두째"], ok: 0, tip: "대한 다음은 다시 입춘" },
    { q: "메주로 담그는 것은?", a: ["간장과 된장", "김치", "식혜"], ok: 0, tip: "메주를 띄워 장을 담근다" },
    { q: "옷감을 방망이로 두드려 펴는 일은?", a: ["다듬이질", "바느질", "길쌈"], ok: 0, tip: "또닥또닥 다듬이 소리" },
    { q: "대한은 양력으로 언제쯤일까?", a: ["1월 20일 무렵", "10월 23일 무렵", "7월 23일 무렵"], ok: 0, tip: "1월 20일 무렵" },
  ],
};
