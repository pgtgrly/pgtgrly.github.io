// Ink, water and paper. Nothing here is a picture: the paper is grown fibre by fibre,
// the emblems are painted by a brush made of bristles, and the water is a fluid simulation.
//
//   data-scene    a sheet; it holds still while the page scrolls through it
//   data-ink      lettering written on that sheet with the brush in brush.js
//   data-emblem   a painting on that sheet: magnet, sand, enso, quill
//   data-flow     how the water moves once the sheet is washed
//
// Ink is stored as absorbance (how much red, green and blue light it eats), so colours mix
// the way pigments do: light passes through every layer, exp(-sum).

import { rng, lines, measure, stroke, script, paintAll, perform, writeHeading } from './brush.js';

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const query = new URLSearchParams(location.search);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const absorb = (h, k = 1) => hex(h).map(v => -Math.log(Math.max(.02, v)) * k);
const SUMI = '#15161d', INDIGO = '#22398f', MADDER = '#c21d3c', TEAL = '#0b7a80', OCHRE = '#dd9400', MOSS = '#4d7a2c', PLUM = '#7a2a86', SKY = '#1b8fd0';

// ------------------------------------------------------------------ paintings
// The same brush that writes the lettering, following a formula instead of a letter.
function brush(x, path, width, color, { seed = 1, dry = .3, alpha = .8, points = 26 } = {}) {
  let top = 0; const P = []; for (let i = 0; i <= points; i++) top = Math.max(top, width(i / points)); for (let i = 0; i <= points; i++) { const t = i / points, [a, b] = path(t); P.push([a, b, width(t) / top]); } stroke(P, top, color, { seed, dry, alpha }).paint(x, Infinity);
}
const dot = (x, px, py, r, c, a = 1) => { x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };

const EMBLEMS = {
  // A horseshoe magnet, and a crowd of small figures standing along its field lines
  magnet(x, s) {
    const R = rng(7), cx = s * .5, cy = s * .33, r = s * .2, tilt = -.16; x.save(); x.translate(cx, cy); x.rotate(tilt);
    const leg = side => t => { const L = .5; if (t < L) { const a = -Math.PI / 2 + side * (t / L) * Math.PI / 2; return [Math.cos(a) * r * 1.02, Math.sin(a) * r]; } return [side * r * 1.02, (t - L) / (1 - L) * r * 1.25]; };
    brush(x, leg(-1), () => s * .15, MADDER, { seed: 3, dry: .3 }); brush(x, leg(1), () => s * .15, INDIGO, { seed: 5, dry: .3 });
    for (const side of [-1, 1]) brush(x, t => [side * r * 1.02 + (t - .5) * s * .13, r * 1.34], () => s * .075, SUMI, { seed: 9 + side, dry: .05, points: 6 });
    x.globalCompositeOperation = 'multiply'; const p = r * 1.02, y0 = r * 1.56, n = 560;
    for (let i = 0; i < n; i++) { // figures, denser near the poles, each facing along the field
      const side = R() < .5 ? -1 : 1, a = R() * Math.PI, d = s * (.03 + Math.pow(R(), .66) * .235), X = side * p + Math.cos(a) * d * .92, Y = y0 + Math.sin(a) * d; const e = q => { const dx = X - q * p, dy = Y - y0, k = Math.pow(dx * dx + dy * dy, 1.0) + 1; return [q * dx / k, q * dy / k]; };
      const f = e(-1), g = e(1), th = Math.atan2(f[1] + g[1], f[0] + g[0]); const b = s * .0082 * (1.15 - d / s), c = R() < .12 ? MADDER : INDIGO; x.save(); x.translate(X, Y); x.rotate(th); dot(x, 0, 0, b * 1.25, c, .85); dot(x, b * 1.9, 0, b * .8, c, .85); x.restore();
    } x.restore();
  },
  // Two dunes of sand, grain by grain, still being poured
  sand(x, s) {
    const R = rng(21), C = [MADDER, OCHRE, TEAL, PLUM, SKY]; x.save(); x.globalCompositeOperation = 'multiply'; const base = s * .9, peaks = [[.35, .5], [.7, .36]];
    for (let i = 0; i < 15000; i++) { const X = R() * s, pk = peaks.map(([p, h]) => h * s - Math.abs(X - p * s) * .98 + Math.sin(X * .05) * s * .006), h = Math.max(...pk); if (h <= 0) continue; const y = R() * h, depth = (h - y) / s, band = Math.floor(depth * 11 + (R() - .5) * .35); dot(x, X, base - y, s * (.0022 + R() * .0026), C[((band % 5) + 5) % 5], .62); }
    for (let i = 0; i < 900; i++) { const w = R() < .6 ? 0 : 1, [p, h] = peaks[w], t = R(), top = base - h * s, y = top * Math.pow(t, .8); dot(x, p * s + (R() + R() + R() - 1.5) * s * (.012 + .03 * t), y, s * (.002 + R() * .003), C[R() * 5 | 0], .8); }
    x.restore();
  },
  // The app's own mark is an open ring with a stone inside. Painted, it is an ensō.
  enso(x, s) {
    const c = s * .5, r = s * .34, a0 = -1.02, sweep = -5.05; x.save();
    brush(x, t => { const a = a0 + sweep * t, k = r * (1 + .02 * Math.sin(t * 7)); return [c + Math.cos(a) * k, c + Math.sin(a) * k]; }, t => s * (.15 - .055 * t), TEAL, { seed: 12, dry: .82, points: 60 });
    brush(x, t => { const a = a0 + sweep * t * .5, k = r * .985; return [c + Math.cos(a) * k, c + Math.sin(a) * k]; }, () => s * .06, SUMI, { seed: 14, dry: 1, alpha: .34, points: 40 });
    const d = (pts, col, a) => { x.globalCompositeOperation = 'multiply'; x.globalAlpha = a; x.fillStyle = col; x.beginPath(); pts.forEach(([X, Y], i) => x[i ? 'lineTo' : 'moveTo'](c + X * s, c + Y * s)); x.fill(); };
    d([[0, -.135], [-.085, 0], [0, 0]], TEAL, .35); d([[0, -.135], [.085, 0], [0, 0]], TEAL, .6); d([[-.085, 0], [0, 0], [0, .135]], TEAL, .7); d([[.085, 0], [0, 0], [0, .135]], SUMI, .75);
    x.globalAlpha = 1; dot(x, c + r * .82, c - r * .78, s * .05, OCHRE, .95); x.restore();
  },
  // A voice, spreading: one touch of the brush and five breaths out from it
  voice(x, s) {
    const c = [s * .2, s * .56]; brush(x, t => [c[0] - s * .05 + t * s * .1, c[1] - s * .05 + t * s * .1], t => s * .17 * (.6 + .4 * Math.sin(Math.PI * t)), SUMI, { seed: 4, dry: .1, points: 6 });
    [[.2, INDIGO, .06], [.33, TEAL, .075], [.47, MADDER, .06], [.6, INDIGO, .09], [.73, SUMI, .05]].forEach(([r, col, w], i) => brush(x, t => { const a = -1.02 + i * .03 + t * (1.78 + i * .04), k = s * r * (1 + .018 * Math.sin(t * 9 + i)); return [c[0] + Math.cos(a) * k, c[1] + Math.sin(a) * k]; }, t => s * w * (1.05 - .55 * t), col, { seed: 40 + i, dry: .7 + i * .06, points: 40 }));
  },
  // A page in the same hand: the opening of whatever I wrote last
  page(x, s, el) {
    const size = s * .078, C = [SUMI, SUMI, INDIGO, SUMI, PLUM]; x.save(); x.translate(s * .5, s * .5); x.rotate(-.045); x.translate(-s * .5, -s * .5);
    lines((el.dataset.words || '').replace(/\s+/g, ' '), size, s * .9).slice(0, 10).forEach((t, i) => paintAll(x, script(t, s * .06, s * (.12 + i * .092), size, C[(i * 7 >> 1) % 5], { seed: 60 + i, dry: .5 }))); x.restore();
  },
  // A quill, barb by barb, and the line it has just written
  quill(x, s) {
    const R = rng(33), A = [.36, .74], B = [.68, .07]; const at = t => { const u = 1 - t; return [(u * u * A[0] + 2 * u * t * .43 + t * t * B[0]) * s, (u * u * A[1] + 2 * u * t * .34 + t * t * B[1]) * s]; };
    x.save(); x.globalCompositeOperation = 'multiply'; x.lineCap = 'round';
    for (const side of [-1, 1]) for (let i = 0; i < 520; i++) { const t = .2 + .8 * (i / 520), p = at(t), q = at(Math.min(1, t + .01)), th = Math.atan2(q[1] - p[1], q[0] - p[0]), len = s * .17 * Math.pow(Math.sin(Math.PI * Math.pow(clamp((t - .2) / .8), .62)), .75) * (side < 0 ? 1 : .72) * (.9 + R() * .14); if ((side < 0 && t > .5 && t < .53) || (side > 0 && t > .36 && t < .385)) continue;
      const a = th + side * (.62 - .22 * t); x.globalAlpha = .34 + R() * .3; x.strokeStyle = i % 9 ? INDIGO : TEAL; x.lineWidth = s * .0022 * (1 + R()); x.beginPath(); x.moveTo(...p); x.quadraticCurveTo(p[0] + Math.cos(a) * len * .5, p[1] + Math.sin(a) * len * .5, p[0] + Math.cos(a - side * .28) * len, p[1] + Math.sin(a - side * .28) * len); x.stroke(); }
    x.restore(); brush(x, t => at(t * .97), t => s * (.019 - .012 * t), SUMI, { seed: 2, dry: .05 });
    brush(x, t => [s * (.36 + t * .52 + Math.sin(t * 17) * .032 * (1 - t)), s * (.76 + .07 * Math.sin(t * 17 + 1.4) * (1 - t * .75) + .05 * t)], t => s * (.026 * (1.05 - t) + .006), OCHRE, { seed: 8, dry: .3, points: 80 });
  },
};

// ------------------------------------------------------------------ the paper: long kozo fibres, laid down at random
function paperTile() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(4); x.fillStyle = 'rgb(128,40,0)'; x.fillRect(0, 0, S, S);
  const fibre = (n, len, w, a, col) => { for (let i = 0; i < n; i++) { let px = R() * S, py = R() * S, th = R() * 7; const l = len * (.4 + R()), k = (R() - .5) * .06; const pts = []; for (let j = 0; j < l; j += 9) { pts.push([px, py]); th += k + (R() - .5) * .16; px += Math.cos(th) * 9; py += Math.sin(th) * 9; } x.strokeStyle = col(R()); x.globalAlpha = a * (.3 + R() * .7); x.lineWidth = w * (.5 + R());
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (pts.every(([a1, b1]) => a1 + ox < -4 || a1 + ox > S + 4 || b1 + oy < -4 || b1 + oy > S + 4)) continue; x.beginPath(); pts.forEach(([a1, b1], q) => x[q ? 'lineTo' : 'moveTo'](a1 + ox, b1 + oy)); x.stroke(); } } };
  fibre(2600, 90, .8, .34, r => r < .5 ? 'rgb(170,150,0)' : 'rgb(88,20,0)'); fibre(420, 330, 1.3, .5, r => r < .62 ? 'rgb(200,235,0)' : 'rgb(70,150,0)'); fibre(46, 260, 2.4, .5, () => 'rgb(214,255,0)');
  for (let i = 0; i < 90; i++) { x.globalAlpha = .5; x.fillStyle = 'rgb(60,60,200)'; x.beginPath(); x.ellipse(R() * S, R() * S, 1 + R() * 2.4, .5 + R(), R() * 7, 0, 7); x.fill(); }
  return c;
}

// ------------------------------------------------------------------ shaders
const VS = `#version 300 es
in vec2 a; out vec2 uv; void main(){ uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }`;
const LIB = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 uv; out vec4 o; uniform float asp;
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+9.; a*=.5; } return s; }
vec3 A(sampler2D t,vec2 u,float l){ return -log(clamp(textureLod(t,u,l).rgb,.02,1.)); }
// Where the fibres let go of the ink first, and where they take it up first.
float hold(vec2 u,float s){ vec2 p=u*vec2(asp,1.); float n=.62*fbm(p*3.1+4.)+.38*fbm(p*13.); n=clamp((n-.2)*1.6,0.,1.); return smoothstep(n,n+.24,s*1.24); }
`;
const FS = {
  vel: LIB + `uniform sampler2D uV,uD,uTo; uniform vec2 px; uniform float dt,uT,uPow,uGather,uDir,uDrag; uniform int uFlow; uniform vec4 uPoke[4]; uniform vec2 uPush[4];
vec2 curl(vec2 p){ float e=.02; float a=vn(p+vec2(0,e)),b=vn(p-vec2(0,e)),c=vn(p+vec2(e,0)),d=vn(p-vec2(e,0)); return vec2(a-b,d-c)/(2.*e); }
void main(){
  vec2 c=uv-dt*texture(uV,uv).xy*vec2(1./asp,1.); vec2 v=texture(uV,c).xy*exp(-dt*uDrag);
  vec2 p=(uv-.5)*vec2(asp,1.);
  if(uPow>.001){
    vec2 w=curl(p*2.3+vec2(0.,uT*.11))*.085+curl(p*5.1-vec2(uT*.13,0.))*.034, f=w;
    if(uFlow==1){ vec2 a=p-vec2(-.3,0.),b=p-vec2(.3,0.); f=.5*w+.075*(a/(dot(a,a)+.03)-b/(dot(b,b)+.03))*1.1; }
    else if(uFlow==2){ float k=dot(texture(uD,uv).rgb,vec3(.33)); f=w*.9+vec2(0.,-.42*min(k,1.6)*(.5+fbm(vec2(p.x*9.,3.)))+.05); }
    else if(uFlow==3){ float r=length(p); f=.45*w+vec2(-p.y,p.x)/(r+.04)*(.62*smoothstep(0.,.16,r)*exp(-r*r*2.2))-p*.03; }
    else if(uFlow==4){ float k=sin(uT*.5)>0.?1.:0.; f=.4*w+mix(vec2(0.,.34*sin(p.x*21.)),vec2(.34*sin(p.y*17.+1.),0.),k); }
    else if(uFlow==5){ f=w*1.7+vec2(.05*sin(p.y*7.+uT*.3),.03*cos(p.x*5.)); }
    v+=(f*(1.+uDir*.6)*min(uPow,2.2)-v)*(1.-exp(-dt*2.4))*min(1.,uPow);
  }
  if(uGather>.001){ vec2 e=vec2(.014/asp,.014); float l=5.; vec2 g=vec2(dot(A(uTo,uv+vec2(e.x,0.),l)-A(uTo,uv-vec2(e.x,0.),l),vec3(1)),dot(A(uTo,uv+vec2(0.,e.y),l)-A(uTo,uv-vec2(0.,e.y),l),vec3(1))); v+=g*uGather*dt*2.2; }
  for(int i=0;i<4;i++){ vec4 k=uPoke[i]; if(k.z<=0.) continue; vec2 d=(uv-k.xy)*vec2(asp,1.); v+=uPush[i]*exp(-dot(d,d)/(k.z*k.z)); }
  vec2 b=smoothstep(vec2(0.),px*2.,uv)*smoothstep(vec2(0.),px*2.,1.-uv); o=vec4(v*(.5+.5*b.x*b.y),0.,1.); }`,
  div: LIB + `uniform sampler2D uV,uD; uniform vec2 px; uniform vec4 uDrop[4]; uniform sampler2D uFrom; uniform float uS0,uS1;
void main(){ float l=texture(uV,uv-vec2(px.x,0.)).x,r=texture(uV,uv+vec2(px.x,0.)).x,b=texture(uV,uv-vec2(0.,px.y)).y,t=texture(uV,uv+vec2(0.,px.y)).y; float d=.5*(r-l+t-b);
  for(int i=0;i<4;i++){ vec4 k=uDrop[i]; if(k.w==0.) continue; float q=length((uv-k.xy)*vec2(asp,1.)); d-=k.w*px.y*smoothstep(k.z*1.05,k.z*.6,q); }
  float lift=max(0.,hold(uv,uS0)-hold(uv,uS1)); if(lift>0.) d-=min(.012,lift*dot(A(uFrom,uv,2.),vec3(.05)))*.35; o=vec4(d,0,0,1); }`,
  prs: LIB + `uniform sampler2D uP,uDv; uniform vec2 px; void main(){ if(any(lessThan(uv,px))||any(greaterThan(uv,1.-px))){ o=vec4(0,0,0,1); return; } o=vec4((texture(uP,uv-vec2(px.x,0.)).r+texture(uP,uv+vec2(px.x,0.)).r+texture(uP,uv-vec2(0.,px.y)).r+texture(uP,uv+vec2(0.,px.y)).r-texture(uDv,uv).r)*.25,0,0,1); }`,
  sub: LIB + `uniform sampler2D uP,uV; uniform vec2 px; void main(){ vec2 g=.5*vec2(texture(uP,uv+vec2(px.x,0.)).r-texture(uP,uv-vec2(px.x,0.)).r,texture(uP,uv+vec2(0.,px.y)).r-texture(uP,uv-vec2(0.,px.y)).r); o=vec4(texture(uV,uv).xy-g,0,1); }`,
  dye: LIB + `uniform sampler2D uV,uD,uFrom; uniform vec2 px; uniform float dt,uFade,uS0,uS1; uniform vec4 uDrop[4]; uniform vec4 uCol[4];
vec4 cub(vec2 u){ vec2 s=1./px,p=u*s-.5,f=fract(p); p=floor(p); vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,t0=(p-.5)*px,t3=(p+2.5)*px,t=(p+.5+w2/w)*px;
  vec4 r=texture(uD,vec2(t.x,t0.y))*w.x*w0.y+texture(uD,vec2(t0.x,t.y))*w0.x*w.y+texture(uD,t)*w.x*w.y+texture(uD,vec2(t3.x,t.y))*w3.x*w.y+texture(uD,vec2(t.x,t3.y))*w.x*w3.y;
  vec4 a=texture(uD,(p+.5)*px),b=texture(uD,(p+vec2(1.5,.5))*px),c=texture(uD,(p+vec2(.5,1.5))*px),d=texture(uD,(p+1.5)*px); return clamp(r,min(min(a,b),min(c,d)),max(max(a,b),max(c,d))); }
void main(){ vec2 c=uv-dt*texture(uV,uv).xy*vec2(1./asp,1.); vec4 d=(c.x<0.||c.y<0.||c.x>1.||c.y>1.)?vec4(0):cub(c); d*=exp(-dt*uFade*vec4(1.05,1.,.96,1.));
  float lift=max(0.,hold(uv,uS0)-hold(uv,uS1)); if(lift>0.){ vec3 k=A(uFrom,uv,.6); d.rgb+=k*lift; }
  for(int i=0;i<4;i++){ vec4 k=uDrop[i]; if(k.w==0.) continue; vec2 q=(uv-k.xy)*vec2(asp,1.); float r=length(q)*(1.+.09*(vn(q*70.+k.xy*40.)-.5)); d.rgb=mix(d.rgb,uCol[i].rgb,smoothstep(k.z,k.z*.86,r)*uCol[i].a); }
  o=vec4(clamp(d.rgb,0.,6.),1.); }`,
  show: LIB + `uniform sampler2D uD,uV,uA,uB,uPaper; uniform float uSA,uSB,uPx; uniform vec2 px,uRes;
float fib;
vec3 writ(sampler2D t,float s){ if(s<=.001) return vec3(0); float m=hold(uv,s); vec2 p=uv*vec2(asp,1.); vec2 w=vec2(fbm(p*9.+2.),fbm(p*9.+31.))-.47; w=(w+.35*(vec2(vn(p*60.),vn(p*60.+9.))-.5))*vec2(1./asp,1.); float u=1.-m, l=u*4.6;
  vec3 k=vec3(A(t,uv+w*u*.075,l).r,A(t,uv+w*u*.056,l).g,A(t,uv+w*u*.040,l).b)*(1.-.35*u);
  vec3 b2=A(t,uv+w*.0025,2.6); vec3 e=clamp(1.-b2/max(k,vec3(.05)),0.,1.); k*=mix(.80,1.16,smoothstep(.05,.62,e.g))*(.90+.22*fib+.12*(vn(p*7.)-.5));
  vec3 halo=vec3(A(t,uv+w*.030,4.4).r*.115,A(t,uv+w*.020,3.9).g*.075,A(t,uv+w*.013,3.4).b*.055)*(.35+1.3*fib); return k*m+halo*m*smoothstep(.55,1.,m); }
void main(){ vec2 v=texture(uV,uv).xy; vec3 d=texture(uD,uv).rgb; float wet=clamp(dot(d,vec3(.5))+length(v)*3.,0.,1.);
  vec2 q=uv*uRes/uPx/1024.+v*.012*wet; vec4 t=texture(uPaper,q); fib=t.g; float e=.8/1024.; float rl=texture(uPaper,q+vec2(e,-e)).r-texture(uPaper,q-vec2(e,-e)).r;
  vec3 paper=vec3(.958,.962,.956)+(t.r-.5)*vec3(.052,.052,.058)+rl*.075*(1.-.5*wet)-t.b*vec3(.10,.14,.20); paper-=.022*(fbm(uv*vec2(asp,1.)*2.2)-.5);
  vec3 ink=writ(uA,uSA)+writ(uB,uSB);
  vec2 g=vec2(dot(texture(uD,uv+vec2(px.x*1.5,0.)).rgb-texture(uD,uv-vec2(px.x*1.5,0.)).rgb,vec3(.33)),dot(texture(uD,uv+vec2(0.,px.y*1.5)).rgb-texture(uD,uv-vec2(0.,px.y*1.5)).rgb,vec3(.33)));
  float rim=clamp(length(g)*1.4,0.,.6); d*=1.+rim*.55; d*=.93+.18*fib;
  vec3 c=paper*(1.-.018*wet)*exp(-d-ink);
  vec3 n=normalize(vec3(-g*1.8,1.)); float s=pow(max(0.,dot(n,normalize(vec3(-.35,.55,.9)))),46.); c+=s*.055*wet*smoothstep(.02,.25,length(g));
  o=vec4(c+(h1(gl_FragCoord.xy)-.5)/255.,1.); }`,
};

// ------------------------------------------------------------------ the bath
class Bath {
  constructor(cv) {
    const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); this.cv = cv; if (!gl) throw new Error('no webgl2');
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float targets');
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.P = {}; const pend = []; for (const k in FS) { const p = gl.createProgram(), s = []; for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS[k]]]) { const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(p, sh); s.push(sh); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); pend.push([k, p, s]); }
    for (const [k, p, s] of pend) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(k + ': ' + s.map(x => gl.getShaderInfoLog(x)).join('') + gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } this.P[k] = { p, u }; }
    this.paper = this.texture(paperTile(), gl.REPEAT); this.blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255])); gl.generateMipmap(gl.TEXTURE_2D);
    this.time = 0; this.drops = []; this.pokes = [];
  }
  texture(src, wrap) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, wrap || gl.CLAMP_TO_EDGE); return t; }
  target(w, h, f, fmt) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f, w, h, 0, fmt, gl.HALF_FLOAT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const b = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer'); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, b, w, h }; }
  free(x) { const gl = this.gl; for (const q of [].concat(x || [])) { gl.deleteTexture(q.t); gl.deleteFramebuffer(q.b); } }
  size(w, h, dpr, detail) {
    const gl = this.gl; this.W = w; this.H = h; this.asp = w / h; this.dpr = dpr; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    const s = detail < .7 ? 144 : 208, sw = Math.round(s * Math.max(1, this.asp)), sh = Math.round(s * Math.max(1, 1 / this.asp)), k = Math.min(1.25, dpr, 1500 / Math.max(w, h)) * detail, dw = Math.round(w * k), dh = Math.round(h * k);
    this.free([].concat(this.v || [], this.d || [], this.p || [], this.dv || [])); this.v = [0, 1].map(() => this.target(sw, sh, gl.RG16F, gl.RG)); this.p = [0, 1].map(() => this.target(sw, sh, gl.R16F, gl.RED)); this.dv = this.target(sw, sh, gl.R16F, gl.RED); this.d = [0, 1].map(() => this.target(dw, dh, gl.RGBA16F, gl.RGBA));
  }
  run(name, out, tex, set) { const gl = this.gl, { p, u } = this.P[name]; gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.b : null); gl.viewport(0, 0, out ? out.w : this.cv.width, out ? out.h : this.cv.height); let i = 0; for (const k in tex) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.uniform1i(u[k], i++); } gl.uniform1f(u.asp, this.asp); set && set(gl, u); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  drop(x, y, color, r = .02, rate = 15, life = .3) { if (this.drops.length > 3) this.drops.shift(); this.drops.push({ x, y, c: color, r, rate, life }); }
  poke(x, y, vx, vy, r = .06) { if (this.pokes.length < 4) this.pokes.push({ x, y, vx, vy, r }); }
  step(dt, s) {
    const V = this.v, D = this.d, P = this.p, px = [1 / V[0].w, 1 / V[0].h], dx = [1 / D[0].w, 1 / D[0].h]; this.time += dt; const dr = new Float32Array(16), dc = new Float32Array(16), pk = new Float32Array(16), pu = new Float32Array(8);
    this.drops.forEach((q, i) => { dr.set([q.x, q.y, q.r, q.rate], i * 4); dc.set(q.c ? [...q.c, 1] : [0, 0, 0, 1], i * 4); }); this.pokes.forEach((q, i) => { pk.set([q.x, q.y, q.r, 0], i * 4); pu.set([q.vx, q.vy], i * 2); });
    this.run('vel', V[1], { uV: V[0].t, uD: D[0].t, uTo: s.to || this.blank }, (gl, u) => { gl.uniform2f(u.px, ...px); gl.uniform1f(u.dt, dt); gl.uniform1f(u.uT, this.time); gl.uniform1f(u.uPow, s.power); gl.uniform1f(u.uGather, s.gather); gl.uniform1f(u.uDir, s.dir); gl.uniform1f(u.uDrag, s.drag); gl.uniform1i(u.uFlow, s.flow); gl.uniform4fv(u.uPoke, pk); gl.uniform2fv(u.uPush, pu); });
    this.run('div', this.dv, { uV: V[1].t, uD: D[0].t, uFrom: s.from || this.blank }, (gl, u) => { gl.uniform2f(u.px, ...px); gl.uniform4fv(u.uDrop, dr); gl.uniform1f(u.uS0, s.s0); gl.uniform1f(u.uS1, s.s1); });
    for (let i = 0; i < 18; i++) { this.run('prs', P[1], { uP: P[0].t, uDv: this.dv.t }, (gl, u) => gl.uniform2f(u.px, ...px)); P.reverse(); }
    this.run('sub', V[0], { uP: P[0].t, uV: V[1].t }, (gl, u) => gl.uniform2f(u.px, ...px));
    this.run('dye', D[1], { uV: V[0].t, uD: D[0].t, uFrom: s.from || this.blank }, (gl, u) => { gl.uniform2f(u.px, ...dx); gl.uniform1f(u.dt, dt); gl.uniform1f(u.uFade, s.fade); gl.uniform1f(u.uS0, s.s0); gl.uniform1f(u.uS1, s.s1); gl.uniform4fv(u.uDrop, dr); gl.uniform4fv(u.uCol, dc); }); D.reverse();
    this.pokes.length = 0; for (const q of this.drops) q.life -= dt; this.drops = this.drops.filter(q => q.life > 0);
  }
  show(a, sa, b, sb) { this.run('show', null, { uD: this.d[0].t, uV: this.v[0].t, uA: a || this.blank, uB: b || this.blank, uPaper: this.paper }, (gl, u) => { gl.uniform1f(u.uSA, a ? sa : 0); gl.uniform1f(u.uSB, b ? sb : 0); gl.uniform1f(u.uPx, this.dpr); gl.uniform2f(u.px, 1 / this.d[0].w, 1 / this.d[0].h); gl.uniform2f(u.uRes, this.cv.width, this.cv.height); }); }
}

// ------------------------------------------------------------------ writing a sheet
// Lettering takes its size and width from the page, so the brush writes wherever the layout puts it.
function letters(el) { const text = el.textContent.replace(/\s+/g, ' ').trim(), w = el.clientWidth, set = parseFloat(getComputedStyle(el).fontSize), size = Math.min(set, set * w / Math.max(...text.split(' ').map(t => measure(t, set) + set * .06))), L = lines(text, size, w), lh = size * 1.0; return { size, L, lh, h: L.length * lh + size * .22 }; }
const makeRoom = els => { const m = els.map(letters); els.forEach((e, i) => { e.style.height = m[i].h + 'px'; }); };
function strokesFor(scene) { const pin = scene.pin.getBoundingClientRect(), out = []; for (const el of scene.el.querySelectorAll('[data-ink]')) { const r = el.getBoundingClientRect(), { size, L, lh } = letters(el); L.forEach((t, i) => out.push(...script(t, r.left - pin.left, r.top - pin.top + size * .8 + i * lh, size, el.dataset.ink || SUMI, { seed: i + 5 + t.length, dry: .55, flick: scene.i === 0 && i === L.length - 1 }))); } return out; }
function blankSheet(scene, W, H, k) {
  const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const x = c.getContext('2d', { willReadFrequently: false }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.scale(k, k); const pin = scene.pin.getBoundingClientRect();
  for (const e of scene.el.querySelectorAll('[data-emblem]')) { const r = e.getBoundingClientRect(), s = Math.min(r.width, r.height); if (s < 8) continue; x.save(); x.translate(r.left - pin.left + (r.width - s) / 2, r.top - pin.top + (r.height - s) / 2); EMBLEMS[e.dataset.emblem](x, s, e); x.restore(); }
  x.globalAlpha = 1; return { c, x };
}
function write(scene, W, H, k) { const { c, x } = blankSheet(scene, W, H, k); paintAll(x, strokesFor(scene)); return c; }

// No WebGL, or a window too short to pin a sheet in: the same brush paints straight onto the page.
function plain(els) {
  root.classList.add('no-ink'); for (const e of document.querySelectorAll('[data-ink]')) writeHeading(e, e.dataset.ink || SUMI, false);
  for (const e of document.querySelectorAll('[data-emblem]')) { const s = e.clientWidth, k = Math.min(devicePixelRatio || 1, 2); if (!s) continue; const c = document.createElement('canvas'); c.width = c.height = s * k; const x = c.getContext('2d'); x.scale(k, k); EMBLEMS[e.dataset.emblem](x, s, e); e.append(c); }
}

const FLOWS = { rings: 5, magnet: 1, fall: 2, vortex: 3, comb: 4, drift: 0 };
function start() {
  const els = [...document.querySelectorAll('[data-scene]')]; if (!els.length) return;
  if (innerHeight < 470) return plain(els);
  const cv = document.createElement('canvas'); cv.className = 'bath'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  let bath; try { bath = new Bath(cv); root.classList.add('inked'); } catch (e) { console.info('Ink without water:', e.message); cv.remove(); return plain(els); }
  const scenes = els.map((el, i) => ({ el, pin: el.querySelector('.pin'), i, s: 0, flow: FLOWS[el.dataset.flow] ?? 0, inks: (el.dataset.drops || '').split(' ').filter(Boolean).map(h => absorb(h, 1)), tex: null, used: 0, fired: 0 }));
  let W = 0, H = 0, detail = +query.get('detail') || 1, dpr = Math.min(devicePixelRatio || 1, 1.75), stamp = 0;
  const fit = () => { if (pen) { pen = null; open = 1; } W = document.documentElement.clientWidth; H = innerHeight; cv.style.height = H + 'px'; makeRoom(els.flatMap(e => [...e.querySelectorAll('[data-ink]')])); bath.size(W, H, dpr, detail); for (const s of scenes) if (s.tex) { bath.gl.deleteTexture(s.tex); s.tex = null; } };
  const sheet = s => { if (!s) return null; s.used = ++stamp; if (!s.tex) { const have = scenes.filter(q => q.tex).sort((a, b) => a.used - b.used); if (have.length > 3) { bath.gl.deleteTexture(have[0].tex); have[0].tex = null; } s.tex = bath.texture(write(s, W, H, Math.min(dpr, 1.75))); } return s.tex; };
  // The first sheet is written while you watch, and handed to the water as it dries.
  let pen = null; const beginWriting = () => { const k = Math.min(dpr, 1.75), { c, x } = blankSheet(scenes[0], W, H, k), S = strokesFor(scenes[0]), sec = 3.4; if (scenes[0].tex) bath.gl.deleteTexture(scenes[0].tex); scenes[0].tex = bath.texture(c); scenes[0].used = ++stamp; pen = { c, k, go: perform(x, S, sec), sec, t: 0, bit: document.createElement('canvas') }; };
  const keepWriting = real => { if (!pen) return; if (cur > 0 || u > .03 || !scenes[0].tex) { if (scenes[0].tex) bath.gl.deleteTexture(scenes[0].tex); scenes[0].tex = pen = null; open = 1; return; } const dt = Math.min(.12, real); pen.t += dt; const more = pen.go(dt), gl = bath.gl, b = pen.go.box; if (b) { // only the part the brush has just touched goes to the water
      const { c, k, bit } = pen, x0 = clamp(Math.floor(b[0] * k), 0, c.width), y0 = clamp(Math.floor(b[1] * k), 0, c.height), w = clamp(Math.ceil(b[2] * k), 0, c.width) - x0, h = clamp(Math.ceil(b[3] * k), 0, c.height) - y0; if (w > 0 && h > 0) { bit.width = w; bit.height = h; bit.getContext('2d', { alpha: false }).drawImage(c, -x0, -y0); gl.bindTexture(gl.TEXTURE_2D, scenes[0].tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, c.height - y0 - h, gl.RGBA, gl.UNSIGNED_BYTE, bit); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); } }
    open = more ? clamp(pen.t / pen.sec) * .98 : 1; if (!more) pen = null; };
  fit();
  let cur = 0, u = 0, speed = 0, lastY = scrollY, open = calm || query.has('still') ? 1 : 0, raf = 0, last = 0, quiet = 0, ptr = null, holdT = 0, holdN = 0, tint = 0;
  const locate = () => {
    let i = 0; for (let k = 0; k < scenes.length; k++) if (scenes[k].el.getBoundingClientRect().top <= 1) i = k; const s = scenes[i], y = -s.el.getBoundingClientRect().top, ph = s.pin.offsetHeight, room = s.el.offsetHeight - ph; cur = i; u = i === scenes.length - 1 ? 0 : clamp((y - room) / ph);
    for (const q of scenes) { const o = q.i === i ? 1 - smooth(.0, .16, u) : q.i === i + 1 ? smooth(.86, 1, u) : 0; const v = o * (q.i === 0 ? smooth(.5, .95, open) : 1); if (q.o !== v) { q.o = v; q.pin.style.setProperty('--on', v.toFixed(3)); q.pin.classList.toggle('off', v < .4); } }
  };
  const aimFor = q => q.i === cur ? (1 - smooth(.03, .5, u)) : q.i === cur + 1 ? smooth(.54, .97, u) : 0;
  const auto = () => { // rings of ink dropped into the water while a sheet is being washed
    const s = scenes[cur]; if (calm || !s.inks.length || cur === scenes.length - 1) return; const n = 42, k = Math.floor(clamp((u - .06) / .5) * n); if (k > s.fired) { s.fired++; const R = rng(cur * 31 + 5), c = []; for (let i = 0; i < 3; i++) c.push([.2 + R() * .6, .25 + R() * .5]); const q = c[Math.floor(s.fired / 2) % 3]; bath.drop(q[0], q[1], s.fired % 2 ? s.inks[(s.fired >> 1) % s.inks.length] : null, .013 + R() * .012, 26, .22); } else if (k < s.fired) s.fired = k;
  };
  const advance = (dt, real = dt) => {
    locate(); auto(); keepWriting(real); const A = scenes[cur], B = scenes[cur + 1]; let s0 = 0, s1 = 0, from = null, moving = false;
    for (const q of scenes) { const t = aimFor(q), p = q.s, k = 1 - Math.exp(-Math.min(real, .3) * (q.i === 0 && open < 1 ? 90 : 6.5)); q.s = Math.abs(t - p) < .002 ? t : p + (t - p) * k; if (q.s !== p) moving = true; if (q.s < p && !calm && (q === A || q === B)) { s0 = p; s1 = q.s; from = sheet(q); } if (q !== A && q !== B) q.s = 0; }
    const y = scrollY, dv = (y - lastY) / Math.max(1, H) / dt; lastY = y; speed += (clamp(Math.abs(dv), 0, 3) - speed) * (1 - Math.exp(-dt * 5)); const wash = smooth(.02, .16, u) * (1 - smooth(.82, 1, u)), form = B ? smooth(.5, .7, u) * (1 - smooth(.97, 1, u)) : 0;
    const power = calm ? 0 : wash * (.7 + speed * 1.1), last_ = cur === scenes.length - 1; if (power > .01) quiet = 0;
    if (ptr && ptr.down) { holdT -= dt; if (holdT <= 0) { holdT = .19; const inks = [INDIGO, SUMI, MADDER, TEAL, OCHRE, PLUM]; bath.drop(ptr.x, ptr.y, holdN % 2 ? null : absorb(inks[(tint + (holdN >> 1) % 2 * 3) % inks.length], 1), .021, 17, .2); holdN++; } }
    if (bath.drops.length || bath.pokes.length || moving || open < 1 || wash > .01) quiet = 0; else quiet += dt;
    const lag = clamp(real / dt, 1, 12); /* a slow machine still rinses in the same time */ bath.step(dt, { power, gather: form * .5, dir: Math.min(1, speed), drag: wash > .05 ? .25 : last_ ? .55 : 1.1, flow: A.flow, from, to: B ? sheet(B) : null, s0, s1, fade: lag * (last_ ? .012 : form > .01 || u < .03 ? .1 + form * 3.4 + (u < .03 ? 3.4 : 0) : u > .5 ? 3 : wash > .05 ? .09 : .5) });
  };
  const draw = () => { const A = scenes[cur], B = scenes[cur + 1]; bath.show(sheet(A), A.s, B && B.s > .001 ? sheet(B) : null, B ? B.s : 0); };
  let slow = 0; const frame = t => { raf = 0; const gap = t - last; if (last && gap > 30 && gap < 400) { if (++slow > 14 && detail > .5) { slow = 0; detail = Math.max(.5, detail - .25); dpr = Math.max(1, dpr * .8); fit(); } } else slow = Math.max(0, slow - 1); const dt = clamp((gap || 16) / 1000, .008, .033); last = t; advance(dt, (gap || 16) / 1000); draw(); if (quiet < (cur === scenes.length - 1 ? 9 : 5)) wake(); else last = 0; };
  const wake = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
  // the first drop
  if (open < 1) { scenes[0].s = 1; beginWriting(); } else for (const q of scenes) q.s = aimFor(q);
  locate(); if (query.has('hold')) draw(); else wake();
  addEventListener('scroll', () => { quiet = 0; wake(); }, { passive: true }); document.addEventListener('visibilitychange', () => { last = 0; wake(); });
  let rt = 0, rw = innerWidth, rh = innerHeight; addEventListener('resize', () => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 140 && matchMedia('(pointer: coarse)').matches) return; clearTimeout(rt); rt = setTimeout(() => { rw = innerWidth; rh = innerHeight; fit(); quiet = 0; wake(); }, 160); });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('inked'); root.classList.add('no-ink'); cv.remove(); });
  // stirring, and dropping ink
  const at = e => [e.clientX / W, 1 - e.clientY / H]; const busy = e => e.target.closest && e.target.closest('a,button,input,.blank .copy > p');
  addEventListener('pointermove', e => { const [x, y] = at(e); if (ptr && !busy(e)) { const dx = (x - ptr.x) * bath.asp, dy = y - ptr.y, m = Math.hypot(dx, dy); if (m > .0015) { bath.poke(x, y, clamp(dx * 9, -.9, .9), clamp(dy * 9, -.9, .9), ptr.down ? .03 : .05); quiet = 0; wake(); } } ptr = { x, y, down: ptr ? ptr.down : false }; }, { passive: true });
  addEventListener('pointerdown', e => { if (e.button || busy(e)) return; const [x, y] = at(e); ptr = { x, y, down: true }; holdT = e.pointerType === 'touch' ? .16 : 0; holdN = 0; tint++; quiet = 0; wake(); }, { passive: true });
  const up = () => { if (ptr) ptr.down = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', up);
  const keep = document.querySelector('[data-keep]'), fresh = document.querySelector('[data-fresh]');
  if (keep) keep.addEventListener('click', () => { draw(); cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'ink-print.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); });
  if (fresh) fresh.addEventListener('click', () => { const gl = bath.gl; for (const q of [...bath.d, ...bath.v]) { gl.bindFramebuffer(gl.FRAMEBUFFER, q.b); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } quiet = 0; wake(); });
  window.__ink = { bath, scenes, run(n, dt = 1 / 60) { for (let i = 0; i < n; i++) advance(dt); draw(); }, state: () => ({ cur, u, s: scenes.map(q => +q.s.toFixed(2)), quiet, detail }), stop() { cancelAnimationFrame(raf); raf = 1; } };
}
start();
