// 9편 입하 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「연등 달기」 · 이벤트 「두레 김매기」 · 시작 이야기는 spring.js · 놀이 틀은 summer.js
// 그림은 assets/img/ipha/ (제미나이 나노바나나3 배경 + 힉스필드 조각). 앱에는 넣지 않고 배포 사이트에서 내려받는다(packs_store.js, 제작지침 19-61)
export const EP = {
  id: 'ipha', no: 9, name: '입하', kind: '절기', date: '2027-05-06',
  title: '9편 · 입하', card: 'ep09', cardZoom: 1.45, dexBase: 600, weather: 'leaf',
  tempt: { yeot: '딸랑♪', tavern: '꿀꺽' }, hideAt: '볏짚단·연등대',
  meaning: '여름이 시작된다. 논밭에 풀이 무성해져 김매기가 바쁘다.',
  hanja: '夏', hanjaRead: '夏 (여름 하)',
  work: '풀단 나르기', lure: '연꽃등', feast: '쑥떡과 청보리 구이',
  anim: { carry: ['h_walk', 0.88], work: ['th_h', 0.88, 'throw'] },
  wt: {
    carryFirst: '풀단을 지고 두엄간으로!', carryNext: '다음 두엄간으로!', lost: '놓쳤다! 풀단을 내던지고 튄다!', load: '풀이 우수수!', fixed: '한 단 다 날랐다!',
    call: '두엄간', calls: '두엄간이 기다린다!', target: '▼ 여기! 풀단 내리기', site: '두엄간', follow: '흥부 따라붙기', done: '다 날랐다!', lureName: '연꽃등',
  },
  w: {
    sheet: '풀단', unit: '단', doing: '뽑는 중', noun: '김매기',
    goalCry: '풀단 {n}단을 날라라!', goalDone: '다 날랐다', gotWord: '뽑은', doneWord: '뽑았다',
    doneName: '나른 풀단', doVerb: '뽑으면', bolt: '한두 단 나르면 또 튄다!', mine: '풀단', lostSay: '도깨비가 풀단 {n}단을 다 흩어 놓았다!',
    result: '입하 편 결과', intro: '입하라 풀이 쑥쑥! 흥부는 호미 보고 줄행랑!',
    howWork: '잡으면 흥부가 풀단을 지고 두엄간으로 간다. 계속 눌러 따라가고, 닿으면 빠르게 눌러 내려놓는다',
    howWork2: '계속 눌러 따라가 풀단 내리기', round0: '흥부를 잡아 풀단을 두엄간으로 날라라!', pick: '목표를 다 채우면 마당이 바로 끝난다 — 흥부와 부딪히면 그대로 잡는다!',
    lureTip: '바닥의 [연꽃등] 쪽으로 꾀어내면 정신없이 논다', lurePop: '연꽃등 구경하느라 정신없다',
    tipBig: '팁: 도깨비가 오면 묵을 던지거나 [뛰기]로 피해요. 흥부도 헛발질!',
  },
  story: { seq: 8,   // 1초 6컷 시트 intro_0~7 (힉스필드, 제작지침 19-46)
    cap: [[0, "입하다! 여름이 문턱까지 왔구나!"], [1, "풀이 무릎까지 컸네, 김매러 가자!"], [2, "흥부가 살금살금 빠져나간다…"], [3, "어, 흥부야? 호미 놓고 어디 가느냐!"], [4, "저 연등 밑에 숨었구나!"], [5, "아이고, 귀 떨어지겠소!"], [6, "하하, 거기서 풀단이나 져라!"], [7, "올여름도 부지런히 가자꾸나~"]],
    snd: [[2.1, "whistle"], [5.0, "boing"], [6.1, "ipha_heungbu1", 1], [7.1, "laughN", 1]] },
  mini: { kind: 'timing', name: '연등 달기', open: '연등 1·초 3·증편 5가 모이면 열려요', mats: [["deung", "연등", "ic_a"], ["cho", "초", "ic_b"], ["jeungpyeon", "증편", "ic_c"]], cfg: {"name": "연등 달기", "unit": "달린 등", "icon": "mini_icon", "good": ["등 걸었다!", "딱 맞췄다!", "환하다!"], "bad": ["삐끗!", "줄이 엉켰다!", "아이고, 놓쳤다!"], "coach": "바늘이 초록 칸에 올 때 톡! 연등을 달아요", "time": 40}, learn: ["입하 무렵 초파일에는 집집마다 연등을 달아 불을 밝혔어요.", "어두운 밤길을 밝히는 따뜻한 마음이에요."], fail: {"cap3": ["사다리가 흔들흔들…", "으악, 줄에 감겼다!", "연등 모자 썼소…"], "snd3": ["swing", "thud", "laughN"], "cap": ["연등을 달아 보자…", "줄이 팽팽!", "어, 어어?", "등이 데굴데굴~", "불이 확 붙었다!", "하하, 이것도 불꽃놀이지!"], "snd": ["whistle", null, "boing", "wood", "sizzle", "laughN"]} },
  event: { kind: 'whack', name: '두레 김매기', unit: '단', goal: 10, desc: '밭고랑에 삐죽 올라온 풀을 눌러 뽑는다', cfg: {"name": "밭고랑", "verb": "맨 풀", "good": ["쑥!", "뽑았다!", "시원하다!"], "coach": "삐죽 올라온 풀을 눌러 뽑아요", "snd": "pop2", "spots": [[-330, 540, 80], [-120, 612, 92], [90, 530, 78], [300, 622, 90], [480, 548, 80], [-240, 660, 70], [200, 668, 72], [390, 474, 60]]}, learn: ["두레는 마을 사람들이 힘을 모아 함께 김을 매던 모임이에요.", "풍물 소리에 맞춰 일하면 힘든 줄 몰랐대요."] },
  img: ["fail_1", "fail_2", "fail_3", "h_write", "bg1", "bg2", "bg3", "fg_branch", "fg_tree", "st_f", "th_h_0", "th_h_1", "th_h_2", "th_h_3", "s_straw", "s_jang", "s_well", "s_yeot", "s_tavern", "i_paper", "p_che", "minibg", "evbg", "sq_pay", "pay_1", "pay_2", "pay_3", "sq_bowl", "sq_meal", "sq_feast", "intro_0", "intro_1", "intro_2", "intro_3", "intro_4", "intro_5", "intro_6", "intro_7", "mini_icon", "ev_icon", "jar", "h_walk_0", "h_walk_1", "h_walk_2", "h_walk_3", "h_walk_4", "h_walk_5", "h_work_0", "h_work_1", "h_work_2", "h_work_3", "h_work_4", "h_work_5", "mg_h_0", "mg_h_1", "mg_h_2", "mg_h_3", "mg_h_4", "mg_h_5", "ev_n_0", "ev_n_1", "ev_n_2", "ev_n_3", "ev_n_4", "ev_n_5", "ic_a", "ic_b", "ic_c", "a_w_0", "a_w_1", "a_w_2", "a_w_3", "a_w_4", "a_w_5", "a_g_0", "a_g_1", "a_g_2", "a_g_3", "a_g_4", "a_g_5", "a_b_0", "a_b_1", "a_b_2", "a_b_3", "a_b_4", "a_b_5", "e_w_0", "e_w_1", "e_w_2", "e_w_3", "e_w_4", "e_w_5", "e_g_0", "e_g_1", "e_g_2", "e_g_3", "e_g_4", "e_g_5", "e_b_0", "e_b_1", "e_b_2", "e_b_3", "e_b_4", "e_b_5", "n_w_0", "n_w_1", "n_w_2", "n_w_3", "n_w_4", "n_w_5", "n_a_0", "n_a_1", "n_a_2", "n_a_3", "n_a_4", "n_a_5"],
};
