// 13편 하지 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「물 긷기」 · 이벤트 「감자 캐기」 · 시작 이야기는 spring.js · 놀이 틀은 summer.js
// 그림은 assets/img/haji/ (제미나이 나노바나나3 배경 + 힉스필드 조각). 앱에는 넣지 않고 배포 사이트에서 내려받는다(packs_store.js, 제작지침 19-61)
export const EP = {
  id: 'haji', no: 13, name: '하지', kind: '절기', date: '2027-06-21',
  title: '13편 · 하지', card: 'ep13', cardZoom: 1.45, dexBase: 1000, weather: 'leaf',
  tempt: { yeot: '덜컹♪', tavern: '꿀꺽' }, hideAt: '우물·장독',
  meaning: '낮이 가장 긴 날. 감자를 캐고, 가물면 기우제를 지낸다.',
  hanja: '至', hanjaRead: '至 (이를 지)',
  work: '감자 바구니 나르기', lure: '두레박', feast: '햇감자 찜과 감자전',
  anim: { carry: ['h_walk', 0.88], work: ['th_h', 0.88, 'throw'] },
  wt: {
    carryFirst: '감자를 지고 감자 움으로!', carryNext: '다음 감자 움으로!', lost: '놓쳤다! 감자를 내던지고 튄다!', load: '감자가 데굴데굴!', fixed: '한 바구니 다 날랐다!',
    call: '감자 움', calls: '감자 움이 기다린다!', target: '▼ 여기! 감자 내리기', site: '감자 움', follow: '흥부 따라붙기', done: '다 날랐다!', lureName: '두레박',
  },
  w: {
    sheet: '감자', unit: '바구니', doing: '캐는 중', noun: '감자 캐기',
    goalCry: '감자 {n}바구니을 날라라!', goalDone: '다 날랐다', gotWord: '캔', doneWord: '캤다',
    doneName: '나른 감자', doVerb: '캐면', bolt: '한두 바구니 나르면 또 튄다!', mine: '감자', lostSay: '도깨비가 감자 {n}바구니을 다 흩어 놓았다!',
    result: '하지 편 결과', intro: '하지라 감자 캐기! 흥부는 바구니 보고 줄행랑!',
    howWork: '잡으면 흥부가 감자를 지고 감자 움으로 간다. 계속 눌러 따라가고, 닿으면 빠르게 눌러 내려놓는다',
    howWork2: '계속 눌러 따라가 감자 내리기', round0: '흥부를 잡아 감자를 감자 움으로 날라라!', pick: '목표를 다 채우면 마당이 바로 끝난다 — 흥부와 부딪히면 그대로 잡는다!',
    lureTip: '바닥의 [두레박] 쪽으로 꾀어내면 정신없이 논다', lurePop: '두레박 구경하느라 정신없다',
    tipBig: '팁: 도깨비가 오면 묵을 던지거나 [뛰기]로 피해요. 흥부도 헛발질!',
  },
  story: { seq: 8,   // 1초 6컷 시트 intro_0~7 (힉스필드, 제작지침 19-46)
    cap: [[0, "하지다! 낮이 가장 긴 날이구나!"], [1, "하지감자가 통통하다, 바구니 져라!"], [2, "흥부가 살금살금 빠져나간다…"], [3, "어, 흥부야? 바구니 놓고 어디 가느냐!"], [4, "저 우물 뒤에 숨었구나!"], [5, "아이고, 귀 떨어지겠소!"], [6, "하하, 낮이 기니 일도 길다!"], [7, "올여름 감자 부자가 되겠구나~"]],
    snd: [[2.1, "whistle"], [5.0, "boing"], [6.1, "haji_heungbu1", 1], [7.1, "laughN", 1]] },
  mini: { kind: 'balance', name: '물 긷기', open: '호미 1·장독 3·감자 5가 모이면 열려요', mats: [["homi", "호미", "ic_a"], ["jangdok", "장독", "ic_b"], ["gamja", "감자", "ic_c"]], cfg: {"name": "물 긷기", "unit": "균형", "icon": "mini_icon", "good": [], "bad": [], "coach": "물동이가 쏠리는 반대쪽을 눌러 가운데에 맞춰요", "time": 30}, learn: ["하지 무렵 비가 안 오면 물을 길어 밭에 주었어요.", "물동이를 머리에 이고 균형을 잡는 것도 솜씨였어요."], fail: {"cap3": ["물동이 이고 조심조심…", "어이쿠, 돌부리!", "물동이 갓을 썼소…"], "snd3": [null, "splash", "laughN"], "cap": ["물동이를 이고…", "살금살금…", "출렁출렁!", "어, 어어?", "촤악! 물벼락이다!", "하하, 시원한 하지구나!"], "snd": ["gourdwater", null, "splash", "boing", "splash", "laughN"]} },
  event: { kind: 'whack', name: '감자 캐기', unit: '알', goal: 10, desc: '흙을 뚫고 나온 햇감자를 눌러 캔다', cfg: {"ground": true, "name": "감자밭", "verb": "캔 감자", "good": ["쑥!", "캤다!", "굵다!"], "coach": "흙 위로 나온 감자를 눌러 캐요", "snd": "pop2"}, learn: ["하지 무렵에 캔 감자를 하지감자라고 불러요.", "장마가 오기 전에 서둘러 캐야 썩지 않아요."] },
  img: ['st_f', 'th_h_0', 'th_h_1', 'th_h_2', 'th_h_3', 'st_p', "fail_1", "fail_2", "fail_3", "h_write", "bg1", "bg2", "bg3", "fg_branch", "fg_tree", "s_straw", "s_jang", "s_well", "s_yeot", "s_tavern", "i_paper", "p_che", "minibg", "evbg", "sq_pay", "pay_1", "pay_2", "pay_3", "sq_bowl", "sq_meal", "sq_feast", "intro_0", "intro_1", "intro_2", "intro_3", "intro_4", "intro_5", "intro_6", "intro_7", "mini_icon", "ev_icon", "jar", "h_walk_0", "h_walk_1", "h_walk_2", "h_walk_3", "h_walk_4", "h_walk_5", "h_work_0", "h_work_1", "h_work_2", "h_work_3", "h_work_4", "h_work_5", "mg_h_0", "mg_h_1", "mg_h_2", "mg_h_3", "mg_h_4", "mg_h_5", "ev_n_0", "ev_n_1", "ev_n_2", "ev_n_3", "ev_n_4", "ev_n_5", "ic_a", "ic_b", "ic_c", "a_w_0", "a_w_1", "a_w_2", "a_w_3", "a_w_4", "a_w_5", "a_g_0", "a_g_1", "a_g_2", "a_g_3", "a_g_4", "a_g_5", "a_b_0", "a_b_1", "a_b_2", "a_b_3", "a_b_4", "a_b_5", "e_w_0", "e_w_1", "e_w_2", "e_w_3", "e_w_4", "e_w_5", "e_g_0", "e_g_1", "e_g_2", "e_g_3", "e_g_4", "e_g_5", "e_b_0", "e_b_1", "e_b_2", "e_b_3", "e_b_4", "e_b_5", "n_w_0", "n_w_1", "n_w_2", "n_w_3", "n_w_4", "n_w_5", "n_a_0", "n_a_1", "n_a_2", "n_a_3", "n_a_4", "n_a_5"],
};
