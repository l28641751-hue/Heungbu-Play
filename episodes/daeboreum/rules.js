// 4편 정월대보름 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-23 명절 두 편, 제작지침 게임 7-5, tools/make_holiday.py 로 만듦)
// 본게임: 흥부가 부럼을(를) 지고 대청마루(으)로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 도깨비는 봄 규칙(첫 마당에는 없다)
export const RULES = {
  test: { work: '나른 부럼', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["bureomjige", "keungwangju"]} },
  lab: { season: '4편 정월대보름', work: { key: 'fixed', name: '나른 부럼', unit: '광주리' }, itemer: { bag: ['bureomjige'], name: '부럼 지게' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1,
      side: 215, carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    // 더위팔기: 달아나던 흥부가 「형님!」 하고 부른다. call초 안에 [잡기]를 누르면 놀부가 먼저 외쳐 흥부가 durH초 느려지고(slowH), 늦으면 놀부가 durN초 느려진다(slowN)
    T.deowi = { first: 2.5, every: [9, 13], range: [230, 760], call: 1.3, slowN: 0.35, durN: 2.2, slowH: 0.5, durH: 2.8 };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { ttangkong: 0.6, jat: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { heonki: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 215 };
    T.work.tapsPerSheet = [7, 8, 8];
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '부럼 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'fullmoon', name: '달 밝은 날', desc: '재료가 두 배로 반짝', f: T => { T.herb.n = T.herb.n.map(r => r.map(v => v * 2)); } },
    { id: 'plain', name: '조용한 정월대보름', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "정월대보름은 언제일까?", a: ["음력 1월 15일", "음력 1월 1일", "음력 8월 15일"], ok: 0, tip: "새해 첫 보름달이 뜨는 날" },
    { q: "月 은 무슨 뜻일까?", a: ["달", "해", "별"], ok: 0, tip: "月(달 월)" },
    { q: "대보름 아침에 깨무는 호두 · 밤 · 땅콩을 무엇이라 할까?", a: ["부럼", "송편", "강정"], ok: 0, tip: "부럼을 깨물면 한 해 부스럼이 안 난다고 했다" },
    { q: "대보름에 지어 먹는, 다섯 가지 곡식으로 지은 밥은?", a: ["오곡밥", "떡국", "팥죽"], ok: 0, tip: "찹쌀 · 팥 · 콩 · 조 · 수수" },
    { q: "\"내 더위 사 가라!\" 하고 외치는 대보름 풍습은?", a: ["더위팔기", "달맞이", "지신밟기"], ok: 0, tip: "이름을 불러 대답하면 더위를 판다" },
    { q: "논둑 마른 풀에 불을 놓아 해충을 쫓던 놀이는?", a: ["쥐불놀이", "널뛰기", "연날리기"], ok: 0, tip: "불 뭉치를 빙빙 돌린다" },
  ],
};
