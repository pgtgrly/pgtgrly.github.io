/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The drop. Its shapes are distance functions, so it can turn from a ball into a bomb into letters without a seam.
import { HEAD } from './light.js';
export const SHAPE = `${HEAD}
uniform float uMotion,uRise,uPow,uReach,uLoose,uT,uPress,uPulse,uBoom,uLong,uK,uNeck,uTilt;uniform int uFa,uFb;uniform vec3 uMag,uFoot;uniform vec2 uYaw;uniform vec4 uB[12];uniform sampler2D uCat,tSa,tSb;
#define PHI 1.61803399
float uLow=0.;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define Q(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)
return mix(mix(mix(Q(vec3(0)),Q(vec3(1,0,0)),f.x),mix(Q(vec3(0,1,0)),Q(vec3(1,1,0)),f.x),f.y),mix(mix(Q(vec3(0,0,1)),Q(vec3(1,0,1)),f.x),mix(Q(vec3(0,1,1)),Q(vec3(1)),f.x),f.y),f.z);}
// the spikes' places are worked out once and kept on a small map of the ball
vec3 spot(vec3 n,sampler2D m){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 q=n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);return texelFetch(m,ivec2(clamp(q*.5+.5,0.,.9999)*512.),0).xyz;}
float spiky(vec3 p,float R,float N,float pull,float base){float l=length(p);if(uLow>.5)return l-R*(1.04+.16*pow(clamp(dot(p/l,uMag),0.,1.),2.)*pull*uPow);if(l>R*2.)return l-R*1.75;vec3 n=p/max(l,1e-4),c=N>300.?spot(n,tSa):spot(n,tSb);float gap=sqrt(4.*PI/N),m=clamp(dot(c,uMag)*.5+.5,0.,1.);m*=m*m;float grow=uPow*(base+pull*.62*m*m*(.7+uPress*.6));grow*=1.+.07*sin(uT*2.2+c.x*9.+c.y*7.);float x=length(c-n)/gap,tip=grow*exp(-x*3.1)*1.2,body=R*(1.-.05*pull)+.016*(sin(n.x*3.3+uT*.6)*sin(n.y*2.9-uT*.5+1.)+sin(n.z*3.7+n.x*1.3+uT*.4));float sl=grow*3.7/gap*exp(-3.1*max(x-.22,0.));return (l-body-tip)*max(.17,inversesqrt(1.+sl*sl));}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
const vec3 BO=vec3(.12,.2,0.),BE=vec3(1.02,1.42,0.);
float star(vec3 s){s.xy=rot(uT*.7)*s.xy;float d=9.,r=.215+.05*sin(uT*17.)*sin(uT*7.);for(int i=0;i<3;i++){d=smin(d,cap(s,vec3(-r,0,0),vec3(r,0,0),.066),.03);s.xy=rot(PI/3.)*s.xy;}return d;}
float bomb(vec3 p){vec3 q=p+BO;float d=spiky(q,.88,220.,.13,.0);vec3 u=normalize(vec3(.55,.83,0.));float h=dot(q,u);d=smin(d,max(length(q-u*h)-.29,abs(h-.95)-.11)-.04,.07);vec3 a=u*1.06,k=vec3(.72,1.20,.05*sin(uT));d=smin(d,cap(q,a,k,.085),.08);d=smin(d,cap(q,k,BE,.07),.07);return min(d,star(q-BE));}
float cat(vec3 p){float g=mix(1.02,.80,uLong),k=smoothstep(.05,.95,uLong),e=max(max(abs(p.x)-2.5*g,abs(p.y)-.62*g),abs(p.z)-.34);if(e>.2)return e;vec2 t=clamp(p.xy/vec2(5.2,1.3)/g+.5,.002,.998);float A=textureLod(uCat,vec2(t.x,clamp(t.y,.01,.99)*.5),0.).x,B=textureLod(uCat,vec2(t.x,clamp(t.y,.01,.99)*.5+.5),0.).x;float d=(mix(A,B,k)-.5)*1.2*g+.16*sin(PI*k)*(n3(p*5.+uT)-.3);vec2 w=vec2(d-.092*g,abs(p.z)-.13);float b=min(max(w.x,w.y),0.)+length(max(w,0.))-.066;vec3 v=normalize(vec3(p.xy*vec2(.6,1.),p.z+.5));float m=pow(clamp(dot(v,uMag)*.5+.5,0.,1.),8.);vec2 c=fract(p.xy*7.+vec2(.5*floor(mod(p.y*7.,2.)),0.))-.5;b-=.13*uPow*m*(.5+uPress)*exp(-length(c)*5.)*smoothstep(.0,-.05,w.x)*step(0.,p.z);return max(e,b*.55);}
float wave(vec3 p){p.yz=rot(-1.02)*p.yz;float r=length(p.xz),d=9.;float a=atan(p.z,p.x);for(int i=0;i<4;i++){float R=.26+float(i)*.36,h=.24*sin(uT*3.-R*4.2)*(1.-.15*float(i));float t=.105*(1.-.13*float(i));float sp=.05*uPow*pow(.5+.5*cos(a*(9.+float(i)*9.)),6.)*(1.+uPress);d=min(d,length(vec2(r-R,p.y-h))-t-sp);}return smin(d,length(p-vec3(0.,.24*sin(uT*3.)+.05,0.))-.14,.1)*.8;}
// a pen nib, and the drop that keeps falling off it
float nib(vec3 p){p.xy=rot(-.42)*p.xy;p.xz=rot(.34*sin(uT*.5)+.25)*p.xz;float y=p.y,w=y>.35?mix(.56,.36,smoothstep(.35,.62,y)):.56*pow(clamp((y+1.45)/1.8,0.,1.),1.25)+.012,z=p.z+.62*p.x*p.x-.10;float o=max(abs(p.x)-w,max(-1.45-y,y-1.15));o=max(o,.105-length(p.xy-vec2(0.,.16)));o=max(o,.011+.006*(1.-smoothstep(-1.4,.1,y))-abs(p.x)-step(.16,y)*9.);float d=max(o,abs(z)-.028)*.62-.012;d=smin(d,max(length(p.xz*vec2(1.,1.15)-vec2(0.,-.22))-mix(.06,.27,smoothstep(-1.1,.5,y)),max(-1.05-y,y-1.1))*.8,.04);d=min(d,max(length(p.xz-vec2(0.,-.12))-.44-.02*pow(.5+.5*cos(uT*1.4-y*6.),4.),max(1.02-y,y-1.75))*.9-.02);
float f=fract(uT*.42);vec3 tip=vec3(0.,-1.47,.10);d=smin(d,length((p-tip)*vec3(1.,.8,1.))-.13*smoothstep(0.,.72,f)*step(f,.76),.07);return d;}
// a looking glass: a ring of spikes on a handle
float lens(vec3 p){p.xy=rot(.80)*p.xy;p.xz=rot(.22*sin(uT*.6))*p.xz;float a=atan(p.x,p.y),r=length(p.xy);float n=44.,c=a*n/(2.*PI),i=round(c),m=clamp(dot(vec3(sin(i*2.*PI/n),cos(i*2.*PI/n),0.),uMag)*.5+.5,0.,1.);float d=length(vec2(r-.98,p.z))-.105,k=length(vec2((c-i)*2.*PI/n*r,p.z*1.2));d-=uPow*(.10+.34*pow(m,5.)*(1.+uPress*.6))*exp(-k*17.)*smoothstep(.90,1.06,r)*(1.+.2*sin(uT*2.+i));float y=-p.y-1.1;float h=max(length(p.xz)-mix(.085,.15,smoothstep(0.,1.05,y))-.018*pow(.5+.5*cos(y*22.),3.),abs(y-.55)-.62)-.02;return smin(d*.55,h*.85,.10);}
float pool(vec3 p){p.yz=rot(-uTilt)*p.yz;float r=length(p.xz);if(uLow>.5){vec2 z=vec2(r-1.55,abs(p.y)-.06);return min(max(z.x,z.y),0.)+length(max(z,0.));}float a=atan(p.z,p.x),R=1.62+.10*sin(a*3.+uT*.4)+.07*sin(a*5.-uT*.6);if(abs(p.y)>1.2)return abs(p.y)-1.;vec2 m=uMag.xz*1.25,g=(p.xz-m)*4.4,i1=vec2(1.,1.732),a1=mod(g,i1)-i1*.5,b1=mod(g-i1*.5,i1)-i1*.5,h=dot(a1,a1)<dot(b1,b1)?a1:b1,id=g-h;float in1=smoothstep(R,R*.55,length(id/4.4+m)),k=length(h),grow=uPow*in1*(.10+(.42+.3*uPress)*exp(-dot(id,id)*.05)),s=grow*exp(-k*3.6)+.14*exp(-pow(abs(length(p.xz-m)-uPulse*4.)*4.,2.))*step(.001,uPulse);float e=clamp(1.-r/R,0.,1.),th=.13*pow(e,.42);float sl=grow*15.*exp(-3.6*max(k-.2,0.));float d=p.y>0.?(p.y-th-s)*inversesqrt(1.+sl*sl):-p.y-th*1.2;return max(d,(r-R)*.8)*.72;}
// A cross-section through the corrugated metal follows the selected outline.
float emblem(vec3 p){
  float f=fract(uT*.54);
  float bump=uRise*uRise;
  p.xy=rot(.13*sin(uT*2.)*bump)*p.xy;
  p.z+=.054*sin(p.y*3.+uT*2.1)+.12*bump*sin(p.x*6.+uT*9.);
  float bead=9.;
  if(uMotion==1.){
    vec3 a=vec3(abs(p.x),p.yz);
    // From the gap to the pole caps.
    a.xy-=mix(vec2(.135,.06),vec2(.73,.92),f*f);
    bead=length(a)-.113*sin(PI*f);
  }else if(uMotion==2.){
    vec3 q=p;
    q.xy=rot(uT*1.87)*q.xy;
    bead=length(q-vec3(1.33,0.,.19))-.124;
  }else if(uMotion==3.){
    vec3 q=p-vec3(.6,-.18-.96*f*f,.08);
    bead=length(q*vec3(1.,.9,1.))-.112*sin(PI*f);
  }
  float bound=max(max(abs(p.x),abs(p.y))-1.29,abs(p.z)-.34);
  if(bound>.22)return min(bound,bead)*.8;
  vec2 uv=p.xy*vec2(1.,-1.)/2.6+.5;
  float distToEdge=(textureLod(uCat,clamp(uv,.001,.999),0.).r*255.-128.)/180.;
  vec2 w=vec2(distToEdge+.04,abs(p.z)-.17);
  float b=min(max(w.x,w.y),0.)+length(max(w,0.))-.051;
  if(uLow<.5){
    vec2 lattice=p.xy*6.;
    lattice.x+=.5*floor(mod(lattice.y,2.));
    float pulse=exp(-5.1*length(fract(lattice)-.5));
    b-=.124*pulse*uPow*(.43+uPress+bump)*smoothstep(.01,.11,-distToEdge);
  }
  return smin(b,bead,.086)*.66;
}
float form(int i,vec3 p){if(i==7)return emblem(p);return i==0?spiky(p,1.,320.,1.,.02):i==1?bomb(p):i==2?cat(p):i==3?wave(p):i==4?nib(p):i==5?pool(p):lens(p);}
vec3 local(vec3 w){vec3 p=(w-uAt.xyz)/uAt.w;p.yz=rot(uTilt)*p.yz;return p;}
float map(vec3 w){vec3 p=local(w),q=p;q.xz=rot(uYaw.x)*q.xz;float k=uK,d=k<.999?form(uFa,q):9.;if(k>.001){float e=form(uFb,q),s=smoothstep(.12,.88,k);d=mix(d,e,s)-.13*sin(PI*k)*(n3(q*2.4+uT*.4)-.3);d*=.8;}d+=uBoom*1.05;if(uLoose>.5)for(int j=0;j<12;j++){vec4 b=uB[j];if(b.w>.004)d=smin(d,length(p-b.xyz)-b.w,.16);}d*=uAt.w;
 // what it drinks and what it pours: a rope of liquid down to the sheet
 if(uNeck>.004){float y=w.y,f=clamp(y/max(uAt.y,.1),0.,1.);vec2 c=mix(uFoot.xz,uAt.xz,f*f*(3.-2.*f))+.035*vec2(sin(y*5.+uT*7.),cos(y*4.3+uT*6.));float R=uNeck*(.075+.30*exp(-y*5.)+.26*smoothstep(uAt.y-uAt.w*1.05,uAt.y-uAt.w*.55,y))+uNeck*.018*sin(y*11.-uT*16.);d=smin(d,max(length(w.xz-c)-R,y-uAt.y)*.7,.16*uAt.w);}
 return d;}`;
// how the drop looks: a black mirror that carries the sheet, the words and the lamps across its skin
export const DROP = `${SHAPE}
in vec2 uv;out vec4 o;uniform float uSkin;
vec3 unturn(vec3 q){q.yz=rot(-uTilt)*q.yz;return q;}
vec3 normal(vec3 p,float e){vec2 k=vec2(1.,-1.);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
vec3 room(vec3 o,vec3 d){if(d.y<-.02){float t=-o.y/d.y;vec2 q=o.xz+d.xz*t;vec4 h=inbox(q)*textureLod(tH,U(q),1.5);vec3 c=sheet(q)*mix(.10,.80,smoothstep(.2,2.6,length(q-uAt.xz)/uAt.w));c=mix(c,vec3(.02)+ORANGE*.03,smoothstep(.2,.7,h.g));return mix(c,ORANGE*.30,smoothstep(4.,14.,t));}return ORANGE*mix(.30,.055,smoothstep(-.02,.9,d.y));}
void main(){vec3 ro,rd;eye(uv,ro,rd);vec3 oc0=ro-uAt.xyz;float b=dot(oc0,rd),R=uAt.w*uReach,c=dot(oc0,oc0)-R*R,D=b*b-c;if(D<0.)discard;float t=max(0.,-b-sqrt(D)),far=-b+sqrt(D);vec3 p,n;bool hit=false;
 // the small drops that circle it, each a plain ball
 float tb=1e3;vec3 bc;if(uLoose<.5)for(int j=0;j<12;j++){vec4 q=uB[j];if(q.w<.004)continue;vec3 w=uAt.xyz+uAt.w*unturn(q.xyz),e=ro-w;float B=dot(e,rd),C=dot(e,e)-q.w*q.w*uAt.w*uAt.w,S=B*B-C;if(S>0.&&-B-sqrt(S)<tb){tb=-B-sqrt(S);bc=w;}}
 float cl=length(oc0-rd*b);if(cl<uAt.w*uSkin||uNeck>.004)for(int i=0;i<130;i++){p=ro+rd*t;float d=map(p);if(d<.0008*t){hit=true;break;}t+=d;if(t>far||t>tb)break;}
 bool small=tb<999.&&(!hit||tb<t);if(!hit&&!small)discard;if(small){t=tb;p=ro+rd*t;n=normalize(p-bc);}else n=normal(p,.0006*t);
 vec3 r=reflect(rd,n);float f=pow(1.-max(dot(n,-rd),0.),5.);vec3 w=room(p,r)+lamps(r);float q=.05*uAt.w,oc=1.;if(!small)for(int i=0;i<10;i++){float h=map(p+n*.03+r*q);if(h<.004){oc=0.;break;}q+=max(h,.03);if(q>2.6*uAt.w)break;}
 float ao=small?1.:clamp(map(p+n*.12*uAt.w)/(.10*uAt.w),0.,1.)*.6+.4*clamp(map(p+n*.4*uAt.w)/(.36*uAt.w),0.,1.);w=mix(ORANGE*.05+lamps(normalize(r+n*.8))*.05,w,oc);vec3 col=vec3(.004,.004,.005)+w*mix(.42,1.,f)*mix(.3,1.,ao);
 float bk=(uFa==1?1.-uK:0.)+(uFb==1?uK:0.);if(bk>.5&&!small){vec3 q2=local(p);q2.xz=rot(uYaw.x)*q2.xz;q2+=BO;if(q2.z>.4){vec2 e=q2.xy;float k=9.;vec2 a=vec2(-.06,.34),z[5]=vec2[5](vec2(.10,.24),vec2(.05,.12),vec2(.22,.05),vec2(.16,-.07),vec2(.34,-.12));for(int i=0;i<5;i++){vec2 v=z[i]-a,w3=e-a;k=min(k,length(w3-v*clamp(dot(w3,v)/dot(v,v),0.,1.))-.026*(1.-.16*float(i)));a=z[i];}col=mix(col,IVORY*(.8+.2*n.y),smoothstep(.006,-.004,k));}if(star(q2-BE)<.02)col=vec3(2.2,1.75,1.15)*(.75+.35*sin(uT*31.)*sin(uT*13.));}
 o=vec4(col,t);gl_FragDepth=t/60.;}`;
// the shape of its shadow, seen from the lamp
export const SHADE = `${SHAPE}
in vec2 uv;out vec4 o;uniform vec3 uSx,uSy;uniform float uSe;
void main(){uLow=1.;vec2 s=(uv*2.-1.)*uSe;vec3 a=uAt.xyz+uSx*s.x+uSy*s.y+uLight*uAt.w*2.6;float t=0.,h=0.;for(int i=0;i<36;i++){float d=map(a-uLight*t);if(d<.012){h=1.;break;}t+=max(d,.02);if(t>uAt.w*5.2)break;}o=vec4(h);}`;
// spikes stand at evenly spread places round a ball (a spiral of seeds, like a sunflower); for every direction, find the nearest
export const SEEDS = `#version 300 es
precision highp float;
#define PI 3.14159265
#define PHI 1.61803399
in vec2 uv;out vec4 o;uniform float uN;
vec4 seed(vec3 p,float n){float ph=min(atan(p.y,p.x),PI),ct=p.z,k=max(2.,floor(log(n*PI*sqrt(5.)*(1.-ct*ct))/log(PHI+1.)));float Fk=pow(PHI,k)/sqrt(5.);vec2 F=vec2(round(Fk),round(Fk*PHI)),ka=2.*F/n,kb=2.*PI*(fract((F+1.)*PHI)-(PHI-1.));mat2 iB=mat2(ka.y,-ka.x,kb.y,-kb.x)/(ka.y*kb.x-ka.x*kb.y);vec2 c=floor(iB*vec2(ph,ct-1.+1./n));float d=8.;vec3 b=vec3(0);for(int s=0;s<4;s++){float i=clamp(dot(F,vec2(s&1,s>>1)+c),0.,n-1.);float f=2.*PI*fract(i*PHI),z=1.-(2.*i+1.)/n,r=sqrt(max(0.,1.-z*z));vec3 t=vec3(cos(f)*r,sin(f)*r,z);float e=dot(t-p,t-p);if(e<d){d=e;b=t;}}return vec4(b,sqrt(d));}
void main(){vec2 q=uv*2.-1.;vec3 n=vec3(q,1.-abs(q.x)-abs(q.y));if(n.z<0.)n.xy=(1.-abs(q.yx))*vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.);n=normalize(n);o=vec4(seed(n.xzy,uN).xzy,1.);}`;
