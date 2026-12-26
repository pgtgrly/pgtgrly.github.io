/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How grains move. The page is cut into blocks of four cells, and each block only ever swaps its own grains, so nothing is lost or made.
import { HEAD } from './stuff.js';

export const MOVE = `${HEAD}
uniform usampler2D uS;
uniform ivec2 uOff;
uniform int uT, uNw, uNt;
uniform ivec4 uReg;
uniform vec2 uG;
uniform vec4 uW[4], uWd[4], uTile[8];
out uvec4 o;
bool loose(uvec4 s){ return s.r<ROCK; }
bool runny(uvec4 s){ return s.r>=OIL&&s.r<=LAVA; }
float dens(uvec4 s,bool wind){
  if(s.r==AIR) return 3.5;
  if(s.r<=SMOKE) return wind?4.2:float(s.r);
  return s.r==ASH?4.4:s.r==SNOW?4.7:s.r==SEED?5.5:float(s.r);
}
float ease(uvec4 s){ return s.r==LAVA?.42:s.r==SNOW?.26:s.r==ASH?.3:s.r==MELT?.4:1.; }
bool sinks(uvec4 u,uvec4 l,float r,bool w){
  if(!loose(u)||!loose(l)) return false;
  float a=dens(u,w), b=dens(l,w);
  if(a<=b) return false;
  if(w) return u.r!=LAVA||r<.4;
  if(u.r==AIR) return r<(l.r==FIRE?.62:l.r==STEAM?.30:.22);
  return r<(runny(l)?.34:ease(u));
}
// liquids run sideways the way they were already running, and turn back when they meet a wall
void run(inout uvec4 L,inout uvec4 R,float k){
  uvec4 t;
  bool rl=runny(L), rr=runny(R);
  float slow=(L.r==LAVA||R.r==LAVA||L.r==MELT||R.r==MELT)?.18:.96;
  if(rl&&loose(R)&&dens(R,false)<dens(L,false)){
    if((L.a&1u)==1u){ if(k<slow){ t=L;L=R;R=t; } } else if(k<.06) L.a^=1u;
  } else if(rr&&loose(L)&&dens(L,false)<dens(R,false)){
    if((R.a&1u)==0u){ if(k<slow){ t=L;L=R;R=t; } } else if(k<.06) R.a^=1u;
  } else {
    if(rl&&!loose(R)) L.a&=~1u;
    if(rr&&!loose(L)) R.a|=1u;
    bool gas=L.r<=SMOKE&&R.r<=SMOKE&&L.r!=R.r, dye=rl&&rr&&L.r==R.r&&L.r==WATER;
    if((gas||dye)&&k<.3){ t=L;L=R;R=t; }
  }
}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy), b0=((p+uOff)/2)*2-uOff, q=p-b0;
  uvec4 me=texelFetch(uS,p,0);
  if(b0.x<uReg.x||b0.y<uReg.y||b0.x+1>=uReg.z||b0.y+1>=uReg.w){ o=me; return; }
  uvec4 s[4];
  s[0]=texelFetch(uS,b0,0); s[1]=texelFetch(uS,b0+ivec2(1,0),0);
  s[2]=texelFetch(uS,b0+ivec2(0,1),0); s[3]=texelFetch(uS,b0+ivec2(1,1),0);
  if(s[0].r==s[1].r&&s[2].r==s[3].r&&s[0].r==s[2].r){ o=me; return; }
  for(int i=0;i<uNt;i++){
    vec4 k=uTile[i];
    if(k.z<=0.||b0.x+1<int(k.x)||b0.y+1<int(k.y)||b0.x>int(k.x+k.z)||b0.y>int(k.y+k.w)) continue;
    o=me; return;
  }
  vec3 r=rnd(b0,uT), r2=rnd(b0+7919,uT);
  bool wind=false;
  vec2 bc=vec2(b0)+1., g=uG;
  for(int i=0;i<uNw;i++){
    vec2 d=bc-uW[i].xy;
    float l=length(d);
    if(l<uW[i].z&&r2.x<uW[i].w*(1.-l/uW[i].z)){ g=uWd[i].z>0.?d/max(l,.01):uWd[i].xy; wind=true; }
  }
  // which way is down for this block, just now
  int m=r2.y<abs(g.x)/(abs(g.x)+abs(g.y)+1e-5)?(g.x>0.?2:3):(g.y>=0.?0:1);
  ivec4 ix=m==0?ivec4(0,1,2,3):m==1?ivec4(2,3,0,1):m==2?ivec4(0,2,1,3):ivec4(1,3,0,2);
  uvec4 A=s[ix.x], B=s[ix.y], C=s[ix.z], D=s[ix.w], t;
  bool ma=false, mb=false;
  if(sinks(A,C,r.x,wind)){ t=A;A=C;C=t; ma=true; }
  if(sinks(B,D,r.y,wind)){ t=B;B=D;D=t; mb=true; }
  if(!ma&&!mb){
    bool ad=(loose(B)||loose(C))&&(A.r!=SNOW||r.z<.3)&&sinks(A,D,r.z,wind);
    bool other=(loose(A)||loose(D))&&(B.r!=SNOW||r.z<.3)&&sinks(B,C,r.z,wind);
    if(ad&&(!other||r2.z<.5)){ t=A;A=D;D=t; ma=true; }
    else if(other){ t=B;B=C;C=t; mb=true; }
  }
  if(!ma&&!mb&&!wind){ run(A,B,r.x); run(C,D,r.y); }
  s[ix.x]=A; s[ix.y]=B; s[ix.z]=C; s[ix.w]=D;
  o=s[q.x+2*q.y];
}`;
