// 20편 추분 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-20 가을 일곱 편, 제작지침 19-70)
// 본게임: 흥부를 잡은 자리에서 볏단 묶기(두드리기, 입춘 틀). 가을 도깨비는 2·3·3마리, 팥 주머니 · 부적(19-53)
export const RULES = {
  season: 'autumn',
  test: { work: '마친 볏단', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["saenat"]} },
  lab: { season: '20편 추분', work: { key: 'fixed', name: '마친 볏단', unit: '단' }, itemer: { bag: ['saenat'], name: '새 낫' }, over: {} },
  tune(T) {
    T.orders = [6, 6, 6];   // 제자리 일감(입춘 틀): 마당마다 같은 수(19-43)
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { iusak: 0.6, byeotjip: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { daebaguni: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 195 };
    T.work.tapsPerSheet = [7, 7, 7];
    T.frogs = { n: [3, 4, 4], hop: [0.7, 1.8], stun: 0.5, pay: 8 };   // 메뚜기: 부딪히면 놀부가 깜짝, 뛰어넘으며 잡으면 덤
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '볏단 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'hoppers', name: '메뚜기 떼 날', desc: '메뚜기가 둘씩 더!', f: T => { T.frogs.n = T.frogs.n.map(v => v + 2); } },
    { id: 'plain', name: '조용한 추분', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "추분(秋分)은 어떤 날일까?", a: ["낮과 밤의 길이가 같다", "낮이 가장 길다", "밤이 가장 길다"], ok: 0, tip: "추분 — 가을의 한가운데, 낮밤이 같다" },
    { q: "米 는 무슨 뜻일까?", a: ["보리", "쌀", "콩"], ok: 1, tip: "米(쌀 미)" },
    { q: "벼를 베어 묶은 단은?", a: ["볏단", "보릿단", "나뭇단"], ok: 0, tip: "볏단을 세워 말린다" },
    { q: "곡식 낟알을 털어 내는 일은?", a: ["타작", "모내기", "김매기"], ok: 0, tip: "도리깨로 타작을 한다" },
    { q: "\"○○○도 한철\"", a: ["메뚜기", "개구리", "참새"], ok: 0, tip: "좋은 때는 짧다는 말" },
    { q: "추분은 양력으로 언제쯤일까?", a: ["9월 23일 무렵", "3월 21일 무렵", "12월 22일 무렵"], ok: 0, tip: "9월 23일 무렵" },
  ],
};
