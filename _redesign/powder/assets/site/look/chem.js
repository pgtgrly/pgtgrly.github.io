/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What grains do to each other: burning, melting, freezing, growing, dissolving, healing. Here too: the visitor's hand,
// whoever is walking about, and the picture on the disc.
import { HEAD } from './stuff.js';

export const HANDS = 10; // things a hand can do in one tick
export const MODE = { pour: 0, heat: 1, cold: 2, blast: 3, box: 4, eat: 5, thread: 6 };
export const BODIES = 4;
export const BODY_W = 176;
export const BODY_H = 152;

export const CHEM = `${HEAD}
uniform usampler2D uS, uH, uWho;
uniform int uT, uNb, uNt, uNk;
uniform float uGrow[8];
uniform vec4 uB[${HANDS}], uBp[${HANDS}], uTile[8], uPic;
uniform ivec4 uBody[${BODIES}];
uniform float uLevel, uLine;
uniform ivec2 uMix[32];
out uvec4 o;

const ivec2 AT[8]=ivec2[8](ivec2(0,-1),ivec2(0,1),ivec2(-1,0),ivec2(1,0),ivec2(-1,1),ivec2(1,1),ivec2(-1,-1),ivec2(1,-1));
vec3 r, q;               // this cell's dice
uvec4 c, h, n[8];        // what it is, what belongs here, and the eight round it
int hot=0, lava=0, wet=0, acid=0, plant=0, same=0, air=0, firm=0, pack=0;

bool burns(uint i){ return i==WOOD||i==OIL||i==PLANT||i==PETAL; }
bool hotty(uvec4 s){ return s.r==FIRE||s.r==LAVA||(s.b>0u&&burns(s.r)); }
uvec4 mk(uint id,vec3 r,float hue){
  uint g=uint(r.x*255.), b=0u, a=0u;
  if(id==FIRE) b=26u+uint(r.y*60.);
  else if(id==STEAM) b=110u+uint(r.y*140.);
  else if(id==SMOKE) b=60u+uint(r.y*150.);
  else if(id==SAND||id==SEED) a=uint(clamp(hue+r.z*10.,0.,255.));
  else if(id>=OIL&&id<=LAVA) a=uint(r.z*2.)|(uint(hue)<<1u);
  return uvec4(id,g,b,a);
}
uvec4 none(){ return uvec4(0u); }

// a solid thing lets go: what it is when it lies on the ground
uvec4 crumb(uint id){
  if(id==ICE||id==DRIFT) return mk(SNOW,q,0.);
  if(id==GLASS) return mk(SAND,q,200.);
  if(id==WAX) return mk(MELT,q,0.);
  if(id==STONE) return mk(SAND,q,30.);
  if(id==IRON) return mk(SCRAP,q,0.);
  if(id==BONE) return mk(r.y<.6?SAND:SNOW,q,240.);
  if(id==CHARGE) return mk(POWDER,q,0.);
  if(id==PICT) return uvec4(SAND,c.g,0u,c.a);
  return mk(FIRE,q,0.);
}

// somebody walks here. Their grains cover whatever is loose, and go back to air when they have gone past
bool body(ivec2 p){
  for(int i=0;i<uNk;i++){
    ivec2 at=p-uBody[i].xy;
    if(at.x<0||at.y<0||at.x>=uBody[i].z||at.y>=uBody[i].w) continue;
    uvec4 s=texelFetch(uWho,ivec2(at.x+i*${BODY_W},at.y),0);
    if(s.r==0u||(c.r>=ROCK&&c.r!=BODY)) continue;
    o=s.r==1u?uvec4(BODY,s.g,s.b,s.a):uvec4(s.b,s.g,s.b==FIRE?40u:0u,s.a); // 2: a grain that falls off them
    return true;
  }
  if(c.r==BODY){ o=none(); return true; }
  return false;
}

// the hand. k: chance, what it does, colour, half the height of a box
bool hand(vec2 P){
  uint id=c.r;
  for(int i=0;i<uNb;i++){
    vec4 b=uB[i], k=uBp[i];
    int mode=int(k.y);
    if(mode==${MODE.box}||mode==${MODE.thread}){
      if((mode==${MODE.box}||id==AIR)&&abs(P.x-b.x)<b.z&&abs(P.y-b.y)<k.w&&r.x<k.x){ o=mk(uint(b.w),q,k.z); return true; }
      continue;
    }
    float d=length(P-b.xy);
    if(d>b.z) continue;
    float f=1.-d/b.z;
    if(mode==${MODE.eat}){ if(id>=WOOD) o=r.x<.35?mk(ASH,q,0.):none(); return true; }
    if(mode==${MODE.pour}){ if(id<=SMOKE&&r.x<k.x){ o=mk(uint(b.w),q,k.z); return true; } }
    else if(mode==${MODE.heat}){
      if(id<=SMOKE&&r.x<k.x){ o=mk(FIRE,q,0.); return true; }
      if(burns(id)&&c.b==0u&&r.x<.10) o.b=200u;
      if((id==ICE||id==SNOW||id==DRIFT)&&r.x<.10){ o=mk(WATER,q,0.); return true; }
      if(id==WAX&&r.x<.06){ o=mk(MELT,q,0.); return true; }
      if((id==CHARGE||id==POWDER)&&r.x<.5){ o=mk(FIRE,q,0.); return true; }
    } else if(mode==${MODE.cold}){
      if(id==WATER&&r.x<.30){ o=uvec4(ICE,c.g,0u,0u); return true; }
      if(id==FIRE||id==STEAM){ o=mk(SNOW,q,0.); return true; }
      if(id==LAVA&&r.x<.10){ o=mk(RUBBLE,q,0.); return true; }
      if(id==MELT){ o=uvec4(WAX,c.g,0u,0u); return true; }
      if(burns(id)) o.b=0u;
      if(id<=SMOKE&&r.x<.012){ o=mk(SNOW,q,0.); return true; }
    } else if(mode==${MODE.blast}){
      float s=smoothstep(0.,.5,f)*k.x;
      if(id>=WOOD&&r.x<s){
        o=id==WOOD||id==PLANT||id==PETAL?(r.y<.3?uvec4(WOOD,c.g,0u,0u):mk(r.y<.5?FIRE:ASH,q,0.)):id==CHARGE?mk(FIRE,q,0.):crumb(id);
        return true;
      }
      if((id==AIR&&r.y<s*.3)||id==POWDER){ o=mk(FIRE,q,0.); return true; }
    }
  }
  return false;
}

// the picture on the disc: what no longer belongs lets go and runs down, and the new one is built up from the bottom
bool picture(vec2 P){
  if(P.x<uPic.x||P.y<uPic.y||P.x>uPic.z||P.y>uPic.w) return false;
  uint id=c.r;
  bool stuck=id==PICT||id==IRON||id==CHARGE||id==BONE, wrong=h.r!=id||(id==PICT&&h.a!=c.a);
  if(P.y>uLine&&h.r>=WOOD&&wrong){ if(r.x<.34) o=uvec4(h.r,h.g,0u,h.a); return true; }
  if(P.y>uLine&&h.r==AIR&&(stuck||(id>=ASH&&id<ROCK))){ if(r.x<.22) o=none(); return true; } // nothing may be left lying in it
  if(stuck&&wrong&&r.x<.12){ o=crumb(id); return true; }
  return false;
}

// the hills at the bottom of the page: a grain that comes to rest where the name should be stays there as what it is,
// and the gaps fill with the layer that is forming
bool hills(){
  if(h.r!=PACK) return false;
  uint id=c.r;
  if(id==PACK){ if(acid>0&&r.z<.01*float(acid)) o=none(); return true; }
  if(float(h.a)<=uLevel*255.&&acid==0&&(pack>0||n[1].r>=SAND)){
    if(id>=ASH&&id<ROCK){ if(r.z<.5) o=uvec4(PACK,c.g,id,c.a); return true; }
    if(r.z<(id<=SMOKE?.20:id<=LAVA?.02:0.)){
      ivec2 m=uMix[clamp((int(h.a)+int(h.g>>4u)-8)>>3,0,31)];
      o=uvec4(PACK,uint(q.x*255.),uint(m.x),uint(clamp(m.y+int(q.z*12.),0,255)));
      return true;
    }
  }
  return false;
}

// springs, flames that spread, and things that grow into the empty cell
bool grow(bool hurt){
  if(n[1].r==SPOUT&&n[1].g<=3u&&n[1].g>0u&&r.x*255.<float(n[1].b)){ o=mk(n[1].g,q,0.); return true; }
  if(n[0].r==SPOUT&&n[0].g>3u&&r.x*255.<float(n[0].b)*(n[0].b<9u?.04:1.)){ o=mk(n[0].g,q,float(n[0].a)); return true; }
  for(int i=1;i<6;i++) if(n[i].b>0u&&burns(n[i].r)&&r.x<.075){ o=mk(FIRE,q,0.); return true; }
  if(n[1].r==LAVA&&r.x<.0012){ o=mk(FIRE,q,0.); o.b=2u+uint(q.z*3.); return true; }
  if(plant==0||hurt) return false;
  for(int i=1;i<6;i++){
    uvec4 s=n[i];
    if(s.r==PLANT&&s.a>2u&&i!=2&&i!=3&&plant<=1&&r.x<.09){
      o=s.a<=5u?uvec4(PETAL,s.g,0u,4u):uvec4(PLANT,s.g,0u,s.a-1u-uint(q.x*1.6));
      return true;
    }
    if(s.r==PETAL&&s.a>1u&&r.y<.05){ o=uvec4(PETAL,s.g,0u,s.a-1u); return true; }
  }
  for(int i=6;i<8;i++) if(n[i].r==PETAL&&n[i].a>1u&&r.y<.05){ o=uvec4(PETAL,n[i].g,0u,n[i].a-1u); return true; }
  return false;
}

// what is light, wet or hot. True: nothing else happens to it in this tick
bool fluid(uint id){
  if(id==FIRE){
    if(wet>0&&r.x<.5) o=mk(STEAM,q,0.);
    else if(c.b<=2u) o=r.x<.12?mk(SMOKE,q,0.):none();
    else o.b=c.b-(r.y<.75?2u:1u);
    return true;
  }
  if(id==STEAM||id==SMOKE){
    if(c.b<=1u) o=(id==STEAM&&r.x<.22)?mk(WATER,q,0.):none();
    else if(r.y<.42) o.b=c.b-1u;
    return o.r==c.r;
  }
  if(id==OIL){
    if(c.b>0u){ if(r.x<.3) o.b=c.b-1u; if(c.b<=1u) o=mk(FIRE,q,0.); return true; }
    if(hot>0&&air>0&&r.x<.2){ o.b=50u+uint(q.y*60.); return true; }
  }
  if(id==MELT&&hot==0&&firm>0&&r.x<.02){ o=uvec4(WAX,c.g,0u,0u); return true; }
  if(id==WATER){
    if(lava>0&&r.x<.45||hot>0&&r.x<.05){ o=mk(STEAM,q,0.); return true; }
    if(plant>0&&r.x<.0012){ o=uvec4(PLANT,c.g,0u,uint(20.+q.x*50.)); return true; }
  }
  if(id==ACID) for(int i=0;i<8;i++){
    uint k=n[i].r;
    if(k>=ASH&&k!=ROCK&&k!=GLASS&&k!=SPOUT&&k!=DRAIN&&k!=BODY&&r.x<.012){ o=r.y<.5?mk(SMOKE,q,0.):none(); return true; }
  }
  if(id==LAVA&&wet>0&&r.x<.10){ o=mk(RUBBLE,q,0.); return true; }
  return false;
}

bool dust(uint id,int ch){
  if(id==ASH) { if(r.x<.0016){ o=none(); return true; } }
  else if(id==SNOW){ if(hot>0&&r.x<.3||ch!=1&&r.y<.0022){ o=r.z<.4?mk(WATER,q,0.):none(); return true; } }
  else if(id==SEED){
    if(firm>0&&n[1].r!=AIR&&n[1].r!=BODY&&r.x<.012){ o=uvec4(PLANT,c.g,0u,n[1].r==PACK?uint(5.+q.y*q.y*20.):uint(24.+q.y*q.y*90.)); return true; }
    if(hot>0){ o=mk(FIRE,q,0.); return true; }
  }
  else if(id==POWDER){ if(hot>0&&r.x<.5){ o=mk(FIRE,q,0.); return true; } }
  else if(id==SAND||id==GOLD){ if(lava>0&&r.x<.002){ o=uvec4(GLASS,c.g,0u,0u); return true; } }
  else if(id==RUBBLE){ if(lava>1&&r.x<.012){ o=mk(LAVA,q,0.); return true; } if(r.y<.0008){ o=none(); return true; } }
  if(id>=SNOW&&id<=SCRAP&&n[1].r==DRIFT&&r.z<.022){ o=none(); return true; } // fresh snow swallows what lies on it
  return false;
}

bool solid(uint id){
  if(id==WOOD){
    if(c.b>0u){
      if(wet>0&&r.y<.3) o.b=0u; else if(r.x<.16) o.b=c.b-1u;
      if(c.b<=1u) o=r.y<.35?mk(ASH,q,0.):none();
      return true;
    }
    if(hot>0&&r.x<.010){ o.b=150u+uint(q.x*100.); return true; }
  } else if(id==PLANT||id==PETAL){
    if(c.b>0u){ o.b=c.b>5u?c.b-5u:0u; if(c.b<=5u) o=r.y<.3?mk(ASH,q,0.):none(); return true; }
    if(hot>0&&r.x<.12){ o.b=70u; return true; }
    if(h.r!=c.r&&r.y<.00003){ o=none(); return true; }
  }
  else if(id==ICE||id==DRIFT){ if(hot>0&&r.x<.03){ o=mk(WATER,q,0.); return true; } }
  else if(id==WAX){ if(hot>0&&r.x<.012){ o=mk(MELT,q,0.); return true; } }
  else if(id==CHARGE){ if(hot>0&&r.x<.45){ o=mk(FIRE,q,0.); return true; } }
  return false;
}

// a thing that belongs here grows back from whatever is left of it
void heal(uint id,float g){
  if(h.r>=WOOD&&h.r!=SPOUT&&h.r!=DRAIN&&h.r!=PACK){
    if(r.z<g*(float(same)*.035+.00006)) o=uvec4(h.r,h.g,0u,h.a);
  } else if((h.r==WATER||h.r==LAVA)&&id<=SMOKE&&same+firm>1&&r.z<g*.03) o=uvec4(h.r,h.g,0u,h.a);
  else if(id>=WOOD&&id!=PLANT&&id!=PETAL&&r.z<g*.0012) o=id==ICE?mk(WATER,q,0.):none();
}

void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  c=texelFetch(uS,p,0); h=texelFetch(uH,p,0);
  uint id=c.r;
  o=c;
  if(id==ROCK||id==SPOUT||id==DRAIN) return;
  r=rnd(p,uT); q=rnd(p+4801,uT);
  vec2 P=vec2(p)+.5;
  if(body(p)) return;
  for(int i=0;i<uNt;i++){ vec4 k=uTile[i]; if(k.z>0.&&P.x>k.x&&P.y>k.y&&P.x<k.x+k.z&&P.y<k.y+k.w){ if(id<ROCK) o=none(); return; } }
  if(hand(P)||picture(P)) return;
  bool drain=false;
  for(int i=0;i<8;i++){
    uvec4 s=n[i]=texelFetch(uS,p+AT[i],0);
    if(hotty(s)) hot++;
    if(s.r==LAVA) lava++;
    if(s.r==WATER) wet++;
    if(s.r==ACID) acid++;
    if(s.r==PLANT||s.r==PETAL) plant++;
    if(s.r==h.r) same++;
    if(s.r==AIR) air++;
    if(s.r==PACK) pack++;
    if(s.r==DRAIN) drain=true;
    if(s.r>=ROCK||s.r==SAND||s.r==ASH) firm++;
  }
  if(drain&&id!=AIR&&id<ROCK&&r.x<.5){ o=none(); return; }
  if(hills()) return;
  bool hurt=hot>0||acid>0;
  int ch=int(h.b&15u);
  if(id==AIR){ if(grow(hurt)) return; }
  else if(id<=LAVA){ if(fluid(id)) return; }
  else if(id<ROCK){ if(dust(id,ch)) return; if(id==SCRAP&&r.x<.004*uGrow[ch]){ o=none(); return; } }
  else if(solid(id)) return;
  if(acid>0&&id>=ASH&&id!=GLASS&&r.z<.01*float(acid)){ o=none(); return; }
  if(h.r!=id&&!hurt) heal(id,uGrow[ch]);
}`;
