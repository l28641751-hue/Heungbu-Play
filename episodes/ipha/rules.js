// 9편 입하 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-17 여름 일곱 편, 제작지침 19-61)
// 본게임: 흥부가 풀단을 지고 두엄간으로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 여름 도깨비는 둘째·셋째 마당에 둘씩, 팥 주머니를 쓴다(19-53)
export const RULES = {
  season: 'summer',
  test: { work: '나른 풀단', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'] } },
  lab: { season: '9편 입하', work: { key: 'fixed', name: '나른 풀단', unit: '단' }, itemer: { bag: ['jipsin'], name: '새 짚신' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { bori: 0.6, satgat: 0.4 } };   // 마당에 떨어진 계절 재료 (도깨비 둘에 쫓겨 마당을 다시 하는 만큼 봄보다 조금 적게 — 한 판에 줍는 값은 봄과 비슷)
    T.mats.commonSplit = { sulbyeong: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 215 };
    T.work.tapsPerSheet = [7, 8, 8];
  },
  mods: [
    { id: 'goodday', name: '새벽 이슬 맑은 날', desc: '풀단 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '이웃 품앗이 날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 입하', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '입하(立夏)는 무슨 뜻일까?', a: ["여름이 시작된다", "겨울이 시작된다", "비가 많이 온다"], ok: 0, tip: '입하 — 立(설 립) 夏(여름 하), 여름의 문턱' },
    { q: '夏 은 무슨 뜻일까?', a: ["가을", "여름", "겨울"], ok: 1, tip: '夏(여름 하) — 햇볕이 강한 여름' },
    { q: '입하 무렵 논밭에서 가장 바쁜 일은?', a: ["김매기", "눈 치우기", "김장"], ok: 0, tip: '풀이 무성해져 김매기가 바빴다' },
    { q: '입하에 즐겨 먹은 것은?', a: ["쑥떡과 청보리 구이", "팥죽", "송편"], ok: 0, tip: '쑥떡을 해 먹고 청보리를 구워 먹었다' },
    { q: '입하는 양력으로 언제쯤일까?', a: ["2월 4일", "5월 5일 무렵", "11월 7일"], ok: 1, tip: '5월 5~6일 무렵, 여름의 첫 절기' },
    { q: '못자리의 모를 잘 기르려면?', a: ["물을 알맞게 댄다", "얼려 둔다", "불에 쬔다"], ok: 0, tip: '못자리 물은 모가 자라는 만큼 알맞게 댄다' },
  ],
};
