// 3편 우수 — 규칙(장터 소식·서당 문제·숫자 조정). 그리기 없이 node에서도 돈다.
export const RULES = {
  // 아이템 시험(tools/sim_game.mjs)의 묶음 — 아이템이 하는 일에 맞는 잣대로 잰다. 우수의 일은 '터진 곳 메우기'
  test: { work: '메운 터진 곳', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot', 'piri'], 도깨비: ['dotori'], 점수: ['bokjori'], '절기 일': ['dorong', 'shovel', 'sack'] } },
  // 재미연구소 측정 조건(funlab_v2.js COND) — 우수의 일은 터진 곳 메우기, 아이템꾼은 우수 아이템을 챙긴다. over에 기준 합격선을 바꿀 때는 까닭을 꼭 적는다
  lab: { season: '3편 우수', work: { key: 'fixed', name: '메운 터진 곳', unit: '곳' }, itemer: { bag: ['dorong'], name: '도롱이' }, over: {} },
  // 우수만의 규칙 (기획안 둘째 판 3장): 터진 곳을 찾아가 메우고, 물이 차오르고, 나물을 캐고, 도깨비가 구멍을 낸다
  tune(T) {
    T.breach = {
      n: [4, 4, 4], loads: 2,              // 마당마다 터진 곳 수, 한 곳을 메우는 흙짐 수
      carry: 300, push: 0.25, talkEvery: 2.4,   // 흙짐 지고 가는 걸음, 놀부가 바짝 붙으면 더 빨라지는 폭, 말 거는 사이
      pace: [2.5, 2.8, 3.1],               // 흥부를 놓치지 않으려면 1초에 몇 번 눌러야 하나 (마당마다 조금씩 빨라진다)
      near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],   // 바짝 붙은 사이, 이만큼 벌어지면 튄다, 알려 주는 때, 짐 지는 동안 기다려 주는 초(판의 첫 짐 · 그다음)
      drain: 0.2, floodH: 0.8, wade: 0.25, // 한 곳 메우면 빠지는 물, 물이 마당을 덮는 높이, 물속 걸음 −25%
      newAfter: 5, callEvery: 7,           // 도깨비가 다시 낸 구멍까지 다 메운 뒤 또 터지기까지(초), 터진 곳을 알려 주는 간격
      herbs: [[5, 6], [9, 11], [6, 8]], herbVal: 13,   // 마당마다 냉이·달래 포기 수(둘째 마당 논두렁에 가장 많다), 한 포기 값(닢). 놀부가 지나가며 캐므로 주운 엽전처럼 놀부 몫
      dokGo: 0.5, dokHole: 4, shoo: 170,   // 도깨비가 둑으로 갈 확률, 구멍 내는 데 걸리는 초, 놀부가 다가가면 쫓아오는 거리
    };
    T.orders = T.breach.n.slice();                 // 임무는 '터진 곳 몇 군데'
    T.simple = { ...T.simple, after: [[1, 1], [1, 2], [2, 3]], value: 270 };   // 본게임 네 마디는 입춘과 같다(19-43). 한두 곳 막으면 흥부가 튄다 · 한 곳 값(닢)
    T.work.tapsPerSheet = [6, 6, 6];               // 흙짐 한 짐 두드리기
    T.water = { time: [48, 45, 42] };              // 아무것도 안 막으면 이 초에 물이 다 찬다 (셋째 마당이 가장 빠르다)
    T.mats.commonSplit = { beodeul: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 버들강아지가 나온다
  },
  mods: [
    { id: 'rain', name: '봄비 오는 날', desc: '물이 빨리 차오른다 — 대신 메운 값 1.2배', f: T => { T.water.time = T.water.time.map(v => v / 1.2); T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'thaw', name: '얼음 풀린 날', desc: '개울가에 엽전이 반짝! 바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'naengi', name: '냉이 풍년', desc: '논두렁 냉이·달래가 두 배', f: T => { T.breach.herbs = T.breach.herbs.map(r => r.map(v => v * 2)); } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '장날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 우수', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '우수(雨水)는 무슨 뜻일까?', a: ['눈이 녹아 비가 된다', '첫눈이 온다', '서리가 내린다'], ok: 0, tip: '우수 — 눈이 녹아 비가 되고 얼음이 풀린다' },
    { q: '雨 는 무슨 뜻일까?', a: ['불', '비', '나무'], ok: 1, tip: '雨(비 우) — 하늘에서 비가 내리는 모양' },
    { q: '우수에 풀리는 것은?', a: ['얼음', '매듭', '신발 끈'], ok: 0, tip: '"우수 경칩에 대동강 물이 풀린다"' },
    { q: '봄에 논둑을 고치는 까닭은?', a: ['보기 좋으라고', '논에 물을 가두려고', '개구리 집 지으려고'], ok: 1, tip: '둑이 무너지면 물이 새서 모를 못 심는다' },
    { q: '우수 무렵 논두렁에서 캐는 봄나물은?', a: ['냉이와 달래', '배추와 무', '고구마'], ok: 0, tip: '냉잇국·달래 무침은 봄 입맛을 깨운다' },
    { q: '우수는 양력으로 언제쯤일까?', a: ['2월 19일 무렵', '6월 6일', '10월 8일'], ok: 0, tip: '입춘 다음 절기, 2월 19일 무렵' },
  ],
};
