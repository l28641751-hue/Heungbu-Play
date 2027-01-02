// 편 묶음 바꿔 끼우기: 지금 고른 편의 정보·대사·규칙을 내놓는다.
// 새 편을 넣을 때: episodes/<편 id>/ 를 만들고 아래 PACKS 에 한 줄, episodes/index.js 에서 ready 를 켠다.
import { useEpisode } from '../logic.js';
import * as IL from './ipchun/lines.js';
import { EP as IE } from './ipchun/ep.js';
import * as UL from './usu/lines.js';
import { EP as UE } from './usu/ep.js';
import { RULES as UR } from './usu/rules.js';
import * as GL from './gyeongchip/lines.js';
import { EP as GE } from './gyeongchip/ep.js';
import { RULES as GR } from './gyeongchip/rules.js';
import * as CL from './chunbun/lines.js';
import { EP as CE } from './chunbun/ep.js';
import { RULES as CR } from './chunbun/rules.js';
import * as ML from './cheongmyeong/lines.js';
import { EP as ME } from './cheongmyeong/ep.js';
import { RULES as MR } from './cheongmyeong/rules.js';
import * as RL from './gogu/lines.js';
import { EP as RE } from './gogu/ep.js';
import { RULES as RR } from './gogu/rules.js';

import * as IPL_ipha from './ipha/lines.js';
import { EP as E_ipha } from './ipha/ep.js';
import { RULES as R_ipha } from './ipha/rules.js';
import * as SOL_soman from './soman/lines.js';
import { EP as E_soman } from './soman/ep.js';
import { RULES as R_soman } from './soman/rules.js';
import * as MAL_mangjong from './mangjong/lines.js';
import { EP as E_mangjong } from './mangjong/ep.js';
import { RULES as R_mangjong } from './mangjong/rules.js';
import * as DAL_dano from './dano/lines.js';
import { EP as E_dano } from './dano/ep.js';
import { RULES as R_dano } from './dano/rules.js';
import * as HAL_haji from './haji/lines.js';
import { EP as E_haji } from './haji/ep.js';
import { RULES as R_haji } from './haji/rules.js';
import * as SOL_soseo from './soseo/lines.js';
import { EP as E_soseo } from './soseo/ep.js';
import { RULES as R_soseo } from './soseo/rules.js';
import * as DAL_daeseo from './daeseo/lines.js';
import { EP as E_daeseo } from './daeseo/ep.js';
import { RULES as R_daeseo } from './daeseo/rules.js';
// 가을 일곱 편(2026-12-20, 제작지침 19-70)
import * as L_ipchu from './ipchu/lines.js';
import { EP as E_ipchu } from './ipchu/ep.js';
import { RULES as R_ipchu } from './ipchu/rules.js';
import * as L_cheoseo from './cheoseo/lines.js';
import { EP as E_cheoseo } from './cheoseo/ep.js';
import { RULES as R_cheoseo } from './cheoseo/rules.js';
import * as L_baengno from './baengno/lines.js';
import { EP as E_baengno } from './baengno/ep.js';
import { RULES as R_baengno } from './baengno/rules.js';
import * as L_chuseok from './chuseok/lines.js';
import { EP as E_chuseok } from './chuseok/ep.js';
import { RULES as R_chuseok } from './chuseok/rules.js';
import * as L_chubun from './chubun/lines.js';
import { EP as E_chubun } from './chubun/ep.js';
import { RULES as R_chubun } from './chubun/rules.js';
import * as L_hallo from './hallo/lines.js';
import { EP as E_hallo } from './hallo/ep.js';
import { RULES as R_hallo } from './hallo/rules.js';
import * as L_sanggang from './sanggang/lines.js';
import { EP as E_sanggang } from './sanggang/ep.js';
import { RULES as R_sanggang } from './sanggang/rules.js';
import * as L_ipdong from './ipdong/lines.js';
import { EP as E_ipdong } from './ipdong/ep.js';
import { RULES as R_ipdong } from './ipdong/rules.js';
import * as L_soseol from './soseol/lines.js';
import { EP as E_soseol } from './soseol/ep.js';
import { RULES as R_soseol } from './soseol/rules.js';
import * as L_daeseol from './daeseol/lines.js';
import { EP as E_daeseol } from './daeseol/ep.js';
import { RULES as R_daeseol } from './daeseol/rules.js';
import * as L_dongji from './dongji/lines.js';
import { EP as E_dongji } from './dongji/ep.js';
import { RULES as R_dongji } from './dongji/rules.js';
import * as L_sohan from './sohan/lines.js';
import { EP as E_sohan } from './sohan/ep.js';
import { RULES as R_sohan } from './sohan/rules.js';
import * as L_daehan from './daehan/lines.js';
import { EP as E_daehan } from './daehan/ep.js';
import { RULES as R_daehan } from './daehan/rules.js';
// 명절 두 편(2026-12-23, 제작지침 게임 7-5)
import * as L_seollal from './seollal/lines.js';
import { EP as E_seollal } from './seollal/ep.js';
import { RULES as R_seollal } from './seollal/rules.js';
import * as L_daeboreum from './daeboreum/lines.js';
import { EP as E_daeboreum } from './daeboreum/ep.js';
import { RULES as R_daeboreum } from './daeboreum/rules.js';

export const PACKS = {
  ipchun: { ep: IE, L: IL, rules: null },
  usu: { ep: UE, L: UL, rules: UR },
  gyeongchip: { ep: GE, L: GL, rules: GR },
  chunbun: { ep: CE, L: CL, rules: CR },
  cheongmyeong: { ep: ME, L: ML, rules: MR },
  gogu: { ep: RE, L: RL, rules: RR },
  ipha: { ep: E_ipha, L: IPL_ipha, rules: R_ipha },
  soman: { ep: E_soman, L: SOL_soman, rules: R_soman },
  mangjong: { ep: E_mangjong, L: MAL_mangjong, rules: R_mangjong },
  dano: { ep: E_dano, L: DAL_dano, rules: R_dano },
  haji: { ep: E_haji, L: HAL_haji, rules: R_haji },
  soseo: { ep: E_soseo, L: SOL_soseo, rules: R_soseo },
  daeseo: { ep: E_daeseo, L: DAL_daeseo, rules: R_daeseo },
  ipchu: { ep: E_ipchu, L: L_ipchu, rules: R_ipchu },
  cheoseo: { ep: E_cheoseo, L: L_cheoseo, rules: R_cheoseo },
  baengno: { ep: E_baengno, L: L_baengno, rules: R_baengno },
  chuseok: { ep: E_chuseok, L: L_chuseok, rules: R_chuseok },
  chubun: { ep: E_chubun, L: L_chubun, rules: R_chubun },
  hallo: { ep: E_hallo, L: L_hallo, rules: R_hallo },
  sanggang: { ep: E_sanggang, L: L_sanggang, rules: R_sanggang },
  ipdong: { ep: E_ipdong, L: L_ipdong, rules: R_ipdong },
  soseol: { ep: E_soseol, L: L_soseol, rules: R_soseol },
  daeseol: { ep: E_daeseol, L: L_daeseol, rules: R_daeseol },
  dongji: { ep: E_dongji, L: L_dongji, rules: R_dongji },
  sohan: { ep: E_sohan, L: L_sohan, rules: R_sohan },
  daehan: { ep: E_daehan, L: L_daehan, rules: R_daehan },
  seollal: { ep: E_seollal, L: L_seollal, rules: R_seollal },
  daeboreum: { ep: E_daeboreum, L: L_daeboreum, rules: R_daeboreum },
};
let cur = PACKS.ipchun;
export let EP = IE, LINES = IL.LINES, EXCUSES = IL.EXCUSES, VOICES = IL.VOICES;
export function setEpisode(id) {
  cur = PACKS[id] || PACKS.ipchun;
  EP = cur.ep; LINES = cur.L.LINES; EXCUSES = cur.L.EXCUSES; VOICES = cur.L.VOICES;
  useEpisode(cur.rules, cur.ep.id);
  return cur;
}
export const line = (k, s) => cur.L.line(k, s);
export const pick = (k, p) => cur.L.pick(k, p);
export const epIds = () => Object.keys(PACKS);
