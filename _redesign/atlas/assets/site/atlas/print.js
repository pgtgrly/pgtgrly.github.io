/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The printing. The land is a picture of heights; these shaders turn it into a map the way the Swiss drew theirs: tint, light from the north-west, rock drawn stroke by stroke, contours, and then paper.
import { tiles } from '../speller.js';
const MANY = Math.max(1, tiles.length); // the letter islands
const HEAD = `#version 300 es
precision highp float;precision highp int;`;
export const NOISE = `float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
// the two places that are drawn, not grown: the studio's volcano and the letter islands
const PLACES = `uniform vec3 uVol;uniform vec2 uFuse[8];uniform vec2 uStar;uniform vec4 uTile[${MANY}];uniform vec2 uTurn[${MANY}];uniform float uUp[${MANY}];uniform float uBurn,uBroke;uniform sampler2D uSdf;
uniform float uAtoll;
uniform vec4 uReef;
// A palm-fringed volcanic atoll. The mark is the rim of its crater.
// Mip levels give us smooth slopes and a wide, low shelf below the beach.
vec3 caldera(vec2 q){
  vec2 uv=q*.5+.5;
  return vec3(textureLod(uSdf,uv,.6).r, textureLod(uSdf,uv,2.95).r, textureLod(uSdf,uv,4.2).r);
}
vec3 rockInk(vec2 q){
  if (uAtoll==1.)return q.x<0.?vec3(.80,.17,.07):vec3(.085,.25,.50);
  if (uAtoll==2.)return mix(vec3(.19,.17,.38),vec3(.59,.17,.34),q.y*.5+.5);
  if (uAtoll==3.)return mix(vec3(.13,.28,.54),vec3(.02,.54,.54),q.y*.5+.5);
  return vec3(.13,.45,.27);
}
// Three chart symbols. On the paper they are little islands too, each
// with its own beach, cliff and summit. Each eruption reorders the heights.
vec3 reef(vec2 p){
  vec2 d=(p-uReef.xy)/uReef.z;
  float i=clamp(floor(d.x/3.+.5),-1.,1.);
  d.x-=i*3.;
  d.y-=.093*sin(i*2.41+uReef.w+uAtoll);
  d*=1.27+.14*cos(i*4.+uReef.w);
  return vec3(d,i);
}
float crestAt(vec3 q){
   // The two poles. The central card shows north.
   vec2 a=abs(q.xy);
   if(uAtoll==1.){
     if(abs(q.z)<.1)return .72-a.x*2.9-a.y;
     float bar=max(a.x-.46,a.y-.107);
     return q.z<0.?max(-bar,.107-max(a.x,a.y-.35)):-bar;
   }
   // A crescent, a four-point star and the waxing moon.
   if(uAtoll==2.){
     if(abs(q.z)<.1)return .75-max(a.x,a.y)-min(a.x,a.y)*2.35;
     return min(.56-length(q.xy),length(q.xy-vec2(-q.z*.31,-.18))-.45);
   }
   // Rain, tide and a dune.
   if(q.z<-.5)return .48-length(vec2(q.x*1.17,q.y-.115))-.27*min(0.,q.y-.1);
   if(q.z>.5)return min(q.y+.21-.24*sin(q.x*4.),.48-q.y);
   return .113-abs(abs(q.y-.14*sin(q.x*6.))-.245);
}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float star(vec2 d,float R,float turn){float m=1e4;for(int i=0;i<3;i++){float a=float(i)*1.0472+turn;vec2 e=vec2(cos(a),sin(a))*R;m=min(m,seg(d,-e,e));}return m;}
float crack(vec2 d,float R){return min(min(seg(d,vec2(-.02,-.20)*R,vec2(.07,-.07)*R),seg(d,vec2(.07,-.07)*R,vec2(.0,.0)*R)),seg(d,vec2(.0,.0)*R,vec2(.11,.15)*R));}
float fuse(vec2 p){float m=1e4;for(int i=0;i<7;i++)m=min(m,seg(p,uFuse[i],uFuse[i+1]));return m;}
// how far inside a letter island, and which one
vec4 isle(vec2 p){float best=1e4;vec4 o=vec4(1e4,0.,0.,0.);for(int i=0;i<${MANY};i++){vec4 t=uTile[i];if(t.w<1.)continue;vec2 d=p-t.xy,q=vec2(d.x*uTurn[i].x+d.y*uTurn[i].y,-d.x*uTurn[i].y+d.y*uTurn[i].x);if(max(abs(q.x),abs(q.y))>t.z*2.)continue;vec2 b=abs(q)-t.z*.72;float s=length(max(b,0.))+min(max(b.x,b.y),0.)-t.z*.28;s+=(vn(p*.09+float(i)*9.)-.5)*t.z*.10;if(s<best){best=s;vec2 uv=q/t.z*.5+.5;float l=max(abs(q.x),abs(q.y))<t.z?texture(uSdf,vec2((float(i)+clamp(uv.x,.02,.98))/${MANY}.,uv.y)).r:0.;o=vec4(s,l,uUp[i],t.w);}}return o;}`;

const VIEW = `uniform vec4 uView;uniform vec2 uRes;vec2 here(){return uView.xy+vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uView.z;}`;

export const HEIGHT = `${HEAD}layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform highp sampler2D uLand;uniform vec2 uGrid;uniform float uCell,uInv,uT;${VIEW}${NOISE}${PLACES}
vec4 cub(vec2 g){g-=.5;vec2 i=floor(g),f=g-i,f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.,s0=w0+w1,s1=w2+w3,a=i-.5+w1/s0,b=i+1.5+w3/s1;return (texture(uLand,(vec2(a.x,a.y)+.5)/uGrid)*s0.x+texture(uLand,(vec2(b.x,a.y)+.5)/uGrid)*s1.x)*s0.y+(texture(uLand,(vec2(a.x,b.y)+.5)/uGrid)*s0.x+texture(uLand,(vec2(b.x,b.y)+.5)/uGrid)*s1.x)*s1.y;}
// small gullies that run straight down whatever slope they are on
float gully(vec2 p,vec2 d){vec2 i=floor(p),f=fract(p);float v=0.,w=0.;for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){vec2 o=vec2(x,y),q=f-o-(h2(i+o)-.5)*.7;float e=exp(-dot(q,q)*2.2);w+=e;v+=cos(dot(q,d)*6.283)*e;}return v/w;}
void main(){vec2 p=here(),g=p/uCell;vec4 s=cub(g);vec2 gr=vec2(cub(g+vec2(.7,0.)).x-cub(g-vec2(.7,0.)).x,cub(g+vec2(0.,.7)).x-cub(g-vec2(0.,.7)).x)/(1.4*uCell);float h=s.x,sl=length(gr),mat=0.;
vec2 e=vec2(-gr.y,gr.x)/(sl+1e-4);float on=smoothstep(.2,2.2,h)*smoothstep(.04,.3,sl);if(on>0.)h+=on*sl*(gully(p/11.,e)*2.1+gully(p/5.2+9.,e)*.95);h+=(fb(p*.055)-.47)*.34*smoothstep(-.4,.6,h);
vec2 d=p-uVol.xy;float R=uVol.z;if(uAtoll>0.){
 if(dot(d,d)<R*R*1.83){
   vec2 q=d/R;
   float r=length(q), ridge=fb(p*.087)-.46;
   vec3 cut=caldera(q);
   float rim=smoothstep(.97,.855,r+ridge*.14);
   float shore=clamp(.58*cut.r+.42*cut.g,0.,1.);
   float z=-2.1+rim*1.06+2.1*cut.b;
   z+=shore*(6.+5.*cut.b+ridge*4.)+smoothstep(.08,.43,cut.g)*1.75;
   z-=uBroke*cut.r*7.;
   float edge=1.-smoothstep(.81,1.24,r);
   float surf=2.25*smoothstep(.06,0.,abs(r-.933+ridge*.069));
   h=mix(h,z+surf,edge);
   mat=3.;s.yzw=vec3(0.);gr=vec2(0.);
 }
 vec2 a=p-uReef.xy;
 if(abs(a.y)<uReef.z*1.4 && abs(a.x)<uReef.z*5.75){
   vec3 q=reef(p);
   float r=length(q.xy)+(vn(p*.15)-.5)*.12;
   if(r<1.18){
     float z=4.2*smoothstep(1.11,.47,r)-1.85+smoothstep(-.08,.05,crestAt(q))*2.86;
     h=mix(h,z,smoothstep(1.18,.99,r));
     mat=4.;s.yzw=vec3(0.);gr=vec2(0.);
   }
 }
}else if(R>0.&&dot(d,d)<R*R*1.9){float r=length(d)/R,a=atan(d.y,d.x),wb=(fb(vec2(cos(a),sin(a))*3.+2.)-.47)*.05,q=r+wb;vec2 rd=normalize(d+.01);float v=-3.*smoothstep(1.,1.28,q)+.55*smoothstep(1.03,.985,q);v+=smoothstep(.86,.60,q)*3.2+(smoothstep(.86,.6,q)*smoothstep(.2,.6,q))*gully(p/(R*.075),vec2(-rd.y,rd.x))*1.9;for(int i=0;i<4;i++){float z=float(i)*1.9+2.3;vec2 k=d-vec2(cos(z),sin(z))*R*(.72+.05*sin(z*3.));float e=length(k)/(R*.10);v+=2.6*max(0.,1.-e)-1.9*max(0.,1.-e*2.6);}vec2 c=d-vec2(-.13,.13)*R;float b=length(c)/(R*.47)*(1.+wb*.6);float up=1.-uBroke;v+=up*13.*sqrt(max(0.,1.-b*b))+smoothstep(1.12,.98,b)*1.1;v-=uBroke*smoothstep(1.05,.3,b)*7.*(1.-.9*smoothstep(.95,.7,b)*0.);float f=fuse(p);v+=up*2.6*sqrt(max(0.,1.-pow(f/(R*.045),2.)));float st=star(p-uStar,R*.17,.52);v+=up*2.2*smoothstep(R*.052,R*.03,st);float ck=crack(c,R);v-=up*3.*smoothstep(R*.028,R*.01,ck);float in1=smoothstep(1.3,1.12,q);h=mix(h,v,in1);if(q<1.06){mat=1.;s.zw=vec2(0.);s.y=0.;}gr=mix(gr,rd*-(up*step(b,1.)*b*13./(R*.47)/sqrt(max(.08,1.-b*b))+.02),in1*step(q,1.1));}
if(uAtoll==0.&&uTile[0].w>0.){vec4 t=isle(p);if(t.x<uTile[0].z){float up=t.z,v=mix(-2.2,3.6,up)*smoothstep(5.,-5.,t.x)-2.2*smoothstep(-4.,uTile[0].z*.5,t.x)*(1.-up*.2);v+=t.y*2.3*smoothstep(-.6,.2,up*1.6-.6)+t.y*.5;h=mix(max(h,v),v,smoothstep(uTile[0].z*.8,uTile[0].z*.3,t.x));if(t.x<6.){mat=2.;s.yzw=vec3(0.);}}}
float iv=uInv*step(mat,.5);h=mix(h,-h*.55+1.2,iv);gr*=1.-1.55*iv;o0=vec4(h,gr,s.y);o1=vec4(clamp(s.w*.25,0.,1.),s.z,mat*.25,1.);}`;

export const PRINT = `${HEAD}out vec4 o;uniform highp sampler2D uH;uniform sampler2D uM;uniform vec3 uSun;uniform vec4 uFloe;uniform float uSea,uIce,uSlide,uT,uRain,uInk,uDense;${VIEW}${NOISE}${PLACES}
float ink(float d,float w){return 1.-smoothstep(w-.55,w+.55,d);}
vec3 tint(float h){vec3 c=mix(vec3(.800,.862,.700),vec3(.868,.892,.735),smoothstep(.0,3.,h));c=mix(c,vec3(.935,.915,.775),smoothstep(3.,8.,h));c=mix(c,vec3(.932,.880,.790),smoothstep(8.,14.,h));return mix(c,vec3(.925,.900,.875),smoothstep(14.,22.,h));}
void main(){ivec2 I=ivec2(gl_FragCoord.xy),M=textureSize(uH,0)-1;vec2 p=here();vec4 c=texelFetch(uH,I,0),m=texelFetch(uM,I,0);
#define HT(i1,j1) texelFetch(uH,clamp(I+ivec2(i1,j1),ivec2(0),M),0).x
float a0=HT(1,0),a1=HT(-1,0),a2=HT(0,-1),a3=HT(0,1);vec2 g=vec2(a0-a1,a2-a3)/(2.*uView.z);float sea=uSea+uRain*.12,h=c.x-sea,sl=length(g),gs=length(c.yz),mat=floor(m.z*4.+.5);vec3 paper=vec3(1.);
vec3 N=normalize(vec3(-g*1.25,1.)),S=normalize(vec3(-c.yz*1.3,1.));float k=dot(N,uSun)*.72+dot(S,uSun)*.28-uSun.z,H=clamp(h/24.,0.,1.),grain=(vn(p*1.9)-.5)*.16+(h1(floor(p*1.6))-.5)*.08;
float sh=smoothstep(.0,.82,-k*1.22+grain*smoothstep(.02,.2,-k)),li=smoothstep(.02,.5,k+grain*.3);vec3 col;
float lake=m.x*4.;bool water=h<0.||lake>.10+.06*vn(p*.3);
if(water){float d=h<0.?-h:lake*.8+.2;vec3 a=vec3(.868,.930,.930),b=vec3(.735,.862,.896),e=vec3(.600,.778,.846),f=vec3(.490,.692,.788);float w=.10;col=mix(a,b,smoothstep(.55-w,.55+w,d));col=mix(col,e,smoothstep(1.7-w,1.7+w,d)*.85);col=mix(col,f,smoothstep(3.2-w,3.2+w,d)*.7);col*=.985+.03*vn(p*vec2(.02,.3));float gd=max(sl,.012);float L=0.;for(int i=0;i<4;i++){float q=float(i);float lv=.16+q*.17+q*q*.05;L=max(L,ink(abs(d-lv)/gd/uView.z,.42)*(1.-q*.24));}if(h<0.)col=mix(col,vec3(.30,.52,.64),L*.5*step(d,1.5));L=ink(abs(d-1.7)/gd/uView.z,.4)*.35+ink(abs(d-3.2)/gd/uView.z,.4)*.35;col=mix(col,vec3(.25,.47,.60),L);col*=1.-.16*sh+.05*li;
float ice=max(uIce,h<0.?smoothstep(1.05,.72,length((p-uFloe.xy)/uFloe.zw)+.55*(fb(p*.011)-.47)):0.);if(ice>0.){float cr=abs(vn(p*.035)+.5*vn(p*.09)-.72);vec3 ic=mix(vec3(.915,.965,.99),vec3(.50,.73,.87),ink(cr*26.,.55)*.7);ic*=.96+.06*vn(p*.2);col=mix(col,ic,smoothstep(.0,.25,ice*1.25-fb(p*.009)));}}
else{col=tint(h);if(c.x<0.&&mat<.5){float rp=.5+.5*sin((p.x*.35+p.y*.8)*.42+fb(p*.02)*9.);col=mix(vec3(.955,.895,.745),vec3(.815,.765,.640),smoothstep(-.6,-3.,c.x));col*=.965+.05*rp;}
// woods climb as far as the cold lets them
float line=9.5+3.*(fb(p*.012)-.47)*2.,wd=m.y*smoothstep(.47,.50,fb(p*.0125+3.)+.10*smoothstep(.02,.22,gs)-.07*step(h,1.1))*smoothstep(line,line-.6,h)*smoothstep(.12,.4,h)*step(mat,.5);wd*=1.-uIce;if(wd>0.){vec2 q=p/4.6,i=floor(q);float t=0.,sd=0.;for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 o2=i+vec2(x,y)-step(fract(q),vec2(.5)),r=q-o2-.5-(h2(o2)-.5)*.6;t=max(t,smoothstep(.42,.25,length(r)));sd=max(sd,smoothstep(.45,.25,length(r-vec2(.2,.2))));}col=mix(col,vec3(.700,.800,.610)*(1.-.13*sd+.08*t),wd*.92);}
// bare rock is drawn: short strokes down the slope, thick in the shade and hardly there in the sun
float steep=smoothstep(.20,.46,gs)*smoothstep(5.5,9.,h)*step(mat,.5)+.8*step(.5,mat)*step(mat,1.5)*smoothstep(.12,.3,gs);vec3 rock=mix(vec3(.905,.872,.825),vec3(.80,.785,.785),H);col=mix(col,rock,steep*.75);
// snow lies where it can hold on
float sn=smoothstep(13.5-uIce*16.,16.5-uIce*15.,h+(fb(p*.03)-.47)*7.-gs*4.2)*step(mat,.5);sn=max(sn,uIce*smoothstep(.1,.6,uIce*1.3-fb(p*.012))*step(mat,.5));col=mix(col,vec3(.985,.99,.995),sn);
vec3 dark=mix(vec3(.50,.52,.60),vec3(.44,.49,.66),sn);if(mat==1.){float R=uVol.z;vec2 d=p-uVol.xy;float a=atan(d.y,d.x),r=length(d)/R+(fb(vec2(cos(a),sin(a))*3.+2.)-.47)*.05;vec2 cc=d-vec2(-.13,.13)*R;float b=length(cc)/(R*.47);col=r>.86?vec3(.965,.945,.885):vec3(.955,.43,.19)*(.90+.2*fb(p*.05));if(r<.86)col=mix(col,col*vec3(.75,.55,.5),smoothstep(.62,.9,fb(p*.03+5.)+.25)*.6);float f=fuse(p);vec2 cs=cc+uSun.xy*R*.17;if(b>=1.&&r<1.)col*=1.-.55*smoothstep(1.02,.90,length(cs)/(R*.47))*(1.-uBroke);if(b<1.||f<R*.045){col=mix(vec3(.105,.107,.12),vec3(.20,.195,.21),fb(p*.06)*.8);vec2 gl=(cc-uSun.xy*R*.25)/(R*.47);col+=vec3(.42,.42,.46)*smoothstep(.62,.0,length(gl))*(.75+.5*fb(p*.08))*(1.-uBroke);}dark=vec3(.40,.38,.42);}
if(mat==3.){
   vec2 q=(p-uVol.xy)/uVol.z;
   vec3 crest=caldera(q);
   vec3 basalt=rockInk(q);
   vec3 sand=vec3(1.,.86,.54);
   col=mix(sand,vec3(.95,.71,.27),smoothstep(.01,.28,crest.g));
   col=mix(col,basalt,smoothstep(.32,.58,crest.r*.68+crest.g*.32));
   col=mix(col,vec3(1.,.95,.75),smoothstep(10.45,12.7,h)*.60);
   col=mix(col,vec3(1.,.40,.05),crest.r*uBroke*.88);
   col*=.93+.15*vn(p*.12);
   dark=vec3(.51,.59,.75);
}
if(mat==4.){
   vec3 q=reef(p);
   vec3 inkRock=rockInk(vec2(q.z,q.y));
   col=mix(vec3(.99,.89,.66),inkRock,smoothstep(-.04,.04,crestAt(q)));
   dark=vec3(.61,.57,.47);
}
if(mat==2.){vec4 t=isle(p);vec3 b=t.w<1.5?vec3(.985,.775,.27):vec3(.97,.985,.99);col=mix(b,vec3(.10,.20,.42),smoothstep(.25,.6,t.y));dark=vec3(.55,.55,.68);}
col=mix(col,col*dark,sh*mix(.62,1.,H)*(mat>.5?.8:1.));col=mix(col,col*vec3(1.05,1.015,.86)+vec3(.02,.015,0.),li*(1.-sn)*.75*step(mat,.5));if(mat>.5)col*=1.+li*.25;
if(mat==1.&&length(p-uVol.xy-vec2(-.13,.13)*uVol.z)<uVol.z*.5)steep=0.;if(steep>.02&&sn<.85){vec2 q=p/uDense,i=floor(q);float ha=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o2=i+vec2(x,y),r=h2(o2),ce=(o2+.2+.6*r)*uDense;ivec2 J=ivec2((ce-uView.xy)/uView.z);J.y=int(uRes.y)-J.y;vec4 e=texelFetch(uH,clamp(J,ivec2(0),M),0);float es=length(e.yz);vec2 dr=e.yz/(es+1e-4);dr=normalize(dr+(r-.5)*.5);float kk=dot(normalize(vec3(-e.yz*1.3,1.)),uSun)-uSun.z,len=uDense*(.35+.75*r.x),w=(.16+1.05*smoothstep(.15,-.55,kk))*(.6+.6*r.y);vec2 z=p-ce;float al=dot(z,dr),ac=abs(dot(z,vec2(-dr.y,dr.x))+sin(al*.5+r.x*6.)*.35);ha=max(ha,ink(ac/uView.z,w/uView.z*.62*(1.-pow(abs(al)/len,2.)))*step(abs(al),len)*smoothstep(.2,.4,es));}col=mix(col,vec3(.235,.225,.25),ha*steep*(1.-sn*.9)*(mat==1.?.55:.80));}
// contours, every fifth one heavier; on ice they are blue, on rock they give way to the strokes
float iv=1.45,ph=h/iv+uSlide,q=abs(fract(ph-.5)-.5)*iv/max(sl,.004)/uView.z,five=step(abs(fract(ph/5.+.5)-.5),.1),gap=iv/max(sl,.004);float cl=ink(q,five>.5?.85:.42)*smoothstep(2.6,5.,gap)*(five>.5?.95:.62)*smoothstep(.45,.9,h);col=mix(col,mix(vec3(.62,.40,.24),vec3(.32,.55,.75),sn),cl*(1.-steep*.45)*step(mat,.5)*mix(1.,.55,wd));if(mat>.5){float bl=step(dot(col,vec3(1.)),.95)*step(mat,1.5);col=mix(col,mix(col*.72,vec3(.62,.60,.62),bl),ink(q,.5)*smoothstep(3.,6.,gap)*mix(.6,.42,bl));}
}
float co=max(length(g),.02);if(lake<.05)col=mix(col,vec3(.16,.36,.48),ink(abs(h)/co/uView.z,.75)*.9);
if(mat==1.){float R=uVol.z,fl=.75+.25*sin(uT*9.+p.x*.1)*sin(uT*6.3);float st=star(p-uStar,R*.17,.52+uBurn*uT*3.);if(uBroke<.5){float gl=exp(-max(0.,st-R*.03)/(R*.05));col=mix(col,vec3(1.,.62,.16),gl*.55*fl);col=mix(col,vec3(1.,.985,.93),smoothstep(R*.052,R*.036,st));vec2 cc=p-uVol.xy-vec2(-.13,.13)*R;float ck=crack(cc,R);col=mix(col,vec3(1.,.55,.15),exp(-max(0.,ck)/(R*.022))*.5*fl);col=mix(col,vec3(1.,.95,.84),smoothstep(R*.022,R*.012,ck));}else{vec2 cc=p-uVol.xy-vec2(-.13,.13)*R;float b=length(cc)/(R*.47),la=smoothstep(.8,.55,b+.25*(fb(p*.05+uT*.3)-.5));col=mix(col,mix(vec3(1.,.35,.06),vec3(1.,.85,.35),fb(p*.07-uT*.5)),la*uBroke);}}
col=mix(paper,col,uInk);o=vec4(clamp(col,0.,1.),1.);}`;

// paper on linen on a table, and whatever weather is passing
export const PAPER = `${HEAD}out vec4 o;uniform sampler2D uArt;uniform highp sampler2D uH;uniform vec4 uSheet,uFrame;uniform vec2 uFold;uniform vec3 uSun;uniform float uT,uRain,uSlip,uFlash,uSea,uCloud,uTick;uniform vec4 uRing;${VIEW}${NOISE}
vec3 wood(vec2 p){float r=length(vec2(p.x*.012+fb(p*vec2(.004,.03))*2.,p.y*.11));float g=fb(vec2(p.x*.012,p.y*.42))*.7+vn(vec2(p.x*.05,p.y*2.6))*.3;return mix(vec3(.20,.115,.065),vec3(.42,.265,.155),g)*(.85+.25*sin(r*3.)*.4);}
void main(){vec2 p=here(),uv=gl_FragCoord.xy/uRes;float sx=uSheet.x,sy=uSheet.y,ex=uSheet.z,ey=uSheet.w;vec2 e2=vec2(vn(p*.05)-.5,vn(p*.05+40.)-.5)*1.6;float ed=min(min(p.x-sx,ex-p.x),min(p.y-sy,ey-p.y))+e2.x;
if(ed<0.){vec3 w=wood(p);vec2 q=p-vec2(9.,11.);float s=min(min(q.x-sx,ex-q.x),min(q.y-sy,ey-q.y));w*=mix(1.,.35,smoothstep(-16.,4.,s));w*=.82+.25*smoothstep(2000.,0.,length(p));o=vec4(pow(w,vec3(1./1.35)),1.);return;}
vec2 px=1./uRes;vec3 a=texture(uArt,uv).rgb;if(uSlip>0.){vec2 s1=vec2(sin(uT*1.7),cos(uT*1.3))*uSlip*8./uView.z*px,s2=vec2(cos(uT*1.1+2.),sin(uT*1.9))*uSlip*8./uView.z*px;a=vec3(texture(uArt,uv+s1).r,texture(uArt,uv+s2).g,texture(uArt,uv-s1).b);}
// the frame: two lines and a ruler of dark and light
float fr=min(min(p.x-uFrame.x,uFrame.z-p.x),min(p.y-uFrame.y,uFrame.w-p.y));if(fr<0.){a=vec3(1.);float o1=-fr;if(o1<7.){bool ho=min(p.y-uFrame.y,uFrame.w-p.y)<min(p.x-uFrame.x,uFrame.z-p.x);float t=(ho?p.x-uFrame.x:p.y-uFrame.y)/uTick;a=mix(a,vec3(.16,.15,.17),step(.5,fract(t))*step(1.6,o1)*step(o1,5.6));}a=mix(a,vec3(.16,.15,.17),max(1.-smoothstep(.3,1.1,abs(o1-.6)),max(1.-smoothstep(.2,.9,abs(o1-6.8)),1.-smoothstep(1.,1.8,abs(o1-11.)))));}
vec3 pa=vec3(.968,.945,.885);pa*=.985+.03*(vn(p*.9)-.5)+.02*(vn(p*vec2(.4,3.))-.5);pa*=1.-.055*smoothstep(.52,.75,fb(p*.0045+3.))-.05*smoothstep(120.,0.,ed);vec3 c=a*pa;
// cut into panels and laid on linen, so that it folds
vec2 f=(p-uSheet.xy)/uFold,n=floor(f+.5);vec2 d=(f-n)*uFold;vec2 in1=step(vec2(.5),n)*step(n*uFold+1.,uSheet.zw-uSheet.xy);float dx=in1.x>.5?abs(d.x):1e3,dy=in1.y>.5?abs(d.y):1e3,dm=min(dx,dy)+.5*(vn(p*.22)-.5);float bend=(in1.x*sign(d.x)*exp(-abs(d.x)/46.)*(mod(n.x,2.)<.5?-1.:1.)+in1.y*sign(d.y)*exp(-abs(d.y)/46.)*(mod(n.y,2.)<.5?-1.:1.));c*=1.+bend*.055;c=mix(c,c*vec3(.90,.86,.78),exp(-dm*.16)*.8);if(dm<1.5){float wv=.5+.5*sin(p.x*2.6)*sin(p.y*2.6);c=vec3(.77,.71,.60)*(.72+.35*wv);}else if(dm<2.6)c=mix(c,vec3(.98,.955,.90),.5*vn(p*.8));float cr=length(d)*step(1.5,in1.x+in1.y);if(in1.x+in1.y>1.5&&cr<9.)c=mix(c,vec3(.80,.74,.62),smoothstep(9.,3.,cr+3.*vn(p*.5))*.7);
// clouds go over, rain comes down
float h=texture(uH,uv).x;float cd=smoothstep(.50,.72,fb(p*.0021+vec2(uT*.011,uT*.004)))*uCloud;c*=1.-cd*vec3(.15,.125,.08)*(1.+uRain*.9);
if(uRain>0.){c*=mix(vec3(1.),vec3(.86,.90,.95),uRain);for(int i=0;i<2;i++){float z=17.+float(i)*9.;vec2 q=vec2(p.x+p.y*.35,p.y)/vec2(z*.55,z*2.6);q.y-=uT*(3.4+float(i));vec2 id=floor(q);vec2 r=h2(id+float(i)*31.);if(r.x<uRain*.75){vec2 l=fract(q)-vec2(.2+.6*r.y,.5);c=mix(c,vec3(.30,.46,.60),(1.-smoothstep(.02,.07,abs(l.x)))*smoothstep(.34,.2,abs(l.y))*.55);}}vec2 q=p/24.;vec2 id=floor(q);vec2 r=h2(id+floor(uT*1.6+h1(id)*9.)*7.);float t=fract(uT*1.6+h1(id)*9.),l=length(fract(q)-.2-.6*r)*24.;if(h<uSea&&r.x<uRain*.8)c=mix(c,vec3(.24,.42,.55),(1.-smoothstep(.4,1.2,abs(l-t*8.)))*(1.-t)*.8);}
if(uRing.z>0.){float l=length(p-uRing.xy);c=mix(c,vec3(1.,.93,.75),exp(-pow((l-uRing.z)/26.,2.))*uRing.w*.75);}c+=vec3(1.,.72,.35)*uFlash;
o=vec4(c,1.);}`;
