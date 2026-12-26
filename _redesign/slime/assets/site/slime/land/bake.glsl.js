/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From the veins to a map of heights: each vein is a stroke, and the tide, the other mould, oats and salt are worked in after that.
import { HEAD, LIB } from '../glsl.js';

// where the one vein runs that everything follows, and the ground beyond it that the red one holds
export const WAY = `uniform float uX;float way(float d){return uX*(78.*sin(d/430.+.6)+24.*sin(d/171.+2.))*ss(650.,1500.,d);}
`;

export const SEG_V =
  HEAD +
  `in vec2 a;in vec4 b;in vec4 c;uniform vec4 uW;uniform vec2 uEye;out vec2 q;flat out float h;flat out vec4 k;flat out vec2 dr;flat out float lo;void main(){vec2 d=b.zw-b.xy;lo=max(uW.w*.9,length((b.xy+b.zw)*.5-uEye)*.0078);float l=length(d);vec2 t=l>.01?d/l:vec2(1.,0.),n=vec2(-t.y,t.x);float m=max(max(c.x,c.y),lo)*2.6+uW.w*2.;h=l*.5;q=a*vec2(h+m,m);k=c;dr=t;vec2 p=(b.xy+b.zw)*.5+t*q.x+n*q.y;gl_Position=vec4((p-uW.xy)/uW.z*2.-1.,0.,1.);}`;
export const SEG_F =
  HEAD +
  `in vec2 q;flat in float h;flat in vec4 k;flat in vec2 dr;flat in float lo;out vec4 o;void main(){float x=clamp(q.x/max(h,.001)*.5+.5,0.,1.),r=mix(k.x,k.y,x),w=max(r,lo),d=length(vec2(max(abs(q.x)-h,0.),q.y))/w,p=d<1.?sqrt(1.-.97*d*d):.173*exp(-(d-1.)*3.4);p*=r*sqrt(r/w)*1.02;float in_=step(d,1.6)*step(.01,abs(k.w));vec2 f=(dr*k.w*.5+.5)*in_;o=k.z<.5?vec4(p,0.,f):vec4(0.,p,f);}`;
export const SOIL =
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
