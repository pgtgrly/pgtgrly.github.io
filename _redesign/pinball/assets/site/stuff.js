/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The solid pieces: one vertex program that moves the parts, and one fragment program that knows every material.
import { PARTS } from './parts.js';
import { AIR, BOARD, COMMON, FLOOR, ROOM, num } from './shade.js';
import { FAR, NEAR, REELS, WIDE } from './table.js';

export const SOLID_V = `
layout(location=0) in vec3 pos; layout(location=1) in vec3 nor; layout(location=2) in vec2 tex; layout(location=3) in uvec4 what;
uniform mat4 eyes; uniform mat4 parts[${PARTS}];
out vec3 P,N,O; out vec2 T; flat out uvec4 W;
void main(){ mat4 m=parts[what.y]; vec4 p=m*vec4(pos,1.); P=p.xyz; N=mat3(m)*nor; O=pos; T=tex; W=what; gl_Position=eyes*p; }`;

// what a ray sees that leaves P in direction R: the painted wood, the board at the far end, or the room
const SEEN = `
uniform vec3 eye; uniform float domes,far; // far: 1 when the picture keeps how far everything is, for the lens
vec3 seen(vec3 P,vec3 R,float rough){
  vec3 c=room(R,rough);
  if(R.z<-.02){ float t=(P.z+21.42)/-R.z; vec3 h=P+R*t; if(h.y>0.&&h.y<4.6&&abs(h.x)<10.1){ vec3 b=boardPaint(h.xy); float l=0.; for(int i=-2;i<=2;i++){ vec2 q=h.xy-vec2(float(i)*3.2,2.5); l+=1./(1.+dot(q,q)*1.6); if(length(q)<.46) b+=vec3(1.,.45,.12)*2.*(1.-rough); } c=b*(l*domes*1.4+.05); } }
  if(R.y<0.){ float t=P.y/-R.y; vec2 h=P.xz+R.xz*t; float in1=smoothstep(10.3,10.,abs(h.x))*smoothstep(21.2,20.9,abs(h.y)); vec3 f=textureLod(floorSeen,onField(h),clamp(log2(1.+t*(rough*3.+.02)*18.),0.,7.)).rgb; vec2 q=h-ball.xz; float s=dot(q,q)+ball.y*ball.y; f*=1.-.8*pow(ball.w*ball.w/s,1.5); c=mix(vec3(.02,.012,.008),f,in1); }
  return c; }
float fres(float c,float f0){ return f0+(1.-f0)*pow(clamp(1.-c,0.,1.),5.); }
`;

export const SOLID_F = `
in vec3 P,N,O; in vec2 T; flat in uvec4 W; out vec4 colour;
${COMMON}${ROOM}${FLOOR}${AIR}${BOARD}${SEEN}
uniform vec3 popLevel; uniform float crack,spark,eyes2,lanternLit,token; uniform float rampsAt; uniform float cityLit[8]; uniform sampler2D prints,backGlass; uniform float glassLit,focusAt;
const vec3 TOY[8]=vec3[8](vec3(.84,.16,.012),vec3(.020,.035,.14),vec3(.80,.72,.56),vec3(.008,.008,.010),vec3(1.),vec3(.016,.34,.34),vec3(.80,.40,.030),vec3(.56,.030,.016));
const vec3 WARM=vec3(1.,.66,.36);
vec3 mixed(vec3 n,vec4 a,vec3 way){ float d=dot(n,way); return a.rgb*max(0.,.42+.62*d); }
float grainy(vec3 p){ return noise(p.xz*9.)*.5+noise(p.xy*23.+p.z)*.5; }
vec3 stripes(vec2 p){ float s=(p.x*.55+p.y*.83)/.52, i=mod(floor(s),5.), f=fract(s), w=clamp(fwidth(s),.002,.4);
  vec3 c=i<1.?INK[5]:i<2.?INK[3]:i<3.?INK[2]:i<4.?INK[5]:INK[1]; return c*smoothstep(0.,w,min(f,1.-f)-.035+w*.5); }
// the hat of a bumper, printed in rings, with a star
vec3 hat(vec2 p,float k,out float through){ float r=length(p),a=atan(p.y,p.x),w=fwidth(r)+.002; vec3 main=k<.5?vec3(.62,.030,.018):k<1.5?vec3(.78,.150,.015):vec3(.018,.24,.25);
  float ray=abs(fract(a/6.28318*10.+.5)-.5)*2., edge=mix(.42,1.16,pow(1.-ray,.85)); float st=smoothstep(w,-w,r-edge);
  vec3 c=mix(main,vec3(.86,.72,.45),st); c=mix(c,INK[6],smoothstep(w,-w,abs(r-edge)-.022));
  c=mix(c,main,smoothstep(w,-w,r-.40)); c=mix(c,INK[6],smoothstep(w,-w,abs(r-.40)-.022)); c=mix(c,INK[2],smoothstep(w,-w,r-.20));
  c=mix(c,vec3(.86,.72,.45),smoothstep(-w,w,r-1.24)); c=mix(c,INK[6],smoothstep(w,-w,abs(r-1.24)-.02));
  through=mix(1.,.05,step(max(max(c.r,c.g),c.b),.03)); return c; }
void main(){
  int m=int(W.x); vec3 n=normalize(N), v=normalize(eye-P); if(dot(n,v)<0.) n=-n; float nv=clamp(dot(n,v),0.,1.); vec3 r=reflect(-v,n);
  vec4 a; vec3 way; air(P,a,way); a.rgb*=strings; float sky=a.a;
  vec3 l=mixed(n,a,way);
  vec3 pops=vec3(0.); for(int i=0;i<3;i++){ vec3 d=vec3(pop[i].x,1.45,pop[i].y)-P; float q=dot(d,d); float own=step(q,3.4); pops+=popTint[i]*pop[i].z*1.7*(1.-own)*max(0.,.35+.65*dot(n,d)/sqrt(q))/(.6+q); }
  l+=pops;
  vec3 up=textureLod(floorSeen,onField(P.xz+n.xz*.5),4.6).rgb*(.5-.5*n.y)*exp(-P.y*.45); l+=up*1.1;
  vec3 room0=vec3(.52,.62,.78)*dusk*sky*(.55+.45*n.y)+vec3(.55,.74,1.)*dusk*1.1*sky*max(0.,dot(n,normalize(vec3(-.8,.52,-.3)))); l+=room0;
  vec3 c=vec3(1.,0.,1.); float dirt=grainy(P); float bend=min(.6,length(fwidth(n))*.55);
  float hot=pow(max(dot(r,normalize(way+1e-4)),0.),60.)*length(way);
  if(m==0){ c=seen(P,r,.03+.05*dirt+bend)*vec3(.80,.79,.77)+a.rgb*hot*3.+a.rgb*.05; c*=mix(.55,1.,sky*.6+.4); }
  else if(m==1){ bool level=n.y>.8&&P.y>2.; vec2 along=abs(P.x)>11.1?P.xz:P.zx; float fine=1.-smoothstep(.25,1.1,max(fwidth(along.x)*46.,fwidth(along.y)*.9)); float br=level?.5+fine*(noise(vec2(along.x*46.,along.y*.35))-.5):noise(vec2(P.y*60.,atan(P.x,P.z)*4.)); if(level){ vec2 k=abs(P.x)>11.1?vec2(1.,0.):vec2(0.,1.); r=normalize(r+vec3(k.x,0.,k.y)*(br-.5)*.12+vec3(0.,0.,.05*sin(along.y*.7))); } c=(seen(P,r,.035+.05*br+bend)*.78+a.rgb*pow(max(dot(r,normalize(way+1e-4)),0.),20.)*.8+l*.05)*vec3(.86,.85,.83)*(.88+.24*br);
    // the bars round the table: warm where the lamps and the painted glass shine on them
    if(level){ float side=abs(P.x)-${num((WIDE + 0.68).toFixed(2))}, inner=side>-.1?side:max(P.z-${num((NEAR + 1.1).toFixed(2))},0.); c=c*.62+vec3(1.,.50,.20)*(strings*.13*exp(-inner*3.2)+glassLit*.20*exp(-(P.z+${num(-FAR)})*.11))*(.7+.6*br); } }
  else if(m==2){ float g=fbm(vec2((P.x+P.y)*7.,P.z*.45))*.7+noise(vec2((P.x+P.y)*60.,P.z*1.3))*.3; c=mix(vec3(.050,.018,.007),vec3(.200,.080,.030),g)*(l+.02)+seen(P,r,.18)*fres(nv,.045)*.8; }
  else if(m==3){ float g=fbm(vec2(P.x*9.+P.y*5.,P.z*.5)); c=mix(vec3(.44,.22,.08),vec3(.66,.40,.18),g)*l+seen(P,r,.16)*fres(nv,.04); }
  else if(m==4){ vec3 b=mix(vec3(.70,.65,.55),vec3(.40,.35,.28),smoothstep(.55,.9,dirt)*.6); c=b*(l*1.05+mixed(-n,a,way)*.12)+seen(P,r,.5)*fres(nv,.03)*.6; }
  else if(m==5){ c=vec3(.02)*l+seen(P,r,.45)*fres(nv,.04)*.7; }
  else if(m==6){ c=vec3(.80,.76,.66)*l+seen(P,r,.06)*fres(nv,.045); }
  else if(m==7||m==8||m==9){ vec3 t=m==7?vec3(.80,.035,.020):m==8?vec3(.95,.42,.04):vec3(.05,.50,.22); vec3 inner=(a.rgb*.62+mixed(-n,a,way)*.9+up*1.3+room0*.7); float rim=pow(1.-nv,1.6); c=t*inner*(1.05+.8*rim)+t*t*inner*.8+seen(P,r,.04)*fres(nv,.05)+a.rgb*hot*1.6; }
  else if(m==10){ vec3 s=stripes(P.xz); bool top=abs(n.y)>.9; vec4 b; vec3 bw; air(vec3(P.x,.75,P.z),b,bw); vec3 under=b.rgb*strings;
    if(top){ c=n.y>0.?s*(l*.55+min(under,vec3(5.))*.62):vec3(.62,.58,.50)*(l+under*.3); c+=seen(P,r,.02)*fres(nv,.05); }
    else c=mix(vec3(.75,.80,.72),vec3(1.,.8,.5),.5)*(under*.50+l*.45)+seen(P,r,.05)*.25; }
  else if(m==11){ float core=pow(nv,2.5); c=vec3(1.,.60,.24)*(1.6+9.*core)*strings+vec3(1.,.88,.62)*22.*pow(nv,14.)*strings+seen(P,r,.02)*fres(nv,.05); }
  else if(m==12){ c=vec3(.62,.40,.16)*(seen(P,r,.2)*.8+l*.3); }
  else if(m==13){ int k=int(W.z); float th; float lit=popLevel[k]; vec3 h=hat(T,float(k),th); float rr=length(T); float topside=step(1.7,O.y); if(topside<.5||rr>1.44){ h=vec3(.86,.72,.45); th=1.; }
    vec3 gl=h*(.16+1.9*exp(-rr*rr*1.5))*lit*1.5*th*vec3(1.,.80,.52); gl+=h*h*lit*.5*th; if(topside<.5) gl=vec3(.95,.60,.27)*lit*mix(1.7,.28,smoothstep(1.54,1.95,O.y)); float seam=topside<.5?smoothstep(.012,.004,abs(O.y-1.76)):0.; c=(h*l*.85+gl)*(1.-.35*seam)*(.93+.12*dirt)+seen(P,r,.02+.03*dirt)*fres(nv,.06)*1.6; }
  else if(m==14){ c=vec3(.80,.77,.70)*(l+vec3(1.,.70,.40)*popLevel[int(W.z)]*(.35+1.1*smoothstep(1.3,.55,length(T)))*max(0.,n.y))+seen(P,r,.10)*fres(nv,.045); }
  else if(m==15){ float lit=popLevel[int(W.z)]; c=vec3(.88,.80,.66)*l*.8+vec3(1.,.62,.30)*lit*2.6*(.55+.6*nv)*(.25+smoothstep(.2,1.35,P.y))+seen(P,r,.12)*fres(nv,.05); }
  else if(m==16){ c=vec3(.012,.012,.014)*l+seen(P,r,.12)*fres(nv,.05); }
  else if(m==17){ c=vec3(.50,.028,.016)*(l+mixed(-n,a,way)*.1)+seen(P,r,.45)*fres(nv,.03)*.7; }
  else if(m==18){ vec3 b=boardPaint(P.xy); float s=0.; for(int i=-2;i<=2;i++){ vec2 q=P.xy-vec2(float(i)*3.2,2.5); s+=1./(1.+dot(q,q)*1.6); } c=b*(s*domes*1.4*vec3(1.,.7,.42)+l*.6)+seen(P,r,.05)*fres(nv,.045)*step(.5,abs(n.z)); }
  else if(m==19){ vec2 q=vec2(fract((P.z-1.58)/1.24)-.5,P.y-.62); float d=length(q*vec2(1.24,1.)); vec3 b=mix(INK[5],INK[3],smoothstep(.40,.385,d)); b=mix(b,INK[5],smoothstep(.27,.255,d)); b=mix(b,INK[4],smoothstep(.14,.125,d)); c=b*l+seen(P,r,.08)*fres(nv,.045); }
  else if(m==28){
    vec2 uv=(vec2((token-1.)*256.+128.,498.)+T*vec2(99.,126.))/vec2(2048.,1024.);
    vec3 enamel=pow(texture(prints,uv).rgb,vec3(2.2));
    float ring=smoothstep(.90,1.04,length(T));
    vec3 bulb=vec3(1.,.72,.27)*(.46+.35*crack+ring*.44);
    c=enamel*(l*.59+bulb)+seen(P,r,.04)*fres(nv,.065)*.92;
  }
  else if(m==21){ // black enamel, cracked, with something hot inside
    float zig=0.; vec2 w=O.xy/1.28; float along=w.y; zig=.10*sin(along*9.)+.13*(abs(fract(along*2.3+.2)-.5)*4.-1.); float d=abs(w.x-.12-zig*.8); float d2=abs((w.y-.12)-(w.x-.16)*-.55-.06*sin(w.x*17.)); float front=step(0.,O.z)*smoothstep(1.02,.80,length(w));
    float line=smoothstep(.050,.012,d*mix(1.,2.2,smoothstep(.1,.8,abs(along))))*step(abs(along),.82)+smoothstep(.038,.010,d2)*step(.14,w.x)*step(w.x,.62); line=min(1.,line)*front;
    float glow=smoothstep(.34,.0,min(d,d2+step(w.x,.14)+step(.62,w.x)))*front*step(abs(along),.95);
    c=vec3(.010,.010,.012)*l*(1.-line)+seen(P,r,.035+.03*dirt)*fres(nv,.055)*1.5*(1.-line)+vec3(1.,.30,.05)*crack*(line*7.+glow*glow*.35)+vec3(.03,.012,.006)*line; }
  else if(m==22){ int k=int(W.z); vec3 t=TOY[k];
    if(k==4) c=vec3(1.,.86,.58)*(.35+eyes2*2.6)*(.5+.5*nv);
    else { // two halves of moulded plastic, glued: light comes through the thin edges, and the seam stands up a little
      float seam=T.y>1.5?abs(T.x):9., crest=smoothstep(.012,.0,seam), foot=smoothstep(.040,.020,seam)-crest; float rim=pow(1.-nv,2.4), inside=k==3?.0:1.;
      float smear=.90+.16*noise(O.xy*7.+O.z*5.); vec3 through=a.rgb*.55+mixed(-n,a,way)*.8+up*1.2+room0*.6;
      c=t*smear*(l*(1.-.30*foot)+mixed(-n,a,way)*.12)+(t*1.25+t*t*.6)*through*rim*inside+l*crest*(t*.4+.05)+seen(P,r,k==3?.02:.075)*fres(nv,.05)*(k==3?1.3:1.)+a.rgb*hot*.7; } }
  else if(m==23&&int(W.z)>2&&int(W.z)<8){ // a ramp: pale plastic with arrow heads in it, lit from under it
    int k=int(W.z)-3; float x=O.x-(3.6+1.6*float(k)), s=(O.z+abs(x)*.75)/.62; float f=fract(s), w=clamp(fwidth(s),.002,.3); vec3 t=k==0?INK[4]:k==1?INK[2]:INK[1]; float on=smoothstep(.5-w,.5+w,abs(f-.5)*2.)*smoothstep(.62,.60,abs(x))*step(2.5,O.z);
    vec3 pic=mix(vec3(.80,.72,.55),t,on); float chase=.55+.45*cos((O.z+rampsAt*2.)*3.4); vec3 behind=vec3(1.,.72,.42)*cityLit[k]*(.22+.55*chase*smoothstep(1.6,2.6,O.z)); c=pic*(l*.9+behind)+pic*pic*behind*.9+seen(P,r,.05)*fres(nv,.05); }
  else if(m==23&&int(W.z)>15){ vec2 q=vec2(T.x/4.6+.5,1.+T.y/1.73); vec3 pic=pow(texture(prints,(vec2(8.+float(int(W.z)-16)*520.,842.)+q*vec2(484.,174.))/vec2(2048.,1024.)).rgb,vec3(2.2)); c=pic*l+seen(P,r,.2)*fres(nv,.04)*.6; }
  else if(m==25){ // painted glass: lamps behind the paint, a mirror where there is none
    vec2 q=vec2(P.x/20.4+.5,1.-(P.y-6.6)/14.6); vec4 t=texture(backGlass,q); vec3 pic=pow(t.rgb,vec3(2.2)); vec2 g=q*vec2(6.,4.); vec2 f=fract(g)-.5; float bulbs=.40+(1.05+.45*sin(dot(floor(g),vec2(12.9,78.2))))*exp(-dot(f,f)*9.);
    // the silver takes a slanting shine from the windows, which slides as you move
    float slant=r.x*1.25+r.y+(q.x-.5)*.5; vec3 shine=vec3(.42,.52,.68)*(exp(-pow((slant+.42)/.10,2.))+.55*exp(-pow((slant+.12)/.035,2.)));
    c=mix(seen(P,r,.012)*1.5+shine+vec3(.016,.018,.022),pic*(l*.3+vec3(1.,.74,.46)*glassLit*bulbs*1.7)+(seen(P,r,.012)+shine*.8)*fres(nv,.06),t.a); }
  else if(m==26){ float e=.5+.5*noise(P.xy*1.7); c=vec3(.0085,.0135,.040)*(1.+.35*e)+min(seen(P,r,.10)*fres(nv,.045)*.55,vec3(.026,.024,.030)); }
  else if(m==27){ c=vec3(.80,.62,.36)*.85; }
  else if(m==23){ int k=int(W.z); vec2 size=k<8?vec2(1.42,2.15):vec2(1.5,1.62), q=vec2(T.x/size.x+.5,1.+T.y/size.y); if(k>7) q.x=.5+(q.x-.5)*1.03/(1.08-.44*(1.-q.y)); float lit=k<8?cityLit[k]:lanternLit; vec2 cell=vec2(float(k%8),float(k/8)); vec2 uv=(cell+clamp(q,.004,.996))*vec2(256.,352.)/vec2(2048.,1024.);
    vec3 pic=pow(texture(prints,uv).rgb,vec3(2.2)); float face=step(.5,abs(dot(n,normalize(N))))*step(.5,abs(nv)); vec3 behind=vec3(1.,.70,.40)*lit*(.55+1.1*exp(-dot(q-vec2(.5,.45),q-vec2(.5,.45))*5.));
    c=pic*(l*.75+behind*1.5)+seen(P,r,.03)*fres(nv,.05); }
  else if(m==24){ c=vec3(.86,.78,.60)*l+vec3(1.,.62,.24)*spark*2.4+seen(P,r,.05)*fres(nv,.05); }
  else { vec3 t=int(W.z)==1?vec3(1.,.30,.05):vec3(1.,.56,.12); float ri=.8+.2*cos(atan(n.y,n.x)*24.); c=t*domes*(.5+3.2*pow(nv,2.))*ri+vec3(1.,.8,.5)*domes*3.*pow(nv,12.)+seen(P,r,.03)*fres(nv,.05); }
  colour=vec4(c,mix(1.,focusAt>0.?focusAt:length(eye-P),far)); }`;

// the ball: chrome, a little scratched, and it sees everything
export const BALL_V = `
layout(location=0) in vec3 pos; uniform mat4 eyes; uniform vec4 ball; out vec3 P,Q; void main(){ Q=pos; P=ball.xyz+pos*ball.w; gl_Position=eyes*vec4(P,1.); }`;
export const BALL_F = `
in vec3 P,Q; out vec4 colour;
${COMMON}${ROOM}${FLOOR}${AIR}${BOARD}${SEEN}
uniform samplerCube around; uniform mat3 spin;
void main(){ vec3 n=normalize(P-ball.xyz),v=normalize(eye-P); float nv=clamp(dot(n,v),0.,1.);
  // its own marks, which turn with it
  vec3 q=spin*n; float marks=smoothstep(.80,.95,noise(q.xy*21.+q.z*9.)*.6+noise(q.yz*47.)*.4); vec3 jog=vec3(noise(q.yz*60.)-.5,noise(q.zx*60.)-.5,noise(q.xy*60.)-.5);
  vec3 r=reflect(-v,normalize(n+jog*(.004+.05*marks)));
  vec3 c=seen(P,r,.0); vec4 o=textureLod(around,r,0.); c=mix(c,o.rgb/max(o.a,.01),clamp(o.a,0.,1.));
  vec4 a; vec3 way; air(P+n*.3,a,way); c=c*(.72+.28*fres(nv,.0))*vec3(.93,.93,.95)+a.rgb*strings*(.02+.10*marks)*max(0.,.4+.6*dot(n,way));
  colour=vec4(c,mix(1.,length(eye-P),far)); }`;

// the wood itself, with everything above it mirrored in the varnish
export const WOOD_V = `
uniform mat4 eyes; out vec3 P; void main(){ vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1); P=vec3(mix(-10.12,10.12,k.x),0.,mix(-21.3,21.6,k.y)); gl_Position=eyes*vec4(P,1.); }`;
export const WOOD_F = `
in vec3 P; out vec4 colour;
${COMMON}${ROOM}${FLOOR}
#define REELS vec4(${[REELS.x, REELS.z, REELS.wide, REELS.high].map((v) => v.toFixed(3)).join(',')})
uniform sampler2D mirror,prints; uniform vec3 eye; uniform vec2 screen; uniform float drum[${REELS.n}]; uniform float drumsLit,token;
vec4 blurred(sampler2D t,vec2 uv,vec2 size){ vec2 p=uv*size-.5,f=fract(p); p-=f; vec4 a=cubic(f.x),b=cubic(f.y); vec4 c=p.xxyy+vec2(-.5,1.5).xyxy,s=vec4(a.xz+a.yw,b.xz+b.yw),o=(c+vec4(a.yw,b.yw)/s)/size.xxyy; float x=s.x/(s.x+s.y),y=s.z/(s.z+s.w);
  return mix(mix(textureLod(t,o.yw,1.),textureLod(t,o.xw,1.),x),mix(textureLod(t,o.yz,1.),textureLod(t,o.xz,1.),x),y); }
// a window in the wood, and under it six drums with letters
bool drums(vec3 P,vec3 v,vec3 l,out vec3 c){ vec2 q=P.xz-REELS.xy, h=vec2(REELS.z*${(REELS.n / 2).toFixed(1)},REELS.w*.5); if(abs(q.x)>h.x||abs(q.y)>h.y) return false;
  const float R=1.05,DEEP=.10; vec2 o=vec2(R+DEEP,q.y), d=-v.yz; float b=dot(o,d)/dot(d,d), k=(dot(o,o)-R*R)/dot(d,d), s=b*b-k; float t=-b-sqrt(max(s,0.)); vec3 hit=vec3(q.x,o)+vec3(-v.x,d)*t;
  c=vec3(.012,.010,.009); if(s<0.||abs(hit.x)>h.x) return true;
  float u=(hit.x+h.x)/REELS.z; int i=int(u); float x=fract(u); if(x<.035||x>.965) return true;
  float a=atan(hit.z,hit.y)*R/1.02+drum[i]; float cell=floor(a+.5), f=a+.5-cell; vec2 uv=vec2((mod(cell,27.)+clamp((x-.5)*.86+.5,0.,1.))/27.,(704.+8.+f*116.)/1024.);
  if(token>.5) uv=(vec2((token-1.)*256.+128.,498.)+vec2((x-.5)*194.,(f-.5)*249.))/vec2(2048.,1024.);
  vec3 pic=pow(textureLod(prints,uv,1.).rgb,vec3(2.2)); float edge=smoothstep(0.,.22,h.y-abs(hit.z))*smoothstep(0.,.10,h.x-abs(hit.x));
  c=pic*(l*.35*edge+vec3(1.,.74,.44)*drumsLit*(.35+.9*smoothstep(.62,.0,abs(hit.z))))*(.92+.08*edge); return true; }
void main(){ vec3 base,glow; float plastic,sky; paint(P.xz,base,glow,plastic,true); vec3 v=normalize(eye-P); vec3 l=falling(P.xz,sky);
  // the varnish is never quite flat
  vec2 q=P.xz; vec2 w=vec2(noise(q*1.3+3.)-.5,noise(q*1.3+31.)-.5)*.007+vec2(noise(q*6.)-.5,noise(q*6.+9.)-.5)*.0011;
  float scratch=pow(noise(vec2(q.x*58.+q.y*19.+noise(q*1.3)*14.,q.y*1.7)),4.);
  vec3 n=normalize(vec3(w.x,1.,w.y)); float f=.055+.95*pow(1.-clamp(dot(n,v),0.,1.),5.); vec3 r=reflect(-v,n);
  // what stands high over the wood is a little softer in it
  vec4 o=blurred(mirror,gl_FragCoord.xy/screen+w*vec2(.3,.4),screen*.25); vec3 s=.6*room(reflect(-v,normalize(vec3((noise(q*.9+5.)-.5)*.010,1.,(noise(q*.9+55.)-.5)*.010))),.26)*(.25+.75*sky); s=mix(s,o.rgb/max(o.a,.01),clamp(o.a,0.,1.));
  vec3 deep; if(drums(P,v,l,deep)){ base=vec3(0.); glow=deep; plastic=0.; }
  vec3 c=base*l+glow+s*f*(1.5+.25*plastic)+s*f*.55*scratch;
  colour=vec4(c,length(eye-P)); }`;
// the same, seen by everything that shines: small, without the mirror
export const SEEN_F = `
in vec2 at; out vec4 colour;
${COMMON}${FLOOR}
void main(){ vec2 p=FIELD.xy+at*FIELD.zw; vec3 base,glow; float plastic,sky; paint(p,base,glow,plastic,false); vec3 l=falling(p,sky); colour=vec4(base*l+glow,1.); }`;
