// 6편 춘분 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다.
// 본게임: 달아나는 흥부를 잡으면 놀부가 논까지 끌고 와서, 논에서 소가 논을 간다(끌고 오기 19-55, 계속 눌러 따라가기 19-44). 갈고 난 고랑은 논에 남는다
// 절기 규칙: 머슴날 — 일꾼 옆을 지나가면 송편을 하나씩 건넨다. 송편을 먹은 일꾼이 다음 고랑을 거들어 그만큼 짧아진다
export const RULES = {
  test: { work: '간 고랑', groups: { 잡기: ['jipsin', 'ojul', 'ggultteok', 'nureongi', 'yeot'], 도깨비: ['dotori'], 점수: ['bokjori'], '절기 일': ['kkolb', 'songb'] } },
  lab: { season: '6편 춘분', work: { key: 'fixed', name: '간 고랑', unit: '고랑' }, itemer: { bag: ['kkolb'], name: '꼴 다발' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1, plow: [1250, 1450, 1400],   // 마당마다 갈 고랑 수 · 한 고랑 길이
      field: { x0: 1730, x1: 2980, lanes: [548, 566, 584, 602], min: 600 },   // 논(둘째 배경의 갈아 놓은 땅) — 고랑은 이 안에서만(19-55). 논까지 걸어간 만큼 고랑이 짧아지되 적어도 min
      carry: 330, push: 0.25, talkEvery: 2.4, pace: [2.5, 2.8, 3.0], near: 170, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 99, callEvery: 99, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.simple = { ...T.simple, after: [[1, 1], [1, 2], [1, 2]], value: 220 };
    T.feed = { n: [3, 3, 3], pay: 15, help: 0.4 };   // 마당마다 일꾼 셋 · 건넬 때 받는 닢 · 다음 고랑이 이만큼 짧아진다
    T.herb = { n: [[5, 6], [7, 9], [6, 8]], val: 13, split: { kkol: 0.6, saekki: 0.4 } };   // 소 먹일 꼴 · 새끼줄
    T.mats.commonSplit = { bukchae: 0.5, dotori: 0.3, pat: 0.2 };
  },
  mods: [
    { id: 'nongak', name: '풍물패 온 날', desc: '일꾼이 마당마다 둘 더 나온다', f: T => { T.feed.n = T.feed.n.map(v => v + 2); } },
    { id: 'strongox', name: '황소 기운 좋은 날', desc: '소가 빠르다! 바짝 따라가면 밭 값 1.2배', f: T => { T.breach.carry *= 1.1; T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'coinrain', name: '장꾼 지나간 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'market', name: '장날', desc: '목표 상금 1.5배', f: T => { T.orderBonus = T.orderBonus.map(v => Math.round(v * 1.5)); } },
    { id: 'plain', name: '조용한 춘분', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: '춘분(春分)에 같아지는 것은?', a: ['낮과 밤의 길이', '해와 달의 크기', '소와 말의 수'], ok: 0, tip: '춘분 — 낮과 밤의 길이가 같다. 이제 낮이 더 길어진다' },
    { q: '春 은 무슨 뜻일까?', a: ['여름', '봄', '가을'], ok: 1, tip: '春(봄 춘) — 햇볕에 풀이 돋는 모양' },
    { q: '머슴날 일꾼에게 나눠 준 떡은?', a: ['가래떡', '인절미', '나이만큼의 송편'], ok: 2, tip: '나이떡 — 나이 수만큼 송편을 주고 한 해 농사를 부탁했다' },
    { q: '봄에 밭을 가는 까닭은?', a: ['흙을 부드럽게 하려고', '돌을 심으려고', '개를 산책시키려고'], ok: 0, tip: '땅을 뒤집어 주면 씨앗이 뿌리를 잘 내린다' },
    { q: '소가 끌어 밭을 가는 연장은?', a: ['맷돌', '쟁기', '절구'], ok: 1, tip: '쟁기 — 소 어깨에 멍에를 얹어 끌게 한다' },
    { q: '춘분은 양력으로 언제쯤일까?', a: ['3월 21일 무렵', '1월 1일', '9월 23일'], ok: 0, tip: '경칩 다음 절기, 3월 21일 무렵' },
  ],
};
