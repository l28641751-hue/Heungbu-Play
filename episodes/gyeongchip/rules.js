// 5편 경칩 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다.
// 본게임: 겨울잠 자는 흥부를 잡아 [깨우기 두드리기] → 물통 지고 고로쇠나무로(계속 눌러 따라가기, 19-44) → [고로쇠 물 받기 두드리기]. 한 통 받을 때마다 흥부가 또 존다
// 절기 규칙: 개구리가 폴짝폴짝 뛰어다닌다 — 부딪히면 놀부가 깜짝 놀라 멈칫, 뛰어넘으면 엽전
export const RULES = {
  test: { work: '받은 고로쇠 물', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'], '절기 일': ['jong', 'chae'] } },
  lab: { season: '5편 경칩', work: { key: 'fixed', name: '받은 고로쇠 물', unit: '통' }, itemer: { bag: ['jong'], name: '종' }, over: {} },
  tune(T) {
    T.breach = {
      n: [4, 4, 4], loads: 1, wake: [4, 4, 3],       // 마당마다 물 받을 나무 수 · 한 그루에 한 통 · 흥부를 깨우는 두드리기
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.6, 2.7], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],   // 따라가기는 우수와 같다 (19-44)
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.simple = { ...T.simple, after: [[1, 1], [1, 2], [2, 2]], value: 295 };
    T.work.tapsPerSheet = [5, 5, 5];                 // 한 통 받는 두드리기
    T.frogs = { n: [2, 3, 4], hop: [0.9, 2.2], stun: 0.6, pay: 6 };
    T.herb = { n: [[5, 6], [7, 9], [6, 8]], val: 13, split: { gorosoe: 0.6, buchu: 0.4 } };   // 나무 밑에 떨어지는 고로쇠 물방울 · 봄 부추
    T.mats.commonSplit = { daerong: 0.5, dotori: 0.3, pat: 0.2 };
  },
  mods: [
    { id: 'thunder', name: '첫 천둥 친 날', desc: '개구리가 모두 깼다! 대신 고로쇠 물 값 1.2배', f: T => { T.frogs.n = T.frogs.n.map(v => v + 3); T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'thaw', name: '땅 풀린 날', desc: '녹은 땅에서 엽전이 반짝! 바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'sapday', name: '고로쇠 물 넘치는 날', desc: '물방울과 봄 부추가 두 배', f: T => { T.herb.n = T.herb.n.map(r => r.map(v => v * 2)); } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '장날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 경칩', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '경칩(驚蟄)은 무슨 뜻일까?', a: ['벌레와 개구리가 놀라 깬다', '첫눈이 온다', '벼가 익는다'], ok: 0, tip: '경칩 — 겨울잠 자던 동물이 놀라 깨어난다' },
    { q: '雷 는 무슨 뜻일까?', a: ['구름', '천둥', '바람'], ok: 1, tip: '雷(우레 뢰) — 봄을 알리는 첫 천둥' },
    { q: '경칩 무렵 나무에서 받아 마시는 물은?', a: ['고로쇠 물', '감주', '소금물'], ok: 0, tip: '고로쇠 물은 뼈에 좋다고 골리수(骨利水)라 불렀다' },
    { q: '경칩에 보리 뿌리가 세 가닥이면?', a: ['흉년', '비가 안 온다', '풍년'], ok: 2, tip: '보리 뿌리 점 — 세 가닥이면 풍년, 한 가닥이면 흉년' },
    { q: '겨울잠을 자는 동물은?', a: ['개구리', '닭', '소'], ok: 0, tip: '개구리 · 뱀 · 곰이 겨울잠을 잔다' },
    { q: '경칩은 양력으로 언제쯤일까?', a: ['5월 5일', '3월 6일 무렵', '10월 8일'], ok: 1, tip: '우수 다음 절기, 3월 6일 무렵' },
  ],
};
