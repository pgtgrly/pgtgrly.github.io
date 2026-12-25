// The same plate seen from the mould's own height. The veins become a landscape: their thickness is baked into four nested height maps
// round the camera, a fine net of triangles is lifted by them, and light comes through them from a low lamp ahead.
import { HEAD, FLAT, LIB, BACK, bench } from './light.js';
const CAM = `uniform vec3 uE,uR,uU,uF;uniform vec4 uB;vec4 lay(vec3 P){vec3 d=P-uE;float z=dot(d,uF);return vec4(dot(d,uR)*uB.x/uB.z,dot(d,uU)*uB.x/uB.w,z*1.0002-2.*uB.y,z);}
`; // eye, right, up, ahead; focal length, near, half width, half height
// where the one vein runs that everything follows, and the ground beyond it that the red one holds
const WAY = `uniform float uX;float way(float d){return uX*(78.*sin(d/430.+.6)+24.*sin(d/171.+2.))*ss(650.,1500.,d);}
`;
export const way = (d, X) => {
  const t = Math.min(1, Math.max(0, (d - 650) / 850));
  return X * (78 * Math.sin(d / 430 + 0.6) + 24 * Math.sin(d / 171 + 2)) * t * t * (3 - 2 * t);
};

/* ---- the bake ---- */
const SEG_V =
  HEAD +
  `in vec2 a;in vec4 b;in vec4 c;uniform vec4 uW;uniform vec2 uEye;out vec2 q;flat out float h;flat out vec4 k;flat out vec2 dr;flat out float lo;void main(){vec2 d=b.zw-b.xy;lo=max(uW.w*.9,length((b.xy+b.zw)*.5-uEye)*.0078);float l=length(d);vec2 t=l>.01?d/l:vec2(1.,0.),n=vec2(-t.y,t.x);float m=max(max(c.x,c.y),lo)*2.6+uW.w*2.;h=l*.5;q=a*vec2(h+m,m);k=c;dr=t;vec2 p=(b.xy+b.zw)*.5+t*q.x+n*q.y;gl_Position=vec4((p-uW.xy)/uW.z*2.-1.,0.,1.);}`;
const SEG_F =
  HEAD +
  `in vec2 q;flat in float h;flat in vec4 k;flat in vec2 dr;flat in float lo;out vec4 o;void main(){float x=clamp(q.x/max(h,.001)*.5+.5,0.,1.),r=mix(k.x,k.y,x),w=max(r,lo),d=length(vec2(max(abs(q.x)-h,0.),q.y))/w,p=d<1.?sqrt(1.-.97*d*d):.173*exp(-(d-1.)*3.4);p*=r*sqrt(r/w)*1.02;float in_=step(d,1.6)*step(.01,abs(k.w));vec2 f=(dr*k.w*.5+.5)*in_;o=k.z<.5?vec4(p,0.,f):vec4(0.,p,f);}`;
const SOIL =
  HEAD +
  LIB +
  WAY +
  `in vec2 uv;out vec4 o;uniform sampler2D uA;uniform vec4 uW,uFy,uFr,uOat[12],uSalt[5];uniform float uTime;uniform vec4 uLane;
float smax(float a,float b,float k){k=min(k,max(a,b)+.001);float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
// the edge of an advancing sheet: round lobes on round lobes, with sharp bays between them
float lob(float x,float s){x+=60.*(vn(vec2(x*.004,s))-.5);float t=uTime*.05;return uFy.w*(abs(sin(x*.0079+1.+s))-.62)+36.*(abs(sin(x*.0235+3.*vn(vec2(x*.006,s+4.))+t*.6))-.62)+11.*(abs(sin(x*.071+5.*vn(vec2(x*.02,s+t))))-.62)+7.*(vn(vec2(x*.16,s+uTime*.06))-.5);}
float dome(float x){return x<=0.?0.:x<1.?sqrt(1.-(1.-x)*(1.-x)):1.;}float cord(float v,float w){float e=abs(v-.5)/w;return e<1.?sqrt(1.-e*e):0.;}
// behind the front it opens into a net
float open_(vec2 w,float a,float sd){vec2 q=w*.0125+sd;q+=.9*(vec2(vn(q*1.7),vn(q*1.7+5.))-.5);float T=mix(.62,.0,a);return cord(fb(q*1.7),max(T,.001))*ss(.02,.22,T);}
// the wall only follows the slow part of that, so it bulges and does not pleat
float slow(float x){x+=60.*(vn(vec2(x*.004,1.))-.5);return uFy.w*(sqrt(pow(sin(x*.0079+2.),2.)+.02)-.62)+30.*(sqrt(pow(sin(x*.0235+3.*vn(vec2(x*.006,5.))+uTime*.03),2.)+.06)-.62);}
// the tide: a thin fan with veins spreading in it, and behind that a wall of slime higher than we are
float tide(vec2 w,float d){float l=lob(w.x,1.),s=d-uFy.x+l;if(s<-34.)return 0.;float l0=slow(w.x),g=clamp((slow(w.x+6.)-l0)/6.,-1.6,1.6),n=s/sqrt(1.+g*g*.6),n0=(d-uFy.x+l0)/sqrt(1.+g*g*.6),x=w.x-clamp(s,0.,260.)*.40*g,fa=ss(5.,1.2,uW.w),b=ss(240.,900.,s+uFy.y*ss(900.,1400.,d));
float fan=n<0.?1.2*ss(-34.,0.,n):max(1.2,6.5*dome(n/10.));fan+=ss(6.,40.,n)*(6.5*cord(vn(vec2(x*.040+.9*vn(w*.012),s*.004+2.)),.075)+3.8*cord(vn(vec2(x*.10+3.+.8*vn(w*.02),s*.008)),.085));
float q=(n0-46.-22.*(vn(vec2(x*.021,s*.014+uTime*.03))-.5)-16.*(vn(vec2(x*.048,s*.040+7.))-.5))/112.,top=uLane.w*(.62+.72*vn(vec2(w.x*.0056+1.7,2.))),wall=q<=0.?0.:top*(q<1.?pow(dome(q),.86):mix(.10,1.,exp(-(q-1.)/2.4)));
wall*=1.+.26*(vn(vec2(x*.030,s*.024+uTime*.04))-.5)+.13*(vn(vec2(x*.062,s*.050+4.))-.5);wall+=ss(.02,.25,q)*(7.*cord(vn(vec2(x*.034+3.+.7*vn(w*.02),s*.007)),.10)+4.*cord(vn(vec2(x*.078+9.+.8*vn(w*.03),s*.014)),.10));float h=smax(fan,wall,9.)*(n<0.?1.:open_(w,b,2.));
return mix(h,min(h,8.),exp(-pow((w.x-uLane.x)/82.,2.))*ss(330.,130.,d-uLane.y)*uLane.z);}
float sheet(vec2 w,float s,float sd){if(s<-70.)return 0.;float re=0.;if(s<14.){vec2 q=vec2(w.y*.034+.02*s+1.3*vn(w*.02),w.x*.004+sd);float L=.35+1.1*vn(q*vec2(.7,1.)+3.);re=(3.2+4.2*vn(q*1.3+8.))*cord(vn(q),.075)*ss(-70.*L,-8.,s);}if(s<-34.)return re;float fa=ss(5.,1.2,uW.w),h=s<0.?1.2*ss(-34.,0.,s):max(1.2,mix(5.,15.,exp(-max(s-13.,0.)/30.))*dome(s/13.));{vec2 q=w*.0205+sd;q+=.9*(vec2(vn(q*1.6),vn(q*1.6+5.))-.5);h*=cord(fb(q*1.6),mix(mix(.62,.17,ss(14.,130.,s)),.09,ss(160.,700.,s)));h=smax(h,re,2.);}
float f=ss(6.,50.,s)*(1.-.45*ss(300.,760.,s));h=smax(h,12.*f*cord(vn(vec2(w.x*.052+3.*vn(w*.011),w.y*.0085+sd)),.06),4.);h=smax(h,6.5*f*cord(vn(vec2(w.x*.12+4.*vn(w*.02+3.),w.y*.020+sd)),.075),3.);h*=1.+fa*(.26*(vn(w*.12)-.5)+.16*(vn(w*.33)-.5));return h;}
void main(){vec2 w=uW.xy+uv*uW.z,e=vec2(.62)/vec2(textureSize(uA,0));vec4 a=.25*(textureLod(uA,uv+e,0.)+textureLod(uA,uv-e,0.)+textureLod(uA,uv+vec2(e.x,-e.y),0.)+textureLod(uA,uv+vec2(-e.x,e.y),0.));float d=-w.y;vec2 y=a.rg*(1.+.16*(vn(w*.041)-.5)+.10*(vn(w*.13)-.5));
if(uFy.z>0.)y.r=smax(y.r,tide(w,d),6.);
if(uFr.z>0.){float x=w.x-way(d)-uFr.y,s=min(d-uFr.x+lob(w.x,7.)*.6,x+.42*lob(d*1.25,9.)+7.*(vn(vec2(d*.055,x*.02))-.5));if(x<900.)y.g=smax(y.g,sheet(w,s,8.)*uFr.z,5.);}
for(int i=0;i<12;i++){vec4 t=uOat[i];if(t.w==0.)continue;float r=length((w-t.xy)*vec2(1.,1.25))-t.z*.72,c=abs(t.w);float up=c*min(24.,t.z*.24)*exp(-max(r,0.)/(t.z*.17+4.))*(.8+.4*vn(w*.06));if(t.w>0.)y.r=smax(y.r,up,7.);else y.g=smax(y.g,up,7.);}
for(int i=0;i<5;i++){vec4 t=uSalt[i];if(t.w>0.){float a=ss(.95,1.55,length(w-t.xy)/t.z+.35*(vn(w*.05+t.xy)-.5)),b=exp(-pow((length(w-t.xy)/t.z-1.75)/.28,2.));y=mix(y,y*a*(1.+.35*b),t.w);}}
float h=max(y.r,y.g);h+=.55*(vn(w*.62)-.5)*ss(1.,6.,h);vec2 f=a.ba;o=vec4(h,y.g/(y.r+y.g+.02),f);}`;

/* ---- reading it back ---- */
const HAT = `uniform highp sampler2DArray uH;uniform vec4 uK[4];uniform float uTime;
vec4 hat(vec2 w){for(int i=0;i<4;i++){vec2 u=(w-uK[i].xy)/uK[i].z;float e=max(abs(u.x-.5),abs(u.y-.5));if(e<.485||i==3){vec4 a=textureLod(uH,vec3(u,float(i)),0.);float f=ss(.42,.485,e);if(f>0.&&i<3)a=mix(a,textureLod(uH,vec3((w-uK[i+1].xy)/uK[i+1].z,float(i+1)),0.),f);return a;}}return vec4(0.);}
// it breathes: every vein swells and slackens, out of step along its length
float beat(vec2 w){return 1.+.075*sin(uTime*.85+w.y*.0065+w.x*.004+2.5*vn(w*.004));}
float bic(vec2 u,float l){vec2 M=vec2(textureSize(uH,0).xy);vec2 p=u*M-.5,i=floor(p),f=p-i;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w2=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,w3=f*f*f/6.,g0=w0+w1,g1=w2+w3,h0=(i-.5+w1/g0)/M,h1=(i+1.5+w3/g1)/M;return (textureLod(uH,vec3(h0,l),0.).r*g0.x+textureLod(uH,vec3(h1.x,h0.y,l),0.).r*g1.x)*g0.y+(textureLod(uH,vec3(h0.x,h1.y,l),0.).r*g0.x+textureLod(uH,vec3(h1,l),0.).r*g1.x)*g1.y;}
float fine(vec2 w){vec2 u=(w-uK[0].xy)/uK[0].z;float e=max(abs(u.x-.5),abs(u.y-.5));if(e<.42)return bic(u,0.);if(e<.485)return mix(bic(u,0.),hat(w).r,ss(.42,.485,e));u=(w-uK[1].xy)/uK[1].z;e=max(abs(u.x-.5),abs(u.y-.5));return e<.42?bic(u,1.):hat(w).r;}
`;
// how it takes the light: the lamp is behind it, so thin places burn yellow and thick ones go to amber, or to ruby
const FLESH = `const vec3 LB=vec3(.0990,-.9900,.0990);uniform vec3 uL;uniform float uRow,uSlide,uDim;
vec3 sky(vec3 d){vec3 c=back(d,uSlide,uRow);float x=d.x-.10,g=exp(-x*x*5.),lip=.066+.16*x*x,k=1.-.75*uRow;float in_=ss(lip+.0015,lip-.0015,d.z)*ss(-.002,.002,d.z),v=d.z/lip;
c=mix(c,c*vec3(.86,.80,.74)+vec3(1.,.58,.19)*g*(.05+.16*pow(1.-abs(clamp(v,0.,1.)*2.-1.),6.)+.10*ss(.80,1.,v)+.05*(.5+.5*sin(d.x*90.+3.*sin(d.x*23.)))*ss(1.,.3,v)),in_*k);
c+=vec3(1.,.72,.34)*g*k*(.80*exp(-pow((d.z-lip)/.0013,2.))+.30*exp(-pow((d.z-lip+.0085)/.0022,2.))+.16*exp(-pow((d.z-.010-.05*x*x)/.0022,2.)));
for(int i=0;i<2;i++){float z=i<1?13.:8.;vec2 p=vec2(d.x*z+float(i)*5.3+uSlide*(.5+float(i)),d.z*z),j=floor(p),f=p-j-.5;f+=(vec2(h2(j),h2(j+7.))-.5)*.5;float r=.10+.13*h2(j+3.),k=ss(r,r-.045,length(f))*(.55+.45*ss(r*.4,r,length(f)));c+=vec3(1.,.55,.16)*k*step(.62,h2(j+11.))*exp(-x*x*9.)*exp(-pow((d.z-.04)/.05,2.))*.16*(1.-uRow);}return c*uDim;}
vec3 glint(vec3 R){float a=max(dot(R,normalize(vec3(.10,-1.,.045))),0.);return vec3(1.,.86,.60)*(pow(a,900.)*9.+pow(a,90.)*.9);}
vec3 room(vec3 R){vec3 c=sky(vec3(R.xy,abs(R.z)))+glint(R);float w=ss(.52,.44,abs(R.x+.12))*ss(.56,.64,R.z)*ss(.985,.94,R.z);c+=vec3(.80,.90,1.)*w*1.15*uDim;return c;}
// P on the skin, N its slope, t how much slime the lamp shines through to get here, r 0 yellow 1 red, g the grains inside, m the wet
vec3 flesh(vec3 P,vec3 N,vec3 V,float t,float r,float g,float th){vec3 al=mix(vec3(1.,.54,.020),vec3(.30,.007,.012),r),si=mix(vec3(.0030,.0125,.110),vec3(.0085,.062,.090),r),dp=mix(vec3(.86,.25,.005),vec3(.46,.012,.007),r),pale=mix(vec3(1.,.74,.16),vec3(.98,.190,.035),r);t*=1.+1.3*exp(-t/55.);
vec3 L=normalize(uL-P),H=normalize(L+V);float nv=max(dot(N,V),0.),nl=dot(N,L),fw=.42+1.25*pow(max(dot(-V,LB),0.),4.);
vec3 thr=exp(-si*t*1.05),k=al*(pow(max(nl,0.),1.35)*.30+.075*ss(-.9,1.,nl));
k+=mix(dp,pale,exp(-t*.055))*thr*vec3(2.05,1.62,1.05)*fw*.60;k+=al*vec3(1.,.72,.34)*pow(1.-nv,2.)*.30*exp(-t*.03);
k*=.62+.74*g;k=mix(k,k*vec3(1.04,.84,.50),ss(.5,0.,g)*.7);
vec3 R=reflect(-V,N);float F=.028+.972*pow(1.-nv,5.);k=k*(1.-F*.7)+room(R)*F*1.15+vec3(.85,.93,1.)*ss(.52,.40,abs(R.x+.12))*ss(.52,.70,R.z)*ss(.995,.93,R.z)*.055;k+=vec3(1.,.97,.9)*(pow(max(dot(N,H),0.),420.)*2.4+pow(max(dot(N,H),0.),60.)*.16);return k*mix(.5,1.,uDim);}
vec3 far_(vec3 k,vec3 V,float d){float f=1.-exp(-pow(d/1750.,1.7));return mix(k,sky(normalize(vec3(-V.xy,.052)))*.62+vec3(.010,.005,.003)*uDim,f*.86);}
`;

/* ---- the ground ---- */
const LAND_V =
  HEAD +
  LIB +
  CAM +
  HAT +
  `in vec2 a;uniform vec4 uGr;out vec2 w;void main(){float r=uGr.x*exp(a.y*uGr.y);vec2 f=normalize(uF.xy),s=normalize(uR.xy);w=uE.xy+f*r+s*a.x*(r*uGr.z+34.);gl_Position=lay(vec3(w,hat(w).r*beat(w)));}`;
const LAND_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  HAT +
  FLESH +
  `in vec2 w;out vec4 o;uniform sampler2D uM;uniform vec2 uPix;
void main(){float b=beat(w);vec4 q=hat(w);float h=q.r*b;vec3 P=vec3(w,h),V=uE-P;float d=length(V);V/=d;float px=d/uB.x,e=max(px*.75,.38);
float hx=fine(w+vec2(e,0.))-fine(w-vec2(e,0.)),hy=fine(w+vec2(0.,e))-fine(w-vec2(0.,e));vec2 G=vec2(hx,hy)*b/(2.*e);float dt=ss(420.,60.,d);{vec2 wz=vec2(w.x,w.y-h);G+=(vec2(vn(wz*.7+3.),vn(wz*.7+9.))-.5)*.115*dt*ss(1.,4.,h)*(1.+dot(G,G)*.6);}vec3 N=normalize(vec3(-G,1.));if(dot(N,V)<.02)N=normalize(N+V*(.02-dot(N,V)));
float t=0.,s=1.2,ds=2.;for(int i=0;i<9;i++){vec3 Q=P+LB*s;t+=ds*ss(-1.2,2.4,hat(Q.xy).r*b-Q.z);s+=ds;ds*=1.6;}
float m=ss(.9,2.8,h),r=q.g;vec3 k=vec3(0.);
if(m>0.){// what is carried inside runs one way, slows, and runs back
vec2 fl=q.b+q.a>.05?q.ba*2.-1.:vec2(0.);float sp=min(length(fl),1.);fl=sp>.05?fl/length(fl):vec2(0.);float su=sin(uTime*.62),c1=fract(uTime*.4),c2=fract(uTime*.4+.5);vec2 v=fl*46.*su,al=vec2(dot(w,fl),dot(w,vec2(-fl.y,fl.x)));vec2 z=vec2(.055,.42);float g;if(sp>.05){vec2 a1=al-vec2(46.*su*(c1-.5),0.),a2=al-vec2(46.*su*(c2-.5),0.);g=mix(vn(a1*z)*.6+vn(a1*z*2.7+5.)*.4,vn(a2*z+31.)*.6+vn(a2*z*2.7+9.)*.4,abs(c1*2.-1.));}
else{vec2 u=vec2(w.x+14.*vn(w*.02),h*1.05-w.y+62.*su);float ch=1.-min(abs(vn(vec2(u.x*.052,u.y*.0075))-.5)*5.,1.);g=.46*vn(u*vec2(.050,.016))+.30*vn(u*vec2(.11,.034)+7.)+.14*vn(u*vec2(.27,.11)+3.)+.26*ch*vn(u*vec2(.17,.030)+11.);}
g=mix(g,.5,ss(600.,1500.,d));g=ss(.20,.76,g);
k=flesh(P,N,V,t,r,g,h);}
if(m<1.){vec2 rp=(vec2(vn(w*.021),vn(w*.021+4.))-.5)*.030+(vec2(vn(w*.42),vn(w*.42+4.))-.5)*.016*dt;vec3 n=normalize(vec3(rp-G*.35,1.)),R=reflect(-V,n);float nv=max(dot(n,V),0.),F=.030+.970*pow(1.-nv,4.6);
vec2 uvm=gl_FragCoord.xy*uPix;vec3 rf=(textureLod(uM,uvm+vec2(rp.x*.20,rp.y*.55),0.).rgb*2.+textureLod(uM,uvm+vec2(rp.x*.20,rp.y*.55+.006),0.).rgb+textureLod(uM,uvm+vec2(rp.x*.20,rp.y*.55-.006),0.).rgb)*.25+glint(R)*.5;
float u=2.5,pu=0.;for(int i=0;i<14;i++){vec3 Q=P+R*u;vec4 y=hat(Q.xy);if(y.r>Q.z+.4){for(int j=0;j<4;j++){float m_=(pu+u)*.5;if(hat(P.xy+R.xy*m_).r>P.z+R.z*m_)u=m_;else pu=m_;}Q=P+R*(u+1.5);y=hat(Q.xy);float z=clamp(Q.z/max(y.r,.1),0.,1.);vec3 a=mix(mix(vec3(.95,.20,.006),vec3(1.,.52,.03),z),mix(vec3(.55,.02,.01),vec3(.85,.08,.04),z),y.g)*(.62+.76*vn(vec2(Q.x*.06,Q.z*.05)));rf=mix(rf,a*(.30+.70*z*z)*(1.-.5*ss(200.,1500.,d)),ss(-.5,2.+u*.06,y.r-Q.z)*.92);break;}pu=u;u*=1.5;}
vec3 si=mix(vec3(.0040,.0155,.120),vec3(.0055,.085,.062),r),th=exp(-si*t*1.6);float bl=textureLod(uH,vec3((w+LB.xy*20.-uK[2].xy)/uK[2].z,2.),0.).r;float rr=textureLod(uH,vec3((w+LB.xy*20.-uK[2].xy)/uK[2].z,2.),0.).g;
vec3 fl=vec3(.0055,.0050,.0044)*(.6+.8*vn(w*.05))+mix(vec3(.30,.13,.006),vec3(.24,.012,.02),rr)*min(bl/16.,1.)*.15*th;fl*=uDim;
fl=fl*(1.-F)+rf*F*.92*mix(vec3(1.),th,.55*ss(4.,30.,t));
float fm=ss(.03,.5,h)*(1.-m),ir=h*1.7+.8*vn(w*.05)+nv*.8;fl+=fm*(.5+.5*cos(6.283*(ir+vec3(0.,.33,.67))))*(.009+.055*F)*uDim;fl+=fm*mix(vec3(.17,.10,.006),vec3(.15,.008,.014),r)*.5*uDim;
k=mix(fl,k,m);}
k=far_(k,V,d);o=vec4(max(k,0.),d);}`;

/* ---- oat flakes, as big as boulders from here ---- */
const OAT_V =
  HEAD +
  LIB +
  CAM +
  `in vec3 a;in vec4 b;in vec4 c;uniform float uFlip,uTime;out vec3 vP,vN,vQ;out vec4 vK;
uniform float uNone;float R,sd,cv,top,hi;mat3 O;vec3 flake(vec3 D,float s){vec3 p=D*vec3(1.,.70,.13);p.z*=1.-.35*dot(D.xy,D.xy);float e=length(D.xy);p.xy*=1.+.16*(vn(D.xy*1.8+s*9.)-.5)*e+.05*(vn(D.xy*6.+s*3.)-.5)*e;{float an=atan(D.y,D.x),n1=pow(vn(vec2(an*2.3,s*11.)),6.)*.55+pow(vn(vec2(an*3.7+3.,s*7.)),8.)*.5;p.xy*=1.-(n1*.62*(1.-.75*min(cv*1.4,1.))+.15*exp(-an*an*50.))*ss(.72,1.,e);}p.z+=.13*(p.x*p.x-.25)+.10*(p.y*p.y)*sin(s*9.)+.030*sin(p.x*6.+s*5.)*e+.022*sin(p.y*11.+p.x*4.)*e;p*=1.+.010*(vn(p.xy*vec2(5.,16.)+s*7.)-.5)+.04*(fb(p.xy*3.+s)-.5);return p;}
vec4 put(float ph,float th){vec3 D=vec3(sin(ph)*cos(th),sin(ph)*sin(th),cos(ph)),q=O*flake(D,sd)*R;vec3 n=O*normalize(D*vec3(1.,1.4,3.));q.z+=hi;float lv=cv*1.55-.18+.16*n.y*-1.+.30*(vn(q.xy*.021+sd*5.)-.5)+.12*(vn(vec2(atan(q.y,q.x)*5.,q.z*.03)+sd)-.5)-q.z/top,x=lv*top/15.,k=x<0.?0.:x<1.?sqrt(1.-(1.-x)*(1.-x)):mix(.42,1.,exp(-(x-1.)*.9));k*=.72+.4*vn(q.xz*.05+q.y*.05);return vec4(q+n*k*min(13.,R*.11),k);}
void main(){R=b.z;sd=fract(b.w);float ro_=floor(b.w)*.2,cr=cos(ro_),sr=sin(ro_);cv=c.x;float ti=c.y,sp=c.z,ct=cos(ti),st=-sin(ti),cs=cos(sp),ss_=sin(sp);O=mat3(cs,ss_,0.,-ss_,cs,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,ct,st,0.,-st,ct)*mat3(cr,sr,0.,-sr,cr,0.,0.,0.,1.);hi=R*(abs(st)*sqrt(sr*sr+.49*cr*cr)*.94+abs(ct)*.12);top=hi*2.05;float ph=a.x*3.14159,th=a.y;vec4 p=put(ph,th);float pn=clamp(ph,.09,3.05);vec3 A=put(pn+.035,th).xyz-put(pn-.035,th).xyz,B=put(pn,th+.035).xyz-put(pn,th-.035).xyz,n=cross(A,B);vec3 o0=vec3(0.,0.,hi);vec3 dn=O*normalize(vec3(sin(pn)*cos(th),sin(pn)*sin(th),cos(pn))*vec3(1.,1.4,3.));n=length(n)<1e-4?dn:normalize(n);if(dot(n,dn)<0.)n=-n;vQ=vec3(a.x,th,0.);vec3 D=vec3(sin(ph)*cos(th),sin(ph)*sin(th),cos(ph));vQ=flake(D,sd);vP=p.xyz+vec3(b.xy,c.w-2.);vK=vec4(p.w,sd,sign(uFlip),R);vP.z*=uFlip;n.z*=uFlip;vN=n;gl_Position=lay(vP);}`;
const OAT_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  'uniform float uTime;' +
  FLESH +
  `in vec3 vP,vN,vQ;in vec4 vK;uniform vec4 uRed;out vec4 o;void main(){vec3 P=vP,V=uE-P;float d=length(V);V/=d;vec3 N=normalize(vN);if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.05);vec3 L=normalize(uL-P);float s=vK.y,m=ss(.16,.42,vK.x);
vec3 k;{float fi=vn(vec2(vQ.x*9.+s,vQ.y*70.)),fr=fb(vQ.xy*vec2(9.,20.)+s*7.),sp=ss(.55,.85,fb(vQ.xy*vec2(13.,31.)+s*3.)),cr=ss(.055,.0,abs(vQ.y+.05*sin(vQ.x*3.+s)))*ss(.97,.6,abs(vQ.x))*step(0.,vQ.z+.2);vec3 c=mix(vec3(.88,.68,.42),vec3(1.,.93,.74),ss(.25,.7,fr));c*=.88+.20*fi;float ed=length(vQ.xy*vec2(1.,1.42));c=mix(c,vec3(.46,.23,.075),sp*.20+cr*.70);c=mix(c,vec3(.78,.50,.22),ss(.86,1.03,ed)*.5);float cy=vQ.y+.05*sin(vQ.x*3.+s),He=(-.070*exp(-pow(cy/.045,2.))*ss(.96,.6,abs(vQ.x))+.045*exp(-pow((abs(cy)-.13)/.085,2.))*ss(1.,.5,abs(vQ.x)))*step(0.,vQ.z+.2)+.012*fi*ss(1.05,.9,ed)+.020*fr;He*=vK.w;vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,N),r2=cross(N,dx);float de=dot(dx,r1);vec3 n=normalize(abs(de)*N-sign(de)*(dFdx(He)*r1+dFdy(He)*r2));float nl=dot(n,L),nv=max(dot(n,V),0.);k=c*(pow(max(nl,0.),1.1)*.92+.16*ss(-.8,1.,nl))*vec3(1.05,.98,.86);float ba=max(dot(n,LB),0.),pa=exp(-max(1.-ed,0.)*7.5);k+=c*vec3(1.9,1.2,.55)*ba*.9;k+=c*vec3(2.3,1.35,.50)*(.075+.95*pa)*pow(max(dot(-V,LB),0.),2.)*(.55+1.5*fi*fr)*(1.-ba);k+=vec3(1.,.52,.14)*pow(1.-nv,2.2)*(.25+.75*ss(-.4,.6,dot(n,LB)))*1.1;k*=mix(.42,1.,ss(0.,vK.w*.5,abs(P.z)));k+=vec3(1.,.95,.85)*pow(max(dot(n,normalize(L+V)),0.),22.)*.05;}
if(m>0.){float ed=1.-abs(dot(N,V)),t=vK.x*10.+9.*ss(.3,-.7,dot(N,LB))*(1.-ed)+2.;float g=.5+.35*(vn(P.xz*.10+P.y*.1+uTime*.1)-.5)+.25*(vn(P.xz*.5+3.)-.5);vec2 e1=vec2(P.x*.050+1.6*vn(P.xz*.03+s*9.),P.z*.034+P.y*.03+s*3.),e2=e1*2.3+4.;float a1=abs(vn(e1)-.5)/.085,a2=abs(vn(e2)-.5)/.10,He=(4.*(a1<1.?(1.-a1*a1)*(1.-a1*a1):0.)+1.4*(a2<1.?(1.-a2*a2)*(1.-a2*a2):0.)+3.*vn(P.xz*.12+P.y*.1))*min(1.,vK.w/90.);vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,N),r2=cross(N,dx);float de=dot(dx,r1);vec3 n=normalize(abs(de)*N-sign(de)*(dFdx(He)*r1+dFdy(He)*r2)*.8);t+=He*.9;g+=.05*He;k=mix(k,flesh(P,n,V,t,uRed.x>.5&&vP.x>uRed.y?1.:0.,g,10.),m*(.86+.14*ss(.35,.6,vK.x)));}
k=far_(k,V,d);o=vec4(max(k,0.)*uDim,d);}`;

/* ---- fruiting bodies: a stalk, and a crinkled head full of spores ---- */
const BODY_V =
  HEAD +
  LIB +
  CAM +
  `vec3 cap(float ph,float th,float s){vec3 D=vec3(sin(ph)*cos(th),sin(ph)*sin(th),cos(ph));float w=sin(D.x*4.2+s*31.+1.8*sin(D.y*3.+s*7.))+sin(D.y*4.6+s*13.+1.7*sin(D.z*3.6+s*3.))+sin(D.z*4.4+s*23.+1.8*sin(D.x*3.3));float v=sin(D.x*9.+s*17.+1.5*sin(D.z*7.))+sin(D.y*9.6+s*29.+1.6*sin(D.x*6.))+sin(D.z*8.8+s*5.);float l=exp(-w*w*6.),m=exp(-v*v*4.);return D*(.97-.25*l-.075*m*(1.-l))*vec3(1.,1.,.88);}
in vec3 a;in vec4 b;in vec4 c;uniform float uTime,uFlip;out vec3 vP,vN;out vec3 vK;out float cr;void main(){cr=1.;float up=c.x,s=b.w,h=b.z*up;vec3 P,N;float th=a.y;vec2 cd=vec2(cos(th),sin(th)),ln=vec2(cos(s*40.),sin(s*40.))*(.16+.10*sin(uTime*.7+s*20.))*h;if(a.z<.5){float t=a.x;float r=b.z*(.050-.022*t+.05*exp(-t*9.))*(.4+.6*up);P=vec3(cd*r,t*h);P.xy+=ln*t*t;N=vec3(cd,.05);}else{float ph=a.x*3.14159;float R=b.z*c.y*ss(.35,1.,up);P=cap(ph,th,s);vec3 A=cap(ph+.05,th,s)-cap(ph-.05,th,s),B=cap(ph,th+.05,s)-cap(ph,th-.05,s);N=cross(A,B);N=length(N)<1e-5?normalize(P):normalize(N);if(dot(N,P)<0.)N=-N;cr=length(P);P*=R*1.18;P+=vec3(ln,h+R*.45);}if(c.z>1.5){float R=b.z*c.y*ss(.35,1.,up);vec3 D=vec3(sin(a.x*3.14159)*cd,cos(a.x*3.14159)),q=normalize(vec3(cos(c.w),sin(c.w),-.62+.5*sin(c.w*7.)));N=D;P=D*R*(.10+.09*fract(c.w*5.3))*vec3(1.,1.,1.14)+q*R*1.07+vec3(ln,h+R*.45);if(c.z>2.5){P=D*vec3(1.,1.,.62)*b.z;P.z=max(P.z,-.02);}cr=1.;}vK=vec3(a.z,s,c.z);vP=P+vec3(b.xy,0.);vP.z*=uFlip;N.z*=uFlip;vN=N;gl_Position=lay(vP);}`;
const BODY_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  'uniform float uTime;' +
  FLESH +
  `in vec3 vP,vN,vK;in float cr;out vec4 o;void main(){vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));vec3 V=normalize(uE-vP);if(dot(fn,V)<0.)fn=-fn;vec3 N=normalize(vN),L=normalize(uL-vP),B=normalize(vec3(.10,-1.,.10));float d=distance(uE,vP),thru=pow(max(dot(-V,B),0.),5.);vec3 k;
if(vK.z>1.5){vec3 q=refract(-V,N,.75);q.z=-q.z;q.x=-q.x;vec3 R=reflect(-V,N);float f=.04+.96*pow(1.-max(dot(N,V),0.),5.);float in_=pow(max(dot(N,V),0.),1.5);k=lamp(normalize(vec3(q.x*.5,q.y,q.z*.30+.02)))*(1.-.75*in_)*.8*ss(.55,-.5,N.z)+(vK.z>2.5?vec3(.006,.004,.002):vec3(.05,.022,.004))*in_+lamp(R)*f*1.4+vec3(1.,.97,.9)*pow(max(dot(N,normalize(L+V)),0.),320.)*5.+vec3(.03,.018,.005)*(vK.z>2.5?.2:1.);}
else{N=normalize(N+(vec3(vn(vP.xy*.32+vP.z*.2),vn(vP.yz*.32+9.),vn(vP.zx*.32+5.))-.5)*(vK.x<.5?.30:.42));float nl=dot(N,L),nv=max(dot(N,V),0.),w=max(nl,0.)*.85+.16*ss(-.8,1.,nl),gr=vn(vP.xy*.9+vP.z*.9),rim=pow(1.-nv,3.),side=ss(-.35,.7,dot(N,B));vec3 c;
if(vK.x<.5){c=mix(vec3(.34,.10,.010),vec3(.95,.50,.06),ss(0.,64.,abs(vP.z)));float rib=.75+.5*vn(vec2(atan(N.y,N.x)*3.,abs(vP.z)*.03+vK.y*9.));k=c*(w*.9+.05)*rib+c*vec3(1.4,.85,.35)*thru*(.18+.95*nv*nv)*rib+vec3(1.,.55,.14)*rim*side*1.1;}
else{float age=vK.z;vec3 young=mix(vec3(1.,.72,.05),vec3(1.,.50,.03),fract(vK.y*7.3)),old=mix(vec3(.085,.075,.082),vec3(.19,.125,.075),fract(vK.y*3.7));c=mix(young,old,age);float fold=ss(.70,.93,cr);vec3 deep=mix(vec3(.42,.13,.008),vec3(.012,.010,.012),age);k=mix(deep,c,fold)*(w*1.55+.07)*(.84+.3*gr);float lime=ss(.60,.84,vn(vP.xy*.9+vP.z*.6)+.18*N.z)*fold;k=mix(k,vec3(.95,.90,.76)*(w*1.3+.05),lime*(.07+.40*age));k+=mix(vec3(1.,.42,.04),vec3(.20,.07,.03),age)*thru*(.30*(1.-nv)+.10*(1.-fold));k+=age*(.5+.5*cos(6.283*(nv*1.5+gr*.35+vec3(0.,.33,.67))))*(.035+.18*rim)*vec3(.7,.8,1.)*fold;k+=vec3(1.,.60,.20)*rim*side*2.1;k+=vec3(1.,.95,.84)*(pow(max(dot(N,normalize(L+V)),0.),70.)*.55*fold);}
k*=ss(-2.,40.,abs(vP.z))*.65+.35;}
k=far_(k,V,d);o=vec4(max(k,0.)*uDim,d);}`;

/* ---- legs, bellies, feelers and salt: capsules and boxes ---- */
const BLOB_V =
  HEAD +
  LIB +
  CAM +
  'in vec3 a;in vec4 b;in vec4 c;uniform float uFlip;out vec3 vP,vN;flat out float kd;void main(){float l=length(c.xyz);vec3 t=l>.001?c.xyz/l:vec3(0.,0.,1.),u=normalize(abs(t.z)<.9?cross(t,vec3(0.,0.,1.)):cross(t,vec3(1.,0.,0.))),v=cross(t,u);kd=c.w;vec3 p,n;if(c.w>2.5){p=u*a.x*b.w+v*a.y*b.w+t*a.z*b.w;n=vec3(0.);}else{vec3 s=normalize(a);p=(u*s.x+v*s.y)*b.w+t*s.z*(l+b.w*.3);n=normalize((u*s.x+v*s.y)/b.w+t*s.z/(l+b.w*.3));}vP=p+b.xyz;vP.z*=uFlip;n.z*=uFlip;vN=n;gl_Position=lay(vP);}';
const BLOB_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  'uniform float uTime;' +
  FLESH +
  `in vec3 vP,vN;flat in float kd;out vec4 o;void main(){vec3 V=uE-vP;float d=length(V);V/=d;vec3 fn=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(fn,V)<0.)fn=-fn;vec3 N=kd>2.5?fn:normalize(vN),L=normalize(uL-vP),k;float nl=dot(N,L),nv=max(dot(N,V),0.),rim=pow(1.-nv,2.4);
if(kd>2.5){vec3 R=reflect(-V,N),q=refract(-V,N,.65);float ed=ss(.0,.5,fract(dot(vP,vec3(.37,.21,.43)))),th=pow(max(dot(-V,LB),0.),2.);k=vec3(.74,.73,.70)*(.16+.70*max(nl,0.))+vec3(1.,.66,.30)*th*(.20+.45*ss(-.5,.6,dot(N,LB)))+room(R)*(.10+.6*rim)+lamp(vec3(q.x,q.y,q.z*.4+.03))*.5+vec3(1.,.97,.9)*pow(max(dot(N,normalize(L+V)),0.),60.)*2.6;k*=.86+.14*ed;}
else{float sc=.5+.5*vn(vP.xz*2.6+vP.y*2.1);vec3 c=kd<.5?mix(vec3(.060,.070,.105),vec3(.16,.17,.23),sc):kd<1.5?vec3(.26,.18,.13):vec3(.01);k=c*(max(nl,0.)*.8+.10)+(kd<1.5?vec3(1.,.58,.20):vec3(.2))*rim*(kd<.5?.85:1.3)*(.35+.65*ss(-.6,.5,dot(N,LB)))+vec3(1.,.97,.92)*pow(max(dot(N,normalize(L+V)),0.),kd>1.5?160.:26.)*(kd>1.5?1.6:.16);k+=(.5+.5*cos(6.283*(nv*1.2+sc*.4+vec3(0.,.33,.67))))*.035*step(kd,.5);}
k=far_(k,V,d);o=vec4(max(k,0.)*uDim,d);}`;

const CORD_V =
  HEAD +
  LIB +
  CAM +
  `in vec3 a;in vec4 b;in vec4 c;out vec3 vP,vN;out vec2 vT;vec3 at_(float t){float s=c.w*6.283,x=t-.5;vec2 d=vec2(cos(c.x),sin(c.x));return b.xyz+vec3(d,c.y)*x*3000.+vec3(-d.y,d.x,0.)*c.z*(sin(x*16.+s)-sin(s)+.45*(sin(x*40.+s*3.)-sin(s*3.)))+vec3(0.,0.,c.z*.5*(sin(x*22.+s*2.)-sin(s*2.)));}void main(){vec3 p=at_(a.x),t=normalize(at_(a.x+.01)-at_(a.x-.01)),u=normalize(cross(t,vec3(0.,0.,1.))),v=cross(t,u);float r=b.w*ss(0.,.16,a.x)*ss(1.,.84,a.x)*(1.+.16*sin(a.x*85.+c.w*9.)+.08*sin(a.x*199.+c.w*5.)+.5*exp(-pow((a.x-.5)*3000./(b.w*2.2),2.)));vec3 n=u*cos(a.y)+v*sin(a.y);vP=p+n*r;vN=n;vT=vec2(a.x*3000.,a.y);gl_Position=lay(vP);}`;
const CORD_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  'uniform float uTime;' +
  FLESH +
  `in vec3 vP,vN;in vec2 vT;out vec4 o;void main(){vec3 V=uE-vP;float d=length(V);V/=d;vec3 N=normalize(vN);float nv=max(dot(N,V),0.);vec2 z=vec2(vT.x+50.*sin(uTime*.62),vT.y*9.);float g=.32+.5*ss(.15,.85,vn(z*vec2(.030,.22))*.6+.4*vn(z*vec2(.09,.5)));N=normalize(N+(vec3(vn(vP.xy*.2),vn(vP.yz*.2),vn(vP.zx*.2))-.5)*.25);vec3 k=flesh(vP,N,V,2.+13.*nv,0.,g,10.);o=vec4(max(k,0.)*1.05+vec3(1.,.62,.05)*(.05+.16*pow(1.-nv,2.)),-d);}`;

const SKY_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  'uniform float uTime,uFlip;' +
  FLESH +
  'in vec2 uv;out vec4 o;void main(){vec2 s=(uv*2.-1.)*uB.zw/uB.x;vec3 d=normalize(uF+uR*s.x+uU*s.y);d.z*=uFlip;if(uFlip<0.)d.z=abs(d.z);o=vec4(sky(d),9e3);}';
const DUST_V =
    HEAD +
    CAM +
    'in vec4 b;in vec4 c;uniform float uDpr;out vec4 k;out float dd;void main(){vec4 p=lay(b.xyz);k=c;dd=p.w;float g=pow(max(dot(normalize(b.xyz-uE),normalize(vec3(.10,-1.,.10))),0.),26.);k.rgb*=.45+3.2*g;gl_Position=p;gl_PointSize=clamp(b.w*uB.x/max(p.w,1.),1.,70.)*uDpr;}',
  DUST_F =
    HEAD +
    LIB +
    'in vec4 k;in float dd;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float a=ss(1.,.35,r)*k.w;if(a<.02)discard;float hl=ss(.5,.0,length(q-vec2(-.3,-.35)));o=vec4(k.rgb*(.55+.6*(1.-r)+hl*.7)*a,0.);}';

/* ---- the lens: a close lens, so little is in focus. Then glow, film and the quiet behind the words ---- */
const LENS =
  HEAD +
  LIB +
  `in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec4 uC,uQ[8];uniform vec2 uPx;uniform float uTime,uMix,uVg;uniform vec4 uSun;float coc(float z){z=max(abs(z),1.);return min(abs(1./z-1./uC.x)*uC.y,uC.z);}
vec3 soft(float l){vec2 e=uPx*exp2(l)*.5;return .25*(textureLod(uS,uv+e,l).rgb+textureLod(uS,uv-e,l).rgb+textureLod(uS,uv+vec2(e.x,-e.y),l).rgb+textureLod(uS,uv+vec2(-e.x,e.y),l).rgb);}
void main(){vec4 c=textureLod(uS,uv,0.);float z=c.a,cc=coc(z),R=cc;for(int i=0;i<12;i++){float f=float(i)*2.1,q=(i<6?.35:.85)*uC.z;float y=coc(textureLod(uS,uv+vec2(cos(f),sin(f))*q*uPx,0.).a);if(y>q*.8)R=max(R,y);}R=max(R,.8);vec3 s=c.rgb;float W=1.,cv=step(z,0.);z=abs(z);float a=2.4*h2(gl_FragCoord.xy);const int M=40;for(int i=0;i<M;i++){float r=sqrt((float(i)+.6)/float(M))*R*1.04;a+=2.3999632;vec4 t=textureLod(uS,uv+vec2(cos(a),sin(a))*r*uPx,0.);float ct=coc(t.a),nr=step(t.a,0.);t.a=abs(t.a);if(t.a>z)ct=min(ct,cc*1.6);float w=ss(r-1.4,r+1.4,ct)/(1.+ct*ct*.06);vec3 v=min(t.rgb,vec3(3.2));w*=1.+.35*dot(v,vec3(.33));s+=v*w;W+=w;cv+=nr*w;}cv/=W;
vec3 k=s/W;k=mix(c.rgb,k,ss(.3,1.4,max(cc,W>2.?1.4:0.)));if(uMix<=0.)k/=max(cv,.02);else if(uSun.z>0.){vec3 ry=vec3(0.);float jt=h2(gl_FragCoord.xy+3.);for(int i=1;i<13;i++){vec2 u=mix(uv,uSun.xy,(float(i)-.5*jt)/12.5);vec3 q=textureLod(uS,u,3.5).rgb;ry+=max(dot(q,vec3(.35,.5,.15))-.72,0.)*(1.-float(i)*.035);}k+=min(ry/12.,1.5)*vec3(1.,.74,.42)*uSun.z*ss(.62,.05,length((uv-uSun.xy)*vec2(1.,uPx.x/uPx.y)));}vec3 g=max(soft(3.)-.55,0.)*.10+max(soft(4.6)-.35,0.)*.10+max(soft(6.)-.18,0.)*.10;k+=g*vec3(1.,.86,.66);
vec2 q=uv-.5;k*=1.-uVg*dot(q,q);vec2 p=vec2(uv.x,1.-uv.y);for(int i=0;i<8;i++){vec4 b=uQ[i];if(b.z<=b.x)continue;vec2 e=max(max(b.xy-p,p-b.zw),0.)*vec2(1.,uPx.x/uPx.y);k*=1.-.5*exp(-dot(e,e)*110.)*ss(.012,.09,dot(k,vec3(.34)));}
k=k*(1.+k*.12)/(1.+k*.42);k=pow(max(k,0.),vec3(1./2.2));k=mix(k,k*k*(3.-2.*k),.30);k+=(h2(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.022;o=vec4(k,max(uMix,cv));}`;

export function land(gl, { small, soft, full }) {
  const { wake, make, use, tex, fbo, drop, on, buf, vao } = bench(gl),
    four = new Float32Array(16);
  make('seg', SEG_V, SEG_F);
  make('soil', FLAT, SOIL);
  make('land', LAND_V, LAND_F);
  make('oat', OAT_V, OAT_F);
  make('body', BODY_V, BODY_F);
  make('blob', BLOB_V, BLOB_F);
  make('sky', FLAT, SKY_F);
  make('cord', CORD_V, CORD_F);
  make('dust', DUST_V, DUST_F);
  make('lens', FLAT, LENS);
  const box = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])),
    whole = vao(buf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2),
    segB = buf(),
    segV = vao(box, 2, segB),
    n0 = soft && !full ? 512 : small ? 640 : 1024,
    SIZE = small ? [300, 860, 2400, 7000] : [420, 1200, 3400, 9600];
  // four maps, one inside the other
  const maps = gl.createTexture();
  gl.activeTexture(gl.TEXTURE7);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, maps);
  gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA16F, n0, n0, 4, 0, gl.RGBA, gl.HALF_FLOAT, null);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
  const into = [0, 1, 2, 3].map((i) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, maps, 0, i);
      return f;
    }),
    raw = fbo(tex(gl.RGBA16F, n0, n0, gl.RGBA, gl.HALF_FLOAT));
  // the net of triangles: rows get further apart the further away they are
  const nx = soft && !full ? 180 : small ? 200 : 360,
    ny = soft && !full ? 260 : small ? 380 : 540,
    P = new Float32Array((nx + 1) * (ny + 1) * 2),
    I = new Uint32Array(nx * ny * 6);
  for (let j = 0, k = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      P[k++] = (i / nx) * 2 - 1;
      P[k++] = j / ny;
    }
  for (let j = 0, k = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i,
        b = a + nx + 1;
      I[k++] = a;
      I[k++] = a + 1;
      I[k++] = b;
      I[k++] = a + 1;
      I[k++] = b + 1;
      I[k++] = b;
    }
  const netV = vao(buf(P), 2),
    netI = gl.createBuffer();
  gl.bindVertexArray(netV);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, netI);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  // the other meshes: [along, round, part]
  const part = (out, z, rows, n) => {
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < n; j++) {
          const Q = (a, b) => [a / rows, (b / n) * Math.PI * 2, z];
          out.push(
            ...Q(i, j),
            ...Q(i + 1, j),
            ...Q(i, j + 1),
            ...Q(i, j + 1),
            ...Q(i + 1, j),
            ...Q(i + 1, j + 1),
          );
        }
      return out;
    },
    mesh = (d) => {
      const b = buf(),
        v = vao(buf(new Float32Array(d)), 3, b);
      return { b, v, n: d.length / 3 };
    };
  const oatM = mesh(part([], 1, small ? 44 : 64, small ? 60 : 88)),
    flakeM = mesh(part([], 1, 22, 30)),
    bodyM = mesh(part(part([], 0, 8, 8), 1, small ? 20 : 30, small ? 28 : 42)),
    lowM = mesh(part(part([], 0, 4, 6), 1, 12, 18)),
    beadM = mesh(part([], 1, 12, 16)),
    ball = [],
    P3 = (a, b) => {
      const f = (a / 10) * Math.PI,
        t = (b / 14) * Math.PI * 2;
      return [Math.sin(f) * Math.cos(t), Math.sin(f) * Math.sin(t), Math.cos(f)];
    };
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 14; j++)
      ball.push(
        ...P3(i, j),
        ...P3(i + 1, j),
        ...P3(i, j + 1),
        ...P3(i, j + 1),
        ...P3(i + 1, j),
        ...P3(i + 1, j + 1),
      );
  const ballM = mesh(ball),
    cordM = mesh(part([], 1, 200, 16));
  const cube = [];
  for (let f = 0; f < 6; f++) {
    const s = f % 2 ? 1 : -1,
      x = f >> 1,
      q = (u, v) => {
        const p = [0, 0, 0];
        p[x] = s;
        p[(x + 1) % 3] = u;
        p[(x + 2) % 3] = v;
        return p;
      };
    cube.push(...q(-1, -1), ...q(1, -1), ...q(-1, 1), ...q(-1, 1), ...q(1, -1), ...q(1, 1));
  }
  const cubeM = mesh(cube),
    dustB = buf(),
    dustV = vao(null, 0, dustB);
  let w = 0,
    h = 0,
    ms = null,
    flat = null,
    mir = null,
    mw = 0,
    mh = 0,
    nSeg = 0,
    soil = null;
  const me = { SIZE, tris: 0, maps: four, wake };
  me.size = (W, H) => {
    if (W === w && H === h) return;
    w = W;
    h = H;
    if (ms) {
      gl.deleteFramebuffer(ms.f);
      gl.deleteRenderbuffer(ms.c);
      gl.deleteRenderbuffer(ms.d);
      drop(flat);
      gl.deleteRenderbuffer(mir.d);
      drop(mir);
    }
    const rb = (fmt, n, W, H) => {
        const b = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, b);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, fmt, W, H);
        return b;
      },
      hold = (f, c, d) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        if (c) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
      };
    const many = Math.min(
      soft && !full ? 1 : 4,
      gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)[0] || 0,
    );
    ms = {
      f: gl.createFramebuffer(),
      c: rb(gl.RGBA16F, many, w, h),
      d: rb(gl.DEPTH_COMPONENT24, many, w, h),
    };
    hold(ms.f, ms.c, ms.d);
    flat = fbo(tex(gl.RGBA16F, w, h, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR_MIPMAP_LINEAR));
    mw = w >> 1;
    mh = h >> 1;
    mir = fbo(tex(gl.RGBA16F, mw, mh, gl.RGBA, gl.HALF_FLOAT));
    mir.d = rb(gl.DEPTH_COMPONENT24, 0, mw, mh);
    hold(mir.f, null, mir.d);
  };
  // segs: x0 y0 x1 y1 | r0 r1 kind flow
  me.veins = (arr, n) => {
    nSeg = n;
    gl.bindBuffer(gl.ARRAY_BUFFER, segB);
    gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, n * 8), gl.DYNAMIC_DRAW);
  };
  me.bake = (eye, ahead, S, which = [0, 1, 2, 3]) => {
    soil = S;
    gl.disable(gl.DEPTH_TEST);
    for (const i of which) {
      const z = SIZE[i],
        t = z / n0,
        st = t * 8,
        cx = eye[0] + ahead[0] * z * 0.42,
        cy = eye[1] + ahead[1] * z * 0.42,
        W = [Math.round((cx - z / 2) / st) * st, Math.round((cy - z / 2) / st) * st, z, t];
      four.set(W, i * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, raw.f);
      gl.viewport(0, 0, n0, n0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (nSeg) {
        gl.enable(gl.BLEND);
        gl.blendEquation(gl.MAX);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.bindVertexArray(segV);
        use('seg', { uW: W, uEye: eye });
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nSeg);
        gl.blendEquation(gl.FUNC_ADD);
        gl.disable(gl.BLEND);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, into[i]);
      on(0, raw.t);
      gl.bindVertexArray(whole);
      use('soil', {
        uA: 0,
        uW: W,
        uLane: S.lane,
        uFy: S.yellow,
        uFr: S.red,
        uOat: S.oats,
        uSalt: S.salt,
        uTime: S.time,
        uX: S.X,
      });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindVertexArray(null);
  };
  me.show = ({
    cam,
    time,
    light,
    dim,
    row,
    slide,
    oats,
    flakes = [],
    bodies,
    few,
    beads,
    blobs,
    cubes,
    cords = [],
    dust,
    focus,
    words,
    mixed,
    dpr,
    sun = [0, 0, 0, 0],
    wide = 1,
    vg = 0.62,
  }) => {
    const C = {
        uE: cam.E,
        uR: cam.R,
        uU: cam.U,
        uF: cam.F,
        uB: [cam.f, 5, cam.W / 2, cam.H / 2],
        uL: light,
        uTime: time,
        uDim: dim,
        uRow: row,
        uSlide: slide,
      },
      inst = (m, d) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.DYNAMIC_DRAW);
        m.c = d.length / 8;
      };
    me.tris = 0;
    const put = (k, m, extra) => {
      if (!m.c) return;
      gl.bindVertexArray(m.v);
      use(k, { ...C, ...extra });
      gl.drawArraysInstanced(gl.TRIANGLES, 0, m.n, m.c);
      me.tris += (m.n / 3) * m.c;
    };
    inst(oatM, oats);
    inst(flakeM, flakes);
    inst(bodyM, bodies);
    inst(lowM, few);
    inst(beadM, beads);
    inst(ballM, blobs);
    inst(cubeM, cubes);
    inst(cordM, cords);
    const LK = {
        uS: 1,
        uC: [
          focus,
          ((2300 * h) / 900) * (((cam.f / 1000) * 900) / cam.H),
          Math.min(17, (15 * h) / 900) * wide,
          0,
        ],
        uQ: words,
        uPx: [1 / w, 1 / h],
        uTime: time,
        uMix: mixed,
        uVg: vg,
        uSun: sun,
      },
      print = () => {
        gl.disable(gl.DEPTH_TEST);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat.f);
        gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.invalidateFramebuffer?.(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
        on(1, flat.t);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindVertexArray(whole);
        use('lens', LK);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.BLEND);
        gl.bindVertexArray(null);
      };
    const red = { uRed: soil.edge };
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    gl.depthMask(true);
    gl.depthFunc(gl.LEQUAL);
    // still high up: only the strands we fall past, over the plate as it is
    if (mixed <= 0) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f);
      gl.viewport(0, 0, w, h);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 9e3]);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      put('cord', cordM);
      print();
      return;
    }
    // the reflection in the wet floor first, at half size
    gl.bindFramebuffer(gl.FRAMEBUFFER, mir.f);
    gl.viewport(0, 0, mw, mh);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(whole);
    use('sky', { ...C, uFlip: -1 });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    const F = { uFlip: -1 };
    put('oat', oatM, { ...F, ...red });
    {
      const k = lowM.c,
        a = bodies.concat(few);
      inst(lowM, a);
      put('body', lowM, F);
      inst(lowM, few);
      lowM.c = k;
    }
    put('blob', ballM, F);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(whole);
    use('sky', { ...C, uFlip: 1 });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
    const U = { uFlip: 1 };
    put('oat', oatM, { ...U, ...red });
    put('oat', flakeM, { ...U, ...red });
    put('body', bodyM, U);
    put('body', lowM, U);
    put('blob', ballM, U);
    put('blob', cubeM, U);
    put('cord', cordM);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, maps);
    on(3, mir.t);
    gl.bindVertexArray(netV);
    use('land', { ...C, uH: 2, uM: 3, uK: four, uGr: cam.grid, uPix: [1 / w, 1 / h] });
    gl.drawElements(gl.TRIANGLES, nx * ny * 6, gl.UNSIGNED_INT, 0);
    me.tris += nx * ny * 2;
    put('body', beadM, U);
    if (dust.length) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      gl.bindBuffer(gl.ARRAY_BUFFER, dustB);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dust), gl.DYNAMIC_DRAW);
      gl.bindVertexArray(dustV);
      use('dust', { ...C, uDpr: dpr });
      gl.drawArrays(gl.POINTS, 0, dust.length / 8);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    print();
  };
  return me;
}
