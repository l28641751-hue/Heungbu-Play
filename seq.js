// 흥부야 부자되자 — 동작 시퀀스(초당 6컷)와 표정 초상
// 그림: assets/img/seq/  (나노바나나3로 만든 6프레임 시트를 잘라 쓴다. 만드는 법: 그림작업_나노바나나3/시퀀스/gen_seq.py)
// 동작 그림은 발 밑 가운데가 기준점이라 spr()로 그대로 그리면 된다.

export const FPS = 6;

// 동작 이름: 프레임 수
export const SEQ = {
  h_yawn: 6,    // 흥부 하품·기지개 (가만히 있을 때)
  h_caught: 6,  // 잡혀서 버둥
  h_write: 6,   // 붓글씨 쓰기 (일하기)
  h_cry: 6,     // 엉엉 울기
  h_excuse: 6,  // 변명하며 손사래
  h_cheer: 6,   // 신나서 만세
  h_cower: 6,   // 도깨비 보고 쪼그려 떨기
  h_eat: 6,     // 밥 먹기 (밥상)
  n_laugh: 6,   // 놀부 호탕한 웃음
  n_dive: 6,    // 몸 날려 덮치기
  n_scold: 6,   // 호령
  n_fall: 6,    // 넘어졌다 일어남
  n_coins: 6,   // 엽전 세며 흐뭇
  n_shock: 6,   // 도깨비 보고 놀람
  n_cheer: 6,   // 신나서 환호
};

// 표정 초상(흉상): 사람별 아홉 가지
export const FACE = {
  h: ['normal', 'smile', 'laugh', 'shock', 'anger', 'sad', 'sleepy', 'smug', 'panic'],
  n: ['normal', 'laugh', 'shock', 'anger', 'smug', 'panic', 'greedy', 'sulk', 'sly'],
};
// 초상에서 얼굴만 오려 쓰는 자리(그림 크기에 대한 비율, 정사각형)
export const FACE_CROP = { h: { x: 0.08, y: 0.14, w: 0.84, h: 0.61 }, n: { x: 0.16, y: 0.14, w: 0.70, h: 0.73 } };

// 불러올 그림 이름 전부
export function seqImgNames() {
  const out = [];
  for (const [k, n] of Object.entries(SEQ)) for (let i = 0; i < n; i++) out.push(`seq/${k}_${i}`);
  for (const [w, list] of Object.entries(FACE)) for (const e of list) out.push(`seq/face_${w}_${e}`);
  return out;
}

// 시간 t(초)에 맞는 프레임 이름 — 되풀이
export function seqKey(name, t, fps = FPS) {
  const n = SEQ[name];
  const f = Math.floor(Math.max(0, t) * fps) % n;
  return `seq/${name}_${f}`;
}
// 한 번만 재생(끝 프레임에서 멈춤)
export function seqOnce(name, t, fps = FPS) {
  const n = SEQ[name];
  return `seq/${name}_${Math.min(n - 1, Math.floor(Math.max(0, t) * fps))}`;
}
// 진행도 k(0~1)에 맞는 프레임 — 시간이 일정하지 않은 동작(덮치기)에 쓴다
export function seqProg(name, k) {
  const n = SEQ[name];
  return `seq/${name}_${Math.min(n - 1, Math.max(0, Math.floor(k * n)))}`;
}

// 대사 묶음(lines.js 키) → 말하는 사람의 표정. 없으면 기본 표정.
export const EMO = {
  dokTaunt: { h: 'panic', n: 'anger' },
  dokRun: { h: 'laugh' },
  raid: { n: 'panic', h: 'smug' },
  roundStart: { n: 'smug' },
  reveal: { h: 'shock' },
  caughtH: { h: 'panic' },
  caughtN: { n: 'anger' },
  self: { h: 'smug', n: 'laugh' },
  bank: { n: 'laugh' },
  bankBig: { n: 'greedy' },
  faceplant: { h: 'laugh' },
  faceplantN: { n: 'sulk' },
  escaped: { n: 'anger' },
  tired: { h: 'sleepy' },
  hideHint: { h: 'sleepy' },
  dokAppearN: { n: 'shock' },
  bonkN: { n: 'panic' },
  spend: { h: 'smile' },
  goalDone: { n: 'smug' },
  hurry: { n: 'anger' },
  dokNearWork: { n: 'panic', h: 'panic' },
  sneak: { h: 'smug' },
  matFound: { n: 'greedy', h: 'smile' },
  matRare: { n: 'greedy', h: 'shock' },
  matFeather: { n: 'laugh', h: 'smile' },
  matPouch: { h: 'panic', n: 'sly' },
  search: { n: 'sly', h: 'sleepy' },
  searchJunk: { n: 'sulk', h: 'smile' },
  foundBySearch: { n: 'smug', h: 'panic' },
  itemPat: { n: 'smug', h: 'shock' },
  itemDog: { n: 'sly', h: 'panic' },
  itemPiri: { h: 'laugh', n: 'laugh' },
  itemYeot: { h: 'laugh', n: 'greedy' },
  itemGgul: { n: 'laugh', h: 'laugh' },
  itemBujeok: { n: 'smug', h: 'smile' },
  ssireumWin: { n: 'smug', h: 'shock' },
  ssireumLose: { n: 'sulk', h: 'laugh' },
  dokGiveUp: { n: 'laugh', h: 'smile' },
  jumpOver: { n: 'laugh', h: 'shock' },
  fastCatch: { n: 'smug', h: 'panic' },
  workLost: { n: 'panic', h: 'sad' },
  burst: { h: 'sad' },
  praise: { n: 'laugh' },
  scold: { n: 'anger' },
  drowsy: { h: 'sleepy' },
  grumble: { h: 'anger' },
};
export function emoOf(key, who) { return (EMO[key] && EMO[key][who]) || null; }
