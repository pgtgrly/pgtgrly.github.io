/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Down the cable: brightness and colour share one wire, so each leaks into the other, and a tired tape makes it worse.
import { HEAD } from './common.js';

export const CABLE = `${HEAD}
out vec4 o;
uniform sampler2D tS,tO;
uniform float uT,uBad,uSw,uFrame,uKeep,uMono;
uniform vec3 uPow;
uniform vec2 uN;
#define N uN
vec3 yiq(vec3 c) {
  return vec3(dot(c,vec3(.299,.587,.114)),dot(c,vec3(.596,-.274,-.322)),dot(c,vec3(.211,-.523,.312)));
}
void main() {
  vec2 v=(uv-.5)/uPow.xy+.5;
  bool off=max(abs(v.x-.5),abs(v.y-.5))>.5;
  float ln=floor(v.y*240.);
  float bad=uBad;
  float roll=uSw<.55?(.55-uSw)*(.55-uSw)*2.6:0.;
  v.y=fract(v.y+roll+bad*.10*sin(uT*1.3)*step(.55,bad));
  float hook=exp(-(1.-v.y)*16.);
  v.x+=bad*(.050*hook*sin(uT*3.+v.y*40.)+.006*(h1(ln+floor(uT*30.))-.5)+.018*sin(v.y*7.+uT*2.)*bad);
  float bar=fract(uT*.13)*1.3-.15,bd=smoothstep(.075,.0,abs(uv.y-bar))*bad;
  v.x+=bd*.09*(h1(ln*3.+floor(uT*24.))-.3);
  v.x+=(uSw<.3?(.3-uSw)*.5*(h1(ln+floor(uT*40.))-.5):0.);
  vec2 px=vec2(v.x*N.x,ln);
  float ph=PI*.5*floor(px.x)+PI*mod(ln+uFrame,2.),Y=0.,W=0.,I=0.,Q=0.,Z=0.;
  float ghost=.10+.10*bad;
  for(int i=-6;i<=6;i++) {
    float f=float(i);
    vec3 k=yiq(textureLod(tS,vec2(v.x+f/N.x,v.y),0.).rgb);
    float a=ph+PI*.5*f,s=k.x+k.y*cos(a)+k.z*sin(a);
    s+=(h2(vec2(floor(px.x)+f,ln)+fract(uT*13.)*77.)-.5)*(.045+.30*bd+.05*bad);
    float w=abs(f)<1.5?1.:abs(f)<2.5?.5:0.;
    w*=.25;
    Y+=s*w;
    W+=w;
    float z=.5+.5*cos(f*PI/7.);
    I+=s*cos(a)*z;
    Q+=s*sin(a)*z;
    Z+=z;
  }
  float y0=yiq(textureLod(tS,v,0.).rgb).x;
  Y=mix(Y/W,y0,.62)+(y0-Y/W)*.45;
  I=I/Z*2.;
  Q=Q/Z*2.;
  float gh=yiq(textureLod(tS,vec2(v.x-.022,v.y),0.).rgb).x;
  Y+=(gh-Y)*ghost*.22;
  float cs=(1.-.75*bad*step(.5,fract(uT*.37+v.y*2.)))*(1.-uMono)*1.12;
  I*=cs;
  Q*=cs;
  vec3 c=vec3(Y+.956*I+.621*Q,Y-.272*I-.647*Q,Y-1.106*I+1.703*Q);
  float sn=h2(floor(vec2(uv.x*300.,ln))+floor(uT*30.)*3.1);
  c=mix(c,vec3(sn*.9),max(bd*.75*step(.45,h2(vec2(ln,floor(uT*24.)))),smoothstep(.42,.10,uSw)));
  if(off)c=vec3(0.);
  c*=uPow.z;
  vec3 old=textureLod(tO,uv,0.).rgb;
  o=vec4(max(clamp(c,0.,1.),old*uKeep),1.);
}`;
