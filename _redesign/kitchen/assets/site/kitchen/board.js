/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The chopping board. Everything on it is solid: cut it anywhere and the slice shows what is really there.
import { gl, Program, Sheet, square, clamp, mix, smooth, rng } from './gl.js';
import { BAKE, QUAD_V } from './stuff.js';
import { OUT } from './props.js';
import { INSIDE } from './food.js';
export const BOARD = BAKE(`uniform vec4 uBoard;
Stuff stone(vec2 p){ float n=fb(p*.21),v=abs(fb3(p*.12+vec2(fb3(p*.3)*2.,0.))-.5); Stuff s=Stuff(vec3(.034,.037,.038)*(.7+.7*n),.40+.15*vn(p*.7),0.,0.,.010*vn(p*11.)-3.2); s.c=mix(s.c,vec3(.17,.175,.17),smoothstep(.022,.0,v)*.35*n); return s; }
Stuff build(vec2 p){ Stuff s=stone(p); vec2 q=p-uBoard.xy; float d=box(q,uBoard.zw,1.6); float k=smoothstep(.03,-.03,d);
 float lam=floor(p.y/4.6),r=h1(vec2(lam,8.)); vec2 g=p+vec2(r*170.,r*40.); float w=fb3(g*vec2(.03,.35))*2.6; float ring=fract(g.y*.55+w); ring=smoothstep(0.,.75,ring)*(1.-smoothstep(.86,1.,ring)); float fine=vn(g*vec2(.9,38.)),fib=vn(g*vec2(.35,13.)); vec3 c=mix(vec3(.60,.385,.190),vec3(.40,.215,.085),ring*.55+fib*.28); c*=.86+.26*r; c*=.93+.12*fine; vec4 fl=cell(g*vec2(.7,5.)); c*=1.-.16*smoothstep(.16,.05,fl.x)*step(.6,h1(fl.zw)); float jo=smoothstep(2.26,2.295,abs(fract(p.y/4.6)-.5)*4.6); c*=1.-.35*jo;
 Stuff b=Stuff(c,.46+.12*fib,0.,.08,-.006*fine-.02*jo);
 // years of knives
 float cuts=0.; for(int i=0;i<3;i++){ vec2 u=rot(1.45+.16*float(i))*p; vec2 id=floor(u*vec2(.16,2.3)); vec3 z=h3(id+float(i)*31.); vec2 f=fract(u*vec2(.16,2.3)); float y=f.y-.5-.6*(z.x-.5)-.10*(f.x-.5)*(z.y-.5); cuts=max(cuts,smoothstep(.045,.010,abs(y))*smoothstep(0.,.12,f.x-.4*z.y)*smoothstep(1.,.85,f.x)*step(.66,z.z)); } b.h-=.007*cuts; b.c*=1.-.13*cuts; b.r+=.1*cuts;
 // a groove for the juice, and a hole to hang it by
 float gr=abs(d+.85); b.h-=.34*sqrt(max(0.,1.-gr*gr/.12)); b.c*=1.-.14*smoothstep(.34,.1,gr); float ed=clamp(1.+d/.34,0.,1.); b.h-=.34*(1.-sqrt(max(0.,1.-ed*ed))); 
 put(s,b,k); return s; }`);
export const GIRTH = `float girth(float k,float t){ float a=abs(2.*t-1.); if(k<.5) return 2.75*pow(max(0.,1.-pow(a,3.4)),.55); if(k<1.5) return 2.85*pow(max(0.,1.-a*a),.44); if(k<2.5) return mix(.42,1.58,pow(clamp(t,0.,1.),.62))*pow(clamp(t*13.,0.,1.),.5)*pow(clamp((1.-t)*16.,0.,1.),.42); if(k<3.5) return 2.8*pow(max(0.,sin(3.1415927*clamp(t*.96+.02,0.,1.))),.72)+.0; return 1.85*pow(clamp(t*9.,0.,1.),.42)*pow(clamp((1.-t)*9.,0.,1.),.42)*(1.+.02*sin(t*9.)); }`;
const girth = (k, t) => {
  const a = Math.abs(2 * t - 1);
  return k < 0.5
    ? 2.75 * Math.max(0, 1 - a ** 3.4) ** 0.55
    : k < 1.5
      ? 2.85 * Math.max(0, 1 - a * a) ** 0.44
      : k < 2.5
        ? mix(0.42, 1.58, clamp(t) ** 0.62) * clamp(t * 13) ** 0.5 * clamp((1 - t) * 16) ** 0.42
        : k < 3.5
          ? 2.8 * Math.max(0, Math.sin(Math.PI * clamp(t * 0.96 + 0.02))) ** 0.72
          : 1.85 * clamp(t * 9) ** 0.42 * clamp((1 - t) * 9) ** 0.42;
};
// uVeg: kind, how far it is cut, length, size
const WHOLE_F = OUT(
  `uniform vec4 uVeg; ${GIRTH}
Stuff build(vec2 p,out float k){ float kd=uVeg.x,L=uVeg.z,sc=uVeg.w; vec2 q=p/sc; float X=q.x+L*.5,t=X/L; k=0.; Stuff s=Stuff(vec3(0.),.3,0.,.2,0.); if(t<0.||t>1.) return s; float wob=kd<.5?.16*(vn(vec2(X*.6,q.y>0.?1.:5.))-.5):kd>1.5&&kd<2.5?.10*(vn(vec2(X*.8,q.y>0.?1.:5.))-.5):.05*(vn(vec2(X*.9,q.y>0.?1.:5.))-.5); float R=girth(kd,t)*(1.+wob*.6); float bend=kd>3.5?.55*sin(t*3.1416):kd>1.5&&kd<2.5?.30*sin(t*4.2):0.; float y=q.y-bend; float u=y/max(R,.01); k=smoothstep(1.,1.-.05/max(R,.05),abs(u))*smoothstep(uVeg.y-.02,uVeg.y+.02,X); if(k<=0.) return s; float z=sqrt(max(0.,1.-u*u)),a=asin(clamp(u,-1.,1.)); s.h=R*(.92+z); vec2 g=vec2(X,a*R);
 if(kd<.5){ float n=fb(g*.9),f=fb3(g*3.1); vec3 c=mix(vec3(.60,.29,.075),vec3(.30,.105,.022),smoothstep(.3,.72,n)); c=mix(c,vec3(.74,.47,.18),smoothstep(.55,1.,abs(u))*.7); float sl=1e3; for(int i=0;i<5;i++){ vec2 w=rot(-.42)*vec2(X-2.3-float(i)*3.05,y+.1); float e=length(w*vec2(.36,1.45+.5*w.x*.2))-.82; sl=min(sl,e); } float in_=smoothstep(.03,-.10,sl); float ear=smoothstep(.22,.03,abs(sl-.03))*step(0.,y+.9); c=mix(c,mix(vec3(.86,.70,.44),vec3(.66,.41,.16),f),in_*.85); c=mix(c,vec3(.20,.060,.012),ear*.55*(1.-in_)); s.h+=.16*ear-.16*in_+.10*(f-.5)+.05*vn(g*6.); float fl=smoothstep(.40,.72,fb3(g*1.3+7.))*smoothstep(.35,.0,abs(u+.1))+.0; c=mix(c,vec3(.86,.80,.68),fl*.45*(.5+.5*vn(g*13.))); float cra=smoothstep(.05,.0,abs(vn(g*2.2)-.5))*(1.-in_); s.h-=.04*cra; s.c=c; s.r=.62; s.s=.1; }
 else if(kd<1.5){ float lobes=.5+.5*cos(a*5.+.4); s.h-=.13*lobes*(1.-z*.4)*(.3+.7*abs(2.*t-1.)); vec3 c=mix(vec3(.60,.020,.006),vec3(.74,.060,.012),vn(g*.8)); c=mix(c,vec3(.80,.20,.02),smoothstep(.72,1.,t)*.5); float sp=smoothstep(.10,.05,cell(g*3.6).x); c=mix(c,vec3(.80,.24,.06),sp*.35); s.c=c; s.r=.055; s.s=.55; vec2 st=vec2((t-.97)*L,y); float sa=atan(st.y,st.x),l=length(st); float le=.42+.95*pow(abs(cos(sa*2.5+.3)),2.2); if(l<le&&t>.55){ s.c=mix(vec3(.045,.16,.018),vec3(.12,.28,.04),vn(st*5.)); s.h+=.10+.10*l; s.r=.45; } }
 else if(kd<2.5){ vec3 c=mix(vec3(.80,.145,.004),vec3(.90,.215,.010),fb3(g*vec2(.5,2.))); float id=floor(X*2.6),o=h1(vec2(id,2.)); float cr=smoothstep(.10,.0,abs(fract(X*2.6)-.3-.4*o+.06*sin(a*3.)))*smoothstep(.1,.5,vn(vec2(a*1.4+o*9.,id))-.25); c=mix(c,vec3(.52,.14,.012),cr*.7); s.h-=.05*cr; c=mix(c,vec3(.19,.17,.04),smoothstep(.965,.99,t+.01*vn(vec2(a*8.,1.)))); s.c=c; s.r=.34; s.s=.45; }
 else if(kd<3.5){ float li=a*R*(1.+0.)/max(.25,R); float str=vn(vec2(li*13.,t*1.2)),st2=vn(vec2(li*34.,t*2.)); vec3 c=mix(vec3(.25,.014,.072),vec3(.42,.045,.14),str*.6+.3*st2); c*=.72+.4*fb3(g*.7); float dry=smoothstep(.62,.80,fb3(g*vec2(.35,.9)+4.)+.35*smoothstep(.80,1.,t)); c=mix(c,vec3(.52,.27,.10)*(.7+.5*st2),dry*.75); s.h+=.035*str+.05*dry; s.c=c; s.r=mix(.13,.34,dry); s.s=.35; if(t<.045+.02*vn(vec2(a*20.,3.))){ s.c=vec3(.55,.42,.24)*(.6+.6*vn(vec2(a*30.,X*3.))); s.r=.8; } if(t>.955) { s.c=vec3(.50,.27,.10)*(.6+.6*vn(vec2(li*30.,X))); s.r=.7; } }
 else { float str=smoothstep(.35,.8,.5+.5*cos(a*9.+.6*vn(g*.5))); vec3 c=mix(vec3(.018,.075,.010),vec3(.060,.17,.025),str*.65*smoothstep(1.,.5,t)+.2*vn(g*2.)); vec4 b=cell(g*vec2(1.15,1.5)); float bu=smoothstep(.20,.04,b.x)*step(.45,h1(b.zw)); c=mix(c,vec3(.15,.27,.07),bu*.6); s.h+=.07*bu; c=mix(c,vec3(.30,.36,.12),smoothstep(.97,1.,t)*.8); s.c=c; s.r=.13; s.s=.3; }
 vec3 cutc=kd<.5?vec3(.80,.64,.40):kd<1.5?vec3(.74,.10,.045):kd<2.5?vec3(.92,.36,.03):kd<3.5?vec3(.82,.70,.74):vec3(.66,.76,.44); float cf=smoothstep(.20,.10,X-uVeg.y)*step(.05,uVeg.y); s.c=mix(s.c,cutc,cf); s.r=mix(s.r,.3,cf);
 s.h*=sc; return s; }`,
  '',
);
// uCut: kind, where along it was cut, radius, thickness; uLie: how far it has fallen, turn, tilt, base height
const SLICE_F = OUT(`uniform vec4 uCut,uLie; ${INSIDE}
Stuff build(vec2 p,out float k){ float R=uCut.z; vec2 q=p; q.x/=max(uLie.x,.12); q=rot(uLie.y)*q/R; float r=length(q); Stuff s=Stuff(vec3(0.),.3,0.,.2,0.); k=smoothstep(1.,1.-.05/R,r); if(k<=0.) return s; Bite b=inside(uCut.x,q,uCut.y); float ed=clamp((1.-r)*R/.10,0.,1.); s=Stuff(b.c,b.r,0.,b.s,uLie.w+uCut.w+b.h*min(1.,uCut.w*1.6)-.10*(1.-ed)*(1.-ed)-uLie.z*p.x/R+(1.-uLie.x)*R*1.6); s.c*=.86+.14*ed; return s; }`);
// the knife from right above: a hand's length of handle and a very thin line of steel
const KNIFE = OUT(
  `Stuff build(vec2 p,out float k){
 vec2 q=rot(uAt.w)*p/vec2(sqrt(uKnife),uKnife);
 float up=uAt.z; k=0.; Stuff s=Stuff(vec3(0.),.2,1.,0.,0.); float L=14.; float t=(q.y+L)/L; float w=mix(.05,.17,smoothstep(0.,.5,t)); float d=max(abs(q.x)-w,max(-q.y-L,q.y)); if(d<.03){ k=smoothstep(.03,-.03,d); s=Stuff(vec3(.72,.72,.71),.16,1.,0.,up+3.4-1.9*pow(1.-clamp(t,0.,1.),2.2)); } float b=box(q-vec2(0.,.75),vec2(.62,.9),.25); if(b<0.){ k=smoothstep(.02,-.02,b); s=Stuff(vec3(.70,.70,.69),.2,1.,0.,up+3.3+dome(b,.5)*.8); } float hw=.86+.16*sin((q.y-1.5)*.42)-.10*smoothstep(8.,12.,q.y); float h=box(q-vec2(0.,7.1),vec2(hw,5.6),.7); if(h<0.){ k=max(k,smoothstep(.02,-.02,h)); float g=vn(q*vec2(16.,1.1)); s=Stuff(mix(vec3(.10,.040,.018),vec3(.24,.105,.045),g),.27,0.,0.,up+3.2+dome(h,.8)); } return s; }`,
  'uniform float uKnife;',
);
const LEN = [16.6, 5.7, 15.6, 6.3, 16.2],
  THICK = [1.15, 0.72, 0.55, 0.62, 0.55],
  KINDS = 5;
export class Board {
  constructor() {
    this.p = {
      whole: new Program(QUAD_V, WHOLE_F),
      slice: new Program(QUAD_V, SLICE_F),
      knife: new Program(QUAD_V, KNIFE),
    };
    this.lay = new Sheet('col', 'four', 'col');
    this.r = rng(5);
    this.veg = Array.from({ length: KINDS }, (_, i) => ({ kind: i, cut: 0, slices: [], from: 0 }));
    this.fresh = true;
    this.fall = [];
    this.knife = { x: 60, y: 10, up: 7, on: false, a: 0.06, v: 0 };
    this.t = 0;
    this.cuts = 0;
    this.plan = [];
  }
  // rows: left, right and middle of each strip of board, in centimetres, and how high it is
  place(rows, stacked) {
    this.veg.length = Math.min(this.veg.length, rows.length);
    rows.slice(0, this.veg.length).forEach((r, i) => {
      const v = this.veg[i],
        need = 2 * girth(i, i === 2 ? 0.9 : 0.5) + 0.5;
      v.sc = Math.min(1.05, r[3] / need, (r[1] - r[0]) / (LEN[i] + need * 0.78));
      v.len = LEN[i];
      const own = v.len * v.sc,
        half = own / 2;
      v.x =
        i === 1 || i === 3
          ? mix(r[0] + need * v.sc * 0.75 + half, r[1] - half, r[1] - r[0] > 26 ? 0.5 : 0.44)
          : r[1] - half;
      v.y = r[2];
      // On a phone the date and the following title frame this strip.
      // Give it a paring knife that fits between them, including the tip.
      v.tool = stacked ? Math.min(1, r[3] / 29) : 1;
      v.twin =
        (i === 1 || i === 3) && r[1] - half * 1.86 > v.x + half
          ? [r[1] - half * 0.92, v.y + (i === 1 ? 0.15 : -0.1), 0.9]
          : null;
      if (!v.twin) v.x = r[1] - half;
    });
    this.fresh = true;
  }
  at(x, y) {
    return this.veg.find(
      (v) =>
        Math.abs(y - v.y) < Math.max(1.6, girth(v.kind, 0.6) * v.sc) + 0.3 &&
        x > v.x - (v.len * v.sc) / 2 - 1 &&
        x < v.x + (v.len * v.sc) / 2 + 0.5,
    );
  }
  // cut at x: everything to the left of it that is still whole comes off in slices
  cut(v, x) {
    const X = clamp((x - v.x) / v.sc + v.len / 2, 0, v.len - (v.kind === 1 ? 0.9 : 0.7)),
      gap = X - v.cut;
    if (gap < 0.28) return false;
    const n = Math.max(1, Math.min(9, Math.round(gap / THICK[v.kind]))),
      th = gap / n;
    for (let i = 0; i < n; i++) {
      const c = v.cut + th * (i + 1),
        R = girth(v.kind, c / v.len);
      if (R < 0.3) continue;
      this.fall.push({
        v,
        c,
        R: R * v.sc,
        th: Math.min(1.3, th) * v.sc,
        x: v.x + (c - v.len / 2) * v.sc - R * v.sc * 0.97,
        y:
          v.y +
          (this.r() - 0.5) * 0.26 * R +
          (v.kind === 4
            ? 0.55 * Math.sin((c / v.len) * 3.14)
            : v.kind === 2
              ? 0.3 * Math.sin((c / v.len) * 4.2)
              : 0) *
            v.sc,
        a: (this.r() - 0.5) * 0.7,
        t: -i * 0.07,
        tilt: v.slices.length + i ? 0.22 + 0.1 * this.r() : 0.03,
      });
    }
    v.cut = X;
    v.done = this.t;
    this.done = Math.max(this.done || 0, 0);
    this.fresh = true;
    this.cuts++;
    this.on?.cut?.(v);
    return true;
  }
  // one more slice, wherever the last one was
  next(v) {
    const X =
      v.cut + THICK[v.kind] * (0.9 + 0.3 * this.r()) + (v.cut ? 0 : v.kind === 1 || v.kind === 3 ? 1.1 : 0.9);
    if (X > v.len - 1) return false;
    this.chop(v, v.x + (X - v.len / 2) * v.sc);
    return true;
  }
  chop(v, x) {
    this.plan.push({ v, x, t: 0 });
  }
  slice(s, V, k) {
    const R = s.R;
    this.p.slice.use({
      uRect: [s.x + (1 - k) * R * 0.9 - R - 0.05, s.y - R - 0.05, 2 * R + 0.1, 2 * R + 0.1],
      uView: V,
      uAt: [s.x + (1 - k) * R * 0.9, s.y, 0, 0],
      uCut: [s.v.kind, s.c * 1.7 + s.v.kind * 9 + (s.v.from || 0) * 31, R, s.th],
      uLie: [Math.max(0.08, Math.sin((k * Math.PI) / 2)), s.a, s.tilt * R * 0.42, s.tilt > 0.1 ? 0.16 : 0],
      uT: 0,
    });
    square();
  }
  run(dt, here) {
    this.t += dt;
    if (here && !this.began && this.t > 0.2) {
      this.began = this.t;
    }
    const K = this.knife,
      j = this.plan[0];
    if (j) {
      j.t += dt;
      const size = j.v.tool;
      const y = j.v.y + (size < 1 ? 0.65 * size : girth(j.v.kind, 0.5) * j.v.sc * 0.2 + 4.6),
        k = 1 - Math.exp(-dt * 26);
      // Bring the blade in from the side, never across another headline.
      if (size < 1 && (!K.on || K.y !== y)) {
        K.x = this.wide + 3;
        K.y = y;
      }
      K.size = size;
      K.on = true;
      K.x += (j.x - K.x) * k;
      K.y += (y - K.y) * k;
      const near = Math.hypot(K.x - j.x, K.y - y) < 0.35;
      if (near) j.at ??= j.t;
      const s = j.at === undefined ? 0 : j.t - j.at;
      K.up = j.at === undefined ? Math.max(3.2, K.up - 20 * dt) : Math.max(0, 3.4 * (1 - s / 0.07));
      if (j.at !== undefined && s > 0.07 && !j.cut) {
        j.cut = true;
        this.cut(j.v, j.x);
      }
      if (s > 0.15) this.plan.shift();
    } else if (K.hand) {
      const k = 1 - Math.exp(-dt * 22);
      K.x += (K.hand[0] - K.x) * k;
      K.y += (K.hand[1] - K.y) * k;
      K.up += (3.6 - K.up) * k;
      K.on = true;
    } else if (K.on) {
      K.x += 46 * dt;
      K.up = Math.min(6.5, K.up + 9 * dt);
      if (K.x > (this.wide || 50) + 6) K.on = false;
    }
    // left alone, it gets on with it
    if (here) {
      this.idle = (this.idle || 0) + dt;
      if (this.idle > 0.55 && !this.plan.length && !K.hand && (this.done || 0) < 15) {
        const v = this.veg[((this.done || 0) / 3) | 0];
        if (!v) this.done = 15;
        else if (!this.next(v)) this.done = (((this.done || 0) / 3) | 0) * 3 + 2;
        this.done = (this.done || 0) + 1;
        this.idle = this.done % 3 ? 0.42 : 0.12;
      }
    }
    let n = 0;
    for (const s of this.fall) {
      s.t += dt;
      if (s.t > 0.26) {
        s.v.slices.push(s);
        this.fresh = true;
      } else this.fall[n++] = s;
    }
    this.fall.length = n;
    for (const v of this.veg) {
      if (v.cut > v.len - 1.7 && this.t - v.done > 6) {
        v.gone = (v.gone || 0) + dt * 1.6;
        if (v.gone > 1) {
          v.cut = 0;
          v.slices = [];
          v.gone = 0;
          v.from++;
        }
        this.fresh = true;
      }
    }
  }
  draw(p, V, cm, Q) {
    if (this.fresh || this.lay.w !== Math.round(p.a.w)) {
      this.lay.size(p.a.w, p.a.h).begin([0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]);
      for (const v of this.veg) {
        const off = 40 * smooth(0, 1, v.gone || 0);
        for (const s of v.slices) {
          const x = s.x;
          s.x += off;
          this.slice(s, p.box, 1);
          s.x = x;
        }
        const h = 3.3 * v.sc;
        this.p.whole.use({
          uRect: [v.x + off - (v.len * v.sc) / 2 - 0.1, v.y - h, v.len * v.sc + 0.2, 2 * h],
          uView: p.box,
          uAt: [v.x + off, v.y, 0, 0],
          uVeg: [v.kind, v.cut, v.len, v.sc],
          uT: 0,
        });
        square();
        if (v.twin) {
          const [x, y, k] = v.twin,
            z = v.sc * k;
          this.p.whole.use({
            uRect: [x - (v.len * z) / 2 - 0.1, y - h, v.len * z + 0.2, 2 * h],
            uAt: [x, y, 0, 0],
            uVeg: [v.kind, 0, v.len, z],
          });
          square();
        }
      }
      this.fresh = false;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.back.f);
      gl.viewport(0, 0, this.back.w, this.back.h);
    }
    this.copy.use({ uRect: p.box, uView: V, uC: this.lay.t[0], uG: this.lay.t[1], uM: this.lay.t[2] });
    square();
    for (const s of this.fall) if (s.t > 0) this.slice(s, V, clamp(s.t / 0.26));
    const K = this.knife;
    if (K.on) {
      const size = K.size || 1;
      this.p.knife.use({
        uRect: [K.x - 3, K.y - 15 * size, 6, 28.5 * size],
        uView: V,
        uAt: [K.x, K.y, K.up, K.a],
        uKnife: size,
      });
      square();
    }
  }
}
