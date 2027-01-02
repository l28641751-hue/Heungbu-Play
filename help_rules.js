// 품 보태기 횟수 규칙 (제작지침 9-8, 2026-12-27 아강님: 같은 친구에게는 하루에 한 번만)
// 친구 기능(친구 추가 · 친구네 집)은 아직 없다. 만들 때 도와주기와 도움받기 모두 이 규칙을 거친다.
import { NUM } from './numbers.js';
import * as MT from './meta.js';
const E = NUM.econ;
const book = (M, now) => { const d = MT.today(now); if (!M.help || M.help.d !== d) M.help = { d, give: {}, take: {} }; return M.help; };   // 날이 바뀌면 새 장부
const count = o => Object.values(o).reduce((a, b) => a + b, 0);
// way: 'give' 내가 돕기 | 'take' 도움받기. 돌려주는 값: 'ok' | 'friend'(오늘 이 친구와는 이미 함) | 'max'(오늘 횟수를 다 씀)
export function canHelp(M, id, way = 'give', now = Date.now()) { const b = book(M, now)[way]; return (b[id] || 0) >= E.helpPerFriend ? 'friend' : count(b) >= E.helpMax ? 'max' : 'ok'; }
export function help(M, id, way = 'give', now = Date.now()) { const r = canHelp(M, id, way, now); if (r === 'ok') { const b = book(M, now)[way]; b[id] = (b[id] || 0) + 1; MT.save(M); } return r; }
export const helpLeft = (M, way = 'give', now = Date.now()) => E.helpMax - count(book(M, now)[way]);
