/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Coloured glass, close up and from across the hall. One shader for the window, one for a pane that has been lifted out, one for the
// figures that walk about in it, and one for what the window lets through.
import { NOISE, OUTSIDE, LIGHT, LIT } from '../hall/light.js';

/* finding a pane's colour. The number of the pane is read dot by dot, so between two panes the colours are mixed by hand */
const order = new Uint8Array(Uint16Array.of(1).buffer)[0] ? 'rg' : 'gr';
const PANE = `
uniform sampler2D uArt,uId,uPal;uniform vec2 uOwn;
float numb(vec4 i){return dot(floor(i.${order}*255.+.5),vec2(1.,256.));}
vec2 row(vec2 u){return vec2(u.x,1.-u.y);}
float idOf(vec2 u){return numb(texture2D(uId,row(u)));}
float idAt(ivec2 q){ivec2 top=textureSize(uId,0)-1;q.y=top.y-q.y;return numb(texelFetch(uId,clamp(q,ivec2(0),top),0));}
vec4 palOf(float i){int k=int(i);return texelFetch(uPal,ivec2(k%64,k/64),0);}
vec4 palMix(vec2 u){vec2 q=u*vec2(textureSize(uId,0))-.5,f=smoothstep(0.,1.,fract(q));ivec2 b=ivec2(floor(q));
  return mix(mix(palOf(idAt(b)),palOf(idAt(b+ivec2(1,0))),f.x),mix(palOf(idAt(b+ivec2(0,1))),palOf(idAt(b+ivec2(1,1))),f.x),f.y);}`;

/* a string of birds going by outside. uBird: where the first is, which way they fly, whether there are any */
const BIRD = `
uniform vec4 uBird;
float birds(vec2 m){float k=1.;
  for(int i=0;i<7;i++){float f=float(i);
    vec2 c=uBird.xy+vec2(-abs(f-3.)*.62-.2*sin(f*7.),(f-3.)*.34+.12*sin(uT*1.3+f*3.)),q=(m-c)/(.30+.06*sin(f*5.));q.x*=uBird.z;
    float a=abs(q.x),y=.55*sin(uT*(9.+f*.4)+f*2.)*(a-.1)-.35*a*a;
    float d=max(abs(q.y-y)-(.13*(1.-a)+.015),a-1.);d=min(d,length(q*vec2(.55,1.6)-vec2(.05,0.))-.17);
    k*=smoothstep(-.02,.06,d);}
  return k;}`;
const SNOWED = '(uPack*(.75+.5*n2(vec2(m.x*3.,floor(m.y)))))'; // how high the snow lies in each light

// what the window lets through, small and blurred ever further, for the light inside
export const SIEVE =
  NOISE +
  PANE +
  BIRD +
  `
uniform vec4 uWR,uWx;uniform float uPack;
void main(){vec2 m=vec2((vUv.x-.5)*2.*uWR.x,vUv.y*uWR.y),px=vec2(.25)/vec2(uWR.x*2.*uWR.w,uWR.y*uWR.w);vec3 s=vec3(0.);
  for(int i=0;i<4;i++){vec2 u=vUv+(vec2(i&1,i>>1)*2.-1.)*px;vec4 a=textureLod(uArt,u,.5),p=palOf(idOf(u));
    vec3 c=mix(vec3(1.25),p.rgb*mix(vec3(1.),vec3(.12,.06,.03),a.g),p.a);c*=1.-smoothstep(.2,.7,a.r);
    s+=c*mix(1.,.30,smoothstep(.03,-.03,1.-a.b-${SNOWED}));}
  s*=.25;float r=n2(m*vec2(6.,4.))*.6+n2(m*17.)*.4;s*=.62+.76*smoothstep(.2,.8,r);
  if(uWx.x>0.)s*=mix(1.,.55+.9*n2(vec2(m.x*16.+n2(m*3.),m.y*2.2+uT*1.7)),uWx.x*.7);
  if(uBird.w>0.)s*=mix(1.,birds(m),.86);
  gl_FragColor=vec4(s,1.);}`;

// and what the figures in it let through: they stand in a light, so where there is stone there is nothing of them
export const CREW_SIEVE = {
  vertexShader: `uniform vec4 uWR;varying vec2 vU,vW;
void main(){vU=uv;vW=vec2(position.x/uWR.x*.5+.5,(position.y-uWR.z)/uWR.y);gl_Position=vec4(vW*2.-1.,0.,1.);}`,
  fragmentShader: `${PANE}
uniform sampler2D uStone;varying vec2 vU,vW;
void main(){vec4 a=textureLod(uArt,vU,1.);vec4 p=palOf(idOf(vU));vec4 s=texture2D(uStone,row(vW));
  float here=smoothstep(.35,.65,a.b)*step(.5,numb(s));if(here<.01)discard;
  gl_FragColor=vec4(p.rgb*p.a*(1.-smoothstep(.2,.7,a.r)),here);}`,
};

export const PLACE =
  'varying vec3 vP,vN;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';

/* light through one point of glass. Streaks, waves and bubbles belong to the pane, so they stay with it wherever it goes */
const THROUGH = `
vec3 glassy(vec2 m,float id,vec3 rgb,vec3 h,vec3 back,out vec2 rip,out float wave){
  float an=h.x*6.28;mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));vec2 q=R*m+h.yz*30.;
  float ream=n2(q*vec2(3.,16.)+n2(q*2.)*2.);wave=f2(q*vec2(7.,3.));vec2 e=vec2(.012,0.);
  rip=vec2(n2((q+e)*9.)-n2((q-e)*9.),n2((q+e.yx)*9.)-n2((q-e.yx)*9.))*(.35+.9*h.z);
  vec3 c=pow(max(rgb,vec3(.0015)),vec3(.72+.42*ream+.34*wave))*back*(.74+.5*smoothstep(.15,.85,wave)+.9*abs(rip.x+rip.y));
  vec2 sq=q*vec2(26.,17.),si=floor(sq);vec3 sr=h23(si+id);float sd=length((fract(sq)-.2-.6*sr.xy)*vec2(1.6,.9));
  if(sr.z>.90)c*=1.-.55*smoothstep(.13,.10,sd)*smoothstep(.05,.09,sd)+.9*smoothstep(.06,.02,sd);
  return c;}
vec3 beyond(vec3 d){return mix(outside(d,.9),mix(uHor,uZen,.18)*(1.06+uFlash),.66);}`;
/* lead: a dull soft bar, bright only where it is rubbed. "fine" makes up for a sheet drawn at a larger scale */
const CAME = `
vec3 slope(vec2 u,vec2 m,float fine){vec2 t=1.4*fine/vec2(textureSize(uArt,0));float l=1.4+log2(fine);
  vec2 g=vec2(textureLod(uArt,u+vec2(t.x,0.),l).r-textureLod(uArt,u-vec2(t.x,0.),l).r,textureLod(uArt,u+vec2(0.,t.y),l).r-textureLod(uArt,u-vec2(0.,t.y),l).r);
  return normalize(vec3(-g*1.5+(vec2(n2(m*60.),n2(m*60.+9.))-.5)*.3,1.));}
vec3 came(vec3 n,vec3 v,vec2 m){return lit(vP+vec3(0.,0.,.02),n,v,vec3(.11,.115,.13)*(.6+.8*n2(m*24.)),.42,1.6,1.);}`;
const HEAD =
  NOISE +
  PANE +
  BIRD +
  'varying vec3 vP,vN;varying vec2 vU;uniform vec3 uCamP,uWinL;uniform float uPack,uHot;' +
  OUTSIDE +
  LIGHT +
  LIT +
  THROUGH +
  CAME +
  'const vec3 PAINT=vec3(.085,.035,.014);';

/* the window itself. uField, uRead: the part of a slab that turns pale so that it can be read, and by how much */
const WEATHER = `
vec3 snowed(vec3 c,vec3 raw,vec3 rgb,vec3 back,vec2 m,float up,out vec3 through){
  float pk=smoothstep(.02,-.03,1.-up-${SNOWED}-uPack*.06*n2(m*40.));through=mix(raw,uHor*.62,pk);return mix(c,c*.32+rgb*back*.10,pk);}
void rained(vec2 m,inout vec3 c,inout vec3 raw){
  float st=n2(vec2(m.x*30.+n2(m*vec2(5.,2.))*2.,m.y*1.6+uT*1.1));c*=1.+uWx.x*(smoothstep(.58,.80,st)*.55-.22);
  vec2 k=vec2(m.x*9.,m.y*1.1+uT*7.);float fall=smoothstep(.06,0.,abs(fract(k.x+h11(floor(k.y))*.7)-.5))*step(.72,h21(floor(k)));raw+=uWx.x*fall*uHor*.35;}
void snowing(vec2 m,inout vec3 c,inout vec3 raw){
  for(int i=0;i<4;i++){float f=float(i);vec2 k=m*(2.2+f*1.3)+vec2(sin(uT*.6+f+m.y)*.4,uT*(1.1+.3*f));vec3 r=h23(floor(k)+f*17.);
    float s=smoothstep(.12+.05*r.z,.02,length(fract(k)-.2-.6*r.xy));raw=mix(raw,uHor*1.3+.1,s*uWx.y);c*=1.-s*uWx.y*.38;}}`;
export const WINDOW =
  HEAD +
  WEATHER +
  `
uniform vec4 uField;uniform vec2 uRead;
void main(){vec2 u=vU,rip;vec4 a=texture2D(uArt,u),p=palMix(u);float id=idOf(u),wave;vec2 m=vec2((u.x-.5)*2.*uOwn.x,u.y*uOwn.y);
  vec3 v=normalize(uCamP-vP),d=-v,h=h23(vec2(id,3.1));
  vec3 back=beyond(normalize(d+vec3((h.xy-.5)*.16,0.))),c=glassy(m,id,p.rgb,h,back,rip,wave);
  float w=fwidth(a.r)+.08,lead=smoothstep(.46-w,.46+w,a.r),near=textureLod(uArt,u,3.6).r,paint=1.;
  c*=mix(1.30,.46,smoothstep(.06,.62,near));
  vec2 g=min(m-uField.xy,uField.zw-m);float read=uRead.y*smoothstep(.0,.05,min(g.x,g.y));
  if(read>0.){paint-=read;c=mix(c,vec3(1.10,.90,.58)*max(dot(back,vec3(.33)),uRead.x)*(1.06+.165*wave),read*.86);}
  c*=mix(vec3(1.),PAINT,smoothstep(.12,.75,a.g)*paint*(.86+.14*n2(m*90.)));
  vec3 raw=outside(d,0.)*1.08;if(uBird.w>0.){float b=birds(m+d.xy*.4);raw*=b;c*=mix(1.,b,.8);}
  c=snowed(c,raw,p.rgb,back,m,a.b,raw);if(uWx.x>0.)rained(m,c,raw);if(uWx.y>0.)snowing(m,c,raw);
  c=mix(raw,c,p.a);if(id==uHot&&id>0.)c=c*1.30+p.rgb*.05*uWinL;
  vec3 n=slope(u,m,1.);gl_FragColor=vec4(mix(c+uCanC*.004*pow(max(n.z,0.),4.),came(n,v,m),lead),1.);}`;

/* Botch and Fetch: the same glass, on a sheet of their own, with their own outline. uFine: how much larger their sheet was drawn */
export const CREW =
  HEAD +
  `
uniform float uFine;
void main(){vec2 u=vU,rip;vec4 a=texture2D(uArt,u);float here=smoothstep(.3,.6,a.b);if(here<.01)discard;
  float id=idOf(u),wave;vec4 p=palMix(u);vec2 m=vec2((u.x-.5)*2.*uOwn.x,u.y*uOwn.y);vec3 v=normalize(uCamP-vP),h=h23(vec2(id,7.7));
  vec3 c=glassy(m*1.6,id,p.rgb,h,beyond(-v)*1.16,rip,wave)+p.rgb*uWinL*.03;
  c*=mix(1.22,.62,smoothstep(.1,.7,textureLod(uArt,u,3.6).r));if(id==uHot&&id>0.)c*=1.3;
  c=mix(beyond(-v)*1.1,c,p.a);
  float w=fwidth(a.r)+.08;vec3 n=slope(u,m,uFine);gl_FragColor=vec4(mix(c,came(n,v,m),smoothstep(.46-w,.46+w,a.r)),here);}`;

/* a pane in the air or on the step: lit through whatever part of the window is behind it */
export const LOOSE =
  HEAD +
  `
uniform float uMe;uniform vec3 uMine;
void main(){vec2 u=vU,rip;vec4 a=texture2D(uArt,u);float id=idOf(u),wave;if(abs(id-uMe)>.5)discard;
  vec2 m=vec2((u.x-.5)*2.*uOwn.x,u.y*uOwn.y);vec3 v=normalize(uCamP-vP),d=-v;
  vec3 back=pane(vP.xy+d.xy*(vP.z/max(-d.z,.05)),2.5)*uWinL*1.2+uFill*2.+uPoolC*.25,c=glassy(m,id,uMine,h23(vec2(id,3.1)),back,rip,wave);
  c*=mix(1.30,.46,smoothstep(.06,.62,textureLod(uArt,u,3.6).r))*mix(vec3(1.),PAINT,smoothstep(.12,.75,a.g)*(.86+.14*n2(m*90.)));
  if(id==uHot)c=c*1.30+uMine*.05*uWinL;
  c+=pow(max(dot(reflect(d,normalize(vN)),normalize(vec3(.1,.5,-.8))),0.),30.)*uWinL*.5;
  float w=fwidth(a.r)+.08;vec3 n=normalize(vN*sign(dot(vN,v))+vec3(slope(u,m,1.).xy,0.));
  gl_FragColor=vec4(mix(c,came(n,v,m),smoothstep(.46-w,.46+w,a.r)),1.);}`;

/* splinters: no lead and no paint, only what is behind them */
export const CHIP = {
  vertexShader:
    'varying vec3 vP,vN,vC;void main(){vec4 w=instanceMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);vC=instanceColor;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:
    'varying vec3 vP,vN,vC;uniform vec3 uCamP,uWinL,uS;' +
    LIGHT +
    `
void main(){vec3 d=normalize(vP-uCamP),n=normalize(vN);if(dot(n,d)>0.)n=-n;
  vec3 b=pane(vP.xy+d.xy*(vP.z/max(-d.z,.05)),2.)*uWinL*1.3+uFill*3.+beam(vP,uS,1.)*uSC*.35,r=reflect(d,n);
  float s=r.z<-.05?pow(max(dot(r,normalize(vec3(.1,.55,-.8))),0.),40.):0.;gl_FragColor=vec4(vC*b*1.3+(s*3.+.03)*uWinL,1.);}`,
};
