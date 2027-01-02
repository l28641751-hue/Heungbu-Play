// 흥부야 부자되자 — 정본 숫자표 (F3). 게임 코드(logic.js·meta.js·main.js)와 기획서는 이 숫자만 쓴다.
// 바꾸면: numbers.json도 같이 고치고(tools/check_numbers.py가 기획서·코드와 대조), 재미 연구실로 다시 잰다.
export const NUM = {
  version: '2026-12-17 V62',
  dev: true,                 // 개발 기간: 제한·한도를 모두 끈다(아무 편·아무 게임이나 들어감, 떡·하루 5번·이벤트 기한 없음). 출시할 때 false로 바꾸고 한계·한도를 정한다 (제작지침 19-10)
  // 돈 단위: 판 안의 점수와 살림 돈을 나눈다
  unit: {
    score: '닢',              // 본게임에서 놀부가 번 돈. 엽전 한 개 = 1닢 (12-15 아강님: 꿰미를 없애고 닢·냥 둘만 쓴다)
    punPerYang: 100,          // 100닢 = 1냥 (10푼 = 1전, 10전 = 1냥)
    money: '냥',              // 흥부네 살림 돈(흥부 주머니). 1냥 = 한 사람 한 끼 — 서울 기준(1884년 서울 근교 주막 밥값 70~100닢)
    silverPerYang: 1000,      // 엽전 1,000냥 = 은화 1냥
    goldPerSilver: 10,        // 은화 10냥 = 금화 1냥
  },
  smallRewardMax: 10,                    // 출석·일감·선물로 받는 돈은 10냥을 넘지 않는다
  dailyPlays: 5,                         // 떡(기운) 5개 = 벌이 게임 하루 5번
  ttoekRegenMin: 20,
  // 놀부 주머니(지침 22-1): 마당에서 주운 엽전을 닢으로 센다(한 판에 50~70닢). 놀부 몫 = 보너스 타임 엽전 + 주운 엽전 + 마당 목표 보너스(한 판에 5~8냥). 아이템 값도 닢: 3냥~6냥 (한 판에 하나쯤)
  nolbuPunPerYang: 1,
  itemPrice: { baechujige: 500, gimjangsot: 500, ssukbulw: 500, jjikgae: 500, daeseolji: 500, doki: 500, juggeok: 500, hwatbul: 500, eoreumjige: 500, eoreumkkae: 500, merujubeol: 500, hwaroo: 500, seolpi: 500, jeolbangseok: 500, bureomjige: 500, keungwangju: 500, piri: 300, che: 300, yeot: 300, ojul: 500,   /* 체 · 엿 미끼 · 오랏줄은 본게임에서 뺐지만 나중 다른 용도로 남겨 둔 값 (19-72) */ ggultteok: 400, nureongi: 400, sack: 400, bujeok: 500, dorong: 500, shovel: 500, pat: 600, bokjori: 600,
    jong: 500, chae: 500, kkolb: 400, songb: 400, beotim: 500, kkotb: 500, mulji: 500, mituri: 500, deungdae: 400, jokdae: 400, jangwha: 400, hobi: 400, galkwi: 400, bakgae: 400, jokdae2: 400, bandi: 500, daebuchae: 500, mopan: 500, noribang: 500, giuje: 500, bamsu: 500, daebuchae2: 500, chilbuchae: 400, mogitbul: 500, ssukbul: 500, sutdol: 500, podojige: 400, keunsokuri: 500, jangjige: 400, jangbaguni: 500, saenat: 500, dorikkae: 500, gamjige: 400, jangdae: 500},   // 둘째 줄: 경칩 종·채, 춘분 꼴 다발·송편 바구니, 청명 버팀목·꽃부채, 곡우 물지게·미투리
  bagSlots: 1,                           // 보따리 1칸 (화면 버튼 4개: 잡기·묵·뛰어·아이템)
  bak: { goldPct: 0.2, goldMin: 250, rice: 200, dungPct: 0.07 }, // 박 타기: 금은보화 +20% · 엽전 꾸러미 +200 · 똥 −7% (닢) — 운의 폭 1.29배
  // 장터(잡화전) 값 (냥) — 1냥 = 한 끼 물가
  matPrice: { jip: 1, memil: 1, dotori: 2, pat: 3 },
  starBonus: [0, 3, 6, 10],   // 별 0~3개에 따라 흥부 몫에 더하는 덤(냥). 별 = 세 마당에서 채운 비율 60·80·100%
  stationery: { brush: 20, meok: 8, hanji2: 6 },   // 장터 값(냥). meta.js coinShop이 읽는다

  // 주운 것을 장터에 파는 값(닢, 놀부 주머니로). 물건마다 다르다 (12-16 아강님) · 놀부 주머니로 사는 메밀묵 값(닢)
  sellPrice: {"baechusok": 2, "mucheong": 3, "ssaldog": 5, "gunbam": 2, "sirae": 3, "jipsinw": 5, "goguma": 2, "bujang": 3, "geonmok": 5, "patalw": 2, "saealsim": 3, "jwiui": 5, "yeotgang": 2, "eoreumjo": 3, "heonjangg": 5, "meju": 2, "jibul": 3, "heonbogja": 5, "yakgwa": 2, "gangjeong": 3, "heonjegi": 5, "ttangkong": 2, "jat": 3, "heonki": 5, "jip": 5, "memil": 5, "dotori": 6, "pat": 8, "naengi": 3, "dallae": 3, "beodeul": 5, "silk": 30, "bead": 40, "feather": 80, "gorosoe": 3, "buchu": 3, "daerong": 5, "kkol": 3, "saekki": 3, "bukchae": 5, "kkotip": 2, "chapssal": 3, "kkul": 5, "chatip": 3, "byeossi": 2, "usan": 5, "bori": 2, "satgat": 3, "sulbyeong": 5, "jjok": 2, "boriisak": 3, "sogeum": 5, "chongpa": 2, "multong": 3, "boridan": 5, "dssuk": 2, "djuksun": 3, "dbori": 5, "hangari": 3, "jaesang": 3, "sokuri": 5, "mangtae": 3, "songsari": 2, "doryong": 5, "jukbuchae": 3, "mulhang": 3, "satgat2": 5, "oksusu": 2, "putkong": 3, "boksunga": 5, "cssuk": 2, "cnat": 3, "cjipsin": 5, "podoal": 2, "putgochu": 3, "jangdokddukkeong": 5, "toran": 2, "bam": 3, "beoseon": 5, "iusak": 2, "byeotjip": 3, "daebaguni": 5, "gukhwa": 2, "daechu": 3, "eunhaeng": 5, "hongsi": 2, "danpung": 3, "saegeorit": 5}, mukNolbu: 50,
  outfitSeolbimSilk: 11,                 // 보통 플레이어(주 5일·하루 1~3판)가 입춘 15일 안에 지을 확률 약 55% (C3 목표 40~60%)
  quiz: { perRun: 2, reward: 40, time: 7 },   // 서당 퀴즈: 마당 사이 2번, 맞히면 +40닢, 7초
  trail: { every: 1.4, max: 5, life: 9 },    // 달아나는 흥부가 흘리는 엽전 (찾기 단서)
  autoSearchPerRound: 3, // 지나가면 저절로 뒤지는 횟수 (마당마다)
  self: { chance: 0.2, griefMax: 0.6, tapMul: 0.5, valueMul: 1.5, griefMul: 0.5 }, // 격려하면 흥부가 스스로 한 장
  season: { id: 'ipchun', name: '입춘', char: '立', meaning: '봄이 시작되는 날. 대문에 「입춘대길」을 붙여 한 해 복을 빈다.' },
  // 살림 경제(지침 22장·기획서 V3). sim_daily.py와 check_numbers.py가 numbers.json의 같은 값을 읽는다
  // raise: 새끼부터 기르기 [먹이를 준 날이 이만큼 되면 다 큼, 새끼 이름, 새끼 밑값(냥)] — 우리 집에서 이만큼 먹인 가축은 팔 때 제값을 받는다(그 전에는 sellBack) (12-26 아강님)
  // stock: [사는 값, 하루 수입, [주기 일, 목돈], 마당에서 기르는 수, 살 수 있는 집 단계, 우리 터 값] · yard: 집터 단계 [필요한 집 단계, 값] · barns: 집터 단계마다 지을 수 있는 우리 채 수 · moreLand: 둘째 채부터 값 · inside: 우리 한 채에 드는 수 · insideYield: 우리 안 가축 수입 비율(1 = 마당과 같다) (지침 22-11) · house: [단계, 값, 마친 편, 이웃 도장]
  // metalHouse: 이 단계 집부터 값을 금화로 적고, 되팔면 은화 · 금화로 돌려받는다. 살 때는 바꿔 둔 은화 · 금화와 주머니 엽전을 함께 쓴다(9-1) · planned: 지침에는 있으나 게임에 아직 없는 벌이(5년 계산에서 뺀다)
  // jar·silver·gold: [담기는 양, 바로 살 때 값] · fence: [도둑 확률, 값]
  // premium: 정식판 — 버는 돈이 2배, 광고 없음(무료가 광고로 받는 짚신을 그냥 받음). freeEpisodes: 무료도 56편을 모두 한다 (12-16 아강님, 지침 15장)
  // houseOpen: {집 단계: 편} — 그 편이 열리면 집 창에서 활성화된다(사는 것은 집문서 조건을 갖춰야 함, 지침 10-4)
  // gameGrow: 집 한 단계마다 게임 벌이(본게임 · 미니 · 이벤트) · 장날 한도 · 가게 주문 · 잔치 상이 몇 배로 크나 · market: 장날 [every일마다, limit 움막 한도(냥), swing 시세가 밑값에서 가장 멀어지는 폭(%) · swingMin 가장 적게 움직이는 폭(%) — 장마다 10~30% 싸거나 비싸다, rumor 소문이 맞을 확률, goods 물건 밑값]
  // mill · tailor: 방앗간 · 옷가게 주문 [every일에 하나, gain 남는 돈(움막), items [짓는 것, 재료, 드는 수]] · noMat: 재료를 사서 지으면 남는 돈의 몫 · termFeast: 절기 · 명절 당일 잔치 상(움막) · lifeDeed: 집문서에 드는 살림 도장(한 주에 lifeDays일 살림하면 하나)
  // termDeed: 기와집 집문서에 드는 '절기날 도장' {집 단계: 개수} — 절기날에 그 절기를 하지 않고는 몇 해가 지나도 기와집을 못 산다 (지침 22-4)
  econ: {"games": {"논밭 절기 본게임": 40, "흥부 부인 삯바느질": 30, "뒷산 박밭 이벤트": 30, "서당 공부": 20, "놀이마당 미니게임": 10}, "maxRep": 5, "helpGive": 5, "helpMax": 10, "helpPerFriend": 1, "helpBoost": 0.05, "live": {"1": 20, "2": 20, "3": 22, "4": 30, "5": 40, "6": 55}, "school": 7, "schoolFee": 200, "stock": {"닭": [1000, 30, null, 3, 1, 1000], "염소": [5000, 115, null, 3, 2, 5000], "돼지": [15000, 0, [7, 2300], 3, 2, 0], "소": [30000, 150, [14, 6000], 3, 3, 10000]}, "raise": {"닭": [14, "병아리", 300], "염소": [30, "새끼 염소", 1500], "돼지": [60, "새끼 돼지", 2300], "소": [180, "송아지", 6000]}, "sellBack": 0.3333, "house": [[2, 6000, 1, 0], [3, 200000, 4, 0], [4, 600000, 12, 0], [5, 1500000, 28, 0], [6, 9000000, 28, 0]], "jar": [[500, 0], [1000, 100], [2000, 300], [4000, 800]], "silver": [[4, 0], [10, 1000], [30, 3000], [99, 10000]], "gold": [[0, 0], [5, 5000], [20, 15000], [50, 40000]], "fence": [[0.8, 0], [0.6, 500], [0.4, 2500], [0.2, 5000]], "dog": 3000, "idleDecay": 0.02, "thiefAfter": 2, "thiefTake": 0.3333, "friendMax": 30, "nextNeeds": ["본게임", "미니게임", "이벤트 게임"], "eventByStar": [10, 20, 30, 40], "eventOpenDays": 7, "termMult": 10, "termPerYear": 28, "termGames": ["논밭 절기 본게임", "놀이마당 미니게임", "뒷산 박밭 이벤트"], "premium": {"won": 10000, "incomeMul": 2, "freeJipsin": 3}, "houseGain": 0.1, "houseOpen": {"6": "ipdong"}, "termDeed": {"5": 8, "6": 24}, "freeEpisodes": 56, "land": {"garden": 1000, "coop": 1000, "pen": 5000, "barn": 10000}, "beds": 4, "crops": {"mu": ["무", 2, 2, 6, 0], "pa": ["파", 3, 2, 9, 4], "baechu": ["배추", 5, 3, 17, 4], "oi": ["오이", 8, 3, 23, 4], "gaji": ["가지", 12, 3, 33, 4], "gochu": ["고추", 18, 4, 54, 4], "subak": ["수박", 30, 4, 78, 4], "insam": ["인삼", 60, 6, 156, 4]}, "cropDry": 2, "cowTap": [30, 5, 4], "yard": [[1, 0], [5, 150000], [6, 300000]], "barns": {"coop": [1, 2, 3], "pen": [1, 2, 2], "barn": [1, 2, 2]}, "moreLand": {"coop": 5000, "pen": 20000, "barn": 40000}, "inside": {"닭": 30, "염소": 10, "돼지": 20, "소": 10}, "insideYield": 1, "gameGrow": 3, "market": {"every": 5, "limit": 2500, "swing": 30, "swingMin": 10, "rumor": 0.6, "goods": {"쌀": 100}}, "mill": {"every": 1, "gain": 25, "items": [["메밀묵", "memil", 2], ["팥시루떡", "pat", 1]]}, "tailor": {"every": 2, "gain": 100, "items": [["비단 조끼", "silk", 1], ["도롱이", "jip", 4]]}, "noMat": 0.5, "termFeast": {"term": 500, "holiday": 2000}, "holidays": ["seollal", "daeboreum", "dano", "chuseok"], "lifeDeed": {"5": 21, "6": 44}, "lifeDays": 3, "metalHouse": 5, "planned": ["흥부 부인 삯바느질", "서당 공부", "품 보태기"]},
  // 짚신(제작지침 19-50): 놀부는 본게임 한 판에 짚신 1켤레를 신는다. 날마다 아침 9시에 출석 도장과 함께 3켤레 + 엽전 1냥, 5켤레까지 둔다. 본게임 한 판에 30% 확률로 1켤레가 나온다. 값: 놀부 주머니(닢)
  // 도깨비와 도깨비 막이는 계절마다 다르다(제작지침 19-53, 2026-12-16 아강님): count 마당마다 함께 나오는 도깨비 수, items 그 계절부터 쓰는 것(pat 팥 주머니 · bujeok 부적)
  groundSeason: {"autumn": {"slow": 0.05, "slip": 0.2, "cool": 1}, "winter": {"slow": 0.1, "slip": 0.3, "cool": 1}},   // 가을 서리·낙엽 · 겨울 눈·언 땅: 짚신 없이는 걸음이 느리고 돌아설 때 미끄러진다. 새 짚신을 신으면 없어진다 (12-21 아강님, 19-73)
  seasonLight: {"winter": {"tint": "#cddcf0", "mix": 0.12}},   // 계절 빛: 인물 그림에 그 계절 공기 색을 mix 만큼 섞는다(그림은 그대로, 코드로만 — 제작 2-8, 2026-12-22 아강님 결정)
  dokSeason: {"spring": {"count": [0, 1, 1], "items": []}, "summer": {"count": [0, 2, 2], "items": ["pat"]}, "autumn": {"count": [1, 1, 1], "items": ["pat", "bujeok"], "every": 10}, "winter": {"count": [1, 1, 1], "items": ["pat", "bujeok"], "every": 8}},
  seasons: {"spring": ["ipchun", "seollal", "usu", "daeboreum", "gyeongchip", "chunbun", "cheongmyeong", "gogu"], "summer": ["ipha", "soman", "mangjong", "dano", "haji", "soseo", "daeseo"], "autumn": ["ipchu", "cheoseo", "baengno", "chuseok", "chubun", "hallo", "sanggang"], "winter": ["ipdong", "soseol", "daeseol", "dongji", "sohan", "daehan"]},
  // gap 다음 도깨비가 오기까지 초 · firstYard 첫째 마당에 나올 때 첫 등장 초 · carry 한 판에 들고 가는 팥 주머니 · 부적 수 · matDrop 본게임 한 판에 30%로 나오는 재료(팥 2 + 한지 1)
  dokRule: {"gap": 3, "firstYard": 10, "carry": 3, "matDrop": {"chance": 0.3, "pat": 2, "hanji": 1}},
  // 작은 꾸러미(제작지침 15장, 2026-12-16 아강님): 현금으로 사는 것은 '막힌 곳을 풀어 주는 것'뿐 — 짚신 · 미니게임 재료 · 도깨비 막이 · 짚신 통행첩. 돈 · 가축 · 집 · 집문서 · 도장은 팔지 않는다. 값(원)과 든 것
  cash: {"jipsinSet": {"won": 1000, "jipsin": 5, "muk": 3}, "matSet": {"won": 1000}, "dokSet": {"won": 2000, "muk": 10, "pat": 3, "bujeok": 3}, "pass": {"won": 3000, "days": 30, "matMul": 1.5, "renewDays": 7}},
  jipsin: {"perPlay": 1, "daily": 3, "dailyCoin": 1, "giftHour": 9, "hold": 5, "drop": 0.3, "priceNolbu": 300, "straw": 8},
  // 그 해 절기 · 명절 날짜(월-일, 한국 표준시). 해마다 양력 1월 1일 업데이트로 그 해 표를 넣는다(한국천문연구원 달력자료와 대조). 절기날에 그 절기 편을 하면 흥부 몫 10배(econ.termMult)
  terms: {"2026": {"sohan": "01-05", "daehan": "01-20", "ipchun": "02-04", "usu": "02-19", "gyeongchip": "03-05", "chunbun": "03-20", "cheongmyeong": "04-05", "gogu": "04-20", "ipha": "05-05", "soman": "05-21", "mangjong": "06-06", "haji": "06-21", "soseo": "07-07", "daeseo": "07-23", "ipchu": "08-07", "cheoseo": "08-23", "baengno": "09-07", "chubun": "09-23", "hallo": "10-08", "sanggang": "10-23", "ipdong": "11-07", "soseol": "11-22", "daeseol": "12-07", "dongji": "12-22", "seollal": "02-17", "daeboreum": "03-03", "dano": "06-19", "chuseok": "09-25"}, "2027": {"sohan": "01-05", "daehan": "01-20", "ipchun": "02-04", "usu": "02-19", "gyeongchip": "03-06", "chunbun": "03-21", "cheongmyeong": "04-05", "gogu": "04-20", "ipha": "05-06", "soman": "05-21", "mangjong": "06-06", "haji": "06-21", "soseo": "07-07", "daeseo": "07-23", "ipchu": "08-08", "cheoseo": "08-23", "baengno": "09-08", "chubun": "09-23", "hallo": "10-08", "sanggang": "10-24", "ipdong": "11-08", "soseol": "11-22", "daeseol": "12-07", "dongji": "12-22", "seollal": "02-07", "daeboreum": "02-21", "dano": "06-09", "chuseok": "09-15"}},
};
