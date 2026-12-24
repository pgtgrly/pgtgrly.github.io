// Tonight's programmes. Each one is a small picture drawn from arithmetic, then sent down the aerial cable as a real colour signal.
import { HEAD } from './room.js';
const S = HEAD + `out vec4 o;uniform float uT,uAge,uHit;uniform vec4 uX;uniform vec3 uM;uniform sampler2D tL,tV;
#define TAU 6.2831853
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float el(vec2 p,vec2 r){float k=length(p/r);return (k-1.)*min(r.x,r.y)*mix(1.,1.,k);}
mat2 rot2(float a){return rot(a);}
float ed(float d){return smoothstep(.007,-.007,d);}
void on(inout vec3 c,vec3 k,float d){c=mix(c,k,ed(d));}
vec4 L(vec2 p){return texture(tL,p/vec2(2.6667,2.)+.5);}
float seven(vec2 p,float n){int k=int(mod(n,10.));int m=k==0?63:k==1?6:k==2?91:k==3?79:k==4?102:k==5?109:k==6?125:k==7?7:k==8?127:111;float d=9.;vec2 a=vec2(.5,1.);
 if((m&1)>0)d=min(d,sg(p,vec2(-.42,.9),vec2(.42,.9)));if((m&2)>0)d=min(d,sg(p,vec2(.5,.82),vec2(.5,.08)));if((m&4)>0)d=min(d,sg(p,vec2(.5,-.08),vec2(.5,-.82)));if((m&8)>0)d=min(d,sg(p,vec2(-.42,-.9),vec2(.42,-.9)));if((m&16)>0)d=min(d,sg(p,vec2(-.5,-.08),vec2(-.5,-.82)));if((m&32)>0)d=min(d,sg(p,vec2(-.5,.82),vec2(-.5,.08)));if((m&64)>0)d=min(d,sg(p,vec2(-.42,0.),vec2(.42,0.)));return d;}
float star6(vec2 p,float r,float w){float d=9.;for(int i=0;i<3;i++){float a=float(i)*PI/3.+PI/6.;vec2 u=vec2(cos(a),sin(a))*r;d=min(d,sg(p,-u,u));}return d-w;}
vec3 pic(vec2 p,float t);
void main(){vec2 p=(uv-.5)*vec2(2.6667,2.);vec3 c=pic(p,uT);o=vec4(clamp(c,0.,1.),1.);}
`;
export const SHOWS = {
  // the station's own sign: polished letters, light dragged out behind them
  ident: `float nm(vec2 p){return L(p).r;}
vec3 pic(vec2 p,float t){float z=1.+.22*exp(-uAge*1.6)+.012*sin(t*.5);vec2 q=p/ (1./z)-vec2(0.,.02);q=p*z;vec3 c=mix(vec3(.01,.005,.06),vec3(.05,.01,.13),smoothstep(-1.,1.,p.y));c+=vec3(.09,.03,.22)*exp(-abs(p.y-.12)*2.4);
 vec2 g=p*18.;vec2 gi=floor(g);float s=h2(gi);if(s>.93){float d=length(fract(g)-.5-.3*(vec2(h2(gi+3.),h2(gi+7.))-.5));c+=vec3(.8,.85,1.)*smoothstep(.10,.0,d)*(.4+.6*sin(t*2.+s*90.));}
 // light pulled out of the letters towards the middle of the picture
 vec3 ray=vec3(0.);float ph=t*.35;for(int i=0;i<22;i++){float f=float(i)/22.+h2(uv*640.)*.045,k=1.+f*2.1;vec2 u=q*mix(1.,.36,f)+vec2(.02*sin(ph*3.+f*3.),.0);float d=nm(u)-.062;float w=smoothstep(.012,-.01,d)*(1.-f);ray+=w*mix(mix(vec3(1.,.72,.20),vec3(1.,.16,.34),smoothstep(0.,.5,f)),vec3(.20,.22,1.),smoothstep(.4,1.,f));}c+=ray*.062*(.85+.25*sin(t*1.7));
 // two ribbons that circle each other
 for(int i=0;i<2;i++){float a0=t*.8+float(i)*PI;vec2 e=rot(-.30)*p*vec2(.84,1.9);float r=length(e),a=atan(e.y,e.x);float u=mod(a0-a,TAU)/TAU;float w=.055*(1.-u)*(1.-u)+.002,d=abs(r-1.02-.10*u);float back=smoothstep(-.1,.2,-sin(a)*1.);float v=smoothstep(w,w*.3,d)*pow(1.-u,1.3);float letters=smoothstep(.0,.02,nm(q)-.075);c+=mix(vec3(1.,.55,.12),vec3(.25,.75,1.),float(i))*v*1.1*mix(letters,1.,back);c+=vec3(1.)*exp(-length(vec2((r-1.02)*7.,min(u,1.-u)*26.))*1.1)*mix(letters,1.,back);}
 // solid sides
 float sd=9.;int hit=0;for(int i=9;i>0;i--){float f=float(i);vec2 u=q*(1.+f*.0105)+vec2(0.,f*.0070);float d=nm(u)-.068;if(d<.0){c=mix(vec3(.10,.03,.22),vec3(.42,.10,.38),1.-f/10.)*(.7+.5*smoothstep(-.7,.7,q.y));}}
 float d=nm(q)-.068;if(d<.02){vec2 e=vec2(.006,0.);vec2 n=vec2(nm(q+e.xy)-nm(q-e.xy),nm(q+e.yx)-nm(q-e.yx))/.012;float b=smoothstep(-.030,-.004,d);float ln=q.y>.13?(q.y-.50)/.36:(q.y+.24)/.36;float h=ln+.12*sin(q.x*2.3+t*.7)+n.y*b*.9;vec3 m=h>0.?mix(vec3(.98,.98,1.),vec3(.10,.26,.78),smoothstep(0.,1.,h)):mix(vec3(.16,.05,.05),vec3(1.,.78,.36),smoothstep(-.02,-1.,h));m=mix(m,vec3(1.),smoothstep(.06,.0,abs(h))*.6);m+=b*max(dot(n,normalize(vec2(-.5,.85))),0.)*vec3(.75,.75,.8);m*=1.-.55*b*max(dot(n,normalize(vec2(.5,-.85))),0.);float sw=smoothstep(.10,0.,abs(q.x+q.y*.5-mod(t*.9,6.)+2.4));m+=sw*.55;c=mix(c,m,smoothstep(.006,-.006,d));}
 for(int i=0;i<5;i++){float f=float(i),k=fract(t*.23+f*.2);vec2 s0=vec2(-1.02+.51*f+.1*sin(f*9.),mod(f,2.)<1.?.80:-.0);vec2 w=p-s0/z;float a=pow(sin(k*PI),6.);c+=a*vec3(1.,.96,.85)*(.0040/(abs(w.x)*abs(w.y)*14.+.0035)*exp(-length(w)*6.5)*.9);}
 return c;}`,
  // tomorrow's weather, with a great deal of cloud
  weather: `vec3 cloudy(vec3 c,vec2 p,float t){vec2 w=p*1.25+vec2(-t*.05,.0);float a=fb(w*1.5+3.)+.5*fb(w*3.1+t*.03)-.62,b=fb(w*1.5+3.+vec2(-.05,.06))+.5*fb(w*3.1+t*.03+vec2(-.08,.1))-.62;float m=smoothstep(.02,.22,a);vec2 s=(p+vec2(.05,-.07))*1.25+vec2(-t*.05,0.);float sh=smoothstep(.02,.22,fb(s*1.5+3.)+.5*fb(s*3.1+t*.03)-.62);c*=1.-.38*sh*(1.-m);return mix(c,mix(vec3(.62,.68,.80),vec3(1.),clamp(.5+(a-b)*5.,0.,1.)),m*.95);}
void badge(inout vec3 c,vec2 p,float kind,float t){vec2 q=p;float sh=bx(p-vec2(.015,-.02),vec2(.19,.15),.05);c*=1.-.35*smoothstep(.03,-.02,sh);on(c,vec3(.97),bx(p,vec2(.19,.15),.05));on(c,kind<.5?vec3(.20,.42,.78):vec3(.32,.38,.50),bx(p,vec2(.178,.138),.042));if(kind<.5){float a=atan(p.y-.02,p.x+.03)+t*.4;on(c,vec3(1.,.82,.12),length(p-vec2(-.03,.02))-.060-.022*step(.5,fract(a/TAU*10.))*0.);on(c,vec3(1.,.82,.12),abs(length(p-vec2(-.03,.02))-.088)-.013+.03*step(.45,fract(a/TAU*10.)));q-=vec2(.05,-.03);q*=1.3;}else q-=vec2(0.,.02);float d=min(min(length(q-vec2(-.055,-.01))-.045,length(q-vec2(.0,.02))-.062),min(length(q-vec2(.062,-.012))-.042,bx(q-vec2(0.,-.033),vec2(.098,.024),.022)));on(c,vec3(.96,.97,1.),d);if(kind>.5)for(int i=0;i<3;i++){float f=float(i);vec2 r=q-vec2(-.05+.05*f,-.10-.03*fract(t*.8+f*.37));on(c,vec3(.45,.78,1.),sg(r,vec2(.006,.016),vec2(-.006,-.016))-.007);}}
vec3 pic(vec2 p,float t){vec2 w=p*.95+vec2(.3,.1);float h=fb(w*1.35+11.)+.30*fb(w*4.+2.)+.10*fb(w*11.)-.62-.10*length(p-vec2(.1,.05));vec3 sea=mix(vec3(.05,.22,.46),vec3(.10,.42,.66),smoothstep(-.35,0.,h))+.03*sin(h*120.-t);vec3 c=sea;float hx=fb(w*4.+2.+vec2(-.03,.03))-fb(w*4.+2.);vec3 land=mix(vec3(.30,.56,.26),vec3(.68,.60,.32),smoothstep(.02,.32,h))*(1.+hx*4.);c=mix(c,vec3(.95,.92,.70),smoothstep(-.012,.0,h));c=mix(c,land,smoothstep(.004,.014,h));
 float g=min(abs(fract(p.x*1.5+.12*p.y*p.x)-.5),abs(fract(p.y*1.5+.08*p.x*p.x)-.5));c=mix(c,vec3(.9,1.,1.),smoothstep(.013,.004,.5-abs(.5-g)*1.)*.12);
 float iso=fb(p*.8+vec2(t*.02,4.))*9.;float li=abs(fract(iso)-.5)/max(fwidth(iso),.001);c=mix(c,vec3(1.),smoothstep(1.4,.5,li)*.55);c=cloudy(c,p,t);
 // a front coming in
 float fx=-.9+mod(t*.05,3.2),fy=p.x-fx-.22*sin(p.y*2.4+1.);on(c,vec3(.10,.25,.95),abs(fy)-.013);float k=fract(p.y*3.6)-.5;on(c,vec3(.10,.25,.95),max(abs(k)*.28+(fy)*.9-.10,-fy));
 badge(c,p-vec2(-.72,.52),0.,t);badge(c,p-vec2(.10,.66),1.,t);badge(c,p-vec2(.82,.30),1.,t+.4);badge(c,p-vec2(-.18,.06),1.,t+.7);
 // the pointer stick follows your hand
 vec2 a=uM.z>.0?uM.xy:vec2(.28+.4*sin(t*.4),.22+.2*sin(t*.7));vec2 b=a+vec2(1.5,-1.5);c*=1.-.35*smoothstep(.03,.0,sg(p+vec2(.03,.05),a,b));float s=sg(p,a,b);on(c,vec3(.52,.32,.14),s-.011);on(c,vec3(.86,.12,.10),length(p-a)-.022);return c;}`,
  // the studio's own cartoon. The fuse is never on time
  cartoon: `vec3 pic(vec2 p,float t){vec2 fix=p;p.y-=uX.z;float cd=uX.x,bg=uX.y,ang=bg<6.?1.:0.;float walk=bg<4.?0.:1.;float x=t*.32;
 vec3 c=mix(vec3(.99,.80,.44),vec3(1.,.93,.74),smoothstep(-.4,1.,p.y));float ra=fract((atan(p.y+.35,p.x+.55)+t*.05)/TAU*22.);c=mix(c,vec3(1.,.72,.34),smoothstep(.02,.0,abs(ra-.5)-.25)*.55);on(c,vec3(1.,.355,.12),length(p-vec2(-.55,.06))-.70);
 for(int i=0;i<3;i++){float f=float(i);vec2 q=p-vec2(mod(f*1.3-t*(.05+.02*f),3.6)-1.8,.62+.12*sin(f*4.));float d=min(min(length(q)-.10,length(q-vec2(.12,-.02))-.075),min(length(q+vec2(.13,.02))-.07,bx(q+vec2(0.,.05),vec2(.2,.035),.03)));on(c,vec3(.10,.09,.10),d-.012);on(c,vec3(1.,.985,.94),d);}
 float h1_=-.30+.13*sin((p.x+x*.25)*2.1)+.05*sin((p.x+x*.25)*5.);on(c,vec3(.10,.09,.10),p.y-h1_-.012);on(c,vec3(.45,.66,.46),p.y-h1_);
 {float u=p.x+x*.6,k=floor(u/.62),f=(fract(u/.62)-.5)*.62,hh=.16+.12*h1(k);float d=min(bx(vec2(f,p.y+.42),vec2(.018,.10),.0),length((vec2(f,p.y+.34-hh))/vec2(1.,1.25))-.115);on(c,vec3(.10,.09,.10),d-.012);on(c,vec3(.16,.44,.38),d);}
 on(c,vec3(.10,.09,.10),p.y+.52);on(c,vec3(.93,.74,.47),p.y+.535);{float u=fract((p.x+x*1.3)/.5)-.5;on(c,vec3(.78,.55,.32),bx(vec2(u*.5,p.y+.74),vec2(.09,.012),.01));}
 // the timer on the wall counts down, and carries on
 {vec2 q=fix-vec2(.86,.66);on(c,vec3(.10,.09,.10),bx(q,vec2(.36,.22),.05));on(c,vec3(.16,.05,.03),bx(q,vec2(.325,.185),.03));float n=abs(cd);float e=min(seven((q-vec2(.17,0.))/.115,n)*.115,seven((q-vec2(-.03,0.))/.115,floor(n/10.))*.115);if(cd<0.)e=min(e,sg(q,vec2(-.265,0.),vec2(-.165,0.)));vec3 lc=cd<0.&&fract(t*1.5)<.4?vec3(.45,.10,.02):vec3(1.,.36,.08);c+=lc*exp(-max(e-.016,0.)*32.)*.35*ed(bx(q,vec2(.325,.185),.03));on(c,lc,e-.018);}
 float st=t*5.6,bob=walk*abs(sin(st))*.07,sq=1.+.05*sin(st*2.)*walk;vec2 b=vec2(-.42,-.06+bob);if(bg<1.2)b.y+=.42*sin(min(bg/1.2,1.)*PI);float char_=smoothstep(.1,.3,bg)*ang;vec3 ink=vec3(.075,.07,.085);
 // legs and shoes
 for(int i=0;i<2;i++){float s=i==0?-1.:1.,a=st+s*1.57;vec2 hip=b+vec2(s*.12,-.36),ft=vec2(b.x+s*.13+.17*cos(a)*walk,-.545+max(0.,sin(a))*.13*walk+(b.y>.05?b.y*.6:0.));vec2 kn=(hip+ft)*.5+vec2(.06,.0);on(c,ink,min(sg(p,hip,kn),sg(p,kn,ft))-.021);on(c,ink,el(p-ft-vec2(.055,0.),vec2(.125,.062)));on(c,vec3(1.,.97,.90),el(p-ft-vec2(.055,.006),vec2(.105,.042)));on(c,ink,bx(p-ft-vec2(.055,-.034),vec2(.105,.012),.01));}
 // arms
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 sh=b+vec2(s*.36,.02),ha=sh+vec2(s*.17,-.13+.12*sin(st+s)*walk);if(s>0.&&cd<0.&&bg>4.)ha=sh+vec2(.10,.17+.02*sin(t*9.));if(bg<2.)ha=sh+vec2(s*.2,.18);on(c,ink,min(sg(p,sh,(sh+ha)*.5+vec2(s*.05,-.04)),sg(p,(sh+ha)*.5+vec2(s*.05,-.04),ha))-.021);on(c,ink,length(p-ha)-.074);on(c,vec3(1.,.97,.90),length(p-ha)-.058);on(c,ink,sg(p,ha+vec2(-.01,.052),ha+vec2(-.01,.02))-.005);}
 vec2 q=(p-b)/vec2(sq,2.-sq);vec2 k=rot(-.42)*(q-vec2(.0,.0));on(c,ink,bx(k-vec2(0.,.42),vec2(.135,.075),.02));on(c,ink,length(q)-.41);
 vec3 body=mix(vec3(.12,.115,.14),vec3(.20,.17,.16),char_);on(c,body,length(q-vec2(.02,.015))-.375);on(c,vec3(1.,.97,.90),el(rot(.7)*(q-vec2(-.20,.24)),vec2(.085,.04)));
 // the cracked face
 {vec2 f=q-vec2(.10,-.03);float d=min(min(sg(f,vec2(.10,.30),vec2(.17,.17)),sg(f,vec2(.17,.17),vec2(.09,.13))),min(sg(f,vec2(.09,.13),vec2(.20,-.01)),min(sg(f,vec2(.20,-.01),vec2(.12,-.06)),sg(f,vec2(.12,-.06),vec2(.20,-.21)))));on(c,vec3(1.,.97,.90),d-.013);}
 float bl=step(.96,fract(t*.31))+ang*step(bg,1.);for(int i=0;i<2;i++){vec2 e=q-vec2(i==0?-.10:.085,.05);if(bl>.5){on(c,vec3(1.,.97,.90),sg(e,vec2(-.05,0.),vec2(.05,0.))-.012);}else{on(c,vec3(1.,.97,.90),el(e,vec2(.062,.10)));vec2 lk=cd<0.?vec2(.018,.03):vec2(.022,-.012);float pu=el(e-lk,vec2(.034,.056));vec2 pc=e-lk;if(!(pc.x>0.&&pc.y>0.&&abs(atan(pc.y,pc.x)-.7)<.42))on(c,ink,pu);}}
 {vec2 m=q-vec2(-.01,-.16);float o_=cd<0.&&bg>4.?el(m,vec2(.035,.03)):abs(length(m-vec2(0.,.09))-.13)-.012;if(cd>=0.||bg<4.)o_=max(o_,m.y+.0);on(c,vec3(1.,.97,.90),o_);}
 // the fuse, and the spark that is a star with six arms
 float len=mix(.12,1.,clamp((cd+4.)/12.,0.,1.));if(bg<5.)len=mix(.05,1.,smoothstep(3.,5.,bg));vec2 f0=b+rot(.42)*vec2(0.,.50),pv=f0;float fd=9.;for(int i=1;i<=14;i++){float u=float(i)/14.*len;vec2 n=f0+vec2(.62*u+.05*sin(u*8.+t*3.),.36*sin(u*2.6)+.05*sin(u*13.+t*4.));fd=min(fd,sg(p,pv,n));pv=n;}on(c,ink,fd-.021);on(c,vec3(.93,.80,.58),fd-.010);
 if(bg>3.){float fl=.8+.2*sin(t*37.);vec2 s=rot(t*2.2)*(p-pv);c+=vec3(.9,.5,.1)*exp(-length(p-pv)*9.)*.55;on(c,ink,star6(s,.115*fl,.040));on(c,vec3(1.,.97,.90),star6(s,.115*fl,.024));for(int i=0;i<6;i++){float f=float(i),u=fract(t*1.9+f*.17);vec2 z=pv+vec2(cos(f*2.4),sin(f*2.4)*.8+.4)*u*.26-vec2(0.,u*u*.2);on(c,vec3(1.,.55,.10),length(p-z)-.012*(1.-u));}}
 // bang
 if(bg<3.){float a=atan(p.y-b.y,p.x-b.x),r=length(p-b),R=smoothstep(0.,.18,bg)*1.35,tooth=R*(.70+.30*abs(fract(a/TAU*11.)-.5)*2.);float fade=smoothstep(.9,.35,bg);if(fade>.0&&bg<.9){on(c,ink,r-tooth*fade-.02);on(c,vec3(1.,.36,.10),r-tooth*fade);on(c,vec3(1.,.85,.25),r-tooth*.72*fade);on(c,vec3(1.,.98,.92),r-tooth*.42*fade);}for(int i=0;i<9;i++){float f=float(i),u=clamp((bg-.25-.05*f)/2.2,0.,1.);if(u<=0.||u>=1.)continue;vec2 z=b+vec2(cos(f*2.4)*.55*u+.1*sin(f),.3*u+.5*u*h1(f));float d=length(p-z)-(.17-.12*u)*(1.-u*u*.8);on(c,ink,d-.012);on(c,vec3(.93,.90,.84),d);}}
 // iris, like the old films
 float ir=mix(.0,2.2,smoothstep(.1,.9,uAge));on(c,ink,ir-length(p-b));return c;}`,
  // a game show at the bottom of the world
  game: `float letter(vec2 p){return L(p).g;}
vec3 pic(vec2 p,float t){float cat=uX.x,age=uX.y;vec3 c=mix(vec3(.62,.86,.98),vec3(.24,.55,.86),smoothstep(-.7,1.,p.y+.25*abs(p.x)));float a=atan(p.y-.95,p.x);c+=.10*smoothstep(.0,.6,sin(a*26.+t*.5));
 // back wall of ice
 {vec2 q=p*vec2(4.,5.);q.x+=mod(floor(q.y),2.)*.5;vec2 f=fract(q)-.5;float n=h2(floor(q));c*=.93+.10*n;c=mix(c,vec3(.9,.98,1.),smoothstep(.44,.49,max(abs(f.x),abs(f.y)))*.30*step(-.62,p.y));}
 // bulbs round the sign
 vec2 s=p-vec2(0.,.34);float fr=bx(s,vec2(1.12,.36),.10);on(c,vec3(.05,.13,.28),fr-.012);on(c,vec3(.10,.27,.50),fr+.01);on(c,vec3(.055,.14,.27),fr+.095);if(abs(fr+.052)<.05){float u=abs(s.x)*.0+atan(s.y*2.2,s.x)*6.4;float k=floor(u*1.6),lit=step(.5,fract(k/3.+floor(t*5.)/3.-.01));vec2 f=vec2((fract(u*1.6)-.5)*.105,fr+.052);float d=length(f);c=mix(c,mix(vec3(.55,.36,.10),vec3(1.,.95,.70),lit),smoothstep(.026,.020,d));c+=lit*vec3(1.,.75,.3)*exp(-d*30.)*.6;}
 // tiles
 for(int i=0;i<5;i++){float f=float(i);bool ex=i>2;float in_=ex?smoothstep(0.,.5,cat-.35*(f-3.)):1.;vec2 q=s-vec2((f-2.)*.385,0.);if(ex&&in_<.02){float d=bx(q,vec2(.165,.20),.05);c=mix(c,vec3(.45,.70,.95),smoothstep(.012,.004,abs(d))*step(.5,fract((q.x+q.y)*9.+t*.6))*.8);continue;}float fl=cos((1.-in_)*PI*1.5);q.x/=max(abs(fl),.06);q.y-=.03*abs(sin(t*3.-f*.6))*step(2.9,cat)*step(cat,60.);float d=bx(q,vec2(.165,.20),.055);on(c,vec3(.02,.06,.14),bx(q-vec2(.012,-.03),vec2(.17,.205),.055));on(c,ex?vec3(.80,.52,.04):vec3(.62,.74,.86),bx(q-vec2(0.,-.018),vec2(.165,.20),.055));vec3 face=ex?vec3(1.,.80,.22):vec3(1.);on(c,face*(.92+.12*smoothstep(-.2,.2,q.y)),d);vec2 u=vec2(q.x+(f-2.)*.385,q.y);if(d<0.&&fl>0.)on(c,vec3(.05,.13,.27),letter(u/.98)-.031);}
 // floor
 on(c,vec3(.14,.36,.62),p.y+.42+.03*p.x*p.x);{float y=-.42-p.y;if(y>0.03*p.x*p.x){float g=abs(fract(p.x/(y+.5)*2.2)-.5);c=mix(c,vec3(.30,.60,.86),smoothstep(.05,.0,abs(g-.48))*.6+.25*smoothstep(.02,.0,abs(fract(1./(y+.35))-.5)));c+=.10*exp(-y*9.);}}
 // Fizz, your host
 {float hop=abs(sin(t*2.6))*.035*(1.+2.*step(cat,2.5)*step(.1,cat));vec2 b=vec2(.92,-.36+hop);vec2 q=p-b;q.x*=1.+.02*sin(t*2.6);c*=1.-.35*smoothstep(1.,.3,length((p-vec2(.92,-.80))/vec2(.30,.05)));vec3 bl=vec3(.17,.47,.80),nv=vec3(.05,.13,.27);for(int i=0;i<2;i++){float x=i==0?-1.:1.;on(c,nv,el(q-vec2(x*.10,-.43),vec2(.105,.040)));on(c,vec3(.98,.60,.16),el(q-vec2(x*.10,-.43),vec2(.092,.028)));}
  vec2 w=rot(-.5-.35*sin(t*5.2)*step(.05,cat)*step(cat,4.))*(q-vec2(.25,.04))-vec2(.05,-.13);on(c,nv,el(w,vec2(.075,.19)));on(c,bl*.85,el(w,vec2(.06,.175)));on(c,nv,el(q,vec2(.300,.435)));on(c,bl,el(q,vec2(.285,.42)));on(c,vec3(.97,.99,1.),el(q-vec2(-.02,-.10),vec2(.205,.29)));for(int i=0;i<2;i++){float x=i==0?-1.:1.;on(c,vec3(.97,.99,1.),el(q-vec2(-.02+x*.095,.17),vec2(.105,.115)));float bk=step(.96,fract(t*.27));vec2 e=q-vec2(-.035+x*.085,.18);on(c,nv,bk>.5?abs(e.y)+max(abs(e.x)-.04,0.)-.008:el(e,vec2(.036,.050)));on(c,vec3(1.),length(e-vec2(-.010,.018))-.012);}vec2 k=q-vec2(-.035,.085);float op=.02+.03*max(0.,sin(t*9.))*step(fract(t*.2),.6);on(c,vec3(.80,.40,.06),max(abs(k.x)*.8+abs(k.y+op*.5)*1.-.055,k.y));on(c,vec3(1.,.66,.18),max(abs(k.x)*.75+abs(k.y)*1.2-.058,-k.y));
  on(c,vec3(.85,.10,.16),max(abs(q.x+.03)-.075,abs(q.y+.045)-.0*1.-abs(q.x+.03)*.55-.006));on(c,vec3(.85,.10,.16),length(q-vec2(-.03,-.045))-.020);vec2 ha=vec2(-.27,-.02+.02*sin(t*3.));w=rot(.9)*(q-ha);on(c,nv,el(w,vec2(.06,.14)));on(c,bl*.85,el(w,vec2(.046,.125)));on(c,vec3(.12),sg(q,ha+vec2(-.06,.03),ha+vec2(-.02,-.09))-.014);on(c,vec3(.75,.77,.8),length(q-ha-vec2(-.066,.055))-.036);}
 // the audience
 for(int i=0;i<9;i++){float f=float(i);vec2 q=p-vec2(-1.3+f*.32+.05*sin(f*5.),-1.03+.03*sin(t*2.+f*1.7)+.05*step(3.,cat)*step(cat,6.)*abs(sin(t*7.+f)));float d=min(length(q-vec2(0.,.10))-.085,el(q+vec2(0.,.05),vec2(.14,.11)));on(c,vec3(.03,.08,.17),d);}
 return c;}`,
  // a long, slow film about the sea
  whale: `float whale(vec2 p,float t,out float back){float sw=sin(t*.8);p.y-=.03*sin(p.x*2.2-t*.8);float x=clamp((p.x+.95)/1.9,0.,1.);float th=.245*pow(sin(pow(x,.62)*PI),.85)+.016;float mid=.03*sin(x*3.)-.05*smoothstep(.0,.3,.3-x)*sw;float d=(abs(p.y-mid)-th)*.8;d=max(d,abs(p.x)-.95);vec2 q=p-vec2(-.98,mid-.05*sw);float fl=min(sg(q,vec2(.08,0.),vec2(-.13,.13-.05*sw)),sg(q,vec2(.08,0.),vec2(-.13,-.09-.05*sw)))-.030*smoothstep(-.16,.02,q.x);d=min(d,fl);vec2 f=p-vec2(.38,-.12);f=rot(.9+.22*sin(t*.8+1.))*f;d=min(d,el(f-vec2(-.13,.0),vec2(.20,.050)));back=(p.y-mid)/th;return d;}
vec3 pic(vec2 p,float t){float y=p.y*.5+.5;vec3 c=mix(vec3(.0,.035,.085),vec3(.03,.42,.52),pow(y,1.6));c+=vec3(.35,.75,.70)*exp(-length((p-vec2(.25,1.25))*vec2(.8,1.))*1.7)*.8;
 float a=(p.x-.25)/(1.75-p.y);float r=vn(vec2(a*9.+t*.10,t*.13))*.6+vn(vec2(a*23.-t*.16,t*.2+4.))*.4;c+=vec3(.22,.55,.52)*smoothstep(.42,.95,r)*smoothstep(-1.1,.9,p.y)*.85;
 // far off, another one
 {float b;float d=whale(vec2(-(p.x-1.2+mod(t*.018,3.)),p.y-.42)*3.4,t*.8+3.,b);c=mix(c,c*.62,smoothstep(.04,-.02,d)*.7);}
 vec2 q=vec2(p.x+.10-.22*sin(t*.055+.4),p.y-.02-.05*sin(t*.21));q=rot(-.05*sin(t*.17))*q;q*=vec2(.98,1.05);float b;float d=whale(q,t,b);if(d<.02){vec3 s=mix(vec3(.60,.72,.72),vec3(.045,.115,.165),smoothstep(-.42,.10,b));if(b<-.12&&q.x>.0)s*=.72+.28*smoothstep(.25,.6,abs(fract(b*7.+q.x*.6)-.5)*2.);float ca=pow(1.-abs(sin(q.x*13.+3.*vn(q*7.+t*.6)+t)*sin(q.y*19.-2.*vn(q*6.-t*.5))),5.);s+=vec3(.25,.55,.5)*ca*smoothstep(.1,.9,b)*.7;s*=.82+.3*vn(q*32.);s=mix(s,vec3(.62,.72,.70),smoothstep(.72,.80,vn(q*24.+9.))*.35*smoothstep(.4,.9,q.x));vec2 e=q-vec2(.66,-.045);s=mix(s,vec3(.01),smoothstep(.018,.012,length(e)));s+=.6*smoothstep(.006,.003,length(e-vec2(-.004,.005)));s=mix(s,vec3(.02,.05,.07),smoothstep(.007,.002,abs(q.y+.085+.10*(q.x-.6)))*smoothstep(.52,.6,q.x)*.8);s=mix(s,c,.20);c=mix(c,s,smoothstep(.008,-.006,d));}
 // a shoal that minds your hand
 vec2 m=uM.z>0.?uM.xy:vec2(3.);for(int i=0;i<26;i++){float f=float(i);vec2 h=vec2(-.55+.65*sin(t*.23+f*.12)+.30*sin(f*2.4+t*.3),-.55+.16*sin(f*1.7+t*.5)+.10*sin(t*.31));vec2 w=h-m;h+=w/max(length(w),.01)*.42*exp(-dot(w,w)*7.);vec2 z=(p-h)*vec2(1.,1.5);float k=el(z,vec2(.036,.012));k=min(k,max(abs(z.y)-(-.030-z.x)*.9,max(-z.x-.055,z.x+.028)));c=mix(c,mix(vec3(.75,.92,.85),vec3(.08,.30,.38),h1(f)),smoothstep(.006,-.004,k)*.85);}
 for(int i=0;i<14;i++){float f=float(i),u=fract(t*.05*(1.+h1(f))+h1(f*3.));vec2 h=vec2(-1.3+2.6*h1(f*7.)+.03*sin(t+f),-1.+2.*u);c+=vec3(.5,.8,.8)*smoothstep(.011,.004,length(p-h))*.30;}
 c*=.93+.07*vn(vec2(t*9.,1.));float hair=smoothstep(.004,.0,abs(p.x-.7-.02*sin(p.y*9.)+floor(t*1.3)*.37-floor(floor(t*1.3)*.37)))*step(.86,h1(floor(t*3.)));c=mix(c,vec3(.75,.85,.8),hair*.3);return c*vec3(.98,1.,.95);}`,
  // pages of text, for people who cannot sleep
  text: `vec3 pic(vec2 p,float t){vec3 c=vec3(.0,.0,.012);vec2 q=uv;q.y=1.-q.y;vec3 k=uX.x<.5?vec3(.05,.12,.95):vec3(.88,.10,.10),y=uX.x<.5?vec3(1.,.95,.10):vec3(.10,.95,.98);if(q.y>.105&&q.y<.262){c=k;vec2 cell=vec2(80.,60.);vec2 u=(floor(uv*cell)+.5)/cell;vec2 z=(u-.5)*vec2(2.6667,2.);float d=uX.x<.5?L(z).b:L(z).a;float seen=step(floor(u.x*80.),uAge*110.);if(d<.040&&seen>.5)c=y;}
 if(q.y>.952){float i=floor(q.x*4.);c=i<1.?vec3(.9,.08,.08):i<2.?vec3(.05,.85,.15):i<3.?vec3(.95,.9,.08):vec3(.08,.85,.95);}
 return c;}`,
  // nothing on. Or so it seems: the shape can only be seen because it moves
  snow: `float thing(vec2 p,float t){float x=uX.x;float st=t*3.;vec2 b=vec2(x,-.06+abs(sin(st))*.05);vec2 q=p-b;float d=length(q)-.42;vec2 k=rot(-.42)*q;d=min(d,bx(k-vec2(0.,.44),vec2(.14,.09),.02));for(int i=0;i<2;i++){float a=st+float(i)*PI;vec2 f=vec2((i==0?-.14:.14)+.16*cos(a),-.56+.10*max(0.,sin(a)));d=min(d,sg(q,vec2(i==0?-.14:.14,-.3),f)-.045);d=min(d,el(q-f-vec2(.05,0.),vec2(.13,.06)));}vec2 s=rot(t*1.5)*(q-vec2(.62,.62));d=min(d,sg(q,vec2(.2,.48),vec2(.45,.72))-.03);d=min(d,sg(q,vec2(.45,.72),vec2(.62,.62))-.03);return min(d,star6(s,.16,.045));}
vec3 pic(vec2 p,float t){vec2 g=floor(uv*vec2(200.,150.));float d=thing(p,t),in_=smoothstep(.015,-.015,d);float fr=floor(t*24.);float n=h2(g+fr*vec2(7.13,3.77)),m=h2(g*1.+vec2(floor(t*22.),0.)*-1.+91.);float hand=uM.z>0.?smoothstep(.55,.15,length(p-uM.xy)):0.;float still_=mix(.80,1.,hand);float v=mix(n,m,in_*still_);v=v*v*.95;vec3 c=vec3(v)*vec3(.93,.98,1.08);c+=.06*sin(uv.y*9.+t*2.)+.03;
 // your hand holds the aerial still
 if(hand>0.){vec3 k=mix(vec3(.55,.62,.72)*(.5+.5*uv.y),vec3(.06),in_);vec2 q=p-vec2(uX.x,-.06+abs(sin(t*3.))*.05);for(int i=0;i<2;i++)k=mix(k,vec3(.95),ed(el(q-vec2(i==0?-.08:.10,.05),vec2(.05,.085))));for(int i=0;i<2;i++)k=mix(k,vec3(.02),ed(length(q-vec2(i==0?-.065:.115,.045))-.028));c=mix(c,k+(n-.5)*.35,hand*.85);}return c*.86;}`,
  // the test card, and the right time
  card: `vec3 pic(vec2 p,float t){vec2 g=abs(fract(p*4.5+.5)-.5);vec3 c=vec3(.42);c=mix(c,vec3(.92),smoothstep(.035,.018,min(g.x,g.y)));if(abs(p.y)>.89||abs(p.x)>1.222)c=mod(floor((abs(p.x)>1.222?p.y:p.x)*4.5+.5),2.)<1.?vec3(.95):vec3(.04);
 float r=length(p);if(r<.86){c=vec3(.42);float x=p.x/.86*.5+.5;if(p.y>.44){c=mod(floor(p.x*9.+.0),2.)<1.?vec3(.95):vec3(.05);if(p.y<.56)c=vec3(.95);}else if(p.y>.14){float k=floor(x*8.);c=k<1.?vec3(.95):k<2.?vec3(.90,.88,.08):k<3.?vec3(.08,.85,.88):k<4.?vec3(.08,.82,.12):k<5.?vec3(.85,.10,.80):k<6.?vec3(.88,.10,.08):k<7.?vec3(.08,.10,.82):vec3(.04);}else if(p.y>-.42)c=vec3(.035);else if(p.y>-.60){c=vec3(floor(x*9.)/8.);}else{float f=10.+floor(x*5.)*13.;c=vec3(.5+.48*sin(p.x*f*2.2));}
  if(abs(r-.86)<.012)c=vec3(.95);}
 // the clock: the ring and the star from the studio's mark, telling the time
 vec2 q=p-vec2(0.,.62);float d=length(q);on(c,vec3(.05),d-.255);on(c,vec3(.96,.94,.90),d-.243);on(c,vec3(1.,.355,.12),d-.212);float a=mod(atan(q.x,q.y),TAU/12.);on(c,vec3(.07),max(abs(d-.185)-.018,abs(a-TAU/24.)*-1.+TAU/24.-.05));vec2 hh=vec2(sin(uX.x),cos(uX.x)),mm=vec2(sin(uX.y),cos(uX.y)),ss=vec2(sin(uX.z),cos(uX.z));on(c,vec3(.07),sg(q,-hh*.02,hh*.105)-.013);on(c,vec3(.07),sg(q,-mm*.02,mm*.165)-.009);on(c,vec3(.97,.95,.90),star6(rot(-uX.z)*q,.050,.0125));on(c,vec3(.97,.95,.90),sg(q,vec2(0.),ss*.175)-.005);return c;}`,
};
export const show = k => S + SHOWS[k];

// down the cable: brightness and colour share one wire, so each leaks into the other, and a tired tape makes it worse
export const CABLE = HEAD + `out vec4 o;uniform sampler2D tS,tO;uniform float uT,uBad,uSw,uFrame,uKeep,uMono;uniform vec3 uPow;uniform vec2 uN;
#define N uN
vec3 yiq(vec3 c){return vec3(dot(c,vec3(.299,.587,.114)),dot(c,vec3(.596,-.274,-.322)),dot(c,vec3(.211,-.523,.312)));}
void main(){vec2 v=(uv-.5)/uPow.xy+.5;bool off=max(abs(v.x-.5),abs(v.y-.5))>.5;float ln=floor(v.y*240.);float bad=uBad;float roll=uSw<.55?(.55-uSw)*(.55-uSw)*2.6:0.;v.y=fract(v.y+roll+bad*.10*sin(uT*1.3)*step(.55,bad));
 float hook=exp(-(1.-v.y)*16.);v.x+=bad*(.050*hook*sin(uT*3.+v.y*40.)+.006*(h1(ln+floor(uT*30.))-.5)+.018*sin(v.y*7.+uT*2.)*bad);float bar=fract(uT*.13)*1.3-.15,bd=smoothstep(.075,.0,abs(uv.y-bar))*bad;v.x+=bd*.09*(h1(ln*3.+floor(uT*24.))-.3);v.x+=(uSw<.3?(.3-uSw)*.5*(h1(ln+floor(uT*40.))-.5):0.);
 vec2 px=vec2(v.x*N.x,ln);float ph=PI*.5*floor(px.x)+PI*mod(ln+uFrame,2.),Y=0.,W=0.,I=0.,Q=0.,Z=0.;float ghost=.10+.10*bad;
 for(int i=-6;i<=6;i++){float f=float(i);vec3 k=yiq(textureLod(tS,vec2(v.x+f/N.x,v.y),0.).rgb);float a=ph+PI*.5*f,s=k.x+k.y*cos(a)+k.z*sin(a);s+=(h2(vec2(floor(px.x)+f,ln)+fract(uT*13.)*77.)-.5)*(.045+.30*bd+.05*bad);float w=abs(f)<1.5?1.:abs(f)<2.5?.5:0.;w*=.25;Y+=s*w;W+=w;float z=.5+.5*cos(f*PI/7.);I+=s*cos(a)*z;Q+=s*sin(a)*z;Z+=z;}
 float y0=yiq(textureLod(tS,v,0.).rgb).x;Y=mix(Y/W,y0,.62)+(y0-Y/W)*.45;I=I/Z*2.;Q=Q/Z*2.;float gh=yiq(textureLod(tS,vec2(v.x-.022,v.y),0.).rgb).x;Y+=(gh-Y)*ghost*.22;float cs=(1.-.75*bad*step(.5,fract(uT*.37+v.y*2.)))*(1.-uMono)*1.12;I*=cs;Q*=cs;
 vec3 c=vec3(Y+.956*I+.621*Q,Y-.272*I-.647*Q,Y-1.106*I+1.703*Q);float sn=h2(floor(vec2(uv.x*300.,ln))+floor(uT*30.)*3.1);c=mix(c,vec3(sn*.9),max(bd*.75*step(.45,h2(vec2(ln,floor(uT*24.)))),smoothstep(.42,.10,uSw)));if(off)c=vec3(0.);c*=uPow.z;
 vec3 old=textureLod(tO,uv,0.).rgb;o=vec4(max(clamp(c,0.,1.),old*uKeep),1.);}`;
