// The Silent Monk's Retreat: a raked sand garden, drawn as one height field.
// No libraries. The page's own boxes are measured and become islands in the sand,
// so the rake lines always flow around whatever is written here.
//
//   data-garden        the ground (one per page)
//   data-moss          text that grows as moss
//   data-isle="pad"    smooth, flat sand under text
//   data-isle="stone"  a flat stepping stone; the element is its top face
//   data-rock          an empty box where a rock sits
//   data-field="..."   a region with its own raking: magnet, ripple, orbit, script

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

const ground = document.querySelector('[data-garden]');
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const query = new URLSearchParams(location.search);

const SPACING = 15;            // px between two tines
const TINES = 8;               // tines on the rake
const RAKE_W = SPACING * TINES / 2;

// ---------------------------------------------------------------- shaders
const VS_QUAD = `#version 300 es
in vec2 a; out vec2 uv;
void main(){ uv = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;

const NOISE = `
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 hash2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+17.; a*=.5; } return s; }
float cushions(vec2 p){ vec2 i=floor(p),f=fract(p); float d=1.; // rounded moss cushions
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 r=g+hash2(i+g)-f; d=min(d,dot(r,r)); }
  return sqrt(max(0.,1.-d*1.15)); }
float groove(float p){ float f=abs(fract(p)-.5)*2.; return 1.-pow(1.-f,1.7); }
`;

// Lays out the garden once: how high the sand should be, and what each texel is made of.
const FS_PLAN = `#version 300 es
precision highp float; precision highp int;
in vec2 uv; layout(location=0) out vec4 oH; layout(location=1) out vec4 oM;
uniform vec2 uSize; uniform sampler2D uLetters; uniform vec4 uLetterBox; uniform float uHasLetters;
uniform int uRects; uniform vec4 uRect[40]; uniform vec4 uRectInfo[40];
uniform int uRocks; uniform vec4 uRock[14];
uniform int uFields; uniform vec4 uField[4]; uniform vec4 uFieldInfo[4];
const float SP=${SPACING.toFixed(1)};
${NOISE}
float sdBox(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float rockD(vec2 p,vec4 r,float s){ // a lumpy ellipse
  vec2 q=(p-r.xy)/r.zw; float a=atan(q.y,q.x);
  float w=1.+.13*sin(a*2.+s*3.1)+.09*sin(a*3.+s*7.3)+.05*sin(a*5.+s*1.7);
  return (length(q)-w)*min(r.z,r.w); }
void main(){
  vec2 p=uv*uSize;
  // background: long, quiet swells
  float swell=9.*sin(p.x*.0052+p.y*.0021)+5.*sin(p.x*.0113-1.7+p.y*.004);
  float phase=(p.y+swell)/SP;
  float amp=1.;
  for(int i=0;i<uFields;i++){
    vec4 f=uField[i], n=uFieldInfo[i]; vec2 q=p-f.xy;
    float e=length(q/f.zw);
    float edge=sdBox(q,f.zw,min(f.z,f.w)*.96);
    if(edge>0.) continue;
    if(n.x<1.5){ // a bar magnet: field lines from pole to pole
      vec2 a=vec2(-n.y,0.),b=vec2(n.y,0.);
      float t=atan(q.y-a.y,q.x-a.x)-atan(q.y-b.y,q.x-b.x);
      phase=t/6.28318*46.+.5;
      float near=min(length(q-a),length(q-b));
      amp*=smoothstep(14.,96.,near);
    } else if(n.x<2.5){ // drops landing in a pool: overlapping circles
      float best=1e9; vec2 cell=vec2(118.,59.);
      for(int k=-3;k<=3;k++)for(int j=-2;j<=2;j++){
        vec2 g=floor(q/cell)+vec2(j,k); vec2 c=(g+vec2(.5*mod(g.y,2.),0.))*cell;
        float d=length(q-c); float rank=-c.y; if(d<62. && rank<best){ best=rank; phase=d/12.4; }
      }
    } else if(n.x<3.5){ // orbits, tilted
      float c=cos(-.32),s=sin(-.32); vec2 r=mat2(c,-s,s,c)*q; phase=length(r*vec2(1.,1.72))/SP/1.18;
    } else { // lines of handwriting
      float row=floor(p.y/46.); float yy=p.y-(row+.5)*46.; float x=p.x+row*77.;
      float word=smoothstep(.30,.46,vnoise(vec2(x*.013,row*9.1)));
      float a=word*(9.+9.*vnoise(vec2(x*.03,row*3.)))*(1.-pow(abs(yy)/23.,2.));
      phase=(yy+a*sin(x*.135+1.1*sin(x*.031)))/46.*3.+.5;
    }
  }
  float dl=1e4;
  if(uHasLetters>.5){ vec2 l=(p-uLetterBox.xy)/uLetterBox.zw;
    vec2 cl=clamp(l,0.,1.); dl=texture(uLetters,cl).r+length((l-cl)*uLetterBox.zw); }
  float ring=dl-6.*SP, d=dl, pad=0., stoneH=0.;
  for(int i=0;i<uRects;i++){ vec4 r=uRect[i], n=uRectInfo[i];
    float x=sdBox(p-r.xy,r.zw,n.x);
    ring=min(ring,x-n.y*SP); d=smin(d,x,22.);
    if(n.z>.5) stoneH=max(stoneH,smoothstep(1.,-3.,x)*8.); else pad=max(pad,smoothstep(3.,-7.,x)); }
  float rock=0., rid=0.;
  for(int i=0;i<uRocks;i++){ vec4 r=uRock[i]; float s=float(i)+1.; float x=rockD(p,r,s);
    ring=min(ring,x-5.*SP); d=smin(d,x,14.);
    if(x<2.){ float R=min(r.z,r.w); float t=clamp(-x/R,0.,1.);
      float dome=pow(1.-pow(1.-t,2.2),.62);
      vec2 q=(p-r.xy)/R; float n=fbm(q*2.1+s*9.)-.5; float facet=abs(fbm(q*1.3+s*4.)-.5)*2.;
      rock=max(rock,(dome*(.86+.5*n)-facet*.16*dome)*R*.62+dome*2.); rid=s/16.; } }
  float inRing=smoothstep(2.,-2.,ring);
  float g=mix(groove(phase),groove(d/SP+.5),inRing);
  amp=mix(amp,1.,inRing);
  float h=(g-.5)*4.6*amp;
  float flatten=smoothstep(4.,-6.,d);
  h=mix(h,-.4,max(flatten,pad));
  float m=0.; // material: 0 sand, .5 moss, 1 rock
  // moss letters
  float in_=-dl;
  if(in_>-1.5){ float k=smoothstep(-1.5,1.5,in_);
    float dome=7.*(1.-exp(-max(in_,0.)/7.));
    float c=cushions(p/9.)*3.4+cushions(p/4.1+7.)*1.7+fbm(p*.05)*3.;
    h=mix(h,2.+dome+c*smoothstep(0.,9.,in_+2.),k); m=.5*k; }
  if(rock>0.){ h=max(h,rock); m=1.;
    // moss at the foot of a rock
    float R=smoothstep(7.,0.,rock)*smoothstep(.42,.6,fbm(p*.035+rid*50.)); if(R>.4) m=.5; }
  if(stoneH>0.){ h=mix(h,stoneH,smoothstep(0.,6.,stoneH)); }
  oH=vec4(h,0,0,1); oM=vec4(m,pad,rid,stoneH>4.?1.:0.);
}`;

// Copies the plan into the live sand, wherever the front has already passed.
const FS_RESTORE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D uPlan; uniform sampler2D uLetters; uniform vec4 uLetterBox; uniform vec2 uSize; uniform float uFront; uniform float uMode;
${NOISE}
void main(){ float h=texture(uPlan,uv).r; float a=1.; vec2 p=uv*uSize;
  if(uMode>.5){ vec2 l=(p-uLetterBox.xy)/uLetterBox.zw, c=clamp(l,0.,1.);
    float d=texture(uLetters,c).r+length((l-c)*uLetterBox.zw);
    a=smoothstep(0.,14.,uFront-d-4.*vnoise(p*.03)); }
  o=vec4(h,0,0,a); }`;

// Unraked sand, for the moment before the first line is drawn.
const FS_ROUGH = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uPlan,uMat; uniform vec2 uSize;
${NOISE}
void main(){ vec2 p=uv*uSize; vec4 m=texture(uMat,uv); float h=texture(uPlan,uv).r;
  float r=(fbm(p*.02)-.5)*5.+(fbm(p*.09)-.5)*2.6;
  float solid=max(step(.2,m.r),max(m.a,m.g)); o=vec4(mix(r,h,solid),0,0,1); }`;

// The rake: a ribbon swept behind the pointer. u runs across the tines.
const VS_RAKE = `#version 300 es
in vec4 a; uniform vec2 uSize; out vec2 uv; out float u; out float s;
void main(){ uv=a.xy/uSize; u=a.z; s=a.w; gl_Position=vec4(uv*2.-1.,0.,1.); }`;
const FS_RAKE = `#version 300 es
precision highp float; in vec2 uv; in float u; in float s; out vec4 o;
uniform sampler2D uPlan,uMat; uniform float uRepair; const float W=${RAKE_W.toFixed(1)}; const float SP=${SPACING.toFixed(1)};
${NOISE}
void main(){ vec4 m=texture(uMat,uv); float solid=max(smoothstep(.02,.2,m.r),m.a);
  float e=abs(u); float a=(1.-solid)*smoothstep(W+6.,W+1.,e)*s;
  float h=(groove(u/SP+.5)-.5)*5.2; h+=smoothstep(W-9.,W-1.,e)*2.6;
  h=mix(h,h*.34,m.g);
  if(uRepair>.5){ h=texture(uPlan,uv).r; a=smoothstep(W+6.,W-2.,e)*s; }
  o=vec4(h,0,0,a); }`;

// Light. One sun, one sky, and shadows marched through the height field.
const FS_LIGHT = `#version 300 es
precision highp float; out vec4 o;
uniform sampler2D uSand,uMat; uniform vec2 uSize; uniform float uDpr,uTop,uCanvasH;
uniform vec3 uSun,uSunCol,uSky; uniform float uExp,uMoon,uTexel;
${NOISE}
float H(vec2 p){ return texture(uSand,p/uSize).r; }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec2 fc=vec2(gl_FragCoord.x,uCanvasH-gl_FragCoord.y);
  vec2 p=fc/uDpr+vec2(0.,uTop); vec2 cell=floor(p*2.);
  float h=H(p); vec4 m=texture(uMat,p/uSize);
  float moss=smoothstep(.12,.4,m.r)*(1.-smoothstep(.6,.85,m.r)), rock=smoothstep(.7,.95,m.r), sand=1.-max(moss,rock);
  float e=max(uTexel,1./uDpr)*1.1;
  vec2 g=vec2(H(p+vec2(e,0.))-H(p-vec2(e,0.)),H(p+vec2(0.,e))-H(p-vec2(0.,e)))/(2.*e);
  // grain: every pixel is a few grains of sand
  vec2 r=hash2(cell), r2=hash2(floor(p*3.)+91.);
  float calm=mix(1.,.55,m.g);
  vec2 jitter=(r-.5)*(sand*.34*calm+rock*.42)+(r2-.5)*sand*.2*calm;
  if(moss>.01){ vec2 q=p*1.3; jitter+=moss*(vec2(vnoise(q*1.9),vnoise(q*1.9+40.))-.5)*1.7+moss*(r2-.5)*.9; }
  if(rock>.01){ jitter+=rock*(vec2(fbm(p*.32),fbm(p*.32+30.))-.5)*1.5; }
  vec3 n=normalize(vec3(-g-jitter,1.));
  // sun shadow
  float len=max(length(uSun.xy),.001); vec2 dir=uSun.xy/len; float slope=uSun.z/len;
  float t=.6+r.x*.7, sh=1.;
  for(int i=0;i<26;i++){ float d=H(p+dir*t)-(h+.15+slope*t); sh=min(sh,.5-.5*clamp(d/(.35+t*.055),-1.,1.)); t=t*1.19+.75; if(sh<.01) break; }
  sh=smoothstep(.02,.52,sh);
  // sky: how much of it this grain can see
  float a=0.; for(int i=0;i<8;i++){ float k=float(i)*.785+r.y*.7; vec2 c=vec2(cos(k),sin(k)); a+=max(0.,H(p+c*5.)-h)/5.+.7*max(0.,H(p+c*15.)-h)/15.; }
  float ao=1./(1.+a*.36);
  float nl=max(dot(n,uSun),0.);
  // what it is made of
  vec3 cs=mix(vec3(.60,.575,.54),vec3(.70,.675,.635),r.x); cs*=.92+.16*vnoise(p*.011);
  if(r.y>.962) cs*=.55; else if(r.y<.03) cs*=vec3(1.18,1.1,.96);
  float mv=fbm(p*.045), mf=vnoise(p*.9);
  vec3 cm=mix(vec3(.055,.115,.022),vec3(.20,.27,.045),smoothstep(.3,.7,mv+.35*(mf-.5))); cm=mix(cm,vec3(.30,.33,.07),smoothstep(.60,.85,mf)*.5); cm=mix(cm,cm*vec3(2.6,3.1,2.0)+vec3(.02,.05,.02),uMoon);
  vec3 cr=mix(vec3(.13,.135,.14),vec3(.27,.265,.255),fbm(p*.09+m.b*77.)); cr*=.8+.45*r.x; cr=mix(cr,vec3(.42,.42,.36),smoothstep(.60,.68,fbm(p*.055+m.b*31.))*.55);
  vec3 col=cs*sand+cm*moss+cr*rock;
  float wrap=mix(nl,.25+.75*nl,moss*.6);
  vec3 lit=col*(uSunCol*wrap*sh+uSky*ao*(.72+.28*n.z));
  lit+=col*uSunCol*max(0.,dot(n,normalize(vec3(-uSun.xy,.35))))*.055*ao;            // light bounced off the sand
  float glint=step(.9972,hash(cell+7.))*sand; vec3 v=normalize(vec3(r-.5,1.)*vec3(.9,.9,1.));
  lit+=uSunCol*glint*sh*(.35+1.1*pow(max(dot(v,normalize(uSun+vec3(0,0,1))),0.),6.))*mix(1.,2.4,uMoon);
  o=vec4(pow(aces(lit*uExp),vec3(1./2.2)),1.);
}`;

// ---------------------------------------------------------------- time of day
// hour, elevation°, sun colour, sky colour, exposure
const DAY = [
  [0,    38, [.105, .155, .30], [.018, .027, .062], 1.05, 1],
  [5.2,  30, [.10, .14, .27], [.022, .030, .068], 1.05, 1],
  [6.0,  13, [1.0, .50, .42], [.30, .30, .46],    1.00, 0],
  [7.5,  19, [1.7, 1.18, .84], [.38, .42, .56],   .98, 0],
  [10,   34, [1.9, 1.70, 1.46], [.42, .49, .60],  .92, 0],
  [12.5, 46, [1.8, 1.72, 1.60], [.46, .52, .60],  .92, 0],
  [15.5, 32, [1.9, 1.66, 1.34], [.42, .47, .58],  .93, 0],
  [17.4, 17, [2.1, 1.22, .66], [.36, .36, .52],   .96, 0],
  [18.4, 11, [1.7, .66, .34], [.30, .25, .42],    1.02, 0],
  [19.2, 30, [.12, .15, .29], [.028, .032, .075], 1.05, 1],
  [24,   38, [.105, .155, .30], [.018, .027, .062], 1.05, 1],
];
const mix = (a, b, t) => a + (b - a) * t;
function lightAt(hour) {
  let i = 0; while (i < DAY.length - 2 && hour >= DAY[i + 1][0]) i++;
  const A = DAY[i], B = DAY[i + 1]; let t = (hour - A[0]) / (B[0] - A[0]); t = t * t * (3 - 2 * t);
  const el = mix(A[1], B[1], t) * Math.PI / 180;
  // The sun crosses from the right, over the top, to the left. It never lines up with the raking.
  const night = mix(A[5], B[5], t) > .5;
  const day = Math.min(1, Math.max(0, (hour - 5.6) / 13.2));
  const az = night ? 2.25 : mix(.62, Math.PI - .62, day);
  return {
    sun: [Math.cos(az) * Math.cos(el), -Math.sin(az) * Math.cos(el), Math.sin(el)],
    col: A[2].map((v, k) => mix(v, B[2][k], t)), sky: A[3].map((v, k) => mix(v, B[3][k], t)),
    exp: mix(A[4], B[4], t), moon: mix(A[5], B[5], t), night,
  };
}

// ---------------------------------------------------------------- distance field for the letters
function edt1d(f, d, v, z, n) {
  v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1, k = 0, s = 0; q < n; q++) {
    do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    v[++k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = f[r] + (q - r) * (q - r); }
}
function edt(g, w, h) {
  const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Uint16Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1d(f, d, v, z, h); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1d(f, d, v, z, w); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; }
}
function letterField(els, box, q) {
  const w = Math.max(2, Math.round(box.w * q)), h = Math.max(2, Math.round(box.h * q));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.scale(w / box.w, h / box.h); x.fillStyle = '#000'; x.textBaseline = 'alphabetic';
  const R = document.createRange(), G = ground.getBoundingClientRect();
  for (const el of els) {
    const cs = getComputedStyle(el); x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const it = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let node;
    while ((node = it.nextNode())) for (let i = 0; i < node.length; i++) {
      const ch = node.data[i]; if (!ch.trim()) continue;
      R.setStart(node, i); R.setEnd(node, i + 1); const r = R.getBoundingClientRect(), m = x.measureText(ch);
      const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      x.fillText(ch, r.left - G.left - box.x, r.top - G.top - box.y + (r.height - asc - desc) / 2 + asc);
    }
  }
  const px = x.getImageData(0, 0, w, h).data, out = new Float64Array(w * h), inn = new Float64Array(w * h), res = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const a = px[i * 4 + 3] / 255; out[i] = a >= 1 ? 0 : a <= 0 ? 1e20 : Math.max(0, .5 - a) ** 2; inn[i] = a <= 0 ? 0 : a >= 1 ? 1e20 : Math.max(0, a - .5) ** 2; }
  edt(out, w, h); edt(inn, w, h);
  for (let i = 0; i < w * h; i++) res[i] = (Math.sqrt(out[i]) - Math.sqrt(inn[i])) / q;
  return { data: res, w, h };
}

// ---------------------------------------------------------------- the garden
class Garden {
  constructor(el) {
    this.el = el; this.cv = document.createElement('canvas'); this.cv.className = 'sand'; this.cv.setAttribute('aria-hidden', 'true');
    const gl = this.gl = this.cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('no webgl2');
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float targets');
    gl.getExtension('OES_texture_float_linear');
    this.maxTex = Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.ribbon = gl.createBuffer();
    this.P = { plan: this.prog(VS_QUAD, FS_PLAN), restore: this.prog(VS_QUAD, FS_RESTORE), rough: this.prog(VS_QUAD, FS_ROUGH), rake: this.prog(VS_RAKE, FS_RAKE), light: this.prog(VS_QUAD, FS_LIGHT) };
    this.fb = gl.createFramebuffer(); this.dirty = null; this.top = 0; this.hour = 12;
    el.prepend(this.cv);
  }
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); }
    return { p, u };
  }
  tex(old, ifmt, w, h, fmt, type, data, filter) {
    const gl = this.gl; if (old) gl.deleteTexture(old);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data || null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  bind(i, t, loc) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, i); }
  drawQuad() { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }

  measure() {
    const G = this.el.getBoundingClientRect(), rel = r => ({ x: r.left - G.left, y: r.top - G.top, w: r.width, h: r.height });
    const all = s => [...this.el.querySelectorAll(s)];
    this.W = Math.round(G.width); this.H = Math.round(G.height);
    this.rects = all('[data-isle]').map(e => { const r = rel(e.getBoundingClientRect()), stone = e.dataset.isle === 'stone', pad = stone ? 0 : +(e.dataset.pad || 14) * (innerWidth < 700 ? .72 : 1);
      const br = getComputedStyle(e).borderTopLeftRadius, rad = stone ? (br.includes('%') ? parseFloat(br) / 100 * r.w : parseFloat(br)) || 8 : 26;
      return { r: [r.x + r.w / 2, r.y + r.h / 2, r.w / 2 + pad, r.h / 2 + pad], i: [Math.min(rad, r.h / 2 + pad), +(e.dataset.rings || 3), stone ? 1 : 0, 0] }; }).slice(0, 40);
    this.rocks = all('[data-rock]').map(e => { const r = rel(e.getBoundingClientRect()); return [r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2]; }).filter(r => r[2] > 2).slice(0, 14);
    const kinds = { magnet: 1, ripple: 2, orbit: 3, script: 4 };
    this.fields = all('[data-field]').map(e => { const r = rel(e.getBoundingClientRect()), s = e.querySelector('[data-isle="stone"]'), t = s ? rel(s.getBoundingClientRect()) : r, bleed = +(e.dataset.bleed || 60);
      const cx = t.x + t.w / 2, cy = t.y + t.h / 2;
      return { f: [cx, cy, t.w / 2 + bleed * 1.35, t.h / 2 + bleed], i: [kinds[e.dataset.field], t.w * .5 + 8, 0, 0] }; }).slice(0, 4);
    const moss = all('[data-moss]'); this.letters = null;
    if (moss.length) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const m of moss) { const r = rel(m.getBoundingClientRect()); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
      const p = 120, box = { x: x0 - p, y: y0 - p, w: x1 - x0 + 2 * p, h: y1 - y0 + 2 * p };
      this.letters = { box, ...letterField(moss, box, Math.min(1, 900 / box.w)) };
    }
  }
  build(rough) {
    const gl = this.gl; this.measure();
    this.dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.75);
    let s = Math.min(1.25, this.dpr); s = Math.min(s, this.maxTex / this.H, this.maxTex / this.W, Math.sqrt(5.2e6 / (this.W * this.H))); this.S = s;
    const w = this.tw = Math.max(2, Math.floor(this.W * s)), h = this.th = Math.max(2, Math.floor(this.H * s));
    this.tPlan = this.tex(this.tPlan, gl.R16F, w, h, gl.RED, gl.HALF_FLOAT, null, gl.LINEAR);
    this.tMat = this.tex(this.tMat, gl.RGBA8, w, h, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.LINEAR);
    this.tSand = this.tex(this.tSand, gl.R16F, w, h, gl.RED, gl.HALF_FLOAT, null, gl.LINEAR);
    const L = this.letters; if (L) this.tLet = this.tex(this.tLet, gl.R16F, L.w, L.h, gl.RED, gl.FLOAT, L.data, gl.LINEAR); else this.tLet = this.tex(this.tLet, gl.R16F, 1, 1, gl.RED, gl.FLOAT, new Float32Array([1e4]), gl.LINEAR);
    const { p, u } = this.P.plan; gl.useProgram(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tPlan, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.tMat, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer');
    gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
    gl.uniform2f(u.uSize, this.W, this.H); this.bind(0, this.tLet, u.uLetters);
    const B = L ? L.box : { x: 0, y: 0, w: 1, h: 1 }; this.box = [B.x, B.y, B.w, B.h];
    gl.uniform4f(u.uLetterBox, ...this.box); gl.uniform1f(u.uHasLetters, L ? 1 : 0);
    gl.uniform1i(u.uRects, this.rects.length); if (this.rects.length) { gl.uniform4fv(u.uRect, this.rects.flatMap(r => r.r)); gl.uniform4fv(u.uRectInfo, this.rects.flatMap(r => r.i)); }
    gl.uniform1i(u.uRocks, this.rocks.length); if (this.rocks.length) gl.uniform4fv(u.uRock, this.rocks.flat());
    gl.uniform1i(u.uFields, this.fields.length); if (this.fields.length) { gl.uniform4fv(u.uField, this.fields.flatMap(f => f.f)); gl.uniform4fv(u.uFieldInfo, this.fields.flatMap(f => f.i)); }
    this.drawQuad();
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, null, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
    this.restore(); if (rough) this.roughen(rough);
    // the canvas is a window taller than the screen; it scrolls with the page and is moved only now and then
    this.ch = Math.min(this.H, Math.ceil(innerHeight * 1.7)); this.fit();
  }
  fit() { this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.ch * this.dpr); this.cv.style.height = this.ch + 'px'; this.anchor(true); }
  target() { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tSand, 0); gl.viewport(0, 0, this.tw, this.th); }
  restore(front) {
    const gl = this.gl, { p, u } = this.P.restore; this.target(); gl.useProgram(p); gl.disable(gl.SCISSOR_TEST);
    this.bind(0, this.tPlan, u.uPlan); this.bind(1, this.tLet, u.uLetters); gl.uniform4f(u.uLetterBox, ...this.box); gl.uniform2f(u.uSize, this.W, this.H);
    gl.uniform1f(u.uMode, front === undefined ? 0 : 1); gl.uniform1f(u.uFront, front || 0);
    if (front !== undefined) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, this.tw, Math.ceil(this.roughH * this.S)); }
    this.drawQuad(); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  }
  roughen(h) {
    const gl = this.gl, { p, u } = this.P.rough; this.roughH = Math.min(this.H, h); this.target(); gl.useProgram(p); gl.disable(gl.BLEND);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, this.tw, Math.ceil(this.roughH * this.S));
    this.bind(0, this.tPlan, u.uPlan); this.bind(1, this.tMat, u.uMat); gl.uniform2f(u.uSize, this.W, this.H); this.drawQuad(); gl.disable(gl.SCISSOR_TEST);
  }
  // poses: [{x, y, nx, ny, s}] along the rake's path
  rake(poses, repair) {
    if (poses.length < 2) return; const gl = this.gl, { p, u } = this.P.rake, w = RAKE_W + 6, v = [];
    for (const q of poses) v.push(q.x + q.nx * w, q.y + q.ny * w, w, q.s, q.x - q.nx * w, q.y - q.ny * w, -w, q.s);
    this.target(); gl.useProgram(p); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.bind(0, this.tPlan, u.uPlan); this.bind(1, this.tMat, u.uMat); gl.uniform2f(u.uSize, this.W, this.H); gl.uniform1f(u.uRepair, repair ? 1 : 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ribbon); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, poses.length * 2); gl.disable(gl.BLEND);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of poses) { x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
    this.touch(x0 - w - 34, y0 - w - 34, x1 + w + 34, y1 + w + 34);
  }
  touch(x0, y0, x1, y1) { const d = this.dirty; this.dirty = d ? [Math.min(d[0], x0), Math.min(d[1], y0), Math.max(d[2], x1), Math.max(d[3], y1)] : [x0, y0, x1, y1]; }
  touchAll() { this.dirty = [0, this.top, this.W, this.top + this.ch]; }
  touchView() { const y = -this.el.getBoundingClientRect().top; this.touch(0, y - 4, this.W, y + innerHeight + 4); }
  anchor(force) {
    const y = -this.el.getBoundingClientRect().top, room = this.H - this.ch;
    if (!force && y >= this.top && y + innerHeight <= this.top + this.ch) return;
    if (!force && ((y < this.top && this.top <= 0) || (y + innerHeight > this.top + this.ch && this.top >= room))) return;
    const want = Math.max(0, Math.min(room, Math.round(y - (this.ch - innerHeight) / 2)));
    this.top = want; this.cv.style.transform = `translate3d(0,${want}px,0)`; this.touchAll(); this.render();
  }
  light(hour) { this.hour = hour; this.L = lightAt(hour); }
  render() {
    const d = this.dirty; if (!d) return false; this.dirty = null;
    const gl = this.gl, { p, u } = this.P.light, k = this.dpr, L = this.L, cw = this.cv.width, ch = this.cv.height;
    const x0 = Math.max(0, Math.floor(d[0] * k)), x1 = Math.min(cw, Math.ceil(d[2] * k)), y0 = Math.max(0, Math.floor((d[1] - this.top) * k)), y1 = Math.min(ch, Math.ceil((d[3] - this.top) * k));
    if (x1 <= x0 || y1 <= y0) return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, ch - y1, x1 - x0, y1 - y0);
    gl.useProgram(p); this.bind(0, this.tSand, u.uSand); this.bind(1, this.tMat, u.uMat);
    gl.uniform2f(u.uSize, this.W, this.H); gl.uniform1f(u.uDpr, k); gl.uniform1f(u.uTop, this.top); gl.uniform1f(u.uCanvasH, ch); gl.uniform1f(u.uTexel, 1 / this.S);
    gl.uniform3f(u.uSun, ...L.sun); gl.uniform3f(u.uSunCol, ...L.col.map(v => v * 1.05)); gl.uniform3f(u.uSky, ...L.sky); gl.uniform1f(u.uExp, L.exp); gl.uniform1f(u.uMoon, L.moon);
    this.drawQuad(); gl.disable(gl.SCISSOR_TEST); return true;
  }
}

// ---------------------------------------------------------------- the sound of raking (off until asked for)
function rakeSound() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), n = A.sampleRate * 2, b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0);
  let last = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = last * .72 + w * .28; d[i] = last * (.6 + .4 * Math.random()); }
  const s = A.createBufferSource(); s.buffer = b; s.loop = true; const f = A.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = .5;
  const g = A.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(A.destination); s.start();
  return { speed(v) { const t = A.currentTime; g.gain.setTargetAtTime(Math.min(.22, v * .00016), t, .05); f.frequency.setTargetAtTime(1500 + Math.min(2600, v * 1.6), t, .06); }, on() { A.resume(); }, off() { g.gain.setTargetAtTime(0, A.currentTime, .05); setTimeout(() => A.suspend(), 250); } };
}

// ---------------------------------------------------------------- run it
async function start() {
  await Promise.race([document.fonts ? Promise.all([...document.querySelectorAll('[data-moss]')].map(e => { const c = getComputedStyle(e); return document.fonts.load(`${c.fontWeight} 40px ${c.fontFamily}`, e.textContent); })).then(() => document.fonts.ready) : 0, new Promise(r => setTimeout(r, 2500))]); // the sand is raked round the words, so the words have to be their real size
  let garden; try { garden = new Garden(ground); } catch (e) { console.info('Garden:', e.message); root.classList.add('no-sand'); return; }
  const now = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const asked = parseFloat(query.get('hour')); let hour = asked >= 0 && asked < 24 ? asked : now(), follow = !(asked >= 0);
  const slider = document.querySelector('[data-sun]'), readout = document.querySelector('[data-sun-time]'), nowBtn = document.querySelector('[data-sun-now]');
  const setHour = (h, quiet) => {
    hour = h; garden.light(h); root.dataset.light = garden.L.night ? 'night' : 'day';
    root.style.setProperty('--sun-x', garden.L.sun[0].toFixed(3)); root.style.setProperty('--sun-y', garden.L.sun[1].toFixed(3));
    const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60), txt = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    if (readout) readout.textContent = txt; if (slider && !quiet) { slider.value = h; } if (slider) slider.setAttribute('aria-valuetext', txt);
    const s = document.querySelector('meta[name="theme-color"]'); if (s) s.content = garden.L.night ? '#1b2131' : '#cfcac2';
  };
  setHour(hour);
  const intro = !calm && !query.has('still') && garden.el.querySelector('[data-moss]') && scrollY < innerHeight * .4;
  const lay = first => { garden.build(first && intro ? innerHeight * 1.25 : 0); garden.touchAll(); garden.render(); };
  try { lay(true); } catch (e) { console.info('Garden:', e.message); garden.cv.remove(); root.classList.add('no-sand'); return; }
  root.classList.add('sand-ready');
  ground.dispatchEvent(new CustomEvent('garden', { bubbles: true }));

  let front = intro ? 0 : -1, raf = 0, last = 0;
  const rakeEl = document.querySelector('[data-rake]');
  const pos = { x: 0, y: 0, ang: 0, on: false }, aim = { x: 0, y: 0, live: false };
  let trail = [], marks = null, idleAt = 0, monk = null, sound = null, soundOn = false;
  const note = (x, y) => { const p = RAKE_W + 10; marks = marks ? [Math.min(marks[0], x - p), Math.min(marks[1], y - p), Math.max(marks[2], x + p), Math.max(marks[3], y + p)] : [x - p, y - p, x + p, y + p]; };

  // Move the rake head towards a point, leaving poses behind it. It follows like a towed trailer, so lines curve.
  const drag = (tx, ty, repair) => {
    let dx = tx - pos.x, dy = ty - pos.y, dist = Math.hypot(dx, dy); if (dist < 1.5) return 0;
    const n = Math.min(240, Math.ceil(dist / 4)), sx = dx / n, sy = dy / n, go = Math.atan2(dy, dx); if (!trail.length) pos.ang = go;
    for (let i = 0; i < n; i++) {
      pos.x += sx; pos.y += sy; let da = go - pos.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); pos.ang += da * Math.min(1, repair ? 1 : .11);
      const s = Math.min(1, trail.length / 3); trail.push({ x: pos.x, y: pos.y, nx: -Math.sin(pos.ang), ny: Math.cos(pos.ang), s });
    }
    garden.rake(trail.slice(-n - 1), repair); if (trail.length > 400) trail = trail.slice(-8);
    if (!repair) note(pos.x, pos.y); return dist;
  };
  const showRake = on => { if (!rakeEl) return; rakeEl.classList.toggle('on', on); if (on) rakeEl.style.transform = `translate3d(${pos.x}px,${pos.y}px,0) rotate(${pos.ang}rad)`; };

  // When nobody is raking, the monk comes and puts the lines back.
  const summon = () => {
    if (!marks || front >= 0) return; const vy = -garden.el.getBoundingClientRect().top;
    const b = marks.slice(); marks = null;
    if (calm || b[3] < vy - 50 || b[1] > vy + innerHeight + 50) { garden.restore(); garden.touchAll(); return; }
    const step = RAKE_W * 2 - 10, rows = Math.max(1, Math.ceil((b[3] - b[1]) / step)), path = [];
    for (let i = 0; i < rows; i++) { const y = b[1] + step * (i + .5), l = b[0] - 40, r = b[2] + 40; path.push(i % 2 ? [r, y] : [l, y], i % 2 ? [l, y] : [r, y]); }
    monk = { path, i: 1, box: b }; trail = []; pos.x = path[0][0]; pos.y = path[0][1]; pos.ang = 0;
  };
  const walk = dt => {
    let left = dt * 1.5;
    while (left > 0 && monk) {
      const [tx, ty] = monk.path[monk.i], d = Math.hypot(tx - pos.x, ty - pos.y), go = Math.min(d, left); left -= Math.max(go, .5);
      if (d > 2) drag(pos.x + (tx - pos.x) * go / d, pos.y + (ty - pos.y) * go / d, true); else pos.x = tx, pos.y = ty;
      if (Math.hypot(tx - pos.x, ty - pos.y) < 2) { monk.i++; trail = []; if (monk.i >= monk.path.length) monk = null; }
    }
    if (!monk) { trail = []; garden.restore(); garden.touchView(); showRake(false); }
  };

  let slow = 0;
  const frame = t => {
    raf = 0; if (front >= 0 && last && t - last > 34 && ++slow === 5 && garden.dpr > 1) { garden.dpr = Math.max(1, garden.dpr * .7); garden.fit(); }
    const gap = Math.min(400, t - last || 16), dt = Math.min(48, gap); last = t; let busy = false;
    if (front >= 0) { front += gap * (.16 + front * .0011); garden.restore(front); garden.touchView(); busy = true; if (front > Math.hypot(garden.W, innerHeight * 1.3)) { front = -1; garden.restore(); garden.touchAll(); } }
    if (aim.live) {
      const f = 1 - Math.pow(.0025, dt / 100), gx = pos.x + (aim.x - pos.x) * f, gy = pos.y + (aim.y - pos.y) * f, d = drag(gx, gy, false);
      if (soundOn && sound) sound.speed(d / dt * 1000); if (d > 0) { busy = true; idleAt = t; showRake(true); } else aim.live = false;
    } else if (soundOn && sound) sound.speed(0);
    if (monk) { walk(dt); showRake(!!monk); busy = true; }
    garden.render(); if (busy || aim.live) wake(); else if (marks) arm();
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  let timer = 0; const arm = () => { clearTimeout(timer); timer = setTimeout(() => { summon(); wake(); }, 5200); };
  if (front >= 0) wake();

  const skip = e => e.target.closest && e.target.closest('a,button,input,label,[data-still]');
  const onMove = e => {
    if (front >= 0) return; const G = garden.el.getBoundingClientRect(), list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    if (e.pointerType === 'touch' && !e.isPrimary) return;
    const p = list.length ? list[list.length - 1] : e, x = p.clientX - G.left, y = p.clientY - G.top; if (y < 0 || y > garden.H) return;
    if (skip(e)) { trail = []; aim.live = false; pos.on = false; showRake(false); return; }
    if (monk) { marks = monk.box; monk = null; trail = []; pos.on = false; }
    if (!pos.on || Math.hypot(x - pos.x, y - pos.y) > 420) { pos.x = x; pos.y = y; pos.on = true; trail = []; }
    aim.x = x; aim.y = y; aim.live = true; clearTimeout(timer); wake();
  };
  garden.el.addEventListener('pointermove', onMove, { passive: true });
  garden.el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { pos.on = false; onMove(e); } }, { passive: true });
  const leave = () => { pos.on = false; trail = []; aim.live = false; showRake(false); if (soundOn && sound) sound.speed(0); if (marks) arm(); };
  garden.el.addEventListener('pointerleave', leave); addEventListener('pointercancel', leave); addEventListener('pointerup', e => { if (e.pointerType === 'touch') leave(); });

  const dial = document.querySelector('.dial');
  addEventListener('scroll', () => { garden.anchor(); if (dial) dial.classList.toggle('away', scrollY > innerHeight * .7); }, { passive: true });
  let rw = innerWidth, rt = 0; const relay = () => { clearTimeout(rt); rt = setTimeout(() => { monk = null; marks = null; if (front >= 0) { garden.build(innerHeight * 1.25); garden.touchAll(); } else lay(false); }, 140); };
  const shifted = () => { const old = JSON.stringify([garden.W, garden.H, garden.rects, garden.rocks]); garden.measure(); if (JSON.stringify([garden.W, garden.H, garden.rects, garden.rocks]) !== old) relay(); };
  addEventListener('load', shifted); document.fonts?.addEventListener('loadingdone', shifted);
  addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; relay(); } else garden.anchor(); });
  let gh = garden.H; new ResizeObserver(() => { const h = Math.round(garden.el.getBoundingClientRect().height); if (Math.abs(h - gh) > 2) { gh = h; relay(); } }).observe(garden.el);
  garden.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('sand-ready'); root.classList.add('no-sand'); });

  if (slider) slider.addEventListener('input', () => { follow = false; setHour(+slider.value, true); garden.touchView(); garden.render(); if (nowBtn) nowBtn.hidden = false; });
  if (slider) slider.addEventListener('change', () => { garden.touchAll(); garden.render(); });
  if (nowBtn) nowBtn.addEventListener('click', () => { follow = true; setHour(now()); garden.touchAll(); garden.render(); nowBtn.hidden = true; slider.focus(); });
  setInterval(() => { if (follow && !document.hidden) { setHour(now()); garden.touchAll(); garden.render(); } }, 300000);

  const sb = document.querySelector('[data-sound]');
  if (sb) { sb.hidden = false; sb.addEventListener('click', () => { soundOn = !soundOn; if (soundOn) { sound = sound || rakeSound(); sound.on(); } else sound.off(); sb.setAttribute('aria-pressed', String(soundOn)); sb.querySelector('[data-label]').textContent = soundOn ? 'Sound on' : 'Sound off'; }); }
  window.__garden = { garden, drag: (x, y) => { drag(x, y, false); garden.render(); }, at: (x, y) => { pos.x = x; pos.y = y; trail = []; }, setHour: h => { setHour(h); garden.touchAll(); garden.render(); }, pos, showRake, summon };
}
if (ground) start();
