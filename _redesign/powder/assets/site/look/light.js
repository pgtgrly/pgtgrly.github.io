/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Light, followed properly in two dimensions: every flame, every drop of lava lights the grains round it, water and ice stain what
// passes through them, and solid things throw soft shadows. These are radiance cascades: five of them, each looking four times
// further than the last with a quarter of the probes.
import { DYE, HEAD } from './stuff.js';

export const LAMPS = 12;
export const dye = `const vec3 DYE[7]=vec3[7](${DYE.map((v) => `vec3(${v.map((n) => n.toFixed(4))})`)});`;

// one dot of light for every three by three cells: how much they shine, and how much they hold back
export const LAMP = `${HEAD}
uniform usampler2D uS, uH;
uniform vec2 uO, uWH;
uniform vec4 uLamp[${LAMPS}], uAir[8], uTile[8];
uniform vec3 uLampC[${LAMPS}];
uniform int uNl, uNt;
layout(location=0) out vec4 oE;
layout(location=1) out vec4 oX;
${dye}
void stuff(uvec4 s,out vec3 x,out vec3 e){
  uint id=s.r;
  e=vec3(0); x=vec3(.22);
  if(id==WATER) x=DYE[min(int(s.a>>1u),6)];
  else if(id==LAVA){ x=vec3(.45); e=.45*vec3(4.3,1.18,.16)*(.55+.9*fract(float(s.g)*.0039*7.)); }
  else if(id==OIL){ x=vec3(.05,.08,.16); if(s.b>0u) e=vec3(1.2,.42,.09); }
  else if(id==ACID){ x=vec3(.08,.01,.10); e=.03*vec3(.7,2.2,.2); }
  else if(id==MELT) x=vec3(.05,.14,.16);
  else if(id==ICE) x=vec3(.026,.012,.008);
  else if(id==GLASS) x=vec3(.012,.010,.010);
  else if(id==WAX) x=vec3(.05,.13,.15);
  else if(id==SNOW||id==DRIFT) x=vec3(.07,.055,.045);
  else if(id==PLANT||id==PETAL) x=vec3(.14,.09,.15);
  else if(id==PACK||id==PICT) x=vec3(.050,.060,.075);
  else if(id==ROCK) x=vec3(.26);
  else if(id==BONE) x=vec3(.14);
  else if(id==GLOW) e=vec3(.36,.48,.40);
  if(s.b>0u&&(id==WOOD||id==PLANT||id==PETAL)) e=vec3(1.5,.46,.08);
}
void main(){
  ivec2 b=ivec2(gl_FragCoord.xy)*3+ivec2(uO);
  vec3 E=vec3(0), X=vec3(0), x, e;
  float steam=0., firm=0.;
  for(int j=0;j<3;j++) for(int i=0;i<3;i++){
    ivec2 p=b+ivec2(i,j);
    if(p.x<0||p.y<0||p.x>=int(uWH.x)||p.y>=int(uWH.y)){ X+=.4; firm+=1.; continue; }
    uvec4 s=texelFetch(uS,p,0);
    if(s.r<=SMOKE){
      vec4 a=uAir[texelFetch(uH,p,0).b&15u];
      x=vec3(a.w); e=a.rgb*a.w;
      if(s.r==FIRE){ x+=.10; e+=.10*vec3(17.,6.2,1.5)*(.35+min(1.,float(s.b)/40.)); }
      else if(s.r==STEAM){ x+=.05; steam+=1.; }
      else if(s.r==SMOKE){ x+=.10; steam+=.35; }
    } else {
      if(s.r>=ASH) firm+=1.;
      stuff(s.r==BODY?uvec4(s.b,s.g,0u,s.a):s,x,e);
    }
    E+=e; X+=x;
  }
  vec2 c=vec2(b)+1.5;
  for(int i=0;i<uNl;i++){
    vec4 l=uLamp[i];
    float d=length(c-l.xy);
    if(d<l.z) E+=9.*uLampC[i]*smoothstep(1.,.6,d/l.z)*(firm>4.?0.:1.);
  }
  for(int i=0;i<uNt;i++){
    vec4 k=uTile[i];
    if(k.z>0.&&c.x>k.x&&c.y>k.y&&c.x<k.x+k.z&&c.y<k.y+k.w){ X=vec3(1.6); firm=9.; }
  }
  oE=vec4(E/9.,steam/9.); oX=vec4(X/9.,firm/9.);
}`;

export const RAYS = `${HEAD}
uniform sampler2D uE, uX, uUp;
uniform vec2 uL;
uniform int uI, uTop;
out vec4 o;
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy);
  int sq=2<<uI;
  ivec2 ts=ivec2(uL)>>uI, tile=px/ts, pr=px-tile*ts;
  int k=tile.x+tile.y*sq;
  float D=float(sq*sq), a=(float(k)+.5)/D*6.2831853, q=float(1<<(2*uI));
  vec2 dir=vec2(cos(a),sin(a)), at=(vec2(pr)+.5)*float(1<<uI);
  float t0=1.6*(q-1.)/3., len=1.6*q;
  int n=uI==0?3:uI==1?5:uI==2?7:8;
  float ds=len/float(n), lod=max(0.,log2(ds)-.2);
  vec3 T=vec3(1), R=vec3(0);
  for(int i=0;i<n;i++){
    vec2 s=(at+dir*(t0+ds*(float(i)+.5)))/uL;
    if(s.x<0.||s.y<0.||s.x>1.||s.y>1.){ T=vec3(0); break; }
    vec3 x=textureLod(uX,s,lod).rgb, e=textureLod(uE,s,lod).rgb, w=exp(-x*ds*3.);
    R+=T*e*(1.-w)/max(x,1e-4); T*=w;
  }
  if(uI<uTop){
    int s2=sq*2;
    vec2 t2=vec2(ts>>1), c=clamp((vec2(pr)+.5)*.5,vec2(.5),t2-.5);
    vec3 U=vec3(0);
    for(int j=0;j<4;j++){ int k2=k*4+j; U+=texture(uUp,(vec2(k2%s2,k2/s2)*t2+c)/(2.*uL)).rgb; }
    R+=T*U*.25;
  }
  o=vec4(R,1.);
}`;
