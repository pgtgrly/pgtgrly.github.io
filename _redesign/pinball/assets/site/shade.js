/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How everything on the table takes the light: the painted wood under its varnish, chrome, rubber, glass, lit plastic.
import { FIELD } from './art.js';
import { BOMB } from './table.js';

export const num = (v) => (Number.isInteger(v) ? v + '.' : String(v));
export const LEVELS = 6; // storeys of the light that hangs over the table
export const STOREY = 0.7;
export const LAMPS = 48;

export const COMMON = `
const vec4 FIELD=vec4(${num(FIELD.x)},${num(FIELD.z)},${num(FIELD.w)},${num(FIELD.h)});
const vec3 DISC=vec3(${num(BOMB.x)},${num(BOMB.z)},${num(BOMB.disc)});
vec2 onField(vec2 p){ return (p-FIELD.xy)/FIELD.zw; }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }
`;

// the room around the machine: dark, a window on the left with the last light in it, one lamp far up
const ROOM = `
float pane(vec3 d,vec3 w,vec3 r,vec3 u,vec2 h,float s,float bars){
  float f=dot(d,w); if(f<=.02) return 0.; vec2 q=vec2(dot(d,r),dot(d,u))/f; vec2 a=smoothstep(h+s,h-s,abs(q));
  float b=1.-bars*(1.-smoothstep(.0,.35,s))*max(smoothstep(.09,.05,abs(q.x)/h.x),max(smoothstep(.07,.04,abs(q.y/h.y-.33)),smoothstep(.07,.04,abs(q.y/h.y+.33))));
  return a.x*a.y*b; }
vec3 room(vec3 d,float rough){
  float s=.02+rough*.7;
  vec3 c=mix(vec3(.012,.0085,.0065),vec3(.040,.029,.021),smoothstep(-.5,1.,d.y));
  c+=vec3(.55,.74,1.)*1.5*pane(d,vec3(-.800,.520,-.300),vec3(.351,0.,-.936),vec3(.487,.854,.183),vec2(.42,.52),s,1.);
  c+=vec3(1.,.80,.56)*2.4*pane(d,vec3(.268,.894,.358),vec3(.958,-.287,0.),vec3(-.103,-.343,.934),vec2(.26,.09),s,0.);
  c+=vec3(1.,.55,.22)*.5*pane(d,vec3(.62,.25,-.743),vec3(.768,0.,.641),vec3(-.160,.968,.192),vec2(.10,.16),s,0.);
  // a roof window: the varnish and the ball show its panes
  c+=vec3(.62,.78,1.)*2.3*pane(d,vec3(-.302,.690,-.658),vec3(.909,0.,-.417),vec3(.288,.725,.628),vec2(.075,.11),s*.35,1.);
  return c; }
`;

// ---- the painted wood
export const FLOOR = `
uniform sampler2D inkA,inkB,inkC,lampIds,lightMap;
uniform vec4 lamp[${LAMPS}]; uniform vec4 lampTint[${LAMPS}];
uniform vec4 pop[3]; uniform vec3 popTint[3]; // the bumpers' lamps: x, z, level, size
uniform vec4 ball,more[2]; uniform vec4 near[6]; // the ball, and the lamps closest to it
uniform float strings,dusk,disc; uniform vec4 beam,beamWay; // a search light: where, how wide, how bright; and which way it falls
const vec3 INK[9]=vec3[9](vec3(.010,.022,.075),vec3(.018,.190,.195),vec3(.760,.350,.035),vec3(.730,.110,.012),vec3(.420,.020,.012),vec3(.830,.690,.430),vec3(.010,.008,.007),vec3(0.),vec3(.900,.830,.640));
vec4 cubic(float v){ vec4 n=vec4(1.,2.,3.,4.)-v,s=n*n*n; float x=s.x,y=s.y-4.*s.x,z=s.z-4.*s.y+6.*s.x; return vec4(x,y,z,6.-x-y-z)/6.; }
vec3 soft(sampler2D t,vec2 uv,vec2 size){ vec2 p=uv*size-.5,f=fract(p); p-=f; vec4 a=cubic(f.x),b=cubic(f.y); vec4 c=p.xxyy+vec2(-.5,1.5).xyxy,s=vec4(a.xz+a.yw,b.xz+b.yw),o=(c+vec4(a.yw,b.yw)/s)/size.xxyy; float x=s.x/(s.x+s.y),y=s.z/(s.z+s.w);
  return mix(mix(textureLod(t,o.yw,0.).rgb,textureLod(t,o.xw,0.).rgb,x),mix(textureLod(t,o.yz,0.).rgb,textureLod(t,o.xz,0.).rgb,x),y); }
// near by, the edge of an ink stays an edge
vec3 ink(sampler2D t,vec2 uv,vec2 size,float dots){ vec3 far=texture(t,uv).rgb; if(dots>.95) return far; float w=clamp(dots*.55,.03,.5); return mix(smoothstep(.5-w,.5+w,soft(t,uv,size)),far,smoothstep(.75,.95,dots)); }
vec3 maple(vec2 p,out float grain){
  float warp=fbm(vec2(p.x*.55,p.y*.10)+3.7)*2.4, rings=.5+.5*sin((p.x*1.35+warp*2.6)*6.2831);
  float fine=noise(vec2(p.x*46.,p.y*1.15)), pores=noise(vec2(p.x*150.+warp*3.,p.y*2.6));
  grain=rings*.5+fine*.32+pores*.18;
  vec3 c=mix(vec3(.560,.300,.110),vec3(.740,.470,.215),grain); c*=.90+.18*fbm(p*vec2(.8,.25)+9.); return c; }
// what lies at p: its colour, how much it glows, and how much of it is plastic
void paint(vec2 p,out vec3 base,out vec3 glow,out float plastic,bool fine){
  vec2 uv=onField(p),size=vec2(textureSize(inkA,0)); float dots=fine?length(fwidth(uv*size))*.7071:9., grain;
  vec3 a=ink(inkA,uv,size,dots),b=ink(inkB,uv,size,dots),c=ink(inkC,uv,size,dots);
  base=maple(p,grain);
  // the paint is worn where balls have come down for years
  float worn=0.;
  if(fine){ float r=exp(-dot(p-vec2(-.7,13.2),p-vec2(-.7,13.2))*.05)+.7*exp(-dot((p-vec2(0.,-7.4))*vec2(.35,1.4),(p-vec2(0.,-7.4))*vec2(.35,1.4)));
    worn=smoothstep(.86,.98,fbm(p*vec2(7.,2.2)+2.)*.75+noise(p*vec2(40.,9.))*.25+r*.16); }
  float keep=1.-worn*.8, thin=.93+.10*grain;
  float amount[9]=float[9](a.r,a.g,a.b,b.r,b.g,b.b,c.r,0.,c.b);
  for(int i=0;i<9;i++) base=mix(base,INK[i]*thin,amount[i]*(i==6?1.:keep));
  base*=mix(vec3(1.),vec3(.96,.90,.78),.6); // varnish goes yellow
  plastic=c.g; glow=vec3(0.);
  if(plastic>.002){ int id=int(textureLod(lampIds,uv,0.).r*255./4.+.5)-1;
    if(id>=0){ vec4 l=lamp[id]; vec3 t=lampTint[id].rgb; float big=lampTint[id].a, two=step(.01,l.z);
      vec2 q1=p-l.xy,q2=p-l.xy-vec2(0.,l.z); float k=mix(2.1,1.,big), d1=length(q1)*k, d2=mix(9.,length(q2)*k,two); vec2 q=d1<d2?q1:q2; float d=min(d1,d2);
      float ribs=.80+.20*cos(atan(q.y,q.x)*30.)*smoothstep(.05,.35,d), rings=.93+.07*cos(d*46.);
      float hot=exp(-d1*d1*7.)+exp(-d2*d2*7.)*two, wide=exp(-d1*1.25)+exp(-d2*1.25)*two;
      vec3 deep=t*t, lit=mix(deep,t,.55)*wide*1.9*ribs*rings+mix(t,vec3(1.,.86,.60),.55)*hot*3.4*(.8+.2*ribs);
      vec3 cold=mix(t,vec3(.8),.25)*(.20+.16*ribs);
      base=mix(base,cold*mix(1.,.45,l.w),plastic); glow=lit*l.w*plastic*mix(vec3(1.),vec3(1.,.62,.34),1.-l.w); } }
  // the disc under the bomb is plastic too, with a ring of lamps below it
  float d=length(p-DISC.xy); if(d<DISC.z){ float ribs=.86+.14*cos(d*34.), way=atan(p.y-DISC.y,p.x-DISC.x), spots=.72+.28*cos(way*12.); glow+=base*disc*vec3(1.,.80,.60)*ribs*(1.1+1.5*spots*exp(-pow((d-DISC.z*.80)*2.2,2.)))*smoothstep(DISC.z,DISC.z-.03,d); } }
// one round thing in the way of one lamp
float past(vec3 p,vec3 l,vec4 b,float soften){ vec3 d=l-p; float t=clamp(dot(b.xyz-p,d)/dot(d,d),0.,1.), c=length(p+d*t-b.xyz); return smoothstep(b.w-soften*t*b.w-.02,b.w+soften*b.w*(.25+t),c); }
vec3 falling(vec2 p,out float sky){
  vec4 m=texture(lightMap,onField(p)); sky=m.a; vec3 at=vec3(p.x,0.,p.y), l=m.rgb*strings;
  // the ball stands in the light of the lamps around it
  float sum=.02,lost=0.; for(int i=0;i<6;i++){ vec3 d=near[i].xyz-at; float e=near[i].w*(near[i].y/pow(dot(d,d),1.5)+.22/(1.+dot(d,d))); sum+=e; lost+=e*(1.-past(at,near[i].xyz,ball,.55)); } l*=1.-.96*lost/sum;
  vec2 q=p-ball.xz; float s=dot(q,q)+ball.y*ball.y, under=1.-pow(ball.w*ball.w/s,1.)*ball.y/sqrt(s); sky*=clamp(under,0.,1.); float touch=1.-smoothstep(.05,.72,sqrt(dot(q,q))); sky*=1.-.6*touch;
  for(int i=0;i<2;i++){ vec2 e=p-more[i].xz; float t=dot(e,e)+more[i].y*more[i].y; float o=pow(.2809/t,1.); sky*=1.-.9*clamp(o,0.,1.); l*=1.-.8*clamp(o,0.,1.); }
  float most=.05,gone=0.; for(int i=0;i<3;i++){ float d=length(p-pop[i].xy); float e=pop[i].z*(smoothstep(.95,1.6,d)*13./(1.+pow(d,3.7))); float seen=past(at,vec3(pop[i].x,1.5,pop[i].y),ball,.45); most+=e; gone+=e*(1.-seen); l+=popTint[i]*e; } l*=(1.-.86*gone/most)*(1.-.88*touch);
  if(beam.w>.001){ vec2 q2=p-beam.xy; float along=dot(q2,beamWay.xy), over=dot(q2,vec2(-beamWay.y,beamWay.x)); float d=length(vec2(along/beamWay.z,over))/beam.z; l+=vec3(1.,.90,.70)*beam.w*(smoothstep(1.,.86,d)*(1.+.7*smoothstep(.9,.2,d))+.10*smoothstep(1.9,.9,d))*(1.-.95*touch); }
  l+=vec3(.52,.62,.78)*dusk*sky*(.45+.55*smoothstep(8.,-9.,p.x))*(.55+.45*smoothstep(12.,-14.,p.y)); return l; }
`;

// ---- light that hangs in the air over the table
export const AIR = `
uniform sampler2D airA,airB,floorSeen;
void air(vec3 p,out vec4 a,out vec3 way){ vec2 uv=clamp(onField(p.xz),.004,.996); float s=clamp(p.y/${num(STOREY)}-.15,0.,${num(LEVELS - 1)}),i=min(floor(s),${num(LEVELS - 2)}),f=s-i; vec2 k=vec2(1./${num(LEVELS)},1.);
  vec2 u=vec2((clamp(uv.x,.02,.98)+i)/${num(LEVELS)},uv.y),v=u+vec2(k.x,0.); a=mix(textureLod(airA,u,0.),textureLod(airA,v,0.),f); way=mix(textureLod(airB,u,0.).xyz,textureLod(airB,v,0.).xyz,f)/max(dot(a.rgb,vec3(.3,.6,.1)),1e-4); }
`;

export const BOARD = `
// the board at the far end: stripes that rise like a sun behind the lamps
vec3 boardPaint(vec2 p){ float r=length(p-vec2(0.,-3.2)); float b=floor((r-4.6)/.42);
  vec3 c=vec3(.010,.022,.075); if(b>=0.&&b<5.) c=b==0.?vec3(.83,.69,.43):b==1.?vec3(.73,.11,.012):b==2.?vec3(.76,.35,.035):b==3.?vec3(.83,.69,.43):vec3(.018,.19,.195);
  if(r<4.6) c=mix(vec3(.42,.02,.012),vec3(.73,.11,.012),step(.5,fract(atan(p.x,p.y+3.2)*6.2)));
  float f=fract((r-4.6)/.42); if(b>=0.&&b<6.) c*=smoothstep(0.,.07,min(f,1.-f+step(5.,b)));
  return c; }
`;

export { ROOM };
