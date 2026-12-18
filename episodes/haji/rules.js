// 13편 하지 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-17 여름 일곱 편, 제작지침 19-61)
// 본게임: 흥부가 감자를 지고 감자 움으로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 여름 도깨비는 둘째·셋째 마당에 둘씩, 팥 주머니를 쓴다(19-53)
export const RULES = {
  season: 'summer',
  test: { work: '나른 감자', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'] } },
  lab: { season: '13편 하지', work: { key: 'fixed', name: '나른 감자', unit: '바구니' }, itemer: { bag: ['jipsin'], name: '새 짚신' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { hangari: 0.6, jaesang: 0.4 } };   // 마당에 떨어진 계절 재료 (도깨비 둘에 쫓겨 마당을 다시 하는 만큼 봄보다 조금 적게 — 한 판에 줍는 값은 봄과 비슷)
    T.mats.commonSplit = { sokuri: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 215 };
    T.work.tapsPerSheet = [7, 8, 8];
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '감자 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '이웃 품앗이 날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 하지', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '하지(夏至)의 낮은 어떨까?', a: ["일 년 중 가장 길다", "일 년 중 가장 짧다", "밤과 같다"], ok: 0, tip: '하지 — 낮이 가장 긴 날' },
    { q: '至 은 무슨 뜻일까?', a: ["이르다", "가다", "앉다"], ok: 0, tip: '至(이를 지) — 다다르다, 여름의 한가운데에 이르렀다' },
    { q: '하지 무렵 캐는 것은?', a: ["감자", "고구마", "무"], ok: 0, tip: '하지감자 — 하지 무렵에 캐는 햇감자' },
    { q: '하지 무렵 비가 안 오면 지내던 제사는?', a: ["기우제", "차례", "성황제"], ok: 0, tip: '비를 비는 기우제를 지냈다' },
    { q: '하지는 양력으로 언제쯤일까?', a: ["6월 21일 무렵", "3월 21일 무렵", "9월 23일 무렵"], ok: 0, tip: '6월 21일 무렵' },
    { q: '하지가 지나면 낮의 길이는?', a: ["점점 짧아진다", "더 길어진다", "그대로다"], ok: 0, tip: '하지 다음 날부터 낮은 조금씩 짧아진다' },
  ],
};
