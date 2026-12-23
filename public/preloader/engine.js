/* Smart Prep Station — From One Drop of Ink. render(t) is a pure function of time. */
(function () {
  var W = 1920, H = 1080, F = 1800;
  var C = { bg: '#f3ede3', paper: '#fbf8f1', cream2: '#ebe3d6', ink: '#2a2521', muted: '#7b7166', terra: '#9c4a2f', terraD: '#7f3a23' };
  var LOGO = window.SPS_LOGO;
  var LX = 274, LY = 110;
  var P2 = {};
  for (var k in LOGO.pieces) P2[k] = new Path2D(LOGO.pieces[k].d);

  /* ---------- maths ---------- */
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function eIO(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function eO(p) { return 1 - Math.pow(1 - p, 3); }
  function eO4(p) { return 1 - Math.pow(1 - p, 4); }
  function eI(p) { return p * p * p; }
  function eI2(p) { return p * p; }
  function eS(p) { return p * p * p * (p * (p * 6 - 15) + 10); }
  function eIOs(p) { return -(Math.cos(Math.PI * p) - 1) / 2; }
  function track(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (var i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) { var a = keys[i - 1], b = keys[i]; var p = (t - a[0]) / (b[0] - a[0]); return lerp(a[1], b[1], (b[2] || eS)(p)); }
    }
    return keys[keys.length - 1][1];
  }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }

  /* ---------- canvas ---------- */
  var cv, ctx, noiseCv, TEX = {};
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  function makeNoise() {
    noiseCv = mk(256, 256); var g = noiseCv.getContext('2d'); var id = g.createImageData(256, 256); var r = mulberry(7);
    for (var i = 0; i < id.data.length; i += 4) { var v = 120 + r() * 100; id.data[i] = v; id.data[i + 1] = v * 0.96; id.data[i + 2] = v * 0.9; id.data[i + 3] = 18 + r() * 22; }
    g.putImageData(id, 0, 0);
  }
  function grain(g, w, h, a) { g.save(); g.globalAlpha = a; g.fillStyle = g.createPattern(noiseCv, 'repeat'); g.fillRect(0, 0, w, h); g.restore(); }
  function spaced(g, text, x, y, track) { var cx = x; for (var i = 0; i < text.length; i++) { g.fillText(text[i], cx, y); cx += g.measureText(text[i]).width + track; } return cx - track - x; }
  function spacedW(g, text, track) { var w = 0; for (var i = 0; i < text.length; i++) w += g.measureText(text[i]).width + track; return w - track; }

  /* ---------- exam paper (420 x 560 units, drawn at 2x) ---------- */
  var PW = 420, PH = 560, BW = 280, BH = 380;
  var EX = [
    { k: 'text', s: 'EXAMINATION PAPER', x: 36, y: 62, f: '800 22px Inter', tr: 2.4, c: C.ink, t0: 1.95, t1: 2.1 },
    { k: 'text', s: 'SECTION A', x: 36, y: 86, f: '600 11px Inter', tr: 2.2, c: C.muted, t0: 2.09, t1: 2.13 },
    { k: 'line', p: [[36, 104], [384, 104]], w: 2, c: C.ink, t0: 2.12, t1: 2.16 },
    { k: 'text', s: '1.', x: 36, y: 157, f: '600 15px Inter', tr: 0, c: C.ink, t0: 2.16, t1: 2.175 },
    { k: 'line', p: [[62, 154], [336, 154]], w: 1.4, c: C.muted, t0: 2.175, t1: 2.2 },
    { k: 'line', p: [[62, 182], [336, 182]], w: 1.4, c: C.muted, t0: 2.2, t1: 2.225 },
    { k: 'text', s: '2.', x: 36, y: 235, f: '600 15px Inter', tr: 0, c: C.ink, t0: 2.225, t1: 2.24 },
    { k: 'line', p: [[62, 232], [336, 232]], w: 1.4, c: C.muted, t0: 2.24, t1: 2.265 },
    { k: 'line', p: [[62, 260], [336, 260]], w: 1.4, c: C.muted, t0: 2.265, t1: 2.29 },
    { k: 'text', s: '3.', x: 36, y: 313, f: '600 15px Inter', tr: 0, c: C.ink, t0: 2.29, t1: 2.3 },
    { k: 'line', p: [[62, 310], [336, 310]], w: 1.4, c: C.muted, t0: 2.3, t1: 2.32 },
    { k: 'line', p: [[42, 344], [378, 344], [378, 496], [42, 496], [42, 344]], w: 1.6, c: C.muted, t0: 2.32, t1: 2.365 },
    { k: 'text', s: 'ANSWER', x: 54, y: 368, f: '600 10px Inter', tr: 2.4, c: C.muted, t0: 2.355, t1: 2.375 }
  ];
  (function () {
    function smooth(p) { var o = [p[0]]; for (var i = 0; i < p.length - 1; i++) { var a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, p.length - 1)];
      for (var n = 1; n <= 6; n++) { var t = n / 6, t2 = t * t, t3 = t2 * t;
        o.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); })); } } return o; }
    function stroke(pts, t0, t1, w) { EX.push({ k: 'line', p: smooth(pts).map(function (q) { return [371 + (q[0] - 400) * 0.13, 158 + (q[1] - 398) * 0.13]; }), w: w, c: '#dc2b1f', t0: t0, t1: t1 }); }
    stroke([[257, 603], [262, 500], [287, 385], [322, 295], [366, 238]], 2.352, 2.364, 4.2);
    stroke([[366, 238], [386, 325], [398, 435], [403, 550]], 2.364, 2.374, 4.2);
    stroke([[227, 486], [295, 440], [375, 403], [455, 383]], 2.374, 2.382, 4.2);
    stroke([[545, 238], [551, 300], [564, 345], [584, 382]], 2.382, 2.388, 3);
    stroke([[510, 354], [548, 323], [590, 304], [624, 297]], 2.388, 2.394, 3);
    stroke([[515, 113], [430, 108], [320, 128], [215, 180], [135, 265], [95, 370], [97, 465], [140, 550], [225, 630], [320, 678], [420, 688], [520, 668], [605, 620], [672, 540], [706, 440], [710, 340], [682, 255], [620, 186], [540, 153], [478, 156], [430, 172]], 2.394, 2.427, 3.3);
  })();
  function polyLen(p) { var L = 0; for (var i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
  function polyAt(p, q) { var L = polyLen(p) * q; for (var i = 1; i < p.length; i++) { var s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (L <= s || i === p.length - 1) { var r = s ? clamp(L / s, 0, 1) : 0; return [lerp(p[i - 1][0], p[i][0], r), lerp(p[i - 1][1], p[i][1], r)]; } L -= s; } return p[p.length - 1]; }
  function polyPart(g, p, q) { var L = polyLen(p) * q; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) { var s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (L >= s) { g.lineTo(p[i][0], p[i][1]); L -= s; } else { var r = L / s; g.lineTo(lerp(p[i - 1][0], p[i][0], r), lerp(p[i - 1][1], p[i][1], r)); break; } } g.stroke(); }

  function drawExam(g, t) {
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = C.paper; g.fillRect(0, 0, PW, PH);
    g.setTransform(1, 0, 0, 1, 0, 0); grain(g, PW * 2, PH * 2, 0.55); g.setTransform(2, 0, 0, 2, 0, 0);
    var fg = g.createLinearGradient(0, 0, PW, PH); fg.addColorStop(0, 'rgba(255,255,255,0)'); fg.addColorStop(0.42, 'rgba(255,255,255,0)'); fg.addColorStop(0.5, 'rgba(123,113,102,0.035)'); fg.addColorStop(0.58, 'rgba(255,255,255,0.06)'); fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg; g.fillRect(0, 0, PW, PH);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.textBaseline = 'alphabetic';
    for (var i = 0; i < EX.length; i++) {
      var e = EX[i], q = seg(t, e.t0, e.t1); if (q <= 0) continue;
      if (e.k === 'text') {
        g.font = e.f; var w = spacedW(g, e.s, e.tr);
        g.save(); g.beginPath(); g.rect(e.x - 4, e.y - 30, (w + 8) * q, 40); g.clip(); g.fillStyle = e.c; spaced(g, e.s, e.x, e.y, e.tr); g.restore();
      } else { g.strokeStyle = e.c; g.lineWidth = e.w; polyPart(g, e.p, e.tick ? eO(q) : q); }
    }
  }
  function examPoint(t) { /* writing point in paper units, or null */
    var prev = null;
    for (var i = 0; i < EX.length; i++) {
      var e = EX[i];
      if (t < e.t0) { var start = e.k === 'text' ? [e.x, e.y - 7] : e.p[0]; if (!prev) return { p: start, down: false }; var hp = seg(t, prev.t1, e.t0); var pe = prev.end; return { p: [lerp(pe[0], start[0], eIO(hp)), lerp(pe[1], start[1], eIO(hp)) - Math.sin(Math.PI * hp) * 10], down: false }; }
      var end;
      if (e.k === 'text') { ctx.font = e.f; var w = spacedW(ctx, e.s, e.tr); end = [e.x + w, e.y - 7]; if (t <= e.t1) { var q = seg(t, e.t0, e.t1); return { p: [e.x + w * q, e.y - 7 + Math.sin(q * 40) * 3], down: true }; } }
      else { end = e.p[e.p.length - 1]; if (t <= e.t1) { var q2 = seg(t, e.t0, e.t1); return { p: polyAt(e.p, e.tick ? eO(q2) : q2), down: true }; } }
      prev = { t1: e.t1, end: end };
    }
    return { p: prev.end, down: false };
  }

  /* ---------- covers (280 x 380 units, 2x) ---------- */
  function makeCovers() {
    TEX.exam = mk(PW * 2, PH * 2); drawExam(TEX.exam.getContext('2d'), 99);
    TEX.examLive = mk(PW * 2, PH * 2);
    TEX.blank = mk(PW * 2, PH * 2); drawExam(TEX.blank.getContext('2d'), -1);
  }
  /* the three uploaded 3D products: Past Papers, Expert Notes, SLOs (natural size in px; model height = 380) */
  var NAT = [0.1501 * 380 / 0.209, 380, 0.0101 * 380 / 0.209];
  var BOOKS = [{ d: NAT[2] }, { d: NAT[2] }, { d: NAT[2] }];

  /* ---------- 3D ---------- */
  var cam3 = { tx: 0, ty: 0, tz: 0, yaw: 0, pitch: 0 };
  function rX(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }
  function rY(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; }
  function rZ(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }
  function view(p) { var v = [p[0] - cam3.tx, p[1] - cam3.ty, p[2] - cam3.tz]; v = rY(v, cam3.yaw); return rX(v, cam3.pitch); }
  function proj(v) { var z = v[2] + F, s = F / Math.max(z, 60); return { x: 960 + v[0] * s, y: 540 + v[1] * s, z: v[2], s: s }; }
  function project(p) { return proj(view(p)); }
  function orient(o, p) { return rY(rX(rZ(p, o.rot[2]), o.rot[0]), o.rot[1]); }
  var LIGHT = (function () { var l = [-0.35, -0.75, -0.55], n = Math.hypot(l[0], l[1], l[2]); return [l[0] / n, l[1] / n, l[2] / n]; })();
  var FACES = [
    { i: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]], n: [0, 0, -1], kind: 'front' },
    { i: [[1, -1, 1], [-1, -1, 1], [-1, 1, 1], [1, 1, 1]], n: [0, 0, 1], kind: 'back' },
    { i: [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], n: [1, 0, 0], kind: 'page' },
    { i: [[-1, 1, -1], [-1, -1, -1], [-1, -1, 1], [-1, 1, 1]], n: [-1, 0, 0], kind: 'spine' },
    { i: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], n: [0, -1, 0], kind: 'page' },
    { i: [[1, 1, -1], [-1, 1, -1], [-1, 1, 1], [1, 1, 1]], n: [0, 1, 0], kind: 'page' }
  ];
  function poly(g, pts) { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.closePath(); }
  function hull(pts) {
    var p = pts.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; });
    function cr(o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }
    var lo = [], up = [], i;
    for (i = 0; i < p.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p[i]) <= 0) lo.pop(); lo.push(p[i]); }
    for (i = p.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p[i]) <= 0) up.pop(); up.push(p[i]); }
    up.pop(); lo.pop(); return lo.concat(up);
  }
  /* box: {pos, size:[w,h,d], rot:[rx,ry,rz], sc:[sx,sy,sz], pz, tex, tex2, mix, cover, spine, edge, alpha, shadow} */
  function drawBox(o) {
    var w = o.size[0] / 2, h = o.size[1] / 2, d = o.size[2] / 2, sc = o.sc || [1, 1, 1], pz = o.pz || 0;
    function vert(s) { var l = [s[0] * w * sc[0], s[1] * h * sc[1], pz + (s[2] * d - pz) * sc[2]]; var r = orient(o, l); return view([r[0] + o.pos[0], r[1] + o.pos[1], r[2] + o.pos[2]]); }
    var all = [], fl = [];
    for (var f = 0; f < FACES.length; f++) {
      var fa = FACES[f], vs = fa.i.map(vert), ps = vs.map(proj);
      var nw = orient(o, fa.n); var nv = rX(rY(nw, cam3.yaw), cam3.pitch);
      var cx = (vs[0][0] + vs[2][0]) / 2, cy = (vs[0][1] + vs[2][1]) / 2, cz = (vs[0][2] + vs[2][2]) / 2 + F;
      var vis = -(nv[0] * cx + nv[1] * cy + nv[2] * cz) > 0;
      all = all.concat(ps);
      if (vis) fl.push({ fa: fa, ps: ps, z: cz, nv: nv });
    }
    fl.sort(function (a, b) { return b.z - a.z; });
    ctx.save(); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    if (o.shadow) {
      var hp = hull(all); var sh = o.shadow;
      ctx.save(); ctx.shadowColor = 'rgba(42,37,33,' + sh.a + ')'; ctx.shadowBlur = sh.b * cz2(); ctx.shadowOffsetX = sh.x * cz2(); ctx.shadowOffsetY = sh.y * cz2();
      ctx.fillStyle = o.cover; poly(ctx, hp); ctx.fill(); ctx.restore();
    }
    for (var i = 0; i < fl.length; i++) {
      var F0 = fl[i], ps2 = F0.ps, kind = F0.fa.kind;
      var lam = F0.nv[0] * LIGHT[0] + F0.nv[1] * LIGHT[1] + F0.nv[2] * LIGHT[2];
      var col = kind === 'page' ? (o.edge || C.paper) : kind === 'spine' ? o.spine : o.cover;
      poly(ctx, ps2); ctx.fillStyle = col; ctx.fill();
      if (kind === 'front' && o.tex) {
        ctx.save(); poly(ctx, ps2); ctx.clip();
        var drawT = function (tc, a) { if (!tc || a <= 0) return; ctx.save(); ctx.globalAlpha *= a; var p0 = ps2[0], p1 = ps2[1], p3 = ps2[3]; ctx.transform((p1.x - p0.x) / tc.width, (p1.y - p0.y) / tc.width, (p3.x - p0.x) / tc.height, (p3.y - p0.y) / tc.height, p0.x, p0.y); ctx.drawImage(tc, 0, 0); ctx.restore(); };
        drawT(o.tex, 1 - (o.mix || 0)); drawT(o.tex2, o.mix || 0);
        ctx.restore();
      }
      if (kind === 'page' && o.size[2] * sc[2] > 3) {
        ctx.save(); poly(ctx, ps2); ctx.clip(); ctx.strokeStyle = 'rgba(123,113,102,0.28)'; ctx.lineWidth = 0.8;
        var n = Math.max(2, Math.round(o.size[2] / 3));
        for (var q = 1; q < n; q++) { var r = q / n; ctx.beginPath(); ctx.moveTo(lerp(ps2[0].x, ps2[3].x, r), lerp(ps2[0].y, ps2[3].y, r)); ctx.lineTo(lerp(ps2[1].x, ps2[2].x, r), lerp(ps2[1].y, ps2[2].y, r)); ctx.stroke(); }
        ctx.restore();
      }
      var shade = clamp(0.55 + 0.5 * lam, 0.5, 1.04);
      poly(ctx, ps2);
      if (shade < 1) { ctx.fillStyle = 'rgba(42,37,33,' + ((1 - shade) * 0.55).toFixed(3) + ')'; ctx.fill(); }
      else { ctx.fillStyle = 'rgba(255,252,245,' + ((shade - 1) * 1.2).toFixed(3) + ')'; ctx.fill(); }
      ctx.strokeStyle = 'rgba(42,37,33,0.10)'; ctx.lineWidth = 0.7; ctx.stroke();
    }
    ctx.restore();
    return all;
  }
  var CAMZ = 1; function cz2() { return CAMZ; }
  /* a 3D product from the uploaded models, rendered by media/books3d.js and composited with a soft contact shadow */
  function bookMap(o) {
    var sz = o.size, sc = o.sc || [1, 1, 1], pz = o.pz || 0;
    return function (l) {
      var x = l[0] * sz[0] / NAT[0] * sc[0], y = l[1] * sz[1] / NAT[1] * sc[1], z = pz + (l[2] * sz[2] / NAT[2] - pz) * sc[2];
      var r = orient(o, [x, y, z]); return view([r[0] + o.pos[0], r[1] + o.pos[1], r[2] + o.pos[2]]);
    };
  }
  function drawBook(o, c2) {
    var GL = window.SPS_GL;
    if (!o.model || !GL) { if (!o.model) drawBox(o); return; }
    var f = bookMap(o), O = f([0, 0, 0]), X = f([1, 0, 0]), Y = f([0, 1, 0]), Z = f([0, 0, 1]);
    var A = [X[0] - O[0], X[1] - O[1], X[2] - O[2], Y[0] - O[0], Y[1] - O[1], Y[2] - O[2], Z[0] - O[0], Z[1] - O[1], Z[2] - O[2], O[0], O[1], O[2]];
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (var k = 0; k < 8; k++) {
      var v = f([(k & 1 ? 0.5 : -0.5) * NAT[0] * 1.04, (k & 2 ? 0.5 : -0.5) * NAT[1] * 1.04, (k & 4 ? 0.5 : -0.5) * NAT[2] * 1.3]), pp = proj(v);
      var sx = c2.z * pp.x + 960 - c2.fx * c2.z, sy = c2.z * pp.y + 540 - c2.fy * c2.z;
      x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy);
    }
    var pad = 24, rx = Math.max(0, Math.floor(x0 - pad)), ry = Math.max(0, Math.floor(y0 - pad));
    var rw = Math.min(W, Math.ceil(x1 + pad)) - rx, rh = Math.min(H, Math.ceil(y1 + pad)) - ry;
    if (rw <= 0 || rh <= 0) return;
    var glc = GL.renderBook(o.i, A, c2, [rx, ry, rw, rh]);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    var sh = o.shadow;
    if (sh) { ctx.shadowColor = 'rgba(42,37,33,' + sh.a + ')'; ctx.shadowBlur = sh.b * c2.z; ctx.shadowOffsetX = sh.x * c2.z; ctx.shadowOffsetY = sh.y * c2.z; }
    ctx.drawImage(glc, rx, ry, rw, rh, rx, ry, rw, rh);
    ctx.restore();
  }
  function boxPoint(o, u, v) { var l = [-o.size[0] / 2 + u * o.size[0], -o.size[1] / 2 + v * o.size[1], -o.size[2] / 2]; var r = orient(o, l); return project([r[0] + o.pos[0], r[1] + o.pos[1], r[2] + o.pos[2]]); }

  /* ---------- the nib / drop ---------- */
  var NIB_FREE = [[3, 0], [40, 63], [45, 92], [42, 122], [34, 142], [17, 151], [0, 153], [-17, 151], [-34, 142], [-42, 122], [-45, 92], [-40, 63], [-3, 0]];
  var NIB_DOCK = [[4, 0], [40, 63], [40, 82], [40, 100], [40, 112], [20, 112], [0, 112], [-20, 112], [-40, 112], [-40, 100], [-40, 82], [-40, 63], [-4, 0]];
  function dropKeys(L, w, m) { var out = []; for (var k = 0; k < 13; k++) { var th = Math.PI * (1 - k / 6); var sx = Math.sin(th) * Math.pow(Math.abs(Math.sin(th / 2)), m); out.push([(L / 2) * w * sx, (L / 2) * (1 + Math.cos(th))]); } return out; }
  function smoothPath(g, pts) {
    var n = pts.length; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 0; i < n - 1; i++) {
      var p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n - 1)];
      if (i === 0 || i === n - 2) { g.lineTo(p2[0], p2[1]); continue; }
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    g.closePath();
  }
  /* n: {x,y (tip anchor), rot, scale, yaw, m (0 drop..1 nib), dock, drop:{L,w,mm}, ink, metal, alpha, bead, shadow} */
  function drawNib(n) {
    var sc = n.scale, m = n.m == null ? 1 : n.m, dock = n.dock || 0;
    var dk = n.drop ? dropKeys(n.drop.L / sc, n.drop.w, n.drop.mm) : NIB_FREE;
    var pts = [];
    for (var i = 0; i < 13; i++) { var nx = lerp(NIB_FREE[i][0], NIB_DOCK[i][0], dock), ny = lerp(NIB_FREE[i][1], NIB_DOCK[i][1], dock); var mi = n.ms ? n.ms[i] : m; pts.push([lerp(dk[i][0], nx, mi), lerp(dk[i][1], ny, mi)]); }
    var yawc = Math.cos(n.yaw || 0); var sx = lerp(1, Math.max(0.12, Math.abs(yawc)), m);
    ctx.save(); ctx.globalAlpha = n.alpha == null ? 1 : n.alpha;
    ctx.translate(n.x, n.y); ctx.rotate(n.rot || 0); ctx.scale(sc * sx, sc);
    var sh = n.shadow == null ? 1 : n.shadow;
    if (sh > 0) { ctx.save(); ctx.shadowColor = 'rgba(42,37,33,' + (0.22 * sh) + ')'; ctx.shadowBlur = 22 * sc * CAMZ; var rr = -(n.rot || 0); ctx.shadowOffsetX = (Math.cos(rr) * 10 - Math.sin(rr) * 26) * 0 + 12 * sc * CAMZ; ctx.shadowOffsetY = 26 * sc * CAMZ; smoothPath(ctx, pts); ctx.fillStyle = n.ink || C.ink; ctx.fill(); ctx.restore(); }
    smoothPath(ctx, pts); ctx.fillStyle = n.ink || C.ink; ctx.fill();
    var met = n.metal == null ? m : n.metal;
    if (met > 0) {
      var hl = clamp(0.5 + Math.sin(n.yaw || 0) * 0.9 + (n.glint || 0), 0.08, 0.92);
      var gr = ctx.createLinearGradient(-46, 0, 46, 0);
      gr.addColorStop(0, '#2f2925'); gr.addColorStop(clamp(hl - 0.3, 0.02, 0.9), '#6f665d'); gr.addColorStop(hl, '#f4eee4'); gr.addColorStop(clamp(hl + 0.12, 0.1, 0.97), '#a99f93'); gr.addColorStop(1, '#3a332e');
      ctx.save(); ctx.globalAlpha *= met; smoothPath(ctx, pts); ctx.fillStyle = gr; ctx.fill();
      var gv = ctx.createLinearGradient(0, 0, 0, 153); gv.addColorStop(0, 'rgba(42,37,33,0.35)'); gv.addColorStop(0.35, 'rgba(255,250,240,0.0)'); gv.addColorStop(0.75, 'rgba(255,250,240,0.12)'); gv.addColorStop(1, 'rgba(42,37,33,0.25)');
      ctx.fillStyle = gv; ctx.fill();
      ctx.strokeStyle = 'rgba(42,37,33,0.55)'; ctx.lineWidth = 1.1 / sc; ctx.stroke();
      ctx.strokeStyle = 'rgba(42,37,33,0.85)'; ctx.lineCap = 'round'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 57); ctx.stroke();
      ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 68); ctx.lineTo(0, lerp(96, 110, dock)); ctx.stroke();
      ctx.fillStyle = '#2a2521'; ctx.beginPath(); ctx.arc(0, 62, 5.6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha *= (1 - dock);
      ctx.strokeStyle = 'rgba(42,37,33,0.35)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-30, 112); ctx.quadraticCurveTo(0, 100, 30, 112); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-26, 124); ctx.quadraticCurveTo(0, 113, 26, 124); ctx.stroke();
      ctx.fillStyle = 'rgba(42,37,33,0.75)'; ctx.beginPath(); ctx.moveTo(-2.5, 0); ctx.lineTo(2.5, 0); ctx.lineTo(4, 9); ctx.lineTo(-4, 9); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (met < 1 && n.drop) {
      ctx.save(); ctx.globalAlpha *= 0.55 * (1 - met); ctx.fillStyle = '#fbf8f1';
      var c0 = dk[2], c1 = dk[3]; ctx.beginPath(); ctx.ellipse((c0[0] + c1[0]) * 0.25, (c0[1] + c1[1]) * 0.5, Math.max(1, Math.abs(c0[0]) * 0.22), Math.max(1.5, (n.drop ? n.drop.L / sc : 30) * 0.12), 0.3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    if (n.bead > 0) { ctx.fillStyle = C.terra; ctx.beginPath(); ctx.ellipse(0, -n.bead * 0.9 / 1, n.bead, n.bead * 1.15, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(251,248,241,0.55)'; ctx.beginPath(); ctx.arc(-n.bead * 0.35, -n.bead * 1.2, n.bead * 0.28, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  /* ---------- opening: the ink bottle arrives, is shaken, uncapped and tipped; one drop falls and becomes the nib ---------- */
  var NIB_HOME = { x: 960, y: 690, scale: 2.2 };
  var INTRO = 7.1;                       /* seconds of real time used by the opening */
  var PINCH = 4.95, LIPX = 80, LIPY = -126, DEPTH = 1500;

  function bottlePose(T) {
    var inQ = eS(seg(T, 0.2, 1.35));
    var x = 960, y = lerp(690, 590, inQ), rot = 0, scale = lerp(1.42, 1.55, inQ), alpha = eIOs(seg(T, 0.2, 0.85));
    /* shake: a smooth envelope around four up-and-down strokes */
    var u = seg(T, 1.65, 3.05), env = Math.pow(Math.sin(Math.PI * u), 1.3), ph = u * Math.PI * 2 * 4;
    y -= env * 92 * Math.sin(ph);
    rot += env * 0.055 * Math.sin(ph - 0.7);
    var slosh = env * 24 * Math.sin(ph - 1.5) + 7 * Math.sin((T - 3.05) * 13) * Math.exp(-Math.max(0, T - 3.05) * 3.2) * seg(T, 3.0, 3.1);
    /* tip over where it is, so the lip ends up exactly on the centre line */
    var p = eS(seg(T, 3.5, 4.55));
    x = lerp(x, 859, p); y = lerp(y, 505, p); scale = lerp(scale, 1.25, p); rot += 2.0 * eS(seg(T, 3.55, 4.6));
    rot -= 0.18 * eIO(seg(T, 5.05, 5.8));
    return { x: x, y: y, rot: rot, scale: scale, slosh: slosh, alpha: alpha };
  }
  function toWorld(b, lx, ly) { var c = Math.cos(b.rot), s = Math.sin(b.rot); return [b.x + b.scale * (lx * c - ly * s), b.y + b.scale * (lx * s + ly * c)]; }

  function bottlePath(g) {
    g.beginPath();
    g.moveTo(-80, -126); g.lineTo(-80, -96);
    g.bezierCurveTo(-80, -78, -132, -76, -134, -52);
    g.quadraticCurveTo(-146, 20, -150, 76);
    g.quadraticCurveTo(-151, 100, -126, 101);
    g.lineTo(126, 101); g.quadraticCurveTo(151, 100, 150, 76);
    g.quadraticCurveTo(146, 20, 134, -52);
    g.bezierCurveTo(132, -76, 80, -78, 80, -96);
    g.lineTo(80, -126); g.closePath();
  }
  function inkPath(g) {
    g.beginPath();
    g.moveTo(-70, -126); g.lineTo(-70, -92);
    g.bezierCurveTo(-70, -70, -120, -68, -123, -46);
    g.quadraticCurveTo(-134, 16, -136, 64);
    g.quadraticCurveTo(-136, 80, -118, 80);
    g.lineTo(118, 80); g.quadraticCurveTo(136, 80, 136, 64);
    g.quadraticCurveTo(134, 16, 123, -46);
    g.bezierCurveTo(120, -68, 70, -70, 70, -92);
    g.lineTo(70, -126); g.closePath();
  }
  /* ink keeps a level surface at any tilt: sample the cavity once, then find the height that holds the same volume */
  var INK_PTS = null;
  function inkLevel(rot, fill) {
    if (!INK_PTS) { INK_PTS = []; var g = mk(4, 4).getContext('2d'); inkPath(g); for (var yy = -124; yy < 80; yy += 6) for (var xx = -134; xx < 136; xx += 6) if (g.isPointInPath(xx, yy)) INK_PTS.push([xx, yy]); }
    var s = Math.sin(rot), c = Math.cos(rot), h = [];
    for (var i = 0; i < INK_PTS.length; i++) h.push(INK_PTS[i][0] * s + INK_PTS[i][1] * c);
    h.sort(function (a, b) { return a - b; });
    var k = (1 - fill) * (h.length - 1), k0 = Math.floor(k);
    return lerp(h[k0], h[Math.min(k0 + 1, h.length - 1)], k - k0);
  }
  function drawBottle(T) {
    var b = bottlePose(T); if (b.alpha <= 0.002) return;
    var upright = 1 - seg(T, 3.5, 4.0);
    if (upright > 0) { /* soft floor shadow */
      var near = clamp((b.y - 480) / 200, 0, 1);
      ctx.save(); ctx.globalAlpha = lerp(0.09, 0.2, near) * b.alpha * upright; ctx.translate(b.x, 790); ctx.scale(1, 0.14);
      var sr = lerp(330, 270, near), sg = ctx.createRadialGradient(0, 0, 0, 0, 0, sr); sg.addColorStop(0, 'rgba(42,37,33,1)'); sg.addColorStop(1, 'rgba(42,37,33,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, sr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = b.alpha; ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.scale(b.scale, b.scale);
    ctx.save(); ctx.shadowColor = 'rgba(42,37,33,0.20)'; ctx.shadowBlur = 40; ctx.shadowOffsetX = 14; ctx.shadowOffsetY = 26;
    bottlePath(ctx); ctx.fillStyle = '#ebe3d6'; ctx.fill(); ctx.restore();
    var gg = ctx.createLinearGradient(-150, 0, 150, 0);
    gg.addColorStop(0, 'rgba(255,255,255,0.55)'); gg.addColorStop(0.12, 'rgba(235,227,214,0.2)'); gg.addColorStop(0.5, 'rgba(210,200,186,0.15)'); gg.addColorStop(0.9, 'rgba(255,255,255,0.25)'); gg.addColorStop(1, 'rgba(123,113,102,0.35)');
    bottlePath(ctx); ctx.fillStyle = gg; ctx.fill();
    /* ink */
    var fill = 0.68 - 0.05 * eIO(seg(T, 4.3, 5.4));
    var lev = inkLevel(b.rot, fill);
    ctx.save(); inkPath(ctx); ctx.clip(); ctx.rotate(-b.rot);
    function surf(x) { return lev + Math.sin(x * 0.03 + T * 11) * Math.abs(b.slosh) * 0.2 + b.slosh * (x / 150) * 0.8; }
    ctx.beginPath(); ctx.moveTo(-220, surf(-220));
    for (var xs = -210; xs <= 220; xs += 10) ctx.lineTo(xs, surf(xs));
    ctx.lineTo(220, 260); ctx.lineTo(-220, 260); ctx.closePath();
    var ig = ctx.createLinearGradient(-150, 0, 150, 0);
    ig.addColorStop(0, '#15120f'); ig.addColorStop(0.18, '#2a2521'); ig.addColorStop(0.3, '#3b3430'); ig.addColorStop(0.42, '#221e1b'); ig.addColorStop(1, '#141110');
    ctx.fillStyle = ig; ctx.fill();
    ctx.strokeStyle = 'rgba(251,248,241,0.24)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-220, surf(-220));
    for (var x2 = -210; x2 <= 220; x2 += 10) ctx.lineTo(x2, surf(x2)); ctx.stroke(); ctx.restore();
    /* matte label */
    ctx.fillStyle = 'rgba(24,20,18,0.94)'; ctx.beginPath(); ctx.moveTo(-100, -18); ctx.lineTo(100, -18); ctx.lineTo(104, 58); ctx.lineTo(-104, 58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(251,248,241,0.3)'; ctx.lineWidth = 1.2; ctx.strokeRect(-92, -11, 184, 62);
    ctx.fillStyle = 'rgba(251,248,241,0.85)'; ctx.beginPath(); ctx.moveTo(0, 1); ctx.bezierCurveTo(7, 12, 14, 18, 14, 27); ctx.arc(0, 27, 14, 0, Math.PI); ctx.bezierCurveTo(-14, 18, -7, 12, 0, 1); ctx.fill();
    /* thick base and glass highlights */
    var bg2 = ctx.createLinearGradient(0, 80, 0, 101); bg2.addColorStop(0, 'rgba(42,37,33,0.4)'); bg2.addColorStop(0.3, 'rgba(255,255,255,0.35)'); bg2.addColorStop(1, 'rgba(123,113,102,0.25)');
    ctx.save(); bottlePath(ctx); ctx.clip(); ctx.fillStyle = bg2; ctx.fillRect(-160, 80, 320, 22);
    var hl = ctx.createLinearGradient(-142, 0, -118, 0); hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(0.5, 'rgba(255,255,255,0.6)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hl; ctx.beginPath(); ctx.moveTo(-136, -40); ctx.quadraticCurveTo(-142, 20, -142, 70); ctx.lineTo(-122, 70); ctx.quadraticCurveTo(-122, 20, -118, -40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(117, -30, 6, 96);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-72, -122, 7, 32);
    ctx.restore();
    bottlePath(ctx); ctx.strokeStyle = 'rgba(42,37,33,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
    /* mouth */
    ctx.fillStyle = '#e9e0d2'; ctx.beginPath(); ctx.ellipse(0, -126, 86, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(42,37,33,0.4)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#1b1714'; ctx.beginPath(); ctx.ellipse(0, -126, 68, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawCap(T, b);
  }
  function drawCap(T, b) {
    var q = seg(T, 3.05, 3.75); if (q >= 1) return;
    var twist = eIO(seg(T, 3.05, 3.4)), fly = eIO(seg(T, 3.25, 3.75));
    var pos = toWorld(b, 0, -137);
    ctx.save(); ctx.globalAlpha = b.alpha * (1 - eIO(seg(T, 3.45, 3.75)));
    ctx.translate(pos[0] + 210 * fly, pos[1] - 18 * twist * b.scale - 130 * fly); ctx.rotate(b.rot + 0.55 * fly); ctx.scale(b.scale, b.scale);
    var g = ctx.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, '#171311'); g.addColorStop(0.22, '#4a423c'); g.addColorStop(0.4, '#2a2521'); g.addColorStop(1, '#120f0d');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-92, -30, 184, 50, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(251,248,241,0.14)'; ctx.lineWidth = 2;
    for (var k = 0; k < 22; k++) { var a = (k / 22) * Math.PI * 2 + twist * 2.6; if (Math.cos(a) <= 0) continue; var rx = Math.sin(a) * 87; ctx.beginPath(); ctx.moveTo(rx, -21); ctx.lineTo(rx, 13); ctx.stroke(); }
    ctx.fillStyle = 'rgba(251,248,241,0.10)'; ctx.beginPath(); ctx.ellipse(0, -28, 82, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* the drop hanging from the lip: a bead that swells, stretches a neck and lets go */
  var HANG = 56, BR = 21;
  function drawLip(T) {
    if (T < 4.25 || T > 5.9) return;
    var b = bottlePose(T), lp = toWorld(b, LIPX, LIPY);
    ctx.save(); ctx.globalAlpha = b.alpha; ctx.fillStyle = C.ink;
    var grow = eS(seg(T, 4.25, PINCH));
    if (T < PINCH) {
      var cy = lp[1] + lerp(1, HANG, grow * grow), r = lerp(4, BR, eO(grow)), neck = lerp(r * 0.85, 1.4, eI(seg(T, 4.5, PINCH)));
      var h = cy - lp[1];
      ctx.beginPath(); ctx.moveTo(lp[0] - 11, lp[1] - 4);
      ctx.bezierCurveTo(lp[0] - neck, lp[1] + h * 0.25, lp[0] - neck, lp[1] + h * 0.55, lp[0] - r * 0.86, cy - r * 0.5);
      ctx.arc(lp[0], cy, r, Math.PI * 1.17, Math.PI * -0.17, true);
      ctx.bezierCurveTo(lp[0] + neck, lp[1] + h * 0.55, lp[0] + neck, lp[1] + h * 0.25, lp[0] + 11, lp[1] - 4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(251,248,241,0.55)'; ctx.beginPath(); ctx.ellipse(lp[0] - r * 0.38, cy - r * 0.1, r * 0.16, r * 0.3, 0.3, 0, Math.PI * 2); ctx.fill();
    } else {
      var back = eO(seg(T, PINCH, PINCH + 0.3)), len = lerp(26, 3, back);
      ctx.beginPath(); ctx.moveTo(lp[0] - 10, lp[1] - 4); ctx.quadraticCurveTo(lp[0], lp[1] + len * 1.6, lp[0] + 10, lp[1] - 4); ctx.fill();
      var tau = T - PINCH; /* one small satellite bead */
      ctx.globalAlpha = b.alpha * (1 - seg(T, 5.15, 5.45)); ctx.beginPath(); ctx.arc(lp[0], lp[1] + 24 + 260 * tau * tau + 60 * tau, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* the whole outline flows from drop to nib together, the shoulders a breath later */
  var MDELAY = [0, 0, 0, 0.02, 0.01, 0, 0, 0, 0.01, 0.02, 0, 0, 0];
  function introNib(T) {
    var b = bottlePose(PINCH), lp = toWorld(b, LIPX, LIPY);
    var tau = T - PINCH, y0 = lp[1] + HANG + BR, y = dropWorldY(T);
    var x = lerp(lp[0], NIB_HOME.x, eIO(seg(T, PINCH, 6.2)));
    var wob = Math.exp(-tau * 3.4) * Math.cos(tau * 20);
    var L = lerp(58, 66, seg(tau, 0, 0.5)) + 18 * wob;
    var ms = MDELAY.map(function (d) { return eS(seg(T, 5.3 + d, 6.2 + d)); });
    var m = eS(seg(T, 5.4, 6.2));
    var yaw = track(T, [[5.35, 0], [5.9, -0.95, eIOs], [6.5, 0.32, eIOs], [7.1, 0.12 * Math.sin(6), eIOs]]);
    return { x: x, y: y, rot: Math.PI + 0.62 * eS(seg(T, 6.45, INTRO)), scale: lerp(1, NIB_HOME.scale, eS(seg(T, 5.05, 6.35))),
      yaw: yaw, m: m, ms: ms, drop: { L: L, w: 0.98 * Math.sqrt(58 / L), mm: 1.15 }, metal: eS(seg(T, 5.6, 6.35)),
      bead: beadAt(1.0) * eIO(seg(T, 6.6, INTRO)), shadow: m };
  }
  /* the drop falls a long way and the camera travels down with it */
  function dropStartY() { var b = bottlePose(PINCH); return toWorld(b, LIPX, LIPY)[1] + HANG + BR; }
  function dropWorldY(T) { var y0 = dropStartY(); return lerp(y0, NIB_HOME.y + DEPTH, eS(seg(T, PINCH, 7.0))); }
  function camDrop(T) { if (T <= PINCH) return 0; var y0 = dropStartY(); return dropWorldY(T) - track(T, [[PINCH, y0], [5.9, 590, eIOs], [7.0, NIB_HOME.y, eIOs]]); }
  var DUST = 'A7\u03c0B+3\u221aM=9\u03a3x\u00f7C5%';
  function drawDust(T, cy) { /* faint letters at different depths, so the downward move can be felt */
    var a = eIO(seg(T, 5.0, 5.5)) * (1 - eIO(seg(T, 6.35, 7.05))); if (a <= 0) return;
    var r = mulberry(21); ctx.save(); ctx.textAlign = 'center';
    for (var i = 0; i < 44; i++) {
      var depth = 0.3 + r() * 0.7, x = 90 + r() * 1740, by = 200 + r() * 2200, rot = (r() - 0.5) * 0.9, y = by - cy * depth;
      if (Math.abs(x - 960) < 150) x += x < 960 ? -200 : 200;
      if (y < -40 || y > H + 40) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a * (0.07 + 0.16 * depth); ctx.fillStyle = i % 7 === 0 ? C.terra : C.ink;
      ctx.font = '600 ' + Math.round(14 + 30 * depth) + 'px Inter'; ctx.fillText(DUST[i % DUST.length], 0, 0); ctx.restore();
    }
    ctx.restore();
  }
  function drawIntro(T) {
    var cy = camDrop(T);
    drawDust(T, cy);
    ctx.save(); ctx.translate(0, -cy);
    drawBottle(T); drawLip(T);
    if (T >= PINCH) drawNib(introNib(T));
    ctx.restore();
  }
  function beadAt(t) { return t < 1.1 ? Math.sin(Math.PI * seg(t, 0.78, 1.1)) * 7 * (t < 0.92 ? eO(seg(t, 0.78, 0.92)) : 1) : 0; }

  /* ---------- scene 2: outline + paper ---------- */
  var OUT = [[750, 820], [1170, 820], [1170, 260], [750, 260], [750, 820]];
  function outlineQ(t) { return eIOs(seg(t, 1.22, 1.74)); }
  /* the nib first glides (pen up) to the corner of the sheet, then draws its edge */
  function nibOnOutline(t) { if (t < 1.22) { var k = eIO(seg(t, 1.0, 1.22)); return [lerp(NIB_HOME.x, OUT[0][0], k), lerp(NIB_HOME.y, OUT[0][1], k)]; } return polyAt(OUT, outlineQ(t)); }
  function paperBox(t) {
    var form = eIO(seg(t, 1.74, 2.02));
    var lift = eIO(seg(t, 2.46, 2.68));
    return { pos: [0, -lift * 10, -lift * 70], size: [PW, PH, lerp(0.5, 3, form)], rot: [-0.1 * form + 0.04 * lift, 0.08 * form, 0], cover: C.paper, spine: C.cream2, edge: C.cream2, alpha: 1,
      shadow: { a: 0.08 + 0.1 * form + 0.06 * lift, b: 26 + 30 * lift, x: 8 + 10 * lift, y: 16 + 34 * lift } };
  }
  function scene2Nib(t) {
    var sc = lerp(NIB_HOME.scale, 1.0, eIO(seg(t, 1.0, 1.3)));
    var rot = Math.PI + 0.62;
    var p;
    if (t < 1.74) { p = nibOnOutline(t); }
    else {
      var wp = examPoint(t); var o = paperBox(t); var bp = boxPoint(o, wp.p[0] / PW, wp.p[1] / PH);
      var ePrev = polyAt(OUT, 1); var k = eIO(seg(t, 1.74, 1.95));
      var target = [bp.x, bp.y - (wp.down ? 0 : 6)];
      var hop0 = examPoint(1.95); var bp0 = boxPoint(paperBox(1.95), hop0.p[0] / PW, hop0.p[1] / PH);
      p = t < 1.95 ? [lerp(ePrev[0], bp0.x, k), lerp(ePrev[1], bp0.y, k) - Math.sin(Math.PI * k) * 40] : target;
    }
    var ex = eI2(seg(t, 2.428, 2.58));
    if (ex > 0) { p = [lerp(p[0], 1560, ex), lerp(p[1], -260, ex)]; rot += ex * 0.7; sc *= 1 + ex * 0.5; }
    var bead = beadAt(t);
    return { x: p[0], y: p[1], rot: rot, scale: sc, yaw: 0.12 * Math.sin(t * 6), m: 1, metal: 1, bead: bead, shadow: 1 };
  }

  /* ---------- scene 3/4: sheets → books → orbit → stack ---------- */
  var LAND = [4.42, 4.62, 4.82], AMP = [1, 0.72, 0.5];
  var STACK_FLOOR = 150, STACK_YAW = [-0.07, 0.05, -0.02], STACK_X = [0, 8, -6], STACK_Z = [0, -6, 8];
  function orbitRot(t) { return (70 * Math.PI / 180) * eS(seg(t, 2.95, 4.3)); }
  var BASE = [-2 * Math.PI / 3, 0, 2 * Math.PI / 3];
  function orbitPose(i, t) {
    var ph = BASE[i] + orbitRot(t);
    return { pos: [Math.sin(ph) * 380, -10 + Math.cos(ph) * 18, -Math.cos(ph) * 240 + 60], rot: [0, -ph * 0.32, 0] };
  }
  function bookState(i, t) {
    var bk = BOOKS[i];
    var p = eIO(seg(t, 2.66 + 0.06 * i, 3.18 + 0.06 * i));
    var fl = eIO(seg(t, 2.7 + 0.07 * i, 3.22 + 0.07 * i));
    var o0 = paperBox(2.68), ob = orbitPose(i, t);
    var pos = [lerp(o0.pos[0], ob.pos[0], p), lerp(o0.pos[1], ob.pos[1], p), lerp(o0.pos[2], ob.pos[2], p)];
    var rz = (i - 1) * 0.32 * Math.sin(Math.PI * p);
    var rot = [lerp(o0.rot[0], 0, p), lerp(o0.rot[1], ob.rot[1], p) + fl * Math.PI * 2, rz];
    var size = [lerp(PW, NAT[0], p), lerp(PH, NAT[1], p), lerp(3, NAT[2], p)];
    var sc = [1, 1, 1], pz = 0;
    var S0 = 4.0 + 0.1 * i, Li = LAND[i];
    if (t > S0) {
      var q = eIO(seg(t, S0, Li - 0.17));
      var by = STACK_FLOOR; for (var j = 0; j < i; j++) by -= BOOKS[j].d;
      var landY = by - bk.d / 2;
      var above = [STACK_X[i], landY - 230, STACK_Z[i]];
      var fq = eI2(seg(t, Li - 0.17, Li));
      var tgt = [above[0], lerp(above[1], landY, fq), above[2]];
      pos = [lerp(pos[0], tgt[0], q), lerp(pos[1], tgt[1], q), lerp(pos[2], tgt[2], q)];
      var rotFlat = [-Math.PI / 2, STACK_YAW[i], 0];
      var ry0 = rot[1] - Math.PI * 2;
      rot = [lerp(rot[0], rotFlat[0], q), lerp(ry0, rotFlat[1], q), lerp(rot[2], 0, q)];
      if (t > Li) { var tau = t - Li; var a = AMP[i] * Math.exp(-tau * 13) * Math.cos(tau * 34); sc = [1 + 0.05 * a, 1 + 0.05 * a, 1 - 0.2 * a]; pz = bk.d / 2; }
    }
    var model = fl >= 0.5 || (fl > 0.04 && Math.cos(rot[1]) < 0);
    return { i: i, model: model, pos: pos, size: size, rot: rot, sc: sc, pz: pz, tex: TEX.exam, cover: C.paper, spine: C.cream2, edge: C.paper,
      shadow: { a: lerp(0.16, 0.2, p) * (t > S0 ? lerp(1, 0.75, eIO(seg(t, S0, Li))) : 1), b: t > S0 ? lerp(40, 16, eIO(seg(t, S0, Li))) : 40, x: 10, y: t > S0 ? lerp(40, 10, eIO(seg(t, S0, Li))) : 40 } };
  }

  /* rings of exam marks */
  var RING_N = 44, RING_R = 560, RINGS = 6, RGAP = 700;
  function ringZ(k, t) { return 2600 - k * RGAP - (t - 2.9) * 1100; }
  var GLYPHS = 'A7\u03c0B+3\u221aM=9\u03a3x\u00f7C5%E\u00d72R<8y\u221e4K\u22126';
  function drawMark(n, x, y, s, ang, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var ch = GLYPHS[n % GLYPHS.length];
    ctx.fillStyle = n % 9 === 4 ? C.terra : n % 3 === 1 ? C.muted : C.ink;
    ctx.font = '600 ' + (n % 2 ? 23 : 29) + 'px Inter'; ctx.fillText(ch, 0, 0);
    ctx.restore();
  }
  function drawRings(t, front) {
    if (t < 2.9 || t > 4.5) return;
    var con = eIO(seg(t, 4.0, 4.45));
    var born = eO(seg(t, 2.9, 3.2));
    for (var k = 0; k < RINGS; k++) {
      var z = ringZ(k, t); if (z < -1000 || z > 3200) continue;
      if (front ? z > 0 : z <= 0) continue;
      var aZ = clamp((3200 - z) / 700, 0, 1) * clamp((z + 1000) / 600, 0, 1);
      var R = RING_R * (1 - con * 0.75);
      var spin = (k % 2 ? 1 : -1) * (t - 2.9) * 0.45 + k * 0.37;
      var aR = aZ * born * (1 - con);
      if (aR > 0.01) { ctx.save(); ctx.strokeStyle = hexA(C.muted, 0.16 * aR); ctx.lineWidth = 1.2 * project([0, 0, z]).s; ctx.beginPath(); for (var g2 = 0; g2 <= 72; g2++) { var tg = g2 / 72 * Math.PI * 2, pg = project([Math.cos(tg) * R * 1.0, Math.sin(tg) * R * 1.0, z]); if (g2) ctx.lineTo(pg.x, pg.y); else ctx.moveTo(pg.x, pg.y); } ctx.stroke(); ctx.restore(); }
      for (var j = 0; j < RING_N; j++) {
        var th = j / RING_N * Math.PI * 2 + spin;
        var p = project([Math.cos(th) * R, Math.sin(th) * R, z]);
        if (p.s <= 0) continue;
        var a = aZ * born * (1 - con) * 0.95;
        if (a <= 0.01) continue;
        drawMark(j + k * 7, p.x, p.y, p.s * 1.25 * (1 - con * 0.5), th + Math.PI / 2, a);
      }
    }
  }

  /* ---------- scene 5: black ink wave ---------- */
  function blobPath(cx, cy, R, t, amp) {
    ctx.beginPath();
    for (var i = 0; i <= 160; i++) {
      var th = i / 160 * Math.PI * 2;
      var r = R + amp * (0.55 * Math.sin(3 * th + t * 5.1) + 0.35 * Math.sin(5 * th - t * 3.7 + 1.3) + 0.22 * Math.sin(9 * th + t * 6.3 + 0.4) + 0.12 * Math.sin(14 * th - t * 8.1));
      var x = cx + Math.cos(th) * r, y = cy + Math.sin(th) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function waveR(t) {
    if (t < 5.14) return 0;
    if (t < 5.58) return lerp(10, 1500, eO4(seg(t, 5.14, 5.5)));
    return lerp(1500, 12, eIO(seg(t, 5.58, 5.95)));
  }
  function drawWave(t, flow, Rset) {
    if (flow == null) flow = t;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var cx = 960, cy = 560;
    if (t >= 5.0 && t < 5.15) {
      var q = seg(t, 5.0, 5.14); var y = lerp(330, cy, eI2(q));
      ctx.save(); ctx.translate(cx, y); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, 11, 11 * (1 + q * 0.5), 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(251,248,241,0.5)'; ctx.beginPath(); ctx.arc(-3.5, -4, 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    var R = Rset != null ? Rset : waveR(t); if (R <= 0 || t > 6.05) return;
    var amp = Math.min(R * 0.07, 46) * (t < 5.58 ? 1 : 1);
    ctx.save();
    var g = ctx.createRadialGradient(cx - R * 0.12, cy - R * 0.16, R * 0.05, cx, cy, R * 1.05);
    g.addColorStop(0, '#3d3632'); g.addColorStop(0.55, C.ink); g.addColorStop(0.9, '#1f1b18'); g.addColorStop(1, '#171412');
    blobPath(cx, cy, R, t, amp); ctx.fillStyle = g; ctx.fill();
    ctx.clip();
    for (var k = 0; k < 5; k++) {
      var rr = ((flow * 260 + k * R * 0.21) % Math.max(R, 1));
      ctx.strokeStyle = 'rgba(243,237,227,' + (0.07 * (1 - rr / R)).toFixed(3) + ')'; ctx.lineWidth = 10;
      blobPath(cx, cy, rr, flow * 1.3 + k, Math.min(rr * 0.05, 20)); ctx.stroke();
      ctx.strokeStyle = 'rgba(14,12,10,' + (0.35 * (1 - rr / R)).toFixed(3) + ')'; ctx.lineWidth = 3;
      blobPath(cx, cy, rr + 9, flow * 1.3 + k, Math.min(rr * 0.05, 20)); ctx.stroke();
    }
    var sg = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, 0, cx - R * 0.35, cy - R * 0.4, R * 0.55);
    sg.addColorStop(0, 'rgba(251,248,241,0.10)'); sg.addColorStop(1, 'rgba(251,248,241,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    if (t > 5.16 && t < 5.5) {
      for (var d = 0; d < 9; d++) {
        var th = d / 9 * Math.PI * 2 + 0.4 + (d % 3) * 0.17;
        var dist = R + 30 + 80 * (1 - seg(t, 5.16, 5.5)) * (0.5 + (d % 4) * 0.2);
        var rad = (10 + (d % 3) * 7) * (1 - seg(t, 5.3, 5.5));
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx + Math.cos(th) * dist, cy + Math.sin(th) * dist, rad, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  function drawRipple(t) {
    if (t < 5.9 || t > 6.5) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var q = seg(t, 5.9, 6.5);
    ctx.strokeStyle = 'rgba(42,37,33,' + (0.35 * (1 - q)).toFixed(3) + ')'; ctx.lineWidth = 2.2 * (1 - q) + 0.5;
    blobPath(960, 560, 20 + eO(q) * 260, t, 4); ctx.stroke();
    ctx.strokeStyle = 'rgba(42,37,33,' + (0.18 * (1 - q)).toFixed(3) + ')';
    blobPath(960, 560, 10 + eO(seg(t, 6.0, 6.5)) * 150, t + 1, 3); ctx.stroke();
  }

  /* ---------- scene 6/7: logo ---------- */
  var LET = ['S', 'M', 'A', 'R', 'T'];
  var LET_T0 = [6.1, 6.16, 6.22, 6.28, 6.34], FALL = 0.22, T_DONE = 7.0;
  function settle(t) { return 1 - eIO(seg(t, 6.84, T_DONE)); }
  var PREP = ['p0_P', 'p1_R', 'p2_E', 'p3_P', 'p4_S', 'p5_T', 'p6_A', 'p7_T', 'p8_I', 'p9_O', 'p10_N'];
  var DOCK_T = 6.64, CAP_T0 = 6.54, CAP_LAND = 6.8;
  function pieceAt(name, tx, ty, sx, sy, ax, ay, rot, alpha) {
    ctx.save(); ctx.globalAlpha *= alpha == null ? 1 : alpha;
    ctx.translate(LX + ax + tx, LY + ay + ty); if (rot) ctx.rotate(rot); ctx.scale(sx, sy); ctx.translate(-ax, -ay);
    ctx.fill(P2[name], 'evenodd'); ctx.restore();
  }
  function nibScene6(t) {
    var e = eIO(seg(t, 6.02, 6.24));
    var tipDock = [963, 485];
    var x = 960, y, sc = lerp(1, 1.15, e), rot = 0, dock = 0, m = e;
    var drop = { L: 24, w: 1, mm: 0 };
    y = 528;
    var d1 = eIO(seg(t, 6.12, 6.22)); y = lerp(528, 520, d1);
    var d2 = eIO(seg(t, 6.22, 6.4)); y = lerp(y, 715, d2);
    var up = eIO(seg(t, 6.46, DOCK_T)); y = lerp(y, tipDock[1], up); x = lerp(x, tipDock[0], up); sc = lerp(sc, 1, up);
    rot = Math.sin(Math.PI * seg(t, 6.22, 6.46)) * 0.12 - up * 0 + Math.sin(Math.PI * up) * -0.08;
    dock = eIO(seg(t, 6.54, DOCK_T));
    var click = t > DOCK_T ? Math.exp(-(t - DOCK_T) * 30) : 0;
    var fade = eIO(seg(t, 6.66, 6.8));
    var ink = C.ink;
    var glint = Math.sin(Math.PI * seg(t, DOCK_T - 0.02, 6.8)) * 0.5;
    return { x: x, y: y - click * 3, rot: rot, scale: sc * (1 + click * 0.03), yaw: Math.sin(t * 4) * 0.15 * (1 - up), m: m, dock: dock, drop: drop, ink: ink, metal: eIO(seg(t, 6.04, 6.24)), alpha: 1 - fade, shadow: 1 - up * 0.9, glint: glint, fade: fade };
  }
  function drawGuide(t) {
    var q = eO(seg(t, 6.08, 6.3)), f = 1 - eIO(seg(t, 6.4, 6.62));
    if (q <= 0 || f <= 0) return;
    ctx.save(); ctx.strokeStyle = hexA(C.ink, 0.5 * f); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    var half = 590 * q; ctx.beginPath(); ctx.moveTo(963 - half, 614); ctx.lineTo(963 + half, 614); ctx.stroke(); ctx.restore();
  }
  function drawLogo(t) {
    ctx.save(); ctx.fillStyle = C.ink;
    for (var i = 0; i < LET.length; i++) {
      var t0 = LET_T0[i]; if (t < t0) continue;
      var b = LOGO.pieces[LET[i]].bbox, ax = (b[0] + b[2]) / 2, ay = b[3];
      var fq = seg(t, t0, t0 + FALL), dy = lerp(-560, 0, eI2(fq)), sx = 1, sy = 1;
      if (fq < 1) { sy = 1 + 0.1 * fq; sx = 1 - 0.04 * fq; }
      else { var tau = t - t0 - FALL; var a = Math.exp(-tau * 14) * Math.cos(tau * 36) * settle(t); sy = 1 - 0.13 * a; sx = 1 + 0.06 * a; }
      if (fq < 1 && fq > 0.3) { ctx.save(); ctx.globalAlpha = 0.12 * fq; ctx.beginPath(); ctx.ellipse(LX + ax, LY + ay + 4, (b[2] - b[0]) * 0.45 * fq, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      pieceAt(LET[i], 0, dy, sx, sy, ax, ay, 0, 1);
    }
    var nf = eIO(seg(t, 6.66, 6.8));
    if (nf > 0) pieceAt('nibmark', 0, 0, 1, 1, 0, 0, 0, nf);
    if (t >= CAP_T0) {
      var cq = seg(t, CAP_T0, CAP_LAND), cb = LOGO.pieces.cap.bbox, cax = (cb[0] + cb[2]) / 2, cay = (cb[1] + cb[3]) / 2;
      var cdy = lerp(-600, 0, eO(cq)), cdx = lerp(70, 0, eO(cq));
      var flip = Math.cos(eIO(seg(t, CAP_T0, CAP_LAND - 0.05)) * Math.PI * 2);
      var crot = lerp(-0.25, 0, eO(cq));
      var land = t > CAP_LAND ? t - CAP_LAND : -1;
      var csy = flip, csx = 1;
      if (land >= 0) { var a2 = Math.exp(-land * 16) * Math.cos(land * 34) * settle(t); csy = 1 - 0.07 * a2; csx = 1 + 0.03 * a2; }
      ctx.save();
      ctx.translate(LX + cax + cdx, LY + cay + cdy); ctx.rotate(crot); ctx.scale(csx, csy * (Math.abs(csy) < 0.06 ? 0 : 1) || 0.0001); ctx.translate(-cax, -cay);
      ctx.translate(-LX, -LY);
      pieceAt('cap', 0, 0, 1, 1, 0, 0, 0, 1);
      var ta = land >= 0 ? 0.3 * Math.exp(-land * 7) * Math.sin(land * 15) * settle(t) : -0.18 * Math.sin(Math.PI * cq);
      pieceAt('tassel', 0, 0, 1, 1, 1246, 327, ta, 1);
      ctx.restore();
    }
    var pq = seg(t, 6.72, 6.98);
    if (pq > 0) {
      for (var j = 0; j < PREP.length; j++) {
        var pb = LOGO.pieces[PREP[j]].bbox, pcx = (pb[0] + pb[2]) / 2, pcy = (pb[1] + pb[3]) / 2;
        var dist = Math.abs(pcx - 666) / 510; var lp = eO(seg(t, 6.72 + dist * 0.05, 6.92 + dist * 0.05));
        pieceAt(PREP[j], lerp((666 - pcx) * 0.82, 0, lp), 0, 1, 1, pcx, pcy, 0, clamp(lp * 1.6, 0, 1));
      }
    }
    ctx.restore();
  }
  /* the finished logo, at rest (held 7.0 to 8.0 s, and dissolving at the very start of the loop) */
  function drawLogoFinal(alpha, dy) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = C.ink; ctx.translate(LX, LY + (dy || 0));
    var names = LET.concat(['nibmark', 'cap', 'tassel'], PREP);
    for (var i = 0; i < names.length; i++) ctx.fill(P2[names[i]], 'evenodd');
    ctx.restore();
  }
  /* ---------- cameras ---------- */
  function trailNib(t) { var sx = 0, sy = 0, n = 0; for (var i = 0; i < 7; i++) { var tt = clamp(t - i * 0.03, 1.0, 1.74); var p = nibOnOutline(tt); sx += p[0]; sy += p[1]; n++; } return [sx / n, sy / n]; }
  function camera2D(t) {
    var z = 1, fx = 960, fy = 540;
    if (t >= 0.98 && t < 2.1) {
      var zin = eIO(seg(t, 0.98, 1.2)), zout = eIO(seg(t, 1.62, 2.02));
      var tr = trailNib(t); var k = 0.55 * zin * (1 - zout);
      z = 1 + 0.24 * zin * (1 - zout); fx = lerp(960, tr[0], k); fy = lerp(540, tr[1], k);
    } else if (t >= 3.9 && t < 5.5) {
      var s = eIO(seg(t, 3.95, 4.7)); z = 1 + 0.32 * s; fy = 540 + 6 * s;
    } else if (t >= 5.9) {
      z = track(t, [[5.9, 1.0], [6.08, 1.06, eIO], [6.36, 1.06], [6.64, 1.12, eIO], [7.0, 1.0, eS]]);
      fy = track(t, [[5.9, 540], [6.08, 545, eIO], [6.36, 545], [6.64, 530, eIO], [7.0, 540, eS]]);
      fx = track(t, [[6.36, 960], [6.64, 963, eIO], [7.0, 960, eS]]);
    }
    return { z: z, fx: fx, fy: fy };
  }
  function camera3D(t) {
    var c = { tx: 0, ty: 0, tz: 0, yaw: 0, pitch: 0 };
    if (t > 2.9 && t < 5.5) {
      var o = eS(seg(t, 2.9, 4.0)); c.yaw = Math.sin(o * Math.PI) * 0.09; c.pitch = 0.05 * o;
      var s = eIO(seg(t, 3.95, 4.7)); c.pitch = lerp(c.pitch, 0.5, s); c.yaw = lerp(c.yaw, -0.32, s); c.ty = lerp(0, 95, s);
    }
    return c;
  }

  /* ---------- shop: on the full ink screen, the three bundles as they appear on the website, and a cursor ---------- */
  var SHRINK0 = 3.6, SHOP = 5.0, SHRINK1 = SHOP;
  var CARDS = [
    { i: 0, x: 440, name: 'Past Papers Bundle', sub: '2020\u20132026 past papers with paper I answer keys', price: 'Rs 3,299', was: 'Rs 3,599' },
    { i: 1, x: 960, name: 'Expert Notes Bundle', sub: 'Key points, concepts and SLO-wise notes', price: 'Rs 2,499', was: 'Rs 2,799' },
    { i: 2, x: 1480, name: 'SLOs Bundle', sub: 'Official, latest syllabus learning outcomes', price: 'Rs 899', was: 'Rs 1,199' }
  ];
  var CUR = [[0, 1780, 1180], [0.6, 1780, 1180], [1.35, 500, 520], [1.75, 470, 490], [2.25, 985, 520], [2.6, 960, 490], [3.15, 1505, 520], [3.55, 1480, 495], [4.3, 1600, 830]];
  function cursorAt(s) { return [track(s, CUR.map(function (k) { return [k[0], k[1], eS]; })), track(s, CUR.map(function (k) { return [k[0], k[2], eS]; }))]; }
  function hoverAt(i, s) {
    var w = [[1.05, 1.85], [1.95, 2.75], [2.85, 3.6]][i];
    return eIO(seg(s, w[0], w[0] + 0.35)) * (1 - eIO(seg(s, w[1], w[1] + 0.35)));
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function pill(x, y, w, label, solid, hot) {
    rr(x, y, w, 46, 23);
    if (solid) { ctx.fillStyle = hot ? C.terra : C.ink; ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(42,37,33,0.3)'; ctx.lineWidth = 1.3; ctx.stroke(); }
    ctx.fillStyle = solid ? C.paper : C.ink; ctx.font = '500 16px Inter'; ctx.textAlign = 'center'; ctx.fillText(label, x + w / 2, y + 29); ctx.textAlign = 'left';
  }
  function drawCard(cd, s, alpha) {
    var inQ = eO4(seg(s, 0.05 + cd.i * 0.1, 0.95 + cd.i * 0.1)); if (inQ <= 0) return;
    var h = hoverAt(cd.i, s), x = cd.x - 230, y = 272 + (1 - inQ) * 70;
    var a = alpha * clamp(inQ * 1.5, 0, 1);
    var S = 1 + 0.075 * h, my = y + 350;
    function grown() { ctx.setTransform(S, 0, 0, S, cd.x * (1 - S), my * (1 - S)); }
    ctx.save(); grown(); ctx.globalAlpha = a;
    ctx.save(); ctx.shadowColor = 'rgba(30,22,14,' + (0.3 + 0.2 * h) + ')'; ctx.shadowBlur = 44 + 30 * h; ctx.shadowOffsetY = 20 + 14 * h; rr(x, y, 460, 700, 36); ctx.fillStyle = C.bg; ctx.fill(); ctx.restore();
    var tx = x + 22, ty = y + 22, tw = 416, th = 424;
    var g = ctx.createRadialGradient(tx + tw / 2, ty + th * 0.3, 0, tx + tw / 2, ty + th * 0.3, tw * 0.85); g.addColorStop(0, '#fcfaf5'); g.addColorStop(1, C.cream2);
    rr(tx, ty, tw, th, 28); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.translate(cd.x, ty + th * 0.875); ctx.scale(1 - 0.08 * h, 0.1);
    var sg = ctx.createRadialGradient(0, 0, 0, 0, 0, 135); sg.addColorStop(0, 'rgba(70,48,25,0.34)'); sg.addColorStop(1, 'rgba(70,48,25,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 135, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = C.ink; ctx.font = '400 34px Newsreader'; ctx.fillText(cd.name, x + 28, y + 498);
    ctx.fillStyle = C.muted; ctx.font = '400 17px Inter'; ctx.fillText(cd.sub, x + 28, y + 532);
    ctx.fillStyle = C.ink; ctx.font = '500 19px Inter'; ctx.fillText(cd.price, x + 28, y + 576);
    var pw = ctx.measureText(cd.price).width; ctx.fillStyle = C.muted; ctx.font = '400 17px Inter'; ctx.fillText(cd.was, x + 40 + pw, y + 576);
    var ww = ctx.measureText(cd.was).width; ctx.fillRect(x + 40 + pw, y + 570, ww, 1.4);
    pill(x + 28, y + 618, 158, 'View Details', false, false);
    pill(x + 198, y + 618, 128, 'Add', true, false);
    ctx.strokeStyle = 'rgba(42,37,33,0.3)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(x + 407, y + 641, 23, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x + 401, y + 641); ctx.lineTo(x + 413, y + 634); ctx.moveTo(x + 401, y + 641); ctx.lineTo(x + 413, y + 648); ctx.stroke();
    [[401, 641], [413, 634], [413, 648]].forEach(function (p) { ctx.beginPath(); ctx.arc(x + p[0], y + p[1], 3.6, 0, Math.PI * 2); ctx.fillStyle = C.bg; ctx.fill(); ctx.stroke(); });
    ctx.restore();
    /* the website's 3D book: turns to face you when hovered */
    var BH = th * 0.74, k = BH / 380 * (0.94 + 0.06 * inQ) * S;
    var yaw = lerp(lerp(70, 28, inQ), 0, h) * Math.PI / 180;
    cam3.tx = cam3.ty = cam3.tz = cam3.yaw = cam3.pitch = 0;
    drawBook({ i: cd.i, model: true, pos: [cd.x - 960, my + (ty + th * 0.47 - my) * S - 540, 0], size: [NAT[0] * k, NAT[1] * k, NAT[2] * k], rot: [0, yaw, 0], alpha: a,
      shadow: { a: 0.18, b: 20, x: 6, y: 14 } }, { z: 1, fx: 960, fy: 540 });
    ctx.save(); grown(); ctx.globalAlpha = a;
    rr(tx + 16, ty + 16, 86, 28, 14); ctx.fillStyle = C.terra; ctx.fill(); ctx.fillStyle = C.paper; ctx.font = '600 11px Inter'; spaced(ctx, 'BUNDLE', tx + 31, ty + 34, 2);
    ctx.restore();
  }
  function drawCursor(s, alpha) {
    var p = cursorAt(s);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha;
    ctx.translate(p[0], p[1]); ctx.scale(2.1, 2.1);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 24); ctx.lineTo(5.8, 18.6); ctx.lineTo(9.8, 27.6); ctx.lineTo(14.2, 25.6); ctx.lineTo(10.2, 16.8); ctx.lineTo(18, 16.4); ctx.closePath();
    ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#fbf8f1'; ctx.lineWidth = 1.7; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }
  function drawTitle(y, main, accent) {
    var a = 'Choose your ', b = 'own!';
    ctx.font = '400 100px Newsreader'; var wa = ctx.measureText(a).width; ctx.font = 'italic 400 100px Newsreader'; var wb = ctx.measureText(b).width;
    var x = 960 - (wa + wb) / 2;
    ctx.font = '400 100px Newsreader'; ctx.fillStyle = main; ctx.fillText(a, x, y);
    ctx.font = 'italic 400 100px Newsreader'; ctx.fillStyle = accent; ctx.fillText(b, x + wa, y);
  }
  var LAYER = null;
  function drawShrinking(s, t) {
    if (!LAYER) LAYER = mk(W, H);
    var main = ctx, flow = BLACK + s * 0.45, R = lerp(1500, 12, eIO(seg(s, SHRINK0, SHOP))), k = R / 1500;
    drawWave(BLACK, flow, R);
    ctx = LAYER.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
    drawShop(s, BLACK);
    ctx = main;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(960, 560); ctx.scale(k, k); ctx.drawImage(LAYER, -960, -560);
    ctx.restore();
  }
  function drawShop(s, t) {
    var out = 1;
    var tq = eO4(seg(s, 0, 0.8)); if (tq <= 0 || out <= 0) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = out * clamp(tq * 1.4, 0, 1); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    var y = 185 + (1 - tq) * 34, R = waveR(t);
    drawTitle(y, C.ink, C.terra); /* on cream, where the ink has pulled away */
    if (R > 0) { blobPath(960, 560, R, t, Math.min(R * 0.07, 46)); ctx.clip(); drawTitle(y, C.bg, '#cf7a57'); }
    ctx.restore();
    CARDS.forEach(function (cd) { drawCard(cd, s, out); });
    drawCursor(s, seg(s, 0.6, 0.85));
  }

  function drawHeadline(t) {
    var q = eO4(seg(t, 1.86, 2.16)), out = 1 - eIO(seg(t, 2.6, 2.8)); if (q <= 0 || out <= 0) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(q * 1.3, 0, 1) * out; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    var parts = [['Want to ', ''], ['Ace', 'italic '], [' your Exams?', '']], w = 0, i;
    for (i = 0; i < 3; i++) { ctx.font = parts[i][1] + '400 92px Newsreader'; parts[i][2] = ctx.measureText(parts[i][0]).width; w += parts[i][2]; }
    var x = 960 - w / 2, y = 172 + (1 - q) * 30;
    for (i = 0; i < 3; i++) { ctx.font = parts[i][1] + '400 92px Newsreader'; ctx.fillStyle = parts[i][1] ? C.terra : C.ink; ctx.fillText(parts[i][0], x, y); x += parts[i][2]; }
    ctx.restore();
  }

  /* ---------- timing ---------- */
  /* [real seconds, story time]: a smooth (monotone cubic) clock, so speed never changes abruptly */
  var CLOCK = [[INTRO, 1.0], [9.4, 2.36], [10.6, 2.5], [13.1, 4.0], [14.75, 5.0], [16.25, 6.0], [17.95, 7.0]];
  var BLACK = 5.52; /* story time at which the screen is fully ink: the shop plays here */
  var SLOPE = (function () {
    var d = [], m = [], i, n = CLOCK.length;
    for (i = 0; i < n - 1; i++) d.push((CLOCK[i + 1][1] - CLOCK[i][1]) / (CLOCK[i + 1][0] - CLOCK[i][0]));
    for (i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : 2 / (1 / d[i - 1] + 1 / d[i]));
    return m;
  })();
  function storyTime(T) {
    if (T >= CLOCK[CLOCK.length - 1][0]) return 7.0;
    for (var i = 0; i < CLOCK.length - 1; i++) {
      var a = CLOCK[i], b = CLOCK[i + 1]; if (T > b[0]) continue;
      var h = b[0] - a[0], p = (T - a[0]) / h, p2 = p * p, p3 = p2 * p;
      return (2 * p3 - 3 * p2 + 1) * a[1] + (p3 - 2 * p2 + p) * h * SLOPE[i] + (-2 * p3 + 3 * p2) * b[1] + (p3 - p2) * h * SLOPE[i + 1];
    }
    return 7.0;
  }
  function timeOf(v) { var lo = INTRO, hi = 17.95; for (var i = 0; i < 40; i++) { var mid = (lo + hi) / 2; if (storyTime(mid) < v) lo = mid; else hi = mid; } return lo; }
  var HOLD = timeOf(BLACK), RESUME = timeOf(5.95);
  /* from the moment the screen is black: cards shown, then the ink shrinks behind them, then they leave */
  function shopClock(T) {
    var s = T - HOLD;
    if (T < INTRO) return 0;
    if (s <= 0) return storyTime(T);
    if (s < SHOP) return BLACK;
    return storyTime(RESUME + s - SHOP);
  }
  var DUR = HOLD + SHOP + (17.95 - RESUME) + 1.8;

  /* ---------- frame ---------- */
  function render(T) {
    T = clamp(T, 0, DUR);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    var s = T - HOLD, t = shopClock(T);
    var c2 = camera2D(t); CAMZ = c2.z; var c3 = camera3D(t); cam3.tx = c3.tx; cam3.ty = c3.ty; cam3.tz = c3.tz; cam3.yaw = c3.yaw; cam3.pitch = c3.pitch;
    function setCam() { ctx.setTransform(c2.z, 0, 0, c2.z, 960 - c2.fx * c2.z, 540 - c2.fy * c2.z); }
    setCam();
    if (T < INTRO) { drawIntro(T); return; }
    /* scene 2 */
    if (t >= 1.0 && t < 2.68) {
      var q = outlineQ(t), form = seg(t, 1.74, 1.95);
      if (t >= 1.74) {
        var pb = paperBox(t), live = TEX.examLive; drawExam(live.getContext('2d'), t); pb.tex = live; drawBox(pb);
      }
      if (q > 0 && form < 1) {
        ctx.save(); ctx.globalAlpha = 1 - form; ctx.strokeStyle = C.ink; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        var pts = OUT.map(function (p) { return p; }); polyPart(ctx, pts, q); ctx.restore();
      }
      if (t < 2.75) drawNib(scene2Nib(t));
    }
    if (t > 1.8 && t < 2.85) { drawHeadline(t); setCam(); }
    /* scene 3/4 */
    if (t >= 2.66 && t < 5.46) {
      drawRings(t, false);
      var order = [0, 1, 2].map(function (i) { return { i: i, s: bookState(i, t) }; });
      order.forEach(function (o) { o.z = view(o.s.pos)[2]; if (t > 4.0) o.z = o.s.pos[1]; });
      order.sort(function (a, b) { return b.z - a.z; });
      order.forEach(function (o) { drawBook(o.s, c2); });
      drawRings(t, true);
    }
    /* scene 5 */
    if (s > SHRINK0 && s < SHOP) { drawShrinking(s, t); setCam(); }
    else if (t >= 5.0 && t < 6.06) { drawWave(t, s > 0 ? BLACK + Math.min(s, SHOP) * 0.45 : t); setCam(); }
    drawRipple(t); setCam();
    /* scene 6/7 */
    if (t >= 5.94 && t < T_DONE) {
      drawGuide(t); drawLogo(t);
      var n6 = nibScene6(t); if (n6.alpha > 0.002) drawNib(n6);
    }
    if (s > 0 && s <= SHRINK0) { drawShop(s, t); setCam(); }
    /* scene 7: the finished logo, held still */
    if (t >= T_DONE) { ctx.setTransform(1, 0, 0, 1, 0, 0); drawLogoFinal(1, 0); }
  }
  var lastT = 0;

  /* ---------- boot ---------- */
  function boot(canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    makeNoise(); makeCovers();
    return function (t) { lastT = t; render(t); };
  }
  window.SPS = { boot: boot, render: function (t) { lastT = t; render(t); }, rerender: function () { if (ctx) render(lastT); }, DUR: DUR };
})();
