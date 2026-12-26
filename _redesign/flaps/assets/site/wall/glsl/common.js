/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every shader of the wall knows: the grid, the way the sun falls, and the light of the hall.
export const BASE = `
precision highp float;
precision highp int;
precision highp sampler2DShadow;
precision highp sampler2DArray;
uniform vec4 uPg;
uniform vec2 uGrid, uSlope;
uniform float uCh, uTime;
uniform vec4 uSun;
uniform vec3 uEye;
uniform mat4 uVP;
float h1(float n) {
  return fract(sin(n*12.9898)*43758.5453);
}
vec2 along(vec3 p) {
  return p.xy+p.z*uSlope;
}
vec4 sunward(vec3 p) {
  vec2 s=(along(p)-uSun.xy)/uSun.zw;
  return vec4(s*2.-1.,-p.z*.03,1.);
}
`;
// the sun through tall windows, with people passing them; the lamps behind the wall; dust in the air
export const LIGHT = `
uniform sampler2DShadow uSh;
uniform sampler2D uNz;
uniform float uSunny, uFlash;
uniform vec4 uMan[3];
uniform vec2 uFl;
uniform vec4 uLamp[5];
float shade(vec3 p) {
  vec4 c=sunward(p);
  vec2 s=c.xy*.5+.5, t=1.1/vec2(textureSize(uSh,0));
  if(p.z<-2.&&(s.x<0.||s.y<0.||s.x>1.||s.y>1.)) return 0.;
  float z=c.z*.5+.5-.0012, a=0.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) a+=texture(uSh,vec3(s+vec2(i,j)*t,z));
  return a/9.;
}
float sash(float x,float w,float e) {
  x=abs(fract(x)-.5);
  return smoothstep(.5*w+e,.5*w-e,x);
}
float windows(vec3 p3) {
  vec2 p=along(p3);
  float H=uPg.y*uCh;
  vec2 q=vec2(p.x+(p.y-H)*.62-uTime*.035,p.y)/H;
  float per=.62, k=fract(q.x/per+.18), y=q.y;
  float in1=smoothstep(.0,.02,k-.12)*smoothstep(.0,.02,.88-k);
  float ar=(k-.5)/.38;
  float top=1.06-.20*ar*ar;
  float v=in1*smoothstep(.0,.03,top-y)*smoothstep(-.12,-.05,y);
  float mull=1.-.85*sash((k-.12)/.2533+.5,.075,.035);
  float tran=1.-.85*sash(y/.235+.5,.05,.022);
  return v*mull*tran;
}
float seg(vec2 p,vec2 a,vec2 b,float r) {
  p-=a;
  b-=a;
  return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.))-r;
}
// travellers walking past the windows: one with a case, one in a hat and long coat, one small and quick
float people(vec3 p3) {
  vec2 p=along(p3);
  float H=uPg.y*uCh, s=1.;
  for(int i=0;i<3;i++) {
    vec4 m=uMan[i];
    if(m.z<=0.) continue;
    vec2 q=vec2(p.x-m.x+p.y*.30,p.y)/(H*m.z);
    if(abs(q.x)>.6||q.y>1.1) continue;
    float w=i==1?-1.:1., g=sin(m.w), f=cos(m.w);
    q.x*=w;
    q.y-=abs(f)*.012;
    float d=length((q-vec2(.035,.90))*vec2(1.08,.92))-.062;
    d=min(d,seg(q,vec2(.0,.76),vec2(-.01,.48),.088));
    d=min(d,seg(q,vec2(.0,.46),vec2(.075*g,.24),.044));
    d=min(d,seg(q,vec2(.075*g,.24),vec2(.15*g-.05*max(0.,f),.03),.030));
    d=min(d,seg(q,vec2(.0,.46),vec2(-.075*g,.24),.044));
    d=min(d,seg(q,vec2(-.075*g,.24),vec2(-.15*g-.05*max(0.,-f),.03),.030));
    d=min(d,seg(q,vec2(.0,.74),vec2(-.11*g,.50),.028));
    if(i==0) {
      d=min(d,seg(q,vec2(.0,.74),vec2(.09,.47),.028));
      vec2 c=abs(q-vec2(.11,.345))-vec2(.105,.075);
      d=min(d,length(max(c,0.))+min(max(c.x,c.y),0.)-.012);
    } else if(i==1) {
      d=min(d,seg(q,vec2(-.075,.955),vec2(.135,.955),.012));
      d=min(d,seg(q,vec2(.0,.985),vec2(.06,.985),.044));
      d=min(d,max(abs(q.x+.01)-.10-(.55-q.y)*.16,abs(q.y-.46)-.16));
    } else d=min(d,seg(q,vec2(-.10,.74),vec2(-.10,.58),.07));
    s*=1.-.86*smoothstep(.014,-.010,d);
  }
  return s;
}
vec3 lamps(vec3 p,vec3 N) {
  vec3 c=vec3(0.);
  for(int i=0;i<5;i++) {
    vec3 d=uLamp[i].xyz-p;
    float r=dot(d,d);
    c+=vec3(1.5,.86,.40)*uLamp[i].w*(.25+.75*max(0.,dot(N,d)*inversesqrt(r)))/(1.+r*.034);
  }
  return c;
}
vec3 lit(vec3 base,vec3 N,vec3 p,float ao,float gloss,float thin) {
  vec3 S=normalize(vec3(-uSlope.x,-uSlope.y,1.));
  vec3 V=normalize(uEye-p);
  float in0=smoothstep(-1.2,-2.6,p.z), sh=shade(p), w=people(p), g=windows(p)*w*uSunny;
  float nl=max(dot(N,S),0.)+thin*max(dot(-N,S),0.);
  vec3 sun=vec3(1.52,1.17,.80)*nl*sh*g*1.12;
  vec3 amb=mix(vec3(.42,.38,.45),vec3(.76,.83,.95),clamp(N.y*.55+N.z*.35+.35,0.,1.))*(.92+.22*p.y/(uPg.y*uCh))*ao*mix(.70,1.,w);
  amb=mix(amb,vec3(.055,.065,.095)*ao,in0);
  vec3 H2=normalize(S+V);
  float sp=pow(max(dot(N,H2),0.),38.)*gloss*sh*g;
  vec3 R=reflect(-V,N);
  float env=smoothstep(.15,.75,R.y+.55)*(.5+.5*sin(R.x*9.+p.x*.05));
  vec3 c=base*(amb+sun)+vec3(1.,.9,.75)*sp*.42+vec3(.75,.85,1.)*env*gloss*.028*ao*(1.-in0);
  if(p.z<.2) c+=base*lamps(p,N)*ao*smoothstep(.2,-1.2,p.z);
  c+=base*vec3(3.,1.5,.6)*uFlash*exp(-length(p.xy-uFl)*.055);
  return c;
}
vec3 film(vec3 c) {
  c=c*(1.+c*.12)/(1.+c*.42);
  return pow(clamp(c*1.13,0.,1.),vec3(1./2.2));
}
vec3 air(vec3 c,vec3 p) {
  float d=length(p-uEye);
  return mix(c,mix(vec3(.030,.034,.050),vec3(.62,.44,.33),smoothstep(-6.,30.,p.z)*.35),1.-exp(-max(0.,d-60.)*.0035));
}
`;
