// 2편 설날 — 규칙(장터 소식 · 서당 문제 · 숫자). 그리기 없이 node에서도 돈다. (2026-12-23 명절 두 편, 제작지침 게임 7-5, tools/make_holiday.py 로 만듦)
// 본게임: 흥부가 세배을(를) 지고 어른 댁(으)로 간다(계속 눌러 따라가기, 19-44) → [내려놓기 두드리기]. 도깨비는 봄 규칙(첫 마당에는 없다)
export const RULES = {
  test: { work: '나른 세배', groups: {"잡기": ["ggultteok"], "점수": ["bokjori"], "절기 일": ["seolpi", "jeolbangseok"]} },
  lab: { season: '2편 설날', work: { key: 'fixed', name: '나른 세배', unit: '집' }, itemer: { bag: ['seolpi'], name: '설피' }, over: {} },
  tune(T) {
    T.breach = {
      n: [5, 5, 5], loads: 1,
      carry: 300, push: 0.25, talkEvery: 2.4, pace: [2.4, 2.7, 2.9], near: 160, lose: 640, warn: 0.45, lead: [1.4, 0.5],
      drain: 0, floodH: 0, wade: 0, newAfter: 3, callEvery: 8, dokGo: 0,
    };
    T.breach.back = 150;   // 놀부가 아이들 뒤에서 따라가는 거리(그림만)
    T.breach.side = 196; T.breach.pad = { w: 160, h: 82 };   // 평상 옆에 엎드리는 거리 · 평상 자리(떨어진 것은 그 앞으로)
    T.orders = T.breach.n.slice();
    T.herb = { n: [[4, 5], [5, 6], [5, 6]], val: 13, split: { yakgwa: 0.6, gangjeong: 0.4 } };   // 마당에 떨어진 계절 재료
    T.mats.commonSplit = { heonjegi: 0.5, dotori: 0.3, pat: 0.2 };   // 뒤지면 나오는 것
    T.simple = { ...T.simple, after: [[1, 2], [1, 2], [2, 3]], value: 215 };
    T.work.tapsPerSheet = [7, 8, 8];
    T.eat = { mul: 0.75 };   // 놀부가 뒤처지면 흥부가 세뱃돈으로 엿을 사 먹어 그 집 세배 값이 준다
  },
  mods: [
    { id: 'goodday', name: '볕 좋은 날', desc: '세배 값 1.2배', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); } },
    { id: 'lucky', name: '복 많은 날', desc: '마당마다 메밀묵 1개 더', f: T => { T.mukStart += 1; } },
    { id: 'coinrain', name: '장 서는 날', desc: '바닥 엽전 두 배', f: T => { T.groundCoins *= 2; T.coinRespawn /= 2; } },
    { id: 'dokfest', name: '도깨비 잔칫날', desc: '도깨비가 일찍 오지만 마당마다 메밀묵 1개 더', f: T => { T.dokkaebi.first = T.dokkaebi.first.map(v => v == null ? null : Math.max(5, v - 8)); T.mukStart += 1; } },
    { id: 'sweet', name: '세뱃돈 두둑한 날', desc: '세배 값 1.2배, 대신 흥부가 엿을 더 사 먹는다', f: T => { T.simple.value = Math.round(T.simple.value * 1.2); T.eat.mul = 0.65; } },
    { id: 'plain', name: '조용한 설날', desc: '오늘은 별일 없겠지…', f: () => {} },
  ],
  quiz: [
    { q: "설날은 언제일까?", a: ["음력 1월 1일", "음력 8월 15일", "양력 12월 25일"], ok: 0, tip: "음력 정월 초하루, 새해 첫날" },
    { q: "新 은 무슨 뜻일까?", a: ["새롭다", "오래되다", "크다"], ok: 0, tip: "新(새 신) — 새해" },
    { q: "설날 아침에 먹고 한 살을 더 먹는 음식은?", a: ["떡국", "송편", "팥죽"], ok: 0, tip: "흰 가래떡을 썰어 끓인 떡국" },
    { q: "설날 어른께 절하며 새해 인사를 드리는 것은?", a: ["세배", "차례", "성묘"], ok: 0, tip: "세배를 드리면 덕담을 들려주신다" },
    { q: "긴 널빤지 양 끝에서 번갈아 뛰어오르는 놀이는?", a: ["널뛰기", "그네뛰기", "줄다리기"], ok: 0, tip: "설날에 하던 놀이" },
    { q: "윷놀이에서 윷가락 넷이 모두 엎어지면?", a: ["모", "도", "걸"], ok: 0, tip: "모는 다섯 칸, 한 번 더 던진다" },
  ],
};
