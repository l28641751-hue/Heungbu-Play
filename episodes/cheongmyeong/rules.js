// 7편 청명 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다.
// 본게임: 흥부를 잡은 그 자리에 묘목을 심는다(입춘처럼 제자리에서 두드리기). 심은 나무는 마당에 남아 숲이 된다
// 절기 규칙: 봄바람 — 때때로 바람이 분다. 등지고 달리면 빠르고 맞서면 느리다(흥부도 같다)
export const RULES = {
  test: { work: '심은 나무', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'], '절기 일': ['beotim', 'kkotb'] } },
  lab: { season: '7편 청명', work: { key: 'sheets', name: '심은 나무', unit: '그루' }, itemer: { bag: ['beotim'], name: '버팀목' }, over: {} },
  tune(T) {
    T.plant = true;
    T.orders = [8, 8, 8];
    T.simple = { ...T.simple, after: [[1, 3], [1, 3], [2, 3]], value: 125 };
    T.work.tapsPerSheet = [7, 8, 8];                 // 한 그루: 파고 · 세우고 · 덮고 · 밟기
    T.wind = { first: 7, every: [6, 9], dur: 4, push: 0.22 };
    T.herb = { n: [[6, 7], [9, 11], [8, 9]], val: 10, split: { kkotip: 0.7, chapssal: 0.3 } };   // 진달래 꽃잎 · 찹쌀가루 (화전 거리)
    T.mats.commonSplit = { kkul: 0.5, dotori: 0.3, pat: 0.2 };
  },
  mods: [
    { id: 'gale', name: '꽃샘바람 부는 날', desc: '바람이 자주 세게 분다 — 나무 값 1.2배', f: T => { T.wind.every = [3, 5]; T.wind.push = 0.3; T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'bloom', name: '진달래 만발', desc: '진달래 꽃잎이 두 배', f: T => { T.herb.n = T.herb.n.map(r => r.map(v => v * 2)); } },
    { id: 'coinrain', name: '성묘객 지나간 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '장날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '맑은 청명', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '청명(淸明)은 무슨 뜻일까?', a: ['하늘이 맑고 밝다', '밤이 길다', '눈이 많다'], ok: 0, tip: '청명 — 하늘이 차츰 맑아지는 때' },
    { q: '淸 은 무슨 뜻일까?', a: ['흐리다', '뜨겁다', '맑다'], ok: 2, tip: '淸(맑을 청) — 푸른 물처럼 맑다' },
    { q: '"청명에는 ○○○를 꽂아도 싹이 난다"', a: ['부지깽이', '숟가락', '돌멩이'], ok: 0, tip: '그만큼 나무가 잘 사는 때라 이 무렵에 나무를 심는다' },
    { q: '진달래 꽃잎을 얹어 부친 떡은?', a: ['시루떡', '화전', '백설기'], ok: 1, tip: '화전(花煎) — 찹쌀 반죽에 꽃잎을 얹어 지진다' },
    { q: '한식날 조상 산소를 돌보는 일은?', a: ['성묘', '김장', '타작'], ok: 0, tip: '한식은 청명과 같은 날이거나 다음 날이다' },
    { q: '청명은 양력으로 언제쯤일까?', a: ['12월 22일', '8월 8일', '4월 5일 무렵'], ok: 2, tip: '춘분 다음 절기, 4월 5일 무렵. 식목일과 비슷하다' },
  ],
};
