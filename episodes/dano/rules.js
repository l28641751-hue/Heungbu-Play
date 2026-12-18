// 12편 단오 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-17 여름 일곱 편, 제작지침 19-61)
// 본게임: 흥부가 창포를 지고 창포물 솥으로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 여름 도깨비는 둘째·셋째 마당에 둘씩, 팥 주머니를 쓴다(19-53)
export const RULES = {
  season: 'summer',
  test: { work: '나른 창포', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'] } },
  lab: { season: '12편 단오', work: { key: 'fixed', name: '나른 창포', unit: '다발' }, itemer: { bag: ['jipsin'], name: '새 짚신' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { dssuk: 0.6, djuksun: 0.4 } };   // 마당에 떨어진 계절 재료 (도깨비 둘에 쫓겨 마당을 다시 하는 만큼 봄보다 조금 적게 — 한 판에 줍는 값은 봄과 비슷)
    T.mats.commonSplit = { dbori: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 215 };
    T.work.tapsPerSheet = [7, 8, 8];
  },
  mods: [
    { id: 'goodday', name: '단옷날 바람', desc: '창포 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '이웃 품앗이 날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 단오', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '단오는 음력 며칠일까?', a: ["5월 5일", "1월 15일", "8월 15일"], ok: 0, tip: '단오 — 음력 5월 5일, 수릿날이라고도 한다' },
    { q: '단오에 머리를 감는 물은?', a: ["창포물", "쌀뜨물", "녹차물"], ok: 0, tip: '창포물로 머리를 감으면 나쁜 기운이 물러간다' },
    { q: '단오의 대표 놀이는?', a: ["그네뛰기와 씨름", "연날리기", "윷놀이"], ok: 0, tip: '여인은 그네, 남정네는 씨름' },
    { q: '단오에 서로 선물하던 것은?', a: ["부채", "달력", "송편"], ok: 0, tip: '단오선 — 임금이 신하에게도 부채를 내렸다' },
    { q: '단오에 해 먹는 떡은?', a: ["수리취떡", "시루떡", "인절미"], ok: 0, tip: '수레바퀴 모양의 수리취떡을 먹었다' },
    { q: '단오의 다른 이름은?', a: ["수릿날", "한가위", "동지"], ok: 0, tip: '수릿날 — 높은 날, 신령한 날이라는 뜻' },
  ],
};
