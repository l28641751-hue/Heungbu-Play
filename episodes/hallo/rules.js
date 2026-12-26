// 21편 한로 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 가을 일곱 편, 제작지침 19-70)
// 본게임: 흥부를 잡은 자리에서 도리깨질(두드리기, 입춘 틀). 가을 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'autumn',
  test: { work: '마친 볏단', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["dorikkae"]} },
  lab: { season: '21편 한로', work: { key: 'fixed', name: '마친 볏단', unit: '단' }, itemer: { bag: ['dorikkae'], name: '좋은 도리깨' }, over: {} },
  tune(T) {
    T.orders = [7, 7, 7];   // 제자리 일감(입춘 틀): 마당마다 같은 수(19-43)
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 18, split: { gukhwa: 0.6, daechu: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { eunhaeng: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 160 };
    T.work.tapsPerSheet = [7, 7, 8];
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '볏단 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'bloom', name: '국화 만발한 날', desc: '마당 국화가 두 배', f: T => { T.herb.n = T.herb.n.map(r => r.map(v => v * 2)); } },
    { id: 'plain', name: '조용한 한로', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "한로(寒露)는 무슨 뜻일까?", a: ["찬 이슬", "흰 이슬", "첫눈"], ok: 0, tip: "한로 — 찬 이슬이 맺힌다" },
    { q: "菊 는 무슨 뜻일까?", a: ["매화", "국화", "난초"], ok: 1, tip: "菊(국화 국)" },
    { q: "음력 구월 구일 명절은?", a: ["중양절", "단오", "칠석"], ok: 0, tip: "구(九)가 겹친 날, 중양절" },
    { q: "중양절에 부쳐 먹던 전은?", a: ["국화전", "화전", "파전"], ok: 0, tip: "국화꽃잎을 얹어 부친다" },
    { q: "곡식을 털던 농기구는?", a: ["도리깨", "쟁기", "호미"], ok: 0, tip: "도리깨를 돌려 쳐서 턴다" },
    { q: "한로는 양력으로 언제쯤일까?", a: ["10월 8일 무렵", "7월 7일 무렵", "4월 5일 무렵"], ok: 0, tip: "10월 8일 무렵" },
  ],
};
