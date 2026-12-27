/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pan. Batter runs until it sets, water leaves it as steam, bubbles come up and stay open once it holds, and the crust colours by heat and time.
import { gl, Program, Sheet, WHOLE, cover, square, clamp, mix, smooth, rng, TAU } from './gl.js';
import { NOISE, QUAD_V } from './stuff.js';
import { write } from '../kit/strokes.js';
export const SIDE = 25.4,
  FLOOR = 12.25; // centimetres of pan floor the sheets cover, and its radius
const COVER = `${NOISE} in vec2 vU; uniform float uDt; `;
const GRAIN = `${NOISE} in vec2 vU; out vec4 o; void main(){ vec2 p=vU*${SIDE}; float a=fb(p*1.15),b=fb(p*3.4+5.),v=abs(vn(p*2.1+9.)-.5)*2.,d=vn(p*7.5); vec4 c=cell(p*1.55+vn(p*2.)*.6); o=vec4(smoothstep(.22,.72,a*.62+b*.38),smoothstep(0.,.35,v)*.7+.3*d,smoothstep(.02,.30,c.y-c.x),fb(p*.55+3.)); }`;
const HEAT = `${COVER} out float o; uniform sampler2D uH,uN; uniform float uAim; void main(){ vec2 e=1./vec2(textureSize(uH,0)); float t=texture(uH,vU).r,l=texture(uH,vU+vec2(e.x,0.)).r+texture(uH,vU-vec2(e.x,0.)).r+texture(uH,vU+vec2(0.,e.y)).r+texture(uH,vU-vec2(0.,e.y)).r-4.*t; float r=length(vU-.5)*${SIDE}; float ring=.38+.52*exp(-pow((r-7.4)/5.6,2.))+.12*exp(-r*r/50.); float g=texture(uN,vU).g; o=clamp(t+uDt*(.42*(24.+(uAim-24.)*ring-t)-g*52.)+.12*l,20.,420.); }`;
const STEP = `${COVER} layout(location=0) out vec4 a; layout(location=1) out vec4 b; uniform sampler2D uA,uB,uH,uG; uniform float uFlow,uBoost,uPress,uBaked;
void main(){ ivec2 i=ivec2(gl_FragCoord.xy); vec4 A=texelFetch(uA,i,0),B=texelFetch(uB,i,0); vec2 q=(vU-.5)*${SIDE}; float H=A.x,W=A.y,S=A.z,r=length(q); float dh=0.,dw=0.,ds=0.,gain=0.; float w0=H>.001?W/H:0.;
 for(int k=0;k<4;k++){ ivec2 d=k==0?ivec2(1,0):k==1?ivec2(-1,0):k==2?ivec2(0,1):ivec2(0,-1); vec4 N=texelFetch(uA,i+d,0); float hi=max(H,N.x); float s=max(S*step(.02,H),N.z*step(.02,N.x)); float m=hi*hi*uFlow*(1.-s)*(1.-s); if(min(H,N.x)<.015&&hi<.255) m=0.; m=min(m,.21); float f=m*(N.x-H); dh+=f; dw+=f*(f>0.?N.y/max(N.x,.001):w0); if(f>0.){ gain+=f; ds+=f*N.z; } }
 if(r>${FLOOR}) dh=dw=0.; S=(S*H+ds)/max(.0005,H+gain); H=max(0.,H+dh); W=clamp(W+dw,0.,H); float on=step(.02,H); vec4 G=texelFetch(uG,i,0); float T=texture(uH,vU).r; float w=W/max(H,.01);
 float ev=on*uDt*.16*clamp((T-92.)/90.,0.,1.8)*smoothstep(.22,.62,w); W-=ev*W; S=clamp(S+on*uDt*.23*smoothstep(80.,170.,T)*(1.-.15*w),0.,1.); 
 float edge=smoothstep(.10,.27,H); float con=mix(.62+.38*G.x+.14*G.y,.44+.52*G.x*(.55+.45*G.z)+.10*G.y,uPress)*(.55+.55*smoothstep(.22,.40,H)); float dry=1.-smoothstep(.45,.92,w); B.y=min(12.,B.y+on*uDt*.105*uBoost*mix(1.,smoothstep(222.,275.,T),smoothstep(.62,1.25,B.y))*mix(1.,.24,smoothstep(.9,1.5,B.y))*exp(clamp((T-172.)/27.,-3.,4.))*con*edge*(.22+.78*dry)); 
 float char_=max(0.,T-255.)/90.; B.z=max(0.,B.z-uDt*(.0012+.05*char_)); if(H<.02){ S*=.9; B.x*=.8; B.y*=.8; A.w*=.8; B.w*=.8; }
 if(uBaked>.5 && H>.012){
   // Crumb, moisture and browning on both sides of a settled first serving.
   float crust=.46+.61*G.r+.33*G.b+.25*smoothstep(.16,.38,H);
   B.xy=vec2(crust,.76*crust);
   W=H*.29;
   S=.98;
   A.w=max(A.w,smoothstep(.82,.98,G.g)*.65);
 }
 a=vec4(H,W,S,A.w); b=B; }`;
// a soft small copy: how much is covered, how much water is leaving, how much is burning, how much fat
const NEAR = `in vec2 vU; out vec4 o; uniform sampler2D uA,uB,uH; void main(){ vec4 s=vec4(0.); float T=texture(uH,vU).r; for(int y=0;y<3;y++) for(int x=0;x<3;x++){ vec2 u=vU+(vec2(x,y)-1.)*.0062; vec4 a=texture(uA,u),b=texture(uB,u); float m=smoothstep(.03,.12,a.x),w=a.y/max(a.x,.02); s+=vec4(m,m*smoothstep(.24,.75,w)*clamp((T-92.)/110.,0.,1.5),m*smoothstep(2.6,7.,b.y)*smoothstep(150.,230.,T)+b.z*smoothstep(235.,300.,T)*.5,m*max(b.x,b.y)); } o=s/9.; }`;
const BLOB_V = `layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; out vec2 vQ; flat out vec4 vB; void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vQ=c; vB=aB; vec2 p=(aA.xy+c*aA.z)/${SIDE}+.5; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const BLOB = `in vec2 vQ; flat in vec4 vB; layout(location=0) out vec4 a; layout(location=1) out vec4 b; void main(){ float d=dot(vQ,vQ); if(d>1.) discard; float k=1.-d; if(vB.w<.5){ float h=vB.x*k*k; a=vec4(h,h*.98,0.,0.); b=vec4(0.); } else if(vB.w<1.5){ a=vec4(0.,0.,0.,vB.x*smoothstep(0.,.45,k)); b=vec4(0.); } else { a=vec4(0.); b=vec4(0.,0.,vB.x*k,0.); } }`;
const DOME = `in vec2 vQ; flat in vec4 vB; out float o; void main(){ float d=dot(vQ,vQ); if(d>1.) discard; o=vB.x*sqrt(1.-d); }`;
const LIFT = `in vec2 vU; layout(location=0) out vec4 a; layout(location=1) out vec4 b; uniform sampler2D uA,uB,uL; uniform float uId; uniform vec4 uFrom; uniform float uMirror; void main(){ vec2 u=uFrom.xy+vec2(uMirror>0.?1.-vU.x:vU.x,vU.y)*uFrom.zw; float id=texture(uL,u).r*255.; if(abs(id-uId)>.45) discard; vec4 A=texture(uA,u),B=texture(uB,u); if(A.x<.02) discard; a=vec4(A.x,A.y,A.z,uMirror>0.?B.w:A.w); b=uMirror>0.?vec4(B.y,B.x,min(B.z,.62),A.w):B; }`;
const LIFT_V = `uniform vec4 uTo; out vec2 vU; void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1); vU=c; gl_Position=vec4((uTo.xy+c*uTo.zw)*2.-1.,0.,1.); }`;

// the look of batter at any stage, shared by what lies in the pan and what is in the air
export const FOOD = `vec2 pebble(vec2 p){ vec2 s=vec2(0.); for(int k=0;k<2;k++){ vec2 q=p*(k==0?5.2:11.)+float(k)*7.; vec4 c=cell(q+vn(p*2.)*.5); vec2 w=q-c.zw; s+=normalize(w-.5+h1(c.zw)*.3)*smoothstep(.15,.6,c.x)*(k==0?.16:.12)*(.4+.9*h1(c.zw+3.)); } return s; }
vec3 crust(float d){ vec3 c=mix(vec3(.93,.74,.40),vec3(.87,.53,.165),smoothstep(0.,.40,d)); c=mix(c,vec3(.66,.285,.052),smoothstep(.32,.95,d)); c=mix(c,vec3(.30,.092,.016),smoothstep(.9,2.1,d)); c=mix(c,vec3(.075,.028,.013),smoothstep(1.8,3.4,d)); return mix(c,vec3(.011,.010,.010),smoothstep(3.2,6.,d)); }
float thick(float h,float s){ float x=clamp(h/.40,0.,1.); return .62*(1.-pow(1.-x,2.3))*(1.+.42*s)+.18*max(0.,h-.40); }`;
export const FILL = `in vec2 vU,vP; layout(location=0) out vec4 oC; layout(location=1) out vec4 oG; layout(location=2) out vec4 oM; uniform sampler2D uA,uB,uN,uBub,uG,uH; uniform float uT,uCell; uniform vec2 uAt; ${NOISE}${FOOD}
float puddle(vec2 p){ return vn(rot(.5)*p*.62+3.)*.66+vn(rot(1.3)*p*1.45)*.34; }
float up(vec2 u){ vec4 a=textureLod(uA,u,0.); float k=thick(a.x,a.z); float hole=clamp(a.w,0.,1.); return k*(1.-.62*hole)+textureLod(uBub,u,0.).r*smoothstep(.05,.2,a.x); }
void main(){ vec2 p=vP-uAt; float r=length(p); if(r>12.7) discard; vec2 u=p/${SIDE}+.5; float cov=smoothstep(12.7,12.3,r); vec4 A=texture(uA,u),B=texture(uB,u),N=texture(uN,u),G=texture(uG,u); float e=uCell; vec2 d=vec2(e,0.)/${SIDE}; float h=up(u); vec2 g=vec2(up(u+d.xy)-up(u-d.xy),up(u+d.yx)-up(u-d.yx))/(2.*e); float m=smoothstep(.022,.075,A.x);
 float T=texture(uH,u).r,w=A.y/max(A.x,.02),set=A.z*m;
 // fat on iron: a film, and round anything wet a lace of small spitting bubbles
 float film=clamp(B.z,0.,1.),pw=puddle(p),pool=smoothstep(.30,.50,film*(.25+1.1*pw))*smoothstep(12.2,11.4,r); vec3 c=vec3(.0100,.0088,.0080)*(.7+.6*G.w); float ro=.42+.1*vn(p*3.); vec2 fg=pebble(p)*(1.-pool*.80)+vec2(vn(p*1.3)-vn(p*1.3+vec2(.6,0.)),vn(p*1.3)-vn(p*1.3+vec2(0.,.6)))*.10*pool; { float t=.17/${SIDE}; vec2 nd=vec2(min(texture(uA,u+vec2(t,0.)).x,.2)-min(texture(uA,u-vec2(t,0.)).x,.2),min(texture(uA,u+vec2(0.,t)).x,.2)-min(texture(uA,u-vec2(0.,t)).x,.2)); fg+=nd*4.2*pool*(1.-m)*(1.-smoothstep(.02,.4,N.g)*.6); vec2 q=p*1.7+3.,i=floor(q),f=fract(q); vec3 z=h3(i); float rr=(.06+.20*z.y*z.y)*step(z.z,.42*film)*(1.-m); vec2 v=f-.3-.4*z.xy; float l=length(v)/max(rr,.001); if(l<1.&&N.r<.35){ float t2=sqrt(1.-l*l); fg=v/max(rr,.001)/max(t2,.34)*.62; ro=.045; pool=1.; } }  { vec2 gw=vec2(puddle(p+vec2(.1,0.))-pw,puddle(p+vec2(0.,.1))-pw)*10.; float lip=smoothstep(0.,.35,pool)*(1.-smoothstep(.5,1.,pool))*(1.-m); fg=mix(fg,-gw*1.15,lip); } ro=min(ro,mix(1.,.09,smoothstep(.1,.5,pool))); vec3 oil=mix(vec3(1.),vec3(1.15,.95,.70),pool*.8); float brown=smoothstep(190.,260.,T); c=mix(c*oil,vec3(.030,.013,.004),pool*brown*.6); float lh=0.;
 float near=smoothstep(.02,.34,N.r)*(1.-m); float fizz=clamp(N.g*3.2,0.,1.)*near*clamp(film*1.6,0.,1.); float foam=0.;
 if(fizz>.02) for(int k=0;k<2;k++){ float sc=k==0?3.1:6.4; vec2 q=p*sc+float(k)*13.; vec2 i=floor(q),f=fract(q); for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 o=vec2(x,y); vec3 z=h3(i+o); float ph=fract(uT*(.5+1.3*z.z)+z.x*7.); float rr=(.20+.34*z.y)*smoothstep(0.,.75,ph)*step(ph,.97)*step(z.x,fizz*1.15); vec2 v=f-o-.25-.5*z.yx; float l=length(v)/max(rr,.001); if(l<1.){ float t=sqrt(1.-l*l); fg=v/max(rr,.001)/max(t,.30)*.85; ro=.05; foam=max(foam,.10+.55*smoothstep(.62,1.,l)); lh=rr/sc*t*.8; } } }
 c=mix(c,vec3(.62,.50,.30),foam*.6);
 // the batter itself
 if(m>0.){ float hole=clamp(A.w,0.,1.); vec3 raw=vec3(.86,.69,.40),b=crust(B.x*(1.-.55*hole)); vec3 k=mix(raw,b,set); float rim=1.-smoothstep(.10,.30,A.x); k=mix(k,mix(vec3(.88,.68,.36),crust(B.y*.55+B.x*.3),.65),rim*set*.75); k=mix(k,vec3(.93,.70,.33),.30*hole*set*(1.-smoothstep(2.,3.,B.x))); k*=1.-.12*hole*set; k*=.92+.13*G.y; float pit=smoothstep(.6,.9,vn(p*14.))*set; k*=1.-.12*pit; vec2 mg=vec2(vn(p*13.+vec2(.4,0.))-vn(p*13.),vn(p*13.+vec2(0.,.4))-vn(p*13.))*.34*set+vec2(vn(p*34.+vec2(.4,0.))-vn(p*34.),vn(p*34.+vec2(0.,.4))-vn(p*34.))*.22*set; float greasy=smoothstep(.25,.9,B.x)*smoothstep(.35,.8,G.w+.25*G.y); float br=mix(mix(.16,.52,set),.24,greasy*.8); br=mix(br,.72,smoothstep(3.,5.,B.x)); float glaze=smoothstep(.95,1.5,B.z+.3*G.y)*set; k*=mix(vec3(1.),vec3(.92,.80,.55),glaze); br=mix(br,.055,glaze); mg*=1.-.8*glaze; c=mix(c,k,m); fg=mix(fg,g*(1.-.35*glaze)+mg,m); ro=mix(ro,br,m); lh=mix(lh,h,m); }
 { float t=clamp((r-11.7)/2.18,0.,1.); lh+=4.7*pow(t,2.3); if(r>.1) fg+=p/r*4.96*pow(t,1.3); }
 float ed=1.-smoothstep(0.,.16,A.x); c*=1.-.35*ed*(1.-m)*step(.02,N.r)*N.r;
 oC=vec4(sqrt(clamp(c,0.,1.)),1.)*cov; oG=vec4(fg,lh,1.)*cov; oM=vec4(ro,0.,m*mix(.8,.45,set),1.)*cov; }`;
// one piece in the air, turning over
export const FLY_V = `uniform vec4 uRect,uView,uTurn; out vec2 vU,vP; void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1); vU=c; vec2 q=(c-.5)*uRect.zw; vP=q; q.x*=max(abs(uTurn.x),.05); vec2 p=uRect.xy+uRect.zw*.5+q; gl_Position=vec4((p-uView.xy)/uView.zw*2.-1.,0.,1.); }`;
export const FLY = `in vec2 vU,vP; layout(location=0) out vec4 oC; layout(location=1) out vec4 oG; layout(location=2) out vec4 oM; uniform sampler2D uA,uB,uL,uG; uniform vec4 uFrom,uTurn; uniform float uId; ${NOISE}${FOOD}
float up(vec2 u){ vec4 a=textureLod(uA,u,0.); return thick(a.x,a.z)*(1.-.5*clamp(a.w,0.,1.)); }
void main(){ float back=step(uTurn.x,0.); vec2 u=uFrom.xy+vec2(back>0.?1.-vU.x:vU.x,vU.y)*uFrom.zw; if(abs(texture(uL,u).r*255.-uId)>.45) discard; vec4 A=texture(uA,u),B=texture(uB,u),G=texture(uG,u); float m=smoothstep(.022,.075,A.x); if(m<.01) discard; float e=.05/${SIDE}; vec2 g=vec2(up(u+vec2(e,0.))-up(u-vec2(e,0.)),up(u+vec2(0.,e))-up(u-vec2(0.,e)))/.1; if(back>0.){ g*=vec2(-.25,.25); B.x=B.y; } float cs=max(abs(uTurn.x),.12),sn=uTurn.y; g.x=(g.x*cs+sn*sign(uTurn.x))/cs; g.x=clamp(g.x,-3.,3.); vec3 c=crust(B.x*(1.-.5*clamp(A.w,0.,1.)*(1.-back)))*(.9+.16*G.y); float h=uTurn.z+vP.x*sn*sign(uTurn.x)*-1.+up(u)*.5; oC=vec4(sqrt(c),1.)*m; oG=vec4(g,h,1.)*m; oM=vec4(.45,0.,.6,1.)*m; }`;

export class Pan {
  constructor(n, fine) {
    this.n = n;
    this.p = {
      grain: new Program(WHOLE, GRAIN),
      heat: new Program(WHOLE, HEAT),
      step: new Program(WHOLE, STEP),
      near: new Program(WHOLE, NEAR),
      blob: new Program(BLOB_V, BLOB),
      dome: new Program(BLOB_V, DOME),
      lift: new Program(LIFT_V, LIFT),
      fill: new Program(QUAD_V, FILL),
      fly: new Program(FLY_V, FLY),
    };
    const two = () => new Sheet('four', 'four').size(n, n);
    this.a = two();
    this.b = two();
    this.air = two();
    this.bub = new Sheet('one').size(n, n);
    this.heat = [0, 1].map(() => new Sheet('one').size(64, 64));
    this.near = new Sheet('four').size(96, 96);
    this.grain = new Sheet('col').size(n, n).begin();
    this.p.grain.use();
    cover();
    this.tag = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tag);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, 96, 96);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.vao = gl.createVertexArray();
    this.buf = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    this.r = rng(7);
    this.path = letters();
    this.clean();
  }
  clean() {
    this.a.begin([0, 0, 0, 0], [0, 0, 0.62, 0]);
    this.near.begin([0, 0, 0, 0]);
    this.heat.forEach((h) => h.begin([150, 0, 0, 1]));
    this.bub.begin([0, 0, 0, 0]);
    this.t = 0;
    this.fire = this.flame = 0.55;
    this.drops = [];
    this.seeds = [];
    this.fly = null;
    this.jug = null;
    this.pats = [];
    this.at = 0;
    this.side = 0;
    this.turns = 0;
    this.wait = 0;
    this.smoke = this.wet = 0;
    this.auto = true;
    this.mine = false;
    this.left = 0;
    this.hand = this.ladle = null;
  }
  // off the pan and down onto the plate; the fat stays
  toss(then) {
    const gone = () => {
      this.at = this.path.length;
      this.done = this.t;
      this.auto = false;
      this.mine = true;
      this.turns = 0;
      then?.();
    };
    this.at = this.path.length;
    this.seeds.length = 0;
    if (this.fly) return false;
    if (!this.flip()) {
      gone();
      return true;
    }
    this.auto = false;
    Object.assign(this.fly, { out: true, then: gone });
    return true;
  }
  round(x, y) {
    this.ladle = { x, y, t: 0, n: 0 };
  }
  stamps(list) {
    if (!list.length) return;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length / 8);
  }
  // batter leaves the jug: x, y in centimetres from the middle, how much, how wide
  pour(x, y, v = 0.11, r = 0.66) {
    if (Math.hypot(x, y) > FLOOR - r * 0.7) return;
    this.drops.push(x, y, r, 0, v, 0, 0, 0);
    const n = this.r() < 0.8 ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const a = this.r() * TAU,
        d = Math.sqrt(this.r()) * r * 0.86;
      this.seeds.push({
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d,
        at: this.t + 1.4 + this.r() * 6.5,
        r: 0.045 + 0.13 * this.r() ** 2.4,
        t: 0,
        up: 0.5 + this.r() * 0.9,
      });
    }
    if (this.seeds.length > 900) this.seeds.splice(0, this.seeds.length - 900);
  }
  butter(x = 3.3, y = -3.3) {
    if (this.pats.length < 6)
      this.pats.push({
        x,
        y,
        m: 1,
        a: this.r() * 3,
        h: 3,
        v: 0,
        dx: (this.r() - 0.5) * 0.5,
        dy: 0.2 + this.r() * 0.3,
      });
  }
  melt(dt) {
    let n = 0;
    for (const b of this.pats) {
      b.v += 30 * dt;
      b.h = Math.max(0.42, b.h - b.v * dt);
      if (b.h <= 0.42) {
        b.v = 0;
        b.m -= dt * (0.035 + 0.16 * this.flame);
        const s = smooth(0.9, 0.2, b.m);
        b.x += b.dx * dt * s;
        b.y += b.dy * dt * s;
        const a = this.r() * TAU,
          d = this.r() * 1.1;
        this.drops.push(
          b.x + Math.cos(a) * d,
          b.y + Math.sin(a) * d,
          0.5 + this.r() * 0.6,
          0,
          dt * (1.6 + 5 * this.flame),
          0,
          0,
          2,
        );
      }
      if (b.m > 0.04) this.pats[n++] = b;
    }
    this.pats.length = n;
  }
  look() {
    const f = (this.pix ||= new Float32Array(96 * 96 * 4));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.near.f);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.readPixels(0, 0, 96, 96, gl.RGBA, gl.FLOAT, f);
    let c = 0,
      w = 0,
      s = 0,
      d = 0;
    for (let i = 0; i < f.length; i += 4) {
      c += f[i];
      w += f[i + 1];
      s += f[i + 2];
      d += f[i + 3];
    }
    this.dose = c > 20 ? d / c : 0;
    this.cover = c / 5500;
    this.wet = w / 5500;
    this.smoke = s / 5500;
    return f;
  }
  // every loose piece gets a number, so each turns over by itself
  pieces() {
    const f = this.look(),
      N = 96,
      id = new Uint8Array(N * N),
      out = [];
    for (let s = 0; s < N * N && out.length < 60; s++) {
      if (id[s] || f[s * 4] < 0.5) continue;
      const k = out.length + 1,
        q = [s],
        b = [N, N, 0, 0];
      id[s] = k;
      let n = 0;
      while (q.length) {
        const c = q.pop(),
          x = c % N,
          y = (c / N) | 0;
        n++;
        b[0] = Math.min(b[0], x);
        b[1] = Math.min(b[1], y);
        b[2] = Math.max(b[2], x);
        b[3] = Math.max(b[3], y);
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const X = x + dx,
            Y = y + dy,
            m = Y * N + X;
          if (X < 0 || Y < 0 || X >= N || Y >= N || id[m] || f[m * 4] < 0.5) continue;
          id[m] = k;
          q.push(m);
        }
      }
      out.push({ id: k, b, n });
    }
    // widen every number by three cells so soft edges come along
    for (let g = 0; g < 3; g++) {
      const c = id.slice();
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const i = y * N + x;
          if (c[i]) continue;
          id[i] =
            (x && c[i - 1]) || (x < N - 1 && c[i + 1]) || (y && c[i - N]) || (y < N - 1 && c[i + N]) || 0;
        }
    }
    gl.bindTexture(gl.TEXTURE_2D, this.tag);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RED, gl.UNSIGNED_BYTE, id);
    return out.map((p) => {
      const x0 = Math.max(0, p.b[0] - 3) / N,
        y0 = Math.max(0, p.b[1] - 3) / N,
        x1 = Math.min(N, p.b[2] + 4) / N,
        y1 = Math.min(N, p.b[3] + 4) / N;
      return { id: p.id, box: [x0, y0, x1 - x0, y1 - y0] };
    });
  }
  flip() {
    if (this.fly || !this.seeds) return false;
    const list = this.pieces();
    if (!list.length) return false;
    const t = this.air;
    this.air = this.a;
    this.a = t;
    this.a.begin([0, 0, 0, 0], [0, 0, 0, 0]); // the fat stays where it was
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.air.f);
    this.p.keep ||= new Program(
      WHOLE,
      `in vec2 vU; layout(location=0) out vec4 a; layout(location=1) out vec4 b; uniform sampler2D uB; void main(){ a=vec4(0.); b=vec4(0.,0.,texture(uB,vU).z,0.); }`,
    );
    this.a.begin();
    this.p.keep.use({ uB: this.air.t[1] });
    cover();
    this.on?.flip?.();
    this.fly = {
      t: 0,
      list: list.map((p, i) => ({
        ...p,
        at: (p.box[0] + p.box[2] / 2) * 0.42 + p.box[1] * 0.16 + this.r() * 0.06,
        up: 5.2 + this.r() * 1.6,
        down: false,
      })),
    };
    this.seeds.length = 0;
    this.turns++;
    return true;
  }
  land(p) {
    this.on?.slap?.();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.a.f);
    gl.viewport(0, 0, this.n, this.n);
    this.p.lift.use({
      uA: this.air.t[0],
      uB: this.air.t[1],
      uL: this.tag,
      uId: p.id,
      uFrom: p.box,
      uTo: p.box,
      uMirror: 1,
    });
    square();
  }
  // Reduced motion takes the finished letters straight from the same pouring path.
  // Flip and Pour can pick up this batter without replaying the entire breakfast.
  serve() {
    for (const [x, y, on] of this.path) if (on) this.pour(x, y, 0.122, 0.66);
    this.at = this.path.length;
    this.done = this.t = 12;
    this.auto = false;
    this.ready = true;
    this.turns = 2;
    this.fire = this.flame = 0.3;
    this.seeds.length = 0;
    this.butter(-4.8, -7.35);
    this.butter(6.1, 7.2);
    this.run(1 / 30, 1, true);
  }
  run(dt, fine = 1, baked = false) {
    dt = Math.min(dt, 0.1);
    this.t += dt;
    this.flame += (this.fire - this.flame) * (1 - Math.exp(-dt * 5));
    gl.disable(gl.BLEND);
    // where the jug is
    const P = this.path;
    if (this.ladle) {
      const l = this.ladle;
      l.t += dt;
      const k = Math.min(1, l.t / 1.5);
      for (; l.n < 132 * k; l.n++) {
        const rim = l.n > 62,
          a = rim ? ((l.n - 62) / 70) * TAU : l.n * 2.4,
          d =
            (rim ? 2.72 : 2.35 * Math.sqrt(l.n / 62)) *
            (1 + 0.05 * Math.sin(2 * a + l.x) + 0.03 * Math.sin(3 * a + l.y));
        this.pour(l.x + Math.cos(a) * d, l.y + Math.sin(a) * d, 0.118, 0.6);
      }
      this.jug = { x: l.x, y: l.y, on: 1, k: Math.min(1, (this.jug?.k || 0) + dt * 6), flow: 1 };
      if (k >= 1) {
        this.ladle = null;
        this.jug.on = 0;
      }
    } else if (this.hand && this.at >= P.length) {
      const h = this.hand,
        d = Math.hypot(h.x - h.px, h.y - h.py),
        n = Math.max(1, Math.ceil(d / 0.3));
      for (let i = 1; i <= n; i++)
        this.pour(
          mix(h.px, h.x, i / n),
          mix(h.py, h.y, i / n),
          Math.min(0.12, d > 0.05 ? 0.1 : 1.5 * dt),
          0.62,
        );
      h.px = h.x;
      h.py = h.y;
      this.jug = { x: h.x, y: h.y, on: 1, k: Math.min(1, (this.jug?.k || 0) + dt * 6), flow: 1 };
      this.mine = true;
      this.left = this.t;
    } else if (this.at < P.length) {
      const speed = 72,
        end = Math.min(P.length, this.at + (dt * speed) / 0.28);
      for (let i = Math.floor(this.at); i < Math.floor(end); i++) {
        const q = P[i];
        if (q[2]) this.pour(q[0], q[1], 0.118, 0.64);
      }
      this.at = end;
      const q = P[Math.min(P.length - 1, Math.floor(end))];
      this.jug = {
        x: q[0],
        y: q[1],
        on: q[2],
        k: 1,
        flow: clamp((this.jug?.flow || 0) + (q[2] ? 9 : -9) * dt),
      };
      if (this.at >= P.length) this.done = this.t;
    } else if (this.jug && !this.jug.hand) {
      this.jug.k -= dt * 1.5;
      this.jug.flow = Math.max(0, this.jug.flow - dt * 6);
      if (this.jug.k <= 0) this.jug = null;
    }
    if (this.drops.length) {
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.a.f);
      gl.viewport(0, 0, this.n, this.n);
      this.p.blob.use();
      this.stamps(this.drops);
      this.drops = [];
      gl.disable(gl.BLEND);
    }
    this.melt(dt);
    // heat, then the food
    this.heat[1].begin();
    this.p.heat.use({
      uH: this.heat[0].t[0],
      uN: this.near.t[0],
      uDt: dt,
      uAim: 24 + (this.flame < 0.02 ? 0 : 84 + 290 * this.flame),
    });
    cover();
    this.heat.reverse();
    const n = Math.max(1, Math.min(5, Math.ceil(dt / 0.034))) * fine;
    for (let i = 0; i < n; i++) {
      this.b.begin();
      this.p.step.use({
        uA: this.a.t[0],
        uB: this.a.t[1],
        uH: this.heat[0].t[0],
        uG: this.grain.t[0],
        uDt: dt / n,
        uBaked: +baked,
        uFlow: 1.7 * (this.n / 512) ** 2,
        uBoost: this.auto ? (this.turns ? 2.3 : 1.7) : 1,
        uPress: this.turns % 2,
      });
      cover();
      const s = this.a;
      this.a = this.b;
      this.b = s;
    }
    // bubbles: small domes that swell and go; once the batter holds, the hole stays
    const dome = [],
      hole = [];
    let keep = 0;
    for (const s of this.seeds) {
      if (this.t < s.at) {
        this.seeds[keep++] = s;
        continue;
      }
      s.t += dt * s.up * (0.35 + this.flame);
      const k = s.t;
      if (k < 1) {
        const e = smooth(0, 1, k);
        dome.push(s.x, s.y, s.r * (0.5 + 0.8 * e), 0, s.r * (0.12 + 0.62 * e), 0, 0, 0);
        this.seeds[keep++] = s;
      } else {
        const old = this.t - (this.done || 0);
        if ((this.at >= P.length && old > 1.6 + s.r * 2) || this.mine)
          hole.push(s.x, s.y, s.r * 0.95, 0, 0.9, 0, 0, 1);
        if (old < 2.5) {
          s.at = this.t + 1 + this.r() * 3;
          s.t = 0;
          this.seeds[keep++] = s;
        }
      }
    }
    this.seeds.length = keep;
    this.bub.begin([0, 0, 0, 0]);
    if (dome.length) {
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      gl.blendFunc(gl.ONE, gl.ONE);
      this.p.dome.use();
      this.stamps(dome);
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    }
    if (hole.length) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.a.f);
      gl.viewport(0, 0, this.n, this.n);
      this.p.blob.use();
      this.stamps(hole);
      gl.disable(gl.BLEND);
    }
    this.near.begin();
    this.p.near.use({ uA: this.a.t[0], uB: this.a.t[1], uH: this.heat[0].t[0] });
    cover();
    if (this.fly) {
      const f = this.fly;
      f.t += dt;
      let left = 0;
      for (const p of f.list) {
        const k = clamp((f.t - p.at) / 0.74);
        if (k >= 1 && !p.down) {
          p.down = true;
          if (!f.out) this.land(p);
        }
        if (!p.down) left++;
      }
      if (!left) {
        this.fly = null;
        this.landed = this.t;
        f.then?.();
      }
    }
    // the first helping looks after itself
    if (this.auto && this.done && !this.fly) {
      const s = this.t - this.done;
      if (!this.turns && s > 5.6) this.flip();
      else if (this.turns === 1 && this.t - this.landed > 2.3) this.flip();
      else if (this.turns === 2 && this.landed && this.t - this.landed > 0.2) {
        this.auto = false;
        this.fire = Math.min(this.fire, 0.3);
        this.ready = true;
        this.butter(-4.8, -7.35);
        this.butter(6.1, 7.2);
      }
    }
  }
  // into the view: at = the middle of the pan in centimetres on the page part, view = what the lens can see
  draw(at, view, time, cell) {
    this.p.fill.use({
      uRect: [at[0] - 12.7, at[1] - 12.7, 25.4, 25.4],
      uView: view,
      uAt: at,
      uA: this.a.t[0],
      uB: this.a.t[1],
      uN: this.near.t[0],
      uBub: this.bub.t[0],
      uG: this.grain.t[0],
      uH: this.heat[0].t[0],
      uT: time,
      uCell: cell,
    });
    square();
    if (this.fly)
      for (const p of this.fly.list) {
        if (p.down) continue;
        const k = clamp((this.fly.t - p.at) / 0.74),
          out = this.fly.out ? k : 0,
          a = k * Math.PI * (out ? 1.4 : 1),
          h = out ? 0.5 + 9 * Math.sin(k * 1.7) : 4 * k * (1 - k) * p.up;
        const [x, y, w, d] = p.box;
        this.p.fly.use({
          uRect: [
            at[0] + (x - 0.5) * SIDE * (1 - out * 0.4),
            at[1] + (y - 0.5) * SIDE + 27 * out * out,
            w * SIDE,
            d * SIDE,
          ],
          uView: view,
          uTurn: [Math.cos(a), Math.sin(a), h, 0],
          uFrom: p.box,
          uA: this.air.t[0],
          uB: this.air.t[1],
          uL: this.tag,
          uG: this.grain.t[0],
          uId: p.id,
        });
        square();
      }
  }
}
// the name as one long pour: narrow tall letters in two rows, with the jug tipped up between strokes
function letters() {
  const out = [],
    row = (word, wide, y0, y1, air) => {
      const t = write([word], { gap: 0 }),
        one = t.letters,
        sum = one.reduce((a, l) => a + l.w, 0),
        gap = air,
        k = (wide - 1.15 - gap * (word.length - 1)) / sum;
      let x = -(wide - 1.15) / 2;
      one.forEach((l, i) => {
        const left = l.x - l.w / 2;
        t.strokes.forEach((s, j) => {
          if (t.of[j] !== i) return;
          const p = s.map(([a, b]) => [x + (a - left) * k, mix(y1, y0, b + 0.5)]);
          const n = [];
          for (let q = 1; q < p.length; q++) {
            const [ax, ay] = p[q - 1],
              [bx, by] = p[q],
              d = Math.hypot(bx - ax, by - ay),
              m = Math.max(1, Math.round(d / 0.28));
            for (let g = q === 1 ? 0 : 1; g <= m; g++)
              n.push([ax + ((bx - ax) * g) / m, ay + ((by - ay) * g) / m, 1]);
          }
          const last = out.at(-1);
          if (last) {
            const d = Math.hypot(n[0][0] - last[0], n[0][1] - last[1]),
              m = Math.round(d / 1.1);
            for (let g = 1; g < m; g++)
              out.push([mix(last[0], n[0][0], g / m), mix(last[1], n[0][1], g / m), 0]);
          }
          out.push(...n);
        });
        x += l.w * k + gap;
      });
    };
  row('PRANAV', 20.9, -5.95, -0.95, 1.5);
  row('GARG', 17.6, 0.95, 6.1, 1.9);
  return out;
}
