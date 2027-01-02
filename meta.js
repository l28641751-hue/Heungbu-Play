// 흥부야 부자되자 — 절기 진행·경제·상점·일감·도감 (화면과 분리)
import { EPISODES } from './episodes/index.js';
import { NUM } from './numbers.js';   // 정본 숫자표: 보따리 칸·떡·흥부 몫

export const META = {
  ttoekMax: NUM.dailyPlays, ttoekMaxPass: 8, ttoekRegenMin: NUM.ttoekRegenMin,
  startCoins: 0, startMuk: 0,
  // 살림 경제 (지침 14장): 1냥 = 한 사람 한 끼. 100닢 = 1냥. 주머니는 둘: 흥부 주머니(M.coins, 냥) · 놀부 주머니(M.nolbu, 닢)
  econ: {
    moneyPlaysPerDay: NUM.dailyPlays,             // 돈을 버는 판은 하루 5번까지 (6번째부터 재료만)
    livingPerDay: 20,                // 여섯 식구 끼니 18 + 땔감 2 (움막). 빚은 없다
    livingMaxDays: 7,                // 오래 쉬었다 와도 한 번에 일주일치까지만 뺀다
    miniPerStar: 5,                  // 붓글씨 미니게임 별 하나 5냥
    adPerDay: NUM.econ.premium.freeJipsin,   // 선택형 보상 광고 하루 3번 (짚신 1켤레, 돈 없음). 정식판은 광고 없이 그냥 받는다
    fullWon: NUM.econ.premium.won,                  // 정식판 한 번 결제
  },
  episodes: [
    // slots: 미니게임 재료 세 자리 [도구(박에서) · 중간(4번 이상 버팀) · 흔함(임무마다)] — 편마다 이름만 다르다
    { id: 'ipchun', name: '입춘', thumb: 'ep01', need: { brush: 1, meok: 3, hanji: 5 }, slots: ['brush', 'meok', 'hanji'], mini: '붓글씨 입춘대길', eventGoal: 5 },
    { id: 'usu', name: '우수', thumb: 'ep03', need: { sap: 1, gamani: 3, malttuk: 5 }, slots: ['sap', 'gamani', 'malttuk'], commonPer: 'fixed', mini: '논둑 쌓기', eventGoal: 10 },
    { id: 'gyeongchip', name: '경칩', thumb: 'ep05', need: { tteulchae: 1, ibul: 3, beodeulgaji: 5 }, slots: ['tteulchae', 'ibul', 'beodeulgaji'], commonPer: 'fixed', mini: '개구리 깨우기', eventGoal: 10 },
    { id: 'chunbun', name: '춘분', thumb: 'ep06', need: { buk: 1, jing: 3, kkwaeng: 5 }, slots: ['buk', 'jing', 'kkwaeng'], commonPer: 'fixed', mini: '머슴날 풍물', eventGoal: 10 },
    { id: 'cheongmyeong', name: '청명', thumb: 'ep07', need: { bagaji: 1, muldong: 3, myomok: 5 }, slots: ['bagaji', 'muldong', 'myomok'], mini: '나무 심기', eventGoal: 10 },
    { id: 'gogu', name: '곡우', thumb: 'ep08', need: { dok: 1, doe: 3, byeosseom: 5 }, slots: ['dok', 'doe', 'byeosseom'], commonPer: 'fixed', mini: '볍씨 담그기', eventGoal: 10 },
    { id: 'ipha', name: '입하', thumb: 'ep09', need: { deung: 1, cho: 3, jeungpyeon: 5 }, slots: ['deung', 'cho', 'jeungpyeon'], commonPer: 'fixed', mini: '연등 달기', eventGoal: 10 },
    { id: 'soman', name: '소만', thumb: 'ep10', need: { gwangju: 1, juksun: 3, gaeddeok: 5 }, slots: ['gwangju', 'juksun', 'gaeddeok'], commonPer: 'fixed', mini: '보리서리', eventGoal: 10 },
    { id: 'mangjong', name: '망종', thumb: 'ep11', need: { motjul: 1, nat: 3, mochum: 5 }, slots: ['motjul', 'nat', 'mochum'], commonPer: 'fixed', mini: '모내기', eventGoal: 10 },
    { id: 'dano', name: '단오', thumb: 'ep12', need: { danobuchae: 1, surichwi: 3, changpo: 5 }, slots: ['danobuchae', 'surichwi', 'changpo'], commonPer: 'fixed', mini: '그네뛰기', eventGoal: 5 },
    { id: 'haji', name: '하지', thumb: 'ep13', need: { homi: 1, jangdok: 3, gamja: 5 }, slots: ['homi', 'jangdok', 'gamja'], commonPer: 'fixed', mini: '물 긷기', eventGoal: 10 },
    { id: 'soseo', name: '소서', thumb: 'ep14', need: { tonggeul: 1, jubak: 3, batjul: 5 }, slots: ['tonggeul', 'jubak', 'batjul'], commonPer: 'fixed', mini: '천렵', eventGoal: 10 },
    { id: 'daeseo', name: '대서', thumb: 'ep15', need: { buchae: 1, chamoe: 3, ssalbak: 5 }, slots: ['buchae', 'chamoe', 'ssalbak'], commonPer: 'fixed', mini: '복달임 부채질', eventGoal: 10 },
    // 가을 일곱 편 (2026-12-20, 제작지침 19-70)
    { id: 'ipchu', name: '입추', thumb: 'ep16', need: { kkachigit: 1, osaeksil: 3, miljeon: 5 }, slots: ['kkachigit', 'osaeksil', 'miljeon'], commonPer: 'fixed', mini: '칠석 오작교', eventGoal: 5 },
    { id: 'cheoseo', name: '처서', thumb: 'ep17', need: { homissi: 1, makgeolli: 3, pungbuk: 5 }, slots: ['homissi', 'makgeolli', 'pungbuk'], commonPer: 'fixed', mini: '호미씻이 풍물', eventGoal: 10 },
    { id: 'baengno', name: '백로', thumb: 'ep18', need: { meongseok: 1, gochu: 3, podo: 5 }, slots: ['meongseok', 'gochu', 'podo'], commonPer: 'fixed', mini: '포도 받기', eventGoal: 10 },
    { id: 'chuseok', name: '추석', thumb: 'ep19', need: { dalddeung: 1, haetssal: 3, ssongpyeon: 5 }, slots: ['dalddeung', 'haetssal', 'ssongpyeon'], commonPer: 'fixed', mini: '강강술래', eventGoal: 10 },
    { id: 'chubun', name: '추분', thumb: 'ep20', need: { tnat: 1, saekkijul: 3, byeotdan: 5 }, slots: ['tnat', 'saekkijul', 'byeotdan'], commonPer: 'fixed', mini: '타작', eventGoal: 10 },
    { id: 'hallo', name: '한로', thumb: 'ep21', need: { gireum: 1, chapssalgaru: 3, jeongukhwa: 5 }, slots: ['gireum', 'chapssalgaru', 'jeongukhwa'], commonPer: 'fixed', mini: '국화전', eventGoal: 10 },
    { id: 'sanggang', name: '상강', thumb: 'ep22', need: { gamkal: 1, ssari: 3, ttaenggam: 5 }, slots: ['gamkal', 'ssari', 'ttaenggam'], commonPer: 'fixed', mini: '곶감 깎기', eventGoal: 10 },
    // 겨울 여섯 편 (2026-12-22, 제작지침 19-72)
    { id: 'ipdong', name: '입동', thumb: 'ep23', need: { gochutgaru: 1, mulenmu: 3, jeotgal: 5 }, slots: ['gochutgaru', 'mulenmu', 'jeotgal'], commonPer: 'fixed', mini: '김장 속 버무리기', eventGoal: 10 },
    { id: 'soseol', name: '소설', thumb: 'ep24', need: { jangjakjige: 1, saekki: 3, jangjak: 5 }, slots: ['jangjakjige', 'saekki', 'jangjak'], commonPer: 'fixed', mini: '장작 지게 지기', eventGoal: 10 },
    { id: 'daeseol', name: '대설', thumb: 'ep25', need: { bujikkaengi: 1, hwaro: 3, goguma: 5 }, slots: ['bujikkaengi', 'hwaro', 'goguma'], commonPer: 'fixed', mini: '군고구마 서리', eventGoal: 10 },
    { id: 'dongji', name: '동지', thumb: 'ep26', need: { chapssal: 1, ikban: 3, patjuk: 5 }, slots: ['chapssal', 'ikban', 'patjuk'], commonPer: 'fixed', mini: '새알심 빚기', eventGoal: 10 },
    { id: 'sohan', name: '소한', thumb: 'ep27', need: { eoreumjip: 1, jipsinw2: 3, jangdae2: 5 }, slots: ['eoreumjip', 'jipsinw2', 'jangdae2'], commonPer: 'fixed', mini: '얼음판 건너기', eventGoal: 10 },
    { id: 'daehan', name: '대한', thumb: 'ep28', need: { dadmi: 1, hongdukkae: 3, mumyeong: 5 }, slots: ['dadmi', 'hongdukkae', 'mumyeong'], commonPer: 'fixed', mini: '다듬이질', eventGoal: 5 },
    { id: 'seollal', name: '설날', thumb: 'ep02', need: { garaetteok: 1, saebokjori: 3, saekdong: 5 }, slots: ['garaetteok', 'saebokjori', 'saekdong'], commonPer: 'fixed', mini: '널뛰기', eventGoal: 10 },
    { id: 'daeboreum', name: '정월대보름', thumb: 'ep04', need: { hodu: 1, solgaji: 3, jipdan: 5 }, slots: ['hodu', 'solgaji', 'jipdan'], commonPer: 'fixed', mini: '쥐불 대작전', eventGoal: 10 },
  ],
  // 본게임 보상
  drops: { hanjiPerGoal: 1, hanjiPerSheets: 6, meokIfSheetsAtLeast: 4, brushOnGold: 1, brushChanceRice: 0.25 },
  // 수집 재료 7가지 (마당에서 줍고 뒤져서 모음)
  mats: [
    { id: 'jip', name: '짚', icon: 'm_jip', where: '마당 반짝이' }, { id: 'memil', name: '메밀', icon: 'm_memil', where: '마당 반짝이' },
    { id: 'dotori', name: '도토리', icon: 'm_dotori', where: '뒤지기' }, { id: 'pat', name: '팥', icon: 'm_pat', where: '뒤지기' },
    { id: 'silk', name: '비단 조각', icon: 'm_silk', where: '뒤지기 (드묾)' }, { id: 'bead', name: '구슬', icon: 'm_bead', where: '뒤지기 (드묾)' },
    { id: 'feather', name: '제비 깃털', icon: 'm_feather', where: '제비 밑을 달리기' },
    // 계절 재료 (우수): 편마다 세 가지씩 더한다. 공통 재료 넷(짚·메밀·도토리·팥)은 모든 편에서 쓴다
    { id: 'naengi', name: '냉이', icon: 'm_naengi', where: '우수 · 논두렁에서 캐기', ep: 'usu' }, { id: 'dallae', name: '달래', icon: 'm_dallae', where: '우수 · 논두렁에서 캐기', ep: 'usu' },
    { id: 'beodeul', name: '버들강아지', icon: 'm_beodeul', where: '우수 · 뒤지기', ep: 'usu' },
    // 경칩 · 춘분 · 청명 · 곡우 (2026-12-16)
    { id: 'gorosoe', name: '고로쇠 물', icon: 'm_gorosoe', where: '경칩 · 나무 밑에서 받기', ep: 'gyeongchip' },
    { id: 'buchu', name: '봄 부추', icon: 'm_buchu', where: '경칩 · 나무 밑에서 캐기', ep: 'gyeongchip' },
    { id: 'daerong', name: '대롱', icon: 'm_daerong', where: '경칩 · 뒤지기', ep: 'gyeongchip' },
    { id: 'kkol', name: '꼴', icon: 'm_kkol', where: '춘분 · 밭둑에서 베기', ep: 'chunbun' },
    { id: 'saekki', name: '새끼줄', icon: 'm_saekki', where: '춘분 · 밭둑에서 줍기', ep: 'chunbun' },
    { id: 'bukchae', name: '북채', icon: 'm_bukchae', where: '춘분 · 뒤지기', ep: 'chunbun' },
    { id: 'kkotip', name: '진달래 꽃잎', icon: 'm_kkotip', where: '청명 · 꽃밭에서 따기', ep: 'cheongmyeong' },
    { id: 'chapssal', name: '찹쌀가루', icon: 'm_chapssal', where: '청명 · 꽃밭에서 줍기', ep: 'cheongmyeong' },
    { id: 'kkul', name: '꿀', icon: 'm_kkul', where: '청명 · 뒤지기', ep: 'cheongmyeong' },
    { id: 'chatip', name: '찻잎', icon: 'm_chatip', where: '곡우 · 차나무 밑에서 따기', ep: 'gogu' },
    { id: 'byeossi', name: '볍씨 한 줌', icon: 'm_byeossi', where: '곡우 · 길에서 줍기', ep: 'gogu' },
    { id: 'usan', name: '종이우산', icon: 'm_usan', where: '곡우 · 뒤지기', ep: 'gogu' },
    { id: 'bori', name: '청보리', icon: 'm_bori', where: '입하 · 마당에서 줍기', ep: 'ipha' },
    { id: 'satgat', name: '삿갓', icon: 'm_satgat', where: '입하 · 길에서 줍기', ep: 'ipha' },
    { id: 'sulbyeong', name: '술병', icon: 'm_sulbyeong', where: '입하 · 뒤지기', ep: 'ipha' },
    { id: 'jjok', name: '쑥', icon: 'm_jjok', where: '소만 · 마당에서 줍기', ep: 'soman' },
    { id: 'boriisak', name: '보리 이삭', icon: 'm_boriisak', where: '소만 · 길에서 줍기', ep: 'soman' },
    { id: 'sogeum', name: '소금 자루', icon: 'm_sogeum', where: '소만 · 뒤지기', ep: 'soman' },
    { id: 'chongpa', name: '쪽파', icon: 'm_chongpa', where: '망종 · 마당에서 줍기', ep: 'mangjong' },
    { id: 'multong', name: '물통', icon: 'm_multong', where: '망종 · 길에서 줍기', ep: 'mangjong' },
    { id: 'boridan', name: '보릿단', icon: 'm_boridan', where: '망종 · 뒤지기', ep: 'mangjong' },
    { id: 'dssuk', name: '쑥', icon: 'm_dssuk', where: '단오 · 마당에서 줍기', ep: 'dano' },
    { id: 'djuksun', name: '죽순', icon: 'm_djuksun', where: '단오 · 길에서 줍기', ep: 'dano' },
    { id: 'dbori', name: '보리 다발', icon: 'm_dbori', where: '단오 · 뒤지기', ep: 'dano' },
    { id: 'hangari', name: '항아리', icon: 'm_hangari', where: '하지 · 마당에서 줍기', ep: 'haji' },
    { id: 'jaesang', name: '제사상', icon: 'm_jaesang', where: '하지 · 길에서 줍기', ep: 'haji' },
    { id: 'sokuri', name: '소쿠리', icon: 'm_sokuri', where: '하지 · 뒤지기', ep: 'haji' },
    { id: 'mangtae', name: '망태', icon: 'm_mangtae', where: '소서 · 마당에서 줍기', ep: 'soseo' },
    { id: 'songsari', name: '송사리', icon: 'm_songsari', where: '소서 · 길에서 줍기', ep: 'soseo' },
    { id: 'doryong', name: '도롱이', icon: 'm_doryong', where: '소서 · 뒤지기', ep: 'soseo' },
    { id: 'jukbuchae', name: '죽부채', icon: 'm_jukbuchae', where: '대서 · 마당에서 줍기', ep: 'daeseo' },
    { id: 'mulhang', name: '물항아리', icon: 'm_mulhang', where: '대서 · 길에서 줍기', ep: 'daeseo' },
    { id: 'satgat2', name: '삿갓', icon: 'm_satgat2', where: '대서 · 뒤지기', ep: 'daeseo' },
    { id: 'oksusu', name: '옥수수', icon: 'm_oksusu', where: '입추 · 마당에서 줍기', ep: 'ipchu' },
    { id: 'putkong', name: '풋콩', icon: 'm_putkong', where: '입추 · 길에서 줍기', ep: 'ipchu' },
    { id: 'boksunga', name: '복숭아', icon: 'm_boksunga', where: '입추 · 뒤지기', ep: 'ipchu' },
    { id: 'cssuk', name: '쑥', icon: 'm_cssuk', where: '처서 · 마당에서 줍기', ep: 'cheoseo' },
    { id: 'cnat', name: '헌 낫', icon: 'm_cnat', where: '처서 · 길에서 줍기', ep: 'cheoseo' },
    { id: 'cjipsin', name: '헌 짚신', icon: 'm_cjipsin', where: '처서 · 뒤지기', ep: 'cheoseo' },
    { id: 'podoal', name: '포도알', icon: 'm_podoal', where: '백로 · 마당에서 줍기', ep: 'baengno' },
    { id: 'putgochu', name: '풋고추', icon: 'm_putgochu', where: '백로 · 길에서 줍기', ep: 'baengno' },
    { id: 'jangdokddukkeong', name: '장독 뚜껑', icon: 'm_jangdokddukkeong', where: '백로 · 뒤지기', ep: 'baengno' },
    { id: 'toran', name: '토란', icon: 'm_toran', where: '추석 · 마당에서 줍기', ep: 'chuseok' },
    { id: 'bam', name: '밤', icon: 'm_bam', where: '추석 · 길에서 줍기', ep: 'chuseok' },
    { id: 'beoseon', name: '새 버선', icon: 'm_beoseon', where: '추석 · 뒤지기', ep: 'chuseok' },
    { id: 'iusak', name: '벼 이삭', icon: 'm_iusak', where: '추분 · 마당에서 줍기', ep: 'chubun' },
    { id: 'byeotjip', name: '볏짚', icon: 'm_byeotjip', where: '추분 · 길에서 줍기', ep: 'chubun' },
    { id: 'daebaguni', name: '대바구니', icon: 'm_daebaguni', where: '추분 · 뒤지기', ep: 'chubun' },
    { id: 'gukhwa', name: '국화', icon: 'm_gukhwa', where: '한로 · 마당에서 줍기', ep: 'hallo' },
    { id: 'daechu', name: '대추', icon: 'm_daechu', where: '한로 · 길에서 줍기', ep: 'hallo' },
    { id: 'eunhaeng', name: '은행', icon: 'm_eunhaeng', where: '한로 · 뒤지기', ep: 'hallo' },
    { id: 'hongsi', name: '홍시', icon: 'm_hongsi', where: '상강 · 마당에서 줍기', ep: 'sanggang' },
    { id: 'danpung', name: '단풍잎', icon: 'm_danpung', where: '상강 · 길에서 줍기', ep: 'sanggang' },
    { id: 'saegeorit', name: '헌 바구니', icon: 'm_saegeorit', where: '상강 · 뒤지기', ep: 'sanggang' },
    { id: 'baechusok', name: '배춧속', icon: 'm_baechusok', where: '입동 · 마당에서 줍기', ep: 'ipdong' },
    { id: 'mucheong', name: '무청', icon: 'm_mucheong', where: '입동 · 길에서 줍기', ep: 'ipdong' },
    { id: 'ssaldog', name: '헌 소쿠리', icon: 'm_ssaldog', where: '입동 · 뒤지기', ep: 'ipdong' },
    { id: 'gunbam', name: '군밤', icon: 'm_gunbam', where: '소설 · 마당에서 줍기', ep: 'soseol' },
    { id: 'sirae', name: '시래기', icon: 'm_sirae', where: '소설 · 길에서 줍기', ep: 'soseol' },
    { id: 'jipsinw', name: '헌 짚신', icon: 'm_jipsinw', where: '소설 · 뒤지기', ep: 'soseol' },
    { id: 'goguma', name: '고구마', icon: 'm_goguma', where: '대설 · 마당에서 줍기', ep: 'daeseol' },
    { id: 'bujang', name: '솔가지', icon: 'm_bujang', where: '대설 · 길에서 줍기', ep: 'daeseol' },
    { id: 'geonmok', name: '헌 바구니', icon: 'm_geonmok', where: '대설 · 뒤지기', ep: 'daeseol' },
    { id: 'patalw', name: '팥알', icon: 'm_patalw', where: '동지 · 마당에서 줍기', ep: 'dongji' },
    { id: 'saealsim', name: '새알심', icon: 'm_saealsim', where: '동지 · 길에서 줍기', ep: 'dongji' },
    { id: 'jwiui', name: '헌 짚신', icon: 'm_jwiui', where: '동지 · 뒤지기', ep: 'dongji' },
    { id: 'yeotgang', name: '엿강정', icon: 'm_yeotgang', where: '소한 · 마당에서 줍기', ep: 'sohan' },
    { id: 'eoreumjo', name: '얼음 조각', icon: 'm_eoreumjo', where: '소한 · 길에서 줍기', ep: 'sohan' },
    { id: 'heonjangg', name: '헌 장갑', icon: 'm_heonjangg', where: '소한 · 뒤지기', ep: 'sohan' },
    { id: 'meju', name: '메주콩', icon: 'm_meju', where: '대한 · 마당에서 줍기', ep: 'daehan' },
    { id: 'jibul', name: '볏짚', icon: 'm_jibul', where: '대한 · 길에서 줍기', ep: 'daehan' },
    { id: 'heonbogja', name: '헌 바가지', icon: 'm_heonbogja', where: '대한 · 뒤지기', ep: 'daehan' },
    { id: 'yakgwa', name: '약과', icon: 'm_yakgwa', where: '설날 · 마당에서 줍기', ep: 'seollal' },
    { id: 'gangjeong', name: '강정', icon: 'm_gangjeong', where: '설날 · 길에서 줍기', ep: 'seollal' },
    { id: 'heonjegi', name: '헌 제기', icon: 'm_heonjegi', where: '설날 · 뒤지기', ep: 'seollal' },
    { id: 'ttangkong', name: '땅콩', icon: 'm_ttangkong', where: '정월대보름 · 마당에서 줍기', ep: 'daeboreum' },
    { id: 'jat', name: '잣', icon: 'm_jat', where: '정월대보름 · 길에서 줍기', ep: 'daeboreum' },
    { id: 'heonki', name: '헌 키', icon: 'm_heonki', where: '정월대보름 · 뒤지기', ep: 'daeboreum' },
  ],
  // 놀이 아이템 (만들어 보따리에 담음). bag: 보따리 칸을 쓰는지, max: 한 판 한도
  items: [
    { id: 'ggultteok', name: '꿀떡', icon: 'it_ggul', kind: '버튼 2개', desc: '8초 동안 달리기 +30%', cost: { memil: 2 }, tip: '막판 10초, 도망치는 흥부' },
    { id: 'pat', name: '팥 주머니', icon: 'it_pat', kind: '버튼 1개', desc: '도깨비가 모두 연기로 사라짐 · 여름 절기부터 써요', cost: { pat: 3 }, tip: '일하는 중 도깨비가 덮칠 때' },
    { id: 'bujeok', name: '부적', icon: 'it_bujeok', kind: '버튼 1개', desc: '붙인 마당은 잡혀도 처음부터 안 함 · 가을 절기부터 써요', cost: { hanji: 1, pat: 1 }, tip: '도깨비 잔칫날' },
    { id: 'nureongi', name: '누렁이 간식', icon: 'it_nureongi', kind: '흥부네 집', desc: '누렁이 밥 — 준 날과 그다음 날까지 도둑이 못 들어옴', cost: { dotori: 2 }, tip: '집을 비울 때', locked: true },   // 12-21 아강님: 본게임에서 빼고 도둑 막기로. 도둑을 만들 때까지 자물쇠(19-64)
    // 없앤 아이템 — 장터 · 보따리에 안 나온다(hold). 나중에 본게임 · 미니게임 · 이벤트 밖의 다른 용도로 다시 쓴다
    { id: 'che', name: '체', icon: 'p_che', kind: '버튼 1개', desc: '도깨비가 구멍을 세느라 6초 멈춤', cost: { jip: 2 }, tip: '도깨비가 자꾸 쫓아올 때', hold: true, retired: true },   // 12-21 아강님: 본게임 · 미니 · 이벤트에서 빼고 나중에 다른 곳에 쓴다(19-72)
    { id: 'ojul', name: '오랏줄', icon: 'it_ojul', kind: '지속', desc: '덮치기·몸 닿기로 잡히는 범위 +30%', cost: { jip: 3 }, tip: '덮치기가 자꾸 헛방일 때', hold: true, retired: true },   // 12-21 아강님: 본게임 · 미니 · 이벤트에서 빼고 나중에 다른 곳에 쓴다(19-72)
    { id: 'yeot', name: '엿 미끼', icon: 'it_yeot', kind: '버튼 1개', desc: '흥부가 3초 동안 엿을 먹느라 멈춤 — 몸만 닿아도 잡힘', cost: { memil: 1, dotori: 1 }, tip: '지친 흥부를 바로 잡고 싶을 때', hold: true, retired: true },   // 12-21 아강님: 본게임 · 미니 · 이벤트에서 빼고 나중에 다른 곳에 쓴다(19-72)
    { id: 'bokjori', name: '복조리', icon: 'it_bokjori', kind: '지속', desc: '그 판에 번 돈 +10%', cost: { jip: 2, bead: 1 }, tip: '별 하나가 모자랄 때' },
    { id: 'piri', name: '버들피리', icon: 'it_piri', kind: '버튼 1개', desc: '흥부가 3초 동안 춤추느라 멈춤', cost: { beodeul: 2 }, tip: '지친 흥부를 바로 잡고 싶을 때', ep: 'usu' },
    // 우수 전용 (2026-12-14 아강님 결정: 도롱이·삽·가마니). 미니게임 재료 삽·가마니(mat)와 다른 놀이 아이템이라 id를 따로 둔다
    { id: 'dorong', name: '도롱이', icon: 'it_dorongi', kind: '지속', desc: '물속에서도 안 느려지고 흙짐 걸음 +20%', cost: { jip: 3, beodeul: 1 }, tip: '봄비 오는 날, 물이 차오를 때', ep: 'usu', only: true },
    { id: 'shovel', name: '삽', icon: 'it_sap', kind: '지속', desc: '흙 한 짐 붓기 두드리기 −2번', cost: { dotori: 2, dallae: 1 }, tip: '흙 붓기가 힘들 때', ep: 'usu', only: true },
    { id: 'sack', name: '가마니', icon: 'it_gamani', kind: '버튼 1개', desc: '흙짐 지고 갈 때 던지면 그곳이 바로 메워짐 (마당마다 1개)', cost: { jip: 3 }, tip: '물이 넘치기 직전', ep: 'usu', only: true },
    // 봄 네 편 전용 (2026-12-16, 절기마다 둘 — 아강님이 여덟 개 모두 넣기로 하심). only: 그 편에서만 들고 간다. 새 편 후보는 hold: true를 달면 고르시기 전까지 장터에 안 나온다
    { id: 'jong', name: '종', icon: 'it_jong', kind: '지속', desc: '깨우기 두드리기 −3번, 물 받기 −1번', cost: { daerong: 1, gorosoe: 2 }, tip: '깨우다가 손이 아플 때', ep: 'gyeongchip', only: true },
    { id: 'chae', name: '채', icon: 'it_chae', kind: '지속', desc: '개구리에 놀라지 않고, 잡으면 엽전 9닢', cost: { daerong: 1, buchu: 2 }, tip: '개구리가 자꾸 튀어나올 때', ep: 'gyeongchip', only: true },
    { id: 'kkolb', name: '꼴 다발', icon: 'it_kkolb', kind: '지속', desc: '소 걸음 +40%, 따라가기도 쉬워짐', cost: { kkol: 3 }, tip: '고랑이 길게 느껴질 때', ep: 'chunbun', only: true },
    { id: 'songb', name: '송편 바구니', icon: 'it_songb', kind: '지속', desc: '일꾼이 고랑을 75% 거들고 엽전도 두 배', cost: { bukchae: 1, saekki: 2 }, tip: '일꾼을 자주 만날 때', ep: 'chunbun', only: true },
    { id: 'beotim', name: '버팀목', icon: 'it_beotim', kind: '지속', desc: '묘목 심기 두드리기 −2번', cost: { jip: 2, chapssal: 2 }, tip: '심기가 힘들 때', ep: 'cheongmyeong', only: true },
    { id: 'kkotb', name: '꽃부채', icon: 'it_kkotb', kind: '지속', desc: '맞바람에 안 느려지고 등바람은 두 배', cost: { kkotip: 3, kkul: 1 }, tip: '봄바람이 셀 때', ep: 'cheongmyeong', only: true },
    { id: 'mulji', name: '물지게', icon: 'it_mulji', kind: '지속', desc: '가마니 걸음 +40%, 볍씨 붓기 −2번', cost: { jip: 2, byeossi: 3 }, tip: '물독이 멀 때', ep: 'gogu', only: true },
    { id: 'mituri', name: '미투리', icon: 'it_mituri', kind: '지속', desc: '웅덩이에 안 미끄러지고 걷기 +10%', cost: { jip: 3, chatip: 2 }, tip: '빗길에 자꾸 넘어질 때', ep: 'gogu', only: true },
    { id: 'deungdae', name: '연등대', icon: 'it_deungdae', kind: '지속', desc: '걸음 +40%, 따라가기도 쉬워짐', cost: {'jip': 2, 'bori': 1}, tip: '풀터가 멀 때', ep: 'ipha', only: true },
    { id: 'bandi', name: '반딧불 병', icon: 'it_bandi', kind: '지속', desc: '풀 붓기 두드리기 −2번', cost: {'jip': 2, 'satgat': 2}, tip: '붓기가 힘들 때', ep: 'ipha', only: true },
    { id: 'jokdae', name: '낫', icon: 'it_jokdae', kind: '지속', desc: '걸음 +40%, 따라가기도 쉬워짐', cost: {'jip': 2, 'jjok': 1}, tip: '죽순터가 멀 때', ep: 'soman', only: true },
    { id: 'daebuchae', name: '부채', icon: 'it_daebuchae', kind: '지속', desc: '죽순 붓기 두드리기 −2번', cost: {'jip': 2, 'boriisak': 2}, tip: '붓기가 힘들 때', ep: 'soman', only: true },
    { id: 'jangwha', name: '짚장화', icon: 'it_jangwha', kind: '지속', desc: '걸음 +40%, 따라가기도 쉬워짐', cost: {'jip': 2, 'chongpa': 1}, tip: '논이 질 때', ep: 'mangjong', only: true },
    { id: 'mopan', name: '모판', icon: 'it_mopan', kind: '지속', desc: '모 붓기 두드리기 −2번', cost: {'jip': 2, 'multong': 2}, tip: '붓기가 힘들 때', ep: 'mangjong', only: true },
    { id: 'hobi', name: '꽃신', icon: 'it_hobi', kind: '지속', desc: '걸음 +40%, 따라가기도 쉬워짐', cost: {'jip': 2, 'dssuk': 1}, tip: '솥이 멀 때', ep: 'dano', only: true },
    { id: 'noribang', name: '쑥 바구니', icon: 'it_noribang', kind: '지속', desc: '창포 붓기 두드리기 −2번', cost: {'jip': 2, 'djuksun': 2}, tip: '붓기가 힘들 때', ep: 'dano', only: true },
    { id: 'galkwi', name: '똬리', icon: 'it_galkwi', kind: '지속', desc: '걸음 +40%, 따라가기도 쉬워짐', cost: {'jip': 2, 'hangari': 1}, tip: '움이 멀 때', ep: 'haji', only: true },
    { id: 'giuje', name: '기우제 부적', icon: 'it_giuje', kind: '지속', desc: '감자 붓기 두드리기 −2번', cost: {'jip': 2, 'jaesang': 2}, tip: '붓기가 힘들 때', ep: 'haji', only: true },
    { id: 'bakgae', name: '물짚신', icon: 'it_bakgae', kind: '지속', desc: '걸음 +40%, 따라가기도 쉬워짐', cost: {'jip': 2, 'mangtae': 1}, tip: '냇가가 멀 때', ep: 'soseo', only: true },
    { id: 'bamsu', name: '반딧불 등', icon: 'it_bamsu', kind: '지속', desc: '고기 붓기 두드리기 −2번', cost: {'jip': 2, 'songsari': 2}, tip: '붓기가 힘들 때', ep: 'soseo', only: true },
    { id: 'jokdae2', name: '닭 그물', icon: 'it_jokdae2', kind: '지속', desc: '걸음 +40%, 따라가기도 쉬워짐', cost: {'jip': 2, 'jukbuchae': 1}, tip: '닭이 날뛸 때', ep: 'daeseo', only: true },
    { id: 'daebuchae2', name: '큰 부채', icon: 'it_daebuchae2', kind: '지속', desc: '닭 붓기 두드리기 −2번', cost: {'jip': 2, 'mulhang': 2}, tip: '붓기가 힘들 때', ep: 'daeseo', only: true },
    { id: 'chilbuchae', name: '칠석 부채', icon: 'it_chilbuchae', kind: '지속', desc: '까치 걸음 +40%, 따라가기도 쉬워짐', cost: { jip: 2, oksusu: 1 }, tip: '오작교 자리가 멀 때', ep: 'ipchu', only: true },
    { id: 'mogitbul', name: '모깃불', icon: 'it_mogitbul', kind: '지속', desc: '까치 앉히기 두드리기 −2번', cost: { jip: 2, putkong: 2 }, tip: '앉히기가 힘들 때', ep: 'ipchu', only: true },
    { id: 'ssukbul', name: '쑥불', icon: 'it_ssukbul', kind: '지속', desc: '모기 떼가 와도 일손이 덜 느려짐', cost: { jip: 2, cssuk: 2 }, tip: '모기에 자꾸 막힐 때', ep: 'cheoseo', only: true },
    { id: 'sutdol', name: '숫돌', icon: 'it_sutdol', kind: '지속', desc: '벌초 두드리기 −2번', cost: { jip: 2, cnat: 2 }, tip: '벌초가 힘들 때', ep: 'cheoseo', only: true },
    { id: 'podojige', name: '포도 지게', icon: 'it_podojige', kind: '지속', desc: '포도 걸음 +40%, 따라가기도 쉬워짐', cost: { jip: 2, podoal: 1 }, tip: '멍석이 멀 때', ep: 'baengno', only: true },
    { id: 'keunsokuri', name: '큰 소쿠리', icon: 'it_keunsokuri', kind: '지속', desc: '포도 널기 두드리기 −2번', cost: { jip: 2, putgochu: 2 }, tip: '널기가 힘들 때', ep: 'baengno', only: true },
    { id: 'jangjige', name: '장 지게', icon: 'it_jangjige', kind: '지속', desc: '장 보기 걸음 +40%, 따라가기도 쉬워짐', cost: { jip: 2, toran: 1 }, tip: '차례상이 멀 때', ep: 'chuseok', only: true },
    { id: 'jangbaguni', name: '장바구니', icon: 'it_jangbaguni', kind: '지속', desc: '재료 올리기 두드리기 −2번', cost: { jip: 2, bam: 2 }, tip: '올리기가 힘들 때', ep: 'chuseok', only: true },
    { id: 'saenat', name: '새 낫', icon: 'it_saenat', kind: '지속', desc: '볏단 묶기 두드리기 −2번', cost: { jip: 2, byeotjip: 2 }, tip: '묶기가 힘들 때', ep: 'chubun', only: true },
    { id: 'dorikkae', name: '좋은 도리깨', icon: 'it_dorikkae', kind: '지속', desc: '도리깨질 두드리기 −2번', cost: { jip: 2, gukhwa: 2 }, tip: '털기가 힘들 때', ep: 'hallo', only: true },
    { id: 'gamjige', name: '감 지게', icon: 'it_gamjige', kind: '지속', desc: '감 걸음 +40%, 따라가기도 쉬워짐', cost: { jip: 2, hongsi: 1 }, tip: '처마가 멀 때', ep: 'sanggang', only: true },
    { id: 'jangdae', name: '장대', icon: 'it_jangdae', kind: '지속', desc: '감 걸기 두드리기 −2번', cost: { jip: 2, danpung: 2 }, tip: '걸기가 힘들 때', ep: 'sanggang', only: true },
    { id: 'baechujige', name: '배추 지게', icon: 'it_baechujige', kind: '지속', desc: '배추 걸음 +40%, 따라가기도 쉬워짐', cost: { jip: 2, baechusok: 1 }, tip: '김칫독이 멀 때', ep: 'ipdong', only: true },
    { id: 'gimjangsot', name: '김장 매트', icon: 'it_gimjangsot', kind: '지속', desc: '내려놓기 두드리기 −2번', cost: { jip: 2, mucheong: 2 }, tip: '내려놓기가 힘들 때', ep: 'ipdong', only: true },
    { id: 'ssukbulw', name: '화롯불', icon: 'it_ssukbulw', kind: '지속', desc: '눈바람이 와도 일손이 덜 느려짐', cost: { jip: 2, gunbam: 2 }, tip: '눈바람에 자꾸 막힐 때', ep: 'soseol', only: true },
    { id: 'jjikgae', name: '무 칼', icon: 'it_jjikgae', kind: '지속', desc: '시래기 엮기 두드리기 −2번', cost: { jip: 2, sirae: 2 }, tip: '엮기가 힘들 때', ep: 'soseol', only: true },
    { id: 'daeseolji', name: '눈 지게', icon: 'it_daeseolji', kind: '지속', desc: '장작 걸음 +40%, 따라가기도 쉬워짐', cost: { jip: 2, goguma: 1 }, tip: '땔감 광이 멀 때', ep: 'daeseol', only: true },
    { id: 'doki', name: '도끼', icon: 'it_doki', kind: '지속', desc: '내려놓기 두드리기 −2번', cost: { jip: 2, bujang: 2 }, tip: '내려놓기가 힘들 때', ep: 'daeseol', only: true },
    { id: 'juggeok', name: '큰 주걱', icon: 'it_juggeok', kind: '지속', desc: '팥 삶기 두드리기 −2번', cost: { jip: 2, patalw: 2 }, tip: '삶기가 힘들 때', ep: 'dongji', only: true },
    { id: 'hwatbul', name: '아궁이 불', icon: 'it_hwatbul', kind: '지속', desc: '팥 삶기 두드리기 −1번, 값 +', cost: { jip: 2, saealsim: 2 }, tip: '삶기가 지칠 때', ep: 'dongji', only: true },
    { id: 'eoreumjige', name: '얼음 지게', icon: 'it_eoreumjige', kind: '지속', desc: '얼음 걸음 +40%, 따라가기도 쉬워짐', cost: { jip: 2, yeotgang: 1 }, tip: '석빙고가 멀 때', ep: 'sohan', only: true },
    { id: 'eoreumkkae', name: '얼음 끌', icon: 'it_eoreumkkae', kind: '지속', desc: '내려놓기 두드리기 −2번', cost: { jip: 2, eoreumjo: 2 }, tip: '내려놓기가 힘들 때', ep: 'sohan', only: true },
    { id: 'merujubeol', name: '메주 틀', icon: 'it_merujubeol', kind: '지속', desc: '메주 쑤기 두드리기 −2번', cost: { jip: 2, meju: 2 }, tip: '쑤기가 힘들 때', ep: 'daehan', only: true },
    { id: 'hwaroo', name: '큰 화로', icon: 'it_hwaroo', kind: '지속', desc: '추위에 일손이 덜 느려짐, 두드리기 −1번', cost: { jip: 2, jibul: 2 }, tip: '추위에 지칠 때', ep: 'daehan', only: true },
    { id: 'seolpi', name: '설피', icon: 'it_seolpi', kind: '지속', desc: '눈길 걸음 +40%, 따라가기도 쉬워짐', cost: { jip: 2, yakgwa: 1 }, tip: '어른 댁이 멀 때', ep: 'seollal', only: true },
    { id: 'jeolbangseok', name: '세배 방석', icon: 'it_jeolbangseok', kind: '지속', desc: '세배 두드리기 −2번', cost: { jip: 2, gangjeong: 2 }, tip: '세배가 힘들 때', ep: 'seollal', only: true },
    { id: 'bureomjige', name: '부럼 지게', icon: 'it_bureomjige', kind: '지속', desc: '부럼 걸음 +40%, 따라가기도 쉬워짐', cost: { jip: 2, ttangkong: 1 }, tip: '대청마루가 멀 때', ep: 'daeboreum', only: true },
    { id: 'keungwangju', name: '큰 광주리', icon: 'it_keungwangju', kind: '지속', desc: '내려놓기 두드리기 −2번', cost: { jip: 2, jat: 2 }, tip: '내려놓기가 힘들 때', ep: 'daeboreum', only: true },
  ],
  // 보따리 밖 재료로 만드는 것
  extraCraft: [
    { id: 'muk', name: '메밀묵', icon: 'i_muk', desc: '도깨비 멈춤 5초 (판마다 들고 감)', cost: { memil: 4 }, give: { muk: 1 } },
    { id: 'seed', name: '황금 박씨', icon: 'ic_seed', desc: '박 타기 금은보화 확정', cost: { feather: 3 }, give: { seed: 1 } },
  ],
  // 놀부 옷·장신구 (모습만 바뀜). 돈으로 사지 않고 해낸 일로 받는다 (장원·도감·명절 선물, 지침 14-6)
  outfits: [
    { id: 'base', slot: 'body', name: '초록 비단옷', icon: 'o_base', unlock: null, desc: '기본 모습' },
    { id: 'seolbim', slot: 'body', name: '설빔 색동 두루마기', icon: 'o_seolbim', unlock: { k: 'miniStars', n: 3, text: '붓글씨 별 3개' }, desc: '입춘 한정 · 걸을 때 색동 반짝', tint: '#e8505b', fx: 'rainbow' },
    { id: 'vest', slot: 'body', name: '장사꾼 조끼', icon: 'o_vest', unlock: { k: 'plays', n: 10, text: '본게임 10판' }, desc: '엽전 주울 때 주판 소리', tint: '#a0703a', fx: 'abacus' },
    { id: 'dopo', slot: 'body', name: '양반 도포', icon: 'o_dopo', unlock: { k: 'dex', n: 15, text: '변명 도감 15개' }, desc: '팔자걸음, 덮치기 전 헛기침', tint: '#f3f0e6', fx: 'cough' },
    { id: 'magoja', slot: 'body', name: '부자 영감 마고자', icon: 'o_magoja', unlock: { k: 'plays', n: 30, text: '본게임 30판' }, desc: '챙길 때 "내 것이다!"', tint: '#7a3da0', fx: 'mine' },
    { id: 'dorongi', slot: 'body', name: '도롱이와 삿갓', icon: 'o_dorongi', unlock: { k: 'fixed', n: 30, text: '우수 · 터진 곳 30곳 막기' }, desc: '우수 한정 · 봄비에도 젖지 않는 옷', tint: '#c9a45a', fx: 'rain' },
    { id: 'gat', slot: 'head', name: '비단 갓', icon: 'ic_gat', unlock: { k: 'miniStars', n: 1, text: '붓글씨 별 1개' }, desc: '달릴 때 금빛 발자국', fx: 'gold' },
    { id: 'gatkkeun', slot: 'head', name: '갓끈 구슬줄', icon: 'a_gatkkeun', unlock: { k: 'dex', n: 8, text: '변명 도감 8개' }, desc: '고개 돌릴 때 구슬 반짝', fx: 'beads' },
    { id: 'fan', slot: 'hand', name: '합죽선', icon: 'a_fan', unlock: { k: 'plays', n: 3, text: '본게임 3판' }, desc: '멈춰 있으면 부채질', fx: 'fan' },
    { id: 'coinneck', slot: 'waist', name: '엽전 꾸러미 목걸이', icon: 'a_coins', unlock: { k: 'best', n: 7000, text: '한 판에 70냥 벌기(별 3개)' }, desc: '걸을 때 짤랑', fx: 'jingle' },
    { id: 'amber', slot: 'waist', name: '호박 단추', icon: 'a_amber', unlock: { k: 'attend', n: 7, text: '출석 7일' }, desc: '햇빛에 노랗게 반짝', fx: 'amber' },
  ],
  // 놀부네: 옷감 (12-26 아강님: 옷감과 옷은 놀부네에서만 사고판다)
  clothShop: [{ id: 'silk', name: '비단 조각', icon: 'm_silk', price: 8, give: { silk: 1 } }],
  // 장터: 흥부 주머니(냥)로 산다. 1냥 = 한 끼
  coinShop: [
    { id: 'brush', name: '붓', icon: 'ic_brush', price: NUM.stationery.brush, give: { brush: 1 } },
    { id: 'meok', name: '먹', icon: 'ic_meok', price: NUM.stationery.meok, give: { meok: 1 } },
    { id: 'hanji', name: '한지 2장', icon: 'ic_hanji', price: NUM.stationery.hanji2, give: { hanji: 2 } },
    { id: 'b_jip', name: '짚', icon: 'm_jip', price: NUM.matPrice.jip, give: { jip: 1 } },
    { id: 'b_memil', name: '메밀', icon: 'm_memil', price: NUM.matPrice.memil, give: { memil: 1 } },
    { id: 'b_dotori', name: '도토리', icon: 'm_dotori', price: NUM.matPrice.dotori, give: { dotori: 1 } },
    { id: 'b_pat', name: '팥', icon: 'm_pat', price: NUM.matPrice.pat, give: { pat: 1 } },
    { id: 'b_bead', name: '구슬', icon: 'm_bead', price: 8, give: { bead: 1 } },
  ],
  // 유료는 정식판 하나: 버는 돈 2배 · 광고 없음 (뽑기 없음, 돈 꾸러미·가축·집은 팔지 않음, 지침 15장). 편은 무료도 모두 열린다
  cashShop: [
    { id: 'full', won: NUM.econ.premium.won, name: '정식판 통행증', icon: 'ic_pass', desc: '게임에서 버는 돈 2배. 광고 없이 짚신 받기. 한 번만 사면 가족이 함께 써요', give: { full: 1 } },
    // 작은 꾸러미 넷 (2026-12-16 아강님: 부담스럽지 않은 값으로, 현금으로 사는 사람에게 게임의 장애를 없애 준다). 든 것을 모두 보여 주고 뽑기는 없다. limit: 'day' 하루 한 번 · 'need' 모자랄 때만 · 'pass' 남은 날이 renewDays 이하일 때만
    { id: 'c_jipsin', won: NUM.cash.jipsinSet.won, name: '짚신 꾸러미', icon: 'it_jipsin', limit: 'day', desc: `짚신 ${NUM.cash.jipsinSet.jipsin}켤레 + 메밀묵 ${NUM.cash.jipsinSet.muk}개. 짚신이 떨어져도 바로 이어서 해요`, give: { jipsin: NUM.cash.jipsinSet.jipsin, muk: NUM.cash.jipsinSet.muk } },
    { id: 'c_mat', won: NUM.cash.matSet.won, name: '재료 꾸러미', icon: 'ic_hanji', limit: 'need', fill: true, desc: '지금 편의 미니게임 재료를 모자란 만큼 모두 채워요. 미니게임이 바로 열려요' },
    { id: 'c_dok', won: NUM.cash.dokSet.won, name: '도깨비 꾸러미', icon: 'it_pat', limit: 'day', desc: `메밀묵 ${NUM.cash.dokSet.muk}개 + 팥 주머니 ${NUM.cash.dokSet.pat}개 + 부적 ${NUM.cash.dokSet.bujeok}장. 팥 주머니는 여름, 부적은 가을부터 써요`, give: { muk: NUM.cash.dokSet.muk, it_pat: NUM.cash.dokSet.pat, it_bujeok: NUM.cash.dokSet.bujeok } },
    { id: 'c_pass', won: NUM.cash.pass.won, name: '짚신 통행첩', icon: 'ic_pass', limit: 'pass', desc: `${NUM.cash.pass.days}일 동안 짚신 없이 본게임. 미니게임 재료 ${NUM.cash.pass.matMul}배. 버는 돈은 그대로`, give: { passDays: NUM.cash.pass.days } },
  ],
  taskPool: [
    { id: 'catch8', text: '흥부 8번 잡기', stat: 'catches', goal: 8, reward: { jipsin: 1 } },
    { id: 'sheets15', text: '입춘첩 15장 받기', stat: 'sheets', goal: 15, reward: { coins: 10 } },
    { id: 'nocry', text: '흥부를 한 번도 안 울리고 한 판 끝내기', stat: 'cleanRuns', goal: 1, reward: { jipsin: 1 } },
    { id: 'muk2', text: '메밀묵 2번 던지기', stat: 'thrown', goal: 2, reward: { muk: 2 } },
    { id: 'ground30', text: '바닥 엽전 30닢 줍기', stat: 'ground', goal: 30, reward: { coins: 5 } },
    { id: 'star2', text: '별 2개 이상 받기', stat: 'star2', goal: 1, reward: { coins: 10 } },
    { id: 'goal3', text: '한 판에 세 마당 목표 모두 채우기', stat: 'goal3', goal: 1, reward: { hanji: 2 } },
  ],
  excuses: [
    '형님, 측간 좀 다녀오겠소!', '잠깐 물 한 모금만!', '저기 제비가 날아가오!', '붓이 저를 거부합니다요',
    '먹이 다 닳았소, 사 오겠소!', '형님 뒤에 도깨비가!', '배가 고파 글씨가 춤을 추오', '입춘이라 몸이 봄바람을 타오',
    '아이들이 저를 부르오!', '한 장 쓰면 두 장 쉬어야 하는 병이오', '형님, 오늘 너무 멋지시오…', '마누라가 떡 쪄 놨다고 했소!',
  ],
};

// 편 차례는 episodes/index.js 의 번호(no) 하나만 따른다 — 위 목록에 적은 순서와 상관없이, 열리는 차례 · [◀ 편 ▶] · 지난 놀이가 모두 이 차례다(2026-12-27: 설날 · 정월대보름이 대한 뒤에 있던 것)
{ const no = id => (EPISODES.find(e => e.id === id) || { no: 99 }).no; META.episodes.sort((a, b) => no(a.id) - no(b.id)); }

const KEY = 'heungbu_meta_v1';
export const today = (now = Date.now()) => { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function newSave() {
  return {
    v: 1, econV: 3, nolbu: 0, coins: META.startCoins, silver: 0, gold: 0, jipsin: NUM.jipsin.daily, ttoek: META.ttoekMax, ttoekAt: Date.now(),
    mat: { brush: 0, meok: 0, hanji: 0, sap: 0, gamani: 0, malttuk: 0, jip: 0, memil: 0, dotori: 0, pat: 0, silk: 0, bead: 0, feather: 0, naengi: 0, dallae: 0, beodeul: 0,
      tteulchae: 0, ibul: 0, beodeulgaji: 0, buk: 0, jing: 0, kkwaeng: 0, bagaji: 0, muldong: 0, myomok: 0, dok: 0, doe: 0, byeosseom: 0,
      gorosoe: 0, buchu: 0, daerong: 0, kkol: 0, saekki: 0, bukchae: 0, kkotip: 0, chapssal: 0, kkul: 0, chatip: 0, byeossi: 0, usan: 0 }, muk: META.startMuk, seed: 0, gat: 0, passUntil: 0,
    items: {}, owned: ['base'], wear: { body: 'base', head: null, hand: null, waist: null }, bag: [], itemDex: [], zeroStreak: 0,
    cur: 'ipchun', ep: { ipchun: { unlocked: true, miniOpen: false, stars: 0, best: 0, plays: 0 }, usu: { unlocked: false } },
    tasks: null, taskDay: '', taskProg: {}, taskDone: {},
    dex: [], seenHowto: false, purchases: [], bestPurse: 0,
    full: false, moneyDay: '', moneyPlays: 0, liveDay: '', ledger: [], adDay: '', adN: 0,
  };
}
export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { const d = newSave(), o = Object.assign(d, s); o.mat = Object.assign(newSave().mat, s.mat || {}); if (s.gat && !o.owned.includes('gat')) o.owned.push('gat');
    // 예전 판의 엽전은 놀부 엽전이었다 → 흥부 주머니로 옮길 때 한 끼 물가로 줄인다
    // 12-26: 한우를 짚신으로 바꿈 — 가지고 있던 한우와 새 짚신은 짚신으로, 도토리묵은 메밀묵으로 옮긴다
    if (s.jipsin == null) { o.jipsin = (s.hanu == null ? NUM.jipsin.daily : s.hanu) + ((s.items || {}).jipsin || 0); o.muk = (o.muk || 0) + ((s.items || {}).dotori || 0); }
    delete o.hanu; for (const k of ['jipsin', 'dotori']) { delete o.items[k]; o.bag = (o.bag || []).filter(x => x !== k); o.itemDex = (o.itemDex || []).filter(x => x !== k); }
    if (!s.econV) { o.coins = Math.min(o.coins || 0, 50); o.econV = 2; }
    // 닢·냥으로 바꾸기 전(꿰미)의 최고 기록은 값이 20분의 1이라 버린다
    if (o.econV < 3) { for (const e of Object.values(o.ep)) if ((e.best || 0) < 1000) e.best = 0; if ((o.bestPurse || 0) < 1000) o.bestPurse = 0; o.econV = 3; }
    // V6: 다음 편은 본게임·미니게임·이벤트 게임을 모두 마쳐야 열린다 (예전 저장의 '미니게임만 깨면 열림'을 되돌린다)
    if (!NUM.dev) META.episodes.forEach((ep, i) => { const pv = META.episodes[i - 1]; if (pv && o.ep[ep.id] && o.ep[ep.id].unlocked && !epCleared(o, pv.id)) o.ep[ep.id].unlocked = false; });
    return o; } } catch (e) {}
  return newSave();
}
export const CFG = { noSave: false, termForce: null, seasonForce: null }; // 연구실(lab) 실험 중에는 진짜 저장을 건드리지 않는다
export function save(M) { if (CFG.noSave) return; try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) {} }

export const hasPass = (M, now = Date.now()) => M.passUntil > now;
export const ttoekCap = (M, now) => hasPass(M, now) ? META.ttoekMaxPass : META.ttoekMax;

// 떡 기운: 시간이 지나면 찬다
export function tickTtoek(M, now = Date.now()) {
  const cap = ttoekCap(M, now), per = META.ttoekRegenMin * 60000;
  if (M.ttoek >= cap) { M.ttoekAt = now; return 0; }
  const n = Math.floor((now - M.ttoekAt) / per);
  if (n > 0) { M.ttoek = Math.min(cap, M.ttoek + n); M.ttoekAt += n * per; if (M.ttoek >= cap) M.ttoekAt = now; }
  return M.ttoek >= cap ? 0 : per - (now - M.ttoekAt);
}

// 오늘의 일감 3개 (날마다 바뀜) + 통행첩 매일 떡
export function rollDaily(M, now = Date.now()) {
  const d = today(now);
  if (M.taskDay === d && M.tasks) return false;
  let h = 0; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const pool = META.taskPool.slice(), pick = [];
  while (pick.length < 3) { h = (h * 1103515245 + 12345) >>> 0; pick.push(pool.splice(h % pool.length, 1)[0].id); }
  M.tasks = pick; M.taskDay = d; M.taskProg = {}; M.taskDone = {};
  return true;
}

export const DEV = !!NUM.dev;   // 개발 기간: 제한·한도 없음 (numbers.js dev)
const SLOT_KEYS = META.episodes.flatMap(e => e.slots);   // 미니게임 재료 (편마다 셋)
// ---- 편: 지금 고른 편, 편마다의 기록, 다음 편 열기 ----
export const epMeta = id => META.episodes.find(e => e.id === id) || META.episodes[0];
export function epState(M, id = M.cur || 'ipchun') {
  const e = M.ep[id] || (M.ep[id] = { unlocked: false });
  if (e.miniOpen == null) e.miniOpen = false;
  if (DEV) { e.unlocked = true; e.miniOpen = true; }          // 개발 기간: 모든 편과 미니게임이 열려 있다
  for (const k of ['stars', 'best', 'plays']) if (e[k] == null) e[k] = 0;
  if (e.mainDone == null) e.mainDone = e.plays > 0;            // 예전 저장: 한 판이라도 했으면 본게임은 마친 것으로
  if (!e.event) e.event = { n: 0, start: 0, done: false, stars: 0 };
  if (e.event.stars == null) e.event.stars = e.event.done ? 1 : 0;   // 별이 생기기 전에 마친 사람은 별 하나로 친다
  return e;
}
export const curEp = M => epState(M, M.cur || 'ipchun');
export const EVENT_DAYS = NUM.econ.eventOpenDays, EVENT_PER_VISIT = DEV ? 20 : 5, EVENT_PAY = NUM.econ.eventByStar;   // 별 0 · 1 · 2 · 3개 품삯(냥, 움막 기준. 2026-12-30 아강님)
// 이벤트 게임: 처음 들어간 날부터 일주일 동안 열려 있다. 그 안에 못 마치면 다시 받아 처음부터 한다
export function eventInfo(M, id = M.cur, now = Date.now()) {
  const e = epState(M, id), ev = e.event, goal = epMeta(id).eventGoal;
  let expired = false;
  if (!ev.done && ev.n >= goal) ev.done = true;   // 목표가 줄어든 뒤 이미 넘긴 사람은 마친 것으로
  if (!DEV && ev.start && !ev.done && now > ev.start + EVENT_DAYS * 86400000) { ev.n = 0; ev.start = 0; expired = true; }
  const daysLeft = ev.start ? Math.max(0, Math.ceil((ev.start + EVENT_DAYS * 86400000 - now) / 86400000)) : EVENT_DAYS;
  return { n: ev.n, goal, stars: ev.stars, done: ev.done && ev.stars > 0, daysLeft, expired, started: !!ev.start };
}
export function eventVisit(M, units, stars = 0, now = Date.now()) {
  const id = M.cur, e = epState(M, id), ev = e.event, goal = epMeta(id).eventGoal;
  eventInfo(M, id, now);
  if (!ev.start) ev.start = now;
  const wasDone = ev.done && ev.stars > 0; ev.stars = Math.max(ev.stars, stars);
  ev.n = Math.min(goal, ev.n + units); if (ev.n >= goal) ev.done = true;
  let coins = 0, capped = null;
  const tm = termMult(M, now, id);
  if (units > 0) { if (moneyLeftToday(M, now) > 0) { M.moneyPlays++; coins = earn(M, EVENT_PAY[stars] * tm * gameMul(M), now); } else capped = 'day'; }
  const opened = checkUnlock(M);
  save(M);
  const done = ev.done && ev.stars > 0; return { coins, capped, term: tm, stars, best: ev.stars, full: ev.done, done, justDone: done && !wasDone, opened };
}
// 다음 편 열기(2026-12-30 아강님): 본게임 · 미니게임 · 이벤트 게임 셋 모두 별 1개 이상이어야 한다(이벤트는 모으는 목표도 채운다)
export const epCleared = (M, id) => { const e = epState(M, id); return !!(e.mainDone && e.stars > 0 && e.event.done && e.event.stars > 0); };
export function checkUnlock(M) {
  let opened = null;
  META.episodes.forEach((ep, i) => { const nx = META.episodes[i + 1]; if (nx && epCleared(M, ep.id) && !epState(M, nx.id).unlocked) { M.ep[nx.id].unlocked = true; opened = nx; } });
  return opened;
}
export const doneCount = M => META.episodes.filter(ep => epCleared(M, ep.id)).length;

export function give(M, g, mult = 1) {
  const out = {};
  for (const [k, v0] of Object.entries(g)) {
    const v = SLOT_KEYS.includes(k) ? Math.round(v0 * mult) : v0;
    if (k in M.mat) M.mat[k] += v;
    else if (k === 'coins') M.coins += v;
    else if (k === 'jipsin') M.jipsin = (M.jipsin || 0) + v;
    else if (k === 'muk') M.muk += v;
    else if (k === 'seed') M.seed += v;
    else if (k === 'gat') { M.gat = 1; if (!M.owned.includes('gat')) M.owned.push('gat'); }
    else if (k.startsWith('it_')) { const id = k.slice(3); M.items[id] = (M.items[id] || 0) + v; }
    else if (k.startsWith('o_')) { const id = k.slice(2); if (!M.owned.includes(id)) M.owned.push(id); if (id === 'gat') M.gat = 1; }
    else if (k === 'passDays') M.passUntil = Math.max(Date.now(), M.passUntil) + v * 86400000;
    else if (k === 'full') M.full = true;
    out[k] = v;
  }
  return out;
}

// 출석 도장 7일: 하루 한 번, 이어서 오면 다음 칸 (하루 거르면 처음부터는 아니고 그 자리에서 이어감 — 벌 주지 않는다)
export const ATTEND = [
  { give: { muk: 2 }, label: '메밀묵 2' }, { give: { muk: 3 }, label: '메밀묵 3' }, { give: { hanji: 2 }, label: '한지 2' },
  { give: { coins: 10 }, label: '엽전 10냥' }, { give: { meok: 1 }, label: '먹 1' }, { give: { seed: 1 }, label: '황금 박씨 1' },
  { give: { brush: 1, coins: 10 }, label: '붓 + 엽전 10냥' },
];
// 하루는 아침 9시에 바뀐다: 날마다 출석 도장과 함께 엽전 1냥 + 짚신 3켤레(5켤레까지만 둔다) — 하루에 적어도 한 판은 할 수 있다 (제작지침 19-50)
export const JIPSIN = NUM.jipsin;
const giftDay = (now = Date.now()) => today(now - JIPSIN.giftHour * 3600000);
export function checkAttend(M, now = Date.now()) {
  const d = giftDay(now);
  if (M.attendDay === d) return null;
  const idx = (M.attendN || 0) % ATTEND.length;
  M.attendDay = d; M.attendN = (M.attendN || 0) + 1;
  const h0 = M.jipsin || 0; M.jipsin = Math.max(h0, Math.min(JIPSIN.hold, h0 + JIPSIN.daily)); M.coins += JIPSIN.dailyCoin; ledgerDay(M, now).in += JIPSIN.dailyCoin;
  give(M, ATTEND[idx].give); if (epReady(M)) curEp(M).miniOpen = true; save(M);
  return { idx, item: ATTEND[idx], jipsin: M.jipsin - h0, coin: JIPSIN.dailyCoin };
}
export function epReady(M, id = M.cur || 'ipchun') {
  const ep = META.episodes.find(e => e.id === id);
  return !!ep.need && Object.entries(ep.need).every(([k, v]) => M.mat[k] >= v);
}

// ---- 살림 장부: 하루 단위 들어온 돈·나간 돈 ----
const dayNum = (now = Date.now()) => { const d = new Date(now); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };
function ledgerDay(M, now) {
  const d = today(now); let L = M.ledger.find(x => x.d === d);
  if (!L) { L = { d, in: 0, out: 0 }; M.ledger.push(L); while (M.ledger.length > 14) M.ledger.shift(); }
  return L;
}
// 끼니·땔감: 날이 바뀔 때마다 하루 20냥씩 나간다 (빚은 없다)
export function tickLiving(M, now = Date.now()) {
  const d = today(now), E = META.econ;
  if (!M.liveDay) { M.liveDay = d; return 0; }
  if (M.liveDay === d) return 0;
  const days = Math.min(E.livingMaxDays, Math.max(1, dayNum(now) - dayNum(new Date(M.liveDay + 'T00:00:00').getTime())));
  const cost = Math.min(M.coins, days * (NUM.econ.live[M.house || 1] || E.livingPerDay));   // 집이 커지면 살림 돈도 는다 (지침 22-2)
  M.coins -= cost; M.liveDay = d; ledgerDay(M, now).out += cost; save(M);
  return cost;
}
// 살림에 쓰는 돈(집 · 땅 · 가축 · 씨앗): 흥부 주머니에서, 장부에 적는다
export function spend(M, n, now = Date.now()) { M.coins -= n; ledgerDay(M, now).out += n; }
// ---- 은화 · 금화: 객주에서 엽전과 바꾼다. 은화 1냥 = 엽전 1,000냥, 금화 1냥 = 은화 10냥. 바꾸는 값은 없다. 기와집을 살 때 먼저 쓴다 (지침 9-1) ----
export const SILVER = NUM.unit.silverPerYang, GOLD = SILVER * NUM.unit.goldPerSilver;
export const metal = M => (M.silver || 0) * SILVER + (M.gold || 0) * GOLD;   // 은화 · 금화를 엽전 냥으로 센 값
export function swapMetal(M, kind, n) {   // n > 0: 엽전 → 은화 · 금화, n < 0: 도로 엽전. 바꾼 덩이 수를 돌려준다
  const u = kind === 'gold' ? GOLD : SILVER, k = n > 0 ? Math.min(n, Math.floor(M.coins / u)) : -Math.min(-n, M[kind] || 0); if (!k) return 0;
  M.coins -= k * u; M[kind] = (M[kind] || 0) + k; save(M); return k;
}
export function gainMetal(M, n) { const v = metal(M) + n; M.gold = Math.floor(v / GOLD); M.silver = Math.round((v % GOLD) / SILVER); }   // 기와집을 판 값
export function spendMetal(M, n, now = Date.now()) { const left = metal(M) - n; if (left < 0) return false; M.gold = Math.floor(left / GOLD); M.silver = Math.round((left % GOLD) / SILVER); ledgerDay(M, now).out += n; return true; }
// 집을 한 단계 올릴 때마다 버는 돈 +10%: 움막 1 · 초가 1.1 … 기와집 다섯 채 1.5 (12-17 아강님, 제작지침 22-10). 본게임 · 미니 · 이벤트 · 텃밭 · 가축 · 장터 팔기에 모두
export const houseMul = (M, lv = M.house || 1) => Math.round(100 + 100 * NUM.econ.houseGain * (lv - 1)) / 100;
// 돈 벌기: 버는 대로 다 들어온다 — 주간 상한 없음(2026-12-26 아강님). 정식판은 게임으로 버는 돈이 2배 (12-16 아강님, 지침 15장). 출석·일감 선물은 그대로. 물건 판 값은 집 덤만
export const incomeMul = M => (M.full ? NUM.econ.premium.incomeMul : 1) * houseMul(M);
// 게임 벌이 배수: 집을 한 단계 올릴 때마다 본게임 · 미니 · 이벤트(와 장날 한도 · 가게 주문 · 잔치 상)가 gameGrow배씩 커진다 (12-25 아강님, 지침 9-2)
export const gameMul = M => NUM.econ.gameGrow ** ((M.house || 1) - 1);
export const nolbuGain = (M, n) => Math.floor((M.nolbuPun || 0) + n * incomeMul(M) + 1e-6);   // 놀부 주머니에 들어올 닢
export const gain = (M, n) => Math.round(n * incomeMul(M));   // 실제로 들어올 냥 (화면에 보일 때도 이것)
export function earn(M, amount, now = Date.now()) {
  const got = Math.max(0, gain(M, amount)); M.coins += got; if (got) ledgerDay(M, now).in += got;
  return got;
}
// ---- 절기날: 그 해 절기표(NUM.terms)에서 오늘이 그 편의 절기날이면 그 편(본게임 · 미니게임 · 이벤트)의 흥부 몫이 10배 ----
// 해가 바뀌어 그 해 표가 없으면 known: false — 양력 1월 1일 업데이트로 받는다
export function termInfo(id, now = Date.now()) {
  const d = new Date(now), y = d.getFullYear(), T = NUM.terms[y], md = T && T[id];
  if (!T) return { known: false, today: (CFG.termForce === id || CFG.termForce === '*') };
  if (!md) return { known: true, today: false };
  const t0 = Date.UTC(y, d.getMonth(), d.getDate()), at = yy => { const m = (NUM.terms[yy] || {})[id]; return m ? Date.UTC(yy, +m.slice(0, 2) - 1, +m.slice(3)) : null; };
  let nx = at(y); if (nx != null && nx < t0) nx = at(y + 1);
  return { known: true, date: md, today: (CFG.termForce === id || CFG.termForce === '*') || at(y) === t0, days: nx == null ? null : Math.round((nx - t0) / 86400000) };
}
export const termMult = (M, now = Date.now(), id = M.cur) => termInfo(id, now).today ? NUM.econ.termMult : 1;
export const shareMul = (M, now = Date.now(), id = M.cur) => gameMul(M) * termMult(M, now, id);   // 흥부 몫에 곱해지는 값(집마다 게임 배수 × 절기날 10배). 정식판 · 집 덤은 gain()이 곱한다
// 잔치 상: 절기 · 명절 당일에 그 편 본게임을 별 1개 이상으로 처음 마치면 한 번(절기날 도장과 함께) (지침 9-3)
export const feastPay = (M, id = M.cur) => NUM.econ.termFeast[NUM.econ.holidays.includes(id) ? 'holiday' : 'term'] * gameMul(M);
// 절기날 도장: 절기날에 그 절기 본게임을 별 1개 이상으로 하면 한 해에 편마다 하나. 기와집 집문서에 든다(NUM.econ.termDeed)
export const termStamps = M => Object.keys(M.termStamp || {}).length;
function stampTerm(M, now) { const k = `${new Date(now).getFullYear()}-${M.cur}`; M.termStamp = M.termStamp || {}; if (M.termStamp[k]) return false; M.termStamp[k] = 1; return true; }
// ---- 짚신: 놀부는 본게임 한 판에 짚신 1켤레를 신는다 ----
export function useJipsin(M) { if (hasPass(M)) return true;   // 짚신 통행첩: 짚신이 들지 않는다
  if ((M.jipsin || 0) < JIPSIN.perPlay) return false; M.jipsin -= JIPSIN.perPlay; save(M); return true; }
export function buyJipsin(M) {   // 놀부 주머니(닢)로만 산다. 5켤레가 차 있으면 못 산다
  if ((M.jipsin || 0) >= JIPSIN.hold) return 'full'; if ((M.nolbu || 0) < JIPSIN.priceNolbu) return 'poor'; M.nolbu -= JIPSIN.priceNolbu; M.jipsin = (M.jipsin || 0) + 1; save(M); return 'ok';
}
export function makeJipsin(M) { if ((M.jipsin || 0) >= JIPSIN.hold || (M.mat.jip || 0) < JIPSIN.straw) return false; M.mat.jip -= JIPSIN.straw; M.jipsin = (M.jipsin || 0) + 1; save(M); return true; }   // 짚으로 한 켤레 삼기
export function moneyLeftToday(M, now = Date.now()) { const d = today(now); if (M.moneyDay !== d) { M.moneyDay = d; M.moneyPlays = 0; } return DEV ? 99 : Math.max(0, META.econ.moneyPlaysPerDay - M.moneyPlays); }
export const todayLedger = (M, now = Date.now()) => M.ledger.find(x => x.d === today(now)) || { in: 0, out: 0 };
// 선택형 보상 광고 (시험판은 가짜 광고): 짚신 1켤레, 하루 3번. 정식판은 같은 짚신을 광고 없이 받는다(사면 손해가 되지 않게)
export function adLeft(M, now = Date.now()) { const d = today(now); if (M.adDay !== d) { M.adDay = d; M.adN = 0; } return Math.max(0, META.econ.adPerDay - M.adN); }
export function watchAd(M, now = Date.now()) { if (adLeft(M, now) <= 0) return false; M.adN++; M.jipsin = (M.jipsin || 0) + 1; save(M); return true; }

// 한 판이 끝났을 때 보상 계산·적용
export function applyRun(M, run, now = Date.now()) {
  const D = META.drops, mult = (hasPass(M, now) ? NUM.cash.pass.matMul : 1) * (termInfo(M.cur, now).today ? 2 : 1);
  // 입춘첩으로 번 돈(닢 ÷ 100)이 흥부 몫, 덤은 놀부 몫 — 하루 5판, 주 은화 5냥 안에서
  const living = tickLiving(M, now);
  const tm = termMult(M, now), left = moneyLeftToday(M, now), share = (run.heungbuShare || 0) * tm * gameMul(M);   // 절기날이면 10배   // 놀부가 번 돈(닢 ÷ 100)
  let coins = 0, capped = null;
  if (left > 0) { M.moneyPlays++; coins = earn(M, share, now); } else capped = 'day';
  const got = { coins, share, mul: incomeMul(M), term: tm, stamp: tm > 1 && (run.stars || 0) >= 1 && stampTerm(M, now), jipsin: run.jipsin || 0, living, capped, moneyLeft: moneyLeftToday(M, now), hanji: 0, meok: 0, brush: 0 };
  got.feast = got.stamp ? earn(M, feastPay(M), now) : 0;
  got.hanji = run.goals * D.hanjiPerGoal + Math.floor(run.sheets / D.hanjiPerSheets);
  if (epMeta(M.cur).commonPer === 'fixed') got.hanji = run.fixed || 0;   // 우수: 다 메운 곳마다 말뚝 하나
  got.meok = run.bigBanks; // 셋째 마당 목표를 다 채우면 하나 (모든 편)
  // 박이 똥만 아니면 먹 하나가 딸려 온다 (금은보화면 붓도) — 보통 사람이 3판쯤이면 먹 3개
  if (run.bak === 'gold') { got.brush = D.brushOnGold; got.meok += 1; }
  else if (run.bak === 'rice') { got.meok += 1; if (run.rng < D.brushChanceRice) got.brush = 1; }
  const wasReady = epReady(M);
  const SL = epMeta(M.cur).slots, E = curEp(M);
  give(M, { [SL[2]]: got.hanji, [SL[1]]: got.meok, [SL[0]]: got.brush }, mult);
  // 마당에서 모은 재료는 그대로 들어온다 (통행첩 배수 없음)
  got.mats = {}; for (const [k, v] of Object.entries(run.mats || {})) if (v > 0) { M.mat[k] = (M.mat[k] || 0) + v; got.mats[k] = v; }
  if (run.dokMat) { const D = NUM.dokRule.matDrop; for (const [k, v] of [['pat', D.pat], ['hanji', D.hanji]]) { M.mat[k] = (M.mat[k] || 0) + v * run.dokMat; got.mats[k] = (got.mats[k] || 0) + v * run.dokMat; } }   // 도깨비 막이 재료(30%): 팥 주머니 · 부적을 미리 만들어 둔다
  if (got.jipsin) M.jipsin = (M.jipsin || 0) + got.jipsin;   // 판에서 나온 짚신(30%)은 5켤레가 차 있어도 받는다
  returnUnused(M, run.bagLeft);
  got.recommend = recommend(M, run);
  for (const k of ['hanji', 'meok', 'brush']) got[k] = Math.round(got[k] * mult);
  got[SL[2]] = got.hanji; got[SL[1]] = got.meok; got[SL[0]] = got.brush;   // 편마다의 재료 이름으로도 적는다 (연구실이 읽는다)
  E.plays++; if ((run.stars || 0) >= 1) E.mainDone = true; E.best = Math.max(E.best || 0, run.purse); E.bestStars = Math.max(E.bestStars || 0, run.stars || 0);
  M.bestPurse = Math.max(M.bestPurse, run.purse);
  M.fixedTotal = (M.fixedTotal || 0) + (run.fixed || 0); M.herbTotal = (M.herbTotal || 0) + (run.herbs || 0);   // 우수: 막은 곳·캔 나물 (도롱이와 삿갓 조건)
  M.muk = run.mukLeft;
  // 땅에서 주운 엽전은 놀부 주머니로 (숫자표 nolbuPunPerYang — 닢으로 센다(100닢 = 1냥))
  got.picked = run.ground || 0; M.nolbuPun = (M.nolbuPun || 0) + (run.nolbuPay ?? got.picked) * incomeMul(M);   // 놀부 몫(닢): 보너스 타임 엽전·주운 엽전·마당 목표 보너스
  got.nolbu = Math.floor(M.nolbuPun / NUM.nolbuPunPerYang + 1e-6); M.nolbuPun -= got.nolbu * NUM.nolbuPunPerYang; M.nolbu = (M.nolbu || 0) + got.nolbu;
  // 일감
  rollDaily(M, now);
  const stat = { catches: run.catches, sheets: run.sheets, cleanRuns: run.bursts === 0 ? 1 : 0, thrown: run.thrown, ground: run.ground, star2: run.stars >= 2 ? 1 : 0, goal3: run.goals >= 3 ? 1 : 0 };
  const finished = [];
  for (const id of M.tasks) {
    const t = META.taskPool.find(x => x.id === id);
    if (M.taskDone[id]) continue;
    M.taskProg[id] = (M.taskProg[id] || 0) + (stat[t.stat] || 0);
    if (M.taskProg[id] >= t.goal) { M.taskDone[id] = true; give(M, t.reward); finished.push(t); }
  }
  // 도감
  const newDex = [];
  for (const i0 of run.excuses || []) { const i = i0 + (run.dexBase || 0); if (!M.dex.includes(i)) { M.dex.push(i); newDex.push(i); } }
  const nowReady = epReady(M);
  if (nowReady) E.miniOpen = true;
  const opened = checkUnlock(M);
  save(M);
  return { got, mult, finished, newDex, justOpened: nowReady && !wasReady, opened };
}

export function applyMini(M, stars, pay = null) {   // pay: 놀이에서 번 냥을 그대로 주는 미니게임(쥐불 대작전, 15냥까지)
  const e = curEp(M);
  const first = e.stars === 0 && stars > 0;
  e.stars = Math.max(e.stars, stars);
  const reward = {};
  if (stars >= 3 && !e.star3Reward) { e.star3Reward = true; reward.seed = 2; }
  give(M, reward);
  const tm = termMult(M); reward.term = tm;
  const wage = pay == null ? META.econ.miniPerStar * stars : pay; if (wage > 0) reward.coins = earn(M, wage * tm * gameMul(M));
  const opened = checkUnlock(M);
  save(M);
  return { first, reward, opened };
}

export function buyCoin(M, item, now = Date.now()) {
  if (M.coins < item.price) return false;
  M.coins -= item.price; ledgerDay(M, now).out += item.price; give(M, item.give); if (epReady(M)) curEp(M).miniOpen = true; save(M); return true;
}
// 작은 꾸러미를 지금 살 수 있나: null이면 살 수 있고, 아니면 까닭 한 줄
export const passDaysLeft = (M, now = Date.now()) => Math.max(0, Math.ceil((M.passUntil - now) / 86400000));
export const matLack = M => Object.entries(epMeta(M.cur).need || {}).map(([k, v]) => [k, Math.max(0, v - (M.mat[k] || 0))]).filter(([, v]) => v > 0);
export function cashBlock(M, item, now = Date.now()) {
  if (item.id === 'full') return M.full ? '이미 정식판이에요' : null;
  if (item.limit === 'day' && M.purchases.some(p => p.id === item.id && today(p.at) === today(now))) return '오늘은 이미 샀어요. 내일 또 살 수 있어요';
  if (item.limit === 'need' && !matLack(M).length) return '이 편 재료는 다 모았어요';
  if (item.limit === 'pass' && passDaysLeft(M, now) > NUM.cash.pass.renewDays) return `통행첩이 ${passDaysLeft(M, now)}일 남았어요`;
  return null;
}
export const monthSpent = (M, now = Date.now()) => { const m = today(now).slice(0, 7), a = M.purchases.filter(p => today(p.at).slice(0, 7) === m); return { n: a.length, won: a.reduce((x, p) => x + (p.won || 0), 0) }; };
export function buyCash(M, item) {
  if (cashBlock(M, item)) return false;
  give(M, item.fill ? Object.fromEntries(matLack(M)) : item.give); M.purchases.push({ id: item.id, won: item.won, at: Date.now(), test: true });
  if (epReady(M)) curEp(M).miniOpen = true; save(M); return true;
}

// ---- 재료·아이템·옷 ----
export const ITEM = id => META.items.find(i => i.id === id);
export const OUTFIT = id => META.outfits.find(o => o.id === id);
export const BAG_MAX = { ggultteok: 2, pat: 1, piri: 1 };   // 엿 미끼는 12-21 아강님 결정으로 없앰
export function canPay(M, cost) { return Object.entries(cost).every(([k, v]) => (k === 'coins' ? M.coins : M.mat[k] || 0) >= v); }
export function missing(M, cost) { return Object.entries(cost).filter(([k, v]) => (k === 'coins' ? M.coins : M.mat[k] || 0) < v).map(([k, v]) => [k, v - (k === 'coins' ? M.coins : M.mat[k] || 0)]); }
function pay(M, cost) { for (const [k, v] of Object.entries(cost)) { if (k === 'coins') M.coins -= v; else M.mat[k] -= v; } }
// 옷 받을 자격 (해낸 일)
export function outfitProgress(M, o) { const u = o.unlock; if (!u) return { ok: true, have: 0, n: 0 };
  const have = u.k === 'miniStars' ? M.ep.ipchun.stars : u.k === 'plays' ? M.ep.ipchun.plays : u.k === 'dex' ? M.dex.length : u.k === 'best' ? M.bestPurse : u.k === 'attend' ? (M.attendN || 0) : u.k === 'fixed' ? (M.fixedTotal || 0) : 0;
  return { ok: have >= u.n, have, n: u.n }; }
// 놀부 주머니(마당에서 주운 엽전)로 놀이 아이템 사기 — 지침 19-6
// 주운 것을 장터에 판다: 물건마다 값이 다르고, 판 돈은 놀부 주머니로 (12-16 아강님, 제작지침 19-39)
export const sellPrice = k => NUM.sellPrice[k] || 0;
// 파는 값에도 집 덤이 붙는다. 닢보다 작은 끝수는 nolbuPun에 모아 두었다가 1닢이 되면 들어온다(하나씩 팔아도 모아 팔아도 같다)
export const sellPay = (M, k, n = 1) => Math.floor((M.nolbuPun || 0) + n * sellPrice(k) * houseMul(M) + 1e-6);
export function sellMat(M, k, n = 1) { n = Math.min(n, M.mat[k] || 0); if (n <= 0 || !sellPrice(k)) return 0; M.mat[k] -= n; const got = sellPay(M, k, n); M.nolbuPun = Math.max(0, (M.nolbuPun || 0) + n * sellPrice(k) * houseMul(M) - got); M.nolbu = (M.nolbu || 0) + got; save(M); return got; }
export function sellAll(M) { let got = 0; for (const k of Object.keys(NUM.sellPrice)) got += sellMat(M, k, M.mat[k] || 0); return got; }
export const mukNolbu = NUM.mukNolbu;
export function buyMuk(M) { if ((M.nolbu || 0) < NUM.mukNolbu) return false; M.nolbu -= NUM.mukNolbu; M.muk += 1; save(M); return true; }
export const itemPrice = id => NUM.itemPrice[id] ?? Object.values(NUM.itemPrice)[0];
export function buyItem(M, id) {
  const it = ITEM(id), price = itemPrice(id); if (!it || it.locked || (M.nolbu || 0) < price) return null;
  M.nolbu -= price; M.items[id] = (M.items[id] || 0) + 1;
  const first = !M.itemDex.includes(id); if (first) M.itemDex.push(id);
  save(M); return { first };
}
export function craftItem(M, id) {
  const it = ITEM(id); if (!it || it.locked || !canPay(M, it.cost)) return null;
  pay(M, it.cost); M.items[id] = (M.items[id] || 0) + 1;
  const first = !M.itemDex.includes(id); if (first) M.itemDex.push(id);
  save(M); return { first };
}
export function craftExtra(M, id) {
  const x = META.extraCraft.find(e => e.id === id); if (!x || !canPay(M, x.cost)) return false;
  pay(M, x.cost); give(M, x.give); save(M); return true;
}
export function craftOutfit(M, id) {
  const o = OUTFIT(id); if (!o || !o.unlock || M.owned.includes(id) || !outfitProgress(M, o).ok) return false; M.owned.push(id); if (id === 'gat') M.gat = 1; M.wear[o.slot] = id; save(M); return true;
}
export function wearOutfit(M, id) {
  const o = OUTFIT(id); if (!o || !M.owned.includes(id)) return false;
  M.wear[o.slot] = M.wear[o.slot] === id && o.slot !== 'body' ? null : id; save(M); return true;
}
// 보따리: 3칸, 같은 아이템 한 칸씩 (꿀떡·누렁이는 한 칸에 2개 들어감)
export function toggleBag(M, id) {
  const i = M.bag.indexOf(id);
  if (i >= 0) { M.bag.splice(i, 1); save(M); return true; }
  if (M.bag.length >= NUM.bagSlots || !(M.items[id] > 0)) return false;
  M.bag.push(id); save(M); return true;
}
// 판 시작: 보따리 아이템을 꺼내 쓴다 (꿀떡·누렁이는 가진 만큼 최대 2개)
// 그 편에서만 쓰는 아이템(only)은 다른 편에 들고 가지 않는다
// ---- 계절(제작지침 19-53): 편 id → 봄 · 여름 · 가을 · 겨울. 팥 주머니는 여름부터, 부적은 가을부터 쓴다 ----
export const SEASON_KO = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
export const seasonOf = id => CFG.seasonForce || Object.keys(NUM.seasons).find(k => NUM.seasons[k].includes(id)) || 'spring';   // 시험: 주소에 ?season=summer
export const DOK_ITEMS = ['pat', 'bujeok'];   // 보따리가 아니라 제 단추 자리에 드는 도깨비 막이
export const dokItemFrom = id => Object.keys(NUM.dokSeason).find(k => NUM.dokSeason[k].items.includes(id));   // 처음 쓰는 계절
export const dokItemOk = (M, id) => NUM.dokSeason[seasonOf(M.cur)].items.includes(id);
// 판 시작: 그 계절에 쓸 수 있는 팥 주머니 · 부적을 carry개까지 꺼낸다 (남은 것은 판이 끝나면 돌아온다)
export function takeDokItems(M) { const out = {}; for (const id of DOK_ITEMS) { const n = dokItemOk(M, id) ? Math.min(NUM.dokRule.carry, M.items[id] || 0) : 0; if (n > 0) { M.items[id] -= n; out[id] = n; } }
  save(M); return out; }
export const bagFits = (M, it) => !!it && !it.hold && !it.locked && !DOK_ITEMS.includes(it.id) && !(it.only && it.ep !== M.cur);
export function takeBag(M) {
  const out = [];
  M.bag = M.bag.filter(id => M.items[id] > 0 && bagFits(M, ITEM(id)));
  for (const id of M.bag) {
    const n = Math.min(BAG_MAX[id] || 1, M.items[id]);
    M.items[id] -= n; for (let k = 0; k < n; k++) out.push(id);
  }
  M.bag = M.bag.filter(id => M.items[id] > 0);
  save(M); return out;
}
// 판이 끝나면 안 쓴 버튼 아이템을 돌려준다 (지속 아이템은 소모)
export function returnUnused(M, left) {
  for (const [id, n] of Object.entries(left || {})) if (n > 0 && ['ggultteok', 'pat', 'bujeok', 'piri'].includes(id)) M.items[id] = (M.items[id] || 0) + n;
  save(M);
}
// 보물 자리 귀띔 (예전 통행첩, 지금은 쓰지 않음) (뒤질 곳 12곳 중 2곳, 날마다 바뀜)
export function treasureSpots(M, now = Date.now()) {
  const d = today(now); let h = 7; for (const c of d) h = (h * 131 + c.charCodeAt(0)) >>> 0;
  const a = h % 12, b = (a + 1 + ((h >>> 5) % 11)) % 12;
  return { spots: [a, b], hint: hasPass(M, now) };
}
// 별 0개가 두 판 이어지면 이유에 맞는 아이템을 권함
export function recommend(M, run) {
  M.zeroStreak = run.stars === 0 ? (M.zeroStreak || 0) + 1 : 0;
  if (M.zeroStreak < 2) return null;
  return run.bonks > 3 && dokItemOk(M, 'pat') ? 'pat' : 'ggultteok';
}
