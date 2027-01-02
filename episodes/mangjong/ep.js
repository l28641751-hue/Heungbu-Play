// 11편 망종 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「모내기」 · 이벤트 「모내기 경쟁」(mosim.js) · 시작 이야기는 spring.js · 놀이 틀은 summer.js
// 그림은 assets/img/mangjong/ (제미나이 나노바나나3 배경 + 힉스필드 조각). 앱에는 넣지 않고 배포 사이트에서 내려받는다(packs_store.js, 제작지침 19-61)
export const EP = {
  id: 'mangjong', no: 11, name: '망종', kind: '절기', date: '2027-06-06',
  title: '11편 · 망종', card: 'ep11', cardZoom: 1.45, dexBase: 800, weather: 'leaf',
  tempt: { yeot: '찰박♪', tavern: '꿀꺽' }, hideAt: '모춤·원두막',
  meaning: '까끄라기 곡식의 씨를 뿌린다. 보리를 베고 모내기를 한다.',
  hanja: '芒', hanjaRead: '芒 (까끄라기 망)',
  work: '모춤 나르기', lure: '못줄', feast: '보리밥과 풋고추',
  anim: { carry: ['h_walk', 0.88], work: ['pl_h', 0.88, 'plant'] },
  wt: {
    carryFirst: '모춤을 지고 무논으로!', carryNext: '다음 무논으로!', lost: '놓쳤다! 모춤을 내던지고 튄다!', load: '모가 줄줄이 섰다!', fixed: '한 춤 다 날랐다!',
    call: '무논', calls: '무논이 기다린다!', target: '▼ 여기! 모내기', site: '무논', follow: '흥부 따라붙기', done: '다 날랐다!', lureName: '못줄',
  },
  w: {
    sheet: '모춤', unit: '춤', doing: '심는 중', noun: '모내기',
    goalCry: '모춤 {n}춤을 날라라!', goalDone: '다 날랐다', gotWord: '심은', doneWord: '심었다',
    doneName: '나른 모춤', doVerb: '심으면', bolt: '한두 춤 나르면 또 튄다!', mine: '모춤', lostSay: '도깨비가 모춤 {n}춤을 다 흩어 놓았다!',
    result: '망종 편 결과', intro: '망종이라 모내기! 흥부는 모춤 보고 줄행랑!',
    howWork: '잡으면 흥부가 모춤을 지고 무논으로 간다. 계속 눌러 따라가고, 닿으면 빠르게 눌러 내려놓는다',
    howWork2: '계속 눌러 따라가 모춤 내리기', round0: '흥부를 잡아 모춤을 무논으로 날라라!', pick: '목표를 다 채우면 마당이 바로 끝난다 — 흥부와 부딪히면 그대로 잡는다!',
    lureTip: '바닥의 [못줄] 쪽으로 꾀어내면 정신없이 논다', lurePop: '못줄 구경하느라 정신없다',
    tipBig: '팁: 도깨비가 오면 묵을 던지거나 [뛰기]로 피해요. 흥부도 헛발질!',
  },
  story: { seq: 8,   // 1초 6컷 시트 intro_0~7 (힉스필드, 제작지침 19-46)
    cap: [[0, "망종이다! 보리 베고 모내기 하자!"], [1, "무논에 물이 그득하구나, 모춤 져라!"], [2, "흥부가 살금살금 빠져나간다…"], [3, "어, 흥부야? 모춤 놓고 어디 가느냐!"], [4, "저 원두막 뒤에 숨었구나!"], [5, "아이고, 귀 떨어지겠소!"], [6, "하하, 거기서 모나 심어라!"], [7, "올가을 쌀밥이 눈에 선하구나~"]],
    snd: [[2.1, "whistle"], [5.0, "boing"], [6.1, "mangjong_heungbu1", 1], [7.1, "laughN", 1]] },
  mini: { kind: 'rhythm', name: '모내기', open: '못줄 1·낫 3·모춤 5가 모이면 열려요', mats: [["motjul", "못줄", "ic_a"], ["nat", "낫", "ic_b"], ["mochum", "모춤", "ic_c"]], cfg: {"name": "모내기", "unit": "심은 모", "icon": "mini_icon", "good": ["콕!", "줄 맞췄다!"], "bad": [], "coach": "모가 줄에 닿을 때 그 줄을 톡! 박자에 맞춰 심어요", "time": 40}, learn: ["모내기는 못줄에 맞춰 줄지어 모를 심는 일이에요.", "풍물 가락에 맞추면 힘든 줄도 몰랐대요."], fail: {"cap3": ["줄이 왜 이리 삐뚤지…", "미끄덩, 철퍼덕!", "모가 머리에 심겼네!"], "snd3": [null, "splash", "laughN"], "cap": ["줄 맞춰 심자…", "한 포기, 두 포기…", "어, 줄이 삐뚤!", "미끄덩!", "풍덩! 논에 빠졌다!", "하하, 모 대신 사람 심었네!"], "snd": ["whistle", null, "boing", "whistle", "splash", "laughN"]} },
  event: { kind: 'mosim', name: '모내기 경쟁', unit: '품', goal: 10, desc: '할머니 · 총각 · 덜렁이 · 꼬마와 누가 먼저 모를 다 심나', cfg: {"coach": "북 고리가 닿을 때 화면을 누르세요"}, learn: ["모내기는 일손이 많이 들어 이웃이 모여 두레로 했어요.", "모든 집 논에 모를 다 심으면 잔치를 열었대요."] },
  img: ["fail_1", "fail_2", "fail_3", "h_write", "bg1", "bg2", "bg3", "fg_branch", "fg_tree", "st_base", "st_p", "pl_h_0", "pl_h_1", "pl_h_2", "pl_h_3", "s_straw", "s_jang", "s_well", "s_yeot", "s_tavern", "i_paper", "p_che", "minibg", "evbg", "sq_pay", "pay_1", "pay_2", "pay_3", "sq_bowl", "sq_meal", "sq_feast", "intro_0", "intro_1", "intro_2", "intro_3", "intro_4", "intro_5", "intro_6", "intro_7", "mini_icon", "ev_icon", "jar", "h_walk_0", "h_walk_1", "h_walk_2", "h_walk_3", "h_walk_4", "h_walk_5", "h_work_0", "h_work_1", "h_work_2", "h_work_3", "h_work_4", "h_work_5", "mg_h_0", "mg_h_1", "mg_h_2", "mg_h_3", "mg_h_4", "mg_h_5", "ev_n_0", "ev_n_1", "ev_n_2", "ev_n_3", "ev_n_4", "ev_n_5", "ic_a", "ic_b", "ic_c", "a_w_0", "a_w_1", "a_w_2", "a_w_3", "a_w_4", "a_w_5", "a_g_0", "a_g_1", "a_g_2", "a_g_3", "a_g_4", "a_g_5", "a_b_0", "a_b_1", "a_b_2", "a_b_3", "a_b_4", "a_b_5", "n_w_0", "n_w_1", "n_w_2", "n_w_3", "n_w_4", "n_w_5", "n_a_0", "n_a_1", "n_a_2", "n_a_3", "n_a_4", "n_a_5", "race_bg", "race_buk", "race_paddy", "race_dirt", "race_pul", "race_p_woman", "race_p_scholar", "race_p_granny", "race_joint", "race_w0", "race_w1", "race_w2", "race_w3", "race_w4", "race_w5", "race_b1", "race_b2", "race_b3", "race_b4", "race_b5", "race_hc0", "race_hc1", "race_hc2", "race_hc3", "race_hc4", "race_hc5", "race_hr0", "race_hr1", "race_hr2", "race_hr3", "race_hr4", "race_hr5", "race_nc0", "race_nc1", "race_nc2", "race_nc3", "race_nc4", "race_nf0", "race_nf1", "race_nf2", "race_nf3", "race_nf4", "race_nf5", "race_st_nw", "race_st_bp", "race_st_bw", "race_st_kp", "race_st_kw", "race_st_jp", "race_st_jw", "race_st_gw", "race_st_gv", "race_st_iw", "race_st_if", "race_st_cw", "race_st_cf", "race_st_dw", "race_st_dr", "race_st_mo"],
};
