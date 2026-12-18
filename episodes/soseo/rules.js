// 14편 소서 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-17 여름 일곱 편, 제작지침 19-61)
// 본게임: 흥부가 고기를 지고 매운탕 솥으로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 여름 도깨비는 둘째·셋째 마당에 둘씩, 팥 주머니를 쓴다(19-53)
export const RULES = {
  season: 'summer',
  test: { work: '나른 고기', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'] } },
  lab: { season: '14편 소서', work: { key: 'fixed', name: '나른 고기', unit: '바구니' }, itemer: { bag: ['jipsin'], name: '새 짚신' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { mangtae: 0.6, songsari: 0.4 } };   // 마당에 떨어진 계절 재료 (도깨비 둘에 쫓겨 마당을 다시 하는 만큼 봄보다 조금 적게 — 한 판에 줍는 값은 봄과 비슷)
    T.mats.commonSplit = { doryong: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 215 };
    T.work.tapsPerSheet = [7, 8, 8];
  },
  mods: [
    { id: 'goodday', name: '시원한 냇바람 부는 날', desc: '고기 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '이웃 품앗이 날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 소서', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '소서(小暑)는 무슨 뜻일까?', a: ["작은 더위", "큰 더위", "작은 추위"], ok: 0, tip: '소서 — 본격적인 더위가 시작되는 때' },
    { q: '暑 은 무슨 뜻일까?', a: ["덥다", "춥다", "시원하다"], ok: 0, tip: '暑(더울 서) — 더위' },
    { q: '소서 무렵 시작되는 것은?', a: ["장마", "김장", "추수"], ok: 0, tip: '소서 무렵 장마철이 시작된다' },
    { q: '냇가에서 물고기를 잡으며 노는 풍습은?', a: ["천렵", "단오", "윷놀이"], ok: 0, tip: '천렵 — 냇물에서 고기를 잡아 매운탕을 끓였다' },
    { q: '소서 무렵 즐겨 먹은 것은?', a: ["수제비와 국수", "팥죽", "송편"], ok: 0, tip: '밀가루 음식과 햇과일을 즐겼다' },
    { q: '소서는 양력으로 언제쯤일까?', a: ["7월 7일 무렵", "10월 8일 무렵", "1월 5일 무렵"], ok: 0, tip: '7월 7일 무렵' },
  ],
};
