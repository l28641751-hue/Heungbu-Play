// 편 목록 — 한 앱(APK)에 편을 계속 더해 간다. ready:false 인 편은 화면에 '준비중'으로 나온다.
// 만드는 순서(2026-12-12 아강님 결정): 24절기를 먼저 다 만들고, 그다음 명절 4편(설날·정월대보름·단오·추석).
// no 는 기획서의 편 번호(날짜 순)이자 열리는 차례, make 는 만드는 순서. V6: 날짜와 상관없이, 앞 편의 본게임·미니게임·이벤트 게임을 모두 마치면 no 순으로 다음 편이 열린다(준비중인 편은 건너뛴다). 이벤트 게임은 일주일 동안 열려 있다.
// date 는 그 절기의 실제 날 — 그날 그 편을 하면 재료 2배(덤). 날짜는 모두 2027년 것(2026-12-29 아강님 결정). 번호는 입춘을 1번으로 한 날짜순이라, 1월에 드는 소한 · 대한이 맨 끝 번호다.
export const EPISODES = [
  { no: 1,  id: 'ipchun',     name: '입춘',       kind: '절기', date: '2027-02-04', make: 1,  ready: true  },
  { no: 3,  id: 'usu',        name: '우수',       kind: '절기', date: '2027-02-19', make: 2,  ready: true  },
  { no: 5,  id: 'gyeongchip', name: '경칩',       kind: '절기', date: '2027-03-06', make: 3,  ready: true  },
  { no: 6,  id: 'chunbun',    name: '춘분',       kind: '절기', date: '2027-03-21', make: 4,  ready: true  },
  { no: 7,  id: 'cheongmyeong', name: '청명',     kind: '절기', date: '2027-04-05', make: 5,  ready: true  },
  { no: 8,  id: 'gogu',       name: '곡우',       kind: '절기', date: '2027-04-20', make: 6,  ready: true  },
  { no: 9,  id: 'ipha',       name: '입하',       kind: '절기', date: '2027-05-06', make: 7,  ready: true  },
  { no: 10, id: 'soman',      name: '소만',       kind: '절기', date: '2027-05-21', make: 8,  ready: true  },
  { no: 11, id: 'mangjong',   name: '망종',       kind: '절기', date: '2027-06-06', make: 9,  ready: true  },
  { no: 13, id: 'haji',       name: '하지',       kind: '절기', date: '2027-06-21', make: 10, ready: true  },
  { no: 14, id: 'soseo',      name: '소서',       kind: '절기', date: '2027-07-07', make: 11, ready: true  },
  { no: 15, id: 'daeseo',     name: '대서',       kind: '절기', date: '2027-07-23', make: 12, ready: true  },
  { no: 16, id: 'ipchu',      name: '입추',       kind: '절기', date: '2027-08-08', make: 13, ready: true  },
  { no: 17, id: 'cheoseo',    name: '처서',       kind: '절기', date: '2027-08-23', make: 14, ready: true },
  { no: 18, id: 'baengno',    name: '백로',       kind: '절기', date: '2027-09-08', make: 15, ready: true },
  { no: 20, id: 'chubun',     name: '추분',       kind: '절기', date: '2027-09-23', make: 16, ready: true },
  { no: 21, id: 'hallo', name: '한로', kind: '절기', date: '2027-10-08', make: 17, ready: true },
  { no: 22, id: 'sanggang', name: '상강', kind: '절기', date: '2027-10-24', make: 18, ready: true },
  { no: 23, id: 'ipdong', name: '입동', kind: '절기', date: '2027-11-08', make: 19, ready: true },
  { no: 24, id: 'soseol', name: '소설', kind: '절기', date: '2027-11-22', make: 20, ready: true  },
  { no: 25, id: 'daeseol', name: '대설', kind: '절기', date: '2027-12-07', make: 21, ready: true  },
  { no: 26, id: 'dongji', name: '동지', kind: '절기', date: '2027-12-22', make: 22, ready: true  },
  { no: 27, id: 'sohan', name: '소한', kind: '절기', date: '2027-01-05', make: 23, ready: true  },
  { no: 28, id: 'daehan', name: '대한', kind: '절기', date: '2027-01-20', make: 24, ready: true  },
  { no: 2,  id: 'seollal',    name: '설날',       kind: '명절', date: '2027-02-07', make: 25, ready: true  },
  { no: 4,  id: 'daeboreum',  name: '정월대보름', kind: '명절', date: '2027-02-21', make: 26, ready: true  },
  { no: 12, id: 'dano',       name: '단오',       kind: '명절', date: '2027-06-09', make: 27, ready: true  },
  { no: 19, id: 'chuseok',    name: '추석',       kind: '명절', date: '2027-09-15', make: 28, ready: true },
];
export const epById = id => EPISODES.find(e => e.id === id);
// 다음에 만들 편(만드는 순서에서 아직 준비 안 된 첫 편)
export const nextToMake = () => EPISODES.filter(e => !e.ready).sort((a, b) => a.make - b.make)[0];
export const READY_COUNT = EPISODES.filter(e => e.ready).length;
