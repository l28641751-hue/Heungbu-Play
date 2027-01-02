// 5편 경칩 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「개구리 깨우기」 · 이벤트 「보리 뿌리 점」 · 시작 이야기는 spring.js
// 그림은 assets/img/gyeongchip/ (힉스필드 나노바나나3 시트를 잘라 씀). 소리는 assets/snd/sfx_*.mp3 · gyeongchip_*.mp3
export const EP = {
  id: 'gyeongchip', no: 5, name: '경칩', kind: '절기', date: '2027-03-06',
  title: '5편 · 경칩', card: 'ep05', cardZoom: 1.45, dexBase: 200, weather: 'drip',
  // 숨는 곳: 짚더미 · 장작더미 · 물통 · 바위 · 처마 밑
  tempt: { yeot: '쿨쿨', tavern: '음냐음냐' }, hideAt: '짚더미·장작더미',
  meaning: '겨울잠 자던 벌레와 개구리가 첫 천둥에 놀라 깨어난다.',
  hanja: '雷', hanjaRead: '雷 (우레 뢰)',
  work: '고로쇠 물 받기', lure: '개구리 피리', feast: '부추전과 고로쇠 물',
  mealBy: 'herbs', mealAt: [6, 11], mealTitle: ['오늘은 보리밥에 된장국', '봄 부추전이 올랐다!', '봄 부추 한 상이다!'], herbWord: '물방울·부추 {n}번',
  // 흥부 동작 시퀀스: [이름, 크기]. wake = 자는 동안, carry = 옮기는 동안, work = 제자리 일
  anim: { wake: ['h_work', 0.9], carry: ['h_walk', 0.88], work: ['th_h', 0.88, 'throw'] },
  wt: {
    carryFirst: '물통 지고 고로쇠나무로!', carryNext: '다음 고로쇠나무로!', lost: '놓쳤다! 물통을 버리고 튄다!', load: '한 통 가득!', fixed: '고로쇠 물 한 통!',
    call: '고로쇠나무', calls: '고로쇠 물이 똑똑 떨어진다!', target: '▼ 여기! 물 받기', site: '고로쇠나무', follow: '흥부 따라붙기', done: '다 받았다!',
    wake: '화면을 빠르게 누르세요 · 잠든 흥부 깨우기', wakeLab: '겨울잠 깨우기', lureName: '개구리 피리',
  },
  w: {
    sheet: '고로쇠 물', unit: '통', doing: '받는 중', noun: '고로쇠 물 받기',
    goalCry: '고로쇠 물 {n}통을 받아라!', goalDone: '다 받았다', gotWord: '받은', doneWord: '받았다',
    doneName: '받은 물', doVerb: '받으면', bolt: '한두 통 받으면 또 튄다!', mine: '고로쇠 물', lostSay: '도깨비가 고로쇠 물 {n}통을 다 쏟았다!',
    result: '경칩 편 결과', intro: '개구리도 깬 아침, 흥부만 쿨쿨 겨울잠이다!',
    howWork: '잡으면 흥부가 또 존다. 빠르게 눌러 깨우고, 계속 눌러 고로쇠나무까지 따라가 물을 받는다',
    howWork2: '깨워서 물 받게 하기', round0: '잠꾸러기 흥부를 잡아 깨우고, 고로쇠 물을 받아라!', pick: '4통을 다 받으면 마당이 바로 끝난다 — 부추와 엽전은 그 전에 주워라!',
    lureTip: '바닥의 [개구리 피리] 쪽으로 꾀어내면 피리를 분다', lurePop: '개골개골~ 개구리 피리에 정신없다',
    tipBig: '팁: 개구리는 [뛰기]로 넘으면 엽전을 줘요!',
  },
  story: { fy: [0.97, 0.6], list: [[0, .7], [1, .18], [0, .12], [1, .25], [2, .7], [3, .6], [4, .45], [5, .5], [6, .9], [7, .3], [8, .6], [9, .7], [10, .55], [11, .9]],
    cap: [[0, '경칩 아침, 하늘이 우르릉!'], [1.95, '겨울잠 자던 개구리가 모두 깼다.'], [3.5, '그런데 흥부는 아직도 쿨쿨…'], [5.3, '개굴! 이마에 개구리가 앉았네!'], [6.0, '흥부야, 고로쇠 물 받아 오너라!']],
    snd: [[.65, 'thunder'], [1.95, 'frog'], [2.7, 'frog'], [4.4, 'jump'], [4.7, 'frog'], [6.0, 'scream1']] },
  mini: { kind: 'frog', name: '개구리 깨우기', open: '뜰채 1·이불 3·버들가지 5가 모이면 열려요', mats: [['tteulchae', '뜰채', 'ic_chaet'], ['ibul', '이불', 'ic_ibul'], ['beodeulgaji', '버들가지', 'ic_mok']] },
  event: { kind: 'root', name: '보리 뿌리 점', unit: '번', goal: 10, desc: '섞인 보리 화분에서 뿌리가 세 가닥인 풍년 보리를 찾는다' },
  img: ['st_f', 'th_h_0', 'th_h_1', 'th_h_2', 'th_h_3', 'fail', 'h_write', 'pot', 'root_1', 'root_2', 'root_3', 'bg1', 'bg2', 'bg3', 'fg_branch', 'fg_tree', 's_straw', 's_jang', 's_well', 's_yeot', 's_tavern', 'i_paper', 'p_che', 'minibg', 'evbg', 'sq_pay', 'sq_bowl', 'sq_meal', 'sq_feast', 'intro', 'h_walk_0', 'h_walk_1', 'h_walk_2', 'h_walk_3', 'h_walk_4', 'h_walk_5', 'h_work_0', 'h_work_1', 'h_work_2', 'h_work_3', 'h_work_4', 'h_work_5', 'mg_h_0', 'mg_h_1', 'mg_h_2', 'mg_h_3', 'mg_h_4', 'mg_h_5', 'ev_n_0', 'ev_n_1', 'ev_n_2', 'ev_n_3', 'ev_n_4', 'ev_n_5', 'frog', 'frog_sleepy', 'frog_awake', 'frog_tease', 'frog_shock', 'frog_leap', 'ic_chaet', 'ic_ibul', 'ic_mok'],
};
