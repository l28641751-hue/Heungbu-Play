// 대서 홍보판의 말 — 한국어 · 영어. 게임 본체(hen.js · playkit.js)는 고치지 않고, 글자를 그리는 순간에만 바꾼다.
// EN 의 왼쪽은 본체에 적힌 한국어 그대로여야 한다. 본체의 대사를 바꾸면 build.py 가 빠진 줄을 알려 준다.
export const EN = {
  // 화면
  '놀부(나)': 'Nolbu (You)', '흥부': 'Heungbu', '한 마리!': '1 more!', '왕': 'QUEEN', '잡기': 'GRAB', '뛰기': 'JUMP', '◀ 달리기 ▶': '◀ STEER ▶',
  '빨간 동그라미가 뜨면 [잡기]': 'Red ring under a hen? Hit [GRAB]!', '돌부리와 통나무, 볏단은 [뛰기]로 넘는다': '[JUMP] over rocks, logs and straw',
  '씨암탉 열 마리': 'The Great Hen Chase', '닭장 문이 열렸다! 흥부보다 먼저 열 마리를 잡아라': 'The coop is open! Catch 10 hens before Heungbu!',
  '왼손 좌우 · 위 빨리 · 아래 천천히 · [잡기] 몸 날리기 · [뛰기] 넘기': 'Steer · Up: sprint · Down: slow · [GRAB] dive · [JUMP] hop',
  '왼손을 위로 밀면 빨리, 아래로 당기면 천천히': 'Push up to sprint, pull down to slow', '▲ 빨리': '▲ SPRINT', '▼ 천천히': '▼ SLOW', '꼬꼬 ▲': 'Cluck ▲', '헉헉… 숨차다!': 'Huff… puff… I\'m plumb tuckered!', '형님, 어디 계시오?': 'Brother? Where ya at?',
  '잡아라!': 'Go!', '놀부가 이겼다!': 'Nolbu wins!', '흥부가 이겼다!': 'Heungbu wins!',
  '닭이 달아난다!': 'A hen got away!', '흥부 닭이 달아났다!': 'Heungbu lost a hen!', '빨래가 날아온다!': 'Flying laundry!', '간장독이 엎어졌다! 뛰어!': 'Soy sauce spill! Jump!',
  '참외가 굴러온다! 뛰어!': 'Rolling melons! Jump!', '마지막은 왕씨암탉!': 'Last one: the Queen Hen!', '장닭! 옆으로 피해!': 'Rooster! Dodge!', '장닭이 흥부를 노린다': 'The rooster is after Heungbu', '동점! 먼저 한 마리!': 'Tied! Next hen wins!',
  '잡았다!': 'Got one!', '놓쳤다!': 'Missed!', '꼬꼬?': 'Cluck?',
  '연속 두 마리째!': 'Two in a row!', '연속 세 마리째!': 'Three in a row!', '연속 네 마리째!': 'Four in a row!', '연속 다섯 마리째!': 'Five in a row!', '연속 여섯 마리째!': 'Six in a row!', '연속 일곱 마리째!': 'Seven in a row!', '연속 여덟 마리째!': 'Eight in a row!', '연속 아홉 마리째!': 'Nine in a row!', '열 마리 모두 연속!': 'A perfect ten!',
  // 마을 사람
  '이보게, 앞 좀 보게!': 'Hey! Watch where yer goin\', partner!', '아이고, 깜짝이야!': 'Land sakes, ya scared me!', '닭이 먼저냐, 내가 먼저냐!': 'What came first, the chicken or me?',
  '음머어~!': 'Mooo~!', '내 엿! 내 엿판!': 'My taffy! My sweet, sweet taffy!', '떡값 물어내시오!': 'Somebody\'s payin\' for them rice cakes!', '아이고, 내 장독!': 'My sauce jars! Grandma\'s gonna holler!',
  // 놀부
  '잡았다, 요놈!': 'Gotcha, ya feathered varmint!', '흥부야, 봤느냐!': 'See that, little brother? Yee-haw!', '삼계탕 하나 추가!': 'One more for the soup pot!', '퉤, 흙이다!': 'Ptooey! Dirt for dinner!', '어이쿠!': 'Well, shoot!',
  '분명 여기 있었는데!': 'She was right here, I swear!', '아이고, 내 허리!': 'Ohhh, my achin\' back!', '어이쿠, 내 엉덩이!': 'Right on my saddle sore!', '앞이 안 보인다!': 'I can\'t see a dang thing!',
  '앗 따가워! 내 엉덩이!': 'Yow! Not the britches!', '으하하하!': 'Bwa-ha-ha! Fastest hands in the East!',
  // 흥부
  '한 마리 들어왔소!': 'One in the sack, partner!', '형님, 저도요!': 'Got me one too, brother!', '미안하다, 닭아!': 'Sorry, ma\'am! Nothin\' personal!', '아이고고!': 'Mama told me to stay home!', '형님, 살려 주시오!': 'Brother! Save me!',
  '누가 불 껐소?': 'Who blew out the lantern?', '으악, 엉덩이요!': 'Yee-ouch! My caboose!', '밀지 마시오!': 'Hey! Quit yer shovin\'!', '형님, 제가 이겼소!': 'I win, big brother! Soup\'s on you!', '문을 분명히 닫았는데…': 'I coulda sworn I shut that gate…',
  // 둘 다
  '미끄덩!': 'Whoopsie-daisy!', '간장 바다다!': 'Soy sauce ahoy!', '어어어!': 'Whoa, whoa, whoa!',
};
// 페이지 글(본체 밖)
export const UI = {
  ko: { doc: '씨암탉 열 마리 먼저 잡기 — 흥부야 부자되자', loading: '불러오는 중', restart: '다시 하기', full: '전체 화면', soundOn: '소리 켜기', soundOff: '소리 끄기', lang: '언어 바꾸기 · Language', canvas: '씨암탉 열 마리 먼저 잡기 게임 화면',
    kMove: '달리기', kGrab: '잡기', kJump: '뛰기', kFast: '빨리', kSlow: '천천히',
    win: '놀부가 이겼다!', lose: '흥부가 이겼다!', score: (a, b) => `놀부(나) ${a}마리 · 흥부 ${b}마리`, winSub: g => g ? '씨암탉 열 마리를 먼저 잡았다!' : '흥부보다 많이 잡았다!', loseSub: '아쉽다! 한 번 더 달려 보자', rkey: 'R 키로도 다시 할 수 있어요',
    learn: ['복달임은 초복·중복·말복에 몸을 보하는 음식을 먹는 풍습이에요.', '삼계탕은 닭에 인삼과 찹쌀을 넣고 푹 고아 먹어요.'] },
  en: { doc: 'The Great Hen Chase — Get Rich, Heungbu! (흥부야 부자되자)', loading: 'Loading', restart: 'Play again', full: 'Full screen', soundOn: 'Sound on', soundOff: 'Sound off', lang: 'Language · 언어 바꾸기', canvas: 'The Great Hen Chase game screen',
    kMove: 'Steer', kGrab: 'Grab', kJump: 'Jump', kFast: 'Sprint', kSlow: 'Slow',
    win: 'Nolbu wins!', lose: 'Heungbu wins!', score: (a, b) => `Nolbu (You) ${a} · Heungbu ${b}`, winSub: g => g ? 'You caught 10 hens first!' : 'You caught more hens than Heungbu!', loseSub: 'So close! Give it another run?', rkey: 'You can also press R',
    learn: ['On Boknal, the hottest days of summer, Koreans eat hearty food to keep their strength up.', 'The classic is samgyetang: a whole young chicken simmered with ginseng and sticky rice.'] },
};
let lang = 'ko'; export const getLang = () => lang, setLang = l => { lang = l === 'en' ? 'en' : 'ko'; }, t = k => UI[lang][k];
export const line = s => { if (lang !== 'en' || typeof s !== 'string') return s; return EN[s] || s; };
// 캔버스의 글자 셋(재기 · 테두리 · 채우기)을 감싼다. 재는 것도 바꿔야 말풍선 폭이 맞는다
// heard(본체의 글, 흥부의 말인가): 글이 그려질 때마다 부른다. 본체는 흥부 말풍선을 늘 이름표 「흥부」 바로 다음에 그린다
export function wrapText(ctx, heard) { let prev = ''; for (const f of ['fillText', 'strokeText', 'measureText']) { const o = ctx[f].bind(ctx); ctx[f] = (s, ...a) => { if (f === 'fillText') { if (heard) heard(s, prev === '흥부'); prev = s; } return o(line(s), ...a); }; } }
