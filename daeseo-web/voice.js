// 목소리: 말풍선이 새로 뜨는 순간 그 말을 한 번 들려준다. 본체(hen.js)는 고치지 않는다 — 그려지는 글을 보고 안다
// 영어 = 제미나이로 만든 옛 서부극 말투(voice/en, 대본 voice_en.json) · 한국어 = 아강님 녹음(assets/snd/daeseo_hen_*)
import { getLang } from './i18n.js';
import { VOICE } from './voicemap.js';
export function makeVoice(AU) {
  const buf = {}, seen = new Map(), last = new Map(); let now = null, loading = {}; const played = [];
  const load = l => { if (loading[l] || !AU.ctx) return; loading[l] = 1; const V = VOICE[l]; for (const n of new Set(Object.values(V).flatMap(o => Object.values(o)))) fetch(n).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => AU.ctx.decodeAudioData(b)).then(b => { buf[n] = b; }).catch(e => console.warn('[daeseo] 목소리를 불러오지 못했다:', n, e)); };
  const duck = v => AU.music && AU.music.gain.setTargetAtTime(v, AU.ctx.currentTime, .08);
  function play(n, pri) {
    const b = buf[n]; if (!b || AU.muted) return; const t = AU.ctx.currentTime;
    if (now && now.end > t + .05) { if (now.pri > pri) return; now.g.gain.setTargetAtTime(0, t, .02); now.s.stop(t + .12); }   // 한 번에 한 사람만. 놀부 > 흥부 > 마을 사람
    const s = AU.ctx.createBufferSource(), g = AU.ctx.createGain(); s.buffer = b; g.gain.value = 1.15; s.connect(g).connect(AU.master); s.start(); played.push([+t.toFixed(2), n.split('/').pop(), +b.duration.toFixed(2)]); duck(.16); const me = now = { s, g, pri, end: t + b.duration }; s.onended = () => { if (now === me) { now = null; duck(.42); } };
  }
  // 같은 말은 9초 안에 되풀이하지 않는다(어깨가 부딪칠 때마다 나오는 말이 시끄럽지 않게). 말풍선은 그대로 뜬다
  return {
    say(who, s) { const V = VOICE[getLang()]; if (V[who][s]) play(V[who][s], 1); },
    load: () => load(getLang()),
    heard(s, foe) {                                       // 그림 한 장마다 불린다. 앞 장에 없던 글이면 새로 뜬 말
      const V = VOICE[getLang()], who = foe ? 'heungbu' : V.nolbu[s] ? 'nolbu' : V.folk[s] ? 'folk' : V.heungbu[s] ? 'heungbu' : ''; if (!who || !V[who][s]) return;
      const k = who + s, t = performance.now(), old = seen.get(k); seen.set(k, t); if (old && t - old < 350) return; if (t - (last.get(k) || -1e9) < 9000) return; last.set(k, t); play(V[who][s], who === 'nolbu' ? 3 : who === 'heungbu' ? 2 : 1);
    },
    stop() { if (now) { try { now.s.stop(); } catch (_) {} } seen.clear(); last.clear(); },
    played, buf,   // 시험용
  };
}
