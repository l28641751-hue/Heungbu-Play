// 12편 단오 — 편 묶음: ep.js 정보 · rules.js 규칙 · lines.js 대사. 미니 「그네뛰기」 · 이벤트 「단오 씨름」 · 시작 이야기는 spring.js · 놀이 틀은 summer.js
// 그림은 assets/img/dano/ (제미나이 나노바나나3 배경 + 힉스필드 조각). 앱에는 넣지 않고 배포 사이트에서 내려받는다(packs_store.js, 제작지침 19-61)
export const EP = {
  id: 'dano', no: 12, name: '단오', kind: '명절', date: '2027-06-09',
  title: '12편 · 단오', card: 'ep12', cardZoom: 1.45, dexBase: 900, weather: 'leaf',
  tempt: { yeot: '찰랑♪', tavern: '꿀꺽' }, hideAt: '대숲·쑥걸이',
  meaning: '일 년 중 양기가 가장 센 날. 그네 타고 씨름하며 창포물에 머리를 감는다.',
  hanja: '端', hanjaRead: '端 (바를 단)',
  work: '창포 다발 나르기', lure: '단오 부채', feast: '수리취떡과 쑥떡',
  anim: { carry: ['h_walk', 0.88], work: ['th_h', 0.88, 'throw'] },
  wt: {
    carryFirst: '창포를 지고 창포물 솥으로!', carryNext: '다음 창포물 솥으로!', lost: '놓쳤다! 창포를 내던지고 튄다!', load: '창포가 와르르!', fixed: '한 다발 다 날랐다!',
    call: '창포물 솥', calls: '창포물 솥이 기다린다!', target: '▼ 여기! 창포 내리기', site: '창포물 솥', follow: '흥부 따라붙기', done: '다 날랐다!', lureName: '단오 부채',
  },
  w: {
    sheet: '창포', unit: '다발', doing: '베는 중', noun: '창포 베기',
    goalCry: '창포 {n}다발을 날라라!', goalDone: '다 날랐다', gotWord: '벤', doneWord: '베었다',
    doneName: '나른 창포', doVerb: '베면', bolt: '한두 다발 나르면 또 튄다!', mine: '창포', lostSay: '도깨비가 창포 {n}다발을 다 흩어 놓았다!',
    result: '단오 편 결과', intro: '단오라 창포물! 흥부는 창포 보고 줄행랑!',
    howWork: '잡으면 흥부가 창포를 지고 창포물 솥으로 간다. 계속 눌러 따라가고, 닿으면 빠르게 눌러 내려놓는다',
    howWork2: '계속 눌러 따라가 창포 내리기', round0: '흥부를 잡아 창포를 창포물 솥으로 날라라!', pick: '목표를 다 채우면 마당이 바로 끝난다 — 흥부와 부딪히면 그대로 잡는다!',
    lureTip: '바닥의 [단오 부채] 쪽으로 꾀어내면 정신없이 논다', lurePop: '단오 부채 구경하느라 정신없다',
    tipBig: '팁: 도깨비가 오면 묵을 던지거나 [뛰기]로 피해요. 흥부도 헛발질!',
  },
  story: { seq: 8,   // 1초 6컷 시트 intro_0~7 (힉스필드, 제작지침 19-46)
    cap: [[0, "단오다! 창포물에 머리 감는 날이다!"], [1, "창포가 물가에 가득하구나, 베어 오너라!"], [2, "흥부가 살금살금 빠져나간다…"], [3, "어, 흥부야? 창포 놓고 어디 가느냐!"], [4, "저 대숲 뒤에 숨었구나!"], [5, "아이고, 귀 떨어지겠소!"], [6, "하하, 그네는 일 끝내고 타거라!"], [7, "올해도 액운은 물렀거라~"]],
    snd: [[2.1, "whistle"], [5.0, "boing"], [6.1, "dano_heungbu1", 1], [7.1, "laughN", 1]] },
  mini: { kind: 'timing', name: '그네뛰기', open: '단오부채 1·수리취떡 3·창포 5가 모이면 열려요', mats: [["danobuchae", "단오부채", "ic_a"], ["surichwi", "수리취떡", "ic_b"], ["changpo", "창포", "ic_c"]], cfg: {"name": "그네뛰기", "unit": "구른 횟수", "icon": "p_woman", "skin": "swing", "good": ["휙!", "높이 올랐다!", "시원하다!"], "bad": ["덜컹!", "박자가 어긋났다!", "아이고, 늦었다!"], "coach": "그네가 초록 칸에 올 때 톡! 힘껏 굴러 높이 올라요", "time": 40}, learn: ["단오에는 여인들이 그네를 뛰고 남정네는 씨름을 했어요.", "창포물에 머리를 감으면 나쁜 기운이 물러간다고 믿었어요."], fail: {"cap3": ["하늘까지 올라간다~", "어어, 손이 미끄러진다!", "짚더미에 쏙 박혔다!"], "snd3": ["swing", "whistle", "laughN"], "cap": ["그네를 힘껏 굴러…", "높이, 더 높이!", "어, 줄이 꼬인다!", "아이고, 신발이 날았다!", "쿵! 엉덩방아다!", "하하, 신발이 구름을 탔네!"], "snd": ["swing", "swing", "boing", "whistle", "wood", "laughN"]} },
  event: { kind: 'smash', name: '단오 씨름', unit: '판', goal: 5, desc: '빠르게 눌러 샅바를 당겨 씨름 한 판을 이긴다', cfg: {"name": "씨름판", "good": ["으랏차차!", "넘어갔다!"], "bad": ["어이쿠!", "엎어졌다!"], "coach": "화면을 빠르게 눌러 놀부가 흥부를 넘겨요"}, learn: ["단오 씨름판의 장사에게는 황소를 상으로 주었어요.", "샅바를 쥐고 힘과 꾀를 겨루는 민속놀이예요."] },
  img: ['st_f', 'th_h_0', 'th_h_1', 'th_h_2', 'th_h_3', "fail_1", "fail_2", "fail_3", "h_write", "bg1", "bg2", "bg3", "fg_branch", "fg_tree", "s_straw", "s_jang", "s_well", "s_yeot", "s_tavern", "i_paper", "p_che", "minibg", "evbg", "ss_crowdL_0", "ss_crowdL_1", "ss_crowdL_2", "ss_crowdL_3", "ss_crowdL_4", "ss_crowdL_5", "ss_crowdR_0", "ss_crowdR_1", "ss_crowdR_2", "ss_crowdR_3", "ss_crowdR_4", "ss_crowdR_5", "ss_band_0", "ss_band_1", "ss_band_2", "ss_band_3", "ss_band_4", "ss_band_5", "ss_bull_0", "ss_bull_1", "ss_bull_2", "ss_bull_3", "ss_bull_4", "ss_bull_5", "ss_tug_0", "ss_tug_1", "ss_tug_2", "ss_tug_3", "ss_tug_4", "ss_tug_5", "ss_win_0", "ss_win_1", "ss_win_2", "ss_win_3", "ss_win_4", "ss_win_5", "ss_lose_0", "ss_lose_1", "ss_lose_2", "ss_lose_3", "ss_lose_4", "ss_lose_5", "sq_pay", "pay_1", "pay_2", "pay_3", "sq_bowl", "sq_meal", "sq_feast", "intro_0", "intro_1", "intro_2", "intro_3", "intro_4", "intro_5", "intro_6", "intro_7", "mini_icon", "ev_icon", "jar", "h_walk_0", "h_walk_1", "h_walk_2", "h_walk_3", "h_walk_4", "h_walk_5", "h_work_0", "h_work_1", "h_work_2", "h_work_3", "h_work_4", "h_work_5", "mg_h_0", "mg_h_1", "mg_h_2", "mg_h_3", "mg_h_4", "mg_h_5", "ev_n_0", "ev_n_1", "ev_n_2", "ev_n_3", "ev_n_4", "ev_n_5", "ic_a", "ic_b", "ic_c", "a_w_0", "a_w_1", "a_w_2", "a_w_3", "a_w_4", "a_w_5", "a_g_0", "a_g_1", "a_g_2", "a_g_3", "a_g_4", "a_g_5", "a_b_0", "a_b_1", "a_b_2", "a_b_3", "a_b_4", "a_b_5", "n_w_0", "n_w_1", "n_w_2", "n_w_3", "n_w_4", "n_w_5", "n_a_0", "n_a_1", "n_a_2", "n_a_3", "n_a_4", "n_a_5"],
};
