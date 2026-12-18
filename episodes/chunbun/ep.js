// 6편 춘분 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「머슴날 풍물」 · 이벤트 「밭 갈기 경주」 · 시작 이야기는 spring.js
// 그림은 assets/img/chunbun/ (힉스필드 나노바나나3 시트를 잘라 씀). 소리는 assets/snd/sfx_*.mp3 · chunbun_*.mp3
export const EP = {
  id: 'chunbun', no: 6, name: '춘분', kind: '절기', date: '2027-03-21',
  title: '6편 · 춘분', card: 'ep06', cardZoom: 1.45, dexBase: 300, weather: 'petal',
  // 숨는 곳: 볏단 · 외양간 · 송편 시루 · 북 더미 · 원두막
  tempt: { yeot: '둥둥♪', tavern: '꿀꺽' }, hideAt: '볏단·외양간',
  meaning: '낮과 밤의 길이가 같은 날. 일꾼에게 송편을 나눠 주고 밭을 간다.',
  hanja: '春', hanjaRead: '春 (봄 춘)',
  work: '소 몰아 밭 갈기', lure: '상모', feast: '나이떡 송편과 콩나물국',
  mealBy: 'herbs', mealAt: [6, 11], mealTitle: ['오늘은 보리밥에 콩나물국', '나이떡 송편이 올랐다!', '머슴날 잔칫상이다!'], herbWord: '꼴·새끼줄 {n}번',
  anim: { carry: ['h_walk', 1.3], work: ['h_walk', 1.3, 'still'], plow: true },
  wt: {
    carryFirst: '이랴! 소 몰고 밭 갈러 가자!', carryNext: '다음 고랑으로!', lost: '놓쳤다! 고삐를 놓고 튄다!', load: '한 고랑 끝!', fixed: '한 고랑 다 갈았다!',
    follow: '소 따라붙기', done: '다 갈았다!', lureName: '상모',
  },
  w: {
    sheet: '밭', unit: '고랑', doing: '가는 중', noun: '밭 갈기', one: '고랑',
    goalCry: '밭 {n}고랑을 갈아라!', goalDone: '다 갈았다', gotWord: '간', doneWord: '갈았다',
    doneName: '간 밭', doVerb: '갈면', bolt: '한두 고랑 갈면 또 튄다!', mine: '밭고랑', lostSay: '도깨비가 간 밭 {n}고랑을 다 밟아 놓았다!',
    result: '춘분 편 결과', intro: '머슴날 송편만 날름 먹고 흥부가 내뺐다!',
    howWork: '잡으면 그 자리에서 흥부가 소를 몰아 밭을 간다. 계속 눌러야 놀부가 따라간다 — 멈추면 흥부가 튄다!',
    howWork2: '계속 눌러 소 따라가기', round0: '일꾼에게 송편을 나눠 주고, 흥부를 잡아 밭을 갈아라!', pick: '5고랑을 다 갈면 마당이 바로 끝난다 — 송편을 받은 일꾼은 다음 고랑을 거들어 준다!',
    lureTip: '바닥의 [상모] 쪽으로 꾀어내면 상모를 돌린다', lurePop: '빙글빙글~ 상모 돌리느라 정신없다',
    tipBig: '팁: 일꾼 옆을 지나가면 송편을 주고, 다음 고랑이 짧아져요!',
  },
  story: { fy: [0.2, 0.8], list: [[0, .6], [1, .6], [2, .7], [3, .6], [4, .6], [5, .8], [6, .6], [7, .25], [8, .25], [7, .2], [8, .25], [9, .25], [10, .35], [11, 1.2]],
    cap: [[0, '춘분은 머슴날! 나이만큼 송편을 먹는 날이다.'], [1.9, '흥부도 슬쩍 줄을 섰네?'], [3.1, '송편만 먹고 내빼는 흥부!'], [3.9, '먹었으면 밭을 갈아야지, 이랴!'], [5.7, '아이고~ 소가 더 부지런하구나.']],
    snd: [[.1, 'coin'], [1.3, 'eolssu', 1], [3.1, 'jump'], [3.2, 'chunbun_nolbu1', 1], [4.5, 'cow'], [5.0, 'plow'], [6.0, 'thud'], [6.3, 'chunbun_nolbu2', 1]] },
  mini: { kind: 'pungmul', name: '머슴날 풍물', open: '북 1·징 3·꽹과리 5가 모이면 열려요', mats: [['buk', '북', 'ic_buk'], ['jing', '징', 'ic_jing'], ['kkwaeng', '꽹과리', 'ic_kkwaeng']] },
  event: { kind: 'race', name: '밭 갈기 경주', unit: '고랑', goal: 10, desc: '이웃집 소와 나란히 밭을 갈아 10고랑을 먼저 간다' },
  img: ['fail', 'h_write', 'bg1', 'bg2', 'bg3', 'fg_branch', 'fg_tree', 's_straw', 's_jang', 's_well', 's_yeot', 's_tavern', 'i_paper', 'p_che', 'minibg', 'evbg', 'sq_pay', 'sq_bowl', 'sq_meal', 'sq_feast', 'intro', 'h_walk_0', 'h_walk_1', 'h_walk_2', 'h_walk_3', 'h_walk_4', 'h_walk_5', 'h_work_0', 'h_work_1', 'h_work_2', 'h_work_3', 'h_work_4', 'h_work_5', 'mg_h_0', 'mg_h_1', 'mg_h_2', 'mg_h_3', 'mg_h_4', 'mg_h_5', 'ev_n_0', 'ev_n_1', 'ev_n_2', 'ev_n_3', 'ev_n_4', 'ev_n_5', 'ic_buk', 'ic_jing', 'ic_kkwaeng', 'songpyeon', 'cow_0', 'cow_1', 'cow_2', 'cow_3', 'cow_4', 'cow_5'],
};
