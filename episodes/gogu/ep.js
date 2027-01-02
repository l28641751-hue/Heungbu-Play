// 8편 곡우 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「볍씨 담그기」 · 이벤트 「못자리 참새 쫓기」 · 시작 이야기는 spring.js
// 그림은 assets/img/gogu/ (힉스필드 나노바나나3 시트를 잘라 씀). 소리는 assets/snd/sfx_*.mp3 · gogu_*.mp3
export const EP = {
  id: 'gogu', no: 8, name: '곡우', kind: '절기', date: '2027-04-20',
  title: '8편 · 곡우', card: 'ep08', cardZoom: 1.45, dexBase: 500, weather: 'rain',
  // 숨는 곳: 볍씨 가마니 · 장독 · 차나무 · 물레방앗간 · 원두막
  tempt: { yeot: '첨벙♪', tavern: '꿀꺽' }, hideAt: '볍씨 가마니·차나무',
  meaning: '곡식을 깨우는 봄비가 내린다. 볍씨를 담가 못자리를 만든다.',
  hanja: '穀', hanjaRead: '穀 (곡식 곡)',
  work: '볍씨 가마니 나르기', lure: '지우산', feast: '쑥버무리와 첫물차',
  mealBy: 'herbs', mealAt: [8, 14], mealTitle: ['오늘은 보리밥에 쑥버무리', '첫물차까지 올랐다!', '봄비 온 날 한 상이다!'], herbWord: '찻잎·볍씨 {n}번',
  anim: { carry: ['h_walk', 0.88], work: ['th_h', 0.88, 'throw'] },
  wt: {
    carryFirst: '볍씨 가마니 지고 물독으로!', carryNext: '다음 물독으로!', lost: '놓쳤다! 가마니를 내던지고 튄다!', load: '볍씨가 좌르르!', fixed: '볍씨 한 섬 담갔다!',
    call: '물독', calls: '빗물 받은 물독이 기다린다!', target: '▼ 여기! 볍씨 붓기', site: '물독', follow: '흥부 따라붙기', done: '다 담갔다!', lureName: '지우산',
  },
  w: {
    sheet: '볍씨', unit: '섬', doing: '담그는 중', noun: '볍씨 담그기',
    goalCry: '볍씨 {n}섬을 담가라!', goalDone: '다 담갔다', gotWord: '담근', doneWord: '담갔다',
    doneName: '담근 볍씨', doVerb: '담그면', bolt: '한두 섬 담그면 또 튄다!', mine: '볍씨', lostSay: '도깨비가 볍씨 {n}섬을 다 흩어 놓았다!',
    result: '곡우 편 결과', intro: '곡우 봄비에 길은 미끌미끌, 흥부는 우산 쓰고 줄행랑!',
    howWork: '잡으면 흥부가 볍씨 가마니를 지고 물독으로 간다. 계속 눌러 따라가고, 닿으면 빠르게 눌러 볍씨를 붓는다',
    howWork2: '계속 눌러 따라가 볍씨 붓기', round0: '흥부를 잡아 볍씨를 물독에 담가라! 웅덩이는 뛰어넘어라!', pick: '5섬을 다 담그면 마당이 바로 끝난다 — 미끄러지다 흥부와 부딪히면 그대로 잡는다!',
    lureTip: '바닥의 [지우산] 쪽으로 꾀어내면 우산을 쓰고 논다', lurePop: '빙글빙글~ 우산 돌리느라 정신없다',
    tipBig: '팁: 웅덩이는 [뛰기]로 넘어요. 흥부도 웅덩이에서 꽈당!',
  },
  story: { fy: [0.75, 0.75], list: [[0, 1.1], [1, .3], [0, .0], [1, .35], [2, .9], [3, 1.1], [4, .35], [4, .35], [5, 1.5]],
    cap: [[0, '곡우에 봄비가 내린다. 볍씨 나를 날이구나!'], [1.1, '어이쿠, 길이 미끌미끌!'], [1.75, '꽈당! 가마니는 꼭 안았네.'], [2.65, '하하하, 흥부야 꼴좋다~'], [3.75, '어, 어어? 형님도 꽈당!']],
    snd: [[1.1, 'whistle'], [1.75, 'splash'], [2.65, 'laughN', 1], [3.75, 'boing'], [4.4, 'splash'], [4.6, 'thud']] },
  mini: { kind: 'seed', name: '볍씨 담그기', open: '독 1·되 3·볍씨 섬 5가 모이면 열려요', mats: [['dok', '독', 'ic_dok'], ['doe', '되', 'ic_doe'], ['byeosseom', '볍씨 섬', 'ic_seom']] },
  event: { kind: 'sparrow', name: '못자리 참새 쫓기', unit: '떼', goal: 10, desc: '못자리에 내려앉는 참새를 훠이훠이 쫓아 모를 지킨다' },
  img: ['st_f', 'th_h_0', 'th_h_1', 'th_h_2', 'th_h_3', 'st_p', 'fail', 'h_write', 'sparrow_0', 'sparrow_1', 'jebi_0', 'jebi_1', 'bg1', 'bg2', 'bg3', 'fg_branch', 'fg_tree', 's_straw', 's_jang', 's_well', 's_yeot', 's_tavern', 'i_paper', 'p_che', 'minibg', 'evbg', 'sq_pay', 'sq_bowl', 'sq_meal', 'sq_feast', 'intro', 'h_walk_0', 'h_walk_1', 'h_walk_2', 'h_walk_3', 'h_walk_4', 'h_walk_5', 'h_work_0', 'h_work_1', 'h_work_2', 'h_work_3', 'h_work_4', 'h_work_5', 'mg_h_0', 'mg_h_1', 'mg_h_2', 'mg_h_3', 'mg_h_4', 'mg_h_5', 'ev_n_0', 'ev_n_1', 'ev_n_2', 'ev_n_3', 'ev_n_4', 'ev_n_5', 'ic_dok', 'ic_doe', 'ic_seom', 'jar'],
};
