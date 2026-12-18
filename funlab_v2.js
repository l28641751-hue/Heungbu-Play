// 재미연구소 척도 v2 — 재미 연구실(lab.html)의 ⑤ 사람 시험 · ⑥ 점검표 · ⑦ 종합(v2) 탭
// v2.1: 평가를 두 트랙으로 나눈다 — 개발 중 평가(S0~S2, 사람 없음) / 개발 완료 평가(S3~S5, 사람·관문 포함).
// v2.2: Q 화면 품질(HCI) 8기준(가독성·화면 구성·그래픽 품질·일관성·프레임)을 연구실이 자동으로 잰다(hci_probe.js). U3 글자 겹침도 자동.
//       11영역 50기준. 배점(wd·wr)은 상대 비중이고 점수·측정 범위는 100분율로 낸다. 개발 중에는 아직 안 만든 기능을 '안 만듦(계획)'으로 표시해 점수에서 뺀다.
// 근거: 「게임 평가 항목 종합 검토」(2026-12-13) — GameFlow, PENS, PXI, MEEGA+, Pinelle 휴리스틱, ISO/IEC 25010,
//       게임산업법·청소년 보호법·개인정보 보호법·전자상거래법(다크패턴), 구글 플레이 가족 정책, PEGI 상호작용 위험 범주.
// v2.3: 절기(편)마다 측정 조건을 따로 둔다 — 편 rules.js의 RULES.lab(일·아이템꾼 보따리·기준 바꾸기와 그 까닭). A8 절기 일 해내기를 더했다.
// 척도를 바꾸면 이 파일과 스킬 fun-lab(SKILL.md)을 함께 고치고 SCALE_VERSION을 올린다.

const F = window.__funlab;
const { esc, fmt, avg, LIGHT } = F;
const $ = s => document.querySelector(s);
export const SCALE_VERSION = 'v2.3';
export const APP_VERSION = '2026-12-14a';

// ───────── 개발 단계 ─────────
export const STAGES = [
  { id: 'S0', name: '기획', desc: '규칙·주제·수익 구조를 문서로 정한 단계. 설계 기준과 관문을 먼저 본다.', how: '기획서·지침을 보고 ⑥ 점검표를 채운다.' },
  { id: 'S1', name: '시제품', desc: '임시 그림으로 규칙이 돌아가는 단계. 가상 플레이어로 손맛·목표를 잰다.', how: '① 실험하기: 초보·보통·숙련·욕심쟁이, 유형마다 5판 이상.' },
  { id: 'S2', name: '알파', desc: '그림·소리·대사가 들어간 단계. 웃음·완성도·경제를 잰다.', how: '연구실 재실험 + 사용성·접근성 점검 + 경제 시뮬(sim_daily.py 300회).' },
  { id: 'S3', name: '베타', desc: '처음 하는 사람에게 시키는 단계. 사람 기준과 플레이어 마음을 잰다.', how: '⑤ 사람 시험: 처음 하는 5명 이상, 설명 없이 한 판.' },
  { id: 'S4', name: '출시 후보', desc: '모든 기준을 재고 관문을 다 통과한 단계.', how: '측정 범위 100, 85점 이상(완성 모드 98), 관문 모두 통과.' },
  { id: 'S5', name: '운영', desc: '출시 뒤. 리텐션·평점을 기록해 다음 편에 반영한다.', how: '아래 운영 기록에 D1·D7·D30과 평점을 적는다.' },
];
const stageIdx = id => STAGES.findIndex(s => s.id === id);

// ───────── 절기(편)별 측정 조건 ─────────
// 편마다 일·아이템·사건이 달라 같은 잣대로 재면 쓸모없는 값이 나온다. 편 폴더 rules.js의 RULES.lab을 읽어 쓴다(없으면 입춘 기본).
//   work: { key: 결과에서 셀 값, name: 일 이름, unit } · itemer: { bag: 아이템꾼 보따리, name } · over: { 기준ID: { g, y, why } } (합격선 바꾸기, 까닭 필수)
export const COND_DEFAULT = { season: '입춘', work: { key: 'sheets', name: '쓴 입춘첩', unit: '장' }, itemer: { bag: ['nureongi', 'nureongi'], name: '누렁이 간식 2' }, over: {}, from: '기본(입춘)' };
export const COND = {};
export const condOf = ep => COND[ep] || COND_DEFAULT;
async function loadConds() {
  await Promise.all(F.EPISODES.map(async e => {
    try { const m = await import(`./episodes/${e.id}/rules.js?v=${APP_VERSION}`); const L = m.RULES && m.RULES.lab; COND[e.id] = L ? { ...COND_DEFAULT, ...L, work: { ...COND_DEFAULT.work, ...(L.work || {}) }, itemer: L.itemer || COND_DEFAULT.itemer, over: L.over || {}, from: `episodes/${e.id}/rules.js` } : { ...COND_DEFAULT, season: e.title, from: '기본(입춘) — 이 편 rules.js에 lab이 없음' }; }
    catch (err) { COND[e.id] = { ...COND_DEFAULT, from: '기본(입춘) — rules.js 없음' }; }
  }));
}

// ───────── 기준 ─────────
// method: sim(연구실 자동) · human(⑤ 사람 시험, 개발 완료 평가만) · design(⑥ 점검표) · ext(바깥 시뮬 결과 입력)
const C = (o) => o;
// wd = 개발 중 평가 배점(사람 없음, 합 100) · wr = 개발 완료 평가 배점(사람·관문 포함, 합 100). 0이면 그 트랙에서 빠진다.
export const SCALE = [
  // A 재미·흥미 유발
  C({ id: 'A1', area: 'A', name: '사건 밀도', wd: 4, wr: 3, method: 'sim', stage: 'S1', better: 'high', g: 12, y: 8, unit: '순간/분', src: 'density', why: '1분에 12번 넘게 새로운 순간이 와야 손이 바쁘다고 느낀다(몰입 이론).', fix: '잡기·줍기·대사 같은 작은 사건을 늘리거나 이동 거리를 줄인다.' }),
  C({ id: 'A2', area: 'A', name: '가장 긴 빈 시간', wd: 5, wr: 4, method: 'sim', stage: 'S1', better: 'low', g: 10, y: 14, unit: '초', src: 'gap', why: '10초 넘게 아무 일도 없으면 몰입이 깨진다. 가장 지루한 순간이 인상을 정한다.', fix: '찾는 시간에 단서(기척·소리·방향 알림)를 주거나 기다리는 구간에 작은 사건을 넣는다.' }),
  C({ id: 'A3', area: 'A', name: '욕심이 보상받나', wd: 4, wr: 3, method: 'sim', stage: 'S1', better: 'high', g: 0.9, y: 0.7, unit: '배', src: 'greed', note: '욕심쟁이 ÷ 보통 평균 점수', why: '위험을 걸 때 가끔 크게 이겨야 조마조마함이 즐거움이 된다.', fix: '버틸수록 보상을 키우거나 위험이 올 때 대처 수단을 준다.' }),
  C({ id: 'A4', area: 'A', name: '실력이 드러나나', wd: 4, wr: 3, method: 'sim', stage: 'S1', better: 'high', g: 1.25, y: 1.1, unit: '배', src: 'skill', note: '보통 ÷ 초보 평균 점수', why: '잘하는 사람이 확실히 더 벌어야 연습할 이유가 생긴다(PENS 유능감).', fix: '빨리·정확히 할 때 덤을 주고, 운의 몫을 줄인다.' }),
  C({ id: 'A5', area: 'A', name: '답답함 (손해 횟수)', wd: 3, wr: 2, method: 'sim', stage: 'S1', better: 'low', g: 3, y: 5, unit: '번/분', src: 'loss', why: '손해가 1분에 서너 번을 넘으면 억울함이 재미를 덮는다.', fix: '적이 덜 자주 나오게 하거나 손해 직전에 경고를 준다.' }),
  C({ id: 'A6', area: 'A', name: '첫 성공까지 시간 (사람)', wd: 0, wr: 5, method: 'human', stage: 'S3', better: 'low', g: 30, y: 60, unit: '초', src: 'firstSuccess', note: '처음 하는 사람 중앙값', why: '처음 30초 안에 성공해 봐야 계속한다(리텐션 자료: 첫 5~15분에 가치가 안 보이면 떠남).', fix: '첫 마당을 쉽게, 첫 성공 대상을 가까이 두고, 지금 할 일을 한 줄로 보여 준다.' }),
  C({ id: 'A7', area: 'A', name: '첫 성공까지 시간 (초보 봇)', wd: 2, wr: 0, method: 'sim', stage: 'S1', better: 'low', g: 30, y: 60, unit: '초', src: 'simFirst', note: '개발 중 대리값 — 초보 봇이 처음 잡기까지(게임 시각)', why: '사람 시험 전에도 첫 성공이 너무 늦지 않은지 미리 본다.', fix: '시작 위치·첫 대상 거리·첫 마당 난이도를 줄인다.' }),
  C({ id: 'A8', area: 'A', name: '절기 일 해내기', wd: 3, wr: 2, method: 'sim', stage: 'S1', better: 'high', g: 66, y: 33, unit: '%', src: 'season', note: '보통 봇이 마당 임무(그 절기의 일)를 해낸 마당 비율. 일의 이름·세는 단위는 편의 측정 조건(RULES.lab.work)', why: '편마다 그 절기의 일(입춘첩 쓰기·터진 곳 메우기…)이 핵심 행동이다. 보통 사람이 마당 셋 중 둘은 해내야 일하는 재미가 산다.', fix: '임무 수·일 속도(두드리기 수·걸음)·도깨비 훼방을 조정하거나 그 절기 아이템으로 길을 연다.' }),
  // B 웃음·감정
  C({ id: 'B1', area: 'B', name: '대사 가짓수', wd: 3, wr: 2, method: 'sim', stage: 'S2', better: 'high', g: 80, y: 50, unit: '가지/판', src: 'lines', why: '해학의 웃음은 처음 듣는 말에서 나온다.', fix: '상황별 대사 묶음을 늘린다(묶음당 6줄 이상).' }),
  C({ id: 'B2', area: 'B', name: '같은 대사 반복', wd: 2, wr: 1, method: 'sim', stage: 'S2', better: 'low', g: 3, y: 5, unit: '번', src: 'repeat', why: '같은 농담을 다섯 번 들으면 짜증이 된다.', fix: '가장 많이 나온 묶음을 늘리고 섞어 뽑기를 쓴다.' }),
  C({ id: 'B3', area: 'B', name: '같은 목소리 반복', wd: 3, wr: 2, method: 'sim', stage: 'S2', better: 'low', g: 2, y: 4, unit: '번/판', src: 'voice', why: '녹음 목소리는 글보다 빨리 질린다.', fix: '한 판에 같은 녹음은 한 번, 목소리 사이 간격을 늘린다.' }),
  C({ id: 'B4', area: 'B', name: '사람이 웃은 순간', wd: 0, wr: 5, method: 'human', stage: 'S3', better: 'high', g: 3, y: 1, unit: '번/판', src: 'laughs', why: '웃음은 봇이 못 잰다. 해학 게임의 핵심 결과다.', fix: '웃음이 없던 구간의 대사·연출을 바꾸고 새 사람으로 다시 잰다.' }),
  // C 성장·목표
  C({ id: 'C1', area: 'C', name: '별까지의 거리', wd: 3, wr: 3, method: 'sim', stage: 'S1', better: 'band', g: [1, 2.3], y: [0.6, 2.8], unit: '개', src: 'stars', note: '보통 플레이어 평균 별', why: '보통 사람이 별 1~2개를 받아야 "조금만 더" 아쉬움이 생긴다.', fix: '별 기준을 조정하고 결과 화면에 다음 별까지 남은 양을 보여 준다.' }),
  C({ id: 'C2', area: 'C', name: '다음 목표까지 판 수', wd: 3, wr: 2, method: 'sim', stage: 'S1', better: 'band', g: [2, 4], y: [1, 6], unit: '판', src: 'unlock', why: '첫 접속 안에 새 놀이가 열려야 다음이 궁금하다.', fix: '재료 조건이나 판당 재료량을 조정한다.' }),
  C({ id: 'C3', area: 'C', name: '큰 목표 도달 비율', wd: 3, wr: 3, method: 'ext', stage: 'S2', better: 'band', g: [40, 80], y: [20, 95], unit: '%', src: 'econ', note: '장기 경제 시뮬, 보통 플레이어', why: '큰 목표가 너무 쉽거나 닿지 않으면 장기 동기가 무너진다.', fix: '하루 수입·물가·상한을 조정하고 sim_daily.py로 300회 다시 잰다.' }),
  C({ id: 'C4', area: 'C', name: '운이 흔드는 정도', wd: 3, wr: 2, method: 'sim', stage: 'S1', better: 'low', g: 1.3, y: 1.6, unit: '배', src: 'luck', note: '가장 좋은 조건 ÷ 가장 나쁜 조건 평균', why: '운이 실력을 덮으면 유능감이 무너진다.', fix: '판마다 바뀌는 조건의 효과를 줄이거나 실력 보상을 키운다.' }),
  // D 습관·재방문
  C({ id: 'D1', area: 'D', name: '다시 올 이유 장치', wd: 3, wr: 2, method: 'sim', stage: 'S1', better: 'high', g: 5, y: 3, unit: '/5', src: 'return', note: '출석·일감·차는 기운·도감 20+·조건 4+', why: '내일 또 들어올 이유가 습관을 만든다.', fix: '빠진 장치를 넣는다. 놓치면 손해 보는 구조는 피한다(관문 L7).' }),
  C({ id: 'D2', area: 'D', name: '한 판 길이', wd: 2, wr: 1, method: 'sim', stage: 'S1', better: 'band', g: [3, 5], y: [2, 6], unit: '분', src: 'length', why: '모바일 한 판은 짧은 틈에 끝나야 한다.', fix: '마당 수·시간을 조정하거나 판 끝 연출을 줄인다.' }),
  C({ id: 'D3', area: 'D', name: '판마다 새로움', wd: 2, wr: 2, method: 'design', stage: 'S0', unit: '', src: 'novelty', why: '판마다 조금씩 달라야 질리지 않는다.', fix: '판마다 바뀌는 조건을 4가지 이상, 음악을 2곡 이상 둔다.' }),
  C({ id: 'D4', area: 'D', name: '또 하고 싶다는 비율', wd: 0, wr: 5, method: 'human', stage: 'S3', better: 'high', g: 70, y: 50, unit: '%', src: 'again', why: '"또 할래요?"에 예라고 하는 비율이 재방문의 가장 직접적인 예고다.', fix: '마지막 장면에서 다음 목표를 보여 주고, 끝이 지루했던 곳을 줄인다.' }),
  // N 참신성
  C({ id: 'N1', area: 'N', name: '핵심 규칙의 새로움', wd: 6, wr: 4, method: 'design', stage: 'S0', better: 'high', g: 3, y: 1, unit: '가지', src: 'newRules', note: '앞 편·비슷한 게임과 다른 핵심 규칙 수', why: '이름과 그림만 바뀐 놀이는 금방 질린다. 편마다 손이 다르게 움직여야 한다.', fix: '앞 편과 같은 손놀림인 곳을 찾아 그 편만의 규칙(무엇을, 어디서, 어떤 압박으로)을 하나씩 바꾼다.' }),
  C({ id: 'N2', area: 'N', name: '그 편·그 게임만의 요소', wd: 4, wr: 2, method: 'design', stage: 'S0', better: 'high', g: 5, y: 3, unit: '/5', src: 'unique', note: '배경·무대 / 일하는 모습 / 아이템·재료 / 사건·적 행동 / 배움 소재', why: '주제가 그림과 규칙 곳곳에 배어 있어야 새롭게 느낀다.', fix: '빠진 칸을 주제에 맞게 새로 만든다(앞 편 재사용·색만 바꾼 임시판 금지).' }),
  // U 인터페이스·화면 구성
  C({ id: 'U1', area: 'U', name: '조작 버튼 수', wd: 2, wr: 1, method: 'design', stage: 'S0', better: 'low', g: 4, y: 6, unit: '개', src: 'buttons', why: '버튼이 많을수록 아이·어르신이 막힌다.', fix: '자동으로 되는 동작(지나가며 줍기 등)으로 바꾼다.' }),
  C({ id: 'U2', area: 'U', name: '화면 규칙 지키기', wd: 4, wr: 2, method: 'design', stage: 'S1', better: 'high', g: 6, y: 5, unit: '/6', src: 'uiRules', note: '이 게임의 화면 규칙(흥부: HCI 정리안 19-15)', why: '모든 화면이 같은 규칙이어야 처음 보는 화면에서도 헤매지 않는다.', fix: '어긋난 화면을 정리안대로 바꾼다(main.js UI 도구 사용).' }),
  C({ id: 'U3', area: 'U', name: '글자 겹침·가림', wd: 3, wr: 2, method: 'sim', stage: 'S1', better: 'low', g: 2, y: 10, unit: '%', src: 'overlapAuto', note: '서로 다른 글자끼리 20% 넘게 겹친 화면의 비율. 연구실이 화면을 엿보며 자동으로 잰다(못 잰 실험이면 ⑥ 직접 입력, 그때는 곳 수)', why: '겹치거나 가린 글자·단추는 사람이 바로 막히는 곳이다.', fix: '사진의 해당 화면 배치를 고치고 같은 화면을 다시 찍는다.' }),
  C({ id: 'U4', area: 'U', name: '사용성 점검 10항목', wd: 3, wr: 2, method: 'design', stage: 'S2', better: 'high', g: 9, y: 7, unit: '/10', src: 'pinelle', note: 'Pinelle 외(2008) 게임 사용성 휴리스틱', why: '게임에서 자주 생기는 사용성 문제를 미리 잡는다.', fix: '빠진 항목부터 고친다. 화면 사진을 근거로 남긴다.' }),
  C({ id: 'U5', area: 'U', name: '접근성·포용성', wd: 2, wr: 2, method: 'design', stage: 'S2', better: 'high', g: 5, y: 4, unit: '/6', src: 'access', note: 'ISO/IEC 25010:2023 포용성', why: '5~80세, 색약·소리 끔·한 손 플레이에서도 할 수 있어야 한다.', fix: '색만으로 구분하는 곳, 작은 글자, 소리만 있는 신호를 고친다.' }),
  C({ id: 'U6', area: 'U', name: '설명 없이 목표 알기 (사람)', wd: 0, wr: 3, method: 'human', stage: 'S3', better: 'high', g: 80, y: 60, unit: '%', src: 'goal', note: '30초 안에 목표를 말한 비율', why: '설명을 읽지 않아도 무엇을 할지 알아야 한다.', fix: '지금 할 일 한 줄, 첫 목표를 화면에 크게 보인다.' }),
  // Q 화면 품질(HCI) — 연구실이 게임 화면(캔버스)에 그려지는 글자·그림을 몇 프레임마다 엿봐 자동으로 잰다(hci_probe.js). 단위는 게임 좌표(세로 720), 폰 가로 화면에서 1단위 ≈ 0.5dp.
  C({ id: 'Q1', area: 'Q', name: '글자 대비(가독성)', wd: 3, wr: 2, method: 'sim', stage: 'S1', better: 'high', g: 95, y: 85, unit: '%', src: 'contrast', note: 'WCAG 2.2 명암비 4.5:1(큰 글자 3:1)을 넘는 글자 비율. 나타나거나 사라지는 중인 글자는 뺀다', why: '대비가 낮으면 햇빛 아래 폰·어르신·색약에게 글자가 안 보인다(WCAG 1.4.3).', fix: '글자 뒤에 한지색 띠나 먹색 테두리를 깔고, 밝은 배경 위 흰 글자는 먹색으로 바꾼다.' }),
  C({ id: 'Q2', area: 'Q', name: '작은 글자 비율(가독성)', wd: 3, wr: 2, method: 'sim', stage: 'S1', better: 'low', g: 5, y: 15, unit: '%', src: 'smallText', note: '폰 가로 화면(높이 360dp)에서 12dp 미만으로 보이는 글자 비율(게임 좌표 24 미만, 숨 쉬듯 움직이는 ±4%는 봐줌)', why: '안드로이드 권장 최소 글자는 12sp. 작으면 아이·어르신이 못 읽는다(Material Design).', fix: '단추 이름표·띠 숫자·말풍선을 24 이상(가능하면 28)으로 키우고 꼭 필요 없는 작은 글자는 지운다.' }),
  C({ id: 'Q3', area: 'Q', name: '한 화면 글자 덩어리(화면 구성)', wd: 2, wr: 1, method: 'sim', stage: 'S1', better: 'low', g: 10, y: 15, unit: '개', src: 'clutter', note: '한 프레임에 동시에 보이는 서로 다른 글자 덩어리 수(가장 붐비는 10% 화면 기준)', why: '한눈에 읽을 것이 많으면 무엇을 할지 놓친다(인지 부하, 지금 할 일 한 줄 원칙).', fix: '상황에 필요한 것만 보이게 하고 나머지는 그림 아이콘으로 바꾼다.' }),
  C({ id: 'Q4', area: 'Q', name: '가장자리 글자(화면 구성)', wd: 2, wr: 1, method: 'sim', stage: 'S1', better: 'low', g: 0, y: 2, unit: '곳', src: 'edge', note: '화면 가장자리 3% 안에 붙은 글자(그 글자가 보인 화면의 절반 이상에서)', why: '폰 둥근 모서리·노치·손가락에 가려진다(안전 영역).', fix: '띠·단추 이름표를 화면 안쪽으로 3% 이상 들인다.' }),
  C({ id: 'Q5', area: 'Q', name: '그림 선명도(그래픽 품질)', wd: 3, wr: 2, method: 'sim', stage: 'S2', better: 'low', g: 10, y: 25, unit: '%', src: 'blur', note: '1080픽셀 높이 폰에서 원본보다 1.25배 넘게 늘어나 흐려지는 그림이 차지하는 화면 비율', why: '늘어난 그림은 흐릿해 완성도가 낮아 보인다.', fix: '목록에 나온 그림을 더 큰 해상도로 다시 만든다.' }),
  C({ id: 'Q6', area: 'Q', name: '프레임 수(품질)', wd: 2, wr: 1, method: 'sim', stage: 'S1', better: 'high', g: 50, y: 30, unit: '프레임', src: 'fpsSim', note: '연구실 시험 창 1배속 6초 중 마지막 3초, 시험 컴퓨터 기준(목표 기기는 K6에서 사람이 잰다)', why: '버벅이면 손맛이 사라진다(ISO/IEC 25010 성능 효율성).', fix: '동시 효과·파티클 수를 줄이고 큰 그림을 미리 줄여 둔다.' }),
  C({ id: 'Q7', area: 'Q', name: '글자 크기 가짓수(일관성)', wd: 2, wr: 1, method: 'sim', stage: 'S1', better: 'low', g: 6, y: 9, unit: '가지', src: 'sizeVar', note: '전체 글자의 2% 넘게 쓰인 글자 크기 수(2단위로 묶음)', why: '크기 체계가 일정해야 화면이 정돈돼 보이고 중요도가 읽힌다(타이포그래피 위계).', fix: '제목·본문·이름표 등 3~5단계로 크기를 정해 UI 도구에서만 고르게 한다.' }),
  C({ id: 'Q8', area: 'Q', name: '글자 색 가짓수(일관성)', wd: 2, wr: 1, method: 'sim', stage: 'S1', better: 'low', g: 4, y: 6, unit: '가지', src: 'colorVar', note: '전체 글자의 2% 넘게 쓰인 글자 색 수', why: '색이 많으면 무엇이 중요한지 흐려지고 화면 규칙(색 셋)이 깨진다.', fix: '글자 색을 먹·한지·주홍(+강조 하나)으로 줄인다.' }),
  // K 코드·완성도
  C({ id: 'K1', area: 'K', name: '실행 오류·완주', wd: 4, wr: 3, method: 'sim', stage: 'S1', better: 'low', g: 0, y: 2, unit: '건', src: 'errors', note: '연구실 실험의 오류 + 못 끝낸 판', why: '멈추거나 오류가 나는 판은 다른 점수를 다 무의미하게 만든다(ISO/IEC 25010 신뢰성·무결함).', fix: '성적표의 오류 내용을 보고 고친 뒤 같은 판 수로 다시 잰다.' }),
  C({ id: 'K2', area: 'K', name: '코드 점검', wd: 3, wr: 1, method: 'design', stage: 'S1', better: 'low', g: 0, y: 2, unit: '건', src: 'codeCheck', note: '문법 검사 실패·콘솔 오류·쓰지 않는 파일 참조·깨진 경로', why: '보이지 않는 코드 문제는 다음 편을 만들 때 한꺼번에 터진다.', fix: '모든 js를 node --check, 게임을 열어 콘솔 오류를 모으고, 없는 그림·소리 경로를 찾아 고친다.' }),
  C({ id: 'K3', area: 'K', name: '설정·숫자 일관성', wd: 3, wr: 2, method: 'design', stage: 'S0', better: 'low', g: 0, y: 2, unit: '건', src: 'consist', note: '기획서·지침·코드 사이 모순', why: '문서와 게임이 다르면 다음 편이 틀린 기준으로 만들어진다.', fix: 'check_numbers.py를 돌리고 기획서 새 판에 맞춘다.' }),
  C({ id: 'K4', area: 'K', name: '자동 시험 통과', wd: 3, wr: 1, method: 'design', stage: 'S1', better: 'high', g: 100, y: 90, unit: '%', src: 'autoTest', note: '게임의 자동 시험 스크립트 통과율(흥부: sim_game.mjs 등)', why: '고칠 때마다 다른 곳이 깨지지 않았는지 기계가 먼저 본다.', fix: '실패한 시험부터 고치고, 새 규칙에는 시험을 하나씩 더한다.' }),
  C({ id: 'K5', area: 'K', name: '불러오기 시간', wd: 2, wr: 1, method: 'sim', stage: 'S2', better: 'low', g: 3, y: 6, unit: '초', src: 'load', note: '연구실 창에서 게임이 준비될 때까지(가장 빠른 판, 또는 직접 입력)', why: '첫 화면이 늦으면 시작하기도 전에 떠난다.', fix: '그림 크기·개수를 줄이고 편 그림은 그 편에 들어갈 때 불러온다.' }),
  C({ id: 'K6', area: 'K', name: '목표 기기 성능 (사람)', wd: 0, wr: 2, method: 'human', stage: 'S3', better: 'high', g: 30, y: 25, unit: '프레임', src: 'fps', note: '가장 느린 기기에서 잰 값', why: '버벅이면 손맛이 사라진다(ISO/IEC 25010 성능 효율성).', fix: '그림 크기·동시 효과를 줄이고 가장 느린 기기로 다시 잰다.' }),
  // F 의미·배움
  C({ id: 'F1', area: 'F', name: '주제와 규칙이 맞나', wd: 4, wr: 3, method: 'design', stage: 'S0', unit: '', src: 'theme', why: '점수를 올리는 행동이 기획 의도를 연기해야 한다(MDA, 루도내러티브 일치).', fix: '점수를 주는 행동을 주제의 행동으로 바꾼다.' }),
  C({ id: 'F2', area: 'F', name: '배움이 놀이 안에 있나', wd: 2, wr: 2, method: 'design', stage: 'S0', unit: '', src: 'learnIn', why: '카드·문서로 따로 읽히는 배움은 잊힌다.', fix: '배울 내용을 규칙·장면 안에 넣는다.' }),
  C({ id: 'F4', area: 'F', name: '배운 것 확인 (사람)', wd: 0, wr: 3, method: 'human', stage: 'S3', better: 'high', g: 60, y: 40, unit: '%', src: 'learned', note: '끝나고 배운 것을 말한 비율', why: '교육 게임은 배웠다고 느끼는지까지 재야 한다(MEEGA+ 지각된 학습).', fix: '배울 내용이 나오는 장면을 판 끝에서 한 번 더 보여 준다.' }),
  // G 공정·윤리
  C({ id: 'G1', area: 'G', name: '돈·아이템으로 이기는 정도', wd: 2, wr: 2, method: 'sim', stage: 'S2', better: 'low', g: 1.3, y: 1.5, unit: '배', src: 'item', note: '아이템꾼 ÷ 보통 (또는 직접 입력)', why: '돈이나 아이템이 실력을 덮으면 공정하지 않다.', fix: '아이템 효과를 1.2배 이하로 묶는다.' }),
  C({ id: 'G2', area: 'G', name: '아이 보호·확률 상품', wd: 2, wr: 2, method: 'design', stage: 'S0', unit: '/3', src: 'kids', why: '유료 뽑기, 어른 확인 없는 결제, 아이에게 맞지 않는 광고는 아이 게임에서 쓰지 않는다.', fix: '유료 뽑기를 빼고, 결제 전 어른 확인, 아이용 광고만 쓴다.' }),
  C({ id: 'G3', area: 'G', name: '다크패턴 없음', wd: 2, wr: 2, method: 'design', stage: 'S0', better: 'low', g: 0, y: 1, unit: '건', src: 'dark', note: '전자상거래법 제21조의2 6유형 + 아이용 2항목', why: '속이는 화면은 법 위반이고 신뢰를 잃는다.', fix: '문제 항목을 고치고 결제·광고 화면 사진을 근거로 남긴다.' }),
  // H 플레이어 마음 (사람, 개발 완료 평가에서만)
  C({ id: 'H1', area: 'H', name: '유능감 ("내가 잘했다")', wd: 0, wr: 3, method: 'human', stage: 'S3', better: 'high', g: 4, y: 3.3, unit: '/5', src: 'h1', why: '유능감은 즐거움과 계속 하려는 마음을 예측한다(PENS).', fix: '성공을 크게 알려 주고 실패를 덜 억울하게 만든다.' }),
  C({ id: 'H2', area: 'H', name: '자율성 ("내가 골라서 했다")', wd: 0, wr: 3, method: 'human', stage: 'S3', better: 'high', g: 4, y: 3.3, unit: '/5', src: 'h2', why: '고를 거리가 있어야 시키는 일이 아니라 내 놀이가 된다(PENS).', fix: '한 판 안에 의미 있는 선택을 늘린다.' }),
  C({ id: 'H3', area: 'H', name: '애착 ("인물이 좋아졌다")', wd: 0, wr: 2, method: 'human', stage: 'S3', better: 'high', g: 4, y: 3.3, unit: '/5', src: 'h3', why: '혼자 하는 게임의 관계성은 인물에 대한 애착으로 나타난다(PENS 관계성).', fix: '인물이 플레이어에게 반응하는 대사·표정을 늘린다.' }),
];
// 소비자가 느끼는 품질 묶음 (대시보드·⑧ 항목별 성적표에서 쓴다)
export const GROUPS = ['재미', '웃음·감정', '성장·재방문', '참신성', '인터페이스·접근', '가독성', '화면 구성', '그래픽 품질', '품질·안정성', '일관성', '의미·배움', '공정·윤리', '플레이어 마음'];
export function groupOf(c) {
  const id = c.id, a = c.area;
  if (a === 'A') return '재미'; if (a === 'B') return '웃음·감정'; if (a === 'C' || a === 'D') return '성장·재방문'; if (a === 'N') return '참신성';
  if (['Q1', 'Q2'].includes(id)) return '가독성'; if (['U3', 'Q3', 'Q4'].includes(id)) return '화면 구성'; if (id === 'Q5') return '그래픽 품질';
  if (['Q7', 'Q8', 'K3'].includes(id)) return '일관성'; if (id === 'Q6' || a === 'K') return '품질·안정성'; if (a === 'U') return '인터페이스·접근';
  if (a === 'F') return '의미·배움'; if (a === 'G') return '공정·윤리'; return '플레이어 마음';
}
export const VERDICT = { g: '적합', y: '보완', r: '부적합', n: '미측정', p: '안 만듦' };
export const AREAS = { A: '재미·흥미 유발', B: '웃음·감정', C: '성장·목표', D: '습관·재방문', N: '참신성', U: '인터페이스·화면', Q: '화면 품질(HCI)', K: '코드·완성도', F: '의미·배움', G: '공정·윤리', H: '플레이어 마음' };
export const TRACKS = { dev: '개발 중 평가', rel: '개발 완료 평가' };
const METHOD = { sim: '시뮬', human: '사람', design: '설계', ext: '바깥 시뮬' };

// ───────── 관문 9개 (통과·불통과) ─────────
export const GATES = [
  { id: 'L1', name: '등급분류', what: '구글 플레이 IARC(국내는 게임물관리위원회 승인)나 위원회에서 등급을 받았고, 목표 연령과 맞다.', law: '게임산업법 제21조' },
  { id: 'L2', name: '확률형 아이템 표시', what: '돈(또는 돈으로 산 재화)으로 사는 무작위 상품이 있으면 종류별 확률을 게임·홈페이지·광고에 표시한다. 없으면 해당 없음.', law: '게임산업법 (2024.3.22 시행)' },
  { id: 'L3', name: '아동 광고', what: '아이 대상이면 가족 정책 인증 광고 SDK만, 맞춤 광고·광고 ID 전송 끔, 실수로 누르게 하는 배치 없음.', law: '구글 플레이 가족 정책' },
  { id: 'L4', name: '아동 개인정보', what: '14세 미만 정보를 모으면 법정대리인 동의와 그 확인, 쉬운 말의 처리방침. 폰 안에만 저장하면 수집 최소화를 적는다.', law: '개인정보 보호법 제22조의2' },
  { id: 'L5', name: '회원가입 동의', what: '인터넷게임 회원가입이 있으면 16세 미만은 친권자 동의. 가입이 없으면 해당 없음.', law: '청소년 보호법 제24조' },
  { id: 'L6', name: '결제 화면', what: '최종 가격을 처음부터 보이고, 결제 전 보호자 확인, 청약철회 안내.', law: '전자상거래법' },
  { id: 'L7', name: '재방문 장치의 손해', what: '출석·일감을 놓쳐도 진행이 사라지지 않는다(놓치면 손해 → PEGI 최소 12세).', law: 'PEGI 상호작용 위험 범주 (2026.6~)' },
  { id: 'L8', name: '게임시간 선택제', what: '적용 대상(계정·유료 이용)이면 청소년·보호자의 이용시간 제한 요청을 받을 수 있다.', law: '게임산업법 (2022.1.1 일원화)' },
  { id: 'L9', name: '권리 확인', what: 'AI로 만든 그림·음악·목소리의 이용약관, 글꼴 사용권(OFL 등), 남의 캐릭터·작품을 닮지 않았는지 확인했다.', law: '저작권법·각 서비스 약관' },
];
const GATE_ST = { ok: '통과', na: '해당 없음', todo: '미확인', bad: '문제 있음' };

// ───────── 점검표 항목 ─────────
const PINELLE = [
  '조작하면 언제나 같은 방식으로 바로 반응한다',
  '소리·화면·난이도·빠르기를 맞출 수 있다 (또는 맞출 필요가 없을 만큼 단순하다)',
  '적·인물(도깨비·흥부)의 행동을 예측할 수 있고 억지스럽지 않다',
  '지금 하는 일을 화면 요소·말풍선이 가리지 않는다',
  '놀 수 없는 장면과 자주 반복되는 장면을 건너뛸 수 있다',
  '누르는 곳이 직관적이고 손가락 크기에 맞다',
  '조작 감도가 알맞고 다루기 쉽다',
  '남은 시간·모은 것·목표 같은 게임 상태를 늘 볼 수 있다',
  '설명·연습·도움말(힌트·알림)이 있다',
  '그림만 보고도 무엇인지 알 수 있고 잔손질이 적다',
];
const ACCESS = [
  '폰 화면에서 글자가 충분히 크다',
  '색만으로 구분하는 신호가 없다 (색약)',
  '소리를 꺼도 할 수 있다 (말풍선·화면 신호)',
  '한 손, 짧은 시간에 할 수 있다',
  '빠른 반응을 요구하는 곳에 여유나 쉬운 길이 있다',
  '글을 잘 못 읽는 아이도 그림으로 알아볼 수 있다',
];
const DARK = [
  '순차공개 가격: 처음 화면에 전체 가격을 보인다',
  '숨은 갱신: 정기결제·유료 전환이 없거나 미리 동의를 받는다',
  '미리 선택: 유료 선택지를 미리 골라 두지 않는다',
  '취소·탈퇴 방해: 해지·환불이 가입만큼 쉽다',
  '잘못된 계층구조: 거절 버튼을 흐리거나 작게 만들지 않는다',
  '반복간섭: 거절한 선택을 팝업으로 거듭 묻지 않는다',
  '아이용: 광고를 실수로 누르게 하지 않는다',
  '아이용: 한정 판매 시계·조르기로 결제를 재촉하지 않는다',
];
const UNIQUE = ['배경·무대가 그 편(주제)의 것이다', '일하는 모습·핵심 행동이 그 편의 것이다', '아이템·재료가 그 편의 것이다', '사건·적의 행동이 그 편의 것이다', '배우는 소재(글자·절기 뜻 등)가 그 편의 것이다'];
const UIRULES = ['색은 셋(한지·먹·주홍)만 쓴다', '붓글씨는 제목에만 쓴다', '큰 주홍 단추는 한 화면에 하나다', '게임 위 띠 세 칸(쓸 수 있는 것 | 어디까지 | 모은 것)과 멈춤 하나', '지금 할 일을 한 줄로 보여 준다', '예전 화면도 같은 규칙으로 바뀌었다'];
const KIDS = ['유료 뽑기(확률 상품)가 없다', '결제 전에 어른 확인을 거친다', '아이에게 맞는 광고만 나온다'];

// ───────── 저장 ─────────
const KEY = ep => 'funlab_v2_' + ep;
const load = ep => { let d; try { d = JSON.parse(localStorage.getItem(KEY(ep)) || 'null'); } catch (e) { d = null; } const b = blank(); if (!d) return b; d.design = { ...b.design, ...(d.design || {}) }; d.planned = d.planned || {}; d.track = d.track || 'auto'; d.gates = d.gates || {}; d.tests = d.tests || []; d.ops = d.ops || []; d.hist = d.hist || []; return d; };
const save = (ep, d) => { try { localStorage.setItem(KEY(ep), JSON.stringify(d)); } catch (e) { F.say('저장 공간이 꽉 찼습니다. 내보내기로 백업하세요.'); } };
function blank() {
  return { stage: 'S1', game: '흥부야 부자되자', target: 85,
    design: { novelty: { cond: '', music: '', note: '' }, buttons: { v: '', note: '' }, theme: { v: '', note: '' }, learnIn: { v: '', note: '' }, consist: { v: '', note: '' },
      kids: { c: [], done: false, note: '' }, dark: { s: {}, note: '' }, pinelle: { c: [], done: false, note: '' }, access: { c: [], done: false, note: '' },
      econ: { v: '', note: '' }, item: { v: '', note: '' },
      newRules: { v: '', note: '' }, unique: { c: [], done: false, note: '' }, uiRules: { c: [], done: false, note: '' }, overlap: { v: '', note: '' }, codeCheck: { v: '', note: '' }, autoTest: { v: '', note: '' }, load: { v: '', note: '' } },
    planned: {}, track: 'auto',
    gates: {}, tests: [], ops: [], hist: [] };
}
let curEp = null, curExp = null;
const st = () => load(curEp);
const put = fn => { const d = st(); fn(d); save(curEp, d); };

// ───────── 시뮬 값 뽑기 (연구실 실험 하나) ─────────
function simValues(exp, cond) {
  if (!exp) return {};
  cond = cond || condOf(exp.episode);
  const A = F.analyze(exp), runs = A.runs, P = F.PROFILES;
  const by = p => runs.filter(r => r.profile === p);
  const purse = p => avg(by(p).map(r => r.result.purse));
  const v = { ...A.vals };
  // 운: 보통 플레이어(4판 미만이면 전체)를 판마다 바뀌는 조건별로 묶어 가장 좋은 ÷ 가장 나쁜
  const pool = by('normal').length >= 4 ? by('normal') : runs, g = {};
  pool.forEach(r => (g[r.mod] = g[r.mod] || []).push(r.result.purse));
  const means = Object.values(g).map(a => avg(a)).filter(x => x > 0);
  v.luck = means.length >= 2 ? Math.max(...means) / Math.min(...means) : NaN;
  // 한 판 길이: 첫 장면부터 결과 화면까지(게임 시각, 1배속 기준)
  const lens = runs.map(r => { const m = r.log.filter(x => x[1] === 'MODE'); const a = m.length ? m[0][0] : 0; const end = (m.find(x => x[2] === 'result') || r.log[r.log.length - 1] || [a])[0]; return (end - a) / 60; }).filter(x => x > 0);
  v.length = lens.length ? avg(lens) : NaN;
  // 오류·완주: v2 연구실로 잰 실험만
  v.errors = exp.errTracked ? (exp.fails || []).length + runs.reduce((s, r) => s + ((r.errors || []).length), 0) : NaN;
  // 절기 일: 보통 봇이 마당 임무를 해낸 비율(마당 3개) + 그 편의 일 양
  { const R = by('normal').length ? by('normal') : runs; v.season = R.length ? avg(R.map(r => Math.min(3, r.result.goals || 0) / 3 * 100)) : NaN; v.workAvg = R.length ? avg(R.map(r => r.result[cond.work.key] || 0)) : NaN; }
  // 아이템
  v.item = by('itemer').length && by('normal').length ? purse('itemer') / purse('normal') : NaN;
  // 참고: 초보 봇의 첫 잡기까지 (사람 A6의 시뮬 참고값, 점수에는 안 씀)
  const fs = (by('beginner').length ? by('beginner') : runs).map(r => { const p = r.log.find(x => x[1] === 'MODE' && x[2] === 'play'); const c = r.log.find(x => x[1] === 'E' && x[2] === 'catch'); return p && c ? c[0] - p[0] : NaN; }).filter(Number.isFinite);
  v.simFirst = fs.length ? avg(fs) : NaN;
  const lt = [...runs.map(r => r.loadSec), ...(exp.fails || []).map(x => x.loadSec)].filter(Number.isFinite);
  v.load = exp.probe && Number.isFinite(exp.probe.loadSec) ? exp.probe.loadSec : (lt.length ? Math.min(...lt) : NaN);
  v.probeIssues = exp.probe ? (exp.probe.bad || []).length + (exp.probe.errs || []).length : NaN;
  v.perProfile = Object.fromEntries(Object.keys(P).map(p => [p, by(p).length]));
  Object.assign(v, hciValues(exp, runs));
  return v;
}

// ───────── 화면 품질(HCI) 모으기 — hci_probe.js가 판마다 남긴 요약을 합친다 ─────────
function hciValues(exp, runs) {
  const v = { fpsSim: exp.probe && Number.isFinite(exp.probe.fps) ? exp.probe.fps : NaN };
  const H = [...runs.map(r => r.hci), exp.probe && exp.probe.hci].filter(h => h && h.texts);
  if (!H.length) return v;
  const sum = k => H.reduce((s, h) => s + (h[k] || 0), 0);
  const merge = (k, how) => { const o = {}; H.forEach(h => Object.entries(h[k] || {}).forEach(([a, b]) => { o[a] = o[a] == null ? b : how === 'min' ? Math.min(o[a], b) : how === 'max' ? Math.max(o[a], b) : o[a] + b; })); return o; };
  const judged = sum('judged'), texts = sum('texts');
  v.contrast = judged ? sum('ok') / judged * 100 : NaN;
  v.smallText = texts ? sum('small') / texts * 100 : NaN;
  const cl = H.flatMap(h => h.clutter || []).sort((a, b) => a - b);
  v.clutter = cl.length ? cl[Math.min(cl.length - 1, Math.floor(cl.length * 0.9))] : NaN;
  const ov = merge('overlaps'), ovList = Object.entries(ov).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]);
  const smp = sum('samples'); v.overlapAuto = smp && H.every(h => h.ovFrames != null) ? sum('ovFrames') / smp * 100 : ovList.length;
  const edges = merge('edges'), edgeList = Object.entries(edges).sort((a, b) => b[1] - a[1]);
  v.edge = edgeList.length;
  const ia = sum('imgArea'); v.blur = ia ? sum('blurArea') / ia * 100 : NaN;
  const share = o => { const t = Object.values(o).reduce((a, b) => a + b, 0); return Object.entries(o).filter(([, n]) => t && n / t > 0.02).sort((a, b) => b[1] - a[1]); };
  const sizes = share(merge('sizes')), colors = share(merge('colors'));
  v.sizeVar = sizes.length; v.colorVar = colors.length;
  v.hci = { samples: sum('samples'), texts, low: Object.entries(merge('low', 'min')).sort((a, b) => a[1] - b[1]), small: Object.entries(merge('smallList', 'min')).sort((a, b) => a[1] - b[1]),
    overlaps: ovList, edges: edgeList, imgWorst: Object.entries(merge('imgWorst', 'max')).sort((a, b) => b[1] - a[1]), sizes, colors, fams: Object.entries(merge('fams')) };
  return v;
}
function hciEvidence(src, h, sv) {
  if (src === 'fpsSim') return '';
  if (!h) return '';
  const q = a => a.slice(0, 4).map(([k, n]) => `「${k}」 ${n}`).join(', ');
  const base = `화면 ${h.samples}장·글자 ${h.texts}개 엿봄`;
  if (src === 'contrast') return base + (h.low.length ? ` · 대비 낮은 글자(명암비): ${q(h.low)}` : '');
  if (src === 'smallText') return base + (h.small.length ? ` · 작은 글자(dp): ${q(h.small)}` : '');
  if (src === 'clutter') return base;
  if (src === 'overlapAuto') return h.overlaps.length ? `겹친 쌍(본 횟수): ${q(h.overlaps)}` : base;
  if (src === 'edge') return h.edges.length ? `가장자리 글자(본 횟수): ${q(h.edges)}` : base;
  if (src === 'blur') return h.imgWorst.length ? `늘어난 그림(배율): ${q(h.imgWorst)}` : '늘어나 흐려지는 그림 없음';
  if (src === 'sizeVar') return `쓰인 크기(게임 좌표): ${h.sizes.map(([k]) => k).join('·')}`;
  if (src === 'colorVar') return `쓰인 색: ${h.colors.map(([k]) => k).join(' ')}`;
  return '';
}

// ───────── 사람 시험 모으기 ─────────
function humanValues(tests) {
  const T = tests || [], n = T.length, med = a => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN; };
  const pct = k => { const a = T.filter(t => t[k] === 'y' || t[k] === 'n'); return a.length ? a.filter(t => t[k] === 'y').length / a.length * 100 : NaN; };
  const num = k => T.map(t => t[k] === '' || t[k] == null ? NaN : +t[k]);
  const mean = a => { const b = a.filter(Number.isFinite); return b.length ? avg(b) : NaN; };
  const fpsArr = num('fps').filter(Number.isFinite);
  return { n, firstSuccess: med(num('first')), laughs: mean(num('laughs')), again: pct('again'), goal: pct('goal'), learned: pct('learned'),
    fps: fpsArr.length ? Math.min(...fpsArr) : NaN, h1: mean(num('h1')), h2: mean(num('h2')), h3: mean(num('h3')), fun: mean(num('fun')) };
}

// ───────── 설계 값 ─────────
function designValues(d) {
  const D = d.design, v = {}, ev = {};
  const n = x => x === '' || x == null ? NaN : +x;
  v.buttons = n(D.buttons.v); ev.buttons = D.buttons.note;
  v.consist = n(D.consist.v); ev.consist = D.consist.note;
  v.novelty = D.novelty.cond === '' ? NaN : +D.novelty.cond; v.music = n(D.novelty.music); ev.novelty = D.novelty.note;
  v.theme = D.theme.v || NaN; v.learnIn = D.learnIn.v || NaN; ev.theme = D.theme.note; ev.learnIn = D.learnIn.note;
  v.kids = D.kids.done ? D.kids.c.length : NaN; ev.kids = D.kids.note;
  v.pinelle = D.pinelle.done ? D.pinelle.c.length : NaN; ev.pinelle = D.pinelle.note;
  v.access = D.access.done ? D.access.c.length : NaN; ev.access = D.access.note;
  const ds = DARK.map((_, i) => D.dark.s[i] || 'todo');
  v.dark = ds.includes('todo') ? NaN : ds.filter(x => x === 'bad').length; ev.dark = D.dark.note;
  v.econ = n(D.econ.v); ev.econ = D.econ.note;
  v.newRules = n(D.newRules.v); ev.newRules = D.newRules.note;
  v.unique = D.unique.done ? D.unique.c.length : NaN; ev.unique = D.unique.note;
  v.uiRules = D.uiRules.done ? D.uiRules.c.length : NaN; ev.uiRules = D.uiRules.note;
  v.overlap = n(D.overlap.v); ev.overlap = D.overlap.note;
  v.codeCheck = n(D.codeCheck.v); ev.codeCheck = D.codeCheck.note;
  v.autoTest = n(D.autoTest.v); ev.autoTest = D.autoTest.note;
  v.loadManual = n(D.load.v); ev.load = D.load.note;
  v.itemManual = n(D.item.v); ev.item = D.item.note;
  return { v, ev };
}

function judgeV2(c, v, extra) {
  if (c.src === 'theme' || c.src === 'learnIn') return ['g', 'y', 'r'].includes(v) ? v : 'n';
  if (c.src === 'novelty') { if (!Number.isFinite(v)) return 'n'; const m = extra.music || 0; return v >= 4 && m >= 2 ? 'g' : v >= 4 ? 'y' : 'r'; }
  if (c.src === 'kids') { if (!Number.isFinite(v)) return 'n'; return v >= 3 ? 'g' : v === 2 ? 'y' : 'r'; }
  if (c.src === 'unlock' && v >= 99) return 'r';
  return F.judge(c, v);
}
const showVal = (c, v) => {
  if (c.src === 'theme' || c.src === 'learnIn') return ({ g: c.src === 'theme' ? '일치' : '판 안에서', y: c.src === 'theme' ? '어긋남 1곳' : '카드·문서로만', r: c.src === 'theme' ? '어긋남 2곳 이상' : '없음' })[v] || '—';
  if (c.src === 'unlock' && v >= 99) return '막힘';
  return Number.isFinite(v) ? fmt(v, ['A3', 'A4', 'C1', 'C4', 'G1', 'H1', 'H2', 'H3', 'K5'].includes(c.id) ? 2 : 1) : '—';
};

// ───────── 트랙 ─────────
export const trackOf = d => d.track === 'dev' || d.track === 'rel' ? d.track : (stageIdx(d.stage) <= 2 ? 'dev' : 'rel');
const scaleFor = (t, ep) => { const o = condOf(ep).over || {};
  return SCALE.map(c => ({ ...c, ...(o[c.id] ? { g: o[c.id].g ?? c.g, y: o[c.id].y ?? c.y, cond: o[c.id].why || '절기 조건', base: { g: c.g, y: c.y } } : {}), w: t === 'dev' ? c.wd : c.wr })).filter(c => c.w > 0); };

// ───────── 종합 계산 ─────────
export function computeV2(d, exp, ep) {
  ep = ep || (exp && exp.episode) || curEp;
  const track = trackOf(d), dev = track === 'dev', cond = condOf(ep);
  const sv = simValues(exp, cond), hv = humanValues(d.tests), { v: dv, ev } = designValues(d);
  const rows = scaleFor(track, ep).map(c => {
    let v = NaN, evid = '';
    if (c.method === 'sim') {
      v = sv[c.src];
      if (c.src === 'item' && !Number.isFinite(v) && Number.isFinite(dv.itemManual)) { v = dv.itemManual; evid = '직접 입력: ' + (ev.item || ''); }
      else if (c.src === 'load' && Number.isFinite(dv.loadManual)) { v = dv.loadManual; evid = '직접 입력: ' + (ev.load || ''); }
      else if (c.src === 'overlapAuto' && !Number.isFinite(v) && Number.isFinite(dv.overlap)) { v = dv.overlap; evid = '직접 입력: ' + (ev.overlap || ''); }
      else if (exp && Number.isFinite(v)) evid = `연구실 ${new Date(exp.date).toLocaleDateString('ko-KR')} · ${exp.runs.length}판${exp.memo ? ' · ' + exp.memo : ''}`;
      if (c.area === 'Q' || c.src === 'overlapAuto') { const he = hciEvidence(c.src, sv.hci, sv); if (he && Number.isFinite(sv[c.src])) evid = he + (evid ? ' · ' + evid : ''); }
      if (c.src === 'season' && Number.isFinite(v)) evid = `보통 봇 평균 ${cond.work.name} ${fmt(sv.workAvg, 1)}${cond.work.unit}/판 · ` + evid;
      if (c.src === 'item' && exp && Number.isFinite(sv.item)) evid = `아이템꾼 보따리: ${exp.itemerName || '누렁이 간식 2'} · ` + evid;
      if (c.src === 'errors' && exp && !exp.errTracked) evid = '이 실험은 오류를 기록하지 않은 옛 실험 — 다시 실험하면 잰다';
    } else if (c.method === 'human') { v = hv[c.src]; if (hv.n) evid = `사람 시험 ${hv.n}명${hv.n < 5 ? ' (사람 수 적음)' : ''}`; }
    else { v = c.src === 'econ' ? dv.econ : dv[c.src]; evid = ev[c.src] || ''; }
    let j = judgeV2(c, v, { music: dv.music });
    if (dev && d.planned[c.id]) j = 'p';
    const small = (c.method === 'sim' && !!exp && Object.values(sv.perProfile || {}).some(x => x > 0 && x < 5)) || (c.method === 'human' && hv.n > 0 && hv.n < 5);
    return { c, v, j, evid, small: small && j !== 'n' };
  });
  let score = 0, cover = 0;
  const plannedW = rows.filter(r => r.j === 'p').reduce((s, r) => s + r.c.w, 0);
  rows.forEach(r => { if (r.j !== 'n' && r.j !== 'p') { cover += r.c.w; score += r.j === 'g' ? r.c.w : r.j === 'y' ? r.c.w / 2 : 0; } });
  const total = cover ? Math.round(score / cover * 100) : 0;
  // 배점 합이 100이 아니어도(기준을 더해도) 측정 범위는 100분율로 보인다
  const allW = rows.reduce((s, r) => s + r.c.w, 0) || 100; cover = Math.round(cover / allW * 1000) / 10; const plannedPct = Math.round(plannedW / allW * 1000) / 10;
  const gateRows = GATES.map(g => ({ g, s: (d.gates[g.id] || {}).s || 'todo', note: (d.gates[g.id] || {}).note || '' }));
  const gateBad = gateRows.filter(x => x.s === 'bad'), gateTodo = gateRows.filter(x => x.s === 'todo');
  const humanMissing = rows.filter(r => r.c.method === 'human' && r.j === 'n');
  let status, color;
  if (dev) {
    if (total >= 85) { status = '개발 중 — 다음 단계로'; color = '#2f8a3a'; }
    else if (total >= 70) { status = '개발 중 — 보완하며 진행'; color = '#5a9a2a'; }
    else if (total >= 50) { status = '개발 중 — 고칠 곳 많음'; color = '#d79b00'; }
    else { status = '개발 중 — 설계 다시 보기'; color = '#c0392b'; }
    if (!cover) { status = '개발 중 — 아직 잰 것 없음'; color = '#7a6650'; }
  }
  else if (gateBad.length) { status = '출시 불가 — 관문 문제'; color = '#c0392b'; }
  else if (cover < 90 || humanMissing.length || gateTodo.length) { status = '출시 판정 보류'; color = '#7a6650'; }
  else if (total >= 85) { status = '출시 후보'; color = '#2f8a3a'; }
  else if (total >= 70) { status = '좋음 — 보완'; color = '#5a9a2a'; }
  else if (total >= 50) { status = '고칠 곳 많음'; color = '#d79b00'; }
  else { status = '다시 설계'; color = '#c0392b'; }
  const reds = rows.filter(r => r.j === 'r'), yellows = rows.filter(r => r.j === 'y');
  const done98 = !dev && total >= 98 && cover === 100 && !reds.length && yellows.length <= 1 && yellows.every(r => r.c.w <= 3) && !gateBad.length && !gateTodo.length;
  const areas = Object.keys(AREAS).map(a => { const R = rows.filter(r => r.c.area === a); const w = R.reduce((s, r) => s + r.c.w, 0); const got = R.reduce((s, r) => s + (r.j === 'g' ? r.c.w : r.j === 'y' ? r.c.w / 2 : 0), 0); const un = R.filter(r => r.j === 'n').reduce((s, r) => s + r.c.w, 0); const pl = R.filter(r => r.j === 'p').reduce((s, r) => s + r.c.w, 0); return { a, name: AREAS[a], w, got, lost: w - got - un - pl, un, pl }; }).filter(x => x.w > 0);
  return { track, dev, plannedW: plannedPct, allW, rows, total, cover, status, color, gateRows, gateBad, gateTodo, reds, yellows, done98, areas, sv, hv };
}

// 지금 단계에서 할 일
function nextActions(R, stage) {
  const si = stageIdx(stage), out = [];
  for (const r of R.rows) {
    const due = stageIdx(r.c.stage) <= si;
    if (r.j === 'p') out.push({ pri: 3, grp: '안 만든 것 (계획)', w: r.c.w, t: `${r.c.id} ${r.c.name} — 아직 안 만듦`, how: '만들면 \'안 만듦\' 표시를 끄고 잰다. ' + r.c.fix });
    else if (r.j === 'n' && due) out.push({ pri: 0, grp: '아직 안 잰 것', w: r.c.w, t: `${r.c.id} ${r.c.name} — 아직 안 쟀다`, how: howTo(r.c) });
    else if (r.j === 'r') out.push({ pri: 1, grp: '고칠 것', w: r.c.w, t: `${r.c.id} ${r.c.name} — 빨강 (${showVal(r.c, r.v)} ${r.c.unit})`, how: r.c.fix });
    else if (r.j === 'y') out.push({ pri: 2, grp: '보완할 것', w: r.c.w, t: `${r.c.id} ${r.c.name} — 노랑 (${showVal(r.c, r.v)} ${r.c.unit})`, how: r.c.fix });
  }
  const smallSim = R.rows.some(r => r.small && r.c.method === 'sim'), smallHum = R.rows.some(r => r.small && r.c.method === 'human');
  if (smallSim && si >= 1) out.push({ pri: 1, grp: '아직 안 잰 것', w: 7, t: '시뮬 판 수 적음 — 유형마다 5판 미만', how: '① 실험하기에서 한 사람당 5판 이상으로 다시 돌린다. 기준값을 바꿨다면 30판 이상.' });
  if (smallHum && si >= 3 && !R.dev) out.push({ pri: 1, grp: '아직 안 잰 것', w: 7, t: `사람 시험 ${R.hv.n}명 — 5명 미만`, how: '처음 하는 사람을 더 모아 5명 이상(아이·청년·중년·어르신 섞기)으로 채운다.' });
  if (si >= 0) for (const x of R.gateRows) { if (x.s === 'bad') out.push({ pri: 0, grp: '고칠 것', w: 9, t: `관문 ${x.g.id} ${x.g.name} — 문제 있음`, how: x.g.what }); else if (x.s === 'todo' && !R.dev) out.push({ pri: 1, grp: '아직 안 잰 것', w: 8, t: `관문 ${x.g.id} ${x.g.name} — 미확인`, how: x.g.what }); }
  return out.sort((a, b) => a.pri - b.pri || b.w - a.w);
}
function howTo(c) {
  if (c.method === 'sim') return '① 실험하기에서 초보·보통·숙련·욕심쟁이(필요하면 아이템꾼)로 유형마다 5판 이상 돌린다.';
  if (c.method === 'human') return '⑤ 사람 시험: 처음 하는 사람 5명 이상, 설명 없이 한 판 하고 기록지를 채운다(개발 완료 평가에서만).';
  if (['codeCheck', 'autoTest', 'overlap', 'uiRules'].includes(c.src)) return 'Claude에게 "재미연구소로 코드·화면 점검해 줘"라고 하면 문법 검사·콘솔 오류·화면 사진을 돌려 ⑥ 점검표에 적을 값을 준다.';
  if (c.method === 'ext') return 'python3 tools/sim_daily.py 300 결과의 중앙값을 ⑥ 점검표에 적는다.';
  return '⑥ 점검표에서 기획서·지침·코드를 보고 채운다.';
}

// ───────── 공통: 편 고르기 띠 ─────────
function epBar(id) {
  const exps = F.store.get().filter(e => e.episode === curEp);
  return `<div class="card" style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">
    <div>편 <select data-ep="${id}">${F.EPISODES.map(e => `<option value="${e.id}" ${e.id === curEp ? 'selected' : ''}>${esc(e.title)}</option>`).join('')}</select></div>
    ${id === 'sum' ? `<div>연구실 실험 <select id="v2exp"><option value="">(쓰지 않음)</option>${exps.map(e => `<option value="${e.id}" ${curExp && e.id === curExp.id ? 'selected' : ''}>${new Date(e.date).toLocaleString('ko-KR')} · ${e.runs.length}판${e.memo ? ' · ' + esc(e.memo) : ''}</option>`).join('')}</select></div>` : ''}
    <div>평가 <select data-track="${id}"><option value="auto" ${st().track === 'auto' ? 'selected' : ''}>단계에 따라 (S0~S2 개발 중 · S3~ 완료)</option><option value="dev" ${st().track === 'dev' ? 'selected' : ''}>개발 중 평가</option><option value="rel" ${st().track === 'rel' ? 'selected' : ''}>개발 완료 평가</option></select></div>
    <div>개발 단계 <select data-stage="${id}">${STAGES.map(s => `<option value="${s.id}" ${s.id === st().stage ? 'selected' : ''}>${s.id} ${s.name}</option>`).join('')}</select></div>
    <span class="muted">편마다 이 컴퓨터 브라우저에 따로 저장됩니다. ⑦ 종합에서 파일로 내보낼 수 있습니다.</span></div>`;
}
function bindBar() {
  document.querySelectorAll('[data-ep]').forEach(s => s.onchange = () => { curEp = s.value; curExp = latestExp(); renderAll(); });
  document.querySelectorAll('[data-stage]').forEach(s => s.onchange = () => { put(d => d.stage = s.value); renderAll(); });
  document.querySelectorAll('[data-track]').forEach(s => s.onchange = () => { put(d => d.track = s.value); renderAll(); });
  const e = $('#v2exp'); if (e) e.onchange = () => { curExp = F.store.get().find(x => x.id === e.value) || null; renderSum(); };
}
const latestExp = () => F.store.get().find(e => e.episode === curEp) || null;

// ───────── ⑤ 사람 시험 ─────────
const FACE = ['', '😞', '🙁', '😐', '🙂', '😄'];
function renderHuman() {
  const d = st(), hv = humanValues(d.tests), sv = simValues(latestExp());
  const yn = (k, lbl) => `<label style="margin-right:12px">${lbl} <select data-f="${k}"><option value="">-</option><option value="y">예</option><option value="n">아니오</option></select></label>`;
  const lik = (k, q) => `<div style="margin:4px 0"><span style="display:inline-block;min-width:260px">${q}</span>${[1, 2, 3, 4, 5].map(i => `<label style="margin-right:6px;cursor:pointer"><input type="radio" name="${k}" value="${i}"> ${FACE[i]}</label>`).join('')}</div>`;
  const devNow = trackOf(d) === 'dev';
  $('#human').innerHTML = epBar('human') + (devNow ? `<div class="card" style="border-left:8px solid #d79b00"><b>지금은 개발 중 평가입니다.</b> 개발 중에는 사람을 평가에 넣지 않습니다. 여기 적은 기록은 점수에 들어가지 않고, 개발 단계를 S3 베타 이상으로 바꾸면(개발 완료 평가) 그때부터 씁니다.</div>` : '') + `
  <div class="card"><h2>사람 시험 기록지</h2>
    <p class="muted">처음 하는 사람에게 <b>설명 없이</b> 한 판 시키고 옆에서 적습니다. 이름 대신 번호만 적고, 아이 정보는 나이대만 남깁니다. 5명 이상(아이·청년·중년·어르신 섞기)이어야 믿을 만합니다. 얼굴 척도는 아이도 답할 수 있게 고른 5점 척도입니다.</p>
    <div class="row">
      <label>번호 <input type="text" data-f="who" size="6" placeholder="P1"></label>
      <label>나이대 <select data-f="age"><option value="">-</option><option>5~9세</option><option>10대</option><option>20~30대</option><option>40~50대</option><option>60대 이상</option></select></label>
      <label>기기 <input type="text" data-f="device" size="14" placeholder="예: 갤럭시 A15"></label>
      <label>초당 장면 <input type="number" data-f="fps" style="width:70px"></label>
    </div>
    <div class="row" style="margin-top:8px">
      <label>첫 성공까지 <input type="number" data-f="first" style="width:70px"> 초 <span class="muted">(시뮬 참고: 초보 봇 ${fmt(sv.simFirst)}초)</span></label>
      <label>웃은 횟수 <input type="number" data-f="laughs" style="width:60px"> 번</label>
    </div>
    <div style="margin-top:8px">${yn('goal', '30초 안에 할 일을 말했나')}${yn('again', '"또 할래요?" 예')}${yn('learned', '배운 것 한 가지를 말했나')}</div>
    <div style="margin-top:8px">${lik('fun', '재미있었다')}${lik('h1', '내가 잘했다고 느꼈다 (유능감)')}${lik('h2', '내가 하고 싶은 대로 골라서 했다 (자율성)')}${lik('h3', '놀부·흥부가 좋아졌다 (애착)')}</div>
    <div class="row" style="margin-top:8px"><label>막힌 곳·웃은 곳 메모 <input type="text" data-f="note" size="60"></label><button class="btn small" id="hAdd">기록 더하기</button></div>
  </div>
  <div class="card"><h2>모은 값 (${hv.n}명${hv.n && hv.n < 5 ? ' · 사람 수 적음' : ''})</h2>
    <div class="crit">${SCALE.filter(c => c.method === 'human').map(c => { const v = hv[c.src], j = judgeV2(c, v, {}); return `<div class="c ${j}"><h3><span>${c.id} ${c.name}</span><span class="light" style="background:${LIGHT[j]}"></span></h3><div class="val">${showVal(c, v)} <span class="muted" style="font-size:14px">${c.unit}</span></div><div class="goal">${F.goalText(c)}${c.note ? ' · ' + c.note : ''}</div></div>`; }).join('')}</div>
    <p class="muted">재미있었다 평균 ${fmt(hv.fun, 2)}/5 (점수에는 안 넣고 참고로 봅니다)</p>
    ${d.tests.length ? `<table><tr><th>번호</th><th>나이대</th><th>기기</th><th class="num">장면</th><th class="num">첫 성공</th><th class="num">웃음</th><th>목표</th><th>또</th><th>배움</th><th class="num">재미</th><th class="num">유능</th><th class="num">자율</th><th class="num">애착</th><th>메모</th><th></th></tr>
      ${d.tests.map((t, i) => `<tr><td>${esc(t.who || '')}</td><td>${esc(t.age || '')}</td><td>${esc(t.device || '')}</td><td class="num">${t.fps || ''}</td><td class="num">${t.first || ''}</td><td class="num">${t.laughs || ''}</td><td>${{ y: '예', n: '아니오' }[t.goal] || ''}</td><td>${{ y: '예', n: '아니오' }[t.again] || ''}</td><td>${{ y: '예', n: '아니오' }[t.learned] || ''}</td><td class="num">${FACE[t.fun] || ''}</td><td class="num">${FACE[t.h1] || ''}</td><td class="num">${FACE[t.h2] || ''}</td><td class="num">${FACE[t.h3] || ''}</td><td>${esc(t.note || '')}</td><td><button class="btn small gray" data-hdel="${i}">지우기</button></td></tr>`).join('')}</table>` : '<div class="empty">아직 기록이 없습니다.</div>'}
    <p class="muted">같은 곳에서 2명 이상 막히면 고치고, <b>새 사람</b>으로 다시 잽니다.</p>
  </div>`;
  bindBar();
  $('#hAdd').onclick = () => {
    const t = {}; document.querySelectorAll('#human [data-f]').forEach(el => t[el.dataset.f] = el.value.trim());
    ['fun', 'h1', 'h2', 'h3'].forEach(k => { const r = document.querySelector(`#human input[name=${k}]:checked`); t[k] = r ? r.value : ''; });
    if (!t.first && !t.goal && !t.again && !t.h1) return F.say('적은 값이 없습니다.');
    t.date = new Date().toISOString(); put(d => d.tests.push(t)); F.say('사람 시험 기록을 더했습니다.'); renderHuman();
  };
  document.querySelectorAll('[data-hdel]').forEach(b => b.onclick = () => { put(d => d.tests.splice(+b.dataset.hdel, 1)); renderHuman(); });
}

// ───────── ⑥ 점검표 ─────────
function renderCheck() {
  const d = st(), D = d.design;
  const note = (k, v) => `<input type="text" data-note="${k}" value="${esc(v || '')}" size="44" placeholder="근거 (어디를 보고 판단했나)">`;
  const sel = (k, v, opts) => `<select data-v="${k}"><option value="">미측정</option>${opts.map(([val, l]) => `<option value="${val}" ${v === val ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const checks = (k, list, sel_, done) => `${list.map((t, i) => `<label style="display:block;margin:3px 0"><input type="checkbox" data-c="${k}" value="${i}" ${sel_.includes(i) ? 'checked' : ''}> ${esc(t)}</label>`).join('')}<label style="display:block;margin-top:6px;color:var(--blue)"><input type="checkbox" data-done="${k}" ${done ? 'checked' : ''}> 점검을 마쳤다 (켜야 점수에 들어감)</label>`;
  $('#check').innerHTML = epBar('check') + `
  <div class="card"><h2>설계 기준 (기획 단계부터)</h2>
    <table><tr><th>기준</th><th>값</th><th>근거</th></tr>
    <tr><td><b>D3 판마다 새로움</b><div class="muted">초록: 조건 4+ 음악 2곡+ · 노랑: 조건 4+</div></td><td>바뀌는 조건 <input type="number" data-n="novelty.cond" value="${D.novelty.cond}" style="width:56px"> 가지, 음악 <input type="number" data-n="novelty.music" value="${D.novelty.music}" style="width:56px"> 곡</td><td>${note('novelty', D.novelty.note)}</td></tr>
    <tr><td><b>N1 핵심 규칙의 새로움</b><div class="muted">앞 편·비슷한 게임과 다른 핵심 규칙 수 · 초록 3+ · 노랑 1+</div></td><td><input type="number" data-n="newRules.v" value="${D.newRules.v}" style="width:56px"> 가지</td><td>${note('newRules', D.newRules.note)}</td></tr>
    <tr><td><b>U1 조작 버튼 수</b><div class="muted">초록 ≤4 · 노랑 ≤6</div></td><td><input type="number" data-n="buttons.v" value="${D.buttons.v}" style="width:56px"> 개</td><td>${note('buttons', D.buttons.note)}</td></tr>
    <tr><td><b>F1 주제와 규칙이 맞나</b><div class="muted">점수를 올리는 행동이 기획 의도를 연기하나</div></td><td>${sel('theme', D.theme.v, [['g', '일치'], ['y', '어긋남 1곳'], ['r', '어긋남 2곳 이상']])}</td><td>${note('theme', D.theme.note)}</td></tr>
    <tr><td><b>F2 배움이 놀이 안에</b></td><td>${sel('learnIn', D.learnIn.v, [['g', '판 안에서 배움'], ['y', '카드·문서로만'], ['r', '없음']])}</td><td>${note('learnIn', D.learnIn.note)}</td></tr>
    <tr><td><b>K3 설정·숫자 모순</b><div class="muted">check_numbers.py + 기획서·지침·코드 대조</div></td><td><input type="number" data-n="consist.v" value="${D.consist.v}" style="width:56px"> 건</td><td>${note('consist', D.consist.note)}</td></tr>
    <tr><td><b>U3 글자 겹침·가림</b><div class="muted">모든 화면 사진에서 찾은 곳 · 초록 0 · 노랑 ≤2</div></td><td><input type="number" data-n="overlap.v" value="${D.overlap.v}" style="width:56px"> 곳</td><td>${note('overlap', D.overlap.note)}</td></tr>
    <tr><td><b>K2 코드 점검</b><div class="muted">문법 검사 실패·콘솔 오류·깨진 경로 · 초록 0 · 노랑 ≤2${probeHint()}</div></td><td><input type="number" data-n="codeCheck.v" value="${D.codeCheck.v}" style="width:56px"> 건</td><td>${note('codeCheck', D.codeCheck.note)}</td></tr>
    <tr><td><b>K4 자동 시험 통과</b><div class="muted">자동 시험 스크립트 통과율 · 초록 100% · 노랑 90%+</div></td><td><input type="number" data-n="autoTest.v" value="${D.autoTest.v}" style="width:56px"> %</td><td>${note('autoTest', D.autoTest.note)}</td></tr>
    <tr><td><b>K5 직접 입력</b><div class="muted">폰에서 잰 첫 화면까지 초(연구실 값보다 먼저 씀)</div></td><td><input type="number" step="0.1" data-n="load.v" value="${D.load.v}" style="width:64px"> 초</td><td>${note('load', D.load.note)}</td></tr>
    <tr><td><b>C3 큰 목표 도달 비율</b><div class="muted">sim_daily.py 300회 중앙값 · 초록 40~80%</div></td><td><input type="number" data-n="econ.v" value="${D.econ.v}" style="width:56px"> %</td><td>${note('econ', D.econ.note)}</td></tr>
    <tr><td><b>G1 직접 입력</b><div class="muted">연구실에 아이템꾼이 없을 때만 (예: sim_game.mjs)</div></td><td><input type="number" step="0.01" data-n="item.v" value="${D.item.v}" style="width:64px"> 배</td><td>${note('item', D.item.note)}</td></tr>
    </table></div>
  <div class="row">
    <div class="card" style="flex:1;min-width:340px"><h2>G2 아이 보호 (3항목)</h2>${checks('kids', KIDS, D.kids.c, D.kids.done)}${note('kids', D.kids.note)}</div>
    <div class="card" style="flex:1;min-width:340px"><h2>G3 다크패턴 (8항목)</h2><p class="muted">전자상거래법 제21조의2 여섯 유형과 아이용 두 항목. 하나라도 '미확인'이면 미측정입니다.</p>
      ${DARK.map((t, i) => `<div style="margin:3px 0"><select data-dark="${i}">${[['todo', '미확인'], ['ok', '문제 없음'], ['bad', '문제 있음']].map(([v, l]) => `<option value="${v}" ${(D.dark.s[i] || 'todo') === v ? 'selected' : ''}>${l}</option>`).join('')}</select> ${esc(t)}</div>`).join('')}${note('dark', D.dark.note)}</div>
  </div>
  <div class="row">
    <div class="card" style="flex:1;min-width:340px"><h2>N2 그 편·그 게임만의 요소 (5칸)</h2><p class="muted">앞 편 재사용이나 색만 바꾼 것은 체크하지 않습니다.</p>${checks('unique', UNIQUE, D.unique.c, D.unique.done)}${note('unique', D.unique.note)}</div>
    <div class="card" style="flex:1;min-width:340px"><h2>U2 화면 규칙 지키기 (6항목)</h2><p class="muted">「흥부야 부자되자」 HCI 정리안(제작지침 19-15). 다른 게임은 그 게임의 화면 규칙으로 읽습니다.</p>${checks('uiRules', UIRULES, D.uiRules.c, D.uiRules.done)}${note('uiRules', D.uiRules.note)}</div>
  </div>
  <div class="row">
    <div class="card" style="flex:1;min-width:340px"><h2>U4 사용성 점검 10항목</h2><p class="muted">Pinelle 외(2008) 게임 사용성 휴리스틱. 화면 확인 사진을 보며 체크합니다.</p>${checks('pinelle', PINELLE, D.pinelle.c, D.pinelle.done)}${note('pinelle', D.pinelle.note)}</div>
    <div class="card" style="flex:1;min-width:340px"><h2>U5 접근성·포용성 6항목</h2>${checks('access', ACCESS, D.access.c, D.access.done)}${note('access', D.access.note)}</div>
  </div>
  <div class="card"><h2>관문 9개 — 점수가 아니라 통과·불통과</h2>
    <p class="muted">하나라도 '문제 있음'이면 점수와 상관없이 출시하지 않습니다. 베타 단계부터 '미확인'은 할 일로 올라옵니다. 법률 자문이 아니라 점검 목록이니, 출시 전에 등급분류 기관 안내와 전문가 검토로 확인하세요.</p>
    <table><tr><th>관문</th><th>무엇을 보나</th><th>근거 규정</th><th>상태</th><th>근거 메모</th></tr>
    ${GATES.map(g => { const x = d.gates[g.id] || {}; return `<tr><td><b>${g.id} ${g.name}</b></td><td>${esc(g.what)}</td><td class="muted">${esc(g.law)}</td><td><select data-gate="${g.id}">${Object.entries(GATE_ST).map(([v, l]) => `<option value="${v}" ${(x.s || 'todo') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></td><td><input type="text" data-gnote="${g.id}" value="${esc(x.note || '')}" size="28"></td></tr>`; }).join('')}</table></div>`;
  bindBar();
  const setPath = (o, p, v) => { const k = p.split('.'); o[k[0]][k[1]] = v; };
  document.querySelectorAll('#check [data-n]').forEach(el => el.onchange = () => put(d => setPath(d.design, el.dataset.n, el.value)));
  document.querySelectorAll('#check [data-note]').forEach(el => el.onchange = () => put(d => d.design[el.dataset.note].note = el.value));
  document.querySelectorAll('#check [data-v]').forEach(el => el.onchange = () => put(d => d.design[el.dataset.v].v = el.value));
  document.querySelectorAll('#check [data-c]').forEach(el => el.onchange = () => put(d => { const a = new Set(d.design[el.dataset.c].c); el.checked ? a.add(+el.value) : a.delete(+el.value); d.design[el.dataset.c].c = [...a].sort((x, y) => x - y); }));
  document.querySelectorAll('#check [data-done]').forEach(el => el.onchange = () => put(d => d.design[el.dataset.done].done = el.checked));
  document.querySelectorAll('#check [data-dark]').forEach(el => el.onchange = () => put(d => d.design.dark.s[el.dataset.dark] = el.value));
  document.querySelectorAll('#check [data-gate]').forEach(el => el.onchange = () => put(d => { d.gates[el.dataset.gate] = d.gates[el.dataset.gate] || {}; d.gates[el.dataset.gate].s = el.value; }));
  document.querySelectorAll('#check [data-gnote]').forEach(el => el.onchange = () => put(d => { d.gates[el.dataset.gnote] = d.gates[el.dataset.gnote] || {}; d.gates[el.dataset.gnote].note = el.value; }));
}

// ───────── ⑦ 종합 (v2) ─────────
function svgAreas(areas) {
  const W = 560, rowH = 26, L = 120, H = areas.length * rowH + 10, sc = (W - L - 60) / Math.max(...areas.map(a => a.w));
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%">`;
  areas.forEach((a, i) => { const y = 5 + i * rowH; let x = L;
    s += `<text x="${L - 6}" y="${y + 16}" font-size="12.5" text-anchor="end">${a.a} ${a.name}</text>`;
    [[a.got, '#2f8a3a', '얻음'], [a.lost, '#c0392b', '잃음'], [a.un, '#d9cfbd', '미측정'], [a.pl || 0, '#a9cbe0', '안 만듦']].forEach(([v, col, l]) => { if (v > 0) { s += `<rect x="${x}" y="${y + 4}" width="${v * sc}" height="16" fill="${col}"><title>${l} ${fmt(v, 1)}점</title></rect>`; x += v * sc; } });
    s += `<text x="${x + 6}" y="${y + 16}" font-size="12" fill="#7a6650">${fmt(a.got, 1)}/${a.w}</text>`; });
  return s + '</svg>';
}
function svgHist(h0, track) {
  const h = h0.filter(p => (p.track || 'rel') === track);
  if (h.length < 2) return '<div class="muted">기록을 두 번 이상 남기면 점수 변화가 선으로 보입니다.</div>';
  const W = 560, H = 200, L = 34, B = 26, X = i => L + i / (h.length - 1) * (W - L - 14), Y = v => H - B - v / 100 * (H - B - 10);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%"><line x1="${L}" x2="${W - 10}" y1="${Y(85)}" y2="${Y(85)}" stroke="#2f8a3a" stroke-dasharray="5 4"/><text x="${L - 4}" y="${Y(85) + 4}" font-size="11" text-anchor="end" fill="#2f8a3a">85</text>`;
  [['total', '#c0392b', '점수'], ['cover', '#3b6ea8', '측정 범위']].forEach(([k, col]) => { s += `<polyline fill="none" stroke="${col}" stroke-width="2.5" points="${h.map((p, i) => `${X(i)},${Y(p[k])}`).join(' ')}"/>`; h.forEach((p, i) => s += `<circle cx="${X(i)}" cy="${Y(p[k])}" r="3.5" fill="${col}"><title>${p.date.slice(0, 10)} ${k === 'total' ? '점수' : '측정 범위'} ${p[k]}</title></circle>`); });
  h.forEach((p, i) => { if (i === 0 || i === h.length - 1) s += `<text x="${X(i)}" y="${H - 8}" font-size="11" text-anchor="${i ? 'end' : 'start'}" fill="#7a6650">${p.date.slice(5, 10)} ${esc(p.stage || '')}</text>`; });
  return s + `<text x="${W - 12}" y="14" font-size="11" text-anchor="end"><tspan fill="#c0392b">● 점수</tspan> <tspan fill="#3b6ea8">● 측정 범위</tspan></text></svg>`;
}
function renderSum() {
  const d = st(), R = computeV2(d, curExp), si = stageIdx(d.stage), acts = nextActions(R, d.stage);
  const stageRows = STAGES.map((s, i) => { const items = R.rows.filter(r => r.c.stage === s.id); const meas = items.filter(r => r.j !== 'n').length; const red = items.filter(r => r.j === 'r').length;
    const small = items.some(r => r.small);
    const ok = i < 4 ? items.length > 0 && meas === items.length && !red && !small : i === 4 ? R.status === '출시 후보' : (d.ops || []).length > 0;
    return { s, items, meas, red, small, ok, cur: i === si }; });
  $('#sum').innerHTML = epBar('sum') + condCard(curEp) + `
  <div class="card"><div class="score">
    <div class="big">${R.total}<small> / 100</small></div>
    <div><span class="grade" style="background:${R.color}">${R.status}</span>
      <div style="margin-top:8px"><b>${TRACKS[R.track]}</b> · 측정 범위 <b>${R.cover}</b> / ${100 - R.plannedW}${R.plannedW ? ` (안 만든 기능 ${R.plannedW}점어치 제외)` : ''} · 빨강 ${R.reds.length} · 노랑 ${R.yellows.length}${R.dev ? '' : ` · 관문 문제 ${R.gateBad.length} · 관문 미확인 ${R.gateTodo.length}`}</div>
      <div class="muted">척도 ${SCALE_VERSION} · ${R.dev ? '개발 중 평가: 사람 기준은 넣지 않고, 아직 안 만든 기능은 \'안 만듦\'으로 표시해 점수에서 뺍니다. 출시 판정은 하지 않습니다.' : '개발 완료 평가: 사람 시험·관문까지 넣어 출시를 판정합니다. 측정 범위 90 미만, 사람 기준 빈칸, 관문 미확인 중 하나라도 있으면 \'출시 판정 보류\'입니다.'} ${R.done98 ? '<b style="color:#2f8a3a">98점 완성 조건 충족</b>' : ''}${R.dev && R.gateBad.length ? ` <b style="color:#c0392b">관문 문제 ${R.gateBad.length}개 — 개발 중에도 먼저 고치세요.</b>` : ''}</div></div>
  </div></div>
  <div class="card"><h2>개발 단계 — 지금 ${d.stage} ${STAGES[si].name}</h2>
    <table><tr><th>단계</th><th>하는 일</th><th>재는 방법</th><th class="num">이 단계 기준</th><th>상태</th></tr>
    ${stageRows.map(x => `<tr style="${x.cur ? 'background:#fff3dc' : ''}"><td><b>${x.s.id} ${x.s.name}</b></td><td>${x.s.desc}</td><td class="muted">${x.s.how}</td><td class="num">${x.items.length ? `${x.meas}/${x.items.length} 잼${x.red ? ` · 빨강 ${x.red}` : ''}${x.small ? ' · 표본 적음' : ''}` : ''}</td><td>${x.ok ? '✅ 통과' : x.cur ? '▶ 진행 중' : stageIdx(x.s.id) < si ? '⚠ 남은 것 있음' : ''}</td></tr>`).join('')}</table>
    <p class="muted">단계는 아강님이 정합니다. 앞 단계에 남은 것이 있으면 아래 '수정·보완 목록'에 먼저 올라옵니다. 개발 중(S0~S2)에는 사람 기준이 없고, S3부터 개발 완료 평가로 바뀝니다.</p></div>
  <div class="card"><h2>수정·보완 목록 (${acts.length})</h2>
    ${acts.length ? ['고칠 것', '아직 안 잰 것', '보완할 것', '안 만든 것 (계획)'].map(g => { const A = acts.filter(a => a.grp === g); return A.length ? `<h3 style="margin:12px 0 4px">${g} (${A.length})</h3><ol>${A.slice(0, 10).map(a => `<li style="margin:5px 0"><b>${esc(a.t)}</b><div class="muted">${esc(a.how)}</div></li>`).join('')}</ol>` : ''; }).join('') : '<div class="muted">이 단계까지 할 일이 없습니다. 다음 단계로 넘어가세요.</div>'}</div>
  <div class="charts">
    <div class="card"><h2>영역별 점수</h2>${svgAreas(R.areas)}<p class="muted">초록 얻음 · 빨강 잃음 · 회색 미측정 · 하늘색 안 만듦(계획)</p></div>
    <div class="card"><h2>점수 변화</h2>${svgHist(d.hist || [], R.track)}<p class="muted">${TRACKS[R.track]} 기록만 이어 그립니다.</p><div class="row" style="margin-top:8px"><button class="btn small" id="v2snap">지금 점수를 기록에 남기기</button></div></div>
  </div>
  <div class="card" style="margin-top:16px"><h2>${TRACKS[R.track]} 기준 ${R.rows.length}개</h2>
    <div class="row" style="margin-bottom:8px">영역 <select id="fArea"><option value="">전체</option>${Object.entries(AREAS).map(([k, v]) => `<option value="${k}">${k} ${v}</option>`).join('')}</select> 신호 <select id="fLight"><option value="">전체</option><option value="r">빨강</option><option value="y">노랑</option><option value="g">초록</option><option value="n">미측정</option><option value="p">안 만듦</option></select></div>
    <table id="v2tbl"><tr><th></th>${R.dev ? '<th>안 만듦</th>' : ''}<th>번호</th><th>기준</th><th class="num">배점</th><th>측정</th><th>단계</th><th class="num">값</th><th>합격선</th><th>근거</th></tr>
    ${R.rows.map(r => `<tr data-a="${r.c.area}" data-l="${r.j}"><td><span class="light" style="background:${r.j === 'p' ? '#a9cbe0' : LIGHT[r.j]}"></span></td>${R.dev ? `<td><input type="checkbox" data-plan="${r.c.id}" ${d.planned[r.c.id] ? 'checked' : ''} title="아직 안 만든 기능이면 켭니다"></td>` : ''}<td>${r.c.id}</td><td><b>${r.c.name}</b><div class="muted">${esc(r.c.why)}</div></td><td class="num">${r.c.w}</td><td>${METHOD[r.c.method]}</td><td>${r.c.stage}</td><td class="num">${showVal(r.c, r.v)} ${r.c.unit}${r.small ? `<div class="muted">${r.c.method === 'human' ? '사람 수 적음' : '판 수 적음'}</div>` : ''}</td><td class="muted">${goalV2(r.c)}</td><td class="muted">${esc(r.evid || '')}</td></tr>`).join('')}</table></div>
  <div class="card"><h2>관문</h2><div>${R.gateRows.map(x => `<span style="display:inline-block;margin:4px 12px 4px 0">${x.s === 'ok' ? '✅' : x.s === 'na' ? '➖' : x.s === 'bad' ? '⛔' : '⬜'} ${x.g.id} ${x.g.name} <span class="muted">${GATE_ST[x.s]}</span></span>`).join('')}</div></div>
  <div class="card"><h2>운영 기록 (출시 뒤, 점수에는 안 넣음)</h2>
    <p class="muted">비교 기준(2025년 모바일, GameAnalytics): D1 중앙값 약 22% · 상위 10% 약 40% / D7 약 4% · 12% / D30 약 0.7% · 4%.</p>
    <div class="row"><input type="date" id="oDate"> D1 <input type="number" id="oD1" style="width:60px">% D7 <input type="number" id="oD7" style="width:60px">% D30 <input type="number" id="oD30" style="width:60px">% 평점 <input type="number" step="0.1" id="oRate" style="width:60px"> <input type="text" id="oNote" size="24" placeholder="메모"><button class="btn small" id="oAdd">더하기</button></div>
    ${(d.ops || []).length ? `<table style="margin-top:8px"><tr><th>날짜</th><th class="num">D1</th><th class="num">D7</th><th class="num">D30</th><th class="num">평점</th><th>메모</th></tr>${d.ops.map(o => `<tr><td>${esc(o.date)}</td><td class="num">${o.d1}</td><td class="num">${o.d7}</td><td class="num">${o.d30}</td><td class="num">${o.rate}</td><td>${esc(o.note || '')}</td></tr>`).join('')}</table>` : ''}</div>
  <div class="card"><h2>보고서 저장·보내기</h2>
    <div class="row"><button class="btn small" id="v2md">MD로 저장</button><button class="btn small" id="v2json">JSON으로 저장 (대시보드·스킬용)</button><button class="btn small" id="v2send">Claude에게 보내기</button><button class="btn small gray" id="v2copy">MD 복사</button>
      <label class="btn small gray" style="display:inline-block">편 자료 불러오기<input type="file" id="v2imp" accept=".json" hidden></label></div>
    <p class="muted">JSON에는 기준별 값·근거, 관문, 사람 시험, 점검표가 모두 들어갑니다. 다른 컴퓨터에서 '편 자료 불러오기'로 이어서 쓸 수 있습니다.</p></div>`;
  bindBar();
  const filt = () => { const a = $('#fArea').value, l = $('#fLight').value; document.querySelectorAll('#v2tbl tr[data-a]').forEach(tr => tr.style.display = (!a || tr.dataset.a === a) && (!l || tr.dataset.l === l) ? '' : 'none'); };
  $('#fArea').onchange = filt; $('#fLight').onchange = filt;
  document.querySelectorAll('[data-plan]').forEach(el => el.onchange = () => { put(dd => { dd.planned[el.dataset.plan] = el.checked; }); renderSum(); });
  $('#v2snap').onclick = () => { put(dd => { dd.hist = dd.hist || []; dd.hist.push({ date: new Date().toISOString(), total: R.total, cover: R.cover, stage: dd.stage, status: R.status, track: R.track, lights: lightsOf(R) }); }); F.say('기록을 남겼습니다.'); renderSum(); };
  $('#oAdd').onclick = () => { const o = { date: $('#oDate').value || new Date().toISOString().slice(0, 10), d1: $('#oD1').value, d7: $('#oD7').value, d30: $('#oD30').value, rate: $('#oRate').value, note: $('#oNote').value }; put(dd => { dd.ops = dd.ops || []; dd.ops.push(o); }); renderSum(); };
  const name = ext => `재미연구소v2_${curEp}_${new Date().toLocaleDateString('sv')}.${ext}`;
  $('#v2md').onclick = () => F.saveFile(name('md'), toMd(d, R), 'text/markdown');
  $('#v2json').onclick = () => F.saveFile(name('json'), JSON.stringify(toJson(d, R), null, 1), 'application/json');
  $('#v2copy').onclick = () => F.copyText(toMd(d, R));
  $('#v2send').onclick = async () => { const DB = F.getDB(); if (!DB) return F.say('Claude 보관함은 claude.ai 안에서 열었을 때만 씁니다. JSON으로 저장하세요.');
    try { await DB.collection('v2reports').doc(curEp + '_' + Date.now()).set({ ...toJson(d, R), md: toMd(d, R) }); F.say('Claude 보관함에 보냈습니다. 대화창에서 "재미연구소 v2 보고서 확인해 줘"라고 하세요.'); } catch (e) { F.say('보내지 못했습니다: ' + (e && e.message || e)); } };
  $('#v2imp').onchange = async e => { try { const j = JSON.parse(await e.target.files[0].text()); if (!j.state) throw 0; save(j.episode || curEp, j.state); curEp = j.episode || curEp; F.say('불러왔습니다.'); renderAll(); } catch (err) { F.say('읽을 수 없는 파일입니다.'); } };
}
function goalV2(c) {
  if (c.src === 'theme') return '초록 일치 · 노랑 어긋남 1곳';
  if (c.src === 'learnIn') return '초록 판 안 · 노랑 카드·문서';
  if (c.src === 'novelty') return '초록 조건 4+·음악 2+ · 노랑 조건 4+';
  if (c.src === 'kids') return '초록 3/3 · 노랑 2/3';
  return F.goalText(c) + (c.cond ? ` · 절기 조건(기본 ${F.goalText({ ...c, g: c.base.g, y: c.base.y })})` : '');
}
function toJson(d, R) {
  return { scale: SCALE_VERSION, track: R.track, trackName: TRACKS[R.track], plannedWeight: R.plannedW, game: d.game, episode: curEp, date: new Date().toISOString(), stage: d.stage, total: R.total, cover: R.cover, status: R.status, done98: R.done98,
    experiment: curExp ? { id: curExp.id, date: curExp.date, runs: curExp.runs.length, memo: curExp.memo || '' } : null,
    criteria: R.rows.map(r => ({ id: r.c.id, area: r.c.area, areaName: AREAS[r.c.area], name: r.c.name, weight: r.c.w, planned: r.j === 'p', method: METHOD[r.c.method], stage: r.c.stage, value: typeof r.v === 'number' ? (Number.isFinite(r.v) ? Math.round(r.v * 100) / 100 : null) : (r.v || null), shown: showVal(r.c, r.v), light: r.j, goal: goalV2(r.c), evidence: r.evid || '', fix: r.c.fix })),
    areas: R.areas, gates: R.gateRows.map(x => ({ id: x.g.id, name: x.g.name, status: GATE_ST[x.s], note: x.note })),
    history: d.hist || [], ops: d.ops || [], state: d };
}
function toMd(d, R) {
  const LM = { g: '🟢', y: '🟡', r: '🔴', n: '⚪' }, L = [];
  const ep = F.EPISODES.find(e => e.id === curEp);
  L.push(`# 재미연구소 ${SCALE_VERSION} ${TRACKS[R.track]} — ${d.game} ${ep ? ep.title : curEp}`, '', `- 날짜: ${new Date().toLocaleString('ko-KR')}`, `- 개발 단계: ${d.stage} ${STAGES[stageIdx(d.stage)].name}`,
    `- 연구실 실험: ${curExp ? `${new Date(curExp.date).toLocaleString('ko-KR')} · ${curExp.runs.length}판${curExp.memo ? ' · ' + curExp.memo : ''}` : '쓰지 않음'}`, `- 사람 시험: ${R.hv.n}명`, '',
    `## ${TRACKS[R.track]} — ${R.total}점 · 측정 범위 ${R.cover}/${100 - R.plannedW} · ${R.status}`, '', `빨강 ${R.reds.length} · 노랑 ${R.yellows.length} · 관문 문제 ${R.gateBad.length} · 관문 미확인 ${R.gateTodo.length}${R.done98 ? ' · 98점 완성 조건 충족' : ''}`, '',
    '## 수정·보완 목록', '', ...['고칠 것', '아직 안 잰 것', '보완할 것', '안 만든 것 (계획)'].flatMap(g => { const A = nextActions(R, d.stage).filter(a => a.grp === g); return A.length ? [`### ${g}`, ...A.map((a, i) => `${i + 1}. ${a.t} — ${a.how}`), ''] : []; }),
    '## 영역별', '', '| 영역 | 배점 | 얻음 | 잃음 | 미측정 | 안 만듦 |', '|---|---:|---:|---:|---:|---:|', ...R.areas.map(a => `| ${a.a} ${a.name} | ${a.w} | ${fmt(a.got, 1)} | ${fmt(a.lost, 1)} | ${fmt(a.un, 1)} | ${fmt(a.pl || 0, 1)} |`), '',
    `## 기준 ${R.rows.length}개`, '', '| 신호 | 번호 | 기준 | 배점 | 측정 | 단계 | 값 | 합격선 | 근거 |', '|---|---|---|---:|---|---|---|---|---|',
    ...R.rows.map(r => `| ${r.j === 'p' ? '🔵' : LM[r.j]} | ${r.c.id} | ${r.c.name} | ${r.c.w} | ${METHOD[r.c.method]} | ${r.c.stage} | ${showVal(r.c, r.v)} ${r.c.unit} | ${goalV2(r.c)} | ${(r.evid || '').replace(/\|/g, '/')} |`), '',
    '## 관문', '', '| 관문 | 상태 | 근거 |', '|---|---|---|', ...R.gateRows.map(x => `| ${x.g.id} ${x.g.name} | ${GATE_ST[x.s]} | ${(x.note || '').replace(/\|/g, '/')} |`), '',
    '---', '시뮬 점수만 높을 때 "재미있다"고 단정하지 않습니다. 믿는 순서는 사람 > 시뮬 > 설계입니다.');
  return L.join('\n');
}


// ───────── ⑧ 분석 그래프 — 어디를 먼저 고칠지 한눈에 ─────────
// 부족 정도: 초록 0 · 노랑 0~0.5 · 빨강 0.5~1 (합격선에서 얼마나 떨어졌나). 우선순위 = 배점 × 부족 정도.
const CATEG = ['theme', 'learnIn', 'novelty', 'kids'];
export function severity(c, v, j) {
  if (j === 'n' || j === 'p') return null;
  if (CATEG.includes(c.src) || !Number.isFinite(v)) return { g: 0, y: 0.5, r: 1 }[j] ?? null;
  const part = (d, e) => d <= 0 ? 0 : d <= e ? 0.5 * d / e : Math.min(1, 0.5 + 0.5 * (d - e) / e);
  if (c.better === 'high') return part(c.g - v, Math.max(Math.abs(c.g - c.y), 1e-6));
  if (c.better === 'low') return part(v - c.g, Math.max(Math.abs(c.y - c.g), 1e-6));
  if (c.better === 'band') {
    if (v >= c.g[0] && v <= c.g[1]) return 0;
    return v < c.g[0] ? part(c.g[0] - v, Math.max(c.g[0] - c.y[0], 1e-6)) : part(v - c.g[1], Math.max(c.y[1] - c.g[1], 1e-6));
  }
  return { g: 0, y: 0.5, r: 1 }[j] ?? null;
}
const LCOL = { g: '#2f8a3a', y: '#d79b00', r: '#c0392b', n: '#c9bfae', p: '#a9cbe0' };
function svgPriority(rows) {
  const W = 600, H = 390, L = 54, B = 44, T = 30, R = 14, X = w => L + (w - 0.5) / 6 * (W - L - R), Y = s => T + (1 - s) * (H - T - B);
  const pts = rows.map(r => ({ r, s: severity(r.c, r.v, r.j) })).filter(p => p.s != null);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="우선순위 지도">`;
  s += `<rect x="${X(3.5)}" y="${T}" width="${W - R - X(3.5)}" height="${Y(0.5) - T}" fill="#c0392b" opacity=".07"/>`;
  s += `<line x1="${L}" x2="${W - R}" y1="${Y(0.5)}" y2="${Y(0.5)}" stroke="#bfae92" stroke-dasharray="4 4"/><line x1="${X(3.5)}" x2="${X(3.5)}" y1="${T}" y2="${H - B}" stroke="#bfae92" stroke-dasharray="4 4"/>`;
  s += `<text x="${W - R - 6}" y="${T - 12}" text-anchor="end" font-size="13" fill="#c0392b" font-weight="700">먼저 고칠 것</text><text x="${L + 6}" y="${T - 12}" font-size="13" fill="#d79b00" font-weight="700">작지만 고칠 것</text><text x="${W - R - 6}" y="${H - B - 8}" text-anchor="end" font-size="12" fill="#2f8a3a">배점 큰데 괜찮음 — 지키기</text><text x="${L + 6}" y="${H - B - 8}" font-size="12" fill="#7a6650">괜찮음</text>`;
  for (let w = 1; w <= 6; w++) s += `<text x="${X(w)}" y="${H - B + 16}" font-size="11" text-anchor="middle" fill="#7a6650">${w}</text>`;
  s += `<text x="${(L + W - R) / 2}" y="${H - 6}" font-size="12" text-anchor="middle" fill="#7a6650">배점 (클수록 점수에 큼)</text><text transform="translate(14 ${(T + H - B) / 2}) rotate(-90)" font-size="12" text-anchor="middle" fill="#7a6650">부족 정도 (위로 갈수록 합격선에서 멂)</text>`;
  [0, 0.5, 1].forEach(v => s += `<text x="${L - 6}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="#7a6650">${v === 0 ? '초록' : v === 0.5 ? '노랑' : '빨강'}</text>`);
  const seen = {};
  for (const p of pts) {
    const k = p.r.c.w + ':' + Math.round(p.s * 20); seen[k] = (seen[k] || 0) + 1; const n = seen[k] - 1, dx = Math.ceil(n / 2) * 22 * (n % 2 ? -1 : 1);
    const x = X(p.r.c.w) + dx, y = Y(p.s), big = p.s > 0;
    s += `<g><circle cx="${x}" cy="${y}" r="${big ? 9 : 6}" fill="${LCOL[p.r.j]}" opacity="${big ? 0.9 : 0.45}"><title>${p.r.c.id} ${esc(p.r.c.name)} · 지금 ${showVal(p.r.c, p.r.v)} ${p.r.c.unit} · ${goalV2(p.r.c)}</title></circle>${big ? `<text x="${x}" y="${y - 12}" font-size="11.5" text-anchor="middle" font-weight="700" fill="#2f2218">${p.r.c.id}</text>` : ''}</g>`;
  }
  return s + '</svg>';
}
function svgGapBars(rows) {
  const items = rows.map(r => ({ r, s: severity(r.c, r.v, r.j) })).filter(p => p.s > 0).sort((a, b) => b.r.c.w * b.s - a.r.c.w * a.s || b.s - a.s);
  if (!items.length) return '<div class="muted">잰 기준이 모두 초록입니다.</div>';
  const W = 600, rowH = 30, L = 210, H = items.length * rowH + 8, sc = W - L - 150;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="합격선까지 거리">`;
  items.forEach((p, i) => { const y = 4 + i * rowH, w = Math.max(3, p.s * sc);
    s += `<text x="${L - 8}" y="${y + 18}" font-size="12.5" text-anchor="end" fill="#2f2218"><tspan font-weight="700">${p.r.c.id}</tspan> ${esc(p.r.c.name.length > 13 ? p.r.c.name.slice(0, 12) + '…' : p.r.c.name)}</text>`;
    s += `<rect x="${L}" y="${y + 5}" width="${sc}" height="18" rx="4" fill="#f1e8d6"/><line x1="${L + sc / 2}" x2="${L + sc / 2}" y1="${y + 3}" y2="${y + 25}" stroke="#d79b00" stroke-dasharray="2 3"/>`;
    s += `<rect x="${L}" y="${y + 5}" width="${w}" height="18" rx="4" fill="${LCOL[p.r.j]}"><title>${esc(p.r.c.fix)}</title></rect>`;
    s += `<text x="${L + sc + 8}" y="${y + 18}" font-size="12" fill="#7a6650">${showVal(p.r.c, p.r.v)}${p.r.c.unit ? ' ' + p.r.c.unit : ''} · 배점 ${p.r.c.w}</text>`; });
  return s + '</svg>';
}
function svgRadar(areas) {
  const A = areas.filter(a => a.w - (a.pl || 0) > 0); if (A.length < 3) return '<div class="muted">영역이 셋 이상 있어야 그립니다.</div>';
  const W = 420, H = 380, cx = W / 2, cy = 190, Rr = 140, n = A.length, ang = i => -Math.PI / 2 + i * 2 * Math.PI / n, P = (i, f) => [cx + Math.cos(ang(i)) * Rr * f, cy + Math.sin(ang(i)) * Rr * f];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="영역별 달성률">`;
  [0.25, 0.5, 0.75, 1].forEach(f => s += `<polygon points="${A.map((_, i) => P(i, f).join(',')).join(' ')}" fill="none" stroke="#e6d7bd"/>`);
  const ach = A.map(a => { const m = a.w - a.un - (a.pl || 0); return m > 0 ? a.got / m : 0; }), cov = A.map(a => (a.w - a.un - (a.pl || 0)) / (a.w - (a.pl || 0)));
  s += `<polygon points="${cov.map((f, i) => P(i, f).join(',')).join(' ')}" fill="none" stroke="#3b6ea8" stroke-width="2" stroke-dasharray="5 4"/>`;
  s += `<polygon points="${ach.map((f, i) => P(i, f).join(',')).join(' ')}" fill="#2f8a3a" fill-opacity=".22" stroke="#2f8a3a" stroke-width="2.5"/>`;
  A.forEach((a, i) => { const [x, y] = P(i, 1.17); s += `<text x="${x}" y="${y}" font-size="12" text-anchor="middle" fill="#2f2218"><tspan font-weight="700">${a.a}</tspan> ${a.name}</text><text x="${x}" y="${y + 14}" font-size="11" text-anchor="middle" fill="${ach[i] >= 0.85 ? '#2f8a3a' : ach[i] >= 0.6 ? '#d79b00' : '#c0392b'}">${Math.round(ach[i] * 100)}%</text>`; });
  return s + `<text x="${W - 8}" y="${H - 8}" font-size="11" text-anchor="end"><tspan fill="#2f8a3a">■ 잰 것 중 얻은 비율</tspan>  <tspan fill="#3b6ea8">┅ 잰 비율</tspan></text></svg>`;
}
function gridHtml(rows) {
  const by = {}; rows.forEach(r => (by[r.c.area] = by[r.c.area] || []).push(r));
  return `<table class="lgrid">${Object.keys(AREAS).filter(a => by[a]).map(a => `<tr><th>${a} ${AREAS[a]}</th><td>${by[a].map(r => `<span class="cell" style="background:${LCOL[r.j]}" title="${r.c.id} ${esc(r.c.name)} · ${r.j === 'p' ? '안 만듦' : r.j === 'n' ? '미측정' : showVal(r.c, r.v) + ' ' + r.c.unit} · ${goalV2(r.c)}">${r.c.id}</span>`).join('')}</td></tr>`).join('')}</table>`;
}
function svgSpark(c, pts) {
  const W = 260, H = 70, L = 6, R = 6, T = 8, B = 16;
  const vals = pts.map(p => p.v).filter(Number.isFinite); if (!vals.length) return '';
  const th = c.better === 'band' ? [...c.g, ...c.y] : [c.g, c.y];
  let lo = Math.min(...vals, ...th), hi = Math.max(...vals, ...th); if (hi - lo < 1e-9) { hi += 1; lo -= 1; } const pad = (hi - lo) * 0.08; lo -= pad; hi += pad;
  const X = i => L + (pts.length < 2 ? (W - L - R) / 2 : i / (pts.length - 1) * (W - L - R)), Y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%">`;
  const band = c.better === 'high' ? [c.g, hi] : c.better === 'low' ? [lo, c.g] : c.g;
  s += `<rect x="${L}" y="${Y(band[1])}" width="${W - L - R}" height="${Math.max(1, Y(band[0]) - Y(band[1]))}" fill="#2f8a3a" opacity=".12"/>`;
  s += `<polyline fill="none" stroke="#2f2218" stroke-width="1.8" points="${pts.map((p, i) => Number.isFinite(p.v) ? `${X(i)},${Y(p.v)}` : '').filter(Boolean).join(' ')}"/>`;
  pts.forEach((p, i) => { if (Number.isFinite(p.v)) s += `<circle cx="${X(i)}" cy="${Y(p.v)}" r="3.4" fill="${LCOL[p.j]}"><title>${p.label} · ${fmt(p.v, 2)} ${c.unit}</title></circle>`; });
  const last = pts[pts.length - 1];
  return s + `<text x="${W - R}" y="${H - 3}" font-size="10.5" text-anchor="end" fill="#7a6650">${pts.length}번 실험 · 끝 ${Number.isFinite(last.v) ? fmt(last.v, 2) : '—'}</text></svg>`;
}
function changeList(d, track) {
  const H = (d.hist || []).filter(h => (h.track || 'rel') === track && h.lights);
  if (H.length < 2) return '<div class="muted">기록이 둘 이상 쌓이면(실험할 때마다 저절로 남습니다) 무엇이 좋아지고 나빠졌는지 보여 줍니다.</div>';
  const a = H[H.length - 2], b = H[H.length - 1], rank = { r: 0, y: 1, g: 2 };
  const up = [], down = [];
  const fresh = [];
  for (const id of Object.keys(b.lights)) { const x = a.lights[id], y = b.lights[id]; if (!(x in rank) && y in rank) fresh.push(`${id} ${y === 'g' ? '초록' : y === 'y' ? '노랑' : '빨강'}`); if (x in rank && y in rank && x !== y) (rank[y] > rank[x] ? up : down).push(`${id} ${x === 'g' ? '초록' : x === 'y' ? '노랑' : '빨강'}→${y === 'g' ? '초록' : y === 'y' ? '노랑' : '빨강'}`); }
  return `<div class="muted">${new Date(a.date).toLocaleString('ko-KR')} (${a.total}점) → ${new Date(b.date).toLocaleString('ko-KR')} (${b.total}점)</div>
    <div style="margin-top:6px"><b style="color:#2f8a3a">좋아진 것 ${up.length}</b> ${up.map(esc).join(' · ') || '—'}</div><div><b style="color:#c0392b">나빠진 것 ${down.length}</b> ${down.map(esc).join(' · ') || '—'}</div>${fresh.length ? `<div><b style="color:#2b6cb0">새로 잰 것 ${fresh.length}</b> ${fresh.map(esc).join(' · ')}</div><div class="muted">새로 잰 기준이 있으면 점수가 바뀐 까닭이 개선·악화가 아니라 측정 범위(${a.cover}→${b.cover})일 수 있습니다.</div>` : ''}`;
}
const lightsOf = R => Object.fromEntries(R.rows.map(r => [r.c.id, r.j]));
export function autoSnap(exp) {
  try { const d = load(exp.episode); const R = computeV2(d, exp, exp.episode); d.hist.push({ date: new Date().toISOString(), total: R.total, cover: R.cover, stage: d.stage, status: R.status, track: R.track, lights: lightsOf(R), auto: true, expId: exp.id, memo: exp.memo || '' }); save(exp.episode, d); } catch (e) { console.warn('autoSnap', e); }
}

// ───────── ⑧ 항목별 성적표 (v2.2) ─────────
const VCOL = { g: '#2f8a3a', y: '#d79b00', r: '#c0392b', n: '#9a8f80', p: '#5b8db0' };
const pts = (R, w) => Math.round(w / R.allW * 1000) / 10;
function groupStats(R) {
  return GROUPS.map(g => {
    const rs = R.rows.filter(r => groupOf(r.c) === g); if (!rs.length) return null;
    const w = rs.reduce((s, r) => s + r.c.w, 0), m = rs.filter(r => 'gyr'.includes(r.j)), mw = m.reduce((s, r) => s + r.c.w, 0);
    const got = m.reduce((s, r) => s + (r.j === 'g' ? r.c.w : r.j === 'y' ? r.c.w / 2 : 0), 0);
    return { g, n: rs.length, w, mw, got, pct: mw ? Math.round(got / mw * 100) : null, r: rs.filter(x => x.j === 'r').length, y: rs.filter(x => x.j === 'y').length, ok: rs.filter(x => x.j === 'g').length, un: rs.filter(x => x.j === 'n').length };
  }).filter(Boolean);
}
function groupCards(R) {
  return `<div class="gcards">${groupStats(R).map(x => { const col = x.pct == null ? VCOL.n : x.pct >= 85 ? VCOL.g : x.pct >= 60 ? VCOL.y : VCOL.r;
    return `<div class="gcard" style="border-top:5px solid ${col}"><div class="gname">${esc(x.g)}</div><div class="gpct" style="color:${col}">${x.pct == null ? '—' : x.pct + '점'}</div>
    <div class="gbar"><i style="width:${x.pct || 0}%;background:${col}"></i></div>
    <div class="gcnt">${x.n}항목 · <b style="color:${VCOL.g}">적합 ${x.ok}</b> · <b style="color:${VCOL.y}">보완 ${x.y}</b> · <b style="color:${VCOL.r}">부적합 ${x.r}</b>${x.un ? ` · 미측정 ${x.un}` : ''}</div></div>`; }).join('')}</div>`;
}
function itemTable(R) {
  const order = r => GROUPS.indexOf(groupOf(r.c));
  const rows = [...R.rows].sort((a, b) => order(a) - order(b));
  return `<div style="overflow-x:auto"><table class="itbl"><thead><tr><th>번호</th><th>묶음</th><th>항목 · 무엇을 재나</th><th>지금 값</th><th>합격선</th><th>판정</th><th>점수</th><th>고칠 것 · 근거</th></tr></thead><tbody>
  ${rows.map(r => { const w = pts(R, r.c.w), got = r.j === 'g' ? w : r.j === 'y' ? w / 2 : 0;
    return `<tr><td><b>${r.c.id}</b></td><td>${esc(groupOf(r.c))}</td><td><b>${esc(r.c.name)}</b><div class="muted">${esc(r.c.note || r.c.why || '')}</div></td>
    <td class="num"><b>${showVal(r.c, r.v)}</b> ${r.j === 'n' || r.j === 'p' ? '' : esc(r.c.unit)}</td><td class="muted">${goalV2(r.c)}</td>
    <td><span class="verd" style="background:${VCOL[r.j]}">${VERDICT[r.j]}</span></td>
    <td class="num">${'gyr'.includes(r.j) ? `${Math.round(got * 10) / 10} / ${w}` : `— / ${w}`}</td>
    <td>${r.j === 'g' ? '<span class="muted">유지</span>' : r.j === 'n' ? esc(howTo(r.c)) : r.j === 'p' ? '만들면 잰다' : esc(r.c.fix || '')}${r.evid ? `<div class="muted">${esc(r.evid)}</div>` : ''}</td></tr>`; }).join('')}
  </tbody></table></div>`;
}
function renderViz() {
  const d = st(), R = computeV2(d, curExp);
  const exps = F.store.get().filter(e => e.episode === curEp).slice(0, 8).reverse();
  const simRows = R.rows.filter(r => r.c.method === 'sim');
  const sparks = simRows.map(r => { const pts = exps.map(e => { const v = simValues(e)[r.c.src]; return { v, j: judgeV2(r.c, v, {}), label: new Date(e.date).toLocaleDateString('ko-KR') + (e.memo ? ' ' + e.memo : '') }; }); return { r, html: svgSpark(r.c, pts) }; }).filter(x => x.html);
  const top = R.rows.map(r => ({ r, s: severity(r.c, r.v, r.j) })).filter(p => p.s > 0).sort((a, b) => b.r.c.w * b.s - a.r.c.w * a.s).slice(0, 3);
  $('#viz').innerHTML = epBar('viz') + `
  <div class="card"><h2>한 줄 요약</h2><p style="font-size:17px;margin:4px 0"><b>${TRACKS[R.track]} ${R.total}점</b> (측정 범위 ${R.cover}/${100 - R.plannedW}) · ${esc(R.status)}. ${top.length ? `먼저 고칠 곳은 <b>${top.map(p => `${p.r.c.id} ${esc(p.r.c.name)}`).join(', ')}</b>입니다.` : '잰 기준 중 고칠 곳이 없습니다.'} ${R.rows.filter(r => r.j === 'n').length ? `아직 안 잰 기준 ${R.rows.filter(r => r.j === 'n').length}개.` : ''}</p>
    <p class="muted">연구실 실험: ${curExp ? `${new Date(curExp.date).toLocaleString('ko-KR')} · ${curExp.runs.length}판${curExp.memo ? ' · ' + esc(curExp.memo) : ''}` : '없음'} — ⑦ 종합에서 다른 실험을 고르면 여기도 바뀝니다.</p></div>
  <div class="card"><h2>묶음별 점수 — 사용자가 느끼는 품질</h2><p class="muted">잰 항목만으로 낸 점수(적합 100%·보완 50%·부적합 0). 85점 이상 초록, 60~84 노랑, 60 미만 빨강.</p>${groupCards(R)}</div>
  <div class="card"><h2>항목별 성적표 — ${R.rows.length}항목</h2><p class="muted">적합 ${R.rows.filter(r => r.j === 'g').length} · 보완 ${R.yellows.length} · 부적합 ${R.reds.length} · 미측정 ${R.rows.filter(r => r.j === 'n').length}. 점수는 100점 만점으로 나눈 배점입니다.</p>${itemTable(R)}</div>
  <div class="charts">
    <div class="card"><h2>우선순위 지도</h2>${svgPriority(R.rows)}<p class="muted">오른쪽 위(배점이 크고 합격선에서 먼 것)부터 고칩니다. 점에 마우스를 올리면 지금 값과 합격선이 보입니다.</p></div>
    <div class="card"><h2>합격선까지 거리 — 고칠 순서</h2>${svgGapBars(R.rows)}<p class="muted">막대가 길수록 합격선(초록)에서 멉니다. 점선은 노랑 경계. 막대에 마우스를 올리면 고치는 법이 보입니다.</p></div>
    <div class="card"><h2>영역별 달성률</h2>${svgRadar(R.areas)}<p class="muted">초록 면적이 작은 꼭짓점이 약한 영역, 파란 점선이 안쪽으로 들어간 꼭짓점은 아직 덜 잰 영역입니다.</p></div>
    <div class="card"><h2>신호등 격자</h2>${gridHtml(R.rows)}<p class="muted">초록 · 노랑 · 빨강 · 회색 미측정 · 하늘색 안 만듦. 칸에 마우스를 올리면 값이 보입니다.</p>
      <h3 style="margin-top:14px">지난 기록과 비교</h3>${changeList(d, R.track)}</div>
  </div>
  <div class="card" style="margin-top:16px"><h2>시뮬 기준 추세 (이 편의 최근 실험 ${exps.length}번)</h2>
    ${exps.length ? `<div class="sparks">${sparks.map(x => `<div class="spark"><div><b>${x.r.c.id}</b> ${esc(x.r.c.name)} <span class="muted">${goalV2(x.r.c)}</span></div>${x.html}</div>`).join('')}</div><p class="muted">연한 초록 띠가 합격 구간입니다. 고친 뒤 점이 띠 안으로 들어오면 효과가 있는 것입니다.</p>` : '<div class="muted">이 편의 실험이 없습니다. ① 실험하기를 먼저 하세요.</div>'}</div>`;
  bindBar();
}

// 이 편의 측정 조건(절기마다 다름)을 한눈에
function condCard(ep) {
  const c = condOf(ep), o = Object.entries(c.over || {}), base = id => SCALE.find(x => x.id === id);
  return `<div class="card" style="border-left:8px solid #8a5a2b"><b>절기 측정 조건 — ${esc(c.season || ep)}</b> <span class="muted">(${esc(c.from || '')})</span>
    <div style="margin-top:6px">절기 일: <b>${esc(c.work.name)}</b> (${esc(c.work.unit)}, A8에서 보통 봇이 마당 임무를 해낸 비율로 잼) · 아이템꾼 보따리: <b>${esc(c.itemer.name || (c.itemer.bag || []).join('·'))}</b> (G1)</div>
    ${o.length ? `<table style="margin-top:6px"><tr><th>기준</th><th>기본 합격선</th><th>이 편 합격선</th><th>까닭</th></tr>${o.map(([id, v]) => { const b = base(id); return b ? `<tr><td>${id} ${esc(b.name)}</td><td class="muted">${F.goalText(b)}</td><td><b>${F.goalText({ ...b, g: v.g ?? b.g, y: v.y ?? b.y })}</b></td><td class="muted">${esc(v.why || '')}</td></tr>` : ''; }).join('')}</table>` : '<div class="muted">합격선은 모두 기본값입니다.</div>'}
    <div class="muted">아이템 하나하나의 쓸모는 sim_game.mjs가 편의 RULES.test 묶음(잡기·도깨비·점수·절기 일)으로 50판씩 잽니다 → K4에 통과율을 넣습니다.</div></div>`;
}
function probeHint() { const e = latestExp(); if (!e || !e.probe) return ''; const p = e.probe; return `<br><span style="color:${(p.bad.length + p.errs.length) ? '#c0392b' : '#2f8a3a'}">연구실 자동 점검(${new Date(e.date).toLocaleDateString('ko-KR')}): 깨진 경로 ${p.bad.length} · 불러올 때 오류 ${p.errs.length}${p.bad.length + p.errs.length ? ' — ' + esc([...p.bad, ...p.errs].slice(0, 3).join(' / ')) : ''}</span><br>문법 검사·쓰지 않는 참조는 Claude 점검 값을 더해 적습니다.`; }
export function renderAll() { if (!curEp) { const l = F.store.get()[0], sel = document.querySelector('#ep'); curEp = (l && l.episode) || (sel && sel.value) || F.EPISODES[0].id; } if (!curExp || curExp.episode !== curEp) curExp = latestExp(); renderHuman(); renderCheck(); renderSum(); renderViz(); }
F.onEpisodes = () => loadConds().then(renderAll);
{ const sel = document.querySelector('#ep'); if (sel) sel.addEventListener('change', () => { curEp = sel.value; curExp = latestExp(); renderAll(); }); }
F.onTab = t => { if (['human', 'check', 'sum', 'viz'].includes(t)) { curExp = curExp && F.store.get().find(e => e.id === curExp.id) || latestExp(); renderAll(); } };
window.__funlabV2 = { groupOf, GROUPS, VERDICT, autoSnap, severity, SCALE, TRACKS, trackOf, GATES, STAGES, computeV2: (ep, exp) => computeV2(load(ep), exp, ep), load, COND, condOf, loadConds };
renderAll(); loadConds().then(renderAll);
