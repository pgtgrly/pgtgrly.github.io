/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stone: two tiles baked once (grain a millimetre across, and the way sandstone splits in sheets), then the floor of the whole court from
// the distances to its joints, its cut channels and the wax in it.
import { HEAD } from './gpu.js';

const NOISE = `
float vn(vec2 p,int per,int s){ vec2 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.-15.)+10.); ivec2 a=ivec2(i); 
#define H(I,J) h33(ivec3((a.x+I)%per,(a.y+J)%per,s)).x
 return mix(mix(H(0,0),H(1,0),f.x),mix(H(0,1),H(1,1),f.x),f.y); }
float gn(vec2 p,int per,int s){ vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.); ivec2 a=ivec2(i); float r[4]; for(int k=0;k<4;k++){ ivec2 o=ivec2(k&1,k>>1); float t=h33(ivec3((a+o)%per,s)).x*6.2831853; r[k]=dot(vec2(cos(t),sin(t)),f-vec2(o)); } return mix(mix(r[0],r[1],u.x),mix(r[2],r[3],u.x),u.y)*1.5; }
float fb(vec2 u,int per,int s,int n){ float a=.5,r=0.; for(int k=0;k<n;k++){ r+=a*gn(u*float(per),per,s+k); per*=2; a*=.5; } return r; }
vec3 wor(vec2 p,int per,int s){ ivec2 i=ivec2(floor(p)); vec2 f=fract(p); float a=9.,b=9.,id=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec3 h=h33(ivec3((i+ivec2(x,y)+per)%per,s)); float d=length(vec2(x,y)+h.xy-f); if(d<a){ b=a; a=d; id=h.z; } else b=min(b,d); } return vec3(a,b,id); }
`;

// tile one is a square metre: x,y slope of the surface, the shade of each grain, how deep the pits are
export const GRAIN =
  HEAD +
  NOISE +
  `uniform vec2 uRes; out vec4 o;
float hgt(vec2 u){ float g=vn(u*512.,512,1)*.6+vn(u*256.,256,2)*.7+vn(u*128.,128,3)*.8; vec3 w=wor(u*46.+vec2(gn(u*16.,16,5),gn(u*16.,16,6))*.35,46,7), v=wor(u*110.,110,9); float pit=w.z>.80?smoothstep(.34*(w.z-.55),.02,w.x):0., pin=v.z>.72?smoothstep(.30,.06,v.x):0.; return g*.00034-pit*.0011-pin*.00055+gn(u*22.,22,12)*.00045; }
void main(){ vec2 u=gl_FragCoord.xy/uRes; float e=1./uRes.x, h=hgt(u); vec2 s=vec2(hgt(u+vec2(e,0))-hgt(u-vec2(e,0)),hgt(u+vec2(0,e))-hgt(u-vec2(0,e)))/(2.*e);
 float a=vn(u*512.,512,21), b=vn(u*340.,340,22), c=vn(u*170.,170,23); float sh=.5+(a-.5)*.42+(b-.5)*.34+(c-.5)*.30; vec3 r=h33(ivec3(gl_FragCoord.xy,31)); if(r.x>.992) sh-=.24*r.y; if(r.x<.008) sh+=.26; 
 vec3 w=wor(u*46.+vec2(gn(u*16.,16,5),gn(u*16.,16,6))*.35,46,7), v=wor(u*110.,110,9); float pit=max(w.z>.80?smoothstep(.34*(w.z-.55),.02,w.x):0.,.7*(v.z>.72?smoothstep(.30,.06,v.x):0.)); o=vec4(s*.9+.5,sh,pit); }`;

// tile two is three metres: sandstone splits along its bedding, so its face is a staircase of sheets a millimetre thick; and iron has wandered through it in bands
export const SHEETS =
  HEAD +
  NOISE +
  `uniform vec2 uRes; out vec4 o;
float hgt(vec2 u){ vec2 w=u+vec2(fb(u,5,41,4),fb(u,5,51,4))*.05; float n=fb(w,4,61,7)*7.5+fb(w,17,71,4)*.7, k=floor(n), f=n-k; float edge=smoothstep(.0,.10+.10*vn(u*24.,24,81),f); return (k+edge)*.00135+f*.0005+fb(u,30,91,3)*.0008; }
void main(){ vec2 u=gl_FragCoord.xy/uRes; float e=1./uRes.x; vec2 s=vec2(hgt(u+vec2(e,0))-hgt(u-vec2(e,0)),hgt(u+vec2(0,e))-hgt(u-vec2(0,e)))/(6.*e);
 vec2 w=u+vec2(fb(u,3,101,5),fb(u,3,111,5))*.16; float iron=fb(w,3,121,4); iron=abs(fract(iron*4.5+.5*fb(u,9,131,3))-.5)*2.; float mott=fb(u+.3,5,141,7); o=vec4(s*1.6+.5,iron,clamp(mott*.9+.5,0.,1.)); }`;

// one stroke of anything: a capsule, drawn as its distance, the nearest one kept
export const NEAR_V = `#version 300 es
precision highp float; layout(location=0) in vec4 aSeg; layout(location=1) in vec3 aIs; uniform vec2 uCourt; uniform float uReach; out vec2 vP; flat out vec4 vS; flat out vec3 vI;
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1., a=aSeg.xy, b=aSeg.zw, d=b-a; float l=length(d); vec2 t=l>1e-5?d/l:vec2(1,0), n=vec2(-t.y,t.x); float r=uReach+max(aIs.x,0.); vec2 p=(a+b)*.5+t*q.x*(l*.5+r)+n*q.y*r; vP=p; vS=aSeg; vI=aIs; gl_Position=vec4(p/uCourt*2.-1.,0.,1.); }`;
const ALONG = `#version 300 es
precision highp float; in vec2 vP; flat in vec4 vS; flat in vec3 vI; out vec4 o; void main(){ vec2 a=vS.xy,b=vS.zw-a,p=vP-a; float t=clamp(dot(p,b)/max(dot(b,b),1e-9),0.,1.), d=length(p-b*t); `;
export const NEAR_F = ALONG + 'o=vec4(d-vI.x); }';
// the same strokes again, for when the water reaches each place and which way it runs there
export const WHEN_F =
  ALONG + 'gl_FragDepth=clamp(d,0.,1.); o=vec4(mix(vI.y,vI.z,t),b/max(length(b),1e-6),0.); }';

// each slab has its own tone, its own iron and lies a hair higher or lower than the next
export const SLAB_V = `#version 300 es
precision highp float; layout(location=0) in vec2 aAt; layout(location=1) in vec4 aIs; uniform vec2 uCourt; flat out vec4 vI; void main(){ vI=aIs; gl_Position=vec4(aAt/uCourt*2.-1.,0.,1.); }`;
export const SLAB_F = `#version 300 es
precision highp float; flat in vec4 vI; out vec4 o; void main(){ o=vI; }`;
