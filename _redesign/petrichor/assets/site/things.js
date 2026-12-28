/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands on the floor or falls on it: the river stone, pebbles and small animals (each a solid drawn in its own small window), rain, crowns, steam.
import { HEAD } from './gpu.js';
import { SKY } from './light.js';

const EYE = `
uniform vec3 uEye, uX, uY, uZ; uniform float uTan, uAsp;
vec4 seen(vec3 w){ vec3 d=w-uEye; return vec4(dot(d,uX)/(uTan*uAsp),dot(d,uY)/uTan,0.,max(dot(d,uZ),.001)); }
`;
export const KINDS = { bomb: 0, pebble: 1, leaf: 2, lizard: 3, snail: 4, gauge: 5 };

export const THING_V =
  `#version 300 es
precision highp float; ` +
  EYE +
  `uniform vec4 uAt; uniform float uReach; out vec3 vW; // uAt: where, and which way it faces
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vec3 w=uAt.xyz-uZ*uReach+(uX*q.x+uY*q.y)*uReach*1.12; vW=w; gl_Position=seen(w); }`;

export const THING_F =
  HEAD +
  SKY +
  `
uniform vec3 uEye, uZ; uniform vec4 uAt; uniform sampler2D uFace; uniform float uReach, uKind, uWetness, uMove, uSize, uGround; in vec3 vW; out vec4 o;
float egg(vec3 p,vec3 r){ float k=length(p/r); return k*(k-1.)/length(p/(r*r)); }
float bone(vec3 p,vec3 a,vec3 b,float ra,float rb){ vec3 d=b-a,q=p-a; float t=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*t)-mix(ra,rb,t); }
float soft(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float paint; // which part was nearest
float shape(vec3 p){
  paint=0.; float n=textureLod(uSheets,p.xy*.9+p.z*.4+uAt.xy,2.).a-.5;
  if(uKind<.5) return egg(p-vec3(0,0,.12),vec3(.41,.40,.33))+n*.010;
  if(uKind<1.5) return egg(p-vec3(0,0,.35),vec3(1.,.72,.52))+n*.10;
  if(uKind<2.5){ float bend=.16*p.x*p.x+.42*p.y*p.y; float l=max(abs(p.z-.10-bend)-.012,(abs(p.y)-.40*(1.-p.x*p.x))*.8); float stem=bone(p,vec3(.9,0,.24),vec3(1.35,.05,.42),.022,.016); paint=step(stem,l); return min(l*.7,stem); }
  if(uKind<3.5){ // a lizard: s-shaped spine, four legs, a long tail
    float sw=sin(uMove)*.10, d=bone(p,vec3(.62,sw*.4,.16),vec3(.86,sw*.9,.17),.105,.062); vec3 a=vec3(.62,sw*.4,.15); 
    for(int i=0;i<4;i++){ float t=float(i)/3.; vec3 b=vec3(.62-.27*float(i+1),sin(uMove*1.-t*2.6-.6)*.085,.14); d=soft(d,bone(p,a,b,.085+.045*sin(t*2.4+.3),.085+.045*sin((t+.33)*2.4+.3)),.07); a=b; }
    for(int i=0;i<5;i++){ float t=float(i)/5.; vec3 b=a+vec3(-.20,sin(uMove-3.-t*3.)*.07,-.012); d=soft(d,bone(p,a,b,.078*(1.-t),.078*(.8-t)+.004),.04); a=b; }
    for(int i=0;i<4;i++){ float sx=i<2?1.:-1., sy=(i&1)==0?1.:-1., g=sin(uMove+(sx*sy)*1.57)*.10; vec3 h=vec3(sx>0.?.42:-.26,sy*.07,.12), k=vec3(h.x+.07*sx+g,sy*.25,.13), f=vec3(k.x+.10,sy*.33,.03); d=soft(d,min(bone(p,h,k,.040,.030),bone(p,k,f,.030,.020)),.03); for(int j=-1;j<=1;j++) d=min(d,bone(p,f,f+vec3(.07,sy*.02+float(j)*.045,-.01),.013,.008)); }
    float e=min(length(p-vec3(.80,sw*.9+.055,.225)),length(p-vec3(.80,sw*.9-.055,.225)))-.022; paint=step(e,d); return min(d,e); }
  if(uKind>4.5){
    // Rolled brass bezel and a curved glass held just above the paving.
    float r=length(p.xy);
    float back=max(r-.97,abs(p.z-.06)-.075);
    float lip=length(vec2(r-.912,p.z-.144))-.065;
    float rim=length(vec2(r-.86,p.z-.173))-.021;
    float lens=max(r-.86,abs(p.z-.11)-(.11-.068*r*r));
    return min(min(back,min(lip,rim)),lens);
  }
  // a snail: a foot, two pairs of horns, and a shell wound round itself
  float foot=soft(bone(p,vec3(-.75,0,.05),vec3(.55,0,.07),.05,.11),bone(p,vec3(.55,0,.08),vec3(.86,0,.26),.10,.075),.12); foot=max(foot,-p.z+.0); float s2=sin(uMove)*.04;
  for(int i=0;i<2;i++){ float y=i==0?1.:-1.; foot=min(foot,min(bone(p,vec3(.88,y*.04,.30),vec3(1.06,y*.12+s2,.55),.020,.014),length(p-vec3(1.06,y*.12+s2,.56))-.026)); foot=min(foot,bone(p,vec3(.93,y*.04,.24),vec3(1.05,y*.08,.20),.014,.010)); }
  vec3 c=p-vec3(-.12,.02,.44); float r=length(c.xz), an=atan(c.z,c.x), sp=log(max(r,.02)/.43)/.42+an/6.2831853, f=fract(sp)-.5, width=.12+.16*r/.43; float shell=length(vec2(max(r-.43,0.),c.y))-(.10+.22*sqrt(max(0.,1.-r*r/.19)))*(1.-.55*f*f*1.6); paint=step(shell,foot); return min(foot,shell*.55); }
void main(){
  vec3 rd=normalize(vW-uEye), ro=uEye-uAt.xyz; float c=cos(uAt.w), s=sin(uAt.w); mat2 T=mat2(c,-s,s,c), B=transpose(T); vec3 q=ro/uSize, d=rd; q.xy=T*q.xy; d.xy=T*d.xy;
  float t=max(0.,length(ro)/uSize-uReach/uSize*1.3), far=t+uReach/uSize*2.8, h=1.; vec3 p; for(int i=0;i<56;i++){ p=q+d*t; h=shape(p); if(h<.0012||t>far) break; t+=h*.8; } if(h>.012||p.z*uSize+uAt.z<uGround) discard;
  float part=paint; vec2 e=vec2(.006,0); vec3 N=normalize(vec3(shape(p+e.xyy)-shape(p-e.xyy),shape(p+e.yxy)-shape(p-e.yxy),shape(p+e.yyx)-shape(p-e.yyx))); vec3 L=N; N.xy=B*N.xy;
  float n1=textureLod(uSheets,p.xy*.8+p.z*.5+uAt.yx,1.).a, n2=textureLod(uSheets,p.yz*2.3+uAt.xy,0.).a; vec3 a=vec3(.5); float shine=.25, wet=uWetness;
  if(uKind<.5){ a=vec3(.030,.031,.034)*(.7+.9*n1); a=mix(a,vec3(.16,.16,.165),smoothstep(.66,.74,n2)*.35*(1.-wet)); a=mix(a,a*2.6,(1.-wet)*.55); 
    // the crack across it: ivory, as in the studio's mark
    float cx=p.x*.8-p.y*.6, cy=p.x*.6+p.y*.8, z=cy-.10-.055*(abs(fract(cx*4.6)-.5)*4.-1.); a=mix(a,vec3(.72,.66,.54),smoothstep(.020,.011,abs(z))*smoothstep(.30,.24,abs(cx+.06))*step(.1,p.z)); shine=1.; }
  else if(uKind<1.5) a=mix(vec3(.30,.26,.22),vec3(.50,.42,.33),n1)*(.6+.6*fract(uAt.x*7.3));
  else if(uKind<2.5){ float v=min(abs(p.y)*1.2,abs(fract(p.x*4.+abs(p.y)*2.2)-.5)*.35); a=mix(vec3(.36,.15,.025),vec3(.55,.30,.05),n1); a=mix(a,vec3(.62,.42,.14),smoothstep(.03,.005,v)*.6); if(part>.5) a=vec3(.26,.12,.03); shine=.5; }
  else if(uKind<3.5){ a=mix(vec3(.30,.25,.17),vec3(.12,.10,.07),smoothstep(.46,.58,textureLod(uSheets,p.xy*1.9,1.).a)*smoothstep(-.1,.2,L.z)); a*=.75+.5*fract(sin(dot(floor(p*48.),vec3(12.9,78.2,37.7)))*43758.5); if(part>.5) a=vec3(.01); shine=part>.5?2.:.3; }
  else if(uKind>4.5) {
    float r=length(p.xy); float angle=atan(p.y,p.x);
    float rays=sin(angle*145.)*.042+sin(r*600.)*.032;
    a=vec3(.8,.43,.118)*(.83+.48*n1+rays); shine=2.1;
    if(r<.847&&p.z>.08) {
      a=pow(textureLod(uFace,p.xy*.5+.5,.5).rgb,vec3(1.5));
      a*=1.-.45*smoothstep(.73,.85,r);
      float k=dot(p.xy,vec2(cos(uMove),sin(uMove)));
      if(r>.688&&k>.68) a=mix(a,vec3(1.,.81,.32),1.-smoothstep(.009,.055,r-k));
      shine=.72;
    } else if(r>.959) a*=.46+.34*smoothstep(-.8,.7,cos(angle*64.));
    wet=.4;
  }
  else { a=part>.5?mix(vec3(.42,.26,.12),vec3(.16,.075,.03),smoothstep(.3,.7,fract(log(max(length(p.xz-vec2(-.12,.44)),.02)/.43)/.42*2.+atan(p.z-.44,p.x+.12)/3.14159))):vec3(.30,.25,.17)*(.8+.4*n2); shine=part>.5?.9:.7; wet=1.; }
  a=mix(a,pow(a,vec3(1.35))*.75,wet*.8*step(.5,uKind)); vec3 P=uAt.xyz+vec3(B*p.xy,p.z)*uSize, V=-rd, R=reflect(rd,N); float nl=max(dot(N,uSun),0.), ao=mix(.30,1.,smoothstep(0.,.35,p.z)); float g=mix(.22,.05,wet), fr=.028+.96*pow(1.-max(dot(N,V),0.),5.);
  vec3 col=a*(skylight(N)*ao+SUNLIGHT*nl*leaves(P.xy)*smoothstep(-.05,.2,N.z+.3)); col+=sky(vec3(R.xy,abs(R.z)+.02),g)*fr*mix(.35,1.,wet)*shine*mix(ao,1.,.4)+SUNLIGHT*pow(max(dot(N,normalize(V+uSun)),0.),mix(40.,500.,wet))*shine*mix(.12,1.,wet); if(uKind<.5) col+=sky(vec3(R.xy,abs(R.z)+.02),.3)*.012;
  if(uKind>4.5) col+=a*(.41+smoothstep(.32,1.,dot(N,V))*.16)+vec3(.18,.215,.24)*pow(max(dot(N,normalize(V+uSun)),0.),10.);
  o=vec4(col,t*uSize); }`;

// a falling drop, seen for the last moment before it lands. aDrop: where it lands, how big it is, when
export const STREAK_V =
  `#version 300 es
precision highp float; layout(location=0) in vec4 aDrop; uniform float uTime, uPx, uFall; out float vA; out vec2 vQ; ` +
  EYE +
  `
void main(){ float dt=aDrop.w-uTime; vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vQ=q; vec3 w=vec3(aDrop.xy,-uFall*aDrop.y)+vec3(.035,.02,1.)*(max(dt,0.)*7.5+q.y*.15); vec4 a=seen(w); float k=a.w; vA=(dt>-.02&&dt<.42)?smoothstep(.42,.25,dt)*smoothstep(.25,.9,k):0.; a.x+=(q.x-.5)*max(.0024/(uTan*uAsp),1.3*uPx*k/uAsp)*2.; gl_Position=vA>0.?a:vec4(2,2,2,1); }`;
export const STREAK_F = `#version 300 es
precision highp float; in float vA; in vec2 vQ; uniform vec3 uTint; out vec4 o; void main(){ float x=vQ.x*2.-1.; o=vec4(uTint,vA*(1.-x*x)*sin(vQ.y*3.14)*.30); }`;

// where a drop lands: a crown of ten droplets that rise and fall back, and a puff of dust if the stone is still dry
export const CROWN_V =
  `#version 300 es
precision highp float; layout(location=0) in vec4 aDrop; uniform float uTime, uHigh, uDust, uFall; out float vA; flat out float vK; ` +
  EYE +
  `
void main(){ float age=uTime-aDrop.w, i=float(gl_VertexID), h=fract(sin(aDrop.x*91.7+i*12.9898)*43758.5453), a=i*.698+h*2.5+aDrop.y*9., big=aDrop.z/.020; vec3 w=vec3(aDrop.xy,.004-uFall*aDrop.y); vK=i; float size=.0016+.0042*h*h; vA=0.;
  if(i<9.){ float up=(.25+.85*fract(h*7.3))*sqrt(big), z=up*age-4.9*age*age; w+=vec3(cos(a),sin(a),0.)*(.006+age*(.10+.34*fract(h*3.7))); w.z+=max(z,0.); vA=(age>0.&&z>-.002)?1.:0.; } else { size=.016+age*.13; w.z+=.012+age*.05; vA=(age>0.&&age<.45)?uDust*.34*(1.-age/.45):0.; }
  vec4 p=seen(w); gl_Position=vA>0.?p:vec4(2,2,2,1); gl_PointSize=max(1.2,size*uHigh/(uTan*p.w)); }`;
export const CROWN_F = `#version 300 es
precision highp float; in float vA; flat in float vK; uniform vec3 uTint; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; o=vK<8.5?vec4(uTint*(.55+.6*smoothstep(.9,.1,length(q-vec2(-.3,-.35)))),vA*.85*(1.-d*d)):vec4(.62,.50,.36,vA*(1.-d)); }`;

// warm steam coming off the stone
export const STEAM_V =
  `#version 300 es
precision highp float; uniform float uTime, uFall; uniform vec4 uOver; out vec2 vQ; out float vA; flat out float vI; ` +
  EYE +
  `
void main(){ float i=float(gl_InstanceID), h=fract(sin(i*12.9898)*43758.5453), k=fract(sin(i*78.233)*12543.123), t=fract(uTime*(.10+.07*h)+k), a=i*2.39996, r=sqrt(fract(i*.6180339))*uOver.z; vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vec3 w=vec3(uOver.xy+vec2(cos(a),sin(a))*r+vec2(.25,.12)*t,.05+t*.9-uFall*uOver.y); float s=(.35+.75*t)*(.7+.6*h); w+=(uX*q.x+uY*q.y)*s; vQ=q; vI=i; vA=uOver.w*sin(t*3.14159)*(.6+.4*k); gl_Position=seen(w); }`;
export const STEAM_F = `#version 300 es
precision highp float; in vec2 vQ; in float vA; flat in float vI; uniform sampler2D uSheets; uniform float uTime; uniform vec3 uTint; out vec4 o; void main(){ float d=dot(vQ,vQ); if(d>1.) discard; float n=textureLod(uSheets,vQ*.13+vI*.37+vec2(0,-uTime*.02),2.).a, m=textureLod(uSheets,vQ*.31+vI*.17-vec2(uTime*.015,uTime*.03),1.5).a; o=vec4(uTint,vA*(1.-d)*(1.-d)*smoothstep(.34,.72,n*.6+m*.4)); }`;
