// 흥부댁 · 놀부댁의 응원 대사 — 가족 윷놀이(yut.js) · 차전놀이(cha.js) · 하늘 널뛰기(neol.js)가 함께 쓴다 (2026-12-27 아강님)
// 부인 두 분의 대사: [글, 목소리 v_*]
export const WIFE = [
  { start: ['우리 식구, 힘내자!', 'h_start'], cheer: ['달려라, 내 새끼들!', 'h_cheer'], good: ['옳지, 잘한다!', 'h_good'], bad: ['괜찮다! 다시 가면 된다!', 'h_again'], home: ['아이고, 장하다!', 'h_home'], hub: ['여보, 졸지 말고 응원해요!', 'h_yeobo'], win: ['오늘은 떡국 잔치다!', 'h_win'], lose: ['졌어도 재미있었지?', 'h_lose'] },
  { start: ['우리가 질 리가 없지!', 'n_start'], cheer: ['빨리빨리 뛰어라!', 'n_cheer'], good: ['호호호, 역시 우리 집이야!', 'n_good'], bad: ['어머머, 이게 무슨 일이야!', 'n_oops'], home: ['호호호, 역시 우리 집이야!', 'n_good'], hub: ['영감, 뭐 하고 서 있어요?', 'n_yeonggam'], win: ['당연히 우리가 이기지!', 'n_win'], lose: ['다시 해! 한 판 더 해!', 'n_lose'] },
];
// 말이 겹치지 않게: 앞말이 끝나기 전에는 새 말을 하지 않는다. force 는 이긴 말 · 진 말처럼 꼭 해야 하는 것
export function wifeTalk(play, rnd = Math.random) {
  const W = { b: null, t: 9, busy: 0, idle: 6 };
  W.say = (s, k, o = {}) => { if (W.busy > 0 && !o.force) return false; if (o.p != null && rnd() > o.p) return false; const l = WIFE[s][k]; W.b = { s, t: l[0] }; W.t = -(o.delay || 0); W.busy = 2.6 + (o.delay || 0); play('v_' + l[1], 1.05, o.delay || 0); return true; };
  W.then = (s, k, after) => { W.next = { s, k, at: after }; };                                             // 이긴 말 뒤에 이어지는 진 집의 말
  W.tick = (dt, on) => { if (W.next && (W.next.at -= dt) <= 0) { const q = W.next; W.next = null; W.say(q.s, q.k, { force: true }); } W.t += dt; W.busy -= dt; if (W.t > 2.1) W.b = null; if (on && (W.idle -= dt) <= 0) { W.idle = 8 + rnd() * 5; W.say(rnd() < .5 ? 0 : 1, rnd() < .65 ? 'cheer' : 'hub'); } };
  W.now = s => W.b && W.b.s === s && W.t >= 0 ? W.b.t : null; return W;
}
