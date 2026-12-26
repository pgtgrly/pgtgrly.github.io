/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last morning. You step back and there is a window round the glass; the sun dries it; and somebody small lives on the sill outside.
import { TAU, clamp, mix, smooth } from './kit/shape.js';

const HEAD = '#version 300 es\nprecision highp float;\n',
  NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);} float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;
// the stone outside, still wet: it shows the sky, a long glare from the sun, and whoever is standing on it
const STONE = [
  HEAD +
    `in vec2 p;uniform vec4 uBox;uniform float uA;out vec2 w;void main(){w=mix(uBox.xy,uBox.zw,p*.5+.5);gl_Position=vec4(w.x/uA*2.-1.,1.-w.y*2.,0,1);}`,
  HEAD +
    NOISE +
    `
in vec2 w;uniform vec4 uBox,uWho[4],uCrumb[14],uEye;uniform vec3 uDrip;uniform float uSoft,uPx;out vec4 o; // uEye: vanishing point x and y, the sill's height, where the sun stands
void main(){float dy=w.y-uEye.y,Z=uEye.z/dy,X=(w.x-uEye.x)*Z;float far=1.36,e=max(uPx*1.4,uSoft*.03);float a=smoothstep(uEye.z/far-e,uEye.z/far+e,dy);if(a<=0.)discard;
 vec2 q=vec2(X,Z)*vec2(9.,7.);float n=fb(q),m=vn(vec2(X*90.,Z*70.)),pud=smoothstep(.40,.58,fb(vec2(X,Z)*vec2(4.6,8.)+2.7));float ring=0.;{vec2 d=vec2(X-uDrip.x,(Z-uDrip.y)*1.);float r=length(d),t=uDrip.z;ring=t<1.?sin((r-t*.16)*170.)*exp(-pow((r-t*.16)*34.,2.))*(1.-t):0.;}
 vec3 c=vec3(.135,.120,.115)*(.62+.6*n+.25*m);c+=vec3(.55,.30,.13)*.18*(1.-pud);
 vec3 sky=mix(vec3(1.05,.66,.38),vec3(.42,.46,.66),smoothstep(1.,1.36,Z)*.55);float rip=(vn(vec2(X*22.,Z*46.))-.5)*.9+ring*1.6;c=mix(c,sky*(.60+.30*rip),pud*.62);
 float g=exp(-pow((w.x-uEye.w+rip*.030)/(.050+.05*pud),2.))+.32*exp(-pow((w.x-uEye.w)/.19,2.));c+=vec3(1.,.66,.30)*g*(pud*1.9+.42*step(.80,m)*m+.10)*(1.+.8*rip);
 c+=vec3(1.,.70,.36)*.9*smoothstep(1.30,1.36,Z);
 for(int i=0;i<4;i++){vec4 b=uWho[i];if(b.z<=0.)continue;vec2 d=vec2(X-b.x-(b.x-(uEye.w-uEye.x))*(b.y-Z)*.55,Z-b.y);float down=clamp(-d.y/(b.z*2.2),0.,1.);float s=exp(-pow(d.x/(b.z*(.10+.36*smoothstep(.05,.45,down)+uSoft)),2.))*smoothstep(.05,-.02,d.y)*(1.-.35*down);s=max(s,.8*exp(-dot(d*vec2(1.,1.4),d*vec2(1.,1.4))/(b.z*b.z*.030)));c*=1.-.86*s*b.w;}
 for(int i=0;i<14;i++){vec4 b=uCrumb[i];if(b.z<=0.)continue;vec2 d=vec2(w.x-(uEye.x+b.x/b.y),w.y-(uEye.y+uEye.z/b.y)+b.w);float r=length(d*vec2(1.,1.35))/b.z;float k=smoothstep(1.,.70,r+.35*(vn(w*900.+b.x*50.)-.5));c*=1.-.55*exp(-pow(length((d-vec2(0.,b.w+b.z*.8))*vec2(1.,2.2))/b.z*.8,2.));c=mix(c,mix(vec3(.42,.25,.10),vec3(1.7,1.12,.55),smoothstep(.3,-.9,d.y/b.z)),k);}
 o=vec4(c*a,a);}`,
];
// a sparrow, worked out like a little sculpture for every picture: head, body, folded or beating wings, against the light
const BIRD = [
  HEAD +
    `in vec2 p;uniform vec4 uAt;uniform vec2 uHalf;uniform float uA;out vec2 q;void main(){q=p*uHalf;vec2 w=uAt.xy+vec2(q.x,-q.y)*uAt.z;gl_Position=vec4(w.x/uA*2.-1.,1.-w.y*2.,0,1);}`,
  HEAD +
    NOISE +
    `
in vec2 q;uniform vec4 uAt,uPose,uWing,uMore;uniform float uSoft,uPx;out vec4 o; // uPose: heading, lean, head round, head down. uWing: open, beat, puffed up, which bird. uMore: legs, blink, roll, to the sun
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);} float el(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);} float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;} float cap(vec3 p,vec3 a,vec3 b,float r){vec3 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r;}
vec3 A,H,WN;float dh,dw,kind;
float map(vec3 p){vec3 b=p;vec2 v=vec2(.0,-.24);b.xy=v+R(uPose.y)*(b.xy-v);vec3 a=b-vec3(-.03,-.05,0.);a.xy=R(.62)*a.xy;A=a;float u=1.+uWing.z*.20;
 float d=el(a,vec3(.330,.205*u,.195*u));d=sm(d,el(a-vec3(.13,-.045,0.),vec3(.205,.190*u,.185*u)),.09);
 vec3 h=b-vec3(.190,.205,0.);h.xz=R(uPose.z)*h.xz;h.xy=R(uPose.w)*h.xy;H=h;dh=el(h-vec3(.0,.040,0.),vec3(.172,.150,.146)*(1.+uWing.z*.05));d=sm(d,dh,.10);
 vec3 t=a-vec3(-.50,.015,0.);t.xy=R(-.10)*t.xy;vec3 tb=abs(t)-vec3(.23,.006,.034+.030*clamp(-t.x*2.+.4,0.,1.));float dt=length(max(tb,0.))+min(max(tb.x,max(tb.y,tb.z)),0.)-.010;d=min(d,dt);
 float z=abs(a.z);if(uWing.x<.5){vec3 w=vec3(a.x+.105,a.y-.040,z-.162*u);w.xz=R(-.20)*w.xz;w.xy=R(.10)*w.xy;WN=w;dw=el(w,vec3(.335,.118,.050));dw+=.004*sin(w.y*95.+w.x*18.);d=min(d,dw);}
 else{vec3 w=vec3(a.x-.03,a.y-.07,z-.12);w.yz=R(uWing.y*(1.+w.z*.5))*w.yz;WN=w;float s=clamp(w.z/.74,0.,1.);vec3 e=vec3(w.x+.05+.16*s*s,w.y,w.z-.37);dw=el(e,vec3(.19*(1.-.25*s),.016,.40))*.8;d=min(d,dw);}
 kind=0.;vec3 k=h-vec3(0.,0.,0.);float f=clamp((k.x-.12)/.155,0.,1.);float bk=length((k-vec3(mix(.12,.275,f),mix(.036,.010,f),0.))*vec3(1.,1.,1.15))-mix(.052,.004,f);if(bk<d){d=bk;kind=1.;}
 float ey=length(vec3(k.x-.080,k.y-.066,abs(k.z)-.124))-.0285;if(ey<d){d=ey;kind=2.;}
 if(uMore.x>.05){float lz=abs(p.z)-.075;float g=cap(vec3(p.x,p.y,lz),vec3(-.01,-.24,0.),vec3(.0,-.47,.0),.0100);g=min(g,cap(vec3(p.x,p.y,abs(lz)),vec3(.0,-.475,.0),vec3(.095,-.490,.034),.0080));g=min(g,cap(vec3(p.x,p.y,lz),vec3(.0,-.475,0.),vec3(.11,-.490,.0),.0082));g=min(g,cap(vec3(p.x,p.y,lz),vec3(.0,-.475,0.),vec3(-.075,-.490,.0),.0078));if(g<d){d=g;kind=3.;}}
 return d;}
mat3 M;float at(vec3 s){return map(M*s);}
void main(){vec2 s=q;s=R(uMore.z)*s;float px=uPx/uAt.z;
 if(uSoft>0.){float h=uPose.x,c=cos(h);float d=length((s-vec2(-.03*c,-.05))/vec2(mix(.22,.32,abs(c)),.27))-1.;d=min(d*.26,length(s-vec2(.19*c,.24))-.16);d=min(d,length(max(abs(s-vec2(-.42*c,-.30))-vec2(.20*abs(c),.03),0.))-.03);if(uWing.x>.5)d=min(d,length((s-vec2(0.,.12))/vec2(.75,.20))*.2-.2);float a=smoothstep(uSoft,-uSoft*.6,d)*uAt.w;if(a<.004)discard;o=vec4(vec3(.10,.075,.06)*a,a);return;}
 float ch=cos(uPose.x),sh=sin(uPose.x),pt=.20;mat3 Y=mat3(ch,0.,-sh,0.,1.,0.,sh,0.,ch),X=mat3(1.,0.,0.,0.,cos(pt),sin(pt),0.,-sin(pt),cos(pt));M=transpose(Y*mat3(1.))*1.;M=mat3(ch,0.,-sh,0.,1.,0.,sh,0.,ch);M=M*X;
 float z=.95,near=9.,d=0.;bool hit=false;vec3 p;for(int i=0;i<44;i++){p=vec3(s,z);d=at(p);near=min(near,d);if(d<.0016){hit=true;break;}z-=d*.86;if(z<-.95)break;}
 float fl=.010+.010*vn(s*70.);float cov=hit?1.:smoothstep(max(px*1.3,fl),0.,near);if(cov<=.01)discard;if(!hit){z=.0;for(int i=0;i<10;i++){float d2=at(vec3(s,z));z-=(d2-near)*.6;} p=vec3(s,z);d=at(p);}
 float K=kind;vec3 a=A,h=H,w=WN;float hd=dh,wd=dw;vec2 e=vec2(.0045,-.0045);vec3 N=normalize(e.xyy*at(p+e.xyy)+e.yyx*at(p+e.yyx)+e.yxy*at(p+e.yxy)+e.xxx*at(p+e.xxx));
 float girl=uWing.w,n=fb(a.xz*vec2(16.,40.)+uMore.y),n2=fb(vec2(a.x*42.,a.y*60.+a.z*50.));vec3 c;
 if(K>2.5)c=vec3(.23,.115,.085);else if(K>1.5)c=vec3(.006);else if(K>.5)c=mix(vec3(.045,.042,.045),vec3(.34,.22,.12),girl);
 else{vec3 brown=mix(vec3(.30,.135,.050),vec3(.33,.205,.110),girl),buff=mix(vec3(.37,.325,.285),vec3(.43,.33,.225),girl),dark=vec3(.035,.024,.018);
  float back=smoothstep(.02,.13,a.y+a.x*.05);c=mix(buff*(.80+.35*n2),mix(brown,dark,smoothstep(.50,.62,vn(vec2(a.x*7.,a.z*46.+3.)))),back);c*=.80+.34*vn(vec2(a.x*9.,a.z*30.+5.));c=mix(c,vec3(.52,.49,.45),smoothstep(-.08,-.19,a.y)*.45);if(a.x<-.30)c=mix(brown*.6,dark,.5+.5*sin(a.z*140.));
  if(wd<.012){float f=w.y*9.+w.x*1.4,l=abs(fract(f*1.6)-.5)*2.;c=mix(mix(brown*.9,dark,smoothstep(.25,.75,l)),vec3(.58,.40,.22),smoothstep(.82,.98,l)*.8);c=mix(c,vec3(.70,.64,.55),smoothstep(.020,.006,abs(w.x-.115+w.y*.5+.010*sin(w.y*120.)))*smoothstep(-.09,.02,w.y+.05)*(.75-.45*girl));c*=.75+.45*n2;if(uWing.x>.5){float r=abs(fract(w.x*22.+w.z*6.)-.5)*2.;c=mix(mix(brown,dark,.45),vec3(.42,.29,.19),smoothstep(.75,1.,r)*.45);}}
  if(hd<.030){float y=h.y,x=h.x,zz=abs(h.z);vec3 crown=mix(vec3(.225,.205,.200),brown*.8,girl),chest=mix(vec3(.255,.090,.035),brown*.9,girl),cheek=mix(vec3(.62,.585,.54),buff*.9,girl);vec3 hc=mix(cheek,chest,smoothstep(.045,.085,y+smoothstep(.0,-.12,x)*.10));hc=mix(hc,crown,smoothstep(.105,.135,y-zz*.10+x*.04));hc=mix(hc,dark,(1.-girl)*smoothstep(.017,.006,abs(y-.050))*smoothstep(.075,.115,x)*smoothstep(.03,.07,zz));hc=mix(hc,dark*.8,(1.-girl)*smoothstep(.030,.0,y-.020)*smoothstep(.02,.07,x+(.04-y)*.35)*smoothstep(.074,.052,zz+(y+.03)*.12));hc=mix(hc,vec3(.66,.55,.40),girl*smoothstep(.022,.008,abs(y-.088))*smoothstep(.04,-.02,x));c=mix(c,hc*(.82+.3*n2),smoothstep(.030,.0,hd));}c=mix(c,dark*.8,(1.-girl)*smoothstep(.070,.045,abs(h.z)-h.y*.05)*smoothstep(.0,.05,h.x)*smoothstep(-.215,-.150,h.y)*smoothstep(.02,-.02,h.y));
  c*=.86+.22*vn(vec2(a.x*30.,a.y*24.-a.z*24.));}
 if(K<.5)N=normalize(N+.24*vec3(n2-.5,n-.5,0.));
 float up=N.y,face=max(N.z,0.),rim=pow(1.-face,2.2);vec3 Li=vec3(.52,.58,.76)*(.42+.58*max(up,0.))+vec3(.40,.31,.26)*face*.46+vec3(.95,.52,.22)*max(-up,0.)*.42;vec3 col=c*Li*1.35;
 float sun=.22+.78*smoothstep(-.45,.55,up)*(.7+.3*N.x*uMore.w);col+=(c*2.0+.16)*vec3(1.,.60,.26)*rim*2.7*sun;if(K<.5)col+=vec3(1.,.55,.22)*pow(rim,3.)*1.3*sun;if(!hit)col+=vec3(1.,.62,.28)*.55*sun;
 if(K>1.5&&K<2.5){col=vec3(.012)+vec3(.9,.95,1.)*smoothstep(.93,.985,dot(N,normalize(vec3(-.30,.52,.80))))*1.5+vec3(1.,.6,.3)*rim*.8;if(uMore.y>.5)col=vec3(.24,.21,.19);}
 col*=mix(.45,1.,smoothstep(-.52,-.05,s.y));o=vec4(col*cov*uAt.w,cov*uAt.w);}`,
];

const N = 4;
export class Sill {
  constructor(gx, r, sound) {
    this.gx = gx;
    this.r = r;
    this.sound = sound; // sound('sash', { gain })
    const mk = (v, f) => gx.make(v, f);
    this.stone = mk(...STONE);
    this.birdP = mk(...BIRD);
    this.lift = 0;
    this.want = 0;
    this.speed = 0;
    this.burn = 0;
    this.on = 0;
    this.crumbs = [];
    this.drip = [0, 1.2, 9];
    this.next = 1;
    this.who = Array.from({ length: N }, (_, i) => ({
      i,
      st: 'away',
      wait: 0.2 + i * 0.9,
      X: 0,
      Y: 0,
      Z: 9,
      h: 0,
      hx: 0,
      hy: 0,
      ht: 0,
      hd: 0,
      lean: 0,
      wing: 0,
      beat: 0,
      puff: 0,
      girl: [0, 1, 0, 1][i],
      t: 0,
      look: 0,
      act: 1 + i,
      roll: 0,
      size: [1, 0.95, 1.05, 0.92][i],
    }));
    this.uni = { who: new Float32Array(16), crumb: new Float32Array(56) };
  }
  // where the bars go, in heights of the pane: three lights, the second of which opens
  layout(W, H, tall, note) {
    const A = W / H,
      V = this.gx.view;
    this.A = A;
    this.tall = tall;
    this.eye = [((-V[0] / V[2]) * 0.5 + 0.5) * A, 0.5 + (V[1] / V[3]) * 0.5];
    this.sun = [(((0.016 - V[0]) / V[2]) * 0.5 + 0.5) * A, 0.5 - ((0.095 - V[1]) / V[3]) * 0.5];
    if (tall) {
      const m = 0.02,
        b = Math.min(0.8, note.top / H - 0.03);
      this.panes = [
        [m, 0.022, A - m, 0.262],
        [m, 0.284, A - m, b - 0.02],
        [m, b, A - m, 0.978],
      ];
      this.mid = [A / 2, 0.14];
    } else {
      const m = 0.036,
        k = A / 2;
      this.panes = [
        [m, 0.04, k - 0.02, 0.912],
        [k + 0.02, 0.04, A - m, 0.912],
        [-9, -9, -8, -8],
      ];
      this.mid = [A * 0.26, 0.46];
    }
    const [x0, y0, x1, y1] = this.panes[1];
    this.yn = y1 + (tall ? 0.004 : 0.01);
    this.h = this.yn - this.eye[1];
    this.x0 = x0;
    this.x1 = x1;
    this.n = tall ? 3 : 4;
    this.unit = tall ? 0.122 : 0.152;
    this.full = (y1 - y0) * (tall ? 0.8 : 0.74);
    this.sash = tall ? [0.013, 0.03] : [0.018, 0.042];
  }
  place(z, m = 1) {
    return [mix(this.x0 + 0.055 * m, this.x1 - 0.055 * m, this.r()) - this.eye[0], z];
  }
  open(k = this.want < 0.5 ? 1 : 0) {
    this.want = k;
    if (k === 1) this.sound('sash');
    this.fright(0.35);
    return k;
  }
  fright(p = 1, x = null) {
    let far = 0;
    for (const b of this.who)
      if (
        b.st === 'sit' &&
        (x === null || Math.abs(this.eye[0] + b.X / b.Z - x) < 0.16 || this.r() < p * 0.4)
      ) {
        if (this.r() > p && x === null) {
          b.puff = 0;
          b.act = 0.3;
          continue;
        }
        b.st = 'up';
        b.t = -this.r() * 0.16;
        b.from = [b.X, b.Y, b.Z];
        b.to = [(this.r() - 0.5) * 9, 3 + this.r() * 3, 13];
        b.wait = 1 + this.r() * 2.2 + b.i * 0.6;
        far++;
      }
    if (far) this.sound('wings', { gain: 0.3 + far * 0.2 });
    return far;
  }
  feed() {
    for (let i = 0; i < 7; i++) {
      const [X, Z] = this.place(1.06 + this.r() * 0.2, 1.4);
      if (this.crumbs.length > 13) this.crumbs.shift();
      this.crumbs.push({ X: X * Z, Z, s: mix(0.0055, 0.0095, this.r()), y: 0.16 + this.r() * 0.1, v: 0 });
    }
    for (const b of this.who) {
      if (b.st === 'away') b.wait = Math.min(b.wait, 0.3 + this.r() * 1.4);
      b.act = 0.15 + this.r() * 0.4;
    }
  }
  sit(b, X, Z) {
    Object.assign(b, {
      st: 'sit',
      X,
      Z,
      Y: -this.h,
      wing: 0,
      t: 0,
      act: 0.4 + this.r(),
      hop: null,
      peck: 0,
      lean: 0,
      roll: 0,
      legs: 1,
    });
  }
  // everyone where they would be after a while: for a picture that stands still
  settle(open) {
    this.want = this.lift = open;
    this.burn = 1;
    const xs = this.tall ? [0.2, 0.52, 0.8] : [0.17, 0.4, 0.62, 0.86],
      hs = [0.35, 2.45, 1.15, 2.9];
    this.who.forEach((b, i) => {
      if (i >= this.n) return;
      const x = mix(this.x0, this.x1, xs[i]) - this.eye[0],
        Z = [1.1, 1.17, 1.07, 1.2][i];
      this.sit(b, x * Z, Z);
      b.h = hs[i];
      b.hx = b.ht = [0.7, -0.4, 0.35, -0.9][i];
      b.hy = b.hd = [0, 0.1, -0.08, 0][i];
      b.puff = [0, 0.8, 0.1, 0.3][i];
    });
  }
  step(dt, S) {
    this.on = S.on;
    if (S.on <= 0) {
      if (this.lift || this.burn || this.crumbs.length) {
        this.lift = this.want = this.burn = 0;
        this.crumbs = [];
        this.touched = 0;
        for (const b of this.who) {
          b.st = 'away';
          b.wait = 0.2 + b.i * 0.8;
        }
        this.say?.(0);
      }
      return;
    }
    const r = this.r,
      was = this.lift;
    this.speed += ((this.want - this.lift) * 26 - this.speed * 9.2) * dt;
    this.lift = clamp(this.lift + this.speed * dt, -0.01, 1.03);
    if (S.dry) this.burn = Math.min(1, this.burn + dt * (this.lift > 0.3 ? 0.6 : 0.3));
    if (Math.abs(this.speed) > 1.2 && was < 0.8) this.fright(dt * 3);
    this.drip[2] += dt * 1.1;
    if ((this.next -= dt) < 0) {
      this.next = 1.6 + r() * 3.5;
      const [X, Z] = this.place(1.05 + r() * 0.25);
      this.drip = [X * Z, Z, 0];
    }
    for (const c of this.crumbs)
      if (c.y > 0) {
        c.v += dt * 1.6;
        c.y = Math.max(0, c.y - c.v * dt);
      }
    for (const b of this.who) {
      if (b.i >= this.n) continue;
      b.t += dt;
      const ease = (k, v, s) => (b[k] += (v - b[k]) * Math.min(1, dt * s));
      if (b.st === 'away') {
        if (S.on > 0.95 && this.burn > 0.25 && (b.wait -= dt) < 0) {
          let X,
            Z,
            tries = 0;
          do {
            [X, Z] = this.place(1.06 + r() * 0.16);
            X *= Z;
          } while (
            tries++ < 9 &&
            this.who.some(
              (o) =>
                o !== b &&
                (o.st === 'sit' || o.st === 'in') &&
                Math.abs((o.st === 'in' ? o.to[0] : o.X) - X) < this.unit * 0.95,
            )
          );
          b.st = 'in';
          b.t = 0;
          b.from = [mix(-2.4, 2.4, r()), 2.4 + r() * 2.4, 13];
          b.to = [X, -this.h, Z];
        }
      } else if (b.st === 'in' || b.st === 'up') {
        const inn = b.st === 'in',
          T = inn ? 2.0 : 1.5,
          k0 = clamp(b.t / T),
          k = inn ? 1 - (1 - k0) ** 1.7 : k0 ** 1.45,
          f = b.from,
          g = b.to,
          q = mix(1 / f[2], 1 / g[2], k);
        const x0 = b.X / b.Z;
        b.Z = 1 / q;
        const sx =
            mix(f[0] / f[2], g[0] / g[2], inn ? k : k ** 0.8) + Math.sin(k0 * 9 + b.i) * 0.02 * (1 - k0),
          sy =
            mix(f[1] / f[2], g[1] / g[2], inn ? k : k ** 0.7) + Math.sin(k0 * Math.PI) * (inn ? 0.11 : 0.1);
        b.X = sx * b.Z;
        b.Y = sy * b.Z;
        const vx = (sx - x0) / Math.max(dt, 1e-3);
        b.wing = 1;
        const glide = Math.sin(k0 * 17 + b.i) > 0.55 && k0 < 0.7 && inn;
        b.beat = glide ? -0.35 : Math.sin(b.t * 62 + b.i) * 1.15 - 0.15;
        b.legs = inn ? smooth(0.75, 0.95, k0) : smooth(0.22, 0.08, k0);
        b.lean = inn ? mix(0.55, -0.55, smooth(0.7, 0.97, k0)) : mix(-0.45, 0.35, smooth(0, 0.3, k0));
        const head = inn ? (vx > 0 ? 0.75 : 2.4) : b.to[0] > b.X ? -0.7 : 3.8;
        ease('h', head, 9);
        b.hx *= 1 - Math.min(1, dt * 8);
        if (k0 >= 1) {
          if (inn) {
            this.sit(b, g[0], g[2]);
            b.dip = 1;
            if (b.h > Math.PI) b.h -= TAU;
          } else {
            b.st = 'away';
            b.Z = 20;
          }
        }
      } else {
        // standing about: quick turns of the head, short hops, a look at you, a crumb
        b.dip = (b.dip || 0) * Math.exp(-dt * 9);
        if (b.hop) {
          const h = b.hop;
          h.k = Math.min(1, h.k + dt / h.T);
          b.X = mix(h.a[0], h.b[0], h.k);
          b.Z = mix(h.a[1], h.b[1], h.k);
          b.Y = -this.h + Math.sin(h.k * Math.PI) * h.up;
          b.lean = -0.25 * Math.sin(h.k * Math.PI);
          ease('h', h.h, 16);
          if (h.k >= 1) {
            b.hop = null;
            b.dip = 0.7;
          }
        } else if (b.peck > 0) {
          b.peck -= dt;
          const k = Math.sin(clamp(b.peck / 0.5) * Math.PI * 2 - 0.4);
          b.lean = Math.max(0, 0.5 + 0.62 * k);
          b.hd = 0.5;
          if (b.peck <= 0) {
            b.lean = 0;
            b.hd = -0.1;
            if (b.eat) {
              this.crumbs = this.crumbs.filter((c) => c !== b.eat);
              b.eat = null;
            }
          }
        } else {
          ease('lean', b.dip * 0.3, 14);
          let c = null,
            m = 9;
          for (const q of this.crumbs)
            if (q.y <= 0 && !this.who.some((o) => o !== b && (o.eat === q || o.goal === q))) {
              const d = Math.hypot(q.X - b.X, q.Z - b.Z);
              if (
                d < m &&
                !this.who.some(
                  (o) => o !== b && o.st === 'sit' && Math.abs(o.X - q.X) < Math.min(d, this.unit * 0.62),
                )
              ) {
                m = d;
                c = q;
              }
            }
          b.goal = c;
          if (b.knock) {
            b.knock -= dt;
            ease('h', 1.45, 8);
            b.ht = 0;
            const k = b.knock % 0.55;
            b.lean = k < 0.16 ? Math.sin((k / 0.16) * Math.PI) * 0.34 : 0;
            if (k < 0.16 && !b.tk) {
              b.tk = 1;
              this.sound('peck');
              this.tapped = [this.eye[0] + b.X / b.Z, this.yn - this.unit * 0.75];
            }
            if (k > 0.2) b.tk = 0;
            if (b.knock <= 0) b.knock = 0;
          } else if (c && (b.act -= dt) < 0) {
            const dx = c.X - b.X,
              dz = c.Z - b.Z,
              reach = this.unit * 0.4;
            if (Math.abs(dx) < reach * 1.25 && Math.abs(dz) < 0.05) {
              b.h = dx > 0 ? 0.25 : Math.PI - 0.25;
              b.eat = c;
              b.peck = 1.0;
              b.act = 0.25 + r() * 0.5;
            } else {
              const tx = c.X - Math.sign(dx || 1) * reach,
                k = Math.min(1, 0.085 / Math.max(0.01, Math.hypot(tx - b.X, dz)));
              b.hop = {
                k: 0,
                T: 0.17,
                a: [b.X, b.Z],
                b: [mix(b.X, tx, k), mix(b.Z, c.Z, k)],
                up: 0.022,
                h: dx > 0 ? 0.25 : Math.PI - 0.25,
              };
              b.act = 0.1 + r() * 0.12;
            }
          } else if (!c && (b.act -= dt) < 0) {
            b.act = 0.7 + r() * 3;
            const k = r();
            if (k < 0.42) {
              const dir = r() < 0.5 ? -1 : 1,
                X = b.X + dir * mix(0.03, 0.08, r()),
                Z = clamp(b.Z + (r() - 0.5) * 0.08, 1.05, 1.24),
                sx = this.eye[0] + X / Z;
              if (
                sx > this.x0 + 0.06 &&
                sx < this.x1 - 0.06 &&
                !this.who.some(
                  (o) =>
                    o !== b &&
                    o.st !== 'away' &&
                    Math.abs(o.X - X) < this.unit * 0.72 &&
                    Math.abs(o.X - X) < Math.abs(o.X - b.X),
                )
              )
                b.hop = {
                  k: 0,
                  T: 0.18,
                  a: [b.X, b.Z],
                  b: [X, Z],
                  up: 0.026,
                  h: dir > 0 ? 0.1 + r() * 0.8 : Math.PI - 0.1 - r() * 0.8,
                };
            } else if (k < 0.58) b.want = 0.3 + r() * 2.5;
            else if (k < 0.74) b.shake = 0.7;
            else if (k < 0.86) {
              b.peck = 0.5;
            } else b.want = 1.5;
          }
          if (b.want != null) {
            ease('h', b.want, 10);
            if (Math.abs(b.h - b.want) < 0.05) b.want = null;
          }
          if (b.shake > 0) {
            b.shake -= dt;
            b.puff = Math.sin(clamp(b.shake / 0.7) * Math.PI);
            b.roll = Math.sin(b.t * 70) * 0.05 * b.puff;
          } else {
            ease('puff', b.i === 1 ? 0.6 : 0.1, 1.5);
            b.roll = 0;
          }
        }
        // the head goes in jerks, and stays level; it likes to know what the pointer is doing
        if ((b.look -= dt) < 0) {
          b.look = 0.25 + r() * 1.1;
          if (r() < 0.13) this.sound('chirp', { pan: (this.eye[0] + b.X / b.Z) / this.A - 0.5 });
          if (S.hand && r() < 0.75) {
            const dx = S.hand[0] - (this.eye[0] + b.X / b.Z),
              dy = S.hand[1] - (this.yn - this.unit * 0.7);
            b.ht = clamp(Math.atan2(0.2, dx) - b.h, -1.7, 1.7);
            b.hd = clamp(dy * 1.1, -0.45, 0.4);
          } else {
            b.ht = (r() - 0.5) * 2.2;
            b.hd = (r() - 0.6) * 0.35;
          }
        }
        b.blink = b.look < 0.07 && b.i % 2 ? 1 : 0;
        b.hx += (b.ht - b.hx) * Math.min(1, dt * 22);
        b.hy += (b.hd - b.hy) * Math.min(1, dt * 18);
        b.legs = 1;
      }
    }
    if (!this.touched && this.want < 0.5 && S.dry && this.burn >= 1) {
      this.idle = (this.idle || 0) + dt;
      const b = this.who.find((b) => b.st === 'sit' && !b.hop);
      if (this.idle > 3.2 && b && !this.knocked) {
        this.knocked = 1;
        b.knock = 1.6;
      }
      if (this.idle > 9) {
        this.idle = 0;
        this.touched = 1;
        this.open(1);
        this.say?.(1);
      }
    } else this.idle = 0;
    if (this.want > 0.5) this.knocked = 0;
  }
  // what is under a finger: a bar, the rail with its two lifts, open air, or glass (then how far that glass has gone up)
  hit(x, y) {
    if (this.on < 0.9) return 0;
    const e = this.panes.findIndex((p) => x > p[0] && x < p[2] && y > p[1] && y < p[3]);
    if (e < 0) return 'bar';
    if (e !== 1) return 0;
    const up = this.lift * this.full,
      b = this.panes[1][3] - up;
    return y > b + 0.004 ? 'air' : y > b - this.sash[1] - 0.012 ? 'rail' : up;
  }
  near(x, y) {
    const b = this.who.find(
      (b) =>
        b.st === 'sit' &&
        Math.hypot(this.eye[0] + b.X / b.Z - x, this.yn - this.unit * 0.5 - y) < this.unit * 0.6,
    );
    if (b) this.fright(0.2, x);
    return !!b;
  }
  at(b) {
    return [this.eye[0] + b.X / b.Z, this.eye[1] - b.Y / b.Z, (this.unit * b.size * 1.12) / b.Z];
  }
  // who: 0 the sharp street, 1 the soft one
  draw(to, soft) {
    if (this.on < 0.5 || !this.panes) return;
    const gl = this.gx.gl,
      over = [gl.ONE, gl.ONE_MINUS_SRC_ALPHA],
      u = this.uni,
      px = 1 / to.h;
    u.who.fill(0);
    u.crumb.fill(0);
    const L = this.who.slice(0, this.n).filter((b) => b.st !== 'away');
    L.forEach((b, i) => {
      const up = b.Y + this.h;
      u.who.set([b.X, b.Z, this.unit * b.size * 1.05, clamp(1 - up * 7)], i * 4);
    });
    this.crumbs.forEach((c, i) => u.crumb.set([c.X, c.Z, c.s, c.y], i * 4));
    const out = L.filter((b) => b.Z > 1.36),
      here = L.filter((b) => b.Z <= 1.36).sort((a, b) => b.Z - a.Z),
      bird = (b) => {
        const [x, y, s] = this.at(b),
          fly = b.wing > 0.5;
        if (s < 0.004) return;
        this.gx.use(
          this.birdP,
          to,
          {
            uAt: [x, y - s * 0.492, s, 1],
            uHalf: fly ? [0.98, 0.98] : [0.8, 0.7],
            uA: this.A,
            uPose: [b.h, b.lean, b.hx, b.hy],
            uWing: [b.wing, b.beat, b.puff, b.girl],
            uMore: [b.legs, b.blink || 0, b.roll, x > this.sun[0] ? -1 : 1],
            uSoft: soft ? 0.1 : 0,
            uPx: px,
          },
          over,
        );
        this.gx.quad();
      };
    out.forEach(bird);
    this.gx.use(
      this.stone,
      to,
      {
        uBox: [this.x0 - 0.01, this.eye[1] + this.h / 1.4, this.x1 + 0.01, this.yn + 0.03],
        uA: this.A,
        uWho: u.who,
        uCrumb: u.crumb,
        uEye: [...this.eye, this.h, this.sun[0]],
        uDrip: this.drip,
        uSoft: soft ? 1 : 0,
        uPx: px,
      },
      over,
    );
    this.gx.quad();
    here.forEach(bird);
  }
  get uniforms() {
    const u = this.uni;
    const w = (this.w ||= new Float32Array(12)),
      p = this.panes;
    if (!p || this.on <= 0) return { uFrame: 0 };
    p.forEach((q, i) => w.set(q, i * 4));

    return {
      uFrame: this.on,
      uPane: w,
      uMid: this.mid,
      uSash: [this.lift * this.full, ...this.sash, this.burn],
      uSunP: this.sun,
      uSillY: [this.tall ? 0.978 : 0.912, this.tall ? 1 : 0],
      uGuest: u.who,
      uEyeX: this.eye[0],
    };
  }
}
