// 25편 대설 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 겨울 여섯 편, 제작지침 19-70)
// 본게임: 흥부가 장작을(를) 지고 장작 자리(으)로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 겨울 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'winter',
  test: { work: '나른 장작', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["daeseolji", "doki"]} },
  lab: { season: '25편 대설', work: { key: 'fixed', name: '나른 장작', unit: '단' }, itemer: { bag: ['daeseolji'], name: '눈 지게' }, over: {} },
  tune(T) {
    T.breach = {
      n: [3, 3, 3], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { goguma: 0.6, bujang: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { geonmok: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 330 };
    T.work.tapsPerSheet = [5, 5, 6];
    T.frogs = { n: [3, 4, 4], hop: [0.7, 1.8], stun: 0.5, pay: 8 };   // 메뚜기: 부딪히면 놀부가 깜짝, 뛰어넘으며 잡으면 덤
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '장작 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'hoppers', name: '눈토끼 떼 날', desc: '눈토끼가 둘씩 더!', f: T => { T.frogs.n = T.frogs.n.map(v => v + 2); } },
    { id: 'plain', name: '조용한 대설', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "대설(大雪)은 무슨 뜻일까?", a: ["눈이 많이 내린다", "눈이 조금 내린다", "비가 내린다"], ok: 0, tip: "대설 — 큰 눈이 내린다" },
    { q: "白 은 무슨 뜻일까?", a: ["검다", "희다", "붉다"], ok: 1, tip: "白(흰 백)" },
    { q: "\"대설에 눈이 많이 오면\"이라 하면 이듬해는?", a: ["풍년이 든다", "가뭄이 든다", "더워진다"], ok: 0, tip: "눈이 많으면 풍년이 든다고 믿었다" },
    { q: "처마 끝에 얼어붙어 매달린 물은?", a: ["고드름", "이슬", "서리"], ok: 0, tip: "고드름" },
    { q: "대설은 겨울의 몇 번째 절기일까?", a: ["셋째", "첫째", "마지막"], ok: 0, tip: "대설 다음은 동지" },
    { q: "대설은 양력으로 언제쯤일까?", a: ["12월 7일 무렵", "9월 8일 무렵", "6월 6일 무렵"], ok: 0, tip: "12월 7일 무렵" },
  ],
};
