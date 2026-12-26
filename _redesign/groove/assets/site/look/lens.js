/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera: what is out of focus is spread over a disc, what is too bright bleeds a little, and then it is film. Behind words the picture is a little darker, so that they can be read.
import { HEAD } from '../gpu.js';

export const VEILS = 4; // the most blocks of words that can lie on the picture at once
export const BLUR =
  HEAD +
  `uniform sampler2D uFrom; uniform vec2 uRes; uniform float uMost; out vec4 o;
void main(){ vec2 px=1./uRes, uv=gl_FragCoord.xy*px; vec4 a=texture(uFrom,uv); float most=uRes.y*uMost; vec3 c=a.rgb; float w=1., turn=grain(gl_FragCoord.xy,3.)*6.283;
  for(int i=1;i<40;i++){
    float f=sqrt(float(i)/40.), th=float(i)*2.39996+turn; vec4 s=texture(uFrom,uv+vec2(cos(th),sin(th))*f*most*px);
    float k=smoothstep(f*most-1.,f*most+1.,max(s.a*most,0.)); if(s.a>a.a+.02) k*=smoothstep(f*most-1.,f*most+1.,mix(a.a,s.a,.6)*most); c+=min(s.rgb,vec3(9.))*k; w+=k; }
  o=vec4(c/w,1.); }`;
export const DOWN =
  HEAD +
  `uniform sampler2D uFrom; uniform vec2 uRes; uniform float uFirst; out vec4 o;
void main(){ vec2 uv=gl_FragCoord.xy/uRes, p=.5/uRes;
  vec3 c=(texture(uFrom,uv+p*vec2(1,1)).rgb+texture(uFrom,uv+p*vec2(-1,1)).rgb+texture(uFrom,uv+p*vec2(1,-1)).rgb+texture(uFrom,uv+p*vec2(-1,-1)).rgb)*.25;
  if(uFirst>.5){ c*=smoothstep(.7,2.2,max(c.r,max(c.g,c.b))); c=min(c,vec3(8.)); } o=vec4(c,1.); }`;
export const UP =
  HEAD +
  `uniform sampler2D uFrom, uOver; uniform vec2 uRes; out vec4 o;
void main(){ vec2 uv=gl_FragCoord.xy/uRes, p=1.2/vec2(textureSize(uFrom,0)); vec3 c=texture(uFrom,uv).rgb*4.;
  for(int i=0;i<4;i++){ vec2 d=vec2(i<2?1.:-1.,(i&1)==0?1.:-1.), e=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1); c+=texture(uFrom,uv+d*p).rgb*2.+texture(uFrom,uv+e*p*1.6).rgb; }
  o=vec4(c/16.*.8+texture(uOver,uv).rgb,1.); }`;
export const FILM =
  HEAD +
  `uniform sampler2D uFrom, uGlow; uniform vec2 uRes; uniform float uSeed, uEdge; uniform vec4 uVeil[${VEILS}]; uniform float uDark[${VEILS}]; out vec4 o;
vec3 smooth_(vec2 uv){ // takes the stairs out of slanting edges
  vec2 p=1./uRes; vec3 m=texture(uFrom,uv).rgb, k=vec3(.3,.59,.11);
  float a=dot(sqrt(texture(uFrom,uv+p*vec2(-1,-1)).rgb),k), b=dot(sqrt(texture(uFrom,uv+p*vec2(1,-1)).rgb),k), c=dot(sqrt(texture(uFrom,uv+p*vec2(-1,1)).rgb),k), d=dot(sqrt(texture(uFrom,uv+p).rgb),k), e=dot(sqrt(m),k);
  float lo=min(e,min(min(a,b),min(c,d))), hi=max(e,max(max(a,b),max(c,d))); if(hi-lo<.05+hi*.08) return m;
  vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-6.,6.)*p;
  vec3 A=.5*(texture(uFrom,uv+g*-.1667).rgb+texture(uFrom,uv+g*.1667).rgb), B=A*.5+.25*(texture(uFrom,uv-g*.5).rgb+texture(uFrom,uv+g*.5).rgb); float l=dot(sqrt(B),k); return l<lo||l>hi?A:B; }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes, q=uv-.5; vec3 c=smooth_(uv)+texture(uGlow,uv).rgb*.10; c*=1.-dot(q,q)*uEdge;
  for(int i=0;i<${VEILS};i++){ if(uDark[i]<=0.) continue; vec4 b=uVeil[i]; vec2 d=max(b.xy-gl_FragCoord.xy,gl_FragCoord.xy-b.zw); float far=length(max(d,0.))+min(max(d.x,d.y),0.); float k=uDark[i]*smoothstep(.20,0.,far/min(uRes.x,uRes.y)); c*=1.-k; c/=1.+k*4.*max(c.r,max(c.g,c.b)); }
  c*=1.35; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(.4545)); c=mix(c,c*c*(3.-2.*c),.18);
  c+=(grain(gl_FragCoord.xy,uSeed)+grain(gl_FragCoord.xy,uSeed+7.)-1.)*.022*(1.-.5*c); o=vec4(c,1.); }`;
