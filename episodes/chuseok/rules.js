// 19편 추석 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 가을 일곱 편, 제작지침 19-70)
// 본게임: 흥부가 차례 재료을(를) 지고 차례상(으)로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 가을 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'autumn',
  test: { work: '나른 차례 재료', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["jangjige", "jangbaguni"]} },
  lab: { season: '19편 추석', work: { key: 'fixed', name: '나른 차례 재료', unit: '가지' }, itemer: { bag: ['jangjige'], name: '장 지게' }, over: {} },
  tune(T) {
    T.breach = {
      n: [4, 4, 4], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { toran: 0.6, bam: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { beoseon: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 260 };
    T.work.tapsPerSheet = [5, 5, 6];
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '차례 재료 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'fullmoon', name: '보름달 밝은 날', desc: '재료가 두 배로 반짝', f: T => { T.herb.n = T.herb.n.map(r => r.map(v => v * 2)); } },
    { id: 'plain', name: '조용한 추석', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "추석을 다른 말로 무엇이라 할까?", a: ["한가위", "설날", "단오"], ok: 0, tip: "한가위 — 팔월의 한가운데" },
    { q: "夕 는 무슨 뜻일까?", a: ["아침", "저녁", "낮"], ok: 1, tip: "夕(저녁 석) — 추석은 가을 저녁 달이 밝은 날" },
    { q: "추석에 빚어 먹는 떡은?", a: ["송편", "떡국", "화전"], ok: 0, tip: "햅쌀로 송편을 빚는다" },
    { q: "추석 밤 손잡고 둥글게 도는 놀이는?", a: ["강강술래", "씨름", "그네뛰기"], ok: 0, tip: "보름달 아래 강강술래" },
    { q: "추석은 음력 몇 월 며칠일까?", a: ["팔월 보름", "정월 초하루", "오월 단오"], ok: 0, tip: "음력 8월 15일" },
    { q: "추석에 조상께 올리는 것은?", a: ["차례", "고사", "굿"], ok: 0, tip: "햇곡식과 햇과일로 차례를 지낸다" },
    { q: "신라 때 두 편으로 나뉘어 길쌈을 겨루던 놀이는?", a: ["가배", "차전놀이", "줄다리기"], ok: 0, tip: "가배 — 한가위라는 말이 여기서 나왔다고 한다" },
  ],
};
