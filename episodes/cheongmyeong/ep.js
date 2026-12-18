// 7편 청명 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「나무 심기」 · 이벤트 「화전 부치기」 · 시작 이야기는 spring.js
// 그림은 assets/img/cheongmyeong/ (힉스필드 나노바나나3 시트를 잘라 씀). 소리는 assets/snd/sfx_*.mp3 · cheongmyeong_*.mp3
export const EP = {
  id: 'cheongmyeong', no: 7, name: '청명', kind: '절기', date: '2027-04-05',
  title: '7편 · 청명', card: 'ep07', cardZoom: 1.45, dexBase: 400, weather: 'petal',
  // 숨는 곳: 소나무 언덕 · 묘목 더미 · 진달래 덤불 · 바위 · 정자
  tempt: { yeot: '냠냠', tavern: '드르렁' }, hideAt: '진달래 덤불·묘목 더미',
  meaning: '하늘이 맑아지는 날. 부지깽이를 꽂아도 싹이 난다고 했다.',
  hanja: '木', hanjaRead: '木 (나무 목)',
  work: '묘목 심기', lure: '화전 솥', feast: '진달래 화전과 쑥국',
  mealBy: 'herbs', mealAt: [8, 15], mealTitle: ['오늘은 보리밥에 쑥국', '진달래 화전이 올랐다!', '꽃놀이 한 상이다!'], herbWord: '꽃잎·찹쌀 {n}번',
  anim: { work: ['h_work', 0.88, 'prog'] },
  wt: { fixed: '나무 한 그루!', done: '다 심었다!', lureName: '화전' },
  w: {
    sheet: '나무', unit: '그루', doing: '심는 중', noun: '묘목 심기',
    goalCry: '나무 {n}그루를 심어라!', goalDone: '다 심었다', gotWord: '심은', doneWord: '심었다',
    doneName: '심은 나무', doVerb: '심으면', bolt: '몇 그루 심으면 또 튄다!', mine: '묘목', lostSay: '도깨비가 묘목 {n}그루를 다 뽑아 갔다!',
    result: '청명 편 결과', intro: '맑은 청명날, 흥부는 삽을 던지고 화전 냄새를 따라갔다!',
    howWork: '잡으면 그 자리에 묘목을 심는다. 화면을 빠르게 눌러 파고, 세우고, 덮고, 밟는다',
    howWork2: '빠르게 눌러 묘목 심기', round0: '흥부를 잡은 자리가 나무 심을 자리! 마당을 숲으로 만들어라!', pick: '8그루를 다 심으면 마당이 바로 끝난다 — 바람을 등지면 빨라진다!',
    lureTip: '바닥의 [화전] 쪽으로 꾀어내면 화전을 집어 먹는다', lurePop: '화전이다! 먹느라 정신없다',
    tipBig: '팁: 바람을 등지고 달리면 흥부보다 빨라요!',
  },
  story: { fy: [0.15, 0.6], list: [[0, .8], [1, .7], [2, .5], [3, .35], [2, .2], [3, .35], [4, .6], [5, .8], [6, .4], [7, .3], [8, .4], [9, .7], [10, .6], [11, 1.1]],
    cap: [[0, '청명이다! 하늘 맑은 날 나무를 심자.'], [2.0, '휘이잉~ 봄바람이 갓을 흔든다!'], [2.9, '그 틈에 흥부가 삽을 던지고 튄다!'], [4.3, '킁킁… 이 고소한 냄새는?'], [6.1, '화전은 나무 심고 먹는 거다, 흥부야!']],
    snd: [[.2, 'birds'], [.9, 'shovel'], [2.0, 'whistle'], [2.9, 'jump'], [4.4, 'sizzle'], [6.1, 'cheongmyeong_nolbu2', 1]] },
  mini: { kind: 'water', name: '나무 심기', open: '바가지 1·물동이 3·묘목 5가 모이면 열려요', mats: [['bagaji', '바가지', 'ic_bagaji'], ['muldong', '물동이', 'ic_muldong'], ['myomok', '묘목', 'ic_myomok']] },
  event: { kind: 'hwajeon', name: '화전 부치기', unit: '장', goal: 10, desc: '진달래 화전을 노릇하게 뒤집어 이웃과 나눠 먹는다' },
  img: ['fail', 'h_write', 'griddle', 'cake_0', 'cake_1', 'h_pour_0', 'h_pour_1', 'h_pour_2', 'h_pour_3', 'bg1', 'bg2', 'bg3', 'fg_branch', 'fg_tree', 's_straw', 's_jang', 's_well', 's_yeot', 's_tavern', 'i_paper', 'p_che', 'minibg', 'evbg', 'sq_pay', 'sq_bowl', 'sq_meal', 'sq_feast', 'intro', 'h_walk_0', 'h_walk_1', 'h_walk_2', 'h_walk_3', 'h_walk_4', 'h_walk_5', 'h_work_0', 'h_work_1', 'h_work_2', 'h_work_3', 'h_work_4', 'h_work_5', 'mg_h_0', 'mg_h_1', 'mg_h_2', 'mg_h_3', 'mg_h_4', 'mg_h_5', 'ev_n_0', 'ev_n_1', 'ev_n_2', 'ev_n_3', 'ev_n_4', 'ev_n_5', 'ic_myomok', 'ic_muldong', 'ic_bagaji', 'hwajeon', 'sapling', 'basket'],
};
