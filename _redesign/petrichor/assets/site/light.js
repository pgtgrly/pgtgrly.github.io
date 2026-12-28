/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture: from the eye down to the stone, the light on it, the water in it, and the sky in the water.
import { HEAD } from './gpu.js';
import { PROFILE } from './floor.js';
import { DENTS } from './sand.js';

export const MARK = 0.13; // the day job's marks stand this far apart, in metres

export const SKY = `
uniform vec3 uSun; uniform float uStorm, uTime, uSunny, uFlash; uniform sampler2D uSheets;
// the sky and the dark trees round the court; r blurs it
vec3 sky(vec3 d,float r){
  float z=max(d.z,0.), side=dot(normalize(d.xy+1e-4),normalize(uSun.xy))*min(1.,length(d.xy)*2.2); vec2 q=d.xy/(z+.22);
  vec4 n=textureLod(uSheets,q*.045+uTime*vec2(.0011,.0004),2.+r*5.), m=textureLod(uSheets,q*.13-uTime*vec2(.0008,.0005)+.3,2.+r*5.); float c=n.a*.65+m.a*.35;
  vec3 clear=mix(vec3(1.05,.86,.62),vec3(.15,.33,.64),pow(z,.42)), fair=mix(clear,vec3(1.35,1.22,1.08),smoothstep(.50,.64,c)*.9);
  // a storm sky that is dark on one side and tearing open on the other
  vec3 grey=mix(vec3(1.05,1.08,1.12),vec3(.50,.61,.78),smoothstep(.05,.62,z))*(.22+1.75*smoothstep(.34,.70,c))*mix(.50,1.,smoothstep(-.9,.3,side));
  grey+=vec3(2.6,2.25,1.75)*smoothstep(-.10,.95,side)*exp(-pow((z-.24)/.26,2.))*(.35+1.1*smoothstep(.36,.66,c));
  vec3 s=mix(fair,grey,uStorm)*(1.+uFlash*1.5); s+=vec3(1.3,1.,.7)*(1.-uStorm)*smoothstep(.55-r*.3,.95,dot(d,uSun))*(.5+c);
  float a=atan(d.y,d.x), t=.045+.10*textureLod(uSheets,vec2(a*.21,.2),3.).a+.05*textureLod(uSheets,vec2(a*.8,.7),2.).a;
  return mix(s,vec3(.022,.028,.022)*(1.+2.*(1.-uStorm)),smoothstep(.02+r*.35,-.02-r*.35,d.z-t)*(1.-.4*r)); }
vec3 skylight(vec3 N){ // what a place gets from the whole sky
  vec3 up=mix(vec3(.30,.41,.60),vec3(.62,.68,.76),uStorm)*mix(.70,.92,uStorm)*(1.+uFlash), side=mix(vec3(.55,.38,.22),vec3(1.05,.90,.70),uStorm);
  return up*(.60+.40*N.z)+side*(.20+.55*uStorm)*max(0.,dot(N.xy,normalize(uSun.xy))); }
#define SUNLIGHT (vec3(1.,.78,.53)*4.6*uSunny)
// leaves over the court: soft patches of shade that sway a little, thickest near the wall. x: where the shade starts, y: how fast it closes, z: how much of it
uniform vec4 uLeaves;
float leaves(vec2 p){ vec2 w=vec2(sin(uTime*.31),cos(uTime*.23))*.012; float a=textureLod(uSheets,p*.085+w*.3,2.2).a, b=textureLod(uSheets,p*.31+w,1.6).a, t=a*.62+b*.38, k=clamp((uLeaves.x-p.y)*uLeaves.y,-.22,.42); return 1.-uLeaves.z*smoothstep(.535,.625,t+k); }
`;

// the colour of dry sandstone at a place, from two baked tiles that each slab lays in its own direction
export const STONE = `
uniform sampler2D uSlab, uGrain;
const mat2 T1=mat2(.8,.6,-.6,.8), T2=mat2(.28,-.96,.96,.28);
struct Face { vec4 g1,g2,s1,s2,big,k; };
Face face(vec2 p,vec2 at,float foot){
  float lg=max(0.,log2(foot*1024.)), ls=max(0.,log2(foot*1024./3.)); Face f; f.k=textureLod(uSlab,at,0.); float a=f.k.a*6.28; mat2 B=mat2(cos(a),sin(a),-sin(a),cos(a)), I=transpose(B); vec2 q=B*p+f.k.xy*7.;
  f.g1=textureLod(uGrain,q,lg); f.g2=textureLod(uGrain,T1*q*.61+.37,lg-.7); f.s1=textureLod(uSheets,q/3.,ls); f.s2=textureLod(uSheets,T2*q/1.3+.21,ls+1.2); f.big=textureLod(uSheets,q*.071+.6,1.);
  f.g1.xy=I*(f.g1.xy-.5)/.9*.8+I*(transpose(T1)*(f.g2.xy-.5))/.9*.5; f.s1.xy=I*(f.s1.xy-.5)*1.5+I*(transpose(T2)*(f.s2.xy-.5))*1.1; return f; }
vec3 stone(Face f){
  vec3 c=mix(vec3(.385,.262,.165),vec3(.560,.430,.295),smoothstep(.22,.74,f.s1.a*.5+f.big.a*.5)); c=mix(c,vec3(.52,.385,.285),smoothstep(.55,.78,f.s2.a)*.5);
  c*=mix(vec3(.74,.73,.73),vec3(1.12,1.10,1.08),f.k.r); c=mix(c,c*vec3(1.05,.89,.80),smoothstep(.45,1.,f.k.g)*.8); c*=1.-.22*smoothstep(.45,.25,f.big.g)-.10*smoothstep(.52,.36,f.s2.a);
  float iron=smoothstep(.62,.97,f.s1.b)*smoothstep(.36,.64,f.big.a+(f.k.g-.5)*.3); c=mix(c,vec3(.36,.130,.050),iron*.52); c=mix(c,vec3(.30,.105,.042),smoothstep(.76,.90,f.s2.a*.5+f.big.b*.42)*.22);
  c*=1.+(f.g1.b*.62+f.g2.b*.38-.5)*1.25; c*=1.-.55*f.g1.a; c=mix(c,vec3(.66,.60,.50),smoothstep(.68,.84,f.g2.b)*.35);
  float li=smoothstep(.735,.765,f.s2.a*.55+f.big.a*.25+f.g2.b*.20); c=mix(c,mix(vec3(.47,.47,.385),vec3(.50,.29,.07),step(.62,f.k.g)*.8)*(.7+.6*f.g1.b),li*.75); return max(c,vec3(.01)); }
// wet stone is darker and deeper, and the iron in it comes up red
vec3 wetter(vec3 c,float hot){ vec3 w=pow(c,mix(vec3(1.40,1.44,1.44),vec3(1.46,1.52,1.52),hot))*mix(.62,.56,hot); return w*mix(vec3(1.),vec3(1.45,.92,.78),smoothstep(1.62,2.45,c.r/c.g)); }
`;

// the marks cut for the day job: a grid of small cuts of six kinds; water runs over them all and stays only in the ones that match
const MARKS = `
uniform sampler2D uNear; uniform vec2 uCourt; uniform vec4 uField, uSeek[2]; // the plate they are in; a search: where it starts, how far it has got, which kind it wants
const float CELL=${MARK};
float cap(vec2 p,vec2 a,vec2 b){ p-=a; b-=a; return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.)); }
float kindAt(ivec2 c){ return floor(h33(ivec3(c,71)).x*6.); }
float markAt(vec2 p,out float kind,out vec2 mid){
  kind=-1.; mid=p; vec2 q=(p-uField.xy)/CELL; if(q.x<0.||q.y<0.||p.x>uField.x+uField.z||p.y>uField.y+uField.w) return 1.;
  ivec2 c=ivec2(floor(q)); vec3 h=h33(ivec3(c,72)); if(h.z>.94) return 1.; vec2 f=fract(q)-.5-(h.xy-.5)*.16; kind=kindAt(c); mid=uField.xy+(vec2(c)+.5)*CELL; if(textureLod(uNear,mid/uCourt,0.).y<.094) return 1.;
  float d=kind<1.?cap(f,vec2(0,-.27),vec2(0,.27)):kind<2.?cap(f,vec2(-.27,0),vec2(.27,0)):kind<3.?cap(f,vec2(-.2,-.2),vec2(.2,.2)):kind<4.?cap(f,vec2(-.2,.2),vec2(.2,-.2)):kind<5.?min(cap(f,vec2(-.11,-.2),vec2(-.11,.2)),cap(f,vec2(.13,-.2),vec2(.13,.2))):min(cap(f,vec2(-.2,-.14),vec2(0,.16)),cap(f,vec2(.2,-.14),vec2(0,.16)));
  return d-.105-.03*h.x; }
float litAt(float kind,vec2 mid){ float lit=0.; for(int i=0;i<2;i++){ if(uSeek[i].z<=0.) continue; float r=length(mid-uSeek[i].xy), back=uSeek[i].z-r; if(back<0.) continue; lit=max(lit,max(exp(-back*back*14.),smoothstep(.05,.3,back)*step(abs(kind-uSeek[i].w),.5))); } return lit; }
`;

const HEADER = `
uniform sampler2D uFloor, uWhen, uWet, uWater, uRuns, uDrawn;
uniform vec2 uRes; uniform vec3 uEye, uX, uY, uZ; uniform float uTan, uRain, uTexel, uFall, uFront, uMirror, uGleam;
uniform vec4 uDen, uLid, uKeep, uSpark, uBlob[8]; uniform vec2 uGaze; out vec4 o;
float HF(vec2 p,float l){ return textureLod(uFloor,turned(p)/uCourt,l).r; }
float HS(vec2 p){ p=turned(p)/uCourt; vec4 f=textureLod(uFloor,p,0.); return f.a+carved(textureLod(uNear,p,0.),f.b); }
float HN(vec2 p,bool sand,bool marks){ float z=HS(p); if(sand) z+=sandHeight(p); if(marks){ float k; vec2 m; z-=.013*smoothstep(.04,-.07,markAt(p,k,m)); } return z; }
`;

// water that the wax will not have stands in beads
const BEADS = `
vec3 beads(vec2 p,float foot,float am,vec3 base,vec3 V,out vec3 gl){
  gl=vec3(0); vec3 c=base;
  for(int k=0;k<3;k++){
    float s=k==0?.0210:k==1?.0110:.0056, fd=smoothstep(s*.42,s*.16,foot); if(fd<=0.) continue;
    vec2 q=(k==1?T1*p:k==2?T2*p:p)/s; ivec2 i=ivec2(floor(q)); vec2 f=fract(q); vec3 h=h33(ivec3(i,k+3)); float a=clamp(am*1.20-h.z*1.55,0.,1.); if(a<=.02) continue;
    float r=.42*sqrt(a)*(.35+.65*h.x*h.y+.2*h.x); vec2 m=mix(vec2(r),vec2(1.-r),h.xy), d=(f-m), sd=normalize(uSun.xy); d*=1.+.18*(h33(ivec3(i,k+9)).xy-.5); float l=length(d)/r; if(k==1) sd=T1*sd; if(k==2) sd=T2*sd;
    c*=1.-.30*fd*smoothstep(1.35,.8,length(d+sd*r*.45)/r)*(1.-uStorm*.5);
    if(l<1.){ float z=sqrt(1.-l*l*.92); vec2 n2=d/r; if(k==1) n2=n2*T1; if(k==2) n2=n2*T2; vec3 n=normalize(vec3(n2,z+.12)), inn=base*(.42+.50*smoothstep(.1,-.95,dot(n2,normalize(uSun.xy)))+.12*z), rf=reflect(-V,n); float fr=.03+.97*pow(1.-max(dot(V,n),0.),5.), e=smoothstep(1.,.80,l)*fd; c=mix(c,inn,e); gl=gl*(1.-e)+e*(sky(rf,.08)*fr*1.2+vec3(1.,.95,.86)*(uSunny*6.+.7)*smoothstep(.95,.998,dot(rf,uSun))); }
  } return c; }
`;

export const LIGHT =
  HEAD +
  SKY +
  PROFILE +
  STONE +
  MARKS +
  DENTS +
  HEADER +
  BEADS +
  `
void main(){
  vec2 u=(gl_FragCoord.xy/uRes*2.-1.)*vec2(uRes.x/uRes.y,1.)*uTan; vec3 rd=normalize(uZ+uX*u.x+uY*u.y); if(rd.z>-.02){ o=vec4(sky(rd,0.),1e3); return; }
  // down to the stone: big steps over the coarse floor, small ones where it is near
  float dn=rd.z+uFall*rd.y, up0=uEye.z+uFall*uEye.y, t0=(.030-up0)/dn, t1=(-.075-up0)/dn, px=2.*uTan/uRes.y, lod=max(0.,log2(t0*px/uTexel)), t=t0, st=(t1-t0)/14., pt=t0; vec3 P;
  for(int i=0;i<14;i++){ P=uEye+rd*t; if(P.z<HF(P.xy,lod)+.004) break; pt=t; t+=st; }
  st*=.3; t=pt+st; for(int i=0;i<9;i++){ P=uEye+rd*t; if(P.z<HS(P.xy)) break; pt=t; t+=st; } float a=pt,b=t; for(int i=0;i<4;i++){ float m=(a+b)*.5; P=uEye+rd*m; if(P.z<HS(P.xy)) b=m; else a=m; }
  t=b; P=uEye+rd*t; vec2 p=P.xy; vec3 V=-rd; float foot=t*px;
  p=abs(p); p=uCourt-abs(uCourt-p); // past its edge the floor goes on, mirrored
  vec2 tp=turned(p), at=tp/uCourt; vec4 fl=textureLod(uFloor,at,lod), sd=textureLod(uNear,at,0.); float ch=fl.b, z=fl.a+carved(sd,ch), gap=jointOf(sd,ch), e=max(.0022,foot);
  float bed=smoothstep(.012,-.020,sd.w+(textureLod(uSheets,p*.9,0.).a-.5)*.05), kind=-1.; vec2 mid; bool isSand=sd.w<.03, isMark=p.x>uField.x&&p.y>uField.y&&p.x<uField.x+uField.z&&p.y<uField.y+uField.w; float mark=isMark?smoothstep(.03,-.03-foot*2.,markAt(p,kind,mid)):0.;
  vec2 sl=vec2(HN(p+vec2(e,0),isSand,isMark)-HN(p-vec2(e,0),isSand,isMark),HN(p+vec2(0,e),isSand,isMark)-HN(p-vec2(0,e),isSand,isMark))/(2.*e); if(isSand) z+=sandHeight(p)*bed;
  Face f=face(tp+clamp(z-fl.a,-.04,0.)*vec2(.9,-.7),at,foot); vec4 g1=f.g1,g2=f.g2,s1=f.s1,s2=f.s2; vec2 fine=g1.xy*(1.-gap*.3), rive=s1.xy*(1.-bed);
  // the drawings in the studio's corner: red channel wax, green and blue glazed inlay
  vec2 wob=vec2(s2.a-.5,textureLod(uSheets,p*1.9+.7,0.).a-.5)*.030+(g1.xy)*.010; float chip=.022*smoothstep(.62,.82,textureLod(uSheets,p*1.15+.2,0.).a), craze=max(smoothstep(.016,.004,abs(textureLod(uSheets,p*.52+.3,0.).a-.52)),.8*smoothstep(.014,.004,abs(textureLod(uSheets,p*.83+.1,0.).a-.47)))*smoothstep(.0065,.0025,foot);
  vec2 m=(p+wob-uDen.xy)/uDen.zw; vec4 dr=vec4(0); if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.) dr=texture(uDrawn,m); float glaze=smoothstep(.35,.65,max(dr.g,dr.b));
  vec4 w=texture(uWet,p/uCourt); float wax=max(smoothstep(.0030,-.0030,sd.z+chip+(g1.b-.5)*.0070+(s2.a-.5)*.020),smoothstep(.40,.62,dr.r-chip*9.+(g1.b-.5)*.2)), split=craze*wax; wax*=1.-.9*craze; float n=((g1.b-.5)*.20+(g2.b-.5)*.16+(s1.a-.5)*.30+(s2.a-.5)*.22)*(1.-bed*.85), soak=smoothstep(.46,.55,w.r+n*(1.-smoothstep(.8,1.2,w.r)))*(1.-wax); soak=mix(soak,min(1.,w.a*1.6),split);
  // standing water: its level is smooth, the stone under it is not
  vec4 wt=texture(uWater,p/uCourt), wh=textureLod(uWhen,at,0.); float dep=(wt.r>.02?wt.a/wt.r:-1.)-z+fl.a+g1.a*.0006-(g1.b-.5)*.0008-(s1.a-.5)*.0026-(s2.a-.5)*.0034, thin=wt.g; dep=thin>.00012?dep:-1.; float chan=smoothstep(CUT*1.5,CUT,sd.y), pool=smoothstep(.0002,.0010,dep)*smoothstep(.0003,.0011,thin); pool=mix(smoothstep(.44,.56,pool+(g1.b-.5)*.22+(s2.a-.5)*.5),pool,chan); pool*=(1.-wax*smoothstep(.006,.002,dep))*(1.-bed)*mix(smoothstep(.25,.55,w.r),1.,smoothstep(CUT*1.6,CUT,sd.y));
  // colour
  vec3 al=stone(f); float low=clamp((HF(p,4.5)-z)*60.,0.,1.); vec3 sand=mix(vec3(.62,.485,.325),vec3(.50,.375,.235),g2.b)*(.80+.40*g1.b); vec4 dn4=isSand?dent(p):vec4(0,-99,0,0); al=mix(al,sand*1.08,bed); al=mix(al,sand,clamp(gap*.85+low*.25,0.,.9)*(1.-bed));
  float dust=(1.-w.b)*(.10+.45*low)*(1.-soak); al=mix(al,vec3(.62,.49,.345)*(.8+.4*g1.b),dust*.6); al*=1.-.45*mark;
  float shown=max(.92*dr.r,smoothstep(.10,.60,w.b)); al=mix(al,mix(al,vec3(.84,.765,.61)*(.80+.40*g1.b),.66+.20*dr.r),wax*(.10+.90*shown)); if(glaze>0.){ vec3 gc=dr.b>.5?mix(vec3(.018,.17,.165),vec3(.018,.10,.36),smoothstep(.25,.42,dr.g)):vec3(.80,.155,.022); al=mix(al,gc*(.85+.3*s2.a),glaze); }
  vec3 c=mix(al,wetter(al,smoothstep(.55,1.15,w.r)),soak*(1.-glaze)*(1.-bed)); c*=1.-bed*.45*exp(-max(uTime-dn4.g,0.)*.22)*smoothstep(.0,-.004,dn4.r); c*=1.-.14*smoothstep(.30,.5,w.r+n)*(1.-soak)*(1.-wax);
  // the surface: a film of water fills the small hollows first
  float film=clamp(w.g*soak*.95+soak*.25*smoothstep(.8,1.3,w.r),0.,1.)*(1.-wax)*(1.-bed*.92); film=max(film,glaze); vec3 N=normalize(vec3(-(sl+rive*(1.-.35*film)+fine*(1.-.74*film)),1.));
  // light: how much sky a place sees, and whether the sun reaches it
  float occ=clamp(1.-max(0.,HF(p,3.)-z)*30.-max(0.,HF(p,5.)-z)*13.,.14,1.)*(1.-.45*g1.a), sh=1.; vec2 sdir=uSun.xy/uSun.z, sn=normalize(uSun.xy);
  if(uSunny>.02){ float jit=.75+.5*h33(ivec3(gl_FragCoord.xy,5)).x; for(int i=1;i<=7;i++){ float hh=.0008*float(i*i)*jit; sh=min(sh,1.-clamp((HS(p+sdir*hh)-z-.0007-hh)/(.0012+hh*.25),0.,1.)); } if(isSand) for(int i=1;i<=6;i++){ float hh=.0011*float(i)*(.8+.4*jit-.3); sh=min(sh,1.-bed*clamp((sandHeight(p+sdir*hh)-sandHeight(p)-hh)/.0011,0.,1.)); } sh*=leaves(p); }
  for(int i=0;i<8;i++){ vec4 q=uBlob[i]; if(q.z<=0.) continue; vec2 d=p-q.xy; float rr=length(d); occ*=1.-.62*smoothstep(q.z*1.9,q.z*.5,rr)*min(1.,q.w/q.z); float al2=dot(d,-sn), L=2.*q.w*length(sdir), pe=dot(d,vec2(-sn.y,sn.x)); sh*=1.-smoothstep(q.z*1.08,q.z*.86,length(vec2(pe,max(0.,abs(al2-L*.5)-L*.5)))); }
  if(uKeep.z>0.) occ*=1.-.30*smoothstep(uKeep.z*1.1,uKeep.z*.6,length(p-uKeep.xy));
  float nl=max(dot(N,uSun),0.); vec3 amb=(skylight(N)+vec3(.14,.09,.05)*(1.-occ))*occ, sunc=SUNLIGHT, bg=vec3(0); if(wax>.02&&w.a>.01) c=mix(c,beads(p,foot,w.a,c,V,bg),wax);
  vec3 col=c*(amb+sunc*nl*sh);
  if(uSpark.w>0.){ vec3 d=vec3(uSpark.xy-p,uSpark.z-z); float q2=dot(d,d); col+=c*vec3(1.,.42,.10)*uSpark.w*max(dot(N,normalize(d)),0.)/(q2*14.+.05); col+=vec3(1.,.62,.25)*uSpark.w*exp(-dot(d.xy,d.xy)*2600.)*6.; }
  // shine
  vec3 H=normalize(V+uSun), R=reflect(rd,N); float ro=mix(.55,.10,film), nv=max(dot(N,V),1e-3), fr=.055+.945*pow(1.-nv,3.9)*(1.-ro*.8); if(R.z<.03){ R.z=.03; R=normalize(R); } float a2=ro*ro*ro*ro+.0004, nh=max(dot(N,H),0.), dd=nh*nh*(a2-1.)+1., spec=a2/(3.14*dd*dd)*.25/max(.25,nv+.3);
  float gloss=max(soak,glaze); col+=gloss*(sky(R,ro)*fr*occ*(.25+.75*film)+sunc*min(spec,30.)*.05*sh*nl*(.3+film)); col+=step(.93,g2.b)*step(.72,g1.b)*(sunc*.10*sh+soak*.12)*max(0.,1.-foot*900.); col+=bg*wax*occ*(1.-pool);
  // against a low sun every wet grain is a mirror of its own, and between them wet stone looks darker
  if(uGleam>.01&&soak>.01){ vec3 G=normalize(vec3(-(sl*.45+rive*.45+fine*.75),1.)); col*=1.-.55*uGleam*soak*(1.-wax); float gh=max(dot(G,H),0.), ga=.010, gd=gh*gh*(ga-1.)+1., gf=.02+.98*pow(1.-max(dot(V,H),0.),5.); col+=uGleam*soak*(1.-wax)*(1.-pool)*sunc*sh*min(ga/(3.14*gd*gd)*gf*.9,2.2); }
  if(mark>0.){ float lit=litAt(kind,mid)*mark, up=h33(ivec3(mid*1000.,3)).x; vec3 sk=sky(normalize(vec3(R.xy*.5+(up-.5)*.3,abs(R.z)+.35)),.05); col=mix(col,sk*1.3+vec3(.22,.31,.42),lit); }
  if(pool>0.){
    // it runs: along the cut in a channel, wherever it likes on the flat. Rings where drops land
    float cut=smoothstep(CUT,CUT*.4,sd.y)*step(wh.r,uFront); vec2 fv=mix(texture(uRuns,p/uCourt).xy,wh.gb*.34,cut), adv; float ph=fract(uTime*.9), p2=fract(ph+.5), sp=clamp(length(fv)*2.5,0.,1.); adv=clamp(fv*.35,vec2(-.12),vec2(.12));
    vec2 r1=textureLod(uSheets,(p-adv*ph)*1.9,1.5).xy-.5, r2=textureLod(uSheets,(p-adv*p2)*1.9+.37,1.5).xy-.5, rn=mix(r1,r2,abs(ph*2.-1.))*(.09+.60*sp)*smoothstep(.0008,.006,dep)*smoothstep(.03,.008,foot), rg=vec2(0);
    if(uRain>.01&&foot<.012) for(int k=0;k<2;k++){ float s=k==0?.10:.16; vec2 qq=p/s+float(k)*7.3; ivec2 ci=ivec2(floor(qq)); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ ivec2 cc=ci+ivec2(x,y); vec3 h=h33(ivec3(cc,k)); float tt=uTime*(1.1+h.z*.5)+h.x*7.; vec3 hh=h33(ivec3(cc,int(floor(tt))*2+k)); if(hh.z>uRain*.38) continue; float ag=fract(tt); vec2 dv=(vec2(cc)+.15+.7*hh.xy-qq)*s; float l=length(dv), wl=.0065+ag*.004, wv=(l-ag*.10)/wl; rg+=dv/max(l,.001)*exp(-wv*wv*.30)*sin(wv*2.6)*(1.-ag)*(1.-ag)*.42*smoothstep(1.2,.4,foot/wl*2.); } }
    rn+=rg*smoothstep(.0010,.0045,dep)-clamp(sl,-2.,2.)*.16*smoothstep(.013,.001,dep)*cut; vec3 wn=normalize(vec3(-rn,1.));
    vec2 rp=tp-(wn.xy*.9+V.xy/max(V.z,.2)*.25)*clamp(dep,0.,.04); Face fb=face(rp,rp/uCourt,foot*1.4); vec3 bd=wetter(mix(stone(fb),sand,clamp(gap*.8+.18+bed,0.,1.)),1.)*1.12; bd=mix(bd,vec3(.56,.50,.40)*(.8+.4*fb.g1.b),max(smoothstep(.0030,-.0030,textureLod(uNear,rp/uCourt,0.).z),smoothstep(.40,.62,dr.r))*.85); vec3 deep=exp(-vec3(16.,10.,13.)*max(dep,0.)*1.6);
    float ca=pow(max(0.,1.-abs(textureLod(uSheets,rp*1.1+wn.xy*.05+uTime*.01,1.).a-textureLod(uSheets,rp*1.4-uTime*.012+.5,1.).a)*7.),3.);
    vec3 under=bd*(amb*.95+sunc*uSun.z*sh*(.62+1.1*ca*smoothstep(.006,.018,dep)))*deep, wr=reflect(rd,wn); wr.z=abs(wr.z)+.01; wr=normalize(wr); float fw=.02+.98*pow(1.-max(dot(wn,V),0.),5.), ss=pow(max(dot(wn,normalize(V+uSun)),0.),900.)*60.; fw=max(fw,uMirror*smoothstep(.002,.010,dep)*(.35+.65*chan));
    col=mix(col,under*(1.-fw)+sky(wr,.02)*mix(vec3(1.),vec3(1.5,1.02,.55),uGleam)*(1.+.45*uMirror)*fw+sunc*ss*sh*.6,pool); }
  // the animal's eye: a domed lid of the same stone, with a slit in it
  vec2 q=(p-uLid.xy)/vec2(.50,.35); float rr=dot(q,q); if(rr<1.6){
    float dome=smoothstep(1.05,.9,rr), line=abs(q.y+.10-.16*(1.-q.x*q.x)), open=uLid.z*.72*sqrt(max(0.,1.-q.x*q.x*1.12)), gapy=q.y+.10-.10*(1.-q.x*q.x), hole=smoothstep(.03+foot*2.,-.03,abs(gapy)-open)*step(.02,uLid.z);
    col*=1.-.35*dome*max(0.,-dot(q,sn))-.55*smoothstep(.10,.0,abs(rr-1.02)); col*=1.+.35*dome*max(0.,dot(q,sn)); col*=1.-.85*smoothstep(.055+foot,.015,line)*dome*(1.-step(.02,uLid.z)); col*=1.-.5*smoothstep(.16,.0,abs(abs(gapy)-open))*dome*step(.02,uLid.z);
    vec2 g=(p-uLid.xy-uGaze*.06)/.25+vec2(0,.12); float gr=length(g), ang=atan(g.y,g.x); vec3 iris=mix(vec3(.55,.25,.045),vec3(.17,.065,.015),smoothstep(.35,.95,gr))*(.75+.5*textureLod(uSheets,vec2(ang*.6,gr*.2),0.).a); iris=mix(iris,vec3(.02,.014,.010),smoothstep(.92,1.02,gr)); iris=mix(iris,vec3(.004),smoothstep(.44,.38,gr)); vec3 ball=iris*(amb+sunc*.35)+vec3(1.,.97,.9)*smoothstep(.20,.12,length(g-vec2(-.34,.36)))*(.4+1.2*uSunny)+sky(vec3(g*.4,.8),.1)*.05; ball*=1.-.7*smoothstep(.0,.35,gapy/max(open,.01)-.45); col=mix(col,ball,hole*dome); }
  o=vec4(max(col,0.),t); }`;

export const POST =
  HEAD +
  `
uniform sampler2D uPic; uniform vec2 uRes; uniform float uTime, uExp, uFocus, uBlur; uniform vec4 uWords, uNote; uniform vec3 uDim; float veil(vec2 u,vec4 b){ vec2 e=(u-b.xy)/max(b.zw,vec2(1e-3)); return exp(-pow(dot(e*e,e*e),1.3)*.34); } uniform float uTop, uDark; uniform vec2 uMenu; out vec4 o;
vec3 film(vec3 x){ x*=uExp; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec2 u=gl_FragCoord.xy/uRes, px=1./vec2(textureSize(uPic,0)); float sc=float(textureSize(uPic,0).y)/900.; vec4 m=texture(uPic,u); float coc=clamp(abs(1./m.a-1./uFocus)*uBlur,0.,9.)*sc; vec3 c=m.rgb; float w=1.;
  if(coc>.6) for(int i=1;i<22;i++){ float a=float(i)*2.39996, r=sqrt(float(i)/22.)*coc; vec4 s=texture(uPic,u+vec2(cos(a),sin(a))*r*px); float cs=clamp(abs(1./s.a-1./uFocus)*uBlur,0.,9.)*sc, k=s.a>=m.a||cs>r?1.:.15; k*=1.+dot(s.rgb,vec3(.3))*.5; c+=s.rgb*k; w+=k; } c/=w;
  vec3 gl=vec3(0); for(int i=0;i<12;i++){ float a=float(i)*2.4, r=4.+float(i)*2.6; vec3 s=max(texture(uPic,u+vec2(cos(a),sin(a))*r*px).rgb-1.,0.); gl+=s/(1.+s*.25); } c+=gl/12.*.22;
  vec2 q=u-.5; c*=1.-.55*dot(q,q); c=film(c); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.05);
  // where the words are, the picture lies in shade
  float sh=max(uDim.x*veil(u,uWords),uDim.z*veil(u,uNote)); c=mix(c,pow(c,vec3(1.1))*uDark,sh);
  c*=mix(1.,mix(max(.45,uTop),uTop,exp(-pow(u.x/uMenu.x,8.))),exp(-pow((1.-u.y)/uMenu.y,4.))); // under the menu too
  c=pow(c,vec3(1./2.2)); c+=(h33(ivec3(gl_FragCoord.xy,int(uTime*24.)%997)).x-.5)*.022; o=vec4(c*uDim.y,1.); }`;
