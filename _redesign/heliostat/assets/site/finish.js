/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Light on silvered glass, the gold bevel and the powder-coated frame.
// The same instanced geometry carries the coloured lenses, sunbeams and flares.
export const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float cut;
layout(location=3) in vec4 right;
layout(location=4) in vec4 up;
layout(location=5) in vec4 front;
layout(location=6) in vec4 dye;
layout(location=7) in float power;
uniform vec3 lens;
out vec3 N;
out vec3 site;
out vec3 local;
flat out vec3 enamel;
flat out int mode;
flat out int surface;
flat out float strength;
void main() {
  mat3 B=mat3(right.xyz,up.xyz,front.xyz);
  vec3 scale=vec3(dot(B[0],B[0]),dot(B[1],B[1]),dot(B[2],B[2]));
  N=normalize(B*(normal/scale));
  site=B*position+vec3(right.w,up.w,front.w);
  float depth=site.z/lens.z;
  gl_Position=vec4(site.xy*lens.xy,-depth,1.-depth);
  local=position;
  mode=int(dye.w);
  surface=int(cut);
  enamel=dye.rgb;
  strength=power;
}`;

export const fragment = `#version 300 es
precision highp float;
in vec3 N;
in vec3 site;
in vec3 local;
flat in vec3 enamel;
flat in int mode;
flat in int surface;
flat in float strength;
uniform vec3 lens;
uniform vec4 sun;
uniform vec3 daylight;
out vec4 pixel;
const vec3 ochre=vec3(1.,.55,.205);
const vec3 peach=vec3(1.,.776,.45);
const vec3 zenith=vec3(.075,.214,.412);
const vec3 shale=vec3(.04,.093,.18);

float sq(float x) {return x*x;}
float shine(float x,float w) {return w/(w+sq(x));}

vec3 metal(vec3 r, float u, float v) {
  float h=.4*r.y+.6*v+.17*r.x;
  vec3 warm=mix(vec3(.69,.265,.095),vec3(1.,.87,.62),smoothstep(-.44,.04,h));
  vec3 reflected=mix(warm,vec3(.86,.97,1.),smoothstep(.07,.18,h));
  reflected=mix(reflected,vec3(.285,.65,.88),smoothstep(.21,.74,h));
  reflected+=vec3(.17,.13,.11)*shine(u-v*.37-.27,.005);
  return reflected;
}
vec3 mirror(vec3 r,vec3 V) {
  float h=r.y+(site.x/lens.z)*.23+.53*local.y+.23*local.x;
  vec3 land=mix(shale,vec3(.76,.27,.135),smoothstep(-.81,-.14,h));
  vec3 sky=mix(vec3(.995,.548,.279),vec3(.32,.776,.947),smoothstep(.12,.44,h));
  sky=mix(sky,zenith,smoothstep(.46,1.,h));
  sky+=shine(h-.09,.0033)*peach*.9;
  sky+=shine(.6*r.x+.28*h-.21,.003)*vec3(.27,.25,.24);
  float edge=h-.083*sin(12.*r.x)-.055*sin(23.*r.x)-.01;
  vec3 c=mix(land,sky,smoothstep(-.012,.012,edge));
  c+=shine(edge-.004,.00021)*.38*peach;
  c+=pow(max(0.,dot(r,normalize(vec3(.56,.26,.78)))),64.)*vec3(1.,.79,.5);
  c+=shine(.63*local.x+.24*local.y-.21,.00061)*.14;
  return mix(c,peach,.16*(1.-V.z));
}
void main() {
  if(mode==11) {
    float shade=1.-smoothstep(.16,1.,length(local.xy)*2.);
    pixel=vec4(enamel,1.)*shade*strength;
    return;
  }
  if(mode>=7) {
    vec2 q=2.*local.xy;
    float a=0.;
    if(mode==7) {
      float d=dot(q,q);
      a=.42*max(0.,1.-d)/(1.+d*9.)+1.7*max(0.,1.-d*68.);
      a+=max(0.,1.-abs(q.x))*shine(q.y,.00014)*1.14;
      a+=max(0.,1.-abs(q.y)*2.)*shine(q.x,.00042)*.91;
    } else if(mode==8) {
      a=(.18*max(0.,1.-q.y*q.y)+.81*shine(q.y,.003))*(1.-smoothstep(.52,1.,abs(q.x)));
    } else if(mode==9) {
      a=max(0.,1.-dot(q,q));
      a=a*a;
    } else {
      a=1.-smoothstep(.86,1.,length(q));
    }
    pixel=vec4(enamel*a*strength,0.);
    return;
  }
  vec3 n=normalize(N);
  vec3 eye=normalize(vec3(0.,0.,lens.z)-site);
  vec3 L=normalize(vec3(sun.x*lens.x+.3,.83,.32));
  vec3 r=reflect(-eye,n);
  float diffuse=dot(n,L);
  float rim=pow(max(0.,1.-abs(dot(n,eye))),3.);
  float f=pow(max(0.,dot(r,L)),33.);
  vec3 base=enamel*(vec3(.58,.623,.714)+.22*n.y+max(0.,diffuse)*vec3(.61,.48,.33));
  base+=rim*mix(vec3(.3,.58,.76),peach,max(0.,diffuse))*.62;
  base+=f*peach*.6;
  if(mode==1){
    if(surface==1) {
      vec3 gold=metal(r,local.x,local.y);
      base=gold*enamel+(strength-.98)*vec3(1.,.81,.65);
      float groove=abs(fract((local.y-.21*local.x)*4.4+.31)-.5);
      base-=.068*(1.-smoothstep(.004,.031,groove));
      base+=.25*shine(local.x+local.y*.53-.084,.00084);
      base+=.05*shine(local.x+local.y*.53-.16,.00012);
      base+=.17*shine(local.x-local.y*.36-.32-.2*sin(sun.w*.58),.0028);
    } else if(surface==2) {
      base=mix(vec3(.42,.2,.15),vec3(1.22,1.,.71),.38+.66*n.y+.19*n.x)+.53*f;
    } else {
      base=mix(shale,vec3(.844,.409,.168),.35+.43*n.y+.26*n.x)+peach*shine(local.z+.071,.00016)*.43;
    }
  } else if(mode==2){
    base=enamel*strength;
  } else if(mode==3){
    base=surface==1?mirror(r,eye)*enamel:base*vec3(.289,.282,.39);
    base+=f*peach;
  } else if(mode==4){
    base=base*.29+metal(r,r.x,r.y)*enamel*.85+f*.7;
  } else if(mode==5){
    base=mix(enamel,vec3(.045,.284,.365),max(0.,n.y*.55+.04));
    base+=f*.6+rim*.32;
  } else if(mode==6){
    base=mix(enamel,base,.4)+.16*rim;
  }
  if(mode!=2)base*=daylight;
  pixel=vec4(base,1.);
}`;
