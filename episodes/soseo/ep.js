// 14편 소서 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「천렵」 · 이벤트 「냇가 고기잡이」 · 시작 이야기는 spring.js · 놀이 틀은 summer.js
// 그림은 assets/img/soseo/ (제미나이 나노바나나3 배경 + 힉스필드 조각). 앱에는 넣지 않고 배포 사이트에서 내려받는다(packs_store.js, 제작지침 19-61)
export const EP = {
  id: 'soseo', no: 14, name: '소서', kind: '절기', date: '2027-07-07',
  title: '14편 · 소서', card: 'ep14', cardZoom: 1.45, dexBase: 1100, weather: 'glow',
  tempt: { yeot: '첨벙♪', tavern: '꿀꺽' }, hideAt: '냇가 바위·버드나무',
  meaning: '작은 더위. 장마가 시작되고 냇가에서 천렵을 즐긴다.',
  hanja: '暑', hanjaRead: '暑 (더울 서)',
  work: '물고기 바구니 나르기', lure: '통발', feast: '민물 매운탕과 참외',
  anim: { carry: ['h_walk', 0.88], work: ['th_h', 0.88, 'throw'] },
  wt: {
    carryFirst: '고기를 지고 매운탕 솥으로!', carryNext: '다음 매운탕 솥으로!', lost: '놓쳤다! 고기를 내던지고 튄다!', load: '고기가 파닥파닥!', fixed: '한 바구니 다 날랐다!',
    call: '매운탕 솥', calls: '매운탕 솥이 기다린다!', target: '▼ 여기! 고기 내리기', site: '매운탕 솥', follow: '흥부 따라붙기', done: '다 날랐다!', lureName: '통발',
  },
  w: {
    sheet: '고기', unit: '바구니', doing: '잡는 중', noun: '천렵',
    goalCry: '고기 {n}바구니을 날라라!', goalDone: '다 날랐다', gotWord: '잡은', doneWord: '잡았다',
    doneName: '나른 고기', doVerb: '잡으면', bolt: '한두 바구니 나르면 또 튄다!', mine: '고기', lostSay: '도깨비가 고기 {n}바구니을 다 흩어 놓았다!',
    result: '소서 편 결과', intro: '소서라 천렵! 흥부는 통발 보고 줄행랑!',
    howWork: '잡으면 흥부가 고기를 지고 매운탕 솥으로 간다. 계속 눌러 따라가고, 닿으면 빠르게 눌러 내려놓는다',
    howWork2: '계속 눌러 따라가 고기 내리기', round0: '흥부를 잡아 고기를 매운탕 솥으로 날라라!', pick: '목표를 다 채우면 마당이 바로 끝난다 — 흥부와 부딪히면 그대로 잡는다!',
    lureTip: '바닥의 [통발] 쪽으로 꾀어내면 정신없이 논다', lurePop: '통발 구경하느라 정신없다',
    tipBig: '팁: 도깨비가 오면 묵을 던지거나 [뛰기]로 피해요. 흥부도 헛발질!',
  },
  story: { seq: 8,   // 1초 6컷 시트 intro_0~7 (힉스필드, 제작지침 19-46)
    cap: [[0, "소서다! 더위가 슬슬 시작되는구나!"], [1, "냇가에 물고기가 그득하다, 통발 놓자!"], [2, "흥부가 살금살금 빠져나간다…"], [3, "어, 흥부야? 통발 놓고 어디 가느냐!"], [4, "저 버드나무 뒤에 숨었구나!"], [5, "아이고, 귀 떨어지겠소!"], [6, "하하, 거기서 고기나 날라라!"], [7, "저녁엔 매운탕이다~"]],
    snd: [[2.1, "whistle"], [5.0, "boing"], [6.1, "soseo_heungbu1", 1], [7.1, "laughN", 1]] },
  mini: { kind: 'timing', name: '천렵', open: '통발 1·표주박 3·밧줄 5가 모이면 열려요', mats: [["tonggeul", "통발", "ic_a"], ["jubak", "표주박", "ic_b"], ["batjul", "밧줄", "ic_c"]], cfg: {"name": "천렵", "unit": "잡은 고기", "icon": "mini_icon", "good": ["철썩!", "잡았다!", "팔딱팔딱!"], "bad": ["놓쳤다!", "첨벙, 헛손질!", "미꾸라지다!"], "coach": "그물이 초록 칸에 올 때 톡! 고기를 건져요", "time": 40}, learn: ["천렵은 여름 냇가에서 물고기를 잡아 매운탕을 끓이던 놀이예요.", "더위도 식히고 이웃과 정도 나눴어요."], fail: {"cap3": ["고기야 이리 와라!", "미끄덩, 첨벙!", "고기가 머리에 올라탔다!"], "snd3": ["splash", "splash", "laughN"], "cap": ["고기를 몰아 보자…", "쉿, 살금살금!", "어, 미끌미끌!", "첨벙! 넘어졌다!", "고기가 갓 속에 들어갔다!", "하하, 고기가 갓을 썼네!"], "snd": ["splash", null, "boing", "splash", "scratch", "laughN"]} },
  event: { kind: 'drift', name: '냇가 고기잡이', unit: '마리', goal: 10, desc: '냇물을 가르는 물고기를 눌러 잡는다', cfg: {"ground": true, "band": [575, 665], "name": "냇물", "verb": "잡은 고기", "good": ["철썩!", "잡았다!", "팔딱!"], "coach": "지나가는 물고기를 눌러 잡아요", "snd": "splash"}, learn: ["소서 무렵에는 장마가 시작돼 냇물이 불어요.", "그전에 마을 사람들이 모여 천렵을 하며 더위를 식혔어요."] },
  img: ['st_f', 'th_h_0', 'th_h_1', 'th_h_2', 'th_h_3', "fail_1", "fail_2", "fail_3", "h_write", "bg1", "bg2", "bg3", "fg_branch", "fg_tree", "s_straw", "s_jang", "s_well", "s_yeot", "s_tavern", "i_paper", "p_che", "minibg", "evbg", "sq_pay", "pay_1", "pay_2", "pay_3", "sq_bowl", "sq_meal", "sq_feast", "intro_0", "intro_1", "intro_2", "intro_3", "intro_4", "intro_5", "intro_6", "intro_7", "mini_icon", "ev_icon", "jar", "h_walk_0", "h_walk_1", "h_walk_2", "h_walk_3", "h_walk_4", "h_walk_5", "h_work_0", "h_work_1", "h_work_2", "h_work_3", "h_work_4", "h_work_5", "mg_h_0", "mg_h_1", "mg_h_2", "mg_h_3", "mg_h_4", "mg_h_5", "ev_n_0", "ev_n_1", "ev_n_2", "ev_n_3", "ev_n_4", "ev_n_5", "ic_a", "ic_b", "ic_c", "a_w_0", "a_w_1", "a_w_2", "a_w_3", "a_w_4", "a_w_5", "a_g_0", "a_g_1", "a_g_2", "a_g_3", "a_g_4", "a_g_5", "a_b_0", "a_b_1", "a_b_2", "a_b_3", "a_b_4", "a_b_5", "n_w_0", "n_w_1", "n_w_2", "n_w_3", "n_w_4", "n_w_5", "n_a_0", "n_a_1", "n_a_2", "n_a_3", "n_a_4", "n_a_5"],
};
