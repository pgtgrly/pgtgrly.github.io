/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every domino in the hall: where each one stands and when its turn comes, kept in textures, and drawn a neighbourhood at a time.
import { gl, Program, buffer, layout, numbers, dot } from './gpu.js';
import { LIGHT, GLEAM } from './hall/room.js';
import { H, W, D, PITCH, FAR, ENDS, table, filled } from './topple.js';

const ROW = 512; // so many dominoes in a line of the textures
const CELL = 0.7; // the size of a neighbourhood, in metres
const QUIET = [1e9, 1e9, -1, 0]; // nobody has touched this one
export const SPLIT = 0.0028; // a domino is two plates pressed together: this much of the front one, the rest is the back one

/* One domino with its edges taken off. After it three sides of a plain box, for the ones far away: nobody ever sees more than three,
   so the shader turns them to where they are looked at from */
function shape() {
  const at = [];
  const corner = [W / 2, H / 2, D / 2];
  const face = (list, n) => {
    const [a, b, c] = list;
    const u = b.map((v, i) => v - a[i]);
    const w = c.map((v, i) => v - a[i]);
    const out =
      u[0] * (w[1] * n[2] - w[2] * n[1]) +
        u[1] * (w[2] * n[0] - w[0] * n[2]) +
        u[2] * (w[0] * n[1] - w[1] * n[0]) <
      0;
    const l = out ? [...list].reverse() : list;
    for (let i = 1; i < l.length - 1; i++)
      for (const q of [l[0], l[i], l[i + 1]]) at.push(q[0], q[1] + H / 2, q[2], ...n);
  };
  const plain = (axis) => {
    const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const p = [...corner];
      p[u] *= a;
      p[v] *= b;
      at.push(p[0], p[1] + H / 2, p[2], ...[0, 1, 2].map((i) => +(i === axis)));
    }
  };
  const body = (cut) => {
    const q = (axis, sign, a, b) => {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      const p = [0, 0, 0];
      p[axis] = sign * corner[axis];
      p[u] = a * (corner[u] - cut);
      p[v] = b * (corner[v] - cut);
      return p;
    };
    for (let axis = 0; axis < 3; axis++)
      for (const s of [-1, 1]) {
        const n = [0, 0, 0];
        n[axis] = s;
        face([q(axis, s, -1, -1), q(axis, s, 1, -1), q(axis, s, 1, 1), q(axis, s, -1, 1)], n);
      }
    const r = Math.SQRT1_2;
    for (let axis = 0; axis < 3; axis++) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          const n = [0, 0, 0];
          n[u] = a * r;
          n[v] = b * r;
          const p = (along, high) => {
            const o = [0, 0, 0];
            o[axis] = along * (corner[axis] - cut);
            o[u] = a * (corner[u] - (high ? 0 : cut));
            o[v] = b * (corner[v] - (high ? cut : 0));
            return o;
          };
          face([p(-1, 0), p(1, 0), p(1, 1), p(-1, 1)], n);
        }
    }
    const t = 1 / Math.sqrt(3);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        for (const c of [-1, 1]) {
          const s = [a, b, c];
          const p = (k) => corner.map((v, i) => s[i] * (v - (i === k ? 0 : cut)));
          face([p(0), p(1), p(2)], [a * t, b * t, c * t]);
        }
  };
  body(0.0007);
  const near = at.length / 6;
  for (let axis = 0; axis < 3; axis++) plain(axis);
  const far = [0, 4, 8].flatMap((i) => [0, 1, 2, 0, 2, 3].map((k) => near + i + k));
  return { data: new Float32Array(at), near, far: new Uint16Array(far) };
}

/* Where a corner of a domino is, for the wave at uWave. Everything that draws them uses these lines */
const STAND = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
uniform mat4 uAll; uniform sampler2D uPlace,uWhen,uLean; uniform int uBase,uFew; uniform float uWave; uniform vec4 uToward; // the eye, or with a last number of 0 the way to the sun
vec3 P,N; // the corner, once it is known which three sides are looked at
const float W=${W},H=${H},D=${D},PITCH=${PITCH};
struct Tile { vec3 p,n; vec4 when; float lean; ivec2 cell; };
void choose(vec3 at,vec3 x,vec3 y,vec3 z){ P=aP; N=aN; if(uFew==0)return; vec3 d=uToward.w>0.?uToward.xyz-at:uToward.xyz,s=vec3(dot(d,x)<0.?-1.:1.,dot(d,y)<0.?-1.:1.,dot(d,z)<0.?-1.:1.); P=(aP-vec3(0.,H*.5,0.))*s+vec3(0.,H*.5,0.); N=aN*s; }
#ifdef FLY
// these fall further than their own height: a throw, turning over on the way, and one small bounce
uniform sampler2D uLand;
Tile stand(){ Tile t; int i=gl_InstanceID+uBase; t.cell=ivec2(i%${ROW},i/${ROW}); vec4 q=texelFetch(uPlace,t.cell,0),k=texelFetch(uWhen,t.cell,0),l=texelFetch(uLand,t.cell,0); t.when=k;
  float s=max(0.,(uWave-k.x)/32.),y=q.y+H*.5,down=max(y-l.y,0.),T=sqrt(down/4.9)+.07,a=min(s/T,1.),b=clamp((s-T)/.14,0.,1.); t.lean=a*1.5;
  vec3 c=vec3(mix(q.xz,l.xz,a*(.35+.65*a)),y-down*a*a+.07*down*b*(1.-b)).xzy; float e=(1.5708+3.1416*k.y)*a+.16*(k.z-.5)*a,h=q.w+l.w*a+(k.z-.5)*.02,u=cos(e),v=sin(e),f=cos(h),g=sin(h); choose(c,vec3(f,0.,-g),vec3(v*g,u,v*f),vec3(u*g,-v,u*f));
  vec3 r=P-vec3(0.,H*.5,0.); r=vec3(r.x,r.y*u-r.z*v,r.y*v+r.z*u); vec3 n=vec3(N.x,N.y*u-N.z*v,N.y*v+N.z*u); t.p=c+vec3(r.x*f+r.z*g,r.y,r.z*f-r.x*g); t.n=vec3(n.x*f+n.z*g,n.y,n.z*f-n.x*g); return t; }
#else
// uLive: a run of its own, started by hand. When this one goes, when it stands up again, how many come after it (or -1), how far it is lifted off the floor
uniform sampler2D uLive; uniform float uClock;
Tile stand(){ Tile t; int i=gl_InstanceID+uBase; t.cell=ivec2(i%${ROW},i/${ROW}); vec4 q=texelFetch(uPlace,t.cell,0),l=texelFetch(uLive,t.cell,0); t.when=texelFetch(uWhen,t.cell,0); vec4 k=t.when; if(l.z>=0.)k.y=l.z;
  float s=max(uWave-k.x,min(uClock-l.x,l.y-uClock)); q.y+=l.w; t.lean=s<=0.?0.:textureLod(uLean,vec2((min(s,${FAR}.)*${(table.w - 1) / FAR}+.5)/${table.w}.,(min(k.y,${ENDS}.)+.5)/${table.h}.),0.).r;
  float c=cos(t.lean),z=sin(t.lean),down=min(t.lean,1.3)/1.3,h=q.w+(k.z-.5)*(.03+.05*down),e=cos(h),f=sin(h); choose(q.xyz+vec3(z*f,c,z*e)*H*.5,vec3(e,0.,-f),vec3(z*f,c,z*e),vec3(c*f,-z,c*e)); vec3 a=P; a.z-=D*.5; vec3 b=vec3(a.x+(fract(k.z*7.13)-.5)*.0011,a.y*c-a.z*z,a.y*z+a.z*c+D*.5+(fract(k.z*3.7)-.5)*.0009),n=vec3(N.x,N.y*c-N.z*z,N.y*z+N.z*c);
  t.p=vec3(b.x*e+b.z*f,b.y,b.z*e-b.x*f)+q.xyz; t.n=vec3(n.x*e+n.z*f,n.y,n.z*e-n.x*f); return t; }
#endif
`;
/* how much of the sun gets through to a place */
export const SHADE = `
uniform highp sampler2DShadow uShade; uniform mat4 uSunAll; uniform vec3 uGrain;
float shade(vec3 p,vec3 n,float turn){ vec4 q=uSunAll*vec4(p+n*uGrain.x,1.); vec3 c=q.xyz*.5+.5; vec2 m=min(c.xy,1.-c.xy); float in_=smoothstep(0.,.03,min(m.x,m.y)); if(in_<=0.)return 1.;
  c.z-=uGrain.y; float a=0.; vec2 e=vec2(uGrain.z); a+=texture(uShade,c+vec3(-.6*e.x,-.3*e.y,0.)); a+=texture(uShade,c+vec3(.3*e.x,-.7*e.y,0.)); a+=texture(uShade,c+vec3(.6*e.x,.35*e.y,0.)); a+=texture(uShade,c+vec3(-.35*e.x,.6*e.y,0.)); return mix(1.,a*.25,in_); }
`;
const SEEN =
  `
#ifdef FLY
in vec2 vS; uniform sampler2D uPaint;
#endif
in vec3 vP,vN,vL; flat in vec3 vA,vB; flat in vec4 vK; out vec4 o; uniform vec3 uEye; uniform float uPlain;
const float W=${W},H=${H},D=${D},PITCH=${PITCH},GAP=${PITCH - D};` +
  LIGHT +
  GLEAM +
  SHADE +
  `
void main(){ vec3 n=normalize(vN),v=vP-uEye; float far=length(v); v/=far; float lean=vK.x,dense=vK.y,seed=vK.z,up=1.-min(lean/1.2,1.);
  // two plates of plastic, and the fine line where they meet
  float z=D*.5-vL.z,w=max(fwidth(vL.z),1e-6),k=smoothstep(-w*.5,w*.5,z-${SPLIT}),join=(1.-smoothstep(.00008,.00008+w,abs(z-${SPLIT})))*min(1.,.0003/w);
  vec3 l=abs(vL-vec3(0.,H*.5,0.))/vec3(W,H,D)*2.; float broad=step(max(l.x,l.y),l.z+.001),end=step(max(l.x,l.z),l.y+.001)*step(H*.5,vL.y),deep=max(H-vL.y,0.);
  // from far off the end of a domino is only a dot: let it be all of one colour, whichever side it belongs to
  k=mix(k,smoothstep(.12,.6,lean),end*smoothstep(.7,2.,far)); k*=mix(1.,smoothstep(.03,.3,lean),vK.w); vec3 A=vA;
#ifdef FLY
  if(vS.x>=0.)A=pow(texture(uPaint,vS).rgb,vec3(2.2));
#endif
  vec3 c=mix(A,vB,k); c*=1.-.45*join;
  c*=.95+.1*fract(seed*5.3);
  // what the neighbours leave of the light: standing they shut each other in, lying down only the lower end is covered
  float g=mix(.0042,GAP,broad),a=1.-deep/sqrt(deep*deep+g*g); a=mix(a,1.,end); a=mix(1.,.10+.90*a,dense);
  float lower=smoothstep(.0175,.0205,vL.y)*(1.-.55*exp(-max(vL.y-.0195,0.)/.006)),b=mix(lower,mix(.55,1.,clamp(vL.z/D+.5,0.,1.)*0.+.8),end); b=mix(b,.35,1.-max(broad,end)); b=mix(1.,b,min(1.,dense+.55)); a=mix(b,a,up);
  float foot=1.-.5*exp(-max(vP.y,0.)/.004); a*=foot;
  float sun=max(dot(n,SUN),0.)*sunny(vP); if(sun>0.)sun*=shade(vP,n,seed);
  vec3 e=daylight(vP,n)*a+SUNRAD*sun; vec3 d=c*e/3.1416; 
  d+=c*c*(daylight(vP,vec3(0,1,0))*.03*a+SUNRAD*sunny(vP)*.012*a); // a little light goes through the plastic
  // shine, and what handling leaves on plastic: fine scratches, a little dust
  float near=1.-smoothstep(.35,1.1,far),wear=0.; if(near>0.){ vec2 q=broad>.5?vL.xy:end>.5?vL.xz:vL.zy; q+=seed*7.; wear=near*(.55*soft(q*vec2(900.,140.))+.45*soft(q*vec2(210.,1300.)+9.)-.5);
    float dust=step(.9988,hash(floor(q*3000.)))*near*(.25+.75*max(n.y,0.)); d+=dust*e*.035; n=normalize(n+near*.012*vec3(soft(q*260.)-.5,soft(q*260.+31.)-.5,soft(q*260.+57.)-.5)); }
  vec3 r=reflect(v,n); float cs=clamp(dot(-v,n),0.,1.),F=.042+.958*pow(1.-cs,5.); float rough=.15+.08*fract(seed*11.)+.16*wear; F*=(1.-.45*rough)*mix(1.,.5,end);
  vec3 s=gleam(vP,r,rough*1.3)*mix(a,1.,.15)*smoothstep(-.35,.25,r.y+a*.4)*mix(1.,.22,dense*(1.-up)*broad*step(0.,-n.z)); // lying in a field, each one looks into the raised end of the one behind
  vec3 h=normalize(SUN-v); float nh=max(dot(n,h),0.),a2=rough*rough*rough*rough*3.+.0006; s+=SUNRAD*sun*a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.))*.25;
  o=vec4(d*(1.-F)+s*F,uPlain>.5?1.:far); }`;

export class Tiles {
  /* list: { x, y, z, turn, when, ends, dense, front: [r, g, b], back: [r, g, b] } as columns of numbers */
  constructor(set, { paint = null } = {}) {
    this.count = set.n;
    this.paint = paint;
    const kind = paint ? '#define FLY\n' : '';
    const mesh = shape();
    this.near = mesh.near;
    this.far = mesh.far.length;
    const b = buffer(mesh.data);
    this.shape = layout([
      [0, b, 3, gl.FLOAT, false, 24, 0],
      [1, b, 3, gl.FLOAT, false, 24, 12],
    ]);
    gl.bindVertexArray(this.shape);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.far, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    this.lean = numbers(filled(), table.w, table.h, { size: 1, smooth: true, half: true });
    this.seen = new Program(
      kind +
        STAND +
        `uniform sampler2D uFrontC,uBackC; out vec3 vP,vN,vL; flat out vec3 vA,vB; flat out vec4 vK;
#ifdef FLY
uniform sampler2D uSkin; out vec2 vS;
#endif
void main(){ Tile t=stand();
#ifdef FLY
  vec4 k=texelFetch(uSkin,t.cell,0); vS=k.x<0.?vec2(-1.):k.xy+vec2(P.x/W+.5,-P.y/H)*k.zw;
#endif
  vP=t.p; vN=t.n; vL=P; vA=pow(texelFetch(uFrontC,t.cell,0).rgb,vec3(2.2)); vB=pow(texelFetch(uBackC,t.cell,0).rgb,vec3(2.2)); vK=vec4(t.lean,abs(t.when.w),t.when.z,step(t.when.w,0.)); gl_Position=uAll*vec4(vP,1.); }`,
      kind + SEEN,
    );
    this.dark = new Program(
      kind + STAND + `void main(){ gl_Position=uAll*vec4(stand().p,1.); }`,
      `void main(){}`,
    );
    this.#lay(set);
  }
  // neighbours next to each other in memory, so that a part of the hall is one stretch of the list, and what is nearer to the usual eye comes first
  #lay({ n, at, when, front, back, land, skin }) {
    const key = new Int32Array(n);
    for (let i = 0; i < n; i++)
      key[i] = Math.floor(at[i * 4] / CELL + 40) * 256 + Math.floor(200 - at[i * 4 + 2] / CELL);
    const order = Uint32Array.from({ length: n }, (_, i) => i).sort((a, b) => key[a] - key[b] || a - b);
    this.order = order;
    const rows = Math.ceil(n / ROW);
    const [P, Q] = [new Float32Array(ROW * rows * 4), new Float32Array(ROW * rows * 4)];
    const [A, B] = [new Uint8Array(ROW * rows * 4), new Uint8Array(ROW * rows * 4)];
    const [L, S] = [new Float32Array(ROW * rows * 4), new Float32Array(ROW * rows * 4)];
    if (!this.paint) for (let i = 0; i < L.length; i += 4) L.set(QUIET, i);
    this.slot = new Int32Array(n); // where each stone of the list is kept
    this.parts = [];
    let part = null;
    order.forEach((i, j) => {
      P.set(at.subarray(i * 4, i * 4 + 4), j * 4);
      Q.set(when.subarray(i * 4, i * 4 + 4), j * 4);
      A.set(front.subarray(i * 3, i * 3 + 3), j * 4);
      B.set(back.subarray(i * 3, i * 3 + 3), j * 4);
      if (this.paint) {
        L.set(land.subarray(i * 4, i * 4 + 4), j * 4);
        S.set(skin.subarray(i * 4, i * 4 + 4), j * 4);
      }
      this.slot[i] = j;
      const [x, y, z] = at.subarray(i * 4, i * 4 + 3);
      if (!part || part.key !== key[i])
        this.parts.push((part = { key: key[i], from: j, n: 0, lo: [9e9, 9e9, 9e9], hi: [-9e9, -9e9, -9e9] }));
      part.n++;
      [x, y, z].forEach((v, k) => {
        const room = this.paint ? 0.75 : 0.05;
        part.lo[k] = Math.min(part.lo[k], v - room);
        part.hi[k] = Math.max(part.hi[k], v + room);
      });
    });
    this.maps = {
      uPlace: numbers(P, ROW, rows),
      uWhen: numbers(Q, ROW, rows),
      uFrontC: numbers(A, ROW, rows),
      uBackC: numbers(B, ROW, rows),
      uLean: this.lean,
      ...(this.paint
        ? { uLand: numbers(L, ROW, rows), uSkin: numbers(S, ROW, rows), uPaint: this.paint }
        : { uLive: numbers(L, ROW, rows) }),
    };
    this.live = L;
    this.colours = { uFrontC: A, uBackC: B };
  }
  /* a run started by hand: change(slot) gives [when it goes, when it stands up again, how many come after it, how high it is held], or nothing */
  stir(list, change) {
    for (const i of list) this.live.set(change(i) ?? QUIET, i * 4);
    this.#send(this.maps.uLive, this.live, list, gl.FLOAT);
  }
  /* other colours on one side: `side` is uFrontC or uBackC */
  dye(side, list, colour) {
    const all = this.colours[side];
    for (const i of list) all.set(colour(i), i * 4);
    this.#send(this.maps[side], all, list, gl.UNSIGNED_BYTE);
  }
  #send(texture, all, list, type) {
    let [from, to] = [Infinity, 0];
    for (const i of list) {
      from = Math.min(from, i);
      to = Math.max(to, i);
    }
    if (from > to) return;
    [from, to] = [Math.floor(from / ROW), Math.floor(to / ROW) + 1];
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      from,
      ROW,
      to - from,
      gl.RGBA,
      type,
      all.subarray(from * ROW * 4, to * ROW * 4),
    );
  }
  #each(program, all, eye, close) {
    const row = (i) => [all[i], all[4 + i], all[8 + i], all[12 + i]];
    const last = row(3);
    const planes = [0, 1].flatMap((i) => [
      last.map((v, k) => v + row(i)[k]),
      last.map((v, k) => v - row(i)[k]),
    ]);
    const inside = ({ lo, hi }) =>
      planes.every(
        (p) =>
          p[3] +
            p[0] * (p[0] > 0 ? hi : lo)[0] +
            p[1] * (p[1] > 0 ? hi : lo)[1] +
            p[2] * (p[2] > 0 ? hi : lo)[2] >
          0,
      );
    const near = ({ lo, hi }) =>
      close > 0 && Math.hypot(...[0, 1, 2].map((k) => Math.max(lo[k] - eye[k], 0, eye[k] - hi[k]))) < close;
    gl.bindVertexArray(this.shape);
    const { uBase, uFew } = program.places;
    const culls = gl.isEnabled(gl.CULL_FACE);
    this.drawn = 0;
    let run = null;
    const send = () => {
      if (!run) return;
      gl.uniform1i(uBase.at, run.from);
      gl.uniform1i(uFew.at, run.near ? 0 : 1);
      if (run.near) {
        if (culls) gl.enable(gl.CULL_FACE);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, this.near, run.n);
      } else {
        gl.disable(gl.CULL_FACE);
        gl.drawElementsInstanced(gl.TRIANGLES, this.far, gl.UNSIGNED_SHORT, 0, run.n);
      }
      this.drawn += run.n;
    };
    // what lies next to each other in the list goes in one stretch
    for (const p of this.parts) {
      if (!inside(p)) continue;
      const fine = near(p);
      if (run && run.near === fine && run.from + run.n === p.from) run.n += p.n;
      else {
        send();
        run = { from: p.from, n: p.n, near: fine };
      }
    }
    send();
    if (culls) gl.enable(gl.CULL_FACE);
  }
  draw(values, close = 2.4) {
    this.seen.use({ ...values, ...this.maps });
    this.#each(this.seen, values.uAll, values.uEye, close);
  }
  cast(values) {
    this.dark.use({ ...values, ...this.maps });
    this.#each(this.dark, values.uAll, null, 0);
  }
}
export { dot };
