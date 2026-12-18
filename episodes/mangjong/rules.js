// 11편 망종 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-17 여름 일곱 편, 제작지침 19-61)
// 본게임: 흥부가 모춤을 지고 무논으로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 여름 도깨비는 둘째·셋째 마당에 둘씩, 팥 주머니를 쓴다(19-53)
export const RULES = {
  season: 'summer',
  test: { work: '나른 모춤', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'] } },
  lab: { season: '11편 망종', work: { key: 'fixed', name: '나른 모춤', unit: '춤' }, itemer: { bag: ['jipsin'], name: '새 짚신' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { chongpa: 0.6, multong: 0.4 } };   // 마당에 떨어진 계절 재료 (도깨비 둘에 쫓겨 마당을 다시 하는 만큼 봄보다 조금 적게 — 한 판에 줍는 값은 봄과 비슷)
    T.mats.commonSplit = { boridan: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 215 };
    T.work.tapsPerSheet = [7, 8, 8];
  },
  mods: [
    { id: 'goodday', name: '물 좋은 날', desc: '모춤 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '이웃 품앗이 날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 망종', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '망종(芒種)은 무슨 뜻일까?', a: ["까끄라기 곡식의 씨를 뿌린다", "눈이 그친다", "더위가 끝난다"], ok: 0, tip: '망종 — 보리·벼처럼 까끄라기가 있는 곡식의 씨를 뿌릴 때' },
    { q: '芒 은 무슨 뜻일까?', a: ["까끄라기", "꽃", "뿌리"], ok: 0, tip: '芒(까끄라기 망) — 벼·보리 이삭의 뾰족한 수염' },
    { q: '망종 무렵 가장 바쁜 일은?', a: ["보리 베기와 모내기", "김장", "눈 치우기"], ok: 0, tip: '보리를 베고 논에 모를 냈다' },
    { q: '모내기 때 줄을 맞추는 도구는?', a: ["못줄", "밧줄", "가래"], ok: 0, tip: '못줄에 맞춰 줄지어 모를 심는다' },
    { q: '보리는 언제까지 베어야 좋을까?', a: ["망종 전에", "입동 후에", "설 지나서"], ok: 0, tip: '"보리는 망종 전에 베라" — 늦으면 모내기가 늦는다' },
    { q: '망종은 양력으로 언제쯤일까?', a: ["6월 6일 무렵", "9월 8일 무렵", "12월 7일 무렵"], ok: 0, tip: '6월 6일 무렵' },
  ],
};
