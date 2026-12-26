/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Last thing at night: the plate, the crumbs, a wet cloth.
import { gl, Program, Sheet, WHOLE, cover, square, clamp, smooth, rng, TAU } from './gl.js';
import { BAKE, QUAD_V, NOISE, LINEN, BERRY } from './stuff.js';
import { OUT } from './props.js';
import { FOOD } from './pan.js';
import { Bits, KIND } from './bits.js';
export const STONE = BAKE(`uniform vec4 uPlate; uniform float uTall;
Stuff build(vec2 p){ float n=fb(p*.17),m=fb3(p*1.1),v=abs(fb3(p*.09+vec2(fb3(p*.23)*2.4,1.))-.5),v2=abs(fb3(p*.24+vec2(3.,fb3(p*.5)*1.2))-.5); Stuff s=Stuff(vec3(.017,.0205,.0215)*(.55+.95*n)*(.85+.3*m),.30+.18*m,0.,0.,.012*vn(p*9.)+.02*n); s.c=mix(s.c,vec3(.16,.17,.165),smoothstep(.014,.0,v)*.42*smoothstep(.3,.7,n)); s.c=mix(s.c,vec3(.11,.12,.118),smoothstep(.008,.0,v2)*.35);
 // the edge where the board stood, and the front edge of the stone
 vec2 q=p-uPlate.xy; float R=uPlate.z;
 { // fork
  vec2 f=q-vec2(-R-2.7,.4); float d=max(abs(f.x)-mix(.34,.62,smoothstep(1.5,9.,f.y)),max(-f.y-.2,f.y-9.6)); float he=max(abs(f.x)-1.16*sqrt(clamp((f.y+5.6)*.75,0.,1.))*smoothstep(.6,-1.2,f.y)-.30*smoothstep(-1.2,.6,f.y),max(-f.y-8.2,f.y-.4)); float ti=max(abs(f.x)-1.12,max(-f.y-8.6+.35*abs(f.x),f.y+3.6)); float gap=abs(fract((f.x+1.12)/.746*1.-.0)-.5); ti=max(ti,(.5-gap)*-.746+.0+.17); d=min(d,min(he>0.||f.y<-4.2?1e3:he,ti)); d=min(d,he<0.&&f.y>-4.3?he:1e3); Stuff m2=steel(p.yx*vec2(.6,.6)+9.,0.); m2.r=.17; m2.c=vec3(.66,.65,.62); m2.h=.35+dome(d,.32)*.55+.30*smoothstep(-2.,-8.,f.y); put(s,m2,smoothstep(.025,-.025,d)); }
 { // knife
  vec2 f=q-vec2(R+2.3,.4); float d=max(abs(f.x)-mix(.44,.58,smoothstep(1.5,9.,f.y)),max(-f.y+.6,f.y-9.6)); float bl=max(f.x-.55,max(-f.x-.62+.30*pow(clamp((-f.y-4.6)/4.,0.,1.),2.)*4.,max(-f.y-8.8,f.y-.8))); d=min(d,bl); Stuff m2=steel(p.yx*.6+30.,0.); m2.r=.15; m2.c=vec3(.66,.65,.62); m2.h=.35+dome(d,.32)*(f.y<.6?.35:.6); put(s,m2,smoothstep(.025,-.025,d)); }
 { float r=length(q); float t=clamp((r-R*.64)/(R*.36),0.,1.); Stuff b=Stuff(mix(vec3(.105,.165,.20),vec3(.20,.29,.33),.35*vn(q*1.3)+.5*fb3(q*2.6)),.15,0.,.1,.6+1.25*t*t+.010*sin(r*11.+vn(q))); vec4 c=cell(q*2.4); b.c=mix(b.c,vec3(.03),smoothstep(.07,.04,c.x)*step(.5,h1(c.zw))*.8); b.c=mix(b.c,vec3(.30,.17,.09),smoothstep(R-.22,R-.06,r)*.85); if(r>R-.2) b.h-=.25*pow(clamp((r-R+.2)/.2,0.,1.),2.); put(s,b,smoothstep(R+.02,R-.03,r)); }
 return s; }`);
// what has been spilt: x flour, y syrup and sauce, z how wet it is, w suds
const SPILL = `${NOISE} in vec2 vU; out vec4 o; uniform vec4 uBox,uKeep; void main(){ vec2 p=uBox.xy+vU*uBox.zw; float k=max(abs(p.x-uKeep.x)-uKeep.z,abs(p.y-uKeep.y)-uKeep.w); float far=smoothstep(-.6,2.2,k); float f=smoothstep(.56,.92,fb(p*.13+3.)+.16*fb3(p*.6))*.85; f+=.85*smoothstep(3.6,.3,length((p-uBox.zw*vec2(.84,.12))*vec2(.6,1.))+1.6*vn(p*.9)); float s=0.; for(int i=0;i<11;i++){ vec2 c=h2(vec2(float(i),4.))*uBox.zw+uBox.xy; float R=.25+1.3*pow(h1(vec2(float(i),7.)),2.); s=max(s,smoothstep(R+.12,R-.12,length(p-c)+.35*vn(p*1.7+float(i)))); } vec2 m=p-uBox.zw*vec2(.93,.36)-uBox.xy; float ring=smoothstep(.22,.05,abs(length(m)-3.9+.10*vn(m))+.16*vn(p*2.))*.8; s=max(s,ring)*smoothstep(.2,1.2,p.y); far*=smoothstep(.2,1.8,p.y); o=vec4(clamp(f,0.,1.)*far,s*smoothstep(-.2,1.,k),0.,0.); }`;
const WIPE = `${NOISE} in vec2 vU; out vec4 o; uniform sampler2D uS; uniform vec4 uBox,uFrom; uniform float uDt,uOn; void main(){ vec4 s=texture(uS,vU); vec2 p=uBox.xy+vU*uBox.zw; if(uOn>0.){ float d=seg(p,uFrom.xy,uFrom.zw+.001)+.5*(vn(p*2.2)-.5); float k=smoothstep(3.3,2.5,d); s.xy*=1.-k*vec2(.93,.80); s.z=max(s.z,k); s.w=max(s.w*.0+s.w,k*smoothstep(.42,.7,vn(p*1.3+uFrom.zw*.1))); } s.z=max(0.,s.z-uDt*.055*(.6+.8*vn(p*.7))); s.w=max(0.,s.w-uDt*.45); o=s; }`;
const FILM = `in vec2 vU,vP; layout(location=0) out vec4 oC; layout(location=1) out vec4 oG; layout(location=2) out vec4 oM; uniform sampler2D uS,uC,uG,uM; uniform float uT; uniform vec4 uBox; ${NOISE}
void main(){ vec2 vS=(vP-uBox.xy)/uBox.zw; vec4 s=texture(uS,vS); if(s.x+s.y+s.z<.02) discard; vec3 c=texture(uC,vU).rgb; c*=c; vec4 g=texture(uG,vU); vec4 m=texture(uM,vU); float low=smoothstep(.35,.10,g.z);
 float gr=vn(vP*23.)*.5+vn(vP*9.)*.5; float f=smoothstep(.95-s.x,1.35-s.x*.9,gr+.25*fb3(vP*1.1)); c=mix(c,vec3(.74,.70,.62),f*.86*low); m.x=mix(m.x,.9,f*low); g.xy+=(vec2(vn(vP*13.+vec2(.4,0.))-vn(vP*13.),vn(vP*13.+vec2(0.,.4))-vn(vP*13.)))*.7*f*low;
 float y=smoothstep(.35,.60,s.y)*low; vec2 e=vec2(.004,0.); vec2 sg=vec2(texture(uS,vS+e.xy).y-texture(uS,vS-e.xy).y,texture(uS,vS+e.yx).y-texture(uS,vS-e.yx).y); c=mix(c,c*.3+vec3(.085,.020,.003),y); m.x=mix(m.x,.05,y); g.xy=mix(g.xy,-sg*.7,y);
 float w=smoothstep(.02,.25,s.z)*(1.-y); float st=vn(vP*vec2(.7,6.)); float wet=w*smoothstep(.0,.6,s.z*1.5-.55*st*(1.-s.z)); c*=mix(1.,.62,wet*low); m.x=mix(m.x,.07+.05*st,wet*low); g.xy=mix(g.xy,vec2(cos(vP.x*1.7+1.8*sin(vP.y*1.1+.5)+.8*sin(vP.x*.6)),cos(vP.y*1.9+2.*sin(vP.x*1.2+2.)))*.055*(.4+.6*st),wet*low);
 if(s.w*low>.05) for(int k=0;k<2;k++){ vec4 b=cell(vP*(k==0?2.4:5.)+float(k)*9.); float R=(.16+.36*h1(b.zw))*step(h1(b.zw+3.),s.w*.42*low); if(b.x<R){ float x=b.x/R; vec2 d=normalize(vP*(k==0?2.4:5.)+float(k)*9.-b.zw-.5+.001); g.xy=d*x*1.6; m.x=.04; c=mix(c,vec3(.55,.58,.60),.10+.45*smoothstep(.72,1.,x)); } }
 oC=vec4(sqrt(c),1.); oG=vec4(g.xyz,1.); oM=vec4(m.xyz,1.); }`;
// three pancakes, however you left them, with syrup, butter and berries
const STACK = OUT(`uniform vec4 uBite[7]; uniform float uDone,uSyr; ${FOOD}${BERRY}
Stuff build(vec2 p,out float k){ k=0.; Stuff s=Stuff(vec3(0.),.3,0.,.3,0.); float base=.62,a=atan(p.y,p.x),l=length(p); vec2 cs=vec2(cos(a),sin(a)); float an=vn(cs*1.7+7.)*.72+vn(cs*3.1+2.)*.28; an*=an; float eaten=1e3; for(int j=0;j<7;j++) if(uBite[j].z>0.) eaten=min(eaten,length(p-uBite[j].xy)-uBite[j].z);
 float reach=2.7+7.4*pow(an,1.35); float pool=reach-l+.0; 
 if(l<8.4){ float pp=smoothstep(.0,.12,min(pool,1.)*step(4.6,l)+(eaten<.4?.0:0.)); float pg=clamp(pool,0.,1.); if(l>4.4&&pool>0.){ k=smoothstep(0.,.10,pool)*uSyr; s=Stuff(mix(vec3(.26,.085,.012),vec3(.085,.018,.002),pg),.05,0.,.5,base+.20*sqrt(pg)); } }
 float top=0.; for(int i=0;i<3;i++){ float fi=float(i); vec2 o=vec2(sin(fi*2.3+.6),cos(fi*3.1))*.24; vec2 q=p-o; float R=5.25-.10*fi+.16*sin(atan(q.y,q.x)*2.+fi)+.10*vn(vec2(atan(q.y,q.x)*4.,fi)); float d=R-length(q); d=min(d,eaten+.10*(vn(p*3.+fi*5.)-.5)+.14*(2.-fi)); if(d>0.){ float x=clamp(d/.42,0.,1.); float h=base+.05+fi*1.02+1.0*sqrt(x*(2.-x))-.10*smoothstep(1.4,.6,d); k=1.; float n=fb(rot(.6)*p*.8+fi*7.),rim=smoothstep(.22,.95,min(R-length(q),9.)); float bitten=smoothstep(.42,.05,eaten); float dose=uDone*(.72+.9*n)*rim; vec3 c=crust(dose)*(.92+.14*vn(rot(1.)*p*7.)); c=mix(c,vec3(.90,.70,.36),(1.-rim)*.6*step(uDone,3.)); c=mix(c,vec3(.90,.72,.40)*(.86+.22*vn(p*9.)),bitten*(1.-smoothstep(3.,6.,uDone)*.6)); s=Stuff(c,.42,0.,.55,h+.022*vn(rot(.8)*p*5.)-.05*bitten*vn(p*8.)); top=fi; } }
 if(k>.5&&l<5.6&&uSyr>0.&&eaten>.12){ float sy=smoothstep(.0,.16,reach-l+.12*(vn(p*1.6)-.5))*uSyr; float th=clamp((reach-l)*.7,0.,1.); s.c=mix(s.c,s.c*vec3(.60,.30,.08)+vec3(.022,.005,.0),sy*(.55+.4*th)); s.r=mix(s.r,.045,sy); s.h-=.022*vn(rot(.8)*p*5.)*sy; s.h+=.13*sqrt(clamp((reach-l)*2.,0.,1.))*sy-.03*sy; }
 { vec2 q=rot(.5)*(p-vec2(.35,-.5)); float d=box(q,vec2(1.05,.95),.34); if(d<0.&&eaten>.3){ s=Stuff(vec3(.93,.70,.26),.11,0.,.95,base+3.35+.55*sqrt(clamp(1.-pow(1.-clamp(-d/.4,0.,1.),2.),0.,1.))); k=1.; } }
 vec3 c; float ro,ss; for(int i=0;i<4;i++){ vec2 o=i==0?vec2(-1.7,.9):i==1?vec2(-.55,1.95):i==2?vec2(1.75,1.35):vec2(-2.35,-.75); float id=i==0?6.:i==1?21.:i==2?11.:33.; vec2 q=p-o; if(eaten<.5+.0||length(q)>1.1) continue; vec4 z=berry(q,i==0||i==2?1.05:.86,id,c,ro,ss); if(z.w>0.&&base+3.2+z.x*.95>s.h){ s=Stuff(c,ro,0.,ss,base+3.2+z.x*.95); k=1.; } }
 return s; }`);
const CLOTH = OUT(
  `uniform vec4 uCl; ${LINEN} Stuff build(vec2 p,out float k){ vec2 q=rot(uAt.w)*p; vec2 wv=(vec2(vn(q*.45+2.),vn(q*.45+7.))-.5)*.9; float d=box(q+wv,vec2(4.4,3.5),1.0); k=smoothstep(.03,-.03,d); Stuff s=linen(q*1.0+vec2(1.5,0.),q*1.0+vec2(5.8,0.),vec4(9.,8.,0.,0.)); float f=dot(q,normalize(vec2(.8,.6)))+.7*vn(q*.6); float bu=.55*pow(abs(sin(f*.95+uCl.x*.2)),2.2)+.45*fb3(q*.42+uCl.xy*.05); s.h=uAt.z+.35+1.15*bu*smoothstep(0.,1.6,-d)+.35*sqrt(clamp(-d/.6,0.,1.))+(s.h-.16)*.12; float wt=.62; s.c*=mix(1.,.62,wt); s.r=.7; return s; }`,
);
export class Last {
  constructor() {
    this.p = {
      spill: new Program(WHOLE, SPILL),
      wipe: new Program(WHOLE, WIPE),
      film: new Program(QUAD_V, FILM),
      stack: new Program(QUAD_V, STACK),
      cloth: new Program(QUAD_V, CLOTH),
    };
    this.s = [new Sheet('col'), new Sheet('col')];
    this.bits = new Bits(110);
    this.r = rng(12);
    this.bites = [];
    this.done = 1.6;
    this.cloth = { x: 60, y: 20, a: 0.3, px: 60, py: 20, sx: 0, sy: 0, z: 0 };
    this.off = 0;
    this.t = 0;
  }
  place(box, keep, plate, rest) {
    this.box = box;
    this.keep = keep;
    this.plate = plate;
    this.rest = rest;
    if (!this.held) {
      this.cloth.x = this.cloth.px = rest[0];
      this.cloth.y = this.cloth.py = rest[1];
    }
    const w = Math.min(420, box[2] * 9),
      h = (w * box[3]) / box[2];
    this.s.forEach((s) => s.size(w, h));
    this.old = true;
  }
  mess() {
    this.old = false;
    gl.disable(gl.BLEND);
    this.s[0].begin();
    this.p.spill.use({ uBox: this.box, uKeep: this.keep });
    cover();
    this.clean = 0;
    this.left = null;
    this.off = 0;
  }
  // whatever happened further up the page is down here now
  crumbs({ popcorn = 0, burnt = 0, cuts = 0 } = {}) {
    const r = this.r,
      B = this.bits,
      [, , w, h] = this.box,
      put = (k, s, n) => {
        for (let i = 0; i < n; i++) {
          let x,
            y,
            g = 0;
          do {
            x = r() * w + this.box[0];
            y = r() * h + this.box[1];
          } while (
            g++ < 12 &&
            (Math.hypot(x - this.plate[0], y - this.plate[1]) < this.plate[2] + 0.6 ||
              (Math.abs(x - this.keep[0]) < this.keep[2] + 0.6 &&
                Math.abs(y - this.keep[1]) < this.keep[3] + 0.6))
          );
          B.add(k, x, y, 0.05, s * (0.7 + 0.7 * r()), [0, 0, 0], {
            down: true,
            a: r() * TAU,
            id: Math.floor(r() * 97),
          });
        }
      };
    B.list = [];
    put(KIND.crumb, 0.24, 34);
    put(KIND.pepper, 0.1, 14);
    put(KIND.leaf, 0.5, 3 + Math.min(6, cuts / 3));
    put(KIND.popcorn, 0.72, popcorn);
    put(KIND.burnt, 0.34, burnt);
  }
  bite(x, y) {
    if (this.bites.length >= 7) {
      this.bites = [];
      return 'more';
    }
    const [px, py] = this.plate;
    if (x === undefined) {
      const a = -0.5 + this.bites.length * 0.92;
      x = px + Math.cos(a) * 4.7;
      y = py + Math.sin(a) * 4.7;
    }
    const d = Math.max(0.01, Math.hypot(x - px, y - py)),
      k = Math.max(d, 4.0 - this.bites.length * 0.32) / d;
    this.bites.push([(x - px) * k, (y - py) * k, 1.75 + 0.35 * this.r(), 0]);
    for (let i = 0; i < 7; i++)
      this.bits.add(KIND.crumb, x, y, 3, 0.1 + 0.12 * this.r(), [
        (this.r() - 0.5) * 44,
        (this.r() - 0.3) * 44,
        24 * this.r(),
      ]);
    return 'bite';
  }
  wipe(x, y, on = true) {
    this.held = on ? 1.2 : 0;
    this.to = [x, y];
  }
  auto() {
    const [bx, by, w, h] = this.box;
    this.way = [];
    const rows = Math.ceil(h / 4.2);
    for (let i = 0; i < rows; i++) {
      const y = by + ((i + 0.5) * h) / rows,
        a = [bx + 2, y],
        b = [bx + w - 2, y];
      this.way.push(...(i % 2 ? [b, a] : [a, b]));
    }
  }
  run(dt, here) {
    this.t += dt;
    if (this.old) this.mess();
    const c = this.cloth;
    if (this.way?.length) {
      const [x, y] = this.way[0],
        dx = x - c.x,
        dy = y - c.y,
        d = Math.hypot(dx, dy),
        s = 62 * dt;
      if (d < s) this.way.shift();
      this.to = [c.x + (dx / (d || 1)) * Math.min(d, s), c.y + (dy / (d || 1)) * Math.min(d, s)];
      this.held = 0.3;
      c.x = this.to[0];
      c.y = this.to[1];
    }
    if (this.held > 0) {
      this.held -= dt;
      if (this.to && !this.way?.length) {
        const k = 1 - Math.exp(-dt * 24);
        c.x += (this.to[0] - c.x) * k;
        c.y += (this.to[1] - c.y) * k;
      }
    } else if (this.home) {
      const k = 1 - Math.exp(-dt * 2.2);
      c.x += (this.rest[0] - c.x) * k;
      c.y += (this.rest[1] - c.y) * k;
    }
    const vx = c.x - c.px,
      vy = c.y - c.py,
      sp = Math.hypot(vx, vy),
      pushing = sp > 0.01;
    c.sx += vx;
    c.sy += vy;
    c.a += clamp(vx * 0.02, -0.05, 0.05) - (c.a - 0.3) * dt * 0.8;
    if (here || pushing) {
      gl.disable(gl.BLEND);
      this.s[1].begin();
      this.p.wipe.use({
        uS: this.s[0].t[0],
        uBox: this.box,
        uFrom: [c.px, c.py, c.x, c.y],
        uDt: dt,
        uOn: pushing ? 1 : 0,
      });
      cover();
      this.s.reverse();
    }
    if (pushing)
      for (const b of this.bits.list) {
        const dx = b.x - c.x,
          dy = b.y - c.y;
        if (Math.abs(dx) < 4.6 && Math.abs(dy) < 3.8 && b.z < 1.2) {
          b.x += vx * 1.02 + Math.sign(dx) * 0.06;
          b.y += vy * 1.02;
          b.a += sp * 0.3;
        }
      }
    c.px = c.x;
    c.py = c.y;
    const [bx, by, bw, bh] = this.box;
    this.bits.list = this.bits.list.filter(
      (b) => b.x > bx - 0.5 && b.x < bx + bw + 0.5 && b.y > by - 0.5 && b.y < by + bh + 0.5,
    );
    this.bits.run(
      dt,
      (x, y) => {
        const d = Math.hypot(x - this.plate[0], y - this.plate[1]);
        return d < this.plate[2] ? 0.85 + 1.1 * smooth(0.7, 1, d / this.plate[2]) : 0.05;
      },
      (b, s) => this.on?.land?.(b, s),
    );
    this.poll = (this.poll || 0) - dt;
    if (this.poll < 0 && here && this.wiped()) {
      this.poll = 1;
    }
  }
  wiped() {
    const s = this.s[0],
      read = (this.pix ||= new Uint8Array(s.w * s.h * 4));
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.f);
    gl.readPixels(0, 0, s.w, s.h, gl.RGBA, gl.UNSIGNED_BYTE, read);
    let m = 0;
    for (let i = 0; i < read.length; i += 4 * 7) m += read[i] + read[i + 1] * 2;
    if (this.left === null) this.left = Math.max(1, m);
    this.clean = 1 - m / this.left;
    return true;
  }
  draw(p, V, time) {
    if (this.old) {
      const f = gl.getParameter(gl.FRAMEBUFFER_BINDING),
        v = gl.getParameter(gl.VIEWPORT);
      this.mess();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.viewport(...v);
    }
    gl.disable(gl.BLEND);
    const S = this.box;
    this.p.film.use({
      uRect: p.box,
      uBox: S,
      uView: V,
      uS: this.s[0].t[0],
      uC: p.a.t[0],
      uG: p.g.t[0],
      uM: p.a.t[1],
      uT: time,
    });
    square();
    gl.enable(gl.BLEND);
    const [x, y] = this.plate,
      b = new Float32Array(28);
    this.bites.forEach((q, i) => b.set(q, i * 4));
    if (this.bites.length < 7) {
      this.p.stack.use({
        uRect: [x - 8.2, y - 8.2, 16.4, 16.4],
        uView: V,
        uAt: [x, y, 0, 0],
        uBite: b,
        uDone: this.done,
        uSyr: 1,
        uT: time,
      });
      square();
    }
    this.bits.draw(V);
    const c = this.cloth;
    this.p.cloth.use({
      uRect: [c.x - 5.8, c.y - 5.2, 11.6, 10.4],
      uView: V,
      uAt: [c.x, c.y, 0, c.a],
      uCl: [c.sx * 0.4, c.sy * 0.4, 0, 0],
      uT: time,
    });
    square();
  }
}
