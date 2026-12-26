// 계절별 그림 묶음 (제작지침 19-66, 2026-12-17 아강님 결정): 앱 안에는 공통 그림과 첫 편(입춘)만 들고, 다른 편 그림은 그 계절로 들어갈 때 한 번 받아 폰에 간직한다.
// 간직한 그림은 인터넷이 없어도 나온다. 그림마다 지문(해시)을 비교해 바뀐 그림만 다시 받는다. 코드 · 규칙 · 대사는 묶음에 넣지 않는다(고치면 모든 계절이 함께 바뀐다).
// 새 계절을 만들면 여기 한 줄만 더한다 — 올리는 도구(tools/publish_play.sh)도 이 표를 읽는다. dirs: assets/img/ 아래 폴더
import { PLAY_URL } from './update.js';
export const IMG_PACKS = {
  spring: { n: '봄', dirs: ['usu', 'gyeongchip', 'chunbun', 'cheongmyeong', 'gogu'] },   // 입춘은 첫 편이라 앱 안에 있다(2026-12-18 아강님: 업데이트를 작고 빠르게)
  newyear: { n: '설날 · 정월대보름', dirs: ['seollal', 'daeboreum'] },   // 명절 두 편은 따로: 봄에 넣으면 아직 닫힌 편 39MB까지 함께 받게 된다(12-26)
  summer: { n: '여름', dirs: ['ipha', 'soman', 'mangjong', 'dano', 'haji', 'soseo', 'daeseo', 'sum'] },
  autumn: { n: '가을', dirs: ['ipchu', 'cheoseo', 'baengno', 'chuseok', 'chubun', 'hallo', 'sanggang', 'aut'] },   // 가을 일곱 편과 공통 밥상(aut) — 19-70
  winter: { n: '겨울', dirs: ['ipdong', 'soseol', 'daeseol', 'dongji', 'sohan', 'daehan', 'win'] },   // 겨울 여섯 편과 공통 밥상(win) — 19-72
  home: { n: '흥부네 집 장면', dirs: ['home/s'], lazy: true },   // 집 짓기 · 가축 긴 장면(원본 사이 채움, 19-68): 묶어서 받지 않고, 곧 볼 것만 미리 받아 둔다
  bak: { n: '박 장면', dirs: ['bak'], lazy: true },   // 박이 열리는 긴 장면 셋: 첫 마당이 끝나면 조용히 받아 간직한다(main.js loadBak)
};
const BOX = 'heungbu-img', IDX = 'heungbu_img_idx', MAN = 'heungbu_img_man';
const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
const idx = ls(IDX) || {};          // 간직한 그림의 지문 { 'ipha/bg1': 'a1b2…' }
let man = ls(MAN), manP = null, first = null;     // 사이트에 있는 그림 표 { 'ipha/bg1': [지문, 바이트] }
let box = null; const openBox = () => box || (box = (async () => { try { return self.caches ? await caches.open(BOX) : null; } catch (e) { return null; } })());
const keyOf = n => `${PLAY_URL}assets/img/${n}.webp`;
export const packOf = n => Object.keys(IMG_PACKS).find(k => IMG_PACKS[k].dirs.some(d => n.startsWith(d + '/'))) || null;
export const packOfEp = id => Object.keys(IMG_PACKS).find(k => IMG_PACKS[k].dirs.includes(id)) || null;

export function loadMan() { return manP || (manP = fetch(`${PLAY_URL}update/packs.json?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j) { man = j; ls(MAN, j); } else manP = null; return man; }).catch(() => { manP = null; return man; })); }
const fresh = n => idx[n] && (!man || !man[n] || man[n][0] === idx[n]);
async function fetchKeep(n) {   // 사이트에서 받아 간직한다
  const h = man && man[n] ? man[n][0] : '', r = await fetch(keyOf(n) + (h ? '?h=' + h : '')); if (!r.ok) throw new Error(String(r.status));
  const b = await r.blob(); if (h && b.size !== man[n][1]) throw new Error('size');   // 중간에 끊긴 그림은 간직하지 않는다
  const c = await openBox(); if (c) try { await c.put(keyOf(n), new Response(b, { headers: { 'content-type': 'image/webp' } })); idx[n] = h || '?'; ls(IDX, idx); } catch (e) {}
  return b;
}
async function kept(n) { try { const c = await openBox(), r = c && await c.match(keyOf(n)); return r ? await r.blob() : null; } catch (e) { return null; } }
// 그림 하나의 주소: 간직한 것 → 사이트 → (인터넷이 없으면) 예전에 간직한 것
export async function farSrc(n) {
  await (first || (first = Promise.race([loadMan(), new Promise(r => setTimeout(r, 2500))]))); let b = null;   // 앱을 켠 뒤 처음 한 번은 그림 표를 새로 본다(느리거나 끊겼으면 2.5초만)
  if (fresh(n)) b = await kept(n);
  if (!b) try { b = await fetchKeep(n); } catch (e) { b = await kept(n); }
  return b ? URL.createObjectURL(b) : null;
}
const inPack = k => Object.keys(man || {}).filter(n => packOf(n) === k);
export function packState(k) { const L = inPack(k), need = L.filter(n => !fresh(n)), sum = a => a.reduce((s, n) => s + man[n][1], 0); return { known: L.length > 0, have: L.length - need.length, total: L.length, left: sum(need), size: sum(L), ok: L.length > 0 && !need.length }; }

// 묶음 받기: 한 번에 다섯 장씩. 끊겨도 받은 것은 남아 이어 받는다
export const DL = { key: null, got: 0, size: 0, err: false };
export async function getPack(k) {
  if (DL.key) return false;
  Object.assign(DL, { key: k, got: 0, size: 1, err: false });
  try {
    manP = null; await loadMan(); try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}   // 폰이 저절로 지우지 않게
    const need = inPack(k).filter(n => !fresh(n)), st = packState(k); if (!st.known) throw new Error('man');
    DL.size = st.size; DL.got = st.size - st.left; let fail = 0;
    const one = async () => { while (need.length && fail < 4) { const n = need.shift(); try { await fetchKeep(n); DL.got += man[n][1]; } catch (e) { fail++; need.push(n); await new Promise(r => setTimeout(r, 900)); } } };
    await Promise.all([1, 2, 3, 4, 5].map(one));
    const ok = packState(k).ok; DL.err = !ok; return ok;
  } catch (e) { DL.err = true; return false; } finally { DL.key = null; }
}
// 곧 볼 그림을 조용히 미리 받아 둔다(흥부네 집 긴 장면)
export async function keepAhead(names) { await loadMan(); for (const n of names) if (!DL.key && man && man[n] && !fresh(n)) try { await fetchKeep(n); } catch (e) { return; } }
// 사이트에서 없어진 그림은 치운다
export async function tidy() { if (!await loadMan()) return; const c = await openBox(); for (const n of Object.keys(idx)) if (!man[n]) { try { if (c) await c.delete(keyOf(n)); } catch (e) {} delete idx[n]; } ls(IDX, idx); }
