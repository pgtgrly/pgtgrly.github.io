/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small programs that keep the state of the pane: drops and beads as heights, mist as a density that a finger rubs out and a breath puts back.
// The mist has three channels: how thick it is, where a finger has been, and how fresh the breath is.
import { HEAD, NOISE } from './street.js';

// each drop a small dome, a little out of round, longer behind when it runs. a: across, down, radius. b: stretch, seed, -, how uneven
export const DROP = [
  `#version 300 es
in vec2 p;in vec4 a,b;uniform vec2 uA;out vec2 q;out vec4 s;out float R;
void main(){q=p*1.25;s=b;R=a.z;vec2 k=vec2(1.,1.+max(0.,p.y)*b.x);vec2 c=a.xy+vec2(1.,-1.)*p*1.25*a.z*k;gl_Position=vec4(c.x/uA.x*2.-1.,1.-c.y*2.,0,1);}`,
  `#version 300 es
precision highp float;in vec2 q;in vec4 s;in float R;out vec4 o;
void main(){vec2 p=q;p.x*=1.+max(0.,p.y)*s.x*.42;float a=atan(p.y,p.x),w=1.+s.w*(.13*sin(2.*a+s.y)+.09*sin(3.*a+s.y*2.7)+.05*sin(5.*a+s.y*5.1));
 float r=length(p)/w,f=1.-r*r;if(f<=0.)discard;f*=.86;o=vec4(f,f*R,0,1);}`,
];

// a finger or a breath: a capsule from one place to the next. b: radius, strength, does it leave a trace, is it a breath
export const RUB = [
  `#version 300 es
in vec2 p;in vec4 a,b;uniform vec2 uA;out vec2 w;flat out vec4 g,h;
void main(){vec2 d=a.zw-a.xy;float l=length(d);vec2 n=l>1e-6?d/l:vec2(1,0),m=vec2(-n.y,n.x);float r=b.x*1.3;w=mix(a.xy,a.zw,p.x*.5+.5)+n*p.x*r+m*p.y*r;g=a;h=b;gl_Position=vec4(w.x/uA.x*2.-1.,1.-w.y*2.,0,1);}`,
  `#version 300 es
precision highp float;in vec2 w;flat in vec4 g,h;out vec4 o;
void main(){vec2 d=g.zw-g.xy,e=w-g.xy;float t=clamp(dot(e,d)/max(dot(d,d),1e-9),0.,1.),r=length(e-d*t)/h.x;
 float a=atan(e.y,e.x),soft=1.-smoothstep(.25,1.15+.10*sin(a*3.+g.x*40.)+.05*sin(a*7.+g.y*50.),r);
 float k=mix(smoothstep(1.25,.72,r),soft*soft,h.w)*h.y;if(k<=.0005)discard;o=vec4(h.w,h.z,h.w,k);}`,
];

// time passes: mist settles towards uTo (uneven by uCloud), marks and breaths fade. The old picture is multiplied by the blend colour
export const SETTLE =
  HEAD +
  NOISE +
  `uniform float uTo,uK,uCloud,uA;void main(){float to=uTo;if(uCloud>0.){vec2 p=vec2(uv.x*uA,uv.y);to=clamp(uTo+(fb(p*vec2(2.6,3.4)+3.)-.47)*uCloud,0.,1.);}o=vec4(to*uK,0,0,0);}`;

// what is written stays open: the strokes, with the ragged edge that a fingertip leaves
export const HOLD =
  HEAD +
  NOISE +
  `uniform sampler2D uTex;uniform float uK;
void main(){vec2 z=vec2(textureSize(uTex,0)),e=1.4/z,g=uv*z/z.y;
 vec2 n=vec2(vn(g*34.),vn(g*34.+9.))-.5,w=uv+(n+.28*(vec2(vn(g*150.),vn(g*150.+4.))-.5))*z.y/z*.0036;
 float b=texture(uTex,w).b*2.;for(int i=0;i<8;i++){float a=float(i)*.7854;b+=texture(uTex,w+vec2(cos(a),sin(a))*e*(i%2==0?1.:2.)).b;}b*=.1;
 o=vec4(0,1,0,(smoothstep(.10,.28,b)*.66+smoothstep(.52,.80,b)*.34)*uK);}`;
