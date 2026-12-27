/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the place is lit, and what every surface tells the letters about itself.
// It is lit twice in one go, once for the day and once for the night; the letters take whichever they need.
import * as T from '../kit/three.min.js';
import { HASH, KIND as K, PAGE } from '../letters/kinds.js';
import { V } from './mould.js';

const LIT = `uniform vec3 uSun,uMoon,uEye;uniform mat4 uShade;uniform highp sampler2DShadow tShade;uniform vec4 uLamps[8];uniform float uT,uWarm;uniform vec4 uBeam;
float shade(vec3 p,vec3 n){
 vec4 q=uShade*vec4(p+n*.35,1.);vec3 c=q.xyz*.5+.5;
 if(c.x<.01||c.y<.01||c.x>.99||c.y>.99||c.z>1.)return 1.;
 float s=0.;for(int j=0;j<2;j++)for(int i=0;i<2;i++)s+=texture(tShade,vec3(c.xy+(vec2(i,j)-.5)*1.4/1536.,c.z-.0012));
 return s*.25;}
vec2 light(vec3 p,vec3 n,float tone,float d){
 float sh=shade(p,n),up=.5+.5*n.y;
 float day=tone*(.30+.20*up+.62*max(dot(n,uSun),0.)*sh),nt=tone*(.055+.07*up+.26*max(dot(n,uMoon),0.)*sh);
 for(int i=0;i<8;i++){vec4 l=uLamps[i];if(l.w<=0.)continue;vec3 v=l.xyz-p;nt+=tone*l.w/(1.+dot(v,v)*.035)*(.35+.65*max(dot(n,normalize(v)),0.));}
 float f=1.-exp(-d*d/52000.);return vec2(mix(day,.93,f),mix(nt,.02,f));}
// for the letters: how light by day and by night, the ink and the kind, the page, whose surface it is, how far
void put(float day,float night,float ink,float kind,float page,float id,float d,float x){
 oA=vec4(clamp(day,0.,1.),clamp(night,0.,1.),(floor(ink+.5)*16.+kind)/255.,page/255.);
 float z=clamp(d/600.,0.,1.)*65535.;oB=vec4(floor(z/256.)/255.,mod(floor(z),256.)/255.,id/255.,x);}`;
const OUT = `precision highp float;precision highp int;precision highp sampler2DShadow;
layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;
${HASH}
${LIT}`;
const VERTEX = `precision highp float;in vec3 position,normal;in vec4 aA,aB;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform float uT,uWind;out vec3 vP,vN,vQ;out vec4 vA;flat out vec4 vB;`;
const SWAY = `vec4 w=modelMatrix*vec4(position,1.);w.xz+=aB.z*vec2(sin(uT*1.7+w.x*.21+w.z*.17),cos(uT*1.3+w.x*.19))*uWind;`;
const IN = `in vec3 vP,vN,vQ;in vec4 vA;flat in vec4 vB;`;

// Everything that has been built. vA: ink, tone, kind, page. vB: whose surface, how flat, how it sways, which sign.
const STUFF = `${OUT}
${IN}
uniform vec4 uShown; uniform float uStamp, uOverprint;
void main(){
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 float d=distance(vP,uEye),kind=floor(vA.z+.5),x=vB.w,ink=vA.x,page=vA.w;vec2 l=light(vP,n,vA.y,d);
 // the lighthouse's beam: thinner the further it goes
 if(kind==${K.beam}.){if(h2(floor(gl_FragCoord.xy/vec2(4.,6.))+floor(uT*9.))>.42*exp(-length(vP-uBeam.xyz)*.006))discard;put(.5,.9,ink,kind,page,250.,d,0.);return;}
 if(kind==${K.rune}.){l=vB.y>1.5?vec2(.22,h1(floor(vB.x*7.))>.32?.95:.10):vec2(.0,1.);put(l.x,l.y,ink,kind,0.,vB.x,d,x/255.);return;}
 // an app's mark is typed in from the top, line by line
 if(vB.y>3.5){
   float line=mix(uShown.y,uShown.x,uShown.z)-vQ.y;
   if(line>0.){if(line>uShown.w)discard;put(.1,.9,3.,${K.words}.,page,vB.x,d,x);return;}
   // A chase of gold type through the columns. It bends round the arcade,
   // falls like rain, or rushes towards the two magnetic poles.
   float a=uStamp==1.?abs(vQ.x)*.18+uT*.46:uStamp==2.?atan(vQ.y,vQ.x)/6.283-uT*.28:
           uStamp==3.?vQ.y*.13+uT*.54+.18*sin(vQ.x*2.7):vQ.y*.12-uT*.6;
   if(kind==${K.block}.&&fract(a+uOverprint*.5)<.086+uOverprint*.27)ink=3.;
 }
 if(kind==${K.leaf}.||kind==${K.grass}.){
  float s=exp2(floor(log2(max(d,2.)*.011)));x=h2(floor(vP.xz/s+vP.y/s*.7)+3.7);
  if(kind==${K.leaf}.)l*=.72+.5*h2(floor(vP.xz/s*.5+vP.y/s)+9.);}
 // what is lit from inside
 if(kind==${K.solid}.&&vB.y>2.5&&vB.y<3.5)l=vec2(.02+.3*h1(floor(uT*14.)),1.);
 float id=vB.x;if(vB.y>.5&&vB.y<1.5){vec3 k=floor(n*1.6+.5);id=mod(id+dot(k,vec3(23.,57.,91.))+400.,211.);}
 put(l.x,l.y,ink,kind,page,id,d,x);}`;

const LAND = `${OUT}
${IN}
void main(){
 vec3 n=normalize(vN);float d=distance(vP,uEye);vec2 l=light(vP,n,vA.y,d);
 float s=exp2(floor(log2(max(d,2.)*.014))),x=h2(floor(vP.xz/s)+.5);l*=.80+.42*fb(vP.xz*.09);
 float ink=0.,kind=${K.grass}.;
 if(vA.x>.5){kind=${K.dots}.;l=l*1.15+.06;} // the path
 else if(vP.y<1.1){kind=${K.dots}.;l=l*1.2+.05;} // the beach
 else if(d<90.&&h2(floor(vP.xz/.7)+7.)>.985&&vA.x<.2){put(.05,.4,h2(floor(vP.xz/.7))>.5?2.:3.,${K.rune}.,0.,212.,d,10./255.);return;} // a flower
 if(vP.y>19.&&d>110.)ink=1.;
 l.x=mix(l.x,.93,smoothstep(120.,330.,d)*.6);put(l.x,l.y,ink,kind,0.,212.,d,x);}`;

const SEA = `${OUT}
in vec3 vP;uniform vec4 uRip;
void main(){
 float d=distance(vP,uEye);vec2 p=vP.xz;float f=1./(1.+d*.012);
 float a=sin(p.x*.32+uT*1.1+vn(p*.10)*5.),b=sin(p.x*.13-p.y*.22+uT*.8+vn(p*.07+4.)*4.),c=vn(p*.7+vec2(-uT*.7,uT*.3)),h=a*.30+b*.34+(c-.5)*.9*f;
 vec3 n=normalize(vec3(cos(p.x*.32+uT*1.1)*.10+(c-.5)*.35,1.,b*.12)),v=normalize(uEye-vP),R=reflect(-v,n);
 float g=pow(max(dot(R,uSun),0.),26.),m=pow(max(dot(R,uMoon),0.),20.);
 float r=length(p-uRip.xy);h+=sin(r*1.6-uRip.z*7.)*exp(-pow((r-uRip.z*4.5)*.25,2.))*uRip.w; // a stone went in
 float day=mix(.60-h*.26+smoothstep(80.,420.,d)*.18,.98,smoothstep(.15,.7,g)),nt=.10+.10*h+m*.9;
 // every lamp leaves a road of light on the water
 for(int i=0;i<8;i++){vec4 l=uLamps[i];if(l.w<=0.)continue;vec2 q=p-l.xz,e=normalize(uEye.xz-l.xz);float al=dot(q,e),ac=abs(q.x*e.y-q.y*e.x);nt+=l.w*.8*step(0.,al)*exp(-ac*ac*.5/(1.+al*.02))*exp(-al*.03)*(.5+h);}
 put(day,nt,1.,${K.water}.,${PAGE.sea}.,251.,d,clamp(.5+h*.75+m*.3,0.,1.));}`;

const SKY = `${OUT}
in vec3 vD;uniform float uCover,uDark;
void main(){
 vec3 d=normalize(vD);float sd=dot(d,uSun),up=max(d.y,0.);vec2 p=d.xz/(up+.16)*1.25+vec2(uT*.012,0.);
 float c=fb(p*1.1),e=fb(p*1.1+uSun.xz*.22),k=smoothstep(.62-uCover*.32,.92-uCover*.25,c)*smoothstep(.0,.10,d.y);
 if(uDark<.5){
  if(sd>mix(.9927,.9962,uWarm)){put(uWarm>.5?.05:.16,.9,2.,${K.words}.,${PAGE.sun}.,252.,599.,0.);return;}
  float day=1.-step(.10,k)*(.17+.55*k*clamp((e-c)*2.4+.45,0.,1.)),ink=1.;
  if(uWarm>.05){ // the colours of the morning lie in layers
   float lay=.5+.5*sin(d.y*62.+vn(vec2(atan(d.z,d.x)*5.,d.y*9.))*5.),w=uWarm*exp(-up*5.)*(.30+.70*smoothstep(.2,1.,sd))*smoothstep(.35,.9,lay);
   if(w>1.-day){day=1.-w*.85;ink=h2(floor(gl_FragCoord.xy/vec2(4.,6.)))>.5*sd?2.:3.;}}
  put(day,k*.1,ink,${K.sky}.,${PAGE.sky}.,253.,599.,0.);return;}
 if(dot(d,uMoon)>.9958){put(1.,.70+.30*vn(d.xy*60.),5.,${K.words}.,${PAGE.sun}.,254.,599.,0.);return;}
 // stars: full stops, commas and a few asterisks
 vec2 u=vec2(atan(d.z,d.x)*40.*sqrt(1.-d.y*d.y),d.y*46.),i=floor(u);float h=h2(i);vec2 f=abs(fract(u)-vec2(.3)-.4*vec2(h2(i+3.),h2(i+5.)));
 if(h>.74&&f.x<.045&&f.y<.17&&k<.35){float tw=.5+.5*sin(uT*(1.+3.*h)+h*90.);put(1.,h>.96?.75+.25*tw:.22+.4*tw,h>.985?3.:5.,${K.rune}.,0.,253.,599.,(h>.955?10.:h>.90?11.:14.)/255.);return;}
 put(1.-k*.4,k*.22,1.,${K.sky}.,${PAGE.sky}.,253.,599.,0.);}`;

const uniforms = () => ({
  uSun: { value: V(0.5, 0.5, -0.7).normalize() },
  uMoon: { value: V(-0.4, 0.8, 0.35).normalize() },
  uEye: { value: V() },
  uShade: { value: new T.Matrix4() },
  tShade: { value: null },
  uLamps: { value: Array.from({ length: 8 }, () => new T.Vector4()) },
  uT: { value: 0 },
  uWind: { value: 1 },
  uWarm: { value: 0 },
  uBeam: { value: new T.Vector4() },
  uCover: { value: 0.5 },
  uDark: { value: 0 },
  uRip: { value: new T.Vector4(0, 0, 9, 0) },
  uStamp: { value: 0 },
  uOverprint: { value: 0 },
  uShown: { value: new T.Vector4(0, 1, 1, 0.7) }, // an app's mark: its foot, its top, how much of it is typed, the height of a line
});

export function materials() {
  const U = uniforms();
  const raw = (vertexShader, fragmentShader, more = {}) =>
    new T.RawShaderMaterial({
      glslVersion: '300 es',
      vertexShader,
      fragmentShader,
      uniforms: U,
      side: T.DoubleSide,
      ...more,
    });
  const own = `vQ=position;vA=aA;vB=aB;gl_Position=projectionMatrix*viewMatrix*w;`;
  return {
    U,
    stuff: raw(`${VERTEX}void main(){${SWAY}vP=w.xyz;vN=mat3(modelMatrix)*normal;${own}}`, STUFF),
    land: raw(`${VERTEX}void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;${own}}`, LAND),
    sea: raw(
      `precision highp float;in vec3 position;uniform mat4 viewMatrix,projectionMatrix;out vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      SEA,
    ),
    sky: raw(
      `precision highp float;in vec3 position;uniform mat4 viewMatrix,projectionMatrix;out vec3 vD;void main(){vec4 q=inverse(projectionMatrix)*vec4(position.xy,1.,1.);vD=transpose(mat3(viewMatrix))*(q.xyz/q.w);gl_Position=vec4(position.xy,.99999,1.);}`,
      SKY,
      { depthWrite: false },
    ),
    depth: raw(
      `${VERTEX}void main(){${SWAY}vP=vN=vec3(0.);${own}}`,
      'precision highp float;layout(location=0) out vec4 o;void main(){o=vec4(1.);}',
    ),
  };
}
