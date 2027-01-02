// 10편 소만 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「보리서리」 · 이벤트 「죽순 캐기」 · 시작 이야기는 spring.js · 놀이 틀은 summer.js
// 그림은 assets/img/soman/ (제미나이 나노바나나3 배경 + 힉스필드 조각). 앱에는 넣지 않고 배포 사이트에서 내려받는다(packs_store.js, 제작지침 19-61)
export const EP = {
  id: 'soman', no: 10, name: '소만', kind: '절기', date: '2027-05-21',
  title: '10편 · 소만', card: 'ep10', cardZoom: 1.45, dexBase: 700, weather: 'leaf',
  tempt: { yeot: '바스락♪', tavern: '꿀꺽' }, hideAt: '죽순밭·대문',
  meaning: '햇볕이 풍부해 만물이 자란다. 보리가 여물고 죽순이 쑥쑥 큰다.',
  hanja: '滿', hanjaRead: '滿 (찰 만)',
  work: '죽순 광주리 나르기', lure: '보리 이삭', feast: '보리개떡과 죽순나물',
  anim: { carry: ['h_walk', 0.88], work: ['th_h', 0.88, 'throw'] },
  wt: {
    carryFirst: '죽순을 지고 부엌 솥으로!', carryNext: '다음 부엌 솥으로!', lost: '놓쳤다! 죽순을 내던지고 튄다!', load: '죽순이 와르르!', fixed: '한 광주리 다 날랐다!',
    call: '부엌 솥', calls: '부엌 솥이 기다린다!', target: '▼ 여기! 죽순 내리기', site: '부엌 솥', follow: '흥부 따라붙기', done: '다 날랐다!', lureName: '보리 이삭',
  },
  w: {
    sheet: '죽순', unit: '광주리', doing: '캐는 중', noun: '죽순 캐기',
    goalCry: '죽순 {n}광주리을 날라라!', goalDone: '다 날랐다', gotWord: '캔', doneWord: '캤다',
    doneName: '나른 죽순', doVerb: '캐면', bolt: '한두 광주리 나르면 또 튄다!', mine: '죽순', lostSay: '도깨비가 죽순 {n}광주리을 다 흩어 놓았다!',
    result: '소만 편 결과', intro: '소만이라 죽순이 쑥쑥! 흥부는 광주리 보고 줄행랑!',
    howWork: '잡으면 흥부가 죽순을 지고 부엌 솥으로 간다. 계속 눌러 따라가고, 닿으면 빠르게 눌러 내려놓는다',
    howWork2: '계속 눌러 따라가 죽순 내리기', round0: '흥부를 잡아 죽순을 부엌 솥으로 날라라!', pick: '목표를 다 채우면 마당이 바로 끝난다 — 흥부와 부딪히면 그대로 잡는다!',
    lureTip: '바닥의 [보리 이삭] 쪽으로 꾀어내면 정신없이 논다', lurePop: '보리 이삭 구경하느라 정신없다',
    tipBig: '팁: 도깨비가 오면 묵을 던지거나 [뛰기]로 피해요. 흥부도 헛발질!',
  },
  story: { seq: 8,   // 1초 6컷 시트 intro_0~7 (힉스필드, 제작지침 19-46)
    cap: [[0, "소만이다! 보리가 누렇게 익어 가는구나!"], [1, "죽순이 쑥쑥, 광주리 지고 나오너라!"], [2, "흥부가 살금살금 빠져나간다…"], [3, "어, 흥부야? 광주리 놓고 어디 가느냐!"], [4, "저 대숲 뒤에 숨었구나!"], [5, "아이고, 귀 떨어지겠소!"], [6, "하하, 거기서 죽순이나 져라!"], [7, "올여름 밥상이 푸짐하겠구나~"]],
    snd: [[2.1, "whistle"], [5.0, "boing"], [6.1, "soman_heungbu1", 1], [7.1, "laughN", 1]] },
  mini: { kind: 'stealth', name: '보리서리', open: '광주리 1·죽순 3·보리개떡 5가 모이면 열려요', mats: [["gwangju", "광주리", "ic_a"], ["juksun", "죽순", "ic_b"], ["gaeddeok", "보리개떡", "ic_c"]], cfg: {"name": "보리서리", "unit": "구운 이삭", "icon": "mini_icon", "good": ["슬쩍!", "한 줌 챙겼다!", "고소하다!"], "bad": ["들켰다!", "놀부 눈이다!", "아이고, 걸렸다!"], "coach": "놀부가 딴청일 때만 톡! 돌아보면 멈춰요", "time": 40}, learn: ["보리서리는 덜 익은 보리를 몰래 베어 구워 먹던 놀이예요.", "배고픈 보릿고개를 웃음으로 넘기던 풍습이에요."], fail: {"cap3": ["살금살금, 한 줌만…", "헉! 형님이다!", "이건… 바람에 날아온 거요!"], "snd3": [null, "boing", "laughN"], "cap": ["슬쩍 한 줌만…", "불을 피웠다!", "연기가 모락모락…", "누가 오는데?", "으아, 얼굴이 새까맣다!", "하하, 숯검댕이 형제구나!"], "snd": ["whistle", "sizzle", null, "boing", "scratch", "laughN"]} },
  event: { kind: 'whack', name: '죽순 캐기', unit: '개', goal: 10, desc: '땅을 뚫고 솟은 죽순을 눌러 캔다', cfg: {"ground": true, "name": "대숲", "verb": "캔 죽순", "good": ["쑥!", "캤다!", "통통하다!"], "coach": "솟아오른 죽순을 눌러 캐요", "snd": "pop2"}, learn: ["죽순은 비 온 뒤 하루에도 한 자씩 자라요.", "때를 놓치면 단단해지니 서둘러 캐야 해요."] },
  img: ['st_f', 'th_h_0', 'th_h_1', 'th_h_2', 'th_h_3', "fail_1", "fail_2", "fail_3", "h_write", "bg1", "bg2", "bg3", "fg_branch", "fg_tree", "s_straw", "s_jang", "s_well", "s_yeot", "s_tavern", "i_paper", "p_che", "minibg", "evbg", "sq_pay", "pay_1", "pay_2", "pay_3", "sq_bowl", "sq_meal", "sq_feast", "intro_0", "intro_1", "intro_2", "intro_3", "intro_4", "intro_5", "intro_6", "intro_7", "mini_icon", "ev_icon", "jar", "h_walk_0", "h_walk_1", "h_walk_2", "h_walk_3", "h_walk_4", "h_walk_5", "h_work_0", "h_work_1", "h_work_2", "h_work_3", "h_work_4", "h_work_5", "mg_h_0", "mg_h_1", "mg_h_2", "mg_h_3", "mg_h_4", "mg_h_5", "ev_n_0", "ev_n_1", "ev_n_2", "ev_n_3", "ev_n_4", "ev_n_5", "ic_a", "ic_b", "ic_c", "a_w_0", "a_w_1", "a_w_2", "a_w_3", "a_w_4", "a_w_5", "a_g_0", "a_g_1", "a_g_2", "a_g_3", "a_g_4", "a_g_5", "a_b_0", "a_b_1", "a_b_2", "a_b_3", "a_b_4", "a_b_5", "e_w_0", "e_w_1", "e_w_2", "e_w_3", "e_w_4", "e_w_5", "e_g_0", "e_g_1", "e_g_2", "e_g_3", "e_g_4", "e_g_5", "e_b_0", "e_b_1", "e_b_2", "e_b_3", "e_b_4", "e_b_5", "n_w_0", "n_w_1", "n_w_2", "n_w_3", "n_w_4", "n_w_5", "n_a_0", "n_a_1", "n_a_2", "n_a_3", "n_a_4", "n_a_5", "n_z_0", "n_z_1", "n_z_2", "n_z_3", "n_z_4", "n_z_5", "n_l_0", "n_l_1", "n_l_2", "n_l_3", "n_l_4", "n_l_5"],
};
