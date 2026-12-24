// A stepwell, built stair by stair and lit by one sun. Scrolling walks you down it.
// Masonry is a list of boxes; sky light comes from a height map of the same boxes; shadows from a shadow map; the water is a mirror pass.

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });
const Q = new URLSearchParams(location.search), root = document.documentElement;
const still = Q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const host = document.querySelector('[data-well]'), canvas = document.createElement('canvas');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);

// ---------------------------------------------------------------- the well
const L = 14, H = 1.5, S = 1.15, D = .72, FOOT = 6, STEPS = 6, TREAD = .25, UNIT = 4, WATER = -L * H + .5;
const wide = k => FOOT + S * (L - k);                         // half width at level k
const BAYS = 6, DROP = L * H / BAYS, BACK = (wide(0) - FOOT) / BAYS; // the far side: six terraces, one for each section
const terrace = i => ({ y: -DROP * (i + 1) + 2, z: -wide(0) + BACK * i + .55 });

const GLYPH = {
  A: '..XXX..|.XXXXX.|XX...XX|XX...XX|XXXXXXX|XXXXXXX|XX...XX|XX...XX', B: 'XXXXXX.|XXXXXXX|XX...XX|XXXXXX.|XXXXXX.|XX...XX|XXXXXXX|XXXXXX.', C: '.XXXXXX|XXXXXXX|XXX....|XX.....|XX.....|XXX....|XXXXXXX|.XXXXXX',
  D: 'XXXXX..|XXXXXX.|XX..XXX|XX...XX|XX...XX|XX..XXX|XXXXXX.|XXXXX..', E: 'XXXXXX|XXXXXX|XX....|XXXXX.|XXXXX.|XX....|XXXXXX|XXXXXX', F: 'XXXXXX|XXXXXX|XX....|XXXXX.|XXXXX.|XX....|XX....|XX....',
  G: '.XXXXXX|XXXXXXX|XX.....|XX..XXX|XX..XXX|XX...XX|XXXXXXX|.XXXXX.', I: 'XX|XX|XX|XX|XX|XX|XX|XX', K: 'XX...XX|XX..XXX|XX.XXX.|XXXXX..|XXXXX..|XX.XXX.|XX..XXX|XX...XX', L: 'XX....|XX....|XX....|XX....|XX....|XX....|XXXXXX|XXXXXX',
  M: 'XX.....XX|XXX...XXX|XXXX.XXXX|XXXXXXXXX|XX.XXX.XX|XX..X..XX|XX.....XX|XX.....XX', N: 'XX...XX|XXX..XX|XXXX.XX|XXXXXXX|XX.XXXX|XX..XXX|XX...XX|XX...XX', O: '.XXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|.XXXXX.',
  P: 'XXXXXX.|XXXXXXX|XX...XX|XX...XX|XXXXXXX|XXXXXX.|XX.....|XX.....', R: 'XXXXXX.|XXXXXXX|XX...XX|XX..XXX|XXXXXX.|XXXXX..|XX.XXX.|XX..XXX', S: '.XXXXXX|XXXXXXX|XX.....|XXXXXX.|.XXXXXX|.....XX|XXXXXXX|XXXXXX.',
  T: 'XXXXXXXX|XXXXXXXX|...XX...|...XX...|...XX...|...XX...|...XX...|...XX...', V: 'XX...XX|XX...XX|XX...XX|XXX.XXX|.XX.XX.|.XXXXX.|..XXX..|...X...', W: 'XX.....XX|XX.....XX|XX..X..XX|XX.XXX.XX|XXXXXXXXX|XXXX.XXXX|XXX...XXX|XX.....XX',
  X: 'XX...XX|XXX.XXX|.XXXXX.|..XXX..|..XXX..|.XXXXX.|XXX.XXX|XX...XX', Z: 'XXXXXXX|XXXXXXX|....XXX|...XXX.|..XXX..|.XXX...|XXXXXXX|XXXXXXX', 0: '.XXXXX.|XXXXXXX|XX...XX|XX...XX|XX...XX|XX...XX|XXXXXXX|.XXXXX.', 4: '...XXXX.|..XXXXX.|.XXX.XX.|XXX..XX.|XXXXXXXX|XXXXXXXX|.....XX.|.....XX.',
};
const cells = s => [...s].reduce((w, c) => w + (c === ' ' ? 4 : GLYPH[c].indexOf('|') + 1), -1);

function build(portrait, signs) {
  const V = [], boxes = []; // interleaved: position 3, normal 3, face u v w h, material
  const quad = (a, b, c, d, n, w, h, m) => { for (const [p, u, v] of [[a, 0, 0], [b, w, 0], [c, w, h], [a, 0, 0], [c, w, h], [d, 0, h]]) V.push(...p, ...n, u, v, w, h, m); };
  const box = (x0, y0, z0, x1, y1, z1, m = 0, map = true) => {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0; if (map) boxes.push([x0, z0, x1, z1, y1]);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], w, d, m);
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], w, h, m); quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], w, h, m);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], d, h, m); quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], d, h, m);
  };
  const G = 600, base = -L * H - 1;
  // zigzag flights standing on a ledge against a wall. put(along0, y0, along1, y1): a column of the stair
  const flights = (y, half, odd, put) => { const n = Math.ceil(half / UNIT) + 1; for (let i = -n; i <= n; i++) { const c = (i + (odd ? .5 : 0)) * UNIT; if (Math.abs(c) > half + UNIT * .4) continue; put(c - .19, y, c + .19, y + H); for (let j = 0; j < STEPS; j++) { const t = y + H * (STEPS - j - .0) / STEPS - H / STEPS * .5, a = .19 + j * TREAD * 1.07; put(c + a, y, c + a + TREAD * 1.07, t); put(c - a - TREAD * 1.07, y, c - a, t); } } };
  // left and right
  for (const s of [-1, 1]) {
    const bx = (a, y0, z0, b, y1, z1) => s > 0 ? box(a, y0, z0, b, y1, z1) : box(-b, y0, z0, -a, y1, z1);
    bx(wide(0), base, -G, G, 0, G);
    for (let k = 0; k < L; k++) { const w = wide(k), n = wide(k + 1), y = -(k + 1) * H; bx(n, base, -wide(0), w, y, wide(0)); flights(y, wide(Math.max(0, k - 1)), k % 2, (a, y0, b, y1) => bx(w - D, y0, a, w, y1, b)); }
  }
  // far side: a stair, then a deep terrace with a plain wall for the lettering
  box(-G, base, -G, G, 0, -wide(0));
  for (let i = 0; i < BAYS; i++) { const z = -wide(0) + BACK * i, t = terrace(i), foot = -DROP * (i + 1);
    box(-wide(0), base, z, wide(0), t.y, z + BACK - S); box(-wide(0), base, z + BACK - S, wide(0), foot, z + BACK + (i === BAYS - 1 ? .5 : 0)); // the ledge carries the next flight
    // a plain wall with a moulding, then piers either side of the lettering
    box(-wide(0), -DROP * i - .16, z, wide(0), -DROP * i, z + .16, 0, false);
    const half = wide(i * L / BAYS), ph = 2.0; { const n = Math.ceil(half / UNIT) + 1; for (let q = -n; q <= n; q++) { const c = (q + (i % 2 ? .5 : 0)) * UNIT; box(c - .19, foot, z + BACK - S, c + .19, t.y, z + BACK - S + D); for (let j = 0; j < STEPS + 1; j++) { const T = foot + ph * (STEPS + 1 - j) / (STEPS + 1) - .15, a = .19 + j * TREAD * 1.0; box(c + a, foot, z + BACK - S, c + a + TREAD, T, z + BACK - S + D); box(c - a - TREAD, foot, z + BACK - S, c - a, T, z + BACK - S + D); } } }
  }
  // the lettering: lime-washed blocks standing on the terraces
  const sign = (text, y, z, max, tall, depth) => {
    const rows = portrait && tall > 2 && text.includes(' ') ? text.split(' ') : [text], u = Math.min(tall / 8, max / Math.max(...rows.map(cells))) , dz = depth ?? u * 2.4;
    rows.forEach((r, ri) => { const back = rows.length - 1 - ri, y0 = y + back * u * 9.4, z0 = z - 0 + (ri) * (dz + .12); let x = -cells(r) * u / 2;
      if (back) box(x - u * 2, y, z0, -x + u * 2, y0, z0 + dz + .1);
      for (const ch of r) { if (ch === ' ') { x += 4 * u; continue; } const g = GLYPH[ch].split('|'); const used = new Set(); g.forEach((line, gy) => { for (const m of line.matchAll(/X+/g)) { const a = m.index, b = a + m[0].length, id = gy + ':' + a + ':' + b; if (used.has(id)) continue; let e = gy + 1; while (e < 8 && new RegExp('(^|\\.)$').test(g[e].slice(0, a)) && g[e].slice(a, b) === m[0] && (g[e][b] ?? '.') === '.') used.add(e++ + ':' + a + ':' + b); box(x + a * u, y0 + (8 - e) * u, z0, x + b * u, y0 + (8 - gy) * u, z0 + dz, 1); } }); x += (g[0].length + 1) * u; } });
  };
  signs.forEach(([text, i, max, tall]) => i < 0 ? sign(text, 0, -wide(0) - (portrait ? 3.2 : 2.2), max, tall) : sign(text, terrace(i).y, terrace(i).z - .28, max, tall));
  // small domed pavilions on the rim
  const lathe = (cx, cy, cz, pts, seg) => { for (let i = 0; i < seg; i++) for (let j = 0; j < pts.length - 1; j++) { const A = i / seg * 6.28319, B = (i + 1) / seg * 6.28319, [r0, h0] = pts[j], [r1, h1] = pts[j + 1], nl = Math.hypot(r0 - r1, h1 - h0) || 1, nr = (h1 - h0) / nl, ny = (r0 - r1) / nl; const P = (r, h, a) => [cx + Math.cos(a) * r, cy + h, cz + Math.sin(a) * r], N = a => [Math.cos(a) * nr, ny, Math.sin(a) * nr]; for (const [p, n] of [[P(r0, h0, A), N(A)], [P(r1, h1, A), N(A)], [P(r1, h1, B), N(B)], [P(r0, h0, A), N(A)], [P(r1, h1, B), N(B)], [P(r0, h0, B), N(B)]]) V.push(...p, ...n, 1, 1, 9, 9, 0); } };
  const chhatri = (x, z, k) => { box(x - 1.7 * k, 0, z - 1.7 * k, x + 1.7 * k, .5 * k, z + 1.7 * k); for (const a of [-1, 1]) for (const b of [-1, 1]) box(x + a * 1.25 * k - .17 * k, .5 * k, z + b * 1.25 * k - .17 * k, x + a * 1.25 * k + .17 * k, 3.1 * k, z + b * 1.25 * k + .17 * k, 0, false);
    box(x - 1.9 * k, 3.1 * k, z - 1.9 * k, x + 1.9 * k, 3.32 * k, z + 1.9 * k, 0, false); box(x - 1.45 * k, 3.32 * k, z - 1.45 * k, x + 1.45 * k, 3.62 * k, z + 1.45 * k, 0, false);
    const pts = []; for (let i = 0; i <= 9; i++) { const t = i / 9; pts.push([Math.cos(t * 1.5) ** .75 * 1.36 * k, 3.62 * k + Math.sin(t * 1.5708) * 1.35 * k]); } pts.push([.1 * k, 5.1 * k], [.16 * k, 5.25 * k], [.05 * k, 5.4 * k], [.03 * k, 5.9 * k], [0, 5.95 * k]); lathe(x, 0, z, pts, 20); };
  const R = wide(0) + 2.6; if (portrait) { chhatri(-9.6, -R - 7, 1); chhatri(9.6, -R - 7, 1); } else { chhatri(-R - 1.4, -R - 5, 1.2); chhatri(R + 1.4, -R - 5, 1.2); } chhatri(-R, -8, 1); chhatri(R, -8, 1); chhatri(-R, 6, 1); chhatri(R, 6, 1);
  const main = V.length / 11;
  // the near side is only ever behind you: it matters for shade, light and the view straight down
  for (let k = 0; k < L; k++) { const w = wide(k), n = wide(k + 1), y = -(k + 1) * H; box(-wide(0), base, n, wide(0), y, w); flights(y, wide(Math.max(0, k - 1)), k % 2, (a, y0, b, y1) => box(a, y0, w - D, b, y1, w)); } box(-G, base, wide(0), G, 0, G);
  // height map of everything, for sky light
  const N = 640, E = 32, map = new Float32Array(N * N).fill(-L * H - 1); for (const [x0, z0, x1, z1, y] of boxes) { const a = clamp(Math.round((x0 + E) / (2 * E) * N), 0, N), b = clamp(Math.round((x1 + E) / (2 * E) * N), 0, N), c = clamp(Math.round((z0 + E) / (2 * E) * N), 0, N), d = clamp(Math.round((z1 + E) / (2 * E) * N), 0, N); for (let j = c; j < d; j++) for (let i = a; i < b; i++) if (map[j * N + i] < y) map[j * N + i] = y; }
  return { data: new Float32Array(V), main, all: V.length / 11, map, N, E };
}

// ---------------------------------------------------------------- small matrix kit (column major)
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const persp = (fy, as, n, f) => { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const look = (e, t, up = [0, 1, 0]) => { const z = norm(e.map((v, i) => v - t[i])), x = norm(cross(up, z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
const ortho = (s, n, f) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);

// ---------------------------------------------------------------- shaders
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08;}
vec3 skyc(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.80,.90,.90),vec3(.33,.66,.86),pow(clamp(y*1.7,0.,1.),.62));vec2 q=d.xz/(y+.16);float n=fbm(q*1.1+4.)*.6+fbm(q*3.1)*.4;c=mix(c,vec3(.985,.97,.945),smoothstep(.53,.78,n)*smoothstep(.02,.22,y)*.85);float a=atan(d.x,-d.z)*9.,tl=-.004+.030*fbm(vec2(a,1.))*fbm(vec2(a*3.7,9.))*2.;c=mix(c,vec3(.40,.55,.47),smoothstep(tl+.0015,tl-.0015,d.y)*.8);return c;}`;
const VS = `#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 f;layout(location=3)in float m;invariant gl_Position;uniform mat4 vp;uniform float clip;out vec3 P,N;out vec4 F;flat out float M;out float C;void main(){P=p;N=n;F=f;M=m;C=p.y-clip;gl_Position=vp*vec4(p,1);}`;
const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 P,N;in vec4 F;flat in float M;in float C;uniform vec3 eye,sun;uniform mat4 lv;uniform sampler2DShadow sh;uniform sampler2D hm;uniform float E,rich,water;out vec4 o;${NOISE}
float hmap(vec2 q){return max(abs(q.x),abs(q.y))>E-.15?0.:texture(hm,q/(2.*E)+.5).r;}
void main(){if(C<0.)discard;vec3 n=normalize(N);vec2 q=abs(n.y)>.5?P.xz:abs(n.x)>.5?P.zy:P.xy;float d=distance(eye,P),px=d*.0016;
 // stone: courses, each block its own shade, worn arrises
 vec3 a=mix(vec3(.80,.40,.30),vec3(.88,.53,.39),fbm(q*.9+P.y*.3));a=mix(a,vec3(.92,.64,.46),smoothstep(.45,.8,fbm(q*.37+11.))*.5);a=mix(a,vec3(.72,.34,.29),smoothstep(.5,.85,fbm(vec2(q.x*2.6,q.y*.35)+31.))*.22);
 vec2 bs=vec2(1.24,.5),b=q/bs;b.x+=.5*mod(floor(b.y),2.);float id=h1(floor(b)+M*7.),far=smoothstep(.10,.02,px);vec2 e=min(fract(b),1.-fract(b))*bs;float joint=smoothstep(.022,.004,min(e.x,e.y))*far;
 if(M<.5){a*=mix(1.,.93+id*.12,.75*far+.12);a*=1.-joint*.20;if(far>0.)a*=1.-.12*fbm(q*14.)*far;}
 else{a=vec3(.985,.945,.875)*(.95+.07*fbm(q*3.));a=mix(a,vec3(.86,.62,.50),smoothstep(.55,.95,fbm(vec2(q.x*5.,q.y*.9)))*.20);}
 vec2 ed=min(F.xy,F.zw-F.xy);float wear=smoothstep(.035,.0,(n.y>.5?min(ed.x,ed.y):F.w-F.y)-.004*h1(floor(q*40.)))*far*step(M,.5);a=mix(a,a*1.22+.03,wear*.7);
 // damp and algae near the water
 if(P.y<water+2.6){float wet=smoothstep(2.6,.0,P.y-water+fbm(q*1.7)*1.2);a=mix(a,a*vec3(.42,.52,.40),wet*.8);}
 // how much sky this point sees, from the height map
 float open=0.,ws=0.;vec3 p=P+n*.09;for(int i=0;i<6;i++){float t=float(i)*1.0472+.3;vec2 dr=vec2(cos(t),sin(t));float w=n.y>.5?1.:max(dot(n.xz,dr),0.)+max(n.y,0.)*.5;if(w<=.001)continue;float m=0.;for(int j=0;j<4;j++){float r=j==0?.22:j==1?.75:j==2?2.3:7.;m=max(m,(hmap(p.xz+dr*r)-p.y)/r);}open+=w*(1.-m/sqrt(1.+m*m));ws+=w;}open=ws>0.?open/ws:.5;
 // one sun
 float ndl=dot(n,sun),lit=0.;if(ndl>0.){vec4 l=lv*vec4(P+n*(.05+.05*(1.-ndl)),1);vec3 s=l.xyz*.5+.5;s.z-=.0009;for(int i=0;i<4;i++){vec2 o2=vec2(float(i&1),float(i>>1))-.5;lit+=texture(sh,vec3(s.xy+o2*.00055,s.z));}lit*=.25;if(max(abs(l.x),abs(l.y))>.96||(P.y>-.02&&n.y>.5&&max(abs(P.x),abs(P.z))>31.))lit=1.;lit*=ndl;}
 a=pow(a,vec3(2.2));vec3 sky=mix(vec3(.20,.31,.52),vec3(.27,.42,.66),n.y*.5+.5),c=a*(lit*vec3(1.62,1.36,1.02)+sky*open*1.15+vec3(.66,.25,.18)*(.12+.46*(1.-open))*(n.y>.5?.4:.9));
 float fog=1.-exp(-max(d-20.,0.)*.0042);c=mix(c,vec3(.62,.72,.78),fog);c=c*(1.+c*.12)/(1.+c*.22);o=vec4(pow(c,vec3(.4545)),1);}`;
const SKYVS = `#version 300 es
const vec2 v[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 u;void main(){u=v[gl_VertexID];gl_Position=vec4(u,.9999,1);}`;
const SKYFS = `#version 300 es
precision highp float;in vec2 u;uniform vec3 R,U,D;uniform vec2 t;out vec4 o;${NOISE}void main(){o=vec4(skyc(normalize(D+R*u.x*t.x+U*u.y*t.y)),1);}`;
const WVS = `#version 300 es
uniform mat4 vp;uniform float y,s;out vec3 P;const vec2 v[6]=vec2[6](vec2(-1,1),vec2(1,1),vec2(1,-1),vec2(-1,1),vec2(1,-1),vec2(-1,-1));void main(){vec2 q=v[gl_VertexID]*s;P=vec3(q.x,y,q.y);gl_Position=vp*vec4(P,1);}`;
const WFS = `#version 300 es
precision highp float;in vec3 P;uniform vec3 eye,sun;uniform sampler2D mir,hm;uniform vec2 res;uniform float t,E;uniform vec4 dr[12];out vec4 o;${NOISE}
vec2 slope(vec2 p){vec2 g=vec2(0);for(int i=0;i<3;i++){float a=float(i)*2.1+.4,k=2.1+float(i)*1.7;vec2 d=vec2(cos(a),sin(a));g+=d*cos(dot(p,d)*k+t*(.7+float(i)*.35)+vn(p*.6)*3.)*.006;}
 for(int i=0;i<12;i++){float q=t-dr[i].z;if(dr[i].w<=0.||q<0.||q>7.)continue;vec2 d=p-dr[i].xy;float r=length(d)+1e-4,w=r-q*1.35,env=exp(-w*w*5.)*exp(-q*.62)*dr[i].w/(1.+r*.35);g+=d/r*sin(w*13.)*env*.16;}return g;}
void main(){vec2 g=slope(P.xz);vec3 n=normalize(vec3(-g.x,1,-g.y)),v=normalize(eye-P);float c=max(dot(n,v),0.),fr=.05+.95*pow(1.-c,3.1);
 vec2 uv=gl_FragCoord.xy/res;vec3 m=texture(mir,uv+g*vec2(.55,1.1)).rgb;float edge=0.;for(int i=0;i<6;i++){float a=float(i)*1.047;edge+=step(P.y-.9,texture(hm,(P.xz+vec2(cos(a),sin(a))*.45)/(2.*E)+.5).r);}edge/=6.;
 vec3 deep=mix(vec3(.01,.25,.20),vec3(.06,.46,.33),.45*vn(P.xz*.5+t*.03)+edge*.35);vec3 k=mix(deep,m,clamp(fr*1.35+.10,0.,.95));
 vec3 h=normalize(sun+v);k+=vec3(1.,.93,.75)*pow(max(dot(n,h),0.),420.)*1.6;
 // a skin of duckweed in the corners
 float w=smoothstep(.56,.70,fbm(P.xz*.8+g*3.+vec2(t*.01,3.))+edge*.26-.17);k=mix(k,mix(vec3(.30,.50,.16),vec3(.47,.64,.22),vn(P.xz*26.)),w*.88*smoothstep(.30,.48,vn(P.xz*17.+g*6.)+w*.3));o=vec4(k,1);}`;

// ---------------------------------------------------------------- run
let gl, prog = {}, geo, vao, depth, shadowTex, shadowFB, mirTex, mirFB, mirDepth, hmTex, W = 0, Hh = 0, q = 1, portrait = null;
const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k.replace('[0]', '')] = gl.getUniformLocation(p, k); } return { p, u }; };
const SH = 2048, sections = [...document.querySelectorAll('[data-level]')], inner = host?.dataset.well || '';
const signsFor = P => inner ? (host.dataset.sign ? [[host.dataset.sign, -1, Math.min(30, (P ? 36 : 18.3) * .78 * host.clientWidth / host.clientHeight), P ? 5 : 6.5]] : []) : [[host.dataset.sign, -1, P ? 15.5 : 43, P ? 4.6 : 6], ...sections.map((s, i) => [s.dataset.level, i, P ? 6.5 : 11, P ? 1.25 : 1.75]).filter(s => s[0])];

function load() {
  geo = build(portrait, signsFor(portrait)); vao ??= gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, geo.data, gl.STATIC_DRAW);
  [[0, 3, 0], [1, 3, 12], [2, 4, 24], [3, 1, 40]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); });
  hmTex ??= gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, hmTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, geo.N, geo.N, 0, gl.RED, gl.FLOAT, geo.map); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); geo.data = geo.map = null; sunAt = null;
}
function start() {
  gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return false;
  prog.stone = make(VS, FS); prog.sky = make(SKYVS, SKYFS); prog.water = make(WVS, WFS); prog.shade = make(`#version 300 es\ninvariant gl_Position;layout(location=0)in vec3 p;uniform mat4 vp;void main(){gl_Position=vp*vec4(p,1);}`, `#version 300 es\nprecision mediump float;out vec4 o;void main(){o=vec4(1);}`);
  shadowTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SH, SH); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  shadowFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0); gl.drawBuffers([gl.NONE]);
  mirTex = gl.createTexture(); mirFB = gl.createFramebuffer(); mirDepth = gl.createRenderbuffer(); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); return true;
}
let MW = 0, MH = 0;
function size() {
  const w = host.clientWidth, h = host.clientHeight, P = w / h < .8; if (P !== portrait) { portrait = P; load(); }
  const r = Math.min(devicePixelRatio || 1, 1.75) * q; W = Math.max(2, Math.round(w * r)); Hh = Math.max(2, Math.round(h * r)); canvas.width = W; canvas.height = Hh; MW = Math.max(2, W >> 1); MH = Math.max(2, Hh >> 1);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, mirTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, MW, MH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindRenderbuffer(gl.RENDERBUFFER, mirDepth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, MW, MH); gl.bindFramebuffer(gl.FRAMEBUFFER, mirFB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mirTex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, mirDepth); keys = stops(); dirty = true;
}

// ---- where to stand for each part of the page
let keys = [];
const seed = [...document.title].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) >>> 0, 7);
function stops() {
  if (inner) { if (inner === 'rim') return [{ at: 0, e: [2.5, portrait ? 6 : 4.6, portrait ? 8 : 6], t: [0, portrait ? -4 : -1.2, -22], f: portrait ? 62 : 34, s: .2 }]; const i = seed % 5, y = terrace(i + .3).y; return [{ at: 0, e: [i % 2 ? 3.4 : -3.4, y + 2.4, terrace(i).z + 15], t: [i % 2 ? -5 : 5, y - 2.1, terrace(i).z], f: portrait ? 64 : 34, s: (seed % 7) / 7 }]; }
  const P = portrait, vh = innerHeight, k = [{ at: 0, e: [0, P ? 12.5 : 9.6, P ? 20 : 19.6], t: [0, P ? -7.6 : -4.4, P ? -11 : -11], f: P ? 70 : 59, s: 0 }];
  sections.forEach((el, i) => { const r = el.getBoundingClientRect(), at = Math.max(1, r.bottom + scrollY - vh), side = el.dataset.side === 'right' ? -1 : 1;
    if (!el.dataset.level) { k.push({ at, e: [0, WATER + 2.1, 12], t: [0, WATER + (P ? 2.6 : 4.4), -8], f: P ? 82 : 62, s: 1 }); return; }
    const T = terrace(i), big = el.querySelector('.slab').offsetHeight > vh * .36 ? 1.55 : 1; k.push({ at, e: [side * (P ? 0 : -1.9 * big), T.y + (P ? 2.6 : 1.9), T.z + (P ? 13.6 : 12.8)], t: [side * (P ? 0 : -2.7 * big), /* a tall card needs the lettering further over */ T.y - (P ? 2.9 : .75), T.z], f: P ? 60 : 47, s: (i + 1) / 7.4 }); });
  return k;
}
function pose(y) {
  let i = 0; while (i < keys.length - 2 && y > keys[i + 1].at) i++; const a = keys[i], b = keys[i + 1] || a, k = b === a ? 0 : ease(clamp((y - a.at) / (b.at - a.at), 0, 1)); const m = (p, r) => p.map((v, j) => mix(v, r[j], k)); return { e: m(a.e, b.e), t: m(a.t, b.t), f: mix(a.f, b.f, k), s: mix(a.s, b.s, k) };
}

let cam = null, lean = [0, 0], leanTo = [0, 0], sunAt = null, lv, dirty = true, visible = true, raf = 0, last = 0, slow = 0, heavy = 0, frames = 0, clock = 0, vpNow, eyeNow, wet = true; const drops = new Float32Array(48).fill(-99); let dn = 0;
const drop = (x, z, k = 1) => { drops.set([x, z, clock, k], dn * 4); dn = (dn + 1) % 12; };
function frame(now) {
  raf = 0; const dt = clamp((now - last) / 1000 || .016, 0, .05); const gap = now - last; last = now; heavy = gap > 90 && gap < 2000 ? heavy + 1 : 0; if (heavy > 3 && q > .6 && !still) { q = Math.max(.6, q * .78); heavy = 0; size(); } if (!still) clock += dt; const y = inner ? 0 : scrollY, want = pose(y);
  if (!cam || still) cam = want; else { const k = 1 - Math.exp(-dt * 6.5); for (const p of ['e', 't']) cam[p] = cam[p].map((v, i) => mix(v, want[p][i], k)); cam.f = mix(cam.f, want.f, k); cam.s = mix(cam.s, want.s, k); }
  lean = lean.map((v, i) => mix(v, leanTo[i], 1 - Math.exp(-dt * 4)));
  if (!still && clock - (frame.rain || 0) > 2.6) { frame.rain = clock; const a = Math.sin(clock * 12.9898) * 43758.5; const r = a - Math.floor(a); drop((r - .5) * 9, (Math.sin(a) * .5) * 9, .45); }
  if (frames > 20 && frames < 200 && !still) { slow += dt > .03 ? 1 : 0; if (frames % 45 === 0) { if (slow > 26 && q > .5) { q *= .75; size(); } slow = 0; } } render(); frames++;
  const far = Math.max(...cam.e.map((v, i) => Math.abs(v - want.e[i])), ...lean.map((v, i) => Math.abs(v - leanTo[i]))) > .002; if (dirty || !still && (wet || far)) loop(); dirty = false;
}
const loop = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };

function stone(vp, eye, clip, near) {
  const { p, u } = prog.stone; gl.useProgram(p); gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform1f(u.clip, clip); gl.uniform3fv(u.eye, eye); gl.uniform3fv(u.sun, sunAt); gl.uniformMatrix4fv(u.lv, false, lv); gl.uniform1i(u.sh, 0); gl.uniform1i(u.hm, 1); gl.uniform1f(u.E, geo.E); gl.uniform1f(u.water, WATER); gl.bindVertexArray(vao); const n = near ? geo.all : geo.main;
  if (clip < -50) { const d = prog.shade; gl.useProgram(d.p); gl.uniformMatrix4fv(d.u.vp, false, vp); gl.colorMask(false, false, false, false); gl.drawArrays(gl.TRIANGLES, 0, n); gl.colorMask(true, true, true, true); gl.useProgram(p); gl.depthFunc(gl.LEQUAL); } // depth first, so hidden stone is never shaded
  gl.drawArrays(gl.TRIANGLES, 0, n); gl.depthFunc(gl.LESS);
}
function sky(e, t, f, as) { const z = norm(t.map((v, i) => v - e[i])), x = norm(cross(z, [0, 1, 0])), y = cross(x, z), h = Math.tan(f / 2), { p, u } = prog.sky; gl.useProgram(p); gl.uniform3fv(u.D, z); gl.uniform3fv(u.R, x); gl.uniform3fv(u.U, y); gl.uniform2f(u.t, h * as, h); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); }
function render() {
  // the sun crosses from right to left as you go down
  const sx = mix(.66, -.56, clamp(cam.s, 0, 1)), dir = norm([sx, .92, .44]);
  if (!sunAt || Math.abs(sunAt[0] - dir[0]) > .0012) { sunAt = dir; const c = [0, -8, -4]; lv = mul(ortho(33, 1, 130), look(c.map((v, i) => v + dir[i] * 62), c)); gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFB); gl.viewport(0, 0, SH, SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); gl.useProgram(prog.shade.p); gl.uniformMatrix4fv(prog.shade.u.vp, false, lv); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, geo.all); gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.CULL_FACE); }
  const as = W / Hh, f = cam.f * Math.PI / 180, e = [cam.e[0] + lean[0] * 1.5, cam.e[1] - lean[1] * .8, cam.e[2]], t = [cam.t[0] - lean[0] * .5, cam.t[1], cam.t[2]], pr = persp(f, as, .3, 900), vp = mul(pr, look(e, t)); vpNow = vp; eyeNow = e;
  // is any of the pool in view?
  const R = FOOT + 1.2, corner = (x, z) => { const w = vp[3] * x + vp[7] * WATER + vp[11] * z + vp[15]; return [(vp[0] * x + vp[4] * WATER + vp[8] * z + vp[12]) / w, (vp[1] * x + vp[5] * WATER + vp[9] * z + vp[13]) / w, w]; };
  const pool = [corner(-R, -R - 3), corner(R, -R - 3), corner(-R, 0), corner(R, 0)]; wet = pool.some(p => p[2] < .5) || !pool.every(p => p[1] < -1.02);
  // mirror world for the water
  if (wet) {
  const m = p => [p[0], 2 * WATER - p[1], p[2]]; const V2 = mul(vp, new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * WATER, 0, 1]));
  gl.bindFramebuffer(gl.FRAMEBUFFER, mirFB); gl.viewport(0, 0, MW, MH); gl.clear(gl.DEPTH_BUFFER_BIT); { const z = norm(t.map((v, i) => v - e[i])), x = norm(cross(z, [0, 1, 0])), yy = cross(x, z), h = Math.tan(f / 2), { p, u } = prog.sky, r = v => [v[0], -v[1], v[2]]; gl.useProgram(p); gl.uniform3fv(u.D, r(z)); gl.uniform3fv(u.R, r(x)); gl.uniform3fv(u.U, r(yy)); gl.uniform2f(u.t, h * as, h); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); }
  gl.frontFace(gl.CW); stone(V2, m(e), WATER, false); gl.frontFace(gl.CCW); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh); gl.clear(gl.DEPTH_BUFFER_BIT); sky(e, t, f, as); stone(vp, e, -99, e[1] > -4);
  if (wet) { const { p, u } = prog.water; gl.useProgram(p); gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform1f(u.y, WATER); gl.uniform1f(u.s, 24); gl.uniform3fv(u.eye, e); gl.uniform3fv(u.sun, sunAt); gl.uniform1i(u.mir, 2); gl.uniform1i(u.hm, 1); gl.uniform2f(u.res, W, Hh); gl.uniform1f(u.t, clock); gl.uniform1f(u.E, geo.E); gl.uniform4fv(u.dr, drops); gl.drawArrays(gl.TRIANGLES, 0, 6); }
}
// where a point on the screen meets the water
function onWater(x, y) {
  const r = host.getBoundingClientRect(), nx = (x - r.left) / r.width * 2 - 1, ny = 1 - (y - r.top) / r.height * 2, e = eyeNow, t = [cam.t[0] - lean[0] * .5, cam.t[1], cam.t[2]], z = norm(t.map((v, i) => v - e[i])), X = norm(cross(z, [0, 1, 0])), Y = cross(X, z), h = Math.tan(cam.f * Math.PI / 360), d = z.map((v, i) => v + X[i] * nx * h * W / Hh + Y[i] * ny * h);
  if (d[1] >= 0) return null; const k = (WATER - e[1]) / d[1], p = [e[0] + d[0] * k, e[2] + d[2] * k]; return Math.abs(p[0]) < FOOT + 1.2 && p[1] > -FOOT - 4 && p[1] < FOOT + 2 ? p : null;
}
if (host) try {
  if (start()) {
    canvas.setAttribute('aria-hidden', 'true'); host.append(canvas); root.classList.add('well'); size(); frame(performance.now());
    let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (Math.abs(host.clientWidth * Math.min(devicePixelRatio, 1.75) * q - W) > 2 || Math.abs(host.clientHeight * Math.min(devicePixelRatio, 1.75) * q - Hh) > 120) size(); else keys = stops(); dirty = true; loop(); }, 140); });
    addEventListener('load', () => { keys = stops(); dirty = true; loop(); }); addEventListener('scroll', () => { dirty = true; loop(); }, { passive: true }); document.addEventListener('visibilitychange', loop);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); }).observe(host);
    let lp = null; addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !still) { leanTo = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; loop(); } if (still) return; const p = onWater(e.clientX, e.clientY); if (p && (!lp || Math.hypot(p[0] - lp[0], p[1] - lp[1]) > .5)) { drop(p[0], p[1], .5); lp = p; } }, { passive: true });
    addEventListener('pointerdown', e => { if (e.target.closest('a, button, .slab')) return; const p = onWater(e.clientX, e.clientY); if (p) drop(p[0], p[1], 1.5); }, { passive: true });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('well'); canvas.remove(); });
    window.__well = { state: () => ({ cam, drops: [...drops].filter((v, i) => i % 4 === 3 && v > 0).length, q, W, Hh, verts: geo.all }), onWater, ready: true };
  } else { root.classList.add('dry'); root.classList.remove('well'); }
} catch (e) { canvas.remove(); root.classList.add('dry'); root.classList.remove('well'); if (gl) console.error(e); }
