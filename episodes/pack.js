// 편 대사 묶음 도우미: 'n:놀부 말' · 'h:흥부 말' · 'd:도깨비 말' 을 [누구, 말]로 바꾸고, 한 묶음을 다 쓰기 전에는 같은 줄을 다시 내지 않는다.
// 적지 않은 묶음은 입춘 대사에서 절기와 상관없는 것만 물려받는다.
import { LINES as L0 } from './ipchun/lines.js';
const KEEP = ['goodJob', 'slip', 'bonkN', 'dokAppearN', 'matFound', 'matRare', 'matFeather', 'matPouch', 'itemPat', 'itemDog', 'itemYeot', 'itemGgul', 'itemBujeok', 'ssireumWin', 'ssireumLose', 'dokLost', 'dokFound', 'dokGiveUp', 'jumpOver', 'jumpOverD', 'fastCatch', 'foundBySearch', 'faceplantN', 'dokEat', 'itemPiri'];
// 한 번 더 시키는 말(more · moreH · self · bankBig): 지금 본게임에서는 쓰지 않지만 묶음 이름은 모든 편이 같게 갖춘다. o = { one: '한 통', two: '두 통', tool: '물통', do: '받아', end: '받겠소' }
const moreOf = o => ({
  more: { 1: [`${o.one} 더! 할 수 있다!`, `몸 풀렸지? ${o.one} 더!`, `${o.two}부터가 진짜다!`, '이제 막 시작이다!', '조카들 밥상 생각해라!'].map(t => ['n', t]), 2: ['옳지, 하나만 더!', '이 기세 그대로!', `${o.tool}에 불난다, 계속!`].map(t => ['n', t]), 3: ['힘들면 숨 한 번 쉬고!', '여기까지 온 네가 대견하다!', '조금만 버텨라, 조금만!'].map(t => ['n', t]), 4: ['곳간이 부른다, 더!', '형이 국밥에 수육 얹어 주마!', '전설의 일꾼이 되어라!'].map(t => ['n', t]) },
  moreH: { 1: ['아이고 형님…', `${o.one}만 해도 열 번 같소…`, `${o.tool}이(가) 저를 노려보오…`].map(t => ['h', t.replace('이(가)', (o.tool.charCodeAt(o.tool.length - 1) - 0xAC00) % 28 ? '이' : '가')]), 2: ['허리가 떨어지겠소…', '어라, 힘이 좀 늘었소?', '형님 잔소리가 장단 같소…'].map(t => ['h', t]), 3: ['헉… 헉…', '눈앞에 별이 보이오…'].map(t => ['h', t]), 4: ['곧 쓰러지오, 곧!', '형님, 국밥 약속 꼭이오!'].map(t => ['h', t]) },
  self: [['h', `…이왕 하는 김에 ${o.one} 더 ${o.do} 보겠소!`], ['h', `형님, 이번 건 제가 ${o.end}!`], ['h', '어라, 손이 저절로 가오!'], ['n', '흥부가 스스로?! 형 눈물 난다!']],
  bankBig: [['n', '대박이다! 오늘은 잔칫날이다!'], ['n', `이게 바로 ${o.one} 더의 맛이다!`], ['n', '흥부야, 너 오늘 장사다!'], ['n', '형이 춤이라도 추겠다!']],
});
export function makeLines(txt, words) {
  const LINES = {};
  for (const k of KEEP) if (L0[k]) LINES[k] = L0[k];
  for (const [k, a] of Object.entries(txt)) LINES[k] = a.map(s => [s[0], s.slice(2)]);
  if (words) Object.assign(LINES, moreOf(words));
  const bags = new Map();
  function pick(key, pool) {
    let b = bags.get(key);
    if (!b || !b.length) {
      b = pool.map((_, i) => i);
      for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
      const last = bags.get(key + '#last');
      if (last != null && b.length > 1 && b[b.length - 1] === last) [b[0], b[b.length - 1]] = [b[b.length - 1], b[0]];
      bags.set(key, b);
    }
    const i = b.pop(); bags.set(key + '#last', i); return pool[i];
  }
  return { LINES, pick, line: k => pick(k, LINES[k] || L0[k]) };
}
