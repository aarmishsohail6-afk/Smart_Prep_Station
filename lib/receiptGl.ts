// @ts-nocheck
// Ported verbatim from github.com/UlviShabanbayli/domvybe-receipt-checkout (MIT) js/gl.js
// DV81 RECEIPT CHECKOUT · WebGL2 renderer.
// One canvas over the stage, drawn only when something moves (the app's scheduler calls render()).
//   pass A  full canvas: the soft shadows of the paper and the printer on the stage, then the printer body (behind the paper)
//   paper   a mesh: a flat body (z = 0) plus the curled lip at the free end, fibre-baked thermal paper, zigzag edges
//   pass B  the printer again, only below the slot line, over the root of the paper (slot, tear bar, LED)
// Coordinates are the stage's CSS px (y down, z towards the viewer). The projection is the CSS one
// (perspective F, origin O), so the DOM receipt lines can be placed with the very same matrix.

const PI = Math.PI;

const VS_QUAD = `#version 300 es
layout(location=0) in vec2 a;
uniform vec4 uRect; uniform vec2 uRes;
void main(){ vec2 p = uRect.xy + a*uRect.zw; gl_Position = vec4(p.x/uRes.x*2.-1., 1.-p.y/uRes.y*2., 0., 1.); }`;

const VS_FULL = `#version 300 es
layout(location=0) in vec2 a;
void main(){ gl_Position = vec4(a*2.-1., 0., 1.); }`;

// ---------- thermal paper fibre: tileable, baked once (r: formation / albedo, g,b: relief slope, a: fibre streaks)
const FS_BAKE = `#version 300 es
precision highp float;
uniform vec2 uRes; out vec4 o;
float hash(vec2 p){ p = fract(p*vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y)*p.x); }
float pn(vec2 p, vec2 per){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  float a = hash(mod(i, per)), b = hash(mod(i + vec2(1, 0), per)), c = hash(mod(i + vec2(0, 1), per)), d = hash(mod(i + vec2(1, 1), per));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
float fbm(vec2 uv, float base){ float s = 0., a = .5, per = base; for (int k = 0; k < 6; k++){ s += a*pn(uv*per, vec2(per)); per *= 2.; a *= .5; } return s; }
float fib(vec2 uv){ // long thin fibres running along the web (y), with a few crossing ones
  float s = 0.;
  s += pn(vec2(uv.x*384., uv.y*160.), vec2(384., 160.))*.55;
  s += pn(vec2(uv.x*190., uv.y*96.) + 3.1, vec2(190., 96.))*.30;
  s += pn(vec2(uv.x*60., uv.y*120.) + 7.7, vec2(60., 120.))*.15;
  return s; }
float height(vec2 uv){ return .55*fbm(uv, 6.) + .30*fib(uv) + .15*fbm(uv + .37, 48.); }
void main(){
  vec2 uv = gl_FragCoord.xy/uRes; float e = 1./uRes.x;
  float h = height(uv);
  float hx = height(uv + vec2(e, 0.)) - height(uv - vec2(e, 0.));
  float hy = height(uv + vec2(0., e)) - height(uv - vec2(0., e));
  float form = fbm(uv + 1.7, 4.);           // cloudy formation of the sheet
  o = vec4(.5 + (form - .5)*.9 + (h - .5)*.35, .5 + hx*6., .5 + hy*6., fib(uv));
}`;

// ---------- the paper
const VS_PAPER = `#version 300 es
layout(location=0) in vec2 a;      // x: 0..1 across · y: 0..1 flat body, 1..2 curl
uniform vec2 uRes, uO; uniform float uF, uU, uLeft, uSlot, uL, uCurl, uRc, uBelow;
uniform mat4 uModel;
centroid out vec3 vW; centroid out vec3 vN; centroid out vec3 vTx; centroid out vec2 vP; centroid out float vCT;
void main(){
  float x = a.x*400.;
  float s1 = uL - uCurl; float s; vec3 p; vec3 n;
  if (a.y <= 1.) { s = mix(-uBelow, s1, a.y); p = vec3(x, -s, 0.); n = vec3(0., 0., 1.); vCT = 0.; }
  else {
    float t = (a.y - 1.)*uCurl; s = s1 + t; float arc = 3.14159265*uRc;
    if (t <= arc) { float ph = t/uRc; p = vec3(x, -(s1 + uRc*sin(ph)), uRc*(1. - cos(ph))); n = vec3(0., sin(ph), cos(ph)); }
    else { float tl = t - arc; p = vec3(x, -s1 + tl, 2.*uRc); n = vec3(0., 0., -1.); }
    vCT = max(t, .002);
  }
  vec4 w = uModel*vec4(uLeft + p.x*uU, uSlot + p.y*uU, p.z*uU, 1.);
  vW = w.xyz; vN = mat3(uModel)*n; vTx = mat3(uModel)*vec3(1., 0., 0.); vP = vec2(x, s);
  float ww = 1. - w.z/uF; vec2 scr = uO + (w.xy - uO)/ww;
  gl_Position = vec4((scr.x/uRes.x*2. - 1.)*ww, (1. - scr.y/uRes.y*2.)*ww, -w.z/4000.*ww, ww);
}`;

const FS_PAPER = `#version 300 es
precision highp float;
centroid in vec3 vW; centroid in vec3 vN; centroid in vec3 vTx; centroid in vec2 vP; centroid in float vCT;
uniform vec2 uO; uniform float uF, uL, uCurl, uRc, uZigTop, uZigBot, uBotCut, uAttached, uAlpha, uLipShade, uWarm;
uniform vec3 uLight; uniform vec2 uTilt; uniform sampler2D uFib;
out vec4 o;
float tri(float x){ return abs(fract(x) - .5)*2.; }
float h11(float x){ return fract(sin(x*127.1 + 3.7)*43758.5453); }
void main(){
  float per = 400./22.;
  float row = uL - vP.y;                                  // material row, measured from the free end
  float jag = h11(floor(vP.x*1.6));
  float zt = uZigTop*(1. - tri(vP.x/per)) + .9*jag*step(.01, uZigTop);
  float zb = uBotCut + uZigBot*tri(vP.x/per) + .9*h11(floor(vP.x*1.6) + 11.)*step(.01, uZigBot);
  float fw = clamp(fwidth(row), 1e-3, 2.5)*.8;
  float cov = clamp((row - zt)/fw + .5, 0., 1.)*clamp((vP.y - zb)/fw + .5, 0., 1.);
  if (cov <= .002) discard;

  vec3 V = normalize(vec3(uO, uF) - vW);
  vec3 Nf = normalize(vN);
  bool back = dot(Nf, V) < 0.;
  vec3 n = back ? -Nf : Nf;
  vec4 fb = texture(uFib, vec2(vP.x, row)/400.);
  vec3 tx = normalize(vTx); vec3 ty = normalize(cross(n, tx));
  float flatK = step(vCT, .001);
  vec3 pert = tx*(-.075*(vP.x/200. - 1.) + uTilt.x) + ty*(.05*sin(row*.0155 + 1.3) + .022*sin(row*.047 + .4) + uTilt.y);
  n = normalize(n + pert*flatK + (tx*(fb.g - .5) + ty*(fb.b - .5))*.035);

  vec3 L = normalize(uLight);
  float ndl = dot(n, L);
  float wrap = clamp((ndl + .35)/1.35, 0., 1.);
  vec3 alb = back ? vec3(.928, .918, .894) : vec3(.976, .968, .948);
  alb = mix(alb, alb*vec3(1., .985, .955), uWarm);
  alb *= .978 + .04*fb.r - .012*fb.a;
  float sky = clamp(.62 - .38*n.y + .1*n.z, 0., 1.);
  vec3 col = alb*(.48*sky + .80*wrap);
  vec3 H = normalize(L + V);
  float nh = max(dot(n, H), 0.);
  col += back ? vec3(.012)*pow(nh, 12.) : vec3(.075)*pow(nh, 90.) + vec3(.028)*pow(nh, 9.);

  // where the paper runs into the printer: occluded by the body, cooler
  col *= mix(1., .66 + .34*smoothstep(-4., 80., vP.y), uAttached);
  // the lip's shadow on the flat paper below its torn edge (shifted right by the light)
  float tail = max(uCurl - 3.14159265*uRc, 0.);
  float re = uCurl + tail;
  float zl = uZigTop*(1. - tri((vP.x - 20.)/per));
  float d = row - (re - zl);
  float d2 = row - re;
  col *= 1. - flatK*uLipShade*(.13*smoothstep(-1., 2., d)*exp(-max(d, 0.)/6.) + .06*smoothstep(-6., 4., d2)*exp(-max(d2, 0.)/26.));
  // underside of the curl, facing down and into the paper: occluded
  float curlK = 1. - flatK;
  float vd = abs(dot(Nf, V));
  col *= 1. - curlK*.30*smoothstep(.15, .9, Nf.y)*(back ? 0. : 1.)*smoothstep(.05, .35, vd);
  // the rolled lip: brightest on its crown, falling off as it turns down towards the viewer
  col *= 1. - curlK*(back ? 1. : 0.)*(.10*smoothstep(-.2, .9, -Nf.z) + .05*smoothstep(.3, 1., n.z));
  // paper thickness at the sides and the torn edges
  float ex = min(vP.x, 400. - vP.x);
  col *= 1. - .06*exp(-ex/2.2);
  col *= 1. - .05*exp(-max(row - zt, 0.)/2.) - .05*exp(-max(vP.y - zb, 0.)/2.)*step(.01, uZigBot);
  o = vec4(col*cov*uAlpha, cov*uAlpha);
}`;

// ---------- shadows + printer (screen space, CSS px)
const FS_ROOM = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uDpr, uU, uPart, uBuzz;
uniform vec4 uBox; uniform float uSlot; uniform vec2 uPX; uniform vec4 uLed;
uniform vec4 uPR; uniform vec4 uLR; uniform vec3 uPT; uniform vec2 uPiv; uniform float uLift, uPA;
out vec4 o;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float sdRR(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
vec4 erf4(vec4 x){ vec4 s = sign(x), a = abs(x); x = 1. + (.278393 + (.230389 + .078108*(a*a))*a)*a; x *= x; return s - s/(x*x); }
float boxSh(vec2 p, vec2 lo, vec2 hi, float sg){ vec4 i = .5 + .5*erf4(vec4(p - lo, p - hi)*(.70710678/sg)); return max((i.x - i.z)*(i.y - i.w), 0.); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

vec4 printer(vec2 p, float paperSh){
  vec2 c = uBox.xy + vec2(0., uBuzz), b = uBox.zw; float r = 30.*uU;
  float d = sdRR(p - c, b, r);
  float cov = clamp(.5 - d*uDpr, 0., 1.);
  if (cov <= 0.) return vec4(0.);
  float top = c.y - b.y;
  float yt = (p.y - top)/(2.*b.y);
  float xs = (p.x - c.x)/b.x;
  vec3 col = mix(vec3(.235, .200, .174), vec3(.122, .102, .088), smoothstep(.05, 1., yt));
  // the rounded top turns up to the key light: a broad soft band, brighter towards the left
  float tb = 1. - smoothstep(0., r*1.15, p.y - top);
  col += vec3(.19, .18, .17)*tb*tb*(.55 + .45*clamp(.6 - xs*.5, 0., 1.));
  // silhouette bevel: light on the upper edge, dark at the bottom
  float rim = smoothstep(2.6*uU, 0., -d);
  col += rim*mix(vec3(.26, .25, .24), vec3(-.05), smoothstep(.0, .55, yt));
  // a soft window reflection sweeping across the front face
  float dg = xs*.32 + yt;
  col += vec3(.032)*smoothstep(.18, .34, dg)*(1. - smoothstep(.46, .78, dg))*smoothstep(.2, .32, yt);
  col *= 1. - .38*smoothstep(.72, 1., yt);
  col += (hash(floor(p*uDpr)) - .5)*.016;          // soft-touch grain
  // the paper's shadow lands on the top band behind it
  col *= 1. - .75*paperSh*step(p.y, uSlot);
  // slot: dark groove the paper runs into, a bright lower lip and a serrated steel tear bar
  float gh = 3.6*uU; vec2 gc = vec2((uPX.x + uPX.y)*.5, uSlot + gh); float gw = (uPX.y - uPX.x)*.5 + 9.*uU;
  float sg = sdRR(p - gc, vec2(gw, gh), gh);
  float inG = clamp(.5 - sg*uDpr, 0., 1.);
  vec3 gcol = mix(vec3(.010, .009, .009), vec3(.045, .042, .040), smoothstep(uSlot, uSlot + 2.*gh, p.y));
  // paper glow inside the slot mouth
  gcol += vec3(.10, .10, .095)*smoothstep(uSlot + 2.2*uU, uSlot, p.y)*step(uPX.x, p.x)*step(p.x, uPX.y);
  col = mix(col, gcol, inG);
  float lip = smoothstep(1.4*uU, 0., abs(p.y - (uSlot + 2.*gh + .9*uU)))*step(abs(p.x - gc.x), gw - gh*.4);
  col += vec3(.22, .21, .20)*lip;
  // tear bar teeth, a hair below the groove
  float bt = uSlot + 2.*gh + 1.8*uU;
  float tooth = 1.6*uU*(1. - abs(fract((p.x - gc.x)/(3.2*uU)) - .5)*2.);
  float inBar = step(bt - tooth, p.y)*step(p.y, bt + 1.6*uU)*step(abs(p.x - gc.x), gw - 2.*uU);
  vec3 steel = vec3(.50, .50, .49) + vec3(.22)*smoothstep(bt + 1.6*uU, bt - tooth, p.y) + (hash(vec2(floor(p.x*uDpr), 3.)) - .5)*.08;
  col = mix(col, steel*.8, inBar*.9);
  // reflection of the white paper on the satin top, just under the slot
  col += vec3(.035)*exp(-max(p.y - bt, 0.)/(8.*uU))*step(bt, p.y)*smoothstep(gw, gw - 30.*uU, abs(p.x - gc.x));
  // status LED
  vec2 lc = vec2(c.x + b.x - 56.*uU, c.y + 10.*uU);
  float ld = length(p - lc), lr = max(5.6*uU, 4.6);
  float inL = clamp((lr - ld)*uDpr + .5, 0., 1.);
  vec3 lens = mix(vec3(.05), uLed.rgb*(1.15 - .45*ld/lr), uLed.a > .02 ? 1. : 0.) + vec3(.55)*exp(-length(p - lc + vec2(1.6, 1.8)*uU)/(1.1*uU));
  col = mix(col, lens, inL);
  col += uLed.rgb*uLed.a*.42*exp(-max(ld - lr, 0.)/(7.*uU))*(1. - inL);
  return vec4(col*cov, cov);
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y*uDpr - gl_FragCoord.y)/uDpr;
  if (uPart > .5) {
    if (p.y < uSlot - .5) discard;
    vec4 b = printer(p, 0.); if (b.a <= 0.) discard; o = b; return;
  }
  vec2 c = uBox.xy, b = uBox.zw;
  float pr = boxSh(p, c - b + vec2(14., 26.)*uU, c + b + vec2(-14., 12.)*uU, 12.*uU)*.34
           + boxSh(p, c - b + vec2(6., 8.)*uU, c + b + vec2(-6., 7.)*uU, 6.*uU)*.30;
  vec2 q = rot(-uPT.x)*(p - uPiv - uPT.yz) + uPiv;
  float lf = 1. + uLift;
  float pa = boxSh(q, uPR.xy + vec2(4., 5.)*uU*lf, uPR.zw + vec2(4., 5.)*uU*lf, (3.5 + 5.*uLift)*uU)*.20
           + boxSh(q, uPR.xy + vec2(22., 16.)*uU*lf, uPR.zw + vec2(22., 16.)*uU*lf, (15. + 10.*uLift)*uU)*.24
           + boxSh(q, uLR.xy + vec2(30., 26.)*uU, uLR.zw + vec2(30., 26.)*uU, 12.*uU)*.26;
  pa *= uPA;
  float a = 1. - (1. - pr)*(1. - pa);
  // ease every shadow out before the canvas edge, so it never ends in a hard line
  a *= smoothstep(0., 30.*uU, uRes.y - p.y) * smoothstep(0., 20.*uU, p.x) * smoothstep(0., 20.*uU, uRes.x - p.x);
  vec4 col = vec4(vec3(.26, .19, .13)*a, a);
  vec4 body = printer(p, pa);
  o = body + col*(1. - body.a);
}`;

function compile(gl, vs, fs) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(pr));
  const loc = {};
  const U = (n) => (n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(pr, n)));
  const api = {
    use() { gl.useProgram(pr); return api; },
    f(n, ...v) { const l = U(n); if (l === null) return api; [, gl.uniform1f, gl.uniform2f, gl.uniform3f, gl.uniform4f][v.length].call(gl, l, ...v); return api; },
    m4(n, m) { const l = U(n); if (l !== null) gl.uniformMatrix4fv(l, false, m); return api; },
    i(n, v) { const l = U(n); if (l !== null) gl.uniform1i(l, v); return api; },
  };
  return api;
}

export function createRenderer(canvas) {
  let gl = null;
  try { gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  if (!gl) return null;
  let P, R, BK, quad, mesh, nIdx, fib;
  try {
    P = compile(gl, VS_PAPER, FS_PAPER); R = compile(gl, VS_QUAD, FS_ROOM); BK = compile(gl, VS_FULL, FS_BAKE);
  } catch (e) { console.warn('[dv81] shader', e); return null; }
  // unit quad
  quad = gl.createVertexArray(); gl.bindVertexArray(quad);
  const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // paper mesh: 10 columns; rows 0,1 (flat body) then 48 rows through the curl
  const NU = 10, rows = [0, 1]; for (let k = 1; k <= 48; k++) rows.push(1 + k / 48);
  const v = [], idx = [];
  for (const y of rows) for (let i = 0; i <= NU; i++) v.push(i / NU, y);
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  mesh = gl.createVertexArray(); gl.bindVertexArray(mesh);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  nIdx = idx.length;
  gl.bindVertexArray(null);
  // fibre bake (1024², once)
  {
    const N = 1024; fib = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, fib);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fib, 0);
    gl.viewport(0, 0, N, N); BK.use().f('uRes', N, N);
    gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  }
  let W = 1, H = 1, dpr = 1, draws = 0, px = 0;
  const I4 = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

  function paper(f, o) {
    P.f('uL', o.L).f('uCurl', o.curl).f('uRc', Math.max(o.Rc, .5)).f('uBelow', o.below).f('uZigTop', o.zigTop).f('uZigBot', o.zigBot)
      .f('uBotCut', o.botCut).f('uAttached', o.attached).f('uAlpha', o.alpha).f('uLipShade', o.curl > 4 ? Math.min(1, o.curl / 40) : 0)
      .f('uLeft', o.left).f('uSlot', o.slot).m4('uModel', o.model || I4).f('uTilt', o.tilt[0], o.tilt[1]);
    gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
  }

  return {
    gl,
    resize(w, h, d) {
      W = w; H = h; dpr = d;
      const cw = Math.max(1, Math.round(w * d)), ch = Math.max(1, Math.round(h * d));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    },
    stats() { return { draws, px, canvas: [canvas.width, canvas.height] }; },
    render(f) {
      if (gl.isContextLost()) return;
      draws++; px += canvas.width * canvas.height;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);
      const pt = f.printer, sh = f.shadow;
      R.use().f('uRes', W, H).f('uDpr', dpr).f('uU', f.u).f('uBuzz', f.buzz).f('uBox', pt.cx, pt.cy, pt.hw, pt.hh).f('uSlot', f.slot)
        .f('uPX', f.px[0], f.px[1]).f('uLed', ...f.led)
        .f('uPR', ...sh.pr).f('uLR', ...sh.lr).f('uPT', sh.rz, sh.tx, sh.ty).f('uPiv', sh.piv[0], sh.piv[1]).f('uLift', sh.lift).f('uPA', sh.alpha);
      gl.bindVertexArray(quad);
      const bb = f.bbox || [0, 0, W, H];                     // only where shadows + printer can be
      R.f('uPart', 0).f('uRect', bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // paper (+ the stub left in the slot after a tear)
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      gl.bindVertexArray(mesh);
      P.use().f('uRes', W, H).f('uO', f.O[0], f.O[1]).f('uF', f.F).f('uU', f.u).f('uLight', ...f.light).f('uWarm', f.warm || 0).i('uFib', 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fib);
      if (f.stub) paper(f, f.stub);
      if (f.paper && f.paper.alpha > 0.002) paper(f, f.paper);
      gl.disable(gl.DEPTH_TEST);
      // printer body in front of the paper root
      gl.bindVertexArray(quad);
      R.use().f('uPart', 1).f('uRect', pt.cx - pt.hw - 2, f.slot - 1, pt.hw * 2 + 4, pt.cy + pt.hh - f.slot + 4);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(null);
    },
  };
}

export { PI };
