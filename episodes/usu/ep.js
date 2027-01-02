// 3편 우수 — 편 묶음 (기획서 V6, 우수편_게임기획안.md)
//   ep.js 편 정보 · rules.js 규칙 · lines.js 대사 · 미니게임 '논둑 쌓기'는 main.js 의 dike 장면, 이벤트 '이웃 논둑 품앗이'는 relay 장면(19-21)
// 그림은 우수 것을 따로 쓴다: assets/img/usu/ (img 목록의 이름이 공통 그림을 덮어쓴다). 힉스필드 GPT Image로 입춘 그림을 본보기로 만들었다.
export const EP = {
  id: 'usu', no: 3, name: '우수', kind: '절기', date: '2027-02-19',
  title: '3편 · 우수', card: 'ep03', cardZoom: 1.45, dexBase: 100, weather: 'rain',
  // 이 편에서 바꿔 끼우는 그림 (assets/img/usu/<이름>.webp)
  img: ['bg1', 'bg2', 'bg3', 'fg_branch', 'fg_tree', 's_straw', 's_jang', 's_well', 's_yeot', 's_tavern', 'h_write', 'i_paper', 'p_che', 'minibg', 'flood', 'st_meal', 'st_bowl', 'st_feast', 'sq_meal', 'sq_bowl', 'sq_feast', 'sq_pay', 'ic_sap', 'ic_gamani', 'ic_malttuk', 'br_open', 'br_half', 'br_done', 'h_carry1', 'h_carry2', 'n_wade', 'd_splash', 'evbg', 'mg_h_lift', 'mg_n_fan', 'mg_h_mallet', 'pum_m', 'pum_h', 'pum_n', 'pum_c', 'pum_t', 'pum_n2', 'pum_n3', 'pum_n4', 'pum_h2', 'pum_c2', 'pum_y', 'pum_el', 'pum_dk1', 'pum_dk2'],
  // 숨는 곳: 볏짚가리 · 흙가마니 더미 · 버들강아지 덤불(버들피리 불며 놀기) · 물레방앗간 · 원두막(새참)
  tempt: { yeot: '삐리리♪', tavern: '꿀꺽' }, hideAt: '볏짚가리·가마니 더미',
  meaning: '눈이 녹아 비가 되고 얼음이 풀린다. 무너진 논둑을 고쳐 농사를 준비한다.',
  hanja: '雨',
  work: '논둑 메우기', lure: '얼음 썰매', feast: '냉잇국과 달래 무침',
  hanjaRead: '雨 (비 우)',
  intro: 'assets/vid/usu_intro.mp4',   // 녹는 얼음, 무너진 둑, "흥부야, 삽 들고 나오너라!" — 편을 처음 할 때 한 번
  // 밥상은 캔 나물 수로 정한다 (냉이·달래 포기)
  mealBy: 'herbs', mealAt: [8, 15], mealTitle: ['오늘은 보리밥에 냉잇국', '달래 무침까지 올랐다!', '봄나물 한 상이다!'],
  w: {
    sheet: '터진 곳', unit: '곳', doing: '메우는 중', noun: '논둑 메우기',
    goalCry: '터진 곳 {n}곳을 막아라!', goalDone: '다 막았다', gotWord: '메운', doneWord: '막았다',
    doneName: '막은 곳', doVerb: '막으면', bolt: '한두 곳 막으면 또 튄다!', mine: '논둑', lostSay: '도깨비가 막은 곳 {n}곳을 다 터뜨렸다!',
    result: '우수 편 결과', intro: '얼음이 풀린 아침, 무너진 논둑을 두고 흥부가 도망쳤다!',
    howWork: '잡으면 흥부가 흙짐을 지고 터진 곳으로 간다. 계속 눌러야 놀부가 따라간다 — 느리거나 멈추면 흥부가 튄다! 닿으면 빠르게 눌러 흙을 붓는다',
    howWork2: '계속 눌러 따라가며 막기', round0: '흥부를 잡아 터진 논둑을 막아라! 물이 차오르기 전에!', pick: '4곳을 다 막으면 마당이 바로 끝난다 — 냉이·달래와 엽전은 그 전에 주워라!',
    lureTip: '바닥의 [얼음 썰매] 쪽으로 꾀어내면 썰매를 탄다', lurePop: '얼음 썰매다! 타느라 정신없다',
    tipBig: '팁: 마지막 마당 4곳을 다 막으면 가마니가 나와요!',
  },
  mini: { kind: 'dike', name: '논둑 쌓기', open: '삽 1·가마니 3·말뚝 5가 모이면 열려요', mats: [['sap', '삽', 'ic_sap'], ['gamani', '가마니', 'ic_gamani'], ['malttuk', '말뚝', 'ic_malttuk']] },
  event: { kind: 'relay', name: '이웃 논둑 품앗이', unit: '짐', goal: 10, desc: '이웃들과 한 줄로 서서 흙 삼태기를 넘겨 무너진 둑을 10짐으로 메운다' },
};
