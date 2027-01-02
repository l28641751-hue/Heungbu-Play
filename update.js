// 앱 업데이트 — 깃허브 공개 저장소 Heungbu-Play(GitHub Pages)에 올린 새 판을 받아 바꾼다.
// 흐름: 메인 메뉴 [업데이트] → update/version.json의 build가 내 build.json보다 크면 → update/game.zip 받기 → 새 판으로 다시 열기.
// 바뀐 파일만 받기(2026-12-18): update/files.json(파일마다 지문과 크기)을 폰에 있는 것과 견주어 다른 것만 받는다. 절반 넘게 다르거나 잘 안 되면 묶음(game.zip)을 통째로 받는다.
// 폰(APK)은 @capgo/capacitor-updater 플러그인이 받고 바꾼다. 망가진 판이면 앞 판으로 저절로 돌아간다(notifyAppReady를 못 부르면).
// 올리는 쪽: tools/publish_play.sh (제작지침 19-13).
export const PLAY_URL = 'https://l28641751-hue.github.io/Heungbu-Play/';

const plugin = () => {
  const C = window.Capacitor;
  return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins ? C.Plugins.CapacitorUpdater : null;
};

export const UPD = { build: 0, label: '', remote: null, busy: false, pct: 0, native: false, state: '' };

export async function initUpdate() {
  try { const j = await (await fetch('build.json', { cache: 'no-store' })).json(); UPD.build = +j.build || 0; UPD.label = j.label || ''; UPD.note = j.note || ''; UPD.commit = j.commit || ''; } catch (e) {}
  const u = plugin(); UPD.native = !!u;
  if (u) {
    try { await u.notifyAppReady(); } catch (e) {}   // 이 판이 잘 열렸다고 알림 — 안 부르면 앞 판으로 되돌린다
    try { u.addListener('download', s => { UPD.pct = Math.round(s.percent || 0); }); } catch (e) {}
  }
  checkRemote();   // 조용히 새 판이 있는지 본다(단추에 '새 판' 표시)
}

export async function checkRemote() {
  try { UPD.remote = await (await fetch(PLAY_URL + 'update/version.json?t=' + Date.now(), { cache: 'no-store' })).json(); }
  catch (e) { UPD.remote = null; }
  return UPD.remote;
}

// 폰에 있는 파일은 다시 받지 않는다. 받을 것이 너무 많으면 null(묶음으로 받는 편이 빠르다)
async function changedOnly(u, v) {
  if (!v.files || !u.getMissingBundleFiles) return null;
  const t = await (await fetch(`${PLAY_URL}${v.files}?b=${v.build}`, { cache: 'no-store' })).json();
  const L = Object.keys(t).map(f => ({ file_name: f, file_hash: t[f][0], download_url: `${PLAY_URL}${f}?h=${t[f][0].slice(0, 12)}` }));
  const m = await u.getMissingBundleFiles({ manifest: L }), bytes = m.missing.reduce((a, x) => a + t[x.file_name][1], 0);
  return bytes < v.size * 0.5 ? { L, bytes } : null;
}

export const hasNew = () => !!(UPD.remote && +UPD.remote.build > UPD.build);

// say(글, 색): 화면 알림
export async function runUpdate(say) {
  if (UPD.busy) return;
  UPD.busy = true; UPD.state = 'check';
  try {
    say('새 판이 있는지 보는 중…');
    const v = await checkRemote();
    if (!v) { say('인터넷 연결을 확인해 주세요', '#ffb3a1'); return; }
    if (!(+v.build > UPD.build)) { say(`이미 최신판이에요 (${UPD.label || '판 정보 없음'})`); return; }
    const u = plugin();
    if (!u) {   // 웹: 게임 사이트면 다시 불러오고, PC 시험판(소스 폴더)은 F5
      if (/github\.io$/.test(location.hostname)) { say('새 판을 불러옵니다'); setTimeout(() => location.reload(), 600); }
      else say('PC 시험판은 소스 폴더를 그대로 엽니다 — F5로 새로고침', '#ffe27a');
      return;
    }
    UPD.pct = 0; UPD.state = 'down';
    say(`새 판 ${v.label} 살펴보는 중…`);
    let b = null;
    try { const c = await changedOnly(u, v); if (c) { say(`바뀐 것만 받는 중… ${Math.max(0.1, c.bytes / 1e6).toFixed(1)}MB`); b = await u.download({ url: PLAY_URL + v.zip, version: String(v.build), manifest: c.L }); if (!b || !b.id || b.status === 'error') b = null; } } catch (e) { b = null; }
    if (!b) { UPD.pct = 0; say(`새 판 ${v.label} 받는 중… ${Math.round(v.size / 1e6)}MB`); }
    if (!b) b = await u.download({ url: PLAY_URL + v.zip + '?b=' + v.build, version: String(v.build), checksum: String(v.sha256 || '').toLowerCase() });   // capgo는 SHA-256 체크섬이 없으면 받지 않는다
    UPD.state = 'set'; say('새 판으로 바꾸는 중…');
    await u.set({ id: b.id });   // 여기서 앱이 새 판으로 다시 열린다
  } catch (e) {
    say('업데이트 실패: ' + ((e && e.message) || e), '#ffb3a1');
  } finally { UPD.busy = false; UPD.state = ''; }
}
