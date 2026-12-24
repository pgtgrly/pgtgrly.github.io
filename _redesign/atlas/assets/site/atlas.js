// A map of everything I've written, and the search engine that decides how high the ground is.
//
//   1. the index      passages, BM25, prefix and one-letter-off matching
//   2. the alphabet   letters as centre lines, so they can be ridges
//   3. the ground     a height field in page pixels: ridges, islands, and a hill for every passage
//   4. the relief     erosion, light, tints, contours and waterlines, drawn by a shader in tiles that scroll with the page
//   5. the page       search box, peaks, place names

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ------------------------------------------------------------------ 1. the index
const STOP = new Set('a an and are as at be but by for from had has have he her his i if in into is it its me my no not of on or our she so such that the their them then there these they this to was we were what when which who will with you your'.split(' '));
const RAW = /[A-Za-z0-9]+(?:['’][A-Za-z]+)?/g;
function stem(w) { // plurals, -ing and -ed: enough to make "plots", "plotting" and "plotted" the same word
  w = w.toLowerCase().replace(/['’].*/, ''); if (w.length > 4 && w.endsWith('ies')) w = w.slice(0, -3) + 'y'; else if (w.length > 3 && /[^su]s$/.test(w) && !w.endsWith('is')) w = w.slice(0, -1);
  const m = w.match(/^(.*[aeiouy].*)(?:ing|ed)$/); if (m && m[1].length > 2) { w = m[1]; if (/([bdgklmnprt])\1$/.test(w)) w = w.slice(0, -1); } return w;
}
class Index {
  constructor(docs) {
    this.docs = docs; this.passages = []; this.df = new Map();
    docs.forEach((d, di) => { const parts = d.x.split(/(?<=[.!?:])\s+(?=[A-Z0-9“"(])/); let cur = []; const flush = () => { if (cur.length) this.add(di, cur.join(' ')); cur = []; }; let n = 0; for (const s of parts) { const w = s.split(' '); for (let i = 0; i < w.length; i += 60) { const c = w.slice(i, i + 60); if (n + c.length > 64) { flush(); n = 0; } cur.push(c.join(' ')); n += c.length; } } flush(); });
    this.avg = this.passages.reduce((a, p) => a + p.len, 0) / this.passages.length; for (const p of this.passages) for (const t of p.tf.keys()) this.df.set(t, (this.df.get(t) || 0) + 1);
    for (const p of this.passages) { let s = 0, n = 0; for (const [t, f] of p.tf) { s += this.idf(t) * f; n += f; } p.rare = n ? s / n : 0; }
  }
  add(doc, text) { const tf = new Map(); let len = 0; for (const r of text.match(RAW) || []) { if (STOP.has(r.toLowerCase())) continue; const t = stem(r); tf.set(t, (tf.get(t) || 0) + 1); len++; } if (len) this.passages.push({ doc, text, tf, len }); }
  idf(t) { const n = this.passages.length, d = this.df.get(t) || 0; return Math.log(1 + (n - d + .5) / (d + .5)); }
  // The words to look for: exact if the index has them, anything they begin (for the word still being typed), or one letter away.
  expand(raw, last) {
    const t = stem(raw), low = raw.toLowerCase(), out = new Set(); if (this.df.has(t)) out.add(t); if (last && low.length > 1) for (const k of this.df.keys()) if (k.startsWith(low)) out.add(k); if (out.size) return { terms: [...out] };
    if (low.length > 3) { let best = null; for (const k of this.df.keys()) if (Math.abs(k.length - t.length) < 2 && near(k, t) && (!best || this.df.get(k) > this.df.get(best))) best = k; if (best) return { terms: [best], instead: best }; } return { terms: [] };
  }
  search(q) {
    const raw = (q.match(RAW) || []).filter((w, i, a) => !STOP.has(w.toLowerCase()) || a.length === 1), want = raw.map((w, i) => ({ w, ...this.expand(w, i === raw.length - 1) })), hits = [];
    this.passages.forEach((p, i) => { let s = 0; const got = []; for (const { terms } of want) { let b = 0, g = null; for (const t of terms) { const f = p.tf.get(t); if (!f) continue; const v = this.idf(t) * f / (f + 1.2 * (1 - .75 + .75 * p.len / this.avg)); if (v > b) { b = v; g = t; } } if (g) { s += b; got.push(g); } } if (s) hits.push({ i, s, got }); });
    hits.sort((a, b) => b.s - a.s); return { raw, want, hits };
  }
}
function near(a, b) { let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return Math.max(a.length, b.length) - i - j < 2 || (a.length === b.length && a.length - i - j === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]); }

// ------------------------------------------------------------------ 2. the alphabet: centre lines, one unit to a capital, y down from the baseline
const arc = (cx, cy, rx, ry, a0, a1) => { const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) / 12)); return Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; }); };
const L = (...p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; }, O = (x = .32) => arc(x, -.32, .32, .32, 0, 360);
const LET = {
  a: [.64, O(), L(.64, -.64, .64, 0)], b: [.64, L(0, -1, 0, 0), O()], c: [.56, arc(.32, -.32, .32, .32, -48, -312)], d: [.64, O(), L(.64, -1, .64, 0)], e: [.64, L(0, -.33, .64, -.33), arc(.32, -.32, .32, .32, 0, -308)], f: [.36, [...arc(.34, -.76, .2, .22, -80, -180), [.14, 0]], L(0, -.62, .36, -.62)],
  g: [.64, O(), [[.64, -.64], [.64, .04], ...arc(.33, .04, .31, .25, 0, 150)]], h: [.56, L(0, -1, 0, 0), [...arc(.28, -.36, .28, .28, -180, 0), [.56, 0]]], i: [0, L(0, -.64, 0, 0), L(0, -.94, 0, -.93)], j: [.1, [[.1, -.64], [.1, .1], ...arc(-.1, .1, .2, .18, 0, 100)], L(.1, -.94, .1, -.93)], k: [.5, L(0, -1, 0, 0), L(.48, -.64, .02, -.24), L(.18, -.38, .52, 0)], l: [0, L(0, -1, 0, 0)],
  m: [.96, L(0, -.64, 0, 0), [...arc(.24, -.38, .24, .26, -180, 0), [.48, 0]], [...arc(.72, -.38, .24, .26, -180, 0), [.96, 0]]], n: [.54, L(0, -.64, 0, 0), [...arc(.27, -.37, .27, .27, -180, 0), [.54, 0]]], o: [.64, O()], p: [.64, L(0, -.64, 0, .3), O()], q: [.64, O(), L(.64, -.64, .64, .3)], r: [.32, L(0, -.64, 0, 0), arc(.27, -.36, .27, .28, -180, -62)],
  s: [.42, [...arc(.21, -.475, .19, .165, -35, -240), ...arc(.21, -.165, .21, .165, -65, 150)]], t: [.34, [[.13, -.88], [.13, -.16], ...arc(.29, -.16, .16, .16, 180, 90)], L(0, -.62, .34, -.62)], u: [.54, [[0, -.64], ...arc(.27, -.27, .27, .27, 180, 0), [.54, -.64]], L(.54, -.64, .54, 0)], v: [.58, L(0, -.64, .29, 0, .58, -.64)], w: [.9, L(0, -.64, .23, 0, .45, -.6, .67, 0, .9, -.64)], x: [.54, L(0, -.64, .54, 0), L(.54, -.64, 0, 0)], y: [.58, L(0, -.64, .29, 0), L(.58, -.64, .16, .3)], z: [.5, L(0, -.62, .5, -.62, 0, -.02, .5, -.02)],
  A: [.84, L(0, 0, .42, -1, .84, 0), L(.15, -.34, .69, -.34)], B: [.6, L(0, 0, 0, -1), [[0, -1], ...arc(.28, -.76, .26, .24, -90, 90), [0, -.52]], [[0, -.52], ...arc(.3, -.26, .3, .26, -90, 90), [0, 0]]], C: [.86, arc(.5, -.5, .5, .5, -46, -314)], D: [.8, L(0, 0, 0, -1), [[0, -1], ...arc(.3, -.5, .5, .5, -90, 90), [0, 0]]], E: [.52, L(.52, -1, 0, -1, 0, 0, .52, 0), L(0, -.52, .46, -.52)], F: [.5, L(.5, -1, 0, -1, 0, 0), L(0, -.5, .44, -.5)], G: [.94, [...arc(.5, -.5, .5, .5, -44, -360)], L(.54, -.48, 1, -.48)],
  L: [.48, L(0, -1, 0, 0, .48, 0)], M: [.96, L(0, 0, .12, -1, .48, -.12, .84, -1, .96, 0)], P: [.56, L(0, 0, 0, -1), [[0, -1], ...arc(.29, -.73, .27, .27, -90, 90), [0, -.46]]], R: [.6, L(0, 0, 0, -1), [[0, -1], ...arc(.29, -.73, .27, .27, -90, 90), [0, -.46]], L(.26, -.46, .6, 0)], T: [.7, L(0, -1, .7, -1), L(.35, -1, .35, 0)], W: [1.26, L(0, -1, .32, 0, .63, -.92, .94, 0, 1.26, -1)],
  0: [.64, arc(.32, -.5, .32, .5, 0, 360)], 4: [.66, L(.46, 0, .46, -1, 0, -.28, .66, -.28)],
};
const GAP = .275, SPACE = .38, KERN = { av: -.06, Ta: -.2, ta: -.02, ra: -.06, rg: -.06, rr: 0, FT: -.04, TE: 0, Wr: -.1, AF: -.03, RA: -.08, AR: -.04, ex: -.06, xo: -.06, ri: -.02, zz: -.04, iz: -.02, zl: -.02, ga: 0, gn: 0, Ga: 0 };
const known = t => [...t].every(c => c === ' ' || LET[c]);
const span = t => { let w = 0; const c = [...t]; c.forEach((ch, i) => { w += ch === ' ' ? SPACE : LET[ch][0] + (c[i + 1] && c[i + 1] !== ' ' ? GAP + (KERN[ch + c[i + 1]] || 0) : i < c.length - 1 ? .1 : 0); }); return w; };
function spell(t, x, y, cap) { const out = [], c = [...t]; let at = x; c.forEach((ch, i) => { if (ch === ' ') { at += SPACE * cap; return; } const [w, ...st] = LET[ch]; for (const s of st) out.push(s.map(([a, b]) => [at + a * cap, y + b * cap])); at += (w + (c[i + 1] && c[i + 1] !== ' ' ? GAP + (KERN[ch + c[i + 1]] || 0) : .1)) * cap; }); return out; }

// ------------------------------------------------------------------ 3. the ground
const SEA = -.7;
class Ground {
  constructor(w, h, cell) { this.w = w; this.h = h; this.c = cell; this.gw = Math.ceil(w / cell) + 1; this.gh = Math.ceil(h / cell) + 1; const n = this.gw * this.gh; this.fixed = new Float32Array(n).fill(SEA); this.hills = []; }
  each(x0, y0, x1, y1, f) { const c = this.c, i0 = Math.max(0, Math.floor(x0 / c)), i1 = Math.min(this.gw - 1, Math.ceil(x1 / c)), j0 = Math.max(0, Math.floor(y0 / c)), j1 = Math.min(this.gh - 1, Math.ceil(y1 / c)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * this.gw + i, i * c, j * c); }
  // A ridge along a line: sharp on top, sinking to the shore at distance r and on into deep water.
  ridge(pts, r, top, A = this.fixed) {
    const reach = r * 2.4; for (let k = 0; k < Math.max(1, pts.length - 1); k++) { const [ax, ay] = pts[k], [bx, by] = pts[Math.min(k + 1, pts.length - 1)], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1e-6;
      this.each(Math.min(ax, bx) - reach, Math.min(ay, by) - reach, Math.max(ax, bx) + reach, Math.max(ay, by) + reach, (q, x, y) => { const t = clamp(((x - ax) * dx + (y - ay) * dy) / l2), d = Math.hypot(x - ax - dx * t, y - ay - dy * t) / r, v = d < 1 ? top * Math.pow(1 - d, .95) : SEA * smooth(0, 1.4, d - 1); if (v > A[q]) A[q] = v; }); }
  }
  // What the land looks like for a given set of hill heights
  raise(heights) {
    const A = this.fixed.slice(), n = A.length, near = new Float32Array(n), up = new Float32Array(n);
    this.hills.forEach((p, k) => { const R = p.r * 1.55, S = p.r * (.62 + .22 * Math.min(1, heights[k])), h = heights[k]; if (p.free) { this.each(p.x - R * 2, p.y - R * 2, p.x + R * 2, p.y + R * 2, (q, x, y) => { const d2 = ((x - p.x) ** 2 + (y - p.y) ** 2) / (S * S * 1.6); up[q] = Math.max(up[q], h * Math.exp(-d2)); }); return; }
      this.each(p.x - R * 1.6, p.y - R * 1.6, p.x + R * 1.6, p.y + R * 1.6, (q, x, y) => { const d2 = (x - p.x) ** 2 + (y - p.y) ** 2, m = d2 / (R * R); if (m < 1) near[q] += (1 - m) ** 2; up[q] += h * Math.exp(-d2 / (2 * S * S)); }); });
    for (let q = 0; q < n; q++) { if (near[q] > 0) { const land = (near[q] - .42) * .42, v = Math.min(.15, land) + (land > 0 ? up[q] * smooth(0, .16, land) : 0); if (v > A[q]) A[q] = v; else if (A[q] > 0) A[q] += up[q] * smooth(0, .2, A[q]); } else if (up[q] > .001 && A[q] > 0) A[q] += up[q] * smooth(0, .22, A[q]); }
    return A;
  }
  // Distance to the shore (fast sweeping), for the waterlines round every coast
  shore(A) {
    const { gw, gh } = this, D = new Float32Array(A.length).fill(1e4); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const q = j * gw + i, a = A[q]; if (i + 1 < gw && a * A[q + 1] < 0) { const t = a / (a - A[q + 1]); D[q] = Math.min(D[q], t); D[q + 1] = Math.min(D[q + 1], 1 - t); } if (j + 1 < gh && a * A[q + gw] < 0) { const t = a / (a - A[q + gw]); D[q] = Math.min(D[q], t); D[q + gw] = Math.min(D[q + gw], 1 - t); } }
    const go = (i0, i1, si, j0, j1, sj) => { for (let j = j0; j !== j1; j += sj) for (let i = i0; i !== i1; i += si) { const q = j * gw + i, a = Math.min(i ? D[q - 1] : 1e4, i < gw - 1 ? D[q + 1] : 1e4), b = Math.min(j ? D[q - gw] : 1e4, j < gh - 1 ? D[q + gw] : 1e4), d = Math.abs(a - b) >= 1 ? Math.min(a, b) + 1 : (a + b + Math.sqrt(2 - (a - b) ** 2)) / 2; if (d < D[q]) D[q] = d; } };
    go(0, gw, 1, 0, gh, 1); go(gw - 1, -1, -1, 0, gh, 1); go(gw - 1, -1, -1, gh - 1, -1, -1); go(0, gw, 1, gh - 1, -1, -1); return D;
  }
}

// ------------------------------------------------------------------ 4. the relief
const VS = `#version 300 es
in vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2D; out vec4 o; uniform sampler2D uG; uniform vec2 uOrg,uGrid; uniform float uCell,uT,uPx,uS,uTile;
vec2 h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy)*2.-1.; }
float h1(vec2 p){ return h2(p).x*.5+.5; }
vec3 vnd(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.); float a=h1(i),b=h1(i+vec2(1,0)),c=h1(i+vec2(0,1)),d=h1(i+vec2(1,1)); return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx)); }
vec4 cub(vec2 p){ vec2 s=p-.5,f=fract(s); s-=f; vec4 n=vec4(1,2,3,4); vec4 xc,yc; { vec4 k=n-f.xxxx; vec4 c=k*k*k; xc=vec4(c.x,c.y-4.*c.x,c.z-4.*c.y+6.*c.x,0.); xc.w=6.-xc.x-xc.y-xc.z; } { vec4 k=n-f.yyyy; vec4 c=k*k*k; yc=vec4(c.x,c.y-4.*c.x,c.z-4.*c.y+6.*c.x,0.); yc.w=6.-yc.x-yc.y-yc.z; } xc/=6.; yc/=6.;
  vec4 c=s.xxyy+vec2(-.5,1.5).xyxy; vec4 w=vec4(xc.xz+xc.yw,yc.xz+yc.yw); vec4 q=(c+vec4(xc.yw,yc.yw)/w)/uGrid.xxyy; float x=w.x/(w.x+w.y),y=w.z/(w.z+w.w); return mix(mix(texture(uG,q.yw),texture(uG,q.xw),x),mix(texture(uG,q.yz),texture(uG,q.xz),x),y); }
vec2 field(vec2 p){ vec4 g=cub(p/uCell+.5); return vec2(mix(g.x,g.y,uT),mix(g.z,g.w,clamp(uT,0.,1.))*uCell); }
// Rain runs downhill and cuts gullies: stripes that follow the slope, each octave bent by the one before.
vec3 rain(vec2 p,vec2 dir){ vec2 ip=floor(p),fp=fract(p); vec3 v=vec3(0); float wt=0.; for(int i=-2;i<=1;i++)for(int j=-2;j<=1;j++){ vec2 q=vec2(i,j),pp=fp+q-h2(ip-q)*.25-.25; float w=exp(-dot(pp,pp)*2.),m=dot(pp,dir); v+=vec3(cos(m*6.2832),-sin(m*6.2832)*dir)*w; wt+=w; } return v/wt; }
void main(){
  vec2 p=uOrg+vec2(gl_FragCoord.x,uTile-gl_FragCoord.y)*uPx; vec2 w=(vec2(vnd(p/(34.*uS)).x,vnd(p/(34.*uS)+40.).x)-.5)*11.*uS+(vec2(vnd(p/(9.*uS)).x,vnd(p/(9.*uS)+40.).x)-.5)*4.*uS; vec2 q=p+w;
  vec2 f0=field(q); float e=2.; vec2 g=vec2(field(q+vec2(e,0)).x-f0.x,field(q+vec2(0,e)).x-f0.x)/e; float h=f0.x,d=f0.y;
  vec3 col; float sea=smoothstep(.6*uPx,-.6*uPx,h/max(length(g),1e-4));
  vec3 n1=vnd(p/(26.*uS)),n2=vnd(p/(12.*uS)+7.); float am=smoothstep(.0,.30,h); float H=h+am*((n1.x-.5)*.10+(n2.x-.5)*.05); vec2 G=g+am*(n1.yz*.10/(26.*uS)+n2.yz*.05/(12.*uS));
  float fr=1./(31.*uS),amp=.150*smoothstep(.04,.40,h)+.012; vec2 gs=G/fr; float gl=length(gs)+1e-5; vec2 dir=vec2(gs.y,-gs.x)/gl*min(1.25,gl*1.5); vec3 acc=vec3(0); float fk=1.; for(int i=0;i<4;i++){ vec3 r=rain(p*fr*fk+float(i)*17.,dir+vec2(acc.z,-acc.y)*.9); acc+=r*vec3(1.,fk,fk)*amp*vec3(1.,1.,1.); amp*=.47; fk*=1.95; }
  if(h>0.){ H+=acc.x; G+=acc.yz*fr*2.2; }
  float Z=40.*uS; vec3 n=normalize(vec3(-G*Z,1.)),l=normalize(vec3(-.62,-.66,.62)); float lit=dot(n,l),flat_=l.z; float s=lit/flat_; // 1 on level ground
  float t=clamp(H,0.,1.25); vec3 c0=vec3(.480,.690,.540),c1=vec3(.720,.815,.545),c2=vec3(.945,.845,.560),c3=vec3(.935,.735,.600),c4=vec3(.995,.985,.965);
  vec3 tint=mix(c0,c1,smoothstep(.0,.2,t)); tint=mix(tint,c2,smoothstep(.17,.42,t)); tint=mix(tint,c3,smoothstep(.40,.66,t)); tint=mix(tint,c4,smoothstep(.62,.92,t));
  float air=mix(.72,1.16,smoothstep(.05,.8,t)); float dark=clamp((1.-s)*1.12*air,0.,1.),bright=clamp((s-1.)*air,0.,1.); col=tint*mix(vec3(1),vec3(.30,.34,.60),dark*.92); col=mix(col,vec3(1.,.985,.88),bright*.70);
  float gm=max(length(G),1e-5),sp=.1/gm/uPx,k=H/.1,ln=abs(fract(k-.5)-.5)*sp; float idx=step(.5,abs(mod(floor(k+.5),5.)-2.5)-1.6); col=mix(col,mix(vec3(.43,.33,.25),vec3(.30,.42,.60),smoothstep(.72,.9,t)),(1.-smoothstep(.35,1.25,ln))*smoothstep(3.,8.,sp)*(.20+.22*idx));
  // water: paler with distance, with engraver's lines following the coast
  float m=d/uS; vec3 wat=mix(vec3(.545,.785,.845),vec3(.761,.875,.906),1.-exp(-m/26.)); float wl=0.; float r=3.6,stp=3.6,ink=.55; for(int i=0;i<7;i++){ wl=max(wl,ink*(1.-smoothstep(.25,.95,abs(m-r)*uS/uPx))); stp*=1.27; r+=stp; ink*=.80; } wat=mix(wat,vec3(.17,.45,.58),wl);
  float coast=1.-smoothstep(.4,1.5,abs(h)/max(length(g),1e-4)/uPx); col=mix(col,wat,sea); col=mix(col,vec3(.12,.27,.34),coast*.75);
  o=vec4(col+(h1(gl_FragCoord.xy+uOrg)-.5)/170.,1.); }`;

class Relief {
  constructor(root, ground, deco) {
    this.root = root; this.G = ground; this.deco = deco; this.t = 1; this.dpr = Math.min(devicePixelRatio || 1, innerWidth > 1300 ? 1.5 : 2); this.tiles = []; this.S = clamp(ground.w / 1440, .62, 1.15); const TH = 480;
    for (let y = 0; y < ground.h; y += TH) { const h = Math.min(TH, ground.h - y), c = document.createElement('canvas'); c.width = Math.round(ground.w * this.dpr); c.height = Math.round(h * this.dpr); c.style.cssText = `top:${y}px;height:${h}px`; c.setAttribute('aria-hidden', 'true'); const x = c.getContext('2d', { alpha: false }); x.fillStyle = '#c2dfe7'; x.fillRect(0, 0, c.width, c.height); this.tiles.push({ c, x, y, h, seen: false, stale: true }); }
    try { this.open(TH); } catch (e) { console.info('Atlas without the shader:', e.message); this.gl = null; }
    root.prepend(...this.tiles.map(t => t.c)); this.io = new IntersectionObserver(es => { for (const e of es) { const t = this.tiles.find(q => q.c === e.target); t.seen = e.isIntersecting; if (t.seen && t.stale) this.paint(t); } }, { rootMargin: '500px 0px' }); this.tiles.forEach(t => this.io.observe(t.c));
  }
  open(TH) {
    const cv = this.cv = document.createElement('canvas'); cv.width = Math.round(this.G.w * this.dpr); cv.height = Math.round(TH * this.dpr); const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('no webgl2'); if (cv.width > gl.getParameter(gl.MAX_TEXTURE_SIZE) || this.G.gh > gl.getParameter(gl.MAX_TEXTURE_SIZE)) throw new Error('page too large'); gl.getExtension('OES_texture_float_linear');
    const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); this.u = Object.fromEntries(['uOrg', 'uGrid', 'uCell', 'uT', 'uPx', 'uS', 'uTile'].map(n => [n, gl.getUniformLocation(p, n)]));
    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform2f(this.u.uGrid, this.G.gw, this.G.gh); gl.uniform1f(this.u.uCell, this.G.c); gl.uniform1f(this.u.uPx, 1 / this.dpr); gl.uniform1f(this.u.uS, this.S);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; this.all(); });
  }
  // Take a new shape: at once, or by lifting and sinking from the present one
  shape(heights, slow) {
    const n = this.G.fixed.length, A = this.G.raise(heights), D = this.G.shore(A); if (!this.h1) { this.h0 = A; this.d0 = D; } else { const k = this.ease(this.t); this.h0 = this.h1.map((v, i) => this.h0[i] + (v - this.h0[i]) * k); this.d0 = k > .99 ? this.d1 : this.G.shore(this.h0); } this.h1 = A; this.d1 = D;
    if (this.gl) { const P = new Float32Array(n * 4); for (let i = 0; i < n; i++) { P[i * 4] = this.h0[i]; P[i * 4 + 1] = A[i]; P[i * 4 + 2] = Math.min(400, this.d0[i]); P[i * 4 + 3] = Math.min(400, D[i]); } const gl = this.gl; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, this.G.gw, this.G.gh, 0, gl.RGBA, gl.FLOAT, P); }
    cancelAnimationFrame(this.raf); if (!slow || calm) { this.t = 1; this.all(); return; } this.t = 0; const t0 = performance.now(), f = now => { this.t = Math.min(1, (now - t0) / 1100); this.all(); if (this.t < 1) this.raf = requestAnimationFrame(f); }; this.raf = requestAnimationFrame(f);
  }
  ease(t) { return t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * (1 - .0 * t); }
  all() { for (const t of this.tiles) { t.stale = true; if (t.seen) this.paint(t); } }
  paint(t) {
    if (!this.h1) return; const W = t.c.width, H = t.c.height; if (this.gl) { const gl = this.gl; gl.viewport(0, 0, W, H); gl.uniform1f(this.u.uTile, H); gl.uniform2f(this.u.uOrg, 0, t.y); gl.uniform1f(this.u.uT, this.ease(this.t)); gl.drawArrays(gl.TRIANGLES, 0, 3); t.x.drawImage(this.cv, 0, this.cv.height - H, W, H, 0, 0, W, H); } else this.byHand(t);
    if (this.deco) { t.x.save(); t.x.scale(this.dpr, this.dpr); t.x.translate(0, -t.y); this.deco(t.x, t.y, t.y + t.h, this.ease(this.t)); t.x.restore(); } t.stale = this.t < 1;
  }
  // No WebGL: the same light and tints, worked out point by point on the coarse grid
  byHand(t) {
    const { gw, gh, c } = this.G, k = this.ease(this.t), y0 = Math.floor(t.y / c), n = Math.min(gh - 1, Math.ceil((t.y + t.h) / c)) - y0 + 1, im = new ImageData(gw, n), ramp = [[0, 122, 176, 138], [.2, 184, 208, 139], [.45, 241, 215, 143], [.68, 238, 187, 153], [.95, 254, 251, 246]], at = q => this.h0[q] + (this.h1[q] - this.h0[q]) * k;
    for (let j = 0; j < n; j++) for (let i = 0; i < gw; i++) { const q = Math.min(gh - 1, y0 + j) * gw + i, h = at(q), o = (j * gw + i) * 4; let r, g, b; if (h < 0) { const m = 1 - Math.exp(-this.d1[q] * c / 26); r = 139 + 55 * m; g = 200 + 23 * m; b = 215 + 16 * m; } else { let z = 0; while (z < 3 && h > ramp[z + 1][0]) z++; const f = clamp((h - ramp[z][0]) / (ramp[z + 1][0] - ramp[z][0])), dx = (at(i < gw - 1 ? q + 1 : q) - h) * 40 * this.S / c, dy = (at(q + gw < this.h1.length ? q + gw : q) - h) * 40 * this.S / c, l = (dx * .62 + dy * .66 + .62) / Math.sqrt(dx * dx + dy * dy + 1) / 1.1 / .564, dk = clamp((1 - l) * .8), br = clamp((l - 1) * .5); [r, g, b] = [1, 2, 3].map(e => ramp[z][e] + (ramp[z + 1][e] - ramp[z][e]) * f); r *= 1 - dk * .68; g *= 1 - dk * .64; b *= 1 - dk * .39; r += (255 - r) * br; g += (252 - g) * br; b += (232 - b) * br; } im.data.set([r, g, b, 255], o); }
    const s = document.createElement('canvas'); s.width = gw; s.height = n; s.getContext('2d').putImageData(im, 0, 0); t.x.imageSmoothingQuality = 'high'; t.x.drawImage(s, 0, (y0 * c - t.y) * this.dpr, gw * c * this.dpr, n * c * this.dpr);
  }
  close() { this.io.disconnect(); cancelAnimationFrame(this.raf); for (const t of this.tiles) t.c.remove(); if (this.gl) { const e = this.gl.getExtension('WEBGL_lose_context'); this.gl = null; if (e) e.loseContext(); } }
}

// Headings become ranges where they stand. Text keeps its own box; the ridge takes size and place from it.
function range(G, el, box) {
  const text = el.textContent.replace(/\s+/g, ' ').trim(); if (!known(text)) return false; const r = el.getBoundingClientRect(), size = parseFloat(getComputedStyle(el).fontSize), w = el.clientWidth; let rows = [text]; const fit = r => w / (Math.max(...r.map(span)) + .3); let cap = Math.min(size * .84, fit(rows)); if (text.includes(' ') && cap < size * .5) { rows = text.split(' '); cap = Math.min(size * .84, fit(rows)); }
  const step = r.height / rows.length; rows.forEach((t, i) => { for (const s of spell(t, r.left - box.left + cap * .13, r.top - box.top + step * i + cap * 1.1, cap)) G.ridge(s, cap * .125, .86); }); return true;
}
const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };

// ------------------------------------------------------------------ 5. the front page
async function front(root) {
  const data = await (await fetch('/assets/site/atlas.json')).json(), docs = [...data.posts.map(d => ({ ...d, post: true })), ...data.things], ix = new Index(docs), land = root.querySelector('[data-land]'), input = root.querySelector('#q'), form = root.querySelector('[data-find]'), say = root.querySelector('[data-say]'), hello = say.textContent, note = root.querySelector('[data-note]'), low = root.querySelector('[data-low]'), high = root.querySelector('[data-high]');
  document.documentElement.classList.add('drawn'); const per = docs.map((_, i) => ix.passages.map((p, k) => p.doc === i ? k : -1).filter(k => k >= 0)); const rare = ix.passages.map(p => p.rare).sort((a, b) => a - b), lo = rare[Math.floor(rare.length * .1)], hi = rare[Math.floor(rare.length * .97)];
  // a place name for every passage: its rarest word that looks like a word, never used twice
  const used = new Set(); for (const p of ix.passages.slice().sort((a, b) => b.rare - a.rare)) { let best = null, top = 0; const T = p.text.match(/[A-Za-z][A-Za-z’'-]{3,13}(?![\w/.@:])/g) || []; for (const w of T) { const t = stem(w), k = t; if (STOP.has(w.toLowerCase()) || used.has(k) || !ix.df.has(t) || /[A-Z].*[A-Z].*[a-z]|^[A-Z]{5,}/.test(w)) continue; const v = ix.idf(t) * (1 + .3 * (p.tf.get(t) - 1)) * (/^[A-Z]/.test(w) ? 1.12 : 1) * Math.min(1, w.length / 7); if (v > top) { top = v; best = w; } } if (best) { used.add(stem(best)); p.name = best[0].toUpperCase() + best.slice(1).replace(/['’]s?$/, ''); } }
  const flagged = new Set(); let G, R, spot = [], names = [], query = null, peaks = [], tip = null;

  // Lay the posts out west to east by date, then push them apart until none touch.
  const settle = () => {
    const box = root.getBoundingClientRect(), a = land.getBoundingClientRect(), X = a.left - box.left, Y = a.top - box.top, w = a.width, h = a.height, tall = h > w, posts = docs.map((d, i) => ({ i, n: per[i].length })).filter(d => docs[d.i].post).reverse(), total = posts.reduce((s, d) => s + d.n + 5, 0), gap0 = Math.sqrt(w * h * (tall ? .30 : .32) / total / Math.PI), rand = rng(11), lay = gap => posts.map((d, k) => { const r = gap * (Math.sqrt(d.n + 5) + 1.05), u = (k + .5) / posts.length; return { ...d, r, x: tall ? w * (.5 + (k % 2 ? .24 : -.24)) : w * (.06 + .88 * u), y: tall ? h * (.04 + .9 * u) : h * (.5 + (k % 2 ? .22 : -.24) + (rand() - .5) * .1), hx: u }; }); let B; land.querySelectorAll('a.name').forEach(e => e.remove()); const tags = {}; for (const { i } of posts) { const e = tags[i] = document.createElement('a'); e.className = 'name'; e.href = docs[i].u; e.innerHTML = `${esc(docs[i].t)} <span>${docs[i].y}</span>`; land.append(e); } const foot = Object.fromEntries(posts.map(d => [d.i, tags[d.i].offsetHeight + 16]));
    const keep = [note, land.closest('section').querySelector('h2')].map(e => { const r = e.getBoundingClientRect(); return { x0: r.left - a.left - 40, x1: Math.min(r.right, r.left + (tall ? w : w * .44)) - a.left + 34, y0: -1e4, y1: r.bottom - a.top + 34 }; });
    const touch = (p, q) => { const dx = Math.abs(p.x - q.x), dy = p.y - q.y, upper = dy > 0 ? q : p; return Math.hypot(dx, dy) < p.r + q.r + 14 || (Math.abs(dy) < p.r + q.r + foot[upper.i] && Math.abs(dy) > upper.r * .6 && dx < (dy > 0 ? p.r : q.r) * .8 + 60); };
    for (let size = gap0, go = 0; go < 14; go++, size *= .955) { B = lay(size); for (let it = 0; it < 900; it++) { const soft = it < 650 ? 1 : 0; for (const p of B) {
      if (tall) p.y += (h * (.08 + .88 * p.hx) - p.y) * .012 * soft; else p.x += (w * (.05 + .9 * p.hx) - p.x) * .012 * soft;
      for (const q of B) if (p !== q && touch(p, q)) { const dx = p.x - q.x || .1, dy = p.y - q.y || .1, m = Math.hypot(dx, dy * .8); p.x += dx / m * 5; p.y += dy * .8 / m * 5; }
      for (const f of keep) { const cx = (f.x0 + f.x1) / 2, ox = (f.x1 - f.x0) / 2 + p.r - Math.abs(p.x - cx), oy = f.y1 - (p.y - p.r); if (ox > 0 && oy > 0) { if (ox < oy && !tall) p.x += (p.x > cx ? 1 : -1) * ox * .5; else p.y += oy * .5; } }
      p.x = clamp(p.x, p.r + 14, w - p.r - 14); p.y = clamp(p.y, p.r + 20, h - p.r - foot[p.i] - 6); } }
      if (!B.some((p, i) => B.some((q, j) => j > i && touch(p, q)))) break; }
    spot = new Array(ix.passages.length); for (const b of B) { const ids = per[b.i], c = b.r / (Math.sqrt(ids.length + 5) + 1.05); ids.forEach((k, j) => { const a = j * 2.39996 + b.i, d = c * Math.sqrt(j + .6) * (.96 + rand() * .1); spot[k] = { x: X + b.x + Math.cos(a) * d + (rand() - .5) * c * .5, y: Y + b.y + Math.sin(a) * d * .94 + (rand() - .5) * c * .5, r: c * 1.12 }; }); }
    for (const b of B) { const e = tags[b.i], half = e.offsetWidth / 2; e.style.left = clamp(b.x, half, w - half) + 'px'; e.style.top = b.y + b.r + 14 + 'px'; }
    // islands for the games and the talks, in the shape of what they are
    for (const e of root.querySelectorAll('[data-isle]')) { const r = e.getBoundingClientRect(), x = r.left - box.left + r.width / 2, y = r.top - box.top + r.height / 2, s = Math.min(r.width, r.height) * .5, ids = per[docs.findIndex(d => d.id === e.dataset.doc)] || [], put = (q, f, o = {}) => { ids.forEach((k, j) => { const [a, b] = f(j, ids.length); spot[k] = { x: x + a * s, y: y + b * s, r: s * .17, free: true, ...o }; }); }; ISLES[e.dataset.isle](G, (a, b) => [x + a * s, y + b * s], s, put, [...e.dataset.doc].reduce((h, c) => h * 31 + c.charCodeAt(0) | 0, 7)); }
    G.hills = spot;
  };
  const heights = () => { if (!query) return ix.passages.map((p, i) => spot[i].free ? .28 : .10 + .62 * Math.pow(clamp((p.rare - lo) / (hi - lo)), 1.5)); const H = new Array(ix.passages.length).fill(0), top = query.hits[0] ? query.hits[0].s : 1; for (const { i, s } of query.hits) H[i] = .16 + 1.02 * Math.pow(s / top, 1.7); return H; };
  const label = () => { const x = document.createElement('canvas').getContext('2d'), out = [], hit = query && new Map(query.hits.map(h => [h.i, h.s / query.hits[0].s])), fam = getComputedStyle(document.body).fontFamily, order = ix.passages.map((p, i) => i).filter(i => !spot[i].free && ix.passages[i].name).sort((a, b) => ((hit && hit.get(b)) || 0) - ((hit && hit.get(a)) || 0) || ix.passages[b].rare - ix.passages[a].rare); for (const i of order) { const p = ix.passages[i], s = spot[i], on = hit ? hit.get(i) || 0 : clamp((p.rare - lo) / (hi - lo)), size = Math.round((hit ? (on ? 11 + 3 * on : 10) : 10 + 3.4 * on) * 10) / 10; x.font = `${size}px ${fam}`; const w = x.measureText(p.name).width, y = s.y + (flagged.has(i) ? 10 : 0), b = [s.x - w / 2 - 3, y - size * .7, s.x + w / 2 + 3, y + size * .7]; if (out.some(o => b[0] < o.b[2] && b[2] > o.b[0] && b[1] < o.b[3] && b[3] > o.b[1])) continue; out.push({ b, x: s.x, y, t: p.name, f: `${hit && on ? 600 : 400} ${size}px ${fam}`, a: hit && !on ? .42 : 1 }); } names = out; };
  const deco = (x, y0, y1) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const n of names) if (n.y > y0 - 20 && n.y < y1 + 20) { x.font = n.f; x.globalAlpha = n.a; x.strokeStyle = 'rgba(247,248,238,.8)'; x.lineWidth = 3; x.strokeText(n.t, n.x, n.y); x.fillStyle = '#14272f'; x.fillText(n.t, n.x, n.y); } x.globalAlpha = 1; };

  const cut = (i, got) => { const p = ix.passages[i], w = p.text.split(/\s+/), at = Math.max(0, w.findIndex(q => (q.match(RAW) || []).some(r => got.includes(stem(r))))), a = Math.max(0, Math.min(at - 5, w.length - 14)), s = w.slice(a, a + 14).map(q => (q.match(RAW) || []).some(r => got.includes(stem(r))) ? `<mark>${esc(q)}</mark>` : esc(q)).join(' '); return (a ? '… ' : '') + s + (a + 14 < w.length ? ' …' : ''); };
  const link = i => { const p = ix.passages[i], d = docs[p.doc]; return d.post ? d.u + '#:~:text=' + encodeURIComponent(p.text.split(/\s+/).slice(0, 5).join(' ')).replace(/-/g, '%2D') : d.u; };
  const flag = (i, html, cls) => { const b = document.createElement('div'); b.className = 'peak ' + cls + (spot[i].x > G.w * .62 ? ' left' : ''); b.style.left = spot[i].x + 'px'; b.style.top = spot[i].y + 'px'; b.innerHTML = `<a href="${esc(link(i))}">${html}</a>`; root.append(b); return b; };
  const mark = () => { peaks.forEach(p => p.remove()); peaks = []; flagged.clear(); if (!query || !query.hits.length) return; const got = [], per2 = {}; for (const h of query.hits) { const d = ix.passages[h.i].doc, s = spot[h.i]; if ((per2[d] = (per2[d] || 0) + 1) > 1 || got.some(g => Math.hypot(g.x - s.x, g.y - s.y) < 90)) continue; got.push(s); flagged.add(h.i); peaks.push(flag(h.i, got.length === 1 ? `<b>${esc(docs[d].t)}</b> <i>${h.s.toFixed(2)}</i><br>${cut(h.i, h.got)}` : `<i>${h.s.toFixed(2)}</i>`, got.length === 1 ? 'top' : 'small')); peaks[peaks.length - 1].querySelector('a').setAttribute('aria-label', `${docs[d].t}, score ${h.s.toFixed(2)}`); if (got.length > 5) break; } };
  const ask = (q, slow = true) => {
    q = q.trim(); const res = q ? ix.search(q) : null; query = res && res.raw.length ? res : null; if (tip) tip.remove(), tip = null; const u = new URL(location); q ? u.searchParams.set('q', q) : u.searchParams.delete('q'); history.replaceState(null, '', u);
    if (!query) { say.textContent = hello; low.textContent = 'common words'; high.textContent = 'rare ones'; } else if (!query.hits.length) { say.textContent = `Nothing here mentions “${q}”, so the land lies flat.`; low.textContent = '0'; high.textContent = 'nothing'; } else { const n = query.hits.length, d = docs[ix.passages[query.hits[0].i].doc], swap = query.want.find(w => w.instead); say.textContent = `${swap ? `No “${swap.w}”, so this is “${swap.instead}”. ` : ''}${n} of ${ix.passages.length} passages match. The highest ground is in ${d.t}, at ${query.hits[0].s.toFixed(2)}.`; low.textContent = '0'; high.textContent = query.hits[0].s.toFixed(2); }
    form.classList.toggle('asked', !!q); mark(); label(); R.shape(heights(), slow);
  };
  const build = () => { if (R) R.close(); const w = root.clientWidth, h = root.offsetHeight; G = new Ground(w, h, w < 700 ? 3 : 4); const box = root.getBoundingClientRect(); root.querySelectorAll('[data-range]').forEach(e => { if (!range(G, e, box)) e.style.color = 'inherit'; }); settle(); R = new Relief(root, G, deco); mark(); label(); R.shape(heights()); };
  build(); const q0 = new URLSearchParams(location.search).get('q'); if (q0) { input.value = q0; ask(q0, false); }

  input.addEventListener('input', debounce(() => ask(input.value), 130)); form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); const to = query && query.hits.length ? spot[query.hits[0].i].y : land.offsetTop + land.closest('section').offsetTop; scrollTo({ top: root.getBoundingClientRect().top + scrollY + to - innerHeight * .5, behavior: calm ? 'auto' : 'smooth' }); });
  root.querySelector('[data-tries]').addEventListener('click', e => { if (e.target.tagName !== 'BUTTON') return; input.value = e.target.textContent; form.requestSubmit(); });
  // the box comes along once you've scrolled past it
  const mark0 = document.createElement('i'); mark0.style.cssText = 'position:absolute;width:1px;height:1px;left:0'; form.before(mark0); form.style.gridColumn = innerWidth > 800 ? 2 : 1; const place = () => { mark0.style.top = form.offsetTop + form.offsetHeight + 'px'; }; place(); const sum = root.querySelector('.summit'); new IntersectionObserver(([e]) => { const past = !e.isIntersecting && e.boundingClientRect.top < 0; if (past && !form.classList.contains('stuck')) sum.style.height = sum.offsetHeight + 'px'; form.classList.toggle('stuck', past); /* the hint was read at the top; the bar only speaks when there is a result */ if (!past) sum.style.height = ''; }).observe(mark0);
  // point at the ground to read it
  const near_ = e => { const b = root.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let k = -1, m = 1e9; spot.forEach((s, i) => { const d = Math.hypot(s.x - x, s.y - y); if (d < m) { m = d; k = i; } }); return m < Math.max(22, spot[k].r * 1.2) ? k : -1; }; let cur = -1;
  const look = e => { if (e.target.closest('.peak, .find')) return; const k = near_(e); if (k === cur) return; cur = k; if (tip) tip.remove(), tip = null; root.style.cursor = k < 0 ? '' : 'pointer'; if (k < 0) return; const p = ix.passages[k], h = query && query.hits.find(q => q.i === k); tip = flag(k, `<b>${esc(docs[p.doc].t)}</b>${h ? ` <i>${h.s.toFixed(2)}</i>` : ''}<br>${cut(k, h ? h.got : [])}`, 'top tip'); tip.style.zIndex = 5; if (e.pointerType === 'mouse') tip.style.pointerEvents = 'none'; tip.setAttribute('aria-hidden', 'true'); tip.querySelector('a').tabIndex = -1; };
  root.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') look(e); }); root.addEventListener('pointerleave', () => { cur = -1; if (tip) tip.remove(), tip = null; }); root.addEventListener('click', e => { if (e.target.closest('a, button, input, label')) return; if (cur >= 0 && matchMedia('(hover: hover)').matches) location.href = link(cur); else look(e); });
  let w0 = innerWidth; addEventListener('resize', debounce(() => { if (innerWidth === w0) return; w0 = innerWidth; build(); place(); }, 220));
  window.__atlas = { ix, docs, ask, state: () => ({ passages: ix.passages.length, terms: ix.df.size, hits: query ? query.hits.length : null, gl: !!R.gl, t: R.t }), spot: i => spot[i], query: () => query };
}
// Each island is drawn with ridges, in units of half its box.
const ISLES = {
  magnet(G, P, s, put) { const u = [P(-.52, .62), P(-.52, -.1), ...arc(0, -.12, .52, .56, 180, 360).map(([a, b]) => P(a, b)), P(.52, .62)]; G.ridge(u, s * .3, .92); const R = rng(5); for (let i = 0; i < 26; i++) { const k = i % 2 ? 1 : -1, a = Math.PI * (.08 + .84 * R()), d = .3 + R() * .42; const [x, y] = P(k * .52 + Math.cos(a) * d, .72 + Math.sin(a) * d * .5); G.ridge([[x, y]], s * (.045 + R() * .035), .34); } put(0, (j, n) => [0, -.68]); },
  dunes(G, P, s, put) { G.ridge([P(-1.02, .5), P(-.4, .42), P(.3, .46), P(1.02, .52)], s * .26, .2); G.ridge([P(-.42, .02)], s * .66, 1.02); G.ridge([P(.5, .2)], s * .5, .84); put(0, () => [-.42, .02]); },
  atoll(G, P, s, put) { G.ridge(arc(0, 0, .74, .74, -12, 278).map(([a, b]) => P(a, b)), s * .2, .74); G.ridge([P(.52, -.6)], s * .16, .66); G.ridge([P(0, 0)], s * .36, 1); put(0, () => [0, 0]); },
  book(G, P, s, put) { for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const y = -.5 + i * .26; G.ridge([P(k * .1, y + .1), P(k * .5, y - .03), P(k * .92, y + .04)], s * .16, .5 + (i % 2) * .1); } G.ridge([P(0, -.5), P(0, .72)], s * .13, .34); put(0, () => [.5, -.02]); },
  peak(G, P, s, put, seed) { // one summit, and arms that fork as they come down to the water
    const R = rng(seed), n = 5 + (R() * 2 | 0), a0 = R() * 6; const arm = (x, y, a, len, r, top, deep) => { const pts = [[x, y]]; for (let i = 0; i < 4; i++) { a += (R() - .5) * .7; x += Math.cos(a) * len / 4; y += Math.sin(a) * len / 4 * .8; pts.push([x, y]); } for (let i = 0; i < 4; i++) G.ridge([P(...pts[i]), P(...pts[i + 1])], s * r * (1 - i * .1), top * (1 - i * .17)); if (deep) for (const k of [-1, 1]) arm(...pts[2], a + k * (.7 + R() * .4), len * .5, r * .72, top * .62, 0); };
    for (let i = 0; i < n; i++) arm(0, -.06, a0 + i * 6.283 / n + (R() - .5) * .5, .74 + R() * .34, .24, .62, 1); G.ridge([P(0, -.06)], s * .46, 1); put(0, () => [0, -.06]); },
};

// ------------------------------------------------------------------ other pages
function title(root) { const h1 = root.querySelector('h1'); let R; const go = () => { if (R) R.close(); const G = new Ground(root.clientWidth, root.offsetHeight, 3); if (!range(G, h1, root.getBoundingClientRect())) return; document.documentElement.classList.add('drawn'); h1.style.color = 'transparent'; R = new Relief(root, G); R.shape([]); }; go(); let w = innerWidth; addEventListener('resize', debounce(() => { if (innerWidth !== w) { w = innerWidth; go(); } }, 220)); }
// A post's own coast: one hill for each paragraph, in order from west to east. Click one to go there.
function coast(strip) {
  const blocks = [...document.querySelectorAll('.prose > *')].filter(e => e.textContent.trim().length > 30 || e.querySelector('img')); if (blocks.length < 2) { strip.remove(); return; } const ix = new Index(blocks.map(e => ({ x: e.textContent.replace(/\s+/g, ' ').trim() || 'picture' }))), size = blocks.map(e => Math.sqrt(40 + e.textContent.trim().split(/\s+/).length)), sum = size.reduce((a, b) => a + b, 0), rare = blocks.map((_, i) => { const p = ix.passages.filter(q => q.doc === i); return p.length ? p.reduce((a, q) => a + q.rare, 0) / p.length : 0; }), lo = Math.min(...rare), hi = Math.max(...rare); let R, spots = [], pin = document.createElement('div'); pin.className = 'peak'; strip.append(pin);
  const go = () => { if (R) R.close(); const w = strip.clientWidth, h = strip.offsetHeight, G = new Ground(w, h, 3), rand = rng(blocks.length * 7 + 3), pad = w * .05; let at = 0; spots = blocks.map((e, i) => { const x = pad + (w - pad * 2) * (at + size[i] / 2) / sum; at += size[i]; return { x, y: h * (.52 + Math.sin(i * 1.3) * .13 + (rand() - .5) * .16), r: Math.min(h * .27, Math.max(h * .12, (w - pad * 2) * size[i] / sum * .62)) }; }); G.hills = spots; R = new Relief(strip, G); R.shape(rare.map(v => .22 + .75 * clamp((v - lo) / (hi - lo || 1)))); };
  go(); const near = e => { const b = strip.getBoundingClientRect(), x = e.clientX - b.left; let k = 0; spots.forEach((s, i) => { if (Math.abs(s.x - x) < Math.abs(spots[k].x - x)) k = i; }); return k; }; strip.style.cursor = 'pointer'; strip.addEventListener('click', e => blocks[near(e)].scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }));
  const here = () => { let k = 0; blocks.forEach((e, i) => { if (e.getBoundingClientRect().top < innerHeight * .5) k = i; }); pin.style.left = spots[k].x + 'px'; pin.style.top = spots[k].y + 'px'; }; here(); addEventListener('scroll', debounce(here, 60), { passive: true }); let w = innerWidth; addEventListener('resize', debounce(() => { if (innerWidth !== w) { w = innerWidth; go(); here(); } }, 220));
}
const map = document.querySelector('[data-map]'), strip = document.querySelector('[data-strip]'), mast = document.querySelector('.inner:is(.index, .lost) .mast');
if (map) front(map).catch(e => { console.info('Atlas:', e.message); document.documentElement.classList.remove('drawn'); }); if (strip) coast(strip); if (mast) title(mast);
