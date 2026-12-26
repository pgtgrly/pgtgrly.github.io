/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Three programs: one picks a sign for every cell of the page, one lays the paper, one prints the signs.
import { INKS } from '../inks.js';
import { CUT, HASH, KIND as K, LINES, OUTSIDE, SLOTS, SQUARES } from './kinds.js';

export const SX = 4; // how finely each cell looks at its bit of the place
export const SY = 6;

const LOOK = `#define W ivec2(${SX},${SY})
ivec2 lim;
vec4 A(ivec2 p){return texelFetch(tA,clamp(p,ivec2(0),lim),0);}
vec4 B(ivec2 p){return texelFetch(tB,clamp(p,ivec2(0),lim),0);}
float dep(vec4 b){return (b.r*255.*256.+b.g*255.)/65535.*600.;}
int G(int c){return c-32;}
int two(float hi,float lo){return int(hi*255.+.5)*256+int(lo*255.+.5);}
int sign_(int i){return int(texelFetch(tText,ivec2(i%1024,i/1024),0).r*255.+.5);}`;

// the words of a page: line after line on its wall, or streaming on where there is no wall
const WORDS = `int stream(int page,int i){
 vec4 p=texelFetch(tLine,ivec2(${LINES},page),0);int n=max(two(p.b,p.a),1);
 return sign_(((i%n)+n)%n+two(p.r,p.g));}
int words(int page,int col,int row){
 vec4 s=uSlot[page];int c=col-int(s.x),r=row-int(s.y);
 if(r>=0&&r<${LINES}&&c>=-1&&c<=int(s.z)){
  vec4 L=texelFetch(tLine,ivec2(r,page),0);int n=int(L.b*255.+.5);
  // a wall that is still being typed
  if(page==int(uTyping.x)&&(float(r)>uTyping.y||(float(r)==uTyping.y&&float(c)>=uTyping.z)))return float(r)==uTyping.y&&float(c)==uTyping.z?95:0;
  if(c<0||c>=n)return 0;
  return sign_(two(L.r,L.g)+c);}
 return stream(page,(r+400)*83+c);}`;

// signs for grass, leaves and solid things, lightest first
const TONES = `int grass(float k,float r){return k<.22?0:k<.36?G(46):k<.48?G(44):k<.60?(r>.5?G(39):G(58)):k<.75?(r>.5?G(59):G(34)):k<.92?(r>.6?G(118):r>.3?G(105):G(124)):(r>.5?G(119):G(89));}
int leaf(float k){return k<.15?0:k<.28?G(46):k<.40?G(58):k<.52?G(111):k<.64?G(37):k<.78?G(56):k<.92?G(38):G(64);}
int solid(float k){return k<.1?0:k<.2?G(46):k<.3?G(58):k<.42?G(61):k<.55?G(43):k<.68?G(42):k<.82?G(35):k<.92?G(37):G(64);}`;

// The two of them, and what they work with, are finer than a letter: a cell is six squares in the two inks it has most of.
// Gives the sign, the ink, the other ink, and how light it is; the sign is 0 where nobody is.
const FIGURE = `int inkAt(vec4 a){int ik=int(a.b*255.+.5);return (ik&15)==${K.figure}?ik>>4:${OUTSIDE};}
vec4 figure(ivec2 p0,bool night){
 int n[16];for(int i=0;i<16;i++)n[i]=0;float lum=0.,k=0.;
 for(int j=0;j<${SY};j++)for(int i=0;i<${SX};i++){vec4 a=A(p0+ivec2(i,j));int e=inkAt(a);n[e]++;if(e!=${OUTSIDE}){lum+=night?a.g:a.r;k++;}}
 if(k<2.)return vec4(0.);
 int one=0,two=-1;for(int i=1;i<${OUTSIDE};i++)if(n[i]>n[one])one=i;
 for(int i=0;i<16;i++)if(i!=one&&n[i]>0&&(two<0||n[i]>=n[two]))two=i;
 if(n[${OUTSIDE}]>5)two=${OUTSIDE};if(two<0)two=one;
 int m=0;
 for(int s=0;s<6;s++){float v=0.;for(int q=0;q<4;q++){int e=inkAt(A(p0+ivec2((s%2)*2+q%2,(s/2)*2+q/2)));v+=e==one?1.:e==two||e==${OUTSIDE}?-1.:two==${OUTSIDE}?.6:0.;}if(v>0.)m|=1<<s;}
 lum/=k;return vec4(float(${SQUARES}+m),float(one),float(two),night?.70+.30*smoothstep(.05,.5,lum):.80+.20*smoothstep(.3,.7,lum));}`;

export const CELL = `precision highp float;precision highp int;precision highp sampler2D;
layout(location=0) out vec4 o;
uniform sampler2D tA,tB,tText,tLine,tOver;
uniform vec2 uCells;uniform float uTime,uFront,uRain,uAspect,uLamp;
uniform vec4 uSlot[${SLOTS}],uHole[8];uniform float uHoleA[8];uniform vec3 uMouse,uTyping;
${HASH}
${LOOK}
${WORDS}
${TONES}
${FIGURE}
void main(){
 ivec2 c=ivec2(gl_FragCoord.xy),p0=c*W;lim=ivec2(uCells)*W-1;
 int row=int(uCells.y)-1-c.y,col=c.x;vec2 cf=vec2(c)+.5,sc=cf/uCells;
 // is it night here yet? it comes over the page like a tide
 float front=uFront*1.5-.25,wave=(sc.x*.55+(1.-sc.y)*.35)+vn(cf*.12)*.12+h2(cf)*.05;
 bool night=wave<front;float near=abs(wave-front);
 // what is in the middle of the cell, how light the cell is, and whether an edge goes through it
 ivec2 m=p0+ivec2(${SX / 2},${SY / 2});vec4 a=A(m),b=B(m);float id=b.b;
 float lum=0.,nn=0.,cnt=0.,sil=0.;vec2 s=vec2(0.);vec3 q=vec3(0.);float dmin=1e9;vec4 na=a;
 for(int j=0;j<${SY};j++)for(int i=0;i<${SX};i++){
  ivec2 p=p0+ivec2(i,j);vec4 u=A(p),v=B(p);float d=dep(v);
  if(abs(v.b-id)<.003){lum+=night?u.g:u.r;nn+=1.;}
  for(int k=0;k<2;k++){
   ivec2 p1=p+(k==0?ivec2(1,0):ivec2(0,1));vec4 w=B(p1);float e=dep(w),lo=min(d,e),jump=abs(d-e)/lo;
   if(inkAt(u)!=${OUTSIDE}||inkAt(A(p1))!=${OUTSIDE})continue;
   bool other=abs(w.b-v.b)>.003;if(min(d,e)>590.)other=false;
   if(!other&&jump<.35)continue;
   float strong=jump>.12?1.:0.;if(strong<.5&&lo>75.)continue;
   vec2 t=(vec2(i,j)+(k==0?vec2(1.,.5):vec2(.5,1.)))/vec2(W);t-=.5;t.y*=uAspect;
   s+=t;q+=vec3(t.x*t.x,t.y*t.y,t.x*t.y);cnt+=1.;sil+=strong;
   if(lo<dmin){dmin=lo;na=d<e?u:A(p1);}}}
 lum/=max(nn,1.);
 int ik=int(a.b*255.+.5),ink=ik>>4,kind=ik&15,page=int(a.a*255.+.5);
 float am=night?lum:1.-lum;int g=0;float tint=0.;float r1=b.a;
 // your pointer is a lamp
 if(uLamp>0.&&night&&kind!=${K.blank}&&kind!=${K.sky}){vec2 dv=(cf-uMouse.xy)*vec2(1.,uAspect);am+=uLamp*.55*exp(-dot(dv,dv)/(uCells.x*uCells.x*.006));}
 if(kind==${K.words}){g=words(page,col,row);am=max(am,.24);tint=.03*am+.42*am*am*am;}
 else if(kind==${K.block}){g=words(page,col,row);tint=.96;am=.62;}
 else if(kind==${K.water}){
  int dr=int(floor(uTime*(1.2+1.8*h1(float(row)*3.1))*(h1(float(row))>.5?1.:-1.)));
  g=r1>.90?G(126):stream(page,row*61+col+dr);
  am=mix(am*.75,.72,smoothstep(.6,.95,r1));if(am<.14)g=0;tint=am*am*.20;}
 else if(kind==${K.grass}){g=grass(am*1.25+(r1-.5)*.5,r1);tint=max(0.,am-.25)*.20;}
 else if(kind==${K.leaf}){g=leaf(am*1.15+(r1-.5)*.45);tint=am*am*.34;}
 else if(kind==${K.solid}){g=solid(clamp(am,0.,1.));tint=am*am*.5;}
 else if(kind==${K.rune}){g=int(r1*255.+.5);tint=(night?1.:.3)*am*.35;}
 else if(kind==${K.dots}){float k=am+(r1-.5)*.6;g=k<.3?0:k<.5?G(46):k<.7?G(39):G(58);}
 else if(kind==${K.sky}){if(am>.12)g=words(page,col,row);am*=.9;}
 else if(kind==${K.beam}){g=stream(page,row*61+col+int(uTime*14.));am=max(am,.75);ink=3;tint=.22;}
 float al=.34+.66*smoothstep(.0,.5,am),wt=clamp(floor((am-.30)*5.5),0.,3.);if(am<.03&&kind!=${K.words})g=0;
 // outlines: the slant of the edge through this cell picks the stroke
 if(cnt>2.5){
  s/=cnt;q=q/cnt-vec3(s.x*s.x,s.y*s.y,s.x*s.y);
  float an=.5*atan(2.*q.z,q.x-q.y),dg=abs(an)*57.296;
  if(dg<27.){float y=s.y/uAspect+.5;g=y<.34?99:y<.72?100:101;}else if(dg>76.)g=96;else g=an>0.?97:98;
  int nk=int(na.b*255.+.5);ink=nk>>4;
  float nl=night?na.g:1.-na.r;bool st=sil>cnt*.35;al=st?1.:.72;wt=st?2.:1.;
  if(night)al*=mix(.55,1.,smoothstep(.02,.32,nl));else if(dmin>90.)al*=.7;
  tint*=kind==${K.block}?.52:.5;}
 vec4 fig=figure(p0,night);bool cut=fig.x>.5;if(cut){g=int(fig.x);ink=int(fig.y);al=fig.w;}
 // rain is made of what you'd expect
 if(uRain>0.){
  float R=float(row),x=float(col)+floor(R*.42),h=h1(x*1.7+3.),sp=26.+h*18.,y=R-uTime*sp*1.6,len=30.+h*46.,k=mod(y+h*517.,len),n=floor((y+h*517.)/len);
  if(k<2.6+h*3.&&h2(vec2(x,n))<uRain*.62){g=97;ink=1;al=.62+.3*h;wt=1.;cut=false;}}
 // the edge of night
 if(near<.035&&uFront>.001&&uFront<.999){g=stream(0,col*7+row*131+int(uTime*30.));al=1.;wt=3.;ink=2;cut=false;}
 // words said out loud
 vec4 ov=texelFetch(tOver,ivec2(col,row),0);int og=int(ov.r*255.+.5);
 if(og>0){g=og==127?0:og;al=1.;wt=2.;ink=int(ov.g*255.+.5);tint=0.;cut=false;}
 // the letters step aside for the words you came for
 for(int i=0;i<8;i++){
  vec4 h=uHole[i];if(uHoleA[i]<.01)continue;
  vec2 f=vec2(float(col)+.5,float(row)+.5),k=max(h.xy-f,f-h.zw);
  float d=max(k.x,k.y*2.)+(h2(cf*1.3)-.35)*4.5;if(d<(uHoleA[i]*1.6-1.)*6.){g=0;tint=0.;cut=false;}}
 if(cut){o=vec4(float(g)/255.,al,float(${CUT}+ink*8)/255.,((night?128.:0.)+fig.z)/255.);return;}
 o=vec4(float(g)/255.,al,(wt+float(ink)*8.)/255.,((night?128.:0.)+clamp(tint,0.,1.)*127.)/255.);}`;

export const PAPER = `precision highp float;precision highp sampler2D;
layout(location=0) out vec4 o;
uniform sampler2D tC;uniform vec2 uCell,uCells;uniform float uH,uBang;uniform vec3 uPaper[2],uInk[${INKS * 2}];
void main(){
 vec2 p=vec2(gl_FragCoord.x,gl_FragCoord.y-uH);ivec2 c=ivec2(floor(p/uCell));
 vec4 v=texelFetch(tC,clamp(c,ivec2(0),ivec2(uCells)-1),0);int k=int(v.a*255.+.5),n=k>>7,i=int(v.b*255.+.5)>>3;
 float there=1.-smoothstep(0.,.22,uBang)+smoothstep(4.1,5.1,uBang);
 if((int(v.b*255.+.5)&7)==${CUT}){o=vec4((k&127)==${OUTSIDE}?uPaper[n]:mix(uPaper[n],uInk[(k&127)+n*${INKS}]*v.g,there),1.);return;}
 o=vec4(mix(uPaper[n],uInk[i+n*${INKS}],float(k&127)/127.*there),1.);}`;

export const PRINT = `precision highp float;precision highp int;precision highp sampler2D;
in vec3 position;
uniform sampler2D tC;uniform vec2 uCell,uCells,uRes;uniform float uH,uBang;uniform vec2 uBangP;uniform vec4 uRing[4];uniform vec3 uInk[${INKS * 2}],uPaper[2];
out vec2 vU,vS;out vec4 vC;flat out int vM;
${HASH}
void main(){
 int id=gl_InstanceID;ivec2 c=ivec2(id%int(uCells.x),id/int(uCells.x));vec4 v=texelFetch(tC,c,0);
 int g=int(v.r*255.+.5),wi=int(v.b*255.+.5),w=wi&7,ik=wi>>3,n=int(v.a*255.+.5)>>7;
 if(g==0){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 mid=(vec2(c)+.5)*uCell+vec2(0.,uH),off=vec2(0.);float rot=0.;
 float r=h2(vec2(c)),r2=h2(vec2(c)+91.7),r3=h2(vec2(c)*1.7+13.);
 // everything thrown out, everything put back
 if(uBang<9.){
  vec2 d=mid-uBangP;float L=length(d)+1.;d/=L;float S=uRes.y,t=max(0.,uBang-L/S*.22);
  vec2 vel=d*S*(.55+1.1*r)*(.5+.9*exp(-L/S*2.))+vec2((r2-.5)*.5*S,S*(.25+.55*r3));
  vec2 p=mid+vec2(vel.x*(1.-exp(-t*1.3))/1.3,vel.y*t-S*1.45*t*t);
  float heap=uCell.y*(.5+floor(r2*r2*9.))+uH,land=step(p.y,heap);
  p.y=max(p.y,heap);p.x=clamp(p.x,uCell.x,uRes.x-uCell.x);
  float home=smoothstep(0.,1.,clamp((uBang-2.9-(1.-mid.y/S)*1.6-r*.35)*2.2,0.,1.));
  off=(p-mid)*(1.-home);rot=((r-.5)*16.*t*(1.-land)+(r3-.5)*3.*land)*(1.-home);}
 // a touch goes through them like a stone through a pond
 for(int i=0;i<4;i++){
  vec4 q=uRing[i];if(q.w<=0.)continue;
  vec2 d=mid-q.xy;float L=length(d)+.1,x=(L-q.z)/(uRes.y*.05);off+=d/L*exp(-x*x)*q.w*uRes.y*.03;}
 float cs=cos(rot),sn=sin(rot);vec2 k=mat2(cs,sn,-sn,cs)*(position.xy*uCell);
 gl_Position=vec4((mid+off+k)/uRes*2.-1.,0.,1.);
 vU=vec2(float(g%16)+position.x+.5,float(g/16+w*8)+.5-position.y)*uCell;
 vS=position.xy+.5;vM=w==${CUT}?g-${SQUARES}:-1;
 if(vM>=0){vC=vec4(uInk[ik+n*${INKS}]*v.g,1.);return;}
 vC=vec4((int(v.a*255.+.5)&127)>70?uPaper[n]:uInk[ik+n*${INKS}],v.g);}`;
export const PRINTED = `precision highp float;precision highp sampler2D;
in vec2 vU,vS;in vec4 vC;flat in int vM;layout(location=0) out vec4 o;uniform sampler2D tAtlas;
void main(){
 if(vM>=0){ivec2 q=clamp(ivec2(vS*vec2(2.,3.)),ivec2(0),ivec2(1,2));if((vM>>(q.y*2+q.x)&1)==0)discard;o=vec4(vC.rgb,1.);return;}
 float a=texture(tAtlas,vU/vec2(textureSize(tAtlas,0))).r*vC.a;o=vec4(vC.rgb*a,a);}`;
