// 15편 대서 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「복달임 부채질」 · 이벤트 「씨암탉 열 마리」(hen.js) · 시작 이야기는 spring.js · 놀이 틀은 summer.js
// 그림은 assets/img/daeseo/ (제미나이 나노바나나3 배경 + 힉스필드 조각). 앱에는 넣지 않고 배포 사이트에서 내려받는다(packs_store.js, 제작지침 19-61)
export const EP = {
  id: 'daeseo', no: 15, name: '대서', kind: '절기', date: '2027-07-23',
  title: '15편 · 대서', card: 'ep15', cardZoom: 1.45, dexBase: 1200, weather: 'glow',
  tempt: { yeot: '꼬꼬♪', tavern: '꿀꺽' }, hideAt: '닭장·장독',
  meaning: '큰 더위. 복달임으로 삼계탕을 먹고 부채질로 더위를 쫓는다.',
  hanja: '暑', hanjaRead: '暑 (더울 서)',
  work: '닭 나르기', lure: '부채', feast: '삼계탕과 참외',
  anim: { carry: ['h_walk', 0.88], work: ['th_h', 0.88, 'throw'] },
  wt: {
    carryFirst: '닭을 지고 삼계탕 솥으로!', carryNext: '다음 삼계탕 솥으로!', lost: '놓쳤다! 닭을 내던지고 튄다!', load: '닭이 푸드덕!', fixed: '한 마리 다 날랐다!',
    call: '삼계탕 솥', calls: '삼계탕 솥이 기다린다!', target: '▼ 여기! 닭 내리기', site: '삼계탕 솥', follow: '흥부 따라붙기', done: '다 날랐다!', lureName: '부채',
  },
  w: {
    sheet: '닭', unit: '마리', doing: '잡는 중', noun: '닭 잡기',
    goalCry: '닭 {n}마리을 날라라!', goalDone: '다 날랐다', gotWord: '잡은', doneWord: '잡았다',
    doneName: '나른 닭', doVerb: '잡으면', bolt: '한두 마리 나르면 또 튄다!', mine: '닭', lostSay: '도깨비가 닭 {n}마리을 다 흩어 놓았다!',
    result: '대서 편 결과', intro: '대서라 복달임! 흥부는 닭 보고 줄행랑!',
    howWork: '잡으면 흥부가 닭을 지고 삼계탕 솥으로 간다. 계속 눌러 따라가고, 닿으면 빠르게 눌러 내려놓는다',
    howWork2: '계속 눌러 따라가 닭 내리기', round0: '흥부를 잡아 닭을 삼계탕 솥으로 날라라!', pick: '목표를 다 채우면 마당이 바로 끝난다 — 흥부와 부딪히면 그대로 잡는다!',
    lureTip: '바닥의 [부채] 쪽으로 꾀어내면 정신없이 논다', lurePop: '부채 구경하느라 정신없다',
    tipBig: '팁: 도깨비가 오면 묵을 던지거나 [뛰기]로 피해요. 흥부도 헛발질!',
  },
  story: { seq: 8,   // 1초 6컷 시트 intro_0~7 (힉스필드, 제작지침 19-46)
    cap: [[0, "대서다! 일 년 중 가장 더운 때구나!"], [1, "복달임엔 삼계탕이 최고다, 닭을 잡자!"], [2, "흥부가 살금살금 빠져나간다…"], [3, "어, 흥부야? 닭 놓고 어디 가느냐!"], [4, "저 닭장 뒤에 숨었구나!"], [5, "아이고, 귀 떨어지겠소!"], [6, "하하, 닭보다 네가 더 빠르구나!"], [7, "더위야 물렀거라~"]],
    snd: [[2.1, "whistle"], [5.0, "boing"], [6.1, "daeseo_heungbu1", 1], [7.1, "laughN", 1]] },
  mini: { kind: 'mash', name: '복달임 부채질', open: '부채 1·참외 3·쌀 5가 모이면 열려요', mats: [["buchae", "부채", "ic_a"], ["chamoe", "참외", "ic_b"], ["ssalbak", "쌀", "ic_c"]], cfg: {"name": "복달임 부채질", "unit": "부채질", "icon": "mini_icon", "good": [], "bad": [], "coach": "화면을 빠르게 눌러 부채질! 더위를 식혀요", "time": 30}, learn: ["복날에는 삼계탕을 먹으며 더위를 이기는 복달임을 했어요.", "부채와 수박, 참외도 여름 더위를 쫓는 벗이었어요."], fail: {"cap3": ["더 세게! 더 세게!", "앗, 국그릇이!", "형님, 잘못했습니다요!"], "snd3": ["swing", "splash", "boing"], "cap": ["부채질 시작!", "펄럭펄럭!", "어, 부채가 부러졌다!", "더워서 녹겠다…", "털썩! 늘어졌다!", "하하, 부채가 날개 달렸네!"], "snd": ["swing", "swing", "wood", null, "scratch", "laughN"]} },
  event: { kind: 'hen', name: '씨암탉 열 마리', unit: '마리', goal: 10, desc: '달아난 씨암탉을 흥부보다 먼저 열 마리 잡는다', cfg: { coach: '길을 달리며 닭 가까이에서 [잡기], 낮은 것은 [뛰기]로 넘어요' }, learn: ["복달임은 초복·중복·말복에 몸을 보하는 음식을 먹는 풍습이에요.", "삼계탕은 닭에 인삼과 찹쌀을 넣고 푹 고아 먹어요."] },
  img: ['st_f', 'th_h_0', 'th_h_1', 'th_h_2', 'th_h_3', "hen_n_0", "hen_n_1", "hen_n_2", "hen_n_3", "hen_n_4", "hen_n_5", "hen_n_6", "hen_n_7", "hen_n_8", "hen_n_9", "hen_n_10", "hen_n_11", "hen_h_0", "hen_h_1", "hen_h_2", "hen_h_3", "hen_h_4", "hen_h_5", "hen_h_6", "hen_h_7", "hen_h_8", "hen_h_9", "hen_h_10", "hen_h_11", "hen_hen", "hen_prop", "hen_wall", "hen_yeot", "hen_stall", "hen_cow", "hen_rock", "hen_onggi", "fail_1", "fail_2", "fail_3", "h_write", "bg1", "bg2", "bg3", "fg_branch", "fg_tree", "s_straw", "s_jang", "s_well", "s_yeot", "s_tavern", "i_paper", "p_che", "minibg", "evbg", "sq_pay", "pay_1", "pay_2", "pay_3", "sq_bowl", "sq_meal", "sq_feast", "intro_0", "intro_1", "intro_2", "intro_3", "intro_4", "intro_5", "intro_6", "intro_7", "mini_icon", "ev_icon", "jar", "h_walk_0", "h_walk_1", "h_walk_2", "h_walk_3", "h_walk_4", "h_walk_5", "h_work_0", "h_work_1", "h_work_2", "h_work_3", "h_work_4", "h_work_5", "mg_h_0", "mg_h_1", "mg_h_2", "mg_h_3", "mg_h_4", "mg_h_5", "ev_n_0", "ev_n_1", "ev_n_2", "ev_n_3", "ev_n_4", "ev_n_5", "ic_a", "ic_b", "ic_c", "a_w_0", "a_w_1", "a_w_2", "a_w_3", "a_w_4", "a_w_5", "a_g_0", "a_g_1", "a_g_2", "a_g_3", "a_g_4", "a_g_5", "a_b_0", "a_b_1", "a_b_2", "a_b_3", "a_b_4", "a_b_5", "e_w_0", "e_w_1", "e_w_2", "e_w_3", "e_w_4", "e_w_5", "e_g_0", "e_g_1", "e_g_2", "e_g_3", "e_g_4", "e_g_5", "e_b_0", "e_b_1", "e_b_2", "e_b_3", "e_b_4", "e_b_5", "n_w_0", "n_w_1", "n_w_2", "n_w_3", "n_w_4", "n_w_5", "n_a_0", "n_a_1", "n_a_2", "n_a_3", "n_a_4", "n_a_5"],
};
