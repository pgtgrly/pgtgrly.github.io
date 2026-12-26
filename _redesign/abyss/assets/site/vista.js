/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The far water behind the talks: a glow a long way off, thousands of small animals that are nothing but their own lights, and one very large one.
// They talk with light down here. Flash the lamp and the flash is passed from animal to animal, and then the large one says it back in the same rhythm.
import { mix, smooth, rng } from './kit/shape.js';
import { HEAD, LIT } from './deep.js';
import { sheets, giant } from './flesh.js';

const FAR = `uniform vec4 uMe, uFar; uniform float uOdd; vec3 bio(vec3 c){ return mix(c,vec3(c.b*1.25+c.r*.4,c.g*.30+c.r*.25,c.g*.42+c.r*.2),uOdd); }
vec3 murk(vec3 p){ float y=(p.y-uFar.x)/uFar.y; vec3 w=vec3(p.x*.0085,(p.y-uFar.x)*.0135,uT*.0022+.37); float a=fb(w), b=n3(w*2.9+vec3(a*.5,uT*.003,.2)).g, c=n3(w*vec3(5.,9.,5.)+a).r, f=exp(-y*y)*(.16+2.1*smoothstep(.34,.80,a+.18*b))*(.35+1.05*b)*(.72+.56*c); vec2 g=(p.xy-vec2(uFar.w,uFar.x+9.))/vec2(17.,9.5); f=f*.80+(.55+.75*a)*(.7+.6*b)*exp(-dot(g,g)); return bio(mix(vec3(.0010,.0078,.0400),vec3(.0014,.0300,.0560),smoothstep(.34,.90,a*.7+b*.4)))*f*uFar.z; }
vec3 back(vec3 p){ return uCam+(p-uCam)*(60./max(uCam.z-p.z,1.)); }
`;
const CALL = `uniform vec4 uCall[6], uPt; vec2 flat2(vec3 p){ return uCam.xy+(p.xy-uCam.xy)*10./max(uCam.z-p.z,1.); }
float heard(vec2 q,float far){ float s=0.; for(int i=0;i<6;i++){ float a=uT-uCall[i].z-far; if(uCall[i].w<=0.||a<0.||a>7.) continue; float d=distance(q,uCall[i].xy)-a*3.3; s+=exp(-d*d*(d>0.?7.:1.5))*exp(-a*.38)*uCall[i].w; } return s; }
`;
// the glow, on a sheet as far off as anything can be seen
const murkV =
    HEAD +
    'layout(location=0) in vec2 aP; out vec3 vF; void main(){ vec4 q=inverse(uVP)*vec4(aP,1.,1.); vF=q.xyz/q.w; gl_Position=vec4(aP,.99999,1.); }',
  murkF = HEAD + FAR + 'in vec3 vF; out vec4 o; void main(){ o=vec4(murk(vF),0.); }';
// small lives: most are one lamp, some a string of them, some the rim of a bell
const sparkV =
  HEAD +
  FAR +
  CALL +
  `layout(location=0) in vec2 aP; uniform vec4 uLens; out vec2 vQ; flat out vec4 vC; flat out vec4 vT;
void main(){ float i=float(gl_InstanceID); vec3 h=h3(i+3.), g=h3(i+.5), k=h3(i*1.7+9.); float sc=floor(h.x*15.), d; vec3 a=h3(sc*7.+2.), p;
  if(h.y<.60){ float u=g.x*2.-1., v=(g.z+k.x-1.); d=mix(16.,42.,a.z)+(g.y-.5)*7.; float z=d/20.; p=vec3((a.x-.5)*2.1*uMe.x*d+u*(1.4+3.4*a.y)*z,(a.y-.5)*.86*d+(sin(u*2.3+sc+uT*.10)*.75+v*1.05*(1.-u*u*.8))*z,0.); p.x+=sin(uT*.045+sc*2.)*1.6; }
  else { d=mix(14.,44.,pow(g.y,.75)); p=vec3((g.x-.5)*2.3*uMe.x*d,(g.z-.5)*(.84*d+7.),0.); }
  p+=vec3(sin(uT*.13+k.x*40.)*.35,sin(uT*.17+k.y*40.)*.30,0.); p.y+=uFar.x; p.z=10.-d; vec2 q=flat2(p), v=q-uPt.xy; float n=length(v)+.001, nr=exp(-n*n*1.5)*uPt.z; p.xy+=v/n*nr*.42*(d*.1);
  float hd=heard(q,(d-12.)*.018), kind=k.z<uMe.y?0.:k.z<uMe.y+(1.-uMe.y)*.62?1.:2., idle=.22+.78*pow(.5+.5*sin(uT*(.18+g.z*.5)+i*1.7),4.); vec3 c=h.z<.62?vec3(.03,.36,1.35):h.z<.945?vec3(.02,.74,1.05):h.z<.985?vec3(.08,.95,.50):vec3(1.5,.34,.05); c=bio(c);
  float s=kind<.5?mix(.0055,.0155,pow(k.y,5.)):kind<1.5?mix(.024,.048,k.y):mix(.018,.034,k.y); s*=mix(1.25,.75,smoothstep(14.,44.,d)); vC=vec4(c*(idle*(.55+uDark*.9)+hd*2.6+nr*1.7)*uFar.z*exp(-.016*(d-10.))*(kind<.5?1.:.85),kind); vT=vec4(k.x*6.3,uT*1.7+i,mod(uT*.21+k.x*9.,6.3),hd); vQ=aP; vec4 cp=uVP*vec4(p,1.); gl_Position=cp+vec4(aP*s*cp.w*vec2(1./uLens.w,1.),0.,0.); }`;
const sparkF = `#version 300 es
precision highp float; in vec2 vQ; flat in vec4 vC; flat in vec4 vT; out vec4 o; float dt(vec2 d,float r){ float a=dot(d,d)/(r*r); return exp(-a*2.2)+.16*exp(-a*.32); }
void main(){ float r=length(vQ), a=0.; if(vC.w<.5) a=exp(-r*r*11.)*1.25+.20*exp(-r*r*2.6)*(1.-r*r*.9); else if(vC.w<1.5){ float c=cos(vT.x), s=sin(vT.x); vec2 q=mat2(c,-s,s,c)*vQ; q.y-=.20*sin(q.x*2.6-vT.y*.6); float n=floor((q.x+.84)/.24), l=1.-abs(n-3.)/4.4; if(n>=0.&&n<7.) a=dt(q-vec2(-.72+n*.24,0.),.075)*(.30+1.3*pow(.5+.5*sin(vT.y-n*.9),4.)+vT.w)*l; a+=exp(-abs(q.y)*26.)*.045*step(abs(q.x),.84); }
  else { vec2 q=vQ-vec2(0.,-.12); float w=.60+.06*sin(vT.y*.7); float n=atan(q.y*2.4,q.x)/6.2832*11., m=floor(n+.5)/11.*6.2832; vec2 c=vec2(cos(m),sin(m)/2.4)*w; a=dt(q-c,.075)*(.35+1.1*pow(.5+.5*sin(vT.y-m*1.),3.)+vT.w); float e=length(vec2(q.x/w,max(q.y,0.)/(w*1.15))); a+=(exp(-abs(e-1.)*13.)*.13+.05*step(e,1.))*step(0.,q.y); float x=abs(fract(q.x*6.+.5)-.5)/6.; a+=exp(-x*70.)*.07*step(q.y,-.02)*smoothstep(-.88,-.1,q.y)*step(abs(q.x),w*.86); }
  o=vec4(vC.rgb*a*smoothstep(1.,.82,r),0.); }`;
// the large one: a shape that puts out the lights behind it, with rows of its own
const giantV =
  HEAD +
  `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aU; layout(location=3) in vec4 iA; layout(location=4) in vec4 iB; layout(location=5) in vec4 iC; out vec3 vP, vN, vL; out vec4 vU; void main(){ vec3 p=aP; float k=smoothstep(1.,-9.,p.x); p.y+=sin(uT*.62-k*1.7)*1.15*k*k; p.z+=sin(uT*.31-k*1.2)*.30*k; vU=aU; vL=aP; vP=qr(iB,p*iA.w)+iA.xyz; vN=qr(iB,aN); gl_Position=uVP*vec4(vP,1.); }`;
const giantF =
  HEAD +
  LIT +
  FAR +
  CALL +
  `uniform vec4 uTell[6]; in vec3 vP, vN, vL; in vec4 vU; out vec4 o;
void main(){ vec3 N=normalize(vN), V=normalize(uCam-vP), q=vL; float d=distance(uCam,vP), e=1.-max(dot(N,V),0.); vec3 far1=murk(back(vP)), E=vec3(0.); float pt=exp(-pow(distance(flat2(vP),uPt.xy)*.85,2.))*uPt.z, tell=0.; for(int i=0;i<6;i++){ float a=uT-uTell[i].x; if(uTell[i].y<=0.||a<0.||a>4.) continue; float x=q.x-(8.-a*8.5); tell+=exp(-x*x*(x<0.?1.3:.16))*uTell[i].y; }
  if(vU.x>5.5&&vU.x<6.5){ float s=sign(q.z), r=acos(clamp(dot(normalize(q-vec3(1.55,-.55,s*1.24)),normalize(uMe.yzw)),-1.,1.)); vec3 c=vec3(1.5,.62,.13)*smoothstep(.95,.80,r)*smoothstep(.34,.44,r)*(.55+.45*sin(r*46.))*(.45+tell*.8+pt); o=vec4((c+vec3(.01,.02,.03)*e)*exp(-K*d*.6)*uFar.z,1.); return; }
  float n=fb(q*vec3(.30,.55,.55)), m=n3(q*vec3(.5,2.6,2.6)*.35).g; vec3 al=mix(vec3(.10,.115,.13),vec3(.22,.23,.24),n); al=mix(al,vec3(.50),smoothstep(.72,.80,n3(vec3(q.x*.05,q.y*.4,q.z*.4)).g)*.6*step(.5,q.x)); vec3 c=lit(al,normalize(N+(n3(q*.9).rgb-.5)*.35),vP,.5,.5,.2,0.)*exp(-K*d);
  vec2 yz=vec2(q.y-.12,abs(q.z)); float R=length(yz), an=atan(yz.x,yz.y), L=smoothstep(-8.3,-6.8,q.x)*smoothstep(7.1,6.,q.x); vec2 bs=vec2(0.); for(int i=0;i<4;i++){ float f=float(i), row=vec4(.92,.36,-.24,-.80)[i]+.05*sin(q.x*.9+f*2.), sp=vec4(.52,.40,.46,.34)[i], x=q.x/sp+f*.37, id=floor(x); float hh=h1(id*3.7+f*19.), rr=mix(.036,.085,hh*hh); vec2 v=vec2((fract(x)-.5)*sp,(an-row)*R); float dd=dot(v,v)/(rr*rr), w=pow(.5+.5*sin(uT*.8-q.x*.55+f*1.3),6.); float on=(uMe.x*(.34+.66*w)*(.5+.5*hh)+tell*9.+pt*1.8); bs+=vec2(exp(-dd*1.6)+.10*exp(-dd*.16),step(.86,hh)*exp(-dd*1.6))*on; }
  float vein=smoothstep(.055,.0,abs(fb(q*vec3(.11,.19,.19)+.5)-.5)); E+=bio(vec3(.03,.46,1.35))*bs.x*L*smoothstep(1.02,.55,e); E+=bio(vec3(.5,.9,.4))*bs.y*L; E+=bio(vec3(.010,.13,.30))*(tell*4.2*(.16+.84*vein)*(.5+m)+uMe.x*.035*vein+pt*.35*vein)*smoothstep(-9.,-5.,q.x);
  E*=exp(-K*d*.7)*uFar.z; vec3 rim=(far1*1.8+bio(vec3(.0016,.0200,.0400))*uFar.z)*pow(e,3.)*(.22+.78*smoothstep(-.5,.7,N.y)); o=vec4(c+E+rim+far1*.05,1.); }`;
export const DEEP = {
  murk: { v: murkV, f: murkF, spot: 1, glass: 1 },
  spark: { v: sparkV, f: sparkF, spot: 1, glass: 1 },
  giant: { v: giantV, f: giantF, flat: 1 },
};

export function vista({ herd, T, Y, hw, cam, mouse, near, ro, alongX, qv, add, light, still }) {
  const R = rng(17),
    far = new Float32Array([0, 15, 0, T(-13, 0)]),
    calls = new Float32Array(24),
    tells = new Float32Array(24),
    pt = new Float32Array(4),
    y0 = Y[2],
    me = { far, calls, tells, pt, wink: 0, blink: 0, say: [] },
    tn = Math.tan((21 * Math.PI) / 180),
    wide = hw / 10,
    y = [y0 - 3, y0 + 3];
  herd('murk', 1, { y });
  herd('spark', T(1500, 850), { me: [wide, T(0.8, 0.84), 0, 0], y });
  const big = herd('giant', 1, { key: 'giant', geo: giant, me: [1, 0, 0, 1], shade: false, y });
  // far jellies, each with a wheel of lamps that goes round once when it hears
  const bells = Array.from({ length: T(30, 18) }, (_, i) => {
      const d = mix(13.5, 34, ((i + R()) / T(30, 18)) ** 0.9),
        x = (R() - 0.5) * 2 * wide * d;
      return {
        d,
        o: [x, y0 + (R() - 0.5) * (0.78 * d + 2), 10 - d],
        s: mix(0.55, 1.15, R()) * T(1, 0.85),
        h: R(),
        a: still ? (R() < 0.5 ? 0.75 : 0.2) : 0,
      };
    }),
    bell = herd('crown', bells.length, {
      key: 'crown far',
      geo: () =>
        sheets([
          [9, 44, 0],
          [3, 10, 1],
          [8, 1, 2, 22],
        ]),
      shade: false,
      y,
    });
  // a stream of lanternfish that goes round behind the words, and opens to let the pointer through
  const fish = Array.from({ length: T(84, 44) }, (_, i) => ({
      k: (i / T(84, 44)) * 2.6 + R() * 0.5,
      r: [R() + R() - 1, R() + R() - 1, R() + R() - 1],
      h: R(),
      o: [0, 0],
      p: null,
      v: [-1, 0, 0],
      f: 0,
    })),
    school = herd('fish', fish.length, { shade: false, y });
  let pass = 0,
    k = 0,
    hurry = 1,
    owed = null,
    beats = [],
    last = -99,
    said = -99,
    call = 0,
    seen = false,
    T0 = 0;
  const queue = [],
    heard = (q, d, t) => {
      let s = 0;
      for (let i = 0; i < 6; i++) {
        const w = calls[i * 4 + 3],
          a = t - calls[i * 4 + 2] - (d - 12) * 0.018;
        if (w <= 0 || a < 0 || a > 6) continue;
        const e = Math.hypot(q[0] - calls[i * 4], q[1] - calls[i * 4 + 1]) - a * 3.3;
        s += Math.exp(-e * e * 1.5) * w;
      }
      return s;
    },
    flat = (p) => {
      const z = 10 / Math.max(1, cam[2] - p[2]);
      return [cam[0] + (p[0] - cam[0]) * z, cam[1] + (p[1] - cam[1]) * z];
    };
  // one flash, from a place on the water in front. Never more than three in a second
  me.call = (x, y, t, w = 1, own = false) => {
    if (far[2] < 0.4 || t - last < 0.36 || beats.length > 5) return false;
    calls.set([x, y, t, w], call * 4);
    call = (call + 1) % 6;
    beats.push(t);
    last = t;
    if (own) me.wink = 1;
    else {
      me.blink = 1;
      queue.length = 0;
    }
    return true;
  };
  me.step = (dt, t) => {
    const off = Math.abs(cam[1] - y0);
    far[0] = y0;
    far[2] = smooth(8, 5, off);
    me.wink *= Math.exp(-dt * 3.2);
    me.blink *= Math.exp(-dt * 5);
    if (off > 8.3) {
      seen = false;
      return;
    }
    if (!seen) {
      seen = true;
      pass = 0;
      k = still ? T(0.47, 0.5) : T(0.3, 0.3);
      beats = [];
      owed = null;
      queue.length = 0;
      last = t - 4;
      said = -99;
      tells.fill(0);
    }
    const on = mouse.on && !still,
      f = [cam[0] + mouse.x * hw, cam[1] + mouse.y * tn * 10];
    pt[0] += (f[0] - pt[0]) * Math.min(1, dt * 10);
    pt[1] += (f[1] - pt[1]) * Math.min(1, dt * 10);
    pt[2] += ((on ? 1 : 0) - pt[2]) * Math.min(1, dt * 4);
    // the large one goes by, close and to the left, then a long way off and to the right
    const near1 = pass % 2 === 0,
      z = near1 ? T(-9.5, -11) : T(-19, -19),
      s = T(1.5, 1),
      wd = (10 - z) * wide,
      a = wd + 8 * s,
      b = -wd - 10 * s,
      len = (a - b) / T(near1 ? 1.15 : 1.5, near1 ? 0.72 : 0.9);
    const there = k > 0.13 && k < T(0.86, 0.8);
    hurry += ((owed && !there ? 6 : 1) - hurry) * Math.min(1, dt * 2.5);
    if (!still) k += (dt / len) * hurry;
    if (k > 1) {
      k = 0;
      pass++;
    }
    const x = mix(a, b, k),
      at = [
        near1 ? x : -x,
        y0 + (near1 ? T(2.75, 2.6) : T(3.9, 3.6)) + 0.5 * Math.sin(t * 0.11),
        z + 0.8 * Math.sin(t * 0.09),
      ],
      q = alongX(near1 ? [-1, 0.035 * Math.sin(t * 0.13), 0.06] : [1, 0.04 * Math.sin(t * 0.12), -0.05]);
    big.put(0, at, s, q);
    const eye = add(at, qv(q, [1.55 * s, -0.55 * s, (near1 ? -1 : 1) * 1.24 * s])),
      to = add([pt[0], pt[1], 0], eye, -1),
      back = on ? to : [cam[0] - eye[0], cam[1] - eye[1], cam[2] - eye[2]],
      l = Math.hypot(...back) || 1,
      inv = [-q[0], -q[1], -q[2], q[3]];
    big.me.splice(
      1,
      3,
      ...qv(
        inv,
        back.map((v) => v / l),
      ),
    );
    big.me[0] = still ? 1.5 : 1;
    // it listens until there is a pause, then says the same thing back. If it is only just coming, or nearly gone, it hurries
    if (beats.length && t - last > 1.5) {
      owed = beats.map((v) => v - beats[0]);
      beats = [];
    }
    if (owed && there && t > said + 0.9) {
      const t0 = t + 0.15;
      tells.fill(0);
      owed.forEach((v, i) => {
        tells.set([t0 + v, 1], i * 4);
        me.say.push(t0 + v);
      });
      said = t0 + owed.at(-1);
      owed = null;
    }
    for (let i = 0; i < 6; i++) {
      const a = t - tells[i * 4];
      if (tells[i * 4 + 1] > 0 && a > 0 && a < 2)
        light(
          add(at, qv(q, [(8 - a * 8.5) * s, 0, (near1 ? -1 : 1) * 1.7 * s])),
          1.5 * s,
          [0.01, 0.16, 0.42].map((v) => v * smooth(0, 0.2, a) * smooth(2, 1.4, a)),
        );
    }
    // left alone, the lure of the angler starts a conversation now and then
    if (
      !still &&
      far[2] > 0.95 &&
      there &&
      !owed &&
      !beats.length &&
      !queue.length &&
      t - last > 9 &&
      t - said > 7
    ) {
      const r = [
        [0, 0.62, 1.02],
        [0, 0.5, 1, 1.9],
        [0, 0.95],
        [0, 0.42, 1.3, 1.72],
      ][T0++ % 4];
      for (const v of r) queue.push(t + 0.1 + v);
    }
    while (queue.length && t >= queue[0]) {
      queue.shift();
      const p = me.lure ? flat(me.lure) : [0, y0];
      me.call(p[0], p[1], t, 0.8, true);
    }
    bells.forEach((c, i) => {
      const p = [
          c.o[0] + Math.sin(t * 0.11 + i * 2.1) * 0.7,
          c.o[1] + Math.sin(t * 0.15 + i * 1.3) * 0.6,
          c.o[2],
        ],
        f = flat(p),
        h = still
          ? 0
          : Math.max(heard(f, c.d, t), pt[2] * Math.exp(-((f[0] - pt[0]) ** 2 + (f[1] - pt[1]) ** 2) * 2.2));
      if (!still) c.a = Math.max(c.a - dt * 0.3, h > 0.32 ? 1 : 0, 0.1);
      bell.put(
        i,
        p,
        c.s * Math.max(0.0001, far[2]),
        ro(0.24 + 0.1 * Math.sin(t * 0.3 + i), i, 0.22 * Math.sin(t * 0.2 + i)),
        [c.h, 0, 0, c.a],
      );
    });
    const cx = T(-1.6, 0),
      cy = y0 + T(0.25, 1.0),
      rx = T(6.2, 2.4),
      ry = T(2.75, 3.3);
    fish.forEach((f, i) => {
      const w = f.k + t * (0.085 + f.h * 0.012),
        c = Math.cos(w),
        s = Math.sin(w),
        p = [
          cx + rx * c + f.r[0] * 1.0,
          cy + ry * s + f.r[1] * 0.62 + 0.3 * Math.sin(w * 3 + 1),
          -4.6 - 2.6 * Math.sin(w + 0.8) + f.r[2] * 1.4,
        ],
        m = flat(p),
        dx = m[0] - pt[0],
        dy = m[1] - pt[1],
        n = Math.hypot(dx, dy) + 0.001,
        g = pt[2] * Math.exp(-n * n * 0.9),
        h = still ? 0 : Math.max(heard(m, 14, t), g);
      f.o[0] += ((dx / n) * g * 1.7 - f.o[0]) * Math.min(1, dt * 3.4);
      f.o[1] += ((dy / n) * g * 1.7 - f.o[1]) * Math.min(1, dt * 3.4);
      p[0] += f.o[0];
      p[1] += f.o[1];
      if (f.p && dt > 0.001) {
        const v = p.map((q, j) => (q - f.p[j]) / dt),
          l = Math.hypot(...v);
        if (l > 0.02 && l < 9) f.v = f.v.map((q, j) => q + (v[j] / l - q) * Math.min(1, dt * 5));
      }
      f.p = p;
      f.f = Math.max(f.f - dt * 0.55, h > 0.3 ? 1 : 0, 0.12);
      school.put(
        i,
        p,
        T(0.66, 0.46) * (0.75 + f.h * 0.5) * Math.max(0.0001, far[2]),
        alongX([f.v[0], f.v[1] * 0.8, f.v[2]]),
        [f.h, 0.15 + g * 1.2, 0, f.f],
      );
    });
  };
  return me;
}
