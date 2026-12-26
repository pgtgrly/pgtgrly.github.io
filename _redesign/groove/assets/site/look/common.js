/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every part of the picture shares. Lengths are millimetres, measured from the spot in the groove where the fall ends:
// x points away from the middle of the record, y along the groove (away from us), z up. Down in the groove one unit is one groove width, WIDE millimetres.
import { LAND, WIDE } from '../sizes.js';

export const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
const float R0=${LAND}., U=${WIDE}, PI=3.14159265, STEEP=1.75;
uniform vec2 uRes; uniform vec3 uEye, uLamp, uCool; uniform mat3 uLook;
uniform float uLens, uTurn, uDeep, uFocus, uIris, uNY;
uniform sampler2D uName, uLabel, uNoise;
float sat(float x){ return clamp(x,0.,1.); }
vec4 nz(vec2 p){ return textureLod(uNoise,p/256.,0.); }
float fb(vec2 p){ return nz(p).x*.5+nz(p*2.03+17.).y*.27+nz(p*4.1+5.).z*.15+nz(p*8.3+31.).w*.08; }
vec4 hash(vec2 p){ return texelFetch(uNoise,ivec2(mod(p,256.)),0); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
// the lights of the room: a lamp with a warm shade, a window with the night in it, a little from the ceiling
const vec3 LC[3]=vec3[3](vec3(5.2,2.75,1.12),vec3(.42,.62,1.05),vec3(.16,.10,.065));
const float LS[3]=float[3](.13,.17,.5);
vec3 ld(int i){ return i==0?uLamp:i==1?uCool:vec3(.0,-.2,.98); }
// what a shiny thing sees when it looks that way
vec3 room(vec3 d){
  float up=d.z, a=max(0.,dot(d,uLamp));
  vec3 c=mix(vec3(.030,.014,.008),vec3(.060,.033,.020),smoothstep(-.1,.9,up));
  c+=vec3(1.,.50,.19)*(.16*pow(a,4.)+.8*pow(a,40.)+3.*smoothstep(.976,.990,a));
  vec3 w=uCool; vec2 q=vec2(dot(d,normalize(vec3(-w.y,w.x,0.))),d.z-w.z);
  if(dot(d,w)>0.){
    float pane=smoothstep(.17,.13,abs(q.x))*smoothstep(.21,.16,abs(q.y));
    c+=vec3(.30,.46,.80)*pane*(.35+.65*smoothstep(.006,.014,abs(q.x)))*(.35+.65*smoothstep(.006,.014,abs(q.y)));
  }
  return c; }
// the look through one dot of the picture
vec3 look(out float fp){ vec2 xy=(gl_FragCoord.xy*2.-uRes)/uRes.y; fp=2.*uLens/uRes.y; return normalize(uLook*vec3(xy*uLens,1.)); }
`;
