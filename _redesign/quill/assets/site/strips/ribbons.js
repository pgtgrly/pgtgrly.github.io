/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ribbons: strips that run along a line instead of rolling up. The outline of a letter is one, and so is the one that runs down the page.
// What has not been laid yet is still on the roll, and the roll travels along the line and gets smaller.
import { gl, Program, buffer, layout, numbers } from '../gpu.js';
import { LIGHT } from './light.js';
import { PAPER } from './paper.js';
import { colour } from './coils.js';

const WIDE = 1024;
const MOST = 9000; // the longest ribbon, in pieces
const INKS = 8; // the most sheets one ribbon can be glued together from
const LINE = `
uniform highp sampler2D uLine; uniform ivec2 uPart; uniform float uGap,uFront,uBack,uThick,uSide,uInks[${INKS}],uEnds[${INKS}]; uniform vec4 uForm,uPose; uniform vec2 uPivot;
vec2 dot_(int i){ i=clamp(i,0,uPart.y-1)+uPart.x; return texelFetch(uLine,ivec2(i%${WIDE},i/${WIDE}),0).xy; }
vec2 along(float l){ float i=l/uGap; int k=int(floor(i)); return mix(dot_(k),dot_(k+1),i-float(k)); }
vec3 ink(float v){ return pow(vec3(mod(floor(v/65536.),256.),mod(floor(v/256.),256.),mod(v,256.))/255.,vec3(2.2)); }
vec3 dyed(float l){ int i=0; for(int k=0;k<${INKS - 1};k++)if(l>uEnds[k])i=k+1; return ink(uInks[i]); }
// moved by (x, y), and turned about uPivot
vec2 posed(vec2 p){ float c=cos(uPose.w),s=sin(uPose.w); p-=uPivot; return vec2(p.x*c-p.y*s,p.x*s+p.y*c)+uPivot+uPose.xy; }
// from uBack to uFront it lies on its line; the rest is on the roll that stands there
vec2 run(float l,out float gap){ gap=uForm.z; l=max(l,uBack); if(l<=uFront)return along(l); float all=float(uPart.y-1)*uGap,rest=max(all-uFront,.01),k=1.16*uThick,big=sqrt(rest*k/3.1416+9.); vec2 p=along(uFront),d=normalize(along(uFront+uGap)-along(uFront-uGap)+vec2(1e-5,0.)),n=vec2(-d.y,d.x)*uSide;
  float left=max(all-l,0.),r=sqrt(left*k/3.1416+9.),a=6.2832*(big-r)/k; gap=.8; return p+n*big+(-n*cos(a)+d*sin(a))*r; }
`;
const STAND =
  LINE +
  `uniform mat4 uAll; ${PAPER.out.replace(/vec3 ink[\s\S]*?\n/, '')}
void main(){ int cut=gl_VertexID/6,c=gl_VertexID%6; float l=float(cut)*uGap,g,h; vec2 p=posed(run(l,g)),p2=posed(run(l+.6,h)),t=normalize(p2-p+vec2(1e-6,0.)),n=vec2(-t.y,t.x); int face=c/2; float up=face==1?1.:float(c%2),side=face==0?1.:face==2?-1.:float(c%2)*2.-1.; if(face==2)up=1.-up;
  vP=vec3(p+n*side*uThick*.5,uForm.x+uPose.z+up*uForm.y); vN=vec3(n*side,0.); vAcross=float(c%2)*2.-1.; vFace=face==1?1.:0.; vHigh=vec3(up*uForm.y,uForm.y,uForm.x+uPose.z); vGap=side*uForm.w>0.?g*3.:g; vAlong=vec2(l,1.); vC=dyed(l); vSeed=.37; gl_Position=uAll*vec4(vP,1.); }`;
const THIN =
  LINE +
  `uniform mat4 uAll; uniform float uFlat; flat out vec3 vC; void main(){ int cut=gl_VertexID/2,c=gl_VertexID%2; float g,l=float(cut)*uGap; vec2 p=posed(run(l,g)); vC=dyed(l); if(uFlat>0.){ vec2 t=normalize(posed(run(l+.6,g))-p+vec2(1e-6,0.)); p+=vec2(-t.y,t.x)*(float(c)-.5)*uFlat; } gl_Position=uAll*vec4(p,uFlat>0.?0.:uForm.x+uPose.z+float(c)*uForm.y,1.); }`;

let [seen, thin, full, low] = [null, null, null, null];
export function programs(looks) {
  seen = new Program(STAND, `#define LOOKS ${looks}\n` + LIGHT + PAPER.seen);
  thin = new Program(THIN, `flat in vec3 vC; out vec4 o; void main(){ o=vec4(vC,1.); }`);
  const [a, b] = [new Uint32Array(MOST * 18), new Uint32Array(MOST * 6)];
  for (let i = 0; i < MOST; i++) {
    const [p, q] = [i * 6, i * 6 + 6];
    [0, 2, 4].forEach((f, k) =>
      a.set([p + f, q + f, p + f + 1, p + f + 1, q + f, q + f + 1], i * 18 + k * 6),
    );
    b.set([i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3], i * 6);
  }
  full = layout([], buffer(a, gl.ELEMENT_ARRAY_BUFFER));
  low = layout([], buffer(b, gl.ELEMENT_ARRAY_BUFFER));
}
const REST = { z: 0, h: 16, gap: 5, side: 1, open: 0, front: 1e9, back: -1, hidden: false };
/* list: { points: [[x, y]…] evenly spaced, h, z, a: colour, inks: [[colour, as far as]…] instead of one, gap: how near its neighbour stands, side: on which side the roll is }.
   What it gives back has the same order; front, back, pose [x, y, up, turn], pivot and hidden may be changed at any time */
export class Ribbons {
  constructor(list, gap) {
    this.gap = gap;
    let n = 0;
    this.list = list.map((r) => {
      const inks = r.inks ?? [[r.a, 1e9]];
      const o = { ...REST, pose: [0, 0, 0, 0], pivot: [0, 0], ...r, from: n, n: r.points.length };
      o.long = (o.n - 1) * gap;
      o.colours = Array.from({ length: INKS }, (_, i) => colour(inks[Math.min(i, inks.length - 1)][0]));
      o.ends = Array.from({ length: INKS }, (_, i) => inks[i]?.[1] ?? 1e9);
      n += o.n;
      return o;
    });
    const rows = Math.max(1, Math.ceil(n / WIDE));
    const all = new Float32Array(WIDE * rows * 2);
    for (const r of this.list) r.points.forEach((p, i) => all.set(p, (r.from + i) * 2));
    this.map = numbers(all, WIDE, rows, { size: 2 });
  }
}
export function drawRibbons(sets, values, kind = 'full') {
  const p = kind === 'full' ? seen : thin;
  p.use(values);
  gl.bindVertexArray(kind === 'full' ? full : low);
  for (const s of sets)
    for (const r of s.list) {
      if (r.front <= 0 || r.hidden) continue;
      p.use({
        uLine: s.map,
        uGap: s.gap,
        uPart: [r.from, r.n],
        uFront: Math.min(r.front, r.long),
        uBack: r.back,
        uSide: r.side,
        uForm: [r.z, r.h, r.gap, r.open],
        uPose: r.pose,
        uPivot: r.pivot,
        uInks: r.colours,
        uEnds: r.ends,
      });
      gl.drawElements(gl.TRIANGLES, Math.min(MOST, r.n - 1) * (kind === 'full' ? 18 : 6), gl.UNSIGNED_INT, 0);
    }
}
