// 재미연구소 HCI 자동 측정 (연구실 ?lab=1 일 때만 index.html이 불러온다. 일반 플레이에는 들어가지 않는다)
// 게임 화면(가장 큰 캔버스)에 그려지는 글자와 그림을 몇 프레임마다 엿보고 다음을 센다.
//  · 글자 대비(WCAG 2.2 명암비) · 작은 글자(폰 가로 화면 360dp 높이 기준) · 한 화면 글자 수(혼잡도)
//  · 글자끼리 겹침 · 화면 가장자리에 붙은 글자 · 그림 선명도(1080픽셀 높이 폰에서 원본보다 몇 배 늘어나나)
//  · 글꼴 크기 가짓수 · 글자 색 가짓수 · 프레임 수
// 단위: 게임 좌표(세로 720). 폰 가로 화면에서 1게임단위 ≈ 0.5dp.
(function () {
  if (!/[?&]lab=1/.test(location.search)) return;
  var q = location.search, every = +((q.match(/hciEvery=(\d+)/) || [])[1] || 20), maxS = +((q.match(/hciMax=(\d+)/) || [])[1] || 60);
  var H = window.__hci = { ovFrames: 0, judged: 0, seen: {}, frames: 0, samples: 0, ft: [], texts: 0, ok: 0, small: 0, clutter: [], overlaps: {}, edges: {}, low: {}, smallList: {}, sizes: {}, fams: {}, colors: {}, imgArea: 0, blurArea: 0, imgWorst: {}, every: every };
  var P = CanvasRenderingContext2D.prototype, oFill = P.fillText, oStroke = P.strokeText, oImg = P.drawImage, main = null, sampling = false, frame = [], lastStroke = null;
  function isMain(c) {
    if (!c || !c.isConnected) return false;
    if (!main || !main.isConnected || c.width * c.height > main.width * main.height) main = c;
    return c === main;
  }
  function lin(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function lum(r, g, b) { return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); }
  function parse(c) {
    if (typeof c !== 'string') return null;
    var m = c.match(/^#([0-9a-f]{6})$/i); if (m) { var n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255, 1]; }
    m = c.match(/^rgba?\(([^)]+)\)$/); if (m) { var p = m[1].split(',').map(parseFloat); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    return null;
  }
  function ratio(a, b) { var x = Math.max(a, b), y = Math.min(a, b); return (x + 0.05) / (y + 0.05); }
  function hex(c) { return '#' + c.slice(0, 3).map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); }
  function devRect(m, x0, y0, w, h) {
    var xs = [], ys = [], pts = [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]];
    for (var i = 0; i < 4; i++) { xs.push(m.a * pts[i][0] + m.c * pts[i][1] + m.e); ys.push(m.b * pts[i][0] + m.d * pts[i][1] + m.f); }
    return { l: Math.min.apply(0, xs), r: Math.max.apply(0, xs), t: Math.min.apply(0, ys), b: Math.max.apply(0, ys) };
  }
  function bump(o, k, v) { o[k] = (o[k] || 0) + (v == null ? 1 : v); }
  function rec(g, s, x, y, mw) {
    s = String(s); if (!/[\p{L}\p{N}]/u.test(s)) return; // 장식 기호(✦ 등)는 글자로 치지 않는다
    var fs = +((g.font.match(/(\d+(?:\.\d+)?)px/) || [])[1]) || 10, fam = g.font.replace(/^.*?px\s*/, '').split(',')[0].replace(/["']/g, '').trim();
    var w = g.measureText(s).width; if (mw && w > mw) w = mw;
    var al = g.textAlign, bl = g.textBaseline;
    var x0 = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end') ? x - w : x;
    var y0 = bl === 'middle' ? y - fs / 2 : (bl === 'top' || bl === 'hanging') ? y : (bl === 'bottom' || bl === 'ideographic') ? y - fs : y - fs * 0.8;
    var m = g.getTransform(), R = devRect(m, x0, y0, w, fs), sc = g.canvas.height / 720;
    var Wc = g.canvas.width, Hc = g.canvas.height, vis = (Math.min(R.r, Wc) - Math.max(R.l, 0)) * (Math.min(R.b, Hc) - Math.max(R.t, 0)) / Math.max(1, (R.r - R.l) * (R.b - R.t));
    if (!(R.r > R.l) || vis < 0.999) { lastStroke = null; return; } // 화면 밖이나 화면 끝에 걸쳐 지나가는 글자(움직이는 세상 이름표)는 재지 않는다
    var it = { s: s.slice(0, 24), size: (R.b - R.t) / sc, l: R.l / sc, r: R.r / sc, t: R.t / sc, b: R.b / sc, W: g.canvas.width / sc, fam: fam };
    // 배경: 글자를 그리기 직전의 그 자리 화소
    var fg = parse(g.fillStyle), cr = null;
    var L = Math.max(0, Math.floor(R.l)), T = Math.max(0, Math.floor(R.t)), WW = Math.min(g.canvas.width, Math.ceil(R.r)) - L, HH = Math.min(g.canvas.height, Math.ceil(R.b)) - T;
    if (fg && WW > 0 && HH > 0) {
      try {
        var d = g.getImageData(L, T, WW, HH).data, step = Math.max(1, Math.floor((WW * HH) / 400)) * 4, sr = 0, sg = 0, sb = 0, n = 0;
        for (var i = 0; i < d.length; i += step) { sr += d[i]; sg += d[i + 1]; sb += d[i + 2]; n++; }
        var bg = [sr / n, sg / n, sb / n], a = fg[3] * g.globalAlpha;
        it.fading = a < 0.9; // 나타나거나 사라지는 중인 글자는 대비 판정에서 뺀다
        var f = [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a)], lf = lum(f[0], f[1], f[2]);
        cr = ratio(lf, lum(bg[0], bg[1], bg[2]));
        // 테두리·그림자가 있으면 글자와 테두리 사이 대비도 본다(더 좋은 쪽)
        if (lastStroke && lastStroke.s === s && lastStroke.lw >= fs * 0.06) { var sc2 = parse(lastStroke.c); if (sc2) cr = Math.max(cr, ratio(lf, lum(sc2[0], sc2[1], sc2[2]))); }
        var sh = parse(g.shadowColor); if (sh && sh[3] > 0.4 && (g.shadowBlur > 0 || g.shadowOffsetX || g.shadowOffsetY)) cr = Math.max(cr, ratio(lf, lum(sh[0], sh[1], sh[2])));
        it.color = hex(fg);
      } catch (e) { cr = null; }
    }
    it.cr = cr; lastStroke = null;
    frame.push(it);
  }
  function endFrame() {
    if (!frame.length) return;
    var F = frame; frame = []; H.samples++;
    var seen = {}, list = [];
    F.forEach(function (it) { var k = it.s + '@' + Math.round(it.l / 4) + ',' + Math.round(it.t / 4); if (!seen[k]) { seen[k] = 1; list.push(it); } });
    var solid = list.filter(function (it) { return !it.fading; }); // 나타나거나 사라지는 중인 글자는 혼잡도·겹침에서 뺀다
    H.clutter.push(solid.length); var hasOv = false;
    list.forEach(function (it) {
      H.texts++; bump(H.seen, it.s);
      var dp = it.size * 0.5, need = dp >= 18.66 ? 3 : 4.5;
      if (it.cr != null && !it.fading) { H.judged++; if (it.cr >= need) H.ok++; else { var p = H.low[it.s]; if (!p || it.cr < p) H.low[it.s] = Math.round(it.cr * 100) / 100; } }
      if (dp < 11.5) { /* 12dp 기준, 숨 쉬듯 커졌다 작아지는 움직임(±4%)은 봐준다 */ H.small++; var q2 = H.smallList[it.s]; if (!q2 || dp < q2) H.smallList[it.s] = Math.round(dp * 10) / 10; }
      bump(H.sizes, String(Math.round(it.size / 2) * 2)); bump(H.fams, it.fam || '?'); if (it.color) bump(H.colors, it.color);
      var mx = it.W * 0.03, my = 720 * 0.03;
      if (it.l < mx || it.r > it.W - mx || it.t < my || it.b > 720 - my) bump(H.edges, it.s);
    });
    for (var i = 0; i < solid.length; i++) for (var j = i + 1; j < solid.length; j++) {
      var a = solid[i], b = solid[j]; if (a.s === b.s) continue;
      var ix = Math.min(a.r, b.r) - Math.max(a.l, b.l), iy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (ix <= 0 || iy <= 0) continue;
      var small = Math.min((a.r - a.l) * (a.b - a.t), (b.r - b.l) * (b.b - b.t));
      if (small > 0 && ix * iy / small > 0.2) { bump(H.overlaps, [a.s, b.s].sort().join(' ↔ ')); hasOv = true; }
    }
    if (hasOv) H.ovFrames++;
  }
  var raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = function (cb) {
    return raf(function (t) {
      if (H.lastT !== t) { H.lastT = t; endFrame(); H.frames++; H.ft.push(t); if (H.ft.length > 600) H.ft.shift(); sampling = H.samples < maxS && H.frames % every === 0; }
      cb(t);
    });
  };
  P.strokeText = function (s) { if (sampling && isMain(this.canvas)) lastStroke = { s: String(s), c: this.strokeStyle, lw: this.lineWidth }; return oStroke.apply(this, arguments); };
  P.fillText = function (s, x, y, mw) { if (sampling && isMain(this.canvas)) { try { rec(this, s, x, y, mw); } catch (e) {} } return oFill.apply(this, arguments); };
  P.drawImage = function (img) {
    if (sampling && isMain(this.canvas)) {
      try {
        var A = arguments, sw, sh, dw, dh;
        var nw = img.naturalWidth || img.videoWidth || img.width, nh = img.naturalHeight || img.videoHeight || img.height;
        if (A.length >= 9) { sw = A[3]; sh = A[4]; dw = A[7]; dh = A[8]; } else if (A.length >= 5) { sw = nw; sh = nh; dw = A[3]; dh = A[4]; } else { sw = nw; sh = nh; dw = nw; dh = nh; }
        var m = this.getTransform(), sy = Math.hypot(m.c, m.d), sx = Math.hypot(m.a, m.b), sc = this.canvas.height / 720;
        var areaU = Math.abs(dw * sx * dh * sy) / (sc * sc);
        if (sh > 0 && areaU > 400) {
          var r = Math.abs(dh * sy) * (1080 / this.canvas.height) / sh;
          H.imgArea += areaU;
          if (r > 1.25) {
            H.blurArea += areaU;
            var nm = img.src ? decodeURIComponent(String(img.src).split('/').slice(-2).join('/')).replace(/\?.*$/, '') : (img.tagName === 'CANVAS' ? '미리 그린 캔버스 ' + nw + '×' + nh : '그림');
            if (!H.imgWorst[nm] || r > H.imgWorst[nm]) H.imgWorst[nm] = Math.round(r * 100) / 100;
          }
        }
      } catch (e) {}
    }
    return oImg.apply(this, arguments);
  };
  function top(o, n, desc) { return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return desc ? b[1] - a[1] : a[1] - b[1]; }).slice(0, n); }
  window.__hciFps = function (sec) { var now = performance.now(), from = now - (sec || 3) * 1000; return H.ft.filter(function (t) { return t >= from; }).length / (sec || 3); };
  window.__hciSummary = function () {
    endFrame();
    var edges = {}; Object.keys(H.edges).forEach(function (k) { if (H.edges[k] / (H.seen[k] || 1) >= 0.5 && H.edges[k] >= 2) edges[k] = H.edges[k]; });
    return { samples: H.samples, ovFrames: H.ovFrames, texts: H.texts, judged: H.judged, ok: H.ok, small: H.small, clutter: H.clutter.slice(0, 200), overlaps: Object.fromEntries(top(H.overlaps, 15, true)), edges: Object.fromEntries(top(edges, 15, true)),
      low: Object.fromEntries(top(H.low, 15, false)), smallList: Object.fromEntries(top(H.smallList, 15, false)), sizes: H.sizes, fams: H.fams, colors: Object.fromEntries(top(H.colors, 40, true)),
      imgArea: Math.round(H.imgArea), blurArea: Math.round(H.blurArea), imgWorst: Object.fromEntries(top(H.imgWorst, 20, true)) };
  };
})();
