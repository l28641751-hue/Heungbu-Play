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
};
let cur = PACKS.ipchun;
export let EP = IE, LINES = IL.LINES, EXCUSES = IL.EXCUSES, VOICES = IL.VOICES;
export function setEpisode(id) {
  cur = PACKS[id] || PACKS.ipchun;
  EP = cur.ep; LINES = cur.L.LINES; EXCUSES = cur.L.EXCUSES; VOICES = cur.L.VOICES;
  useEpisode(cur.rules);
  return cur;
}
export const line = (k, s) => cur.L.line(k, s);
export const pick = (k, p) => cur.L.pick(k, p);
export const epIds = () => Object.keys(PACKS);
