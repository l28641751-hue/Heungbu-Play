// 8편 곡우 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다.
// 본게임: 흥부가 볍씨 가마니를 지고 물가의 독까지 간다(계속 눌러 따라가기, 19-44) → [볍씨 붓기 두드리기]
// 절기 규칙: 빗길 웅덩이 — 놀부가 밟으면 주르륵 미끄러진다(뛰어넘기). 미끄러지다 흥부와 부딪히면 그대로 잡는다. 흥부도 웅덩이에서 꽈당 넘어진다
export const RULES = {
  test: { work: '담근 볍씨', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'], '절기 일': ['mulji', 'mituri'] } },
  lab: { season: '8편 곡우', work: { key: 'fixed', name: '담근 볍씨', unit: '섬' }, itemer: { bag: ['mulji'], name: '물지게' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 215 };
    T.work.tapsPerSheet = [7, 8, 8];                 // 한 섬 붓는 두드리기
    T.puddles = { n: [3, 4, 5], slide: 0.5, speed: 1.7, heung: 0.6, fall: 1.1 };   // 마당마다 웅덩이 수 · 미끄러지는 초 · 빠르기 · 흥부가 넘어질 확률과 초
    T.herb = { n: [[6, 7], [9, 11], [7, 9]], val: 11, split: { chatip: 0.7, byeossi: 0.3 } };   // 곡우 첫물 찻잎 · 흘린 볍씨
    T.mats.commonSplit = { usan: 0.5, dotori: 0.3, pat: 0.2 };
  },
  mods: [
    { id: 'downpour', name: '단비 쏟아지는 날', desc: '웅덩이가 많다 — 볍씨 값 1.2배', f: T => { T.puddles.n = T.puddles.n.map(v => v + 3); T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'firsttea', name: '첫물차 따는 날', desc: '찻잎이 두 배', f: T => { T.herb.n = T.herb.n.map(r => r.map(v => v * 2)); } },
    { id: 'coinrain', name: '나루터 장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '장날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 곡우', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '곡우(穀雨)는 무슨 뜻일까?', a: ['곡식을 살찌우는 봄비', '차가운 겨울비', '소나기'], ok: 0, tip: '곡우 — 봄비가 내려 온갖 곡식이 기름지다' },
    { q: '穀 은 무슨 뜻일까?', a: ['나무', '곡식', '고기'], ok: 1, tip: '穀(곡식 곡) — 벼 · 보리 · 콩 같은 곡식' },
    { q: '"곡우에 ○○○ 땅이 석 자가 마른다"', a: ['비가 안 오면', '바람이 불면', '눈이 오면'], ok: 0, tip: '"곡우에 가물면 땅이 석 자가 마른다" — 이때 비가 꼭 필요하다' },
    { q: '곡우 전에 딴 어린 찻잎 차는?', a: ['보리차', '둥굴레차', '우전차'], ok: 2, tip: '우전(雨前) — 곡우 앞에 딴 가장 여린 잎으로 만든 차' },
    { q: '못자리에 뿌리기 전 볍씨를 어떻게 할까?', a: ['물에 담근다', '불에 굽는다', '땅에 던져 둔다'], ok: 0, tip: '물에 담가 싹을 틔운다. 소금물에 뜨는 쭉정이는 골라낸다' },
    { q: '곡우는 양력으로 언제쯤일까?', a: ['2월 4일', '4월 20일 무렵', '11월 8일'], ok: 1, tip: '봄의 마지막 절기, 4월 20일 무렵' },
  ],
};
