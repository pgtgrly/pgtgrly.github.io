/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pass: a steel counter under a warm lamp, order slips on a rail, a plate, a bell.
import { Program, picture, square, clamp, smooth } from './gl.js';
import { BAKE, QUAD_V } from './stuff.js';
import { OUT } from './props.js';
import { INSIDE } from './food.js';
import { Bits, KIND } from './bits.js';
import { write } from '../kit/strokes.js';
export const COUNTER = BAKE(`uniform vec4 uSlate,uDish; uniform float uRail;
Stuff build(vec2 p){ Stuff s=steel(p,0.); s.c*=.62; float sm=fb3(p*.16+3.); s.r+=.16*sm; s.c*=.86+.22*sm; { vec4 c=cell(p*.33); float d=smoothstep(.16*h1(c.zw+2.)+.02,.0,abs(c.x-.24*h1(c.zw)))*step(.70,h1(c.zw+5.)); s.r+=.10*d; s.c*=1.-.08*d; } float scr=smoothstep(.93,.97,vn(rot(.5+sin(floor(p.x*.1)))*p*vec2(.5,22.)))*.5; s.r+=.1*scr;
 // the slate the words are chalked on
 { vec2 q=p-uSlate.xy; vec2 ed=q+(vec2(vn(q*1.3),vn(q*1.3+9.))-.5)*.16+(vec2(vn(q*6.),vn(q*6.+9.))-.5)*.05; float d=box(ed,uSlate.zw,.12); float k=smoothstep(.03,-.03,d); float la=fb(q*vec2(.30,.5)),fl=vn(q*vec2(2.,3.)); Stuff t=Stuff(vec3(.024,.027,.030)*(.75+.7*la),.50+.14*fl,0.,0.,.75+.10*floor(la*7.)/7.+.012*fl-.20*smoothstep(-.26,.0,d+.10*(vn(q*3.)-.5))); t.c*=1.+.5*smoothstep(-.3,-.05,d); float du=smoothstep(.45,.8,fb3(q*.33+vec2(2.,q.x*.05))); t.c+=vec3(.012)*du; put(s,t,k); }
 // a dish of salt
 { vec2 q=p-uDish.xy; float R=uDish.z,r=length(q); float t=clamp(r/(R-.2),0.,1.); Stuff b=Stuff(vec3(.035,.10,.15)*(.7+.6*fb3(q*2.)),.14,0.,.05,.4+1.2*pow(t,3.)); if(r>R-.24) { b.h=1.6+.12*sqrt(max(0.,1.-pow((r-R+.12)/.12,2.))); b.c=vec3(.28,.14,.06); } if(r<R-.45){ vec4 c=cell(q*5.5); vec4 c2=cell(q*9.+4.); b=Stuff(vec3(.86,.85,.83)*(.8+.25*h1(c.zw)),.30,0.,1.,1.15+.25*vn(q*1.2)+.14*(1.-c.x)*h1(c.zw+3.)+.07*(1.-c2.x)-.10*pow(r/R,3.)); } put(s,b,smoothstep(R+.02,R-.03,r)); }
 // the rail that holds the slips
 { float y=p.y-uRail; float d=abs(y)-1.15; Stuff b=steel(p*vec2(1.,1.)+vec2(0.,40.),0.); b.r=.17; b.c*=1.08; b.h=1.3+dome(d,1.1)*.55; float sl=smoothstep(.10,.03,abs(y-.55)); b.h-=.35*sl; b.c*=1.-.75*sl; vec2 w=vec2(mod(p.x+4.,18.)-9.,y+.12); float sc=length(w); if(sc<.42){ b.h+=.14*sqrt(1.-sc*sc/.18); float x=abs(rot(.6)*w).y; b.h-=.12*smoothstep(.09,.05,x); b.c*=1.-.6*smoothstep(.09,.05,x); } put(s,b,smoothstep(.03,-.03,d)); }
 return s; }`);
const SLIP =
  OUT(`uniform vec4 uBox,uWay; Stuff build(vec2 p,out float k){ // uBox: width, full length, how much is out, number; uWay: sway, lift, spots
 float w=uBox.x*.5,L=uBox.z; float y=p.y,v=y/uBox.y; float saw=abs(fract(p.x/.30)-.5)*.30; float d=max(abs(p.x)-w,max(-y,y-L+saw)); k=smoothstep(.02,-.02,d); vec2 q=vec2(p.x,p.y+uBox.y-L)+uBox.w*31.; float fib=vn(q*vec2(14.,3.))*.5+vn(q*31.)*.5; Stuff s=Stuff(vec3(.80,.775,.715)*(.95+.07*fib),.62,0.,.35,0.);
 float t=clamp(1.-(L-y)/3.4,0.,1.); s.h=.10+uWay.y*v*v+1.05*t*t*(1.+.3*sin(p.x*.6+uBox.w))+uWay.x*sin(y*.62-uT*3.)*v*.5*(p.x/w)+.10*(1.-cos(p.x*.8+uBox.w*2.))*v+.10*sin(y*.9+uBox.w)*v; 
 float cr=vn(q*vec2(.9,.4)+uBox.w); s.h+=.05*smoothstep(.06,.0,abs(cr-.5))*v;
 // where somebody's thumb was
 for(int i=0;i<3;i++){ vec2 r=h2(vec2(uBox.w,float(i)*2.7)); vec2 o=vec2((r.x-.5)*uBox.x*.9,uBox.y*(.55+.42*r.y)); vec2 g=vec2(p.x,p.y+uBox.y-L)-o; float R=.28+.55*h1(r); float e=length(g)+.22*(vn(g*3.+r*9.)-.5); float sp=smoothstep(R,R-.12,e); s.c*=mix(vec3(1.),vec3(.90,.82,.62),sp*.8); s.c*=1.-.10*smoothstep(.10,.0,abs(e-R+.06)); s.r=mix(s.r,.26,sp); }
 return s; }`);
const DISH = OUT(`uniform sampler2D uWord; uniform vec4 uSauce; ${INSIDE}
Stuff build(vec2 p,out float k){ float r=length(p),R=uAt.w; k=smoothstep(R+.02,R-.03,r); float t=clamp((r-R*.62)/(R*.38),0.,1.); vec4 sk=cell(p*2.1); Stuff s=Stuff(vec3(.79,.765,.70)*(.95+.07*fb3(p*.8)),.13,0.,.25,.75+1.15*t*t*(3.-2.*t)*.9+.012*sin(r*13.)); s.c=mix(s.c,vec3(.20,.12,.06),smoothstep(.06,.03,sk.x)*step(.6,h1(sk.zw))*.7); float rim=smoothstep(R-.16,R-.05,r); s.c=mix(s.c,vec3(.33,.19,.10),rim*.8); if(r>R-.2) s.h-=.25*pow(clamp((r-R+.2)/.2,0.,1.),2.);
 // sauce: the word, then a few drops running round
 float base=s.h; vec2 w=p/vec2(R*1.32,R*.33)+.5; float a=0.; if(all(greaterThan(w,vec2(0.)))&&all(lessThan(w,vec2(1.)))) a=texture(uWord,w).r; float sm=smoothstep(.30,.46,a); if(sm>0.){ s=Stuff(uSauce.rgb*(.8+.4*a),.06,0.,.8,base+.34*sqrt(clamp((a-.3)*1.5,0.,1.))); s.c=mix(s.c,uSauce.rgb*.8,1.-sm); }
 for(int i=0;i<9;i++){ float an=.55+float(i)*.235,rr=.10+.24*float(i)/9.; vec2 o=vec2(cos(an),sin(an))*R*.60; float d=length(p-o)-rr; if(d<0.) s=Stuff(uSauce.rgb,.055,0.,.8,base+dome(d,rr)*.75); }
 // small tomatoes in halves, and basil
 for(int i=0;i<3;i++){ vec2 o=vec2(-1.75+1.95*float(i),-R*.40-.42*float(i==1?1:0)); vec2 q=rot(float(i)*2.1+.4)*(p-o); float rr=1.10-.07*float(i),l=length(q); if(l<rr){ Bite b=inside(1.,q/rr*.985,float(i)*3.7+1.); s=Stuff(b.c,b.r,0.,b.s,base+.95+b.h-.18*pow(l/rr,6.)); } }
 for(int i=0;i<4;i++){ float an=float(i)*1.5+.3; vec2 o=i<2?vec2(-3.0+5.9*float(i),-R*.36+.2*float(i)):vec2(-.85+1.9*float(i-2),-R*.60); vec2 q=rot(an+(i==1?1.6:0.))*(p-o); float lf=1.35-.2*float(i>1?1:0); float wd=.62*sqrt(max(0.,1.-pow(q.x/lf,2.)))*(1.-.28*q.x/lf); float d=abs(q.y)-wd; if(abs(q.x)<lf&&d<0.){ float ve=abs(fract((q.x-abs(q.y)*.8)*2.4)-.5)*2.; vec3 c=mix(vec3(.028,.12,.012),vec3(.075,.25,.028),.5+.5*vn(q*3.)); c=mix(c,vec3(.16,.36,.07),smoothstep(.05,.02,abs(q.y))*.8+smoothstep(.25,.0,ve)*.25); s=Stuff(c,.26,0.,.6,base+1.12+.42*(1.-pow(q.x/lf,2.))-.16*smoothstep(.12,.0,abs(q.y))-.35*pow(abs(q.y)/.7,2.)+.05*ve); } }
 return s; }`);
const BELL = OUT(
  `Stuff build(vec2 p,out float k){ float r=length(p); k=smoothstep(3.85,3.80,r); Stuff s=Stuff(vec3(.014,.013,.013),.28,0.,0.,.35+.35*sqrt(max(0.,1.-pow(max(0.,r-3.45)/.4,2.)))); if(r<3.25){ float z=sqrt(max(0.,1.-r*r/10.6)); s=Stuff(vec3(.96,.70,.33),.075,1.,0.,.7+2.9*pow(z,.86)); s.r+=.10*smoothstep(.5,.8,fb3(p*.9)); s.h+=.02*sin(r*34.)*smoothstep(3.2,2.8,r)*smoothstep(2.6,2.9,r); } float b=r-.62; if(b<0.){ s=Stuff(vec3(.93,.90,.86),.07,1.,0.,3.55-uAt.z+.42*sqrt(max(0.,1.-r*r/.40))); } else if(r<.82) s.h=min(s.h,3.42); return s; }`,
);
const SAUCE = [
  [0.3, 0.006, 0.055],
  [0.055, 0.2, 0.012],
  [0.72, 0.2, 0.01],
];
export class Pass {
  constructor(words) {
    this.p = {
      counter: null,
      slip: new Program(QUAD_V, SLIP),
      dish: new Program(QUAD_V, DISH),
      bell: new Program(QUAD_V, BELL),
    };
    this.bits = new Bits(80);
    this.word(words.project || 'soup');
    this.n = 0;
    this.reset();
  }
  // the word is piped on: one line of sauce, fatter where the hand slowed
  word(w) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, 1024, 256);
    const t = write([w], { gap: 0.34 }),
      k = Math.min(960 / t.box.w, 168),
      sy = Math.min(150, k * 1.3);
    x.translate(512, 128);
    x.strokeStyle = x.fillStyle = '#fff';
    x.lineCap = x.lineJoin = 'round';
    for (const [soft_, lw] of [
      [7, 30],
      [2, 20],
    ]) {
      if ('filter' in x) x.filter = 'blur(' + soft_ + 'px)';
      else {
        x.shadowBlur = soft_ * 1.6;
        x.shadowColor = x.strokeStyle;
      }
      x.globalAlpha = soft_ > 5 ? 0.62 : 0.8;
      x.lineWidth = lw * Math.min(1, k / 100);
      x.beginPath();
      for (const s of t.strokes)
        s.forEach(([a, b], i) =>
          x[i ? 'lineTo' : 'moveTo'](a * k + 5 * Math.sin(b * 5 + a), -b * sy + 3 * Math.sin(a * 7)),
        );
      x.stroke();
    }
    this.tex = picture(c, { mip: true, flat: true });
  }
  reset() {
    this.t = 0;
    this.out = [0, 0, 0, 0, 0, 0];
    this.push = 0;
    this.wind = 0;
    this.slide = 0;
    this.seen = false;
  }
  salt() {
    const [x, y] = this.plate,
      r = Math.random;
    for (let i = 0; i < 26; i++)
      this.bits.add(
        i % 5 ? KIND.salt : KIND.pepper,
        x + (r() - 0.5) * 5,
        y + (r() - 0.5) * 4,
        7 + r() * 3,
        i % 5 ? 0.09 + 0.06 * r() : 0.07 + 0.05 * r(),
        [(r() - 0.5) * 22, (r() - 0.5) * 22, -30 * r()],
      );
  }
  ring() {
    this.push = 1;
    this.wind = 1;
    if (!this.slide) this.slide = 0.001;
    this.rings = (this.rings || 0) + 1;
  }
  run(dt, here) {
    this.t += dt;
    if (here) this.seen = true;
    if (this.seen)
      this.slips?.forEach((s, i) => {
        const at = (this.t0 ??= this.t),
          k = clamp((this.t - at - i * 0.55 - 0.1) / 1.5);
        this.out[i] = Math.floor(k * 26 + 0.001) / 26;
      });
    this.bits.run(dt, (x, y) => {
      const d = Math.hypot(x - this.plate[0], y - this.plate[1]) / this.plate[2];
      return d < 1 ? 0.78 + (1.0 * Math.max(0, d - 0.62)) / 0.38 : 0.02;
    });
    if (this.slide > 0.2 && this.slide < 0.75)
      this.bits.list = this.bits.list.filter(
        (b) => Math.hypot(b.x - this.plate[0], b.y - this.plate[1]) > this.plate[2],
      );
    this.push = Math.max(0, this.push - dt * 6);
    this.wind *= Math.exp(-dt * 1.5);
    if (this.slide) {
      this.slide += dt;
      if (this.slide > 0.75 && !this.turned) {
        this.turned = true;
        this.n++;
      }
      if (this.slide > 1.6) {
        this.slide = 0;
        this.turned = false;
      }
    }
  }
  draw(V, time) {
    this.slips.forEach((s, i) => {
      const o = this.out[i] * s[3];
      if (o < 0.1) return;
      this.p.slip.use({
        uRect: [s[0] - 0.3, s[1], s[2] + 0.6, o + 0.4],
        uView: V,
        uAt: [s[0] + s[2] / 2, s[1], 0, 0],
        uBox: [s[2], s[3], o, i + 1.3],
        uWay: [0.12 + this.wind * 1.1, 0.15 + 0.5 * this.wind, 0, 0],
        uT: time,
      });
      square();
    });
    const [x, y, R] = this.plate,
      k = this.slide,
      off = !k ? 0 : k < 0.75 ? 34 * (k / 0.75) ** 2.4 : -40 * (1 - smooth(0.75, 1.55, k));
    this.p.dish.use({
      uRect: [x + off - R - 0.1, y - R - 0.1, 2 * R + 0.2, 2 * R + 0.2],
      uView: V,
      uAt: [x + off, y, 0, R],
      uWord: this.tex,
      uSauce: [...SAUCE[this.n % 3], 1],
      uT: time,
    });
    square();
    const [bx, by] = this.bell;
    this.p.bell.use({ uRect: [bx - 4, by - 4, 8, 8], uView: V, uAt: [bx, by, this.push * 0.3, 0], uT: time });
    square();
    this.bits.draw(V);
  }
}
