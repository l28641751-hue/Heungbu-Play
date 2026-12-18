// 10편 소만 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-17 여름 일곱 편, 제작지침 19-61)
// 본게임: 흥부가 죽순을 지고 부엌 솥으로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 여름 도깨비는 둘째·셋째 마당에 둘씩, 팥 주머니를 쓴다(19-53)
export const RULES = {
  season: 'summer',
  test: { work: '나른 죽순', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'] } },
  lab: { season: '10편 소만', work: { key: 'fixed', name: '나른 죽순', unit: '광주리' }, itemer: { bag: ['jipsin'], name: '새 짚신' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { jjok: 0.6, boriisak: 0.4 } };   // 마당에 떨어진 계절 재료 (도깨비 둘에 쫓겨 마당을 다시 하는 만큼 봄보다 조금 적게 — 한 판에 줍는 값은 봄과 비슷)
    T.mats.commonSplit = { sogeum: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 215 };
    T.work.tapsPerSheet = [7, 8, 8];
  },
  mods: [
    { id: 'goodday', name: '햇볕 좋은 날', desc: '죽순 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '이웃 품앗이 날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 소만', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '소만(小滿)은 무슨 뜻일까?', a: ["만물이 점점 차오른다", "작은 시장이 선다", "눈이 조금 온다"], ok: 0, tip: '소만 — 햇볕이 풍부해 만물이 조금씩 차오르는 때' },
    { q: '滿 은 무슨 뜻일까?', a: ["찰", "빌", "갈"], ok: 0, tip: '滿(찰 만) — 가득 차다' },
    { q: '소만 무렵 누렇게 익는 곡식은?', a: ["보리", "벼", "콩"], ok: 0, tip: '보리가 익어 보릿고개가 끝나 간다' },
    { q: '소만 무렵 쑥쑥 자라는 것은?', a: ["죽순", "버섯", "무"], ok: 0, tip: '비 온 뒤 죽순은 하루에 한 자씩 큰다' },
    { q: '보리서리는 무엇일까?', a: ["덜 익은 보리를 구워 먹던 놀이", "보리를 심는 일", "보리로 술 담그기"], ok: 0, tip: '배고픈 때 몰래 보리를 구워 먹던 풍습' },
    { q: '소만은 양력으로 언제쯤일까?', a: ["5월 21일 무렵", "8월 23일 무렵", "12월 22일 무렵"], ok: 0, tip: '입하 다음, 5월 21일 무렵' },
  ],
};
