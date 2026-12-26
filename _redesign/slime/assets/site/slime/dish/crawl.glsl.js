/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The crowd: up to 1.2 million agents that wander over the plate, follow each other's trail, and so make the tissue.
import { HEAD, LIB } from '../glsl.js';
// one step of every agent: smell ahead, turn, crawl. Those with nothing under them are carried to where the body is
export const CRAWL =
  HEAD +
  `uniform sampler2D uA,uT,uG;uniform vec2 uN,uShift;uniform int uF;uniform float uRival,uGo,uPx;uniform vec4 uHex;out vec4 o;uint s;
uint mixed(uint v){v^=v>>16;v*=0x7feb352du;v^=v>>15;v*=0x846ca68bu;return v^(v>>16);}
float rnd(){s=s*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return float((w>>22u)^w)/4294967296.;}
float own(vec2 p,float k){vec2 u=p/uN;vec2 t=textureLod(uT,u,0.).rg;vec4 g=textureLod(uG,u,0.);float m=k<.5?t.r:t.g,e=k<.5?t.g:t.r,q=k<.5?g.r:g.g;return min(m,3.)*.62+q*1.5-e*1.2-max(0.,g.b-q*.7)*5.-g.a*4.;}
void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(uA,c,0);s=mixed(uint(c.x)+uint(c.y)*4096u+7u);float t1=rnd(),t2=rnd(),t3=rnd();s=mixed(s^mixed(uint(uF)+91u));float k=t1<uRival?1.:0.;vec2 p=a.xy-uShift;float an=a.z;
if(p.x>-50.){float SO=(4.+11.*t2*t2)*uPx,SA=.36+.42*t3;float f=own(p+SO*vec2(cos(an),sin(an)),k),l=own(p+SO*vec2(cos(an+SA),sin(an+SA)),k),r=own(p+SO*vec2(cos(an-SA),sin(an-SA)),k);
if(f<l&&f<r)an+=rnd()<.5?.5:-.5;else if(l>f||r>f)an+=l>r?.42:-.42;an+=(rnd()-.5)*.34;float go=an;float dh=distance(p,uHex.xy);if(dh<uHex.z&&dh>uHex.w)go=floor(an/1.0471976+.5)*1.0471976+.5236;p+=vec2(cos(go),sin(go))*uGo*(.6+.8*t2);}
bool gone=p.x<0.||p.y<0.||p.x>uN.x||p.y>uN.y;float here=0.,full=0.,wall=0.;if(!gone){vec4 g=textureLod(uG,p/uN,0.);vec2 t=textureLod(uT,p/uN,0.).rg;here=k<.5?g.r:g.g;full=k<.5?t.r:t.g;wall=max(0.,g.b-here*.7);if(wall>.5)here=0.;}
float lost=gone?1.:wall>.5?.4:wall>.15?.14:here<.04?.05:full>3.4?.05:.003;if(rnd()<lost){bool ok=false;for(int i=0;i<4;i++){vec2 q=vec2(rnd(),rnd())*uN;vec4 g=textureLod(uG,q/uN,0.);vec2 t=textureLod(uT,q/uN,0.).rg;float w=(k<.5?g.r:g.g)*1.25-(k<.5?t.r:t.g)*.30-max(0.,g.b-(k<.5?g.r:g.g)*.8)*4.;if(rnd()<w){p=q;an=rnd()*6.2831853;ok=true;break;}}if(!ok&&(gone||full>3.4))p=vec2(-99.);}
o=vec4(p,mod(an,6.2831853),k);}`;
export const DROP_V =
    HEAD +
    'uniform sampler2D uA;uniform vec2 uN;uniform int uW;uniform float uD;flat out vec2 c;void main(){vec4 a=texelFetch(uA,ivec2(gl_VertexID%uW,gl_VertexID/uW),0);c=a.w<.5?vec2(uD,0.):vec2(0.,uD);gl_Position=a.x<-50.?vec4(9.):vec4(a.xy/uN*2.-1.,0.,1.);gl_PointSize=1.;}',
  DROP_F = HEAD + 'flat in vec2 c;out vec4 o;void main(){o=vec4(c,0.,1.);}';
export const FADE =
  HEAD +
  LIB +
  `uniform sampler2D uT,uG;uniform vec2 uN,uShift;uniform float uKeep;out vec4 o;void main(){vec2 p=gl_FragCoord.xy+uShift;vec4 g=textureLod(uG,gl_FragCoord.xy/uN,0.);if(p.x<0.||p.y<0.||p.x>uN.x||p.y>uN.y){o=vec4(g.rg*(.6+1.6*h2(p)),0.,1.);return;}ivec2 i=ivec2(p),m=ivec2(uN)-1;vec2 c=texelFetch(uT,i,0).rg,b=vec2(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)b+=texelFetch(uT,clamp(i+ivec2(x,y),ivec2(0),m),0).rg;c=mix(c,b/9.,.42)*uKeep;c*=1.-.30*max(0.,g.b-max(g.r,g.g)*.7)-.45*g.a;o=vec4(min(c,vec2(9.)),0.,1.);}`;
// what the network, the letters, the words and the cuts tell the agents
export const HINT_V =
  HEAD +
  `in vec2 a;in vec4 b;in vec4 c;uniform vec2 uO,uS;out vec2 q;flat out vec2 h;flat out vec4 k;flat out vec2 dr;void main(){vec2 d=b.zw-b.xy;float l=length(d);vec2 t=l>.01?d/l:vec2(1.,0.),n=vec2(-t.y,t.x);float w=abs(c.x)*1.6+4.;if(c.w<0.){t=vec2(1.,0.);n=vec2(0.,1.);h=abs(d)*.5;q=a*(h+w);}else{h=vec2(l*.5,0.);q=a*vec2(l*.5+w,w);}vec2 p=(b.xy+b.zw)*.5+t*q.x+n*q.y;k=c;dr=t;gl_Position=vec4((p-uO)/uS*2.-1.,0.,1.);}`;
export const HINT_F =
    HEAD +
    'in vec2 q;flat in vec2 h;flat in vec4 k;flat in vec2 dr;out vec4 o;void main(){float d;if(k.w<0.){vec2 e=abs(q)-h;d=length(max(e,0.))+min(max(e.x,e.y),0.);}else d=length(vec2(max(abs(q.x)-h.x,0.),q.y));float w=max(k.x,.5),v=k.y*clamp(1.15-pow(d/w,2.5)*.75,0.,1.);if(k.w<0.)v=k.y*clamp(1.-d/w,0.,1.);o=k.z<.5?vec4(v,0.,0.,0.):k.z<1.5?vec4(0.,v,0.,0.):k.z<2.5?vec4(0.,0.,v,0.):vec4(0.,0.,0.,v);}',
  FLOW_F =
    HEAD +
    'in vec2 q;flat in vec2 h;flat in vec4 k;flat in vec2 dr;out vec4 o;void main(){float d=length(vec2(max(abs(q.x)-h.x,0.),q.y));float v=clamp(1.3-d/max(k.x*1.5,1.),0.,1.)*k.w;o=vec4(dr*v,0.,0.);}';
