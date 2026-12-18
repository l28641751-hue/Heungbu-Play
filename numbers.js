// 흥부야 부자되자 — 정본 숫자표 (F3). 게임 코드(logic.js·meta.js·main.js)와 기획서는 이 숫자만 쓴다.
// 바꾸면: numbers.json도 같이 고치고(tools/check_numbers.py가 기획서·코드와 대조), 재미 연구실로 다시 잰다.
export const NUM = {
  version: '2026-12-17 V62',
  dev: true,                 // 개발 기간: 제한·한도를 모두 끈다(아무 편·아무 게임이나 들어감, 떡·하루 5번·주간 상한·이벤트 기한 없음). 출시할 때 false로 바꾸고 한계·한도를 정한다 (제작지침 19-10)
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
  itemPrice: { dotori: 300, che: 300, yeot: 300, piri: 300, ggultteok: 400, nureongi: 400, sack: 400, jipsin: 500, bujeok: 500, ojul: 500, dorong: 500, shovel: 500, pat: 600, bokjori: 600,
    jong: 500, chae: 500, kkolb: 400, songb: 400, beotim: 500, kkotb: 500, mulji: 500, mituri: 500, deungdae: 400, jokdae: 400, jangwha: 400, hobi: 400, galkwi: 400, bakgae: 400, jokdae2: 400, bandi: 500, daebuchae: 500, mopan: 500, noribang: 500, giuje: 500, bamsu: 500, daebuchae2: 500},   // 둘째 줄: 경칩 종·채, 춘분 꼴 다발·송편 바구니, 청명 버팀목·꽃부채, 곡우 물지게·미투리
  bagSlots: 1,                           // 보따리 1칸 (화면 버튼 4개: 잡기·묵·뛰어·아이템)
  bak: { goldPct: 0.2, goldMin: 250, rice: 200, dungPct: 0.07 }, // 박 타기: 금은보화 +20% · 엽전 꾸러미 +200 · 똥 −7% (닢) — 운의 폭 1.29배
  // 장터(잡화전) 값 (냥) — 1냥 = 한 끼 물가
  matPrice: { jip: 1, memil: 1, dotori: 2, pat: 3 },
  starBonus: [0, 3, 6, 10],   // 별 0~3개에 따라 흥부 몫에 더하는 덤(냥). 별 = 세 마당에서 채운 비율 60·80·100%
  stationery: { brush: 20, meok: 8, hanji2: 6 },   // 장터 값(냥). meta.js coinShop이 읽는다
  mukPrice: 2,
  // 주운 것을 장터에 파는 값(닢, 놀부 주머니로). 물건마다 다르다 (12-16 아강님) · 놀부 주머니로 사는 메밀묵 값(닢)
  sellPrice: {"jip": 5, "memil": 8, "dotori": 12, "pat": 15, "naengi": 10, "dallae": 10, "beodeul": 15, "silk": 60, "bead": 80, "feather": 150,
    "gorosoe": 10, "buchu": 10, "daerong": 15, "kkol": 10, "saekki": 10, "bukchae": 15, "kkotip": 8, "chapssal": 12, "kkul": 18, "chatip": 10, "byeossi": 8, "usan": 18, "bori": 8, "satgat": 12, "sulbyeong": 18, "jjok": 8, "boriisak": 10, "sogeum": 18, "chongpa": 8, "multong": 12, "boridan": 15, "dssuk": 8, "djuksun": 12, "dbori": 15, "hangari": 12, "jaesang": 10, "sokuri": 15, "mangtae": 10, "songsari": 8, "doryong": 18, "jukbuchae": 12, "mulhang": 10, "satgat2": 15}, mukNolbu: 50,
  outfitSeolbimSilk: 11,                 // 보통 플레이어(주 5일·하루 1~3판)가 입춘 15일 안에 지을 확률 약 55% (C3 목표 40~60%)
  quiz: { perRun: 2, reward: 40, time: 7 },   // 서당 퀴즈: 마당 사이 2번, 맞히면 +40닢, 7초
  trail: { every: 1.4, max: 5, life: 9 },    // 달아나는 흥부가 흘리는 엽전 (찾기 단서)
  autoSearchPerRound: 3, // 지나가면 저절로 뒤지는 횟수 (마당마다)
  self: { chance: 0.2, griefMax: 0.6, tapMul: 0.5, valueMul: 1.5, griefMul: 0.5 }, // 격려하면 흥부가 스스로 한 장
  season: { id: 'ipchun', name: '입춘', char: '立', meaning: '봄이 시작되는 날. 대문에 「입춘대길」을 붙여 한 해 복을 빈다.' },
  // 살림 경제(지침 22장·기획서 V3). sim_daily.py와 check_numbers.py가 numbers.json의 같은 값을 읽는다
  // stock: [사는 값, 하루 수입, [주기 일, 목돈], 마당에서 기르는 수, 살 수 있는 집 단계, 우리 터 값] · yard: 집터 단계 [필요한 집 단계, 값] · barns: 집터 단계마다 지을 수 있는 우리 채 수 · moreLand: 둘째 채부터 값 · inside: 우리 한 채에 드는 수 · insideYield: 우리 안 가축 수입 비율 (지침 22-11) · house: [단계, 값, 마친 편, 이웃 도장]
  // jar·silver·gold: [담기는 양, 바로 살 때 값] · fence: [도둑 확률, 값]
  // premium: 정식판 — 버는 돈과 주간 상한이 2배, 광고 없음(무료가 광고로 받는 한우를 그냥 받음). freeEpisodes: 무료도 56편을 모두 한다 (12-16 아강님, 지침 15장)
  // houseOpen: {집 단계: 편} — 그 편이 열리면 집 창에서 활성화된다(사는 것은 집문서 조건을 갖춰야 함, 지침 10-4)
  // termDeed: 기와집 집문서에 드는 '절기날 도장' {집 단계: 개수} — 절기날에 그 절기를 하지 않고는 몇 해가 지나도 기와집을 못 산다 (지침 22-4)
  econ: {"games": {"논밭 절기 본게임": 40, "흥부 부인 삯바느질": 30, "뒷산 박밭 이벤트": 30, "서당 공부": 20, "놀이마당 미니게임": 15}, "maxRep": 5, "helpGive": 5, "helpMax": 10, "helpBoost": 0.05, "live": {"1": 20, "2": 20, "3": 22, "4": 30, "5": 40, "6": 55}, "school": 7, "schoolFee": 200, "stock": {"닭": [1000, 20, null, 3, 1, 1000], "염소": [5000, 90, null, 3, 2, 5000], "돼지": [15000, 0, [7, 1800], 3, 2, 0], "소": [30000, 125, [14, 5000], 3, 3, 10000]}, "sellBack": 0.3333, "house": [[2, 1500, 1, 0], [3, 10000, 4, 0], [4, 100000, 12, 0], [5, 200000, 28, 4], [6, 1100000, 56, 10]], "jar": [[500, 0], [1000, 100], [2000, 300], [4000, 800]], "silver": [[4, 0], [10, 1000], [30, 3000], [99, 10000]], "gold": [[0, 0], [5, 5000], [20, 15000], [50, 40000]], "fence": [[0.8, 0], [0.6, 500], [0.4, 2500], [0.2, 5000]], "dog": 3000, "idleDecay": 0.02, "thiefAfter": 2, "thiefTake": 0.3333, "friendMax": 30, "nextNeeds": ["본게임", "미니게임", "이벤트 게임"], "eventOpenDays": 7, "capByHouse": [3, 3, 3, 3], "termMult": 10, "termPerYear": 28, "termGames": ["논밭 절기 본게임", "놀이마당 미니게임", "뒷산 박밭 이벤트"], "premium": {"won": 10000, "incomeMul": 2, "capMul": 2, "freeHanu": 3}, "houseGain": 0.1, "houseOpen": {"6": "ipdong"}, "termDeed": {"5": 8, "6": 20}, "freeEpisodes": 56, "land": {"garden": 1000, "coop": 1000, "pen": 5000, "barn": 10000}, "beds": 4, "crops": {"mu": ["무", 2, 2, 6, 0], "pa": ["파", 3, 2, 9, 4], "baechu": ["배추", 5, 3, 17, 4], "oi": ["오이", 8, 3, 23, 4], "gaji": ["가지", 12, 3, 33, 4], "gochu": ["고추", 18, 4, 54, 4], "subak": ["수박", 30, 4, 78, 4], "insam": ["인삼", 60, 6, 156, 4]}, "cropDry": 2, "cowTap": [25, 5, 4], "yard": [[1, 0], [5, 150000], [6, 300000]], "barns": {"coop": [1, 2, 3], "pen": [1, 2, 2], "barn": [1, 2, 2]}, "moreLand": {"coop": 5000, "pen": 20000, "barn": 40000}, "inside": {"닭": 30, "염소": 10, "돼지": 20, "소": 10}, "insideYield": 0.2},
  // 한우(제작지침 19-50): 놀부는 본게임 한 판에 한우 1근을 먹는다. 날마다 아침 9시에 출석 도장과 함께 3근 + 엽전 1냥, 5근까지 둔다. 본게임 한 판에 30% 확률로 1근이 나온다. 값: 놀부 주머니(닢) · 흥부 주머니(냥)
  // 도깨비와 도깨비 막이는 계절마다 다르다(제작지침 19-53, 2026-12-16 아강님): count 마당마다 함께 나오는 도깨비 수, items 그 계절부터 쓰는 것(pat 팥 주머니 · bujeok 부적)
  dokSeason: {"spring": {"count": [0, 1, 1], "items": []}, "summer": {"count": [0, 2, 2], "items": ["pat"]}, "autumn": {"count": [2, 3, 3], "items": ["pat", "bujeok"]}, "winter": {"count": [3, 3, 3], "items": ["pat", "bujeok"]}},
  seasons: {"spring": ["ipchun", "seol", "usu", "daeboreum", "gyeongchip", "chunbun", "cheongmyeong", "gogu"], "summer": ["ipha", "soman", "mangjong", "dano", "haji", "soseo", "daeseo"], "autumn": ["ipchu", "cheoseo", "baengno", "chuseok", "chubun", "hallo", "sanggang"], "winter": ["ipdong", "soseol", "daeseol", "dongji", "sohan", "daehan"]},
  // gap 다음 도깨비가 오기까지 초 · firstYard 첫째 마당에 나올 때 첫 등장 초 · carry 한 판에 들고 가는 팥 주머니 · 부적 수 · matDrop 본게임 한 판에 30%로 나오는 재료(팥 2 + 한지 1)
  dokRule: {"gap": 3, "firstYard": 10, "carry": 3, "matDrop": {"chance": 0.3, "pat": 2, "hanji": 1}},
  // 작은 꾸러미(제작지침 15장, 2026-12-16 아강님): 현금으로 사는 것은 '막힌 곳을 풀어 주는 것'뿐 — 한우 · 미니게임 재료 · 도깨비 막이 · 한우 통행첩. 돈 · 가축 · 집 · 집문서 · 도장은 팔지 않는다. 값(원)과 든 것
  cash: {"hanuSet": {"won": 1000, "hanu": 5, "muk": 3}, "matSet": {"won": 1000}, "dokSet": {"won": 2000, "muk": 10, "pat": 3, "bujeok": 3}, "pass": {"won": 3000, "days": 30, "matMul": 1.5, "renewDays": 7}},
  hanu: {"perPlay": 1, "daily": 3, "dailyCoin": 1, "giftHour": 9, "hold": 5, "drop": 0.3, "priceNolbu": 500, "priceHeungbu": 10},
  // 그 해 절기 · 명절 날짜(월-일, 한국 표준시). 해마다 양력 1월 1일 업데이트로 그 해 표를 넣는다(한국천문연구원 달력자료와 대조). 절기날에 그 절기 편을 하면 흥부 몫 10배(econ.termMult)
  terms: {"2026": {"sohan": "01-05", "daehan": "01-20", "ipchun": "02-04", "usu": "02-19", "gyeongchip": "03-05", "chunbun": "03-20", "cheongmyeong": "04-05", "gogu": "04-20", "ipha": "05-05", "soman": "05-21", "mangjong": "06-06", "haji": "06-21", "soseo": "07-07", "daeseo": "07-23", "ipchu": "08-07", "cheoseo": "08-23", "baengno": "09-07", "chubun": "09-23", "hallo": "10-08", "sanggang": "10-23", "ipdong": "11-07", "soseol": "11-22", "daeseol": "12-07", "dongji": "12-22", "seol": "02-17", "daeboreum": "03-03", "dano": "06-19", "chuseok": "09-25"}, "2027": {"sohan": "01-05", "daehan": "01-20", "ipchun": "02-04", "usu": "02-19", "gyeongchip": "03-06", "chunbun": "03-21", "cheongmyeong": "04-05", "gogu": "04-20", "ipha": "05-06", "soman": "05-21", "mangjong": "06-06", "haji": "06-21", "soseo": "07-07", "daeseo": "07-23", "ipchu": "08-08", "cheoseo": "08-23", "baengno": "09-08", "chubun": "09-23", "hallo": "10-08", "sanggang": "10-24", "ipdong": "11-08", "soseol": "11-22", "daeseol": "12-07", "dongji": "12-22", "seol": "02-07", "daeboreum": "02-21", "dano": "06-09", "chuseok": "09-15"}},
};
