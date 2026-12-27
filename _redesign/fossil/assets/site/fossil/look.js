/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How it is seen: straight down, in low sun. Finds are drawn into two pictures (height and direction, then colour), and one shader lights ground and finds together.
import * as T from '../kit/three.min.js';
import { NOISE, HASH, LAND, flat } from './ground.js';

const N3 = `float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}float f3(vec3 p){return n3(p)*.55+n3(p*2.1+3.)*.28+n3(p*4.3+9.)*.17;}`;
const VERT = `attribute vec3 aM;varying vec3 vC,vN,vM,vO,vW;uniform vec2 uBend;void main(){mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
vec3 q=position;vC=color;vM=aM;float s=length(m[0].xyz)*.5+length(m[1].xyz)*.5;vO=position*s;vec4 w=m*vec4(q,1.);if(aM.x>4.5&&aM.x<5.5){float t=1.-clamp(position.y/60.,0.,1.);w.xy+=uBend*t*t;}vW=w.xyz;vN=normalize(transpose(inverse(mat3(m)))*normal);`;
// finds, tools and creatures
export function skin(u, above = 0) {
  return new T.ShaderMaterial({
    glslVersion: '300 es',
    vertexColors: true,
    side: T.DoubleSide,
    uniforms: { ...u, uAbove: { value: above } },
    vertexShader: VERT + 'gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;varying vec3 vC,vN,vM,vO,vW;uniform float uAbove,uT;${N3}
vec3 bump(vec3 N,float h){vec3 a=dFdx(vW),b=dFdy(vW);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}
void main(){vec3 c=vC,N=normalize(vN);if(N.z<0.)N=-N;float k=floor(vM.x+.5),gl=vM.y,h=0.;vec3 o=vO;
if(k==1.){float a=f3(o*.035+3.),b=f3(o*.19),w=n3(o*vec3(.12,.028,.12)+5.),cr=smoothstep(.022,.0,abs(w-.5))*smoothstep(.5,.72,n3(o*.03+1.));float pit=smoothstep(.62,.8,n3(o*.55+2.));c=mix(c,c*vec3(.60,.42,.25),smoothstep(.42,.72,a)*.85);c=mix(c,c*vec3(1.1,1.08,1.05),smoothstep(.5,.3,a)*.6);c*=.74+.5*b;c*=1.-.62*cr;c*=1.-.32*pit;h=b*1.7-cr*1.3-pit*.8;}
else if(k==2.){float a=f3(o*.05+7.),b=f3(o*.23),m=smoothstep(.5,.64,a+.18*b-.06);vec3 r=mix(vec3(.20,.055,.018),vec3(.46,.17,.045),b)*(.6+.8*n3(o*.6));c=mix(c,r,m);gl*=1.-.9*m;h=(b*2.2+n3(o*.7)*1.1)*m;}
else if(k==3.){float g=n3(vec3(o.x*.5,o.y*.022,o.z*.5)),f=n3(vec3(o.x*1.9,o.y*.05,o.z*1.9));c*=.62+.5*g+.22*f;h=f*.5;}
else if(k==4.){float a=f3(o*.045);c*=.75+.7*a;h=0.;}
else if(k==5.){c*=.6+.7*n3(vec3(o.x*3.,o.y*.05,o.z*3.));}
else if(k==6.){float s=sin(o.y*1.9+o.x*1.9+o.z);c*=.78+.24*s;h=s*.4;}
else if(k==7.){float a=f3(o*.08+4.),m=smoothstep(.62,.68,a);c=mix(c*(.9+.2*n3(o*.2)),vec3(.25,.10,.04)*(.6+.8*n3(o*.5)),m);gl*=1.-m;h=-m*1.6;}
else if(k==8.){float a=f3(o*.05),b=f3(o*.2+2.);c*=.62+.75*b;c=mix(c,vec3(.70,.60,.45),smoothstep(.55,.75,a)*.6);vec3 p=.5+.5*cos(6.28*(vec3(0.,.33,.62)+dot(N,vec3(.9,.7,.3))*1.1+a));c=mix(c,c*(.55+p*.95),.42);h=b*1.1;}
else if(k==9.){float f=n3(vec3(o.x*1.6,o.y*.06,o.z*1.6));c*=.8+.35*f;c=mix(c,vec3(.22,.10,.05),smoothstep(.62,.75,f3(o*.09))*.7);}
else if(k==10.){float a=n3(o*vec3(.9,.9,.5));c*=.8+.3*a;c*=.75+.5*f3(o*.035);h=a*.5;}
else if(k==11.){float a=f3(o*.09);c*=.6+.9*a;h=a*.7;}
else if(k==12.){c*=.85+.3*n3(o*.3);}
if(h!=0.)N=bump(N,h);if(N.z<0.02)N=normalize(vec3(N.xy,.02));o0=vec4(vW.z,N.xy,1.+uAbove+min(.45,vM.z*.45));o1=vec4(sqrt(clamp(c,0.,1.)),gl);}`,
  });
}
export const tall = (u) =>
  new T.ShaderMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    uniforms: u,
    vertexShader: VERT + 'gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'varying vec3 vW;void main(){gl_FragColor=vec4(vW.z,0.,0.,1.);}',
  });
// the same things squashed along the sunlight onto the ground
export const cast = (u) =>
  new T.ShaderMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    uniforms: u,
    vertexShader:
      'uniform vec3 uSun;varying float vH;' +
      VERT +
      'vH=w.z;w.xy-=uSun.xy/uSun.z*w.z;w.z=0.;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'varying float vH;void main(){gl_FragColor=vec4(1.,vH/200.,0.,1.);}',
  });

const VIEW = `uniform sampler2D uS,uB;uniform vec2 uView;uniform float uBase;vec2 pv(vec2 v){return vec2(v.x*uPage.x,uView.x+(1.-v.y)*uView.y);}vec2 tu(vec2 p){return vec2(p.x,uPage.y-p.y)/uPage;}`;
export const heights = (u) =>
  flat(
    `${LAND}${VIEW}void main(){vec2 p=pv(v),t=tu(p);vec4 s=texture2D(uS,t);gl_FragColor=vec4(s.r+s.g+texture2D(uB,t).r+lev(p.y)-uBase,0.,0.,1.);}`,
    u,
  );
// how much sun and how much sky gets to each place, at half the size
export const reach = (u, steps) =>
  flat(
    `uniform sampler2D uH,uMask;uniform vec3 uSun;uniform vec2 uView;uniform vec2 uPage;${HASH}
float shade(vec2 w,float h,float j){vec2 d=normalize(uSun.xy)/vec2(uPage.x,uView.y);float tn=uSun.z/length(uSun.xy),t=1.6+j*1.6,o=0.;for(int i=0;i<${steps};i++){float H=textureLod(uH,w+d*t,min(2.,t*.02)).r;o=max(o,(H-h-t*tn)/(1.4+t*.085));t*=1.38;}return 1.-clamp(o,0.,1.);}
void main(){float h=textureLod(uH,v,0.).r,j=h1(floor(gl_FragCoord.xy)+3.),sun=shade(v,h+.5,j),mk=0.;for(int i=0;i<4;i++){float a=float(i)*1.57+j*6.,r=1.4+float(i)*1.;mk+=texture2D(uMask,v+vec2(cos(a),sin(a))*r/vec2(uPage.x,uView.y)).r;}float a1=textureLod(uH,v,2.6).r,a2=textureLod(uH,v,4.6).r;gl_FragColor=vec4(sun,1.-.92*mk/4.,a1/64.+.5,a2/64.+.5);}`,
    u,
  );
export const light = (u) =>
  flat(
    `
uniform sampler2D uG0,uG1,uReach;uniform vec3 uSun,uSunC;uniform vec3 cSand[3],cEarth[3],cRock[3];uniform vec3 uSlab;uniform vec4 uGrid,uNear[2];uniform vec2 uPix,uTop;uniform ivec2 uTags;uniform float uT,uFlash;uniform vec4 uBoom;${NOISE}${LAND}${VIEW}
float k1,k2;float past(vec4 s,vec2 p){return s.y>0.?smoothstep(-1.,1.,p.y-s.x+sin(p.x*.013+s.x)*3.):0.;}vec3 pal(vec3 c[3]){return mix(mix(c[0],c[1],k1),c[2],k2);}float low(float y){return uTop.x-(uNear[0].y>0.?uNear[0].y*smoothstep(-uNear[0].z,uNear[0].z,y-uNear[0].x):0.)-(uNear[1].y>0.?uNear[1].y*smoothstep(-uNear[1].z,uNear[1].z,y-uNear[1].x):0.);}
vec4 stones(vec2 p,float sz,float dens,out float drop){vec4 o=vec4(0.);drop=1.;vec2 c=floor(p/sz-.5),L=normalize(uSun.xy)*vec2(1.,-1.);for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 g=c+vec2(i,j);vec3 r=vec3(h2(g),h1(g+17.));if(r.z>dens)continue;vec2 d=p-(g+.2+.6*r.xy)*sz;float R=sz*(.05+.17*r.z*r.z/(dens*dens)),a=r.x*6.28;vec2 q=vec2(d.x*cos(a)+d.y*sin(a),(-d.x*sin(a)+d.y*cos(a))*1.35);R*=1.+.24*(vn(q/R*1.3+g)-.5);float l=length(q)/R;if(l<1.){float z=sqrt(1.-l*l);o=vec4(d/R*vec2(1.,-1.),z,.55+.45*r.y);}vec2 s=d+L*R*1.1;drop=min(drop,mix(.35,1.,smoothstep(.55,1.25,length(s)/R)));}return o;}
vec3 lit(vec3 c,vec3 N,float gl,float sun,float ao,float sp){float d=max(0.,dot(N,uSun));vec3 V=vec3(0.,0.,1.),H=normalize(uSun+V);vec3 sky=mix(vec3(.50,.40,.30),vec3(.60,.72,.95),N.z*.6+.4)*(.62+.38*N.z);vec3 o=c*(uSunC*sun*(d*.85+.15*d*d)+sky*.44*ao);o+=c*c*uSunC*.10*ao;float e=mix(6.,190.,gl*gl);float F=.04+.96*pow(1.-max(0.,dot(V,H)),5.);o+=uSunC*sun*pow(max(0.,dot(N,H)),e)*(e+2.)*.022*gl*(F+.12)*sp;vec3 R=reflect(-V,N);o+=mix(vec3(.45,.38,.3),vec3(.75,.88,1.1),smoothstep(-.1,.7,R.y+R.z*.4))*gl*gl*(.03+.55*pow(1.-N.z,3.))*ao;return o;}
void main(){vec2 p=pv(v),wob=vec2(0.),w0=v;int ti=-1;float td=1e4;vec2 tq;for(int i=uTags.x;i<uTags.y;i++){vec4 g=uTag[i];vec2 d=abs(p-g.xy)-g.zw-26.;if(max(d.x,d.y)>0.)continue;vec2 q=tagAt(i,p);float D=tagD(i,q);if(D<td){td=D;ti=i;tq=q;}}
if(uBoom.w>0.){vec2 d=p-uBoom.xy;float l=length(d)+1.,T=uBoom.w,A=exp(-T*.75)*smoothstep(0.,260.,T*1100.-l)*smoothstep(8.,90.,td)*smoothstep(0.,60.,l);p+=d/l*sin(l*.034-T*15.)*A*11.;wob=d/l*cos(l*.034-T*15.)*A*vec2(1.,-1.)*.75;w0=vec2(p.x/uPage.x,1.-(p.y-uView.x)/uView.y);}
vec2 t=tu(p);vec4 g0=texture2D(uG0,w0),g1=texture2D(uG1,w0),S=texture2D(uS,t),B=texture2D(uB,t);k1=past(uNear[0],p);k2=past(uNear[1],p);float L=low(p.y),k=uTop.y+k1+k2,fc=0.;for(int i=0;i<2;i++){vec4 s=uNear[i];if(s.y>0.)fc+=smoothstep(s.z*1.15,s.z*.8,abs(p.y-s.x));}vec2 e=vec2(uCell*1.05)/uPage;
vec4 a0=texture2D(uS,t+vec2(e.x,0.)),a1=texture2D(uS,t-vec2(e.x,0.)),a2=texture2D(uS,t+vec2(0.,e.y)),a3=texture2D(uS,t-vec2(0.,e.y));float b0=texture2D(uB,t+vec2(e.x,0.)).r,b1=texture2D(uB,t-vec2(e.x,0.)).r,b2=texture2D(uB,t+vec2(0.,e.y)).r,b3=texture2D(uB,t-vec2(0.,e.y)).r;
vec2 gr=vec2(a0.r+a0.g+b0-a1.r-a1.g-b1,a2.r+a2.g+b2-a3.r-a3.g-b3+(fc>0.?low(p.y-uCell*1.05)-low(p.y+uCell*1.05):0.))/(2.1*uCell)+wob;
float ns=vn(p*.6),nf=h1(floor(p*uPix)),cover=S.r+S.g;bool above=g0.a>1.75,fos=!above&&g0.a>.5&&cover<.5+ns*1.7+.6*(1.-nf);float glow=fract(g0.a)>.02&&g0.a>.5?fract(g0.a)/.45:0.;
float h=(above||fos?g0.r:S.r+S.g+B.r)+L;float j=h1(floor(p*uPix)+3.);vec4 re=texture2D(uReach,w0);float sun=above?1.:re.r*re.g;float ao=above?.9:exp(-max(0.,(re.b-.5)*64.-h)*.085)*exp(-max(0.,(re.a-.5)*64.-h)*.05);ao=max(ao,.18);
// strings of the grid, and the thin shadow each one throws
float str=0.,sz=13.;vec2 so=uSun.xy/uSun.z*sz*vec2(1.,-1.);if(td>3.){for(int i=0;i<2;i++){float o=i==0?p.x:p.y,q=i==0?p.y:p.x,b=i==0?uGrid.x:uGrid.z,s=i==0?uGrid.y:uGrid.w;float w=sin(q*.004+floor((o-b)/s+.5)*2.1)*1.6,d=mod(o-b+w+s*.5,s)-s*.5;if(abs(d)<.95&&!above){str=1.;gr=i==0?vec2(d,0.):vec2(0.,-d);tq=vec2(q,d);}float o2=o+(i==0?so.x:so.y),d2=mod(o2-b+w+s*.5,s)-s*.5;if(!above&&fc<.5)sun*=mix(1.,.25,smoothstep(1.9,.5,abs(d2))*step(h-L,sz));}}
vec3 col;float alpha=1.;
// The labels are on top of the sand, including before the wind arrives.
if((above||fos)&&!(ti>=0&&td<-3.)){vec3 N=vec3(g0.g,g0.b,0.);N.z=sqrt(max(0.,1.-dot(N.xy,N.xy)));N=normalize(N-vec3(wob,0.));vec3 c=g1.rgb*g1.rgb;float gl=g1.a;if(!above){vec3 sc=pal(cSand);float ds=S.a*smoothstep(.45,.95,N.z+.35*(ns-.5))*.55;ds*=mix(1.,.07,smoothstep(.3,.6,g1.a));ds=max(ds,smoothstep(.05,1.,cover)*.8);c=mix(c,sc*(.8+.4*nf),ds);gl*=1.-ds;}col=lit(c,N,gl,sun,ao,1.)+c*glow*3.;}
else if(str>.5){vec3 N=normalize(vec3(gr*1.1,.6));float tw=sin(tq.x*1.7+tq.y*2.4);col=lit(vec3(.86,.80,.66)*(.8+.2*tw),N,0.,1.,.9,1.);}
else if(ti>=0&&td<0.){ // paper: the words are under this picture, so only the light on them is drawn here
vec4 g=uTag[ti];float hole=length(tq-vec2(-g.z+19.,0.));vec3 w=nd(tq*.012+float(ti)*7.),w2=nd(tq*.05+3.+float(ti));float cu=smoothstep(-16.,0.,td);vec2 gn=(w.yz*.075+w2.yz*.018)+normalize(tq+.01)*-cu*.16;vec3 N=normalize(vec3(-gn*vec2(1.,-1.),1.));float lum=max(0.,dot(N,uSun))/uSun.z*.72*mix(.64,1.,sun)+.28*ao;lum=min(1.12,lum*1.02);float stain=smoothstep(.56,.74,fb(tq*.011+float(ti)*4.))*.10+.05*smoothstep(.03,.0,abs(fb(tq*.008+9.+float(ti))-.5));float fib=(vn(tq*vec2(.35,2.4))-.5)*.05+(h1(floor(tq*2.))-.5)*.035;float dk=clamp(1.-lum+stain+fib+cu*.10+smoothstep(1.6,.2,-td)*.25,0.,mix(.17,.78,cu));vec3 tint=mix(vec3(.20,.12,.06),vec3(.14,.13,.16),1.-sun);if(hole<8.5){col=hole<4.6?vec3(.10,.07,.05):lit(vec3(.62,.44,.18),normalize(vec3((tq-vec2(-g.z+19.,0.))*vec2(1.,-1.)*(hole>6.6?.22:-.22),1.)),.75,sun,ao,1.);col=pow(max(col,0.),vec3(1./2.2));gl_FragColor=vec4(col,1.);return;}
if(lum>1.){gl_FragColor=vec4(vec3(1.,.96,.86)*(lum-1.)*.8,(lum-1.)*.8);return;}gl_FragColor=vec4(tint*dk,dk);return;}
else{vec3 sc=pal(cSand),ec=pal(cEarth),rc=pal(cRock);float n1=fb(p*.013+2.),n2=fb(p*.06),sl0=mix(mix(uSlab.x,uSlab.y,k1),uSlab.z,k2);
float ms=smoothstep(.3,2.,S.r+(ns-.5)*2.+(nf-.5)*.8),me=smoothstep(.3,1.8,S.g+(vn(p*.3)-.5)*1.4);
// sand: grain by grain, with ripples where nobody has walked
vec3 cs=sc*(.80+.34*n1)*(.87+.26*nf);cs=mix(cs,sc*vec3(.42,.34,.30),step(.945,h1(floor(p*uPix*.8)+9.)));cs=mix(cs,vec3(1.,.93,.80)*.9,step(.955,h1(floor(p*uPix*.8)+31.))*.75);vec3 g3=nd(p*.42),g5=nd(p*1.1);vec2 mg=(g3.yz*.14+g5.yz*.16)*vec2(1.,-1.);float rp=S.a*smoothstep(3.5,9.,S.r)*(1.-smoothstep(.12,.45,length(gr)));float ph=p.x*.15+p.y*.06+fb(p*.012)*9.;mg+=vec2(cos(ph),-.4*cos(ph))*.17*rp;
// earth: crumbs and roots
vec3 ce=ec*(.55+.75*n2)*(.8+.4*nf);vec3 g4=nd(p*.17+5.),g6=nd(p*.36);vec2 me2=(g4.yz*.42+g6.yz*.30)*vec2(1.,-1.);ce*=.72+.5*g4.x;ce*=1.-.42*S.b;
// rock: slabs, or a face showing its bands
vec2 q=p*vec2(.012,.02)+fb(p*.02)*.7;float cr=smoothstep(.045,.0,abs(vn(q*1.7+k*5.)-.5));vec3 cr3=rc*(.66+.62*n2)*(.86+.28*nf);cr3*=1.-.6*cr*mix(.4,1.,sl0);vec3 g7=nd(p*.09+3.),g8=nd(p*.27);vec2 mr=(g7.yz*.5+g8.yz*.22)*vec2(1.,-1.)*mix(1.,.45,sl0);if(fc>.01){float z=-L+uTop.y*50.+fb(p*vec2(.006,.05))*7.;float bd=vn(vec2(z*.22,1.))*.6+vn(vec2(z*.55,8.))*.4;cr3=mix(cr3,mix(ec,rc,bd)*(.55+.9*bd)*(.8+.4*vn(p*vec2(.12,.3))),fc);mr+=vec2(0.,(vn(vec2(z*.7,2.))-.5)*.9)*fc;}
vec3 c=mix(mix(cr3,ce,me),cs,ms);vec2 mn=mix(mix(mr,me2,me),mg,ms);float drop,gl=0.;vec4 st=stones(p,34.,.30,drop);vec3 N=normalize(vec3(-gr-mn,1.));if(st.w>0.&&fc<.5){c=mix(rc,ec,.3)*(.5+1.1*(st.w-.4))*(.8+.4*ns);N=normalize(vec3(st.xy*1.15+(g8.yz-.0)*.2,st.z+.25));gl=.12;}else if(fc<.5)sun*=mix(1.,drop,.85);c=mix(c,c*.86,.25*smoothstep(0.,1.,S.a)*0.);
col=lit(c,N,gl,sun,ao,1.);float sp=h1(floor(p*uPix)+71.);col+=uSunC*sun*step(.9975,sp)*(.5+.5*sin(uT*1.5+sp*4e4))*.55*ms;}
if(ti>=0&&td>0.&&td<7.&&!above)col*=mix(.62,1.,smoothstep(0.,6.,td));
if(uFlash>.004){float d=length(p-uBoom.xy);col+=vec3(1.,.55,.2)*uFlash*exp(-d*d/(uBoom.z*uBoom.z))*3.;}
col=col*(1.+col*.10)/(1.+col*.66);col=pow(max(col*1.1,0.),vec3(1./2.2));col=mix(col,col*col*(3.-2.*col),.38);gl_FragColor=vec4(col,alpha);}`,
    u,
  );

// grains and puffs of dust in the air
export class Dust {
  constructor(u, n = 1500) {
    this.n = n;
    this.k = 0;
    this.P = new Float32Array(n * 3);
    this.V = new Float32Array(n * 3);
    this.L = new Float32Array(n * 2);
    this.A = new Float32Array(n * 4);
    this.C = new Float32Array(n * 3);
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new T.InstancedBufferAttribute(this.A, 4).setUsage(T.DynamicDrawUsage);
    this.c = new T.InstancedBufferAttribute(this.C, 3).setUsage(T.DynamicDrawUsage);
    this.q = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(T.DynamicDrawUsage);
    g.setAttribute('a', this.a);
    g.setAttribute('c', this.c);
    g.setAttribute('q', this.q);
    g.instanceCount = 0;
    this.mesh = new T.Mesh(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        uniforms: u,
        vertexShader:
          'attribute vec4 a;attribute vec3 c;attribute vec2 q;varying vec2 v;varying vec3 vC;varying vec2 vQ;varying float vI;void main(){v=position.xy;vI=mod(float(gl_InstanceID),97.);vC=c;vQ=q;gl_Position=projectionMatrix*viewMatrix*vec4(a.xy+position.xy*a.w,0.,1.);}',
        fragmentShader: `varying vec2 v,vQ;varying vec3 vC;varying float vI;uniform float uT;${NOISE}void main(){float r=length(v);if(r>1.)discard;if(vQ.y>.5){float n=fb(v*1.3+vI*3.7),n2=fb(v*.6+vI*5.1);float a=smoothstep(1.,.45,r)*smoothstep(.95,0.,r+(n2-.47)*1.9+(n-.47)*.8)*vQ.x*(.2+1.2*n);vec3 c=pow(vC*1.02,vec3(1./2.2));gl_FragColor=vec4(c*a,a);}else{float l=.55+.6*clamp(dot(normalize(vec3(v,sqrt(max(0.,1.-r*r)))),vec3(-.5,.55,.65)),0.,1.);float a=smoothstep(1.,.7,r)*vQ.x;gl_FragColor=vec4(pow(vC*l,vec3(1./2.2))*a,a);}}`,
      }),
    );
    this.mesh.frustumCulled = false;
    this.alive = 0;
  }
  add(x, y, z, vx, vy, vz, size, life, c, puff = 0) {
    const i = this.k++ % this.n,
      P = this.P,
      V = this.V;
    P[i * 3] = x;
    P[i * 3 + 1] = y;
    P[i * 3 + 2] = z;
    V[i * 3] = vx;
    V[i * 3 + 1] = vy;
    V[i * 3 + 2] = vz;
    this.L[i * 2] = life;
    this.L[i * 2 + 1] = life;
    this.A[i * 4 + 3] = size;
    this.C.set(c, i * 3);
    this.q.array[i * 2 + 1] = puff;
    this.c.needsUpdate = true;
    this.alive = Math.max(this.alive, life);
  }
  step(dt, up = 1) {
    if (this.alive <= 0) {
      this.mesh.visible = false;
      return;
    }
    this.alive -= dt;
    this.mesh.visible = true;
    const { P, V, L, A, q } = this,
      n = Math.min(this.k, this.n);
    for (let i = 0; i < n; i++) {
      const l = L[i * 2];
      if (l <= 0) {
        q.array[i * 2] = 0;
        continue;
      }
      const puff = q.array[i * 2 + 1] > 0.5,
        a = i * 3;
      L[i * 2] -= dt;
      const dr = Math.exp(-dt * (puff ? 2.2 : 0.7));
      V[a] = V[a] * dr + (puff ? 16 * dt : 0);
      V[a + 1] *= dr;
      V[a + 2] = V[a + 2] * dr - (puff ? 0 : 620 * dt * up);
      for (let j = 0; j < 3; j++) P[a + j] += V[a + j] * dt;
      if (!puff && P[a + 2] < 0 && up > 0) {
        P[a + 2] = 0;
        V[a] = V[a + 1] = V[a + 2] = 0;
        L[i * 2] = Math.min(L[i * 2], 0.25);
      }
      if (puff) A[i * 4 + 3] += dt * 30;
      A[i * 4] = P[a];
      A[i * 4 + 1] = P[a + 1] + P[a + 2] * 0.12;
      A[i * 4 + 2] = P[a + 2];
      const t = 1 - l / L[i * 2 + 1];
      q.array[i * 2] = puff ? 0.34 * Math.min(1, t * 6) * (1 - t) ** 1.3 : Math.min(1, l * 5);
    }
    this.mesh.geometry.instanceCount = n;
    this.a.needsUpdate = q.needsUpdate = true;
  }
}
