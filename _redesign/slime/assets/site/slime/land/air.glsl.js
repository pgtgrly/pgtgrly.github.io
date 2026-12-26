/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is behind everything and in front of it: the glow at the end of the plate, dust, and the close lens that all of it is seen through.
import { HEAD, LIB, BACK } from '../glsl.js';
import { CAM, FLESH } from './height.glsl.js';

export const SKY_F =
  HEAD +
  LIB +
  BACK +
  CAM +
  'uniform float uTime,uFlip;' +
  FLESH +
  'in vec2 uv;out vec4 o;void main(){vec2 s=(uv*2.-1.)*uB.zw/uB.x;vec3 d=normalize(uF+uR*s.x+uU*s.y);d.z*=uFlip;if(uFlip<0.)d.z=abs(d.z);o=vec4(sky(d),9e3);}';
export const DUST_V =
    HEAD +
    CAM +
    'in vec4 b;in vec4 c;uniform float uDpr;out vec4 k;out float dd;void main(){vec4 p=lay(b.xyz);k=c;dd=p.w;float g=pow(max(dot(normalize(b.xyz-uE),normalize(vec3(.10,-1.,.10))),0.),26.);k.rgb*=.45+3.2*g;gl_Position=p;gl_PointSize=clamp(b.w*uB.x/max(p.w,1.),1.,70.)*uDpr;}',
  DUST_F =
    HEAD +
    LIB +
    'in vec4 k;in float dd;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float a=ss(1.,.35,r)*k.w;if(a<.02)discard;float hl=ss(.5,.0,length(q-vec2(-.3,-.35)));o=vec4(k.rgb*(.55+.6*(1.-r)+hl*.7)*a,0.);}';

/* the lens: a close one, so little is in focus. Then glow, film and the quiet behind the words */
export const LENS =
  HEAD +
  LIB +
  `in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec4 uC,uQ[8];uniform vec2 uPx;uniform float uTime,uMix,uVg;uniform vec4 uSun;float coc(float z){z=max(abs(z),1.);return min(abs(1./z-1./uC.x)*uC.y,uC.z);}
vec3 soft(float l){vec2 e=uPx*exp2(l)*.5;return .25*(textureLod(uS,uv+e,l).rgb+textureLod(uS,uv-e,l).rgb+textureLod(uS,uv+vec2(e.x,-e.y),l).rgb+textureLod(uS,uv+vec2(-e.x,e.y),l).rgb);}
void main(){vec4 c=textureLod(uS,uv,0.);float z=c.a,cc=coc(z),R=cc;for(int i=0;i<12;i++){float f=float(i)*2.1,q=(i<6?.35:.85)*uC.z;float y=coc(textureLod(uS,uv+vec2(cos(f),sin(f))*q*uPx,0.).a);if(y>q*.8)R=max(R,y);}R=max(R,.8);vec3 s=c.rgb;float W=1.,cv=step(z,0.);z=abs(z);float a=2.4*h2(gl_FragCoord.xy);const int M=40;for(int i=0;i<M;i++){float r=sqrt((float(i)+.6)/float(M))*R*1.04;a+=2.3999632;vec4 t=textureLod(uS,uv+vec2(cos(a),sin(a))*r*uPx,0.);float ct=coc(t.a),nr=step(t.a,0.);t.a=abs(t.a);if(t.a>z)ct=min(ct,cc*1.6);float w=ss(r-1.4,r+1.4,ct)/(1.+ct*ct*.06);vec3 v=min(t.rgb,vec3(3.2));w*=1.+.35*dot(v,vec3(.33));s+=v*w;W+=w;cv+=nr*w;}cv/=W;
vec3 k=s/W;k=mix(c.rgb,k,ss(.3,1.4,max(cc,W>2.?1.4:0.)));if(uMix<=0.)k/=max(cv,.02);else if(uSun.z>0.){vec3 ry=vec3(0.);float jt=h2(gl_FragCoord.xy+3.);for(int i=1;i<13;i++){vec2 u=mix(uv,uSun.xy,(float(i)-.5*jt)/12.5);vec3 q=textureLod(uS,u,3.5).rgb;ry+=max(dot(q,vec3(.35,.5,.15))-.72,0.)*(1.-float(i)*.035);}k+=min(ry/12.,1.5)*vec3(1.,.74,.42)*uSun.z*ss(.62,.05,length((uv-uSun.xy)*vec2(1.,uPx.x/uPx.y)));}vec3 g=max(soft(3.)-.55,0.)*.10+max(soft(4.6)-.35,0.)*.10+max(soft(6.)-.18,0.)*.10;k+=g*vec3(1.,.86,.66);
vec2 q=uv-.5;k*=1.-uVg*dot(q,q);vec2 p=vec2(uv.x,1.-uv.y);for(int i=0;i<8;i++){vec4 b=uQ[i];if(b.z<=b.x)continue;vec2 e=max(max(b.xy-p,p-b.zw),0.)*vec2(1.,uPx.x/uPx.y);k*=1.-.64*exp(-dot(e,e)*110.)*ss(.012,.09,dot(k,vec3(.34)));}
k=k*(1.+k*.12)/(1.+k*.42);k=pow(max(k,0.),vec3(1./2.2));k=mix(k,k*k*(3.-2.*k),.30);k+=(h2(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.022;o=vec4(k,max(uMix,cv));}`;
