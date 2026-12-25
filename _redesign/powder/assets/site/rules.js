// What a grain is and what it does. Every cell of the page holds one grain: r what it is, g its own shade, b how long it has left
// (or how long it will burn), a something it carries (which way a liquid is running, the colour of sand, how tall a plant may grow).
// Heavier things have bigger numbers, so "who sinks" is just a comparison.
export const M = {
  air: 0,
  fire: 1,
  steam: 2,
  smoke: 3,
  oil: 4,
  melt: 5,
  water: 6,
  acid: 7,
  lava: 8,
  ash: 9,
  snow: 10,
  seed: 11,
  powder: 12,
  sand: 13,
  gold: 14,
  rubble: 15,
  scrap: 16,
  rock: 17,
  wood: 18,
  ice: 19,
  glass: 20,
  wax: 21,
  plant: 22,
  petal: 23,
  stone: 24,
  iron: 25,
  charge: 26,
  drift: 27,
  pack: 28,
  spout: 29,
  bone: 30,
  drain: 31,
};
const DEF = Object.entries(M)
  .map(([k, v]) => `const uint ${k.toUpperCase()}=${v}u;`)
  .join('');

export const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp usampler2D; precision highp sampler2D;
${DEF}
uvec3 pcg(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 rnd(ivec2 p,int t){ return vec3(pcg(uvec3(p,t)))*2.3283064e-10; }
`;

// Movement. The page is cut into blocks of four cells; each block only ever swaps its own grains, so nothing is lost or made.
export const MOVE =
  HEAD +
  `
uniform usampler2D uS; uniform ivec2 uOff; uniform int uT, uNw, uNt; uniform ivec4 uReg; uniform vec2 uG; uniform vec4 uW[4], uWd[4], uTile[6]; out uvec4 o;
float dens(uvec4 s, bool wind){ if(s.r==AIR) return 3.5; if(s.r<=SMOKE) return wind?4.2:float(s.r); if(s.r==ASH) return 4.4; if(s.r==SNOW) return 4.7; if(s.r==SEED) return 5.5; return float(s.r); }
bool loose(uvec4 s){ return s.r<ROCK; } bool runny(uvec4 s){ return s.r>=OIL&&s.r<=LAVA; }
float ease(uvec4 s){ return s.r==LAVA?.42:s.r==SNOW?.26:s.r==ASH?.3:s.r==MELT?.4:1.; }
bool sinks(uvec4 u, uvec4 l, float r, bool w){ if(!loose(u)||!loose(l)) return false; float a=dens(u,w), b=dens(l,w); if(a<=b) return false; if(w) return u.r!=LAVA||r<.4;
  if(u.r==AIR) return r<(l.r==FIRE?.62:l.r==STEAM?.30:.22); return r<(runny(l)?.34:ease(u)); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy), b0=((p+uOff)/2)*2-uOff, q=p-b0; uvec4 me=texelFetch(uS,p,0);
  if(b0.x<uReg.x||b0.y<uReg.y||b0.x+1>=uReg.z||b0.y+1>=uReg.w){ o=me; return; }
  uvec4 s[4]; s[0]=texelFetch(uS,b0,0); s[1]=texelFetch(uS,b0+ivec2(1,0),0); s[2]=texelFetch(uS,b0+ivec2(0,1),0); s[3]=texelFetch(uS,b0+ivec2(1,1),0);
  if(s[0].r==s[1].r&&s[2].r==s[3].r&&s[0].r==s[2].r){ o=me; return; }
  vec3 r=rnd(b0,uT), r2=rnd(b0+7919,uT); int m=0; bool wind=false; vec2 bc=vec2(b0)+1., g=uG;
  for(int i=0;i<uNw;i++){ vec2 d=bc-uW[i].xy; float l=length(d); if(l<uW[i].z&&r2.x<uW[i].w*(1.-l/uW[i].z)){ g=uWd[i].z>0.?d/max(l,.01):uWd[i].xy; wind=true; } }
  if(r2.y<abs(g.x)/(abs(g.x)+abs(g.y)+1e-5)) m=g.x>0.?2:3; else m=g.y>=0.?0:1;
  ivec4 ix=m==0?ivec4(0,1,2,3):m==1?ivec4(2,3,0,1):m==2?ivec4(0,2,1,3):ivec4(1,3,0,2);
  uvec4 A=s[ix.x], B=s[ix.y], C=s[ix.z], D=s[ix.w], t;
  for(int i=0;i<uNt;i++) { vec4 k=uTile[i]; if(k.z<=0.) continue; if(b0.x+1<int(k.x)||b0.y+1<int(k.y)||b0.x>int(k.x+k.z)||b0.y>int(k.y+k.w)) continue; o=me; return; }
  bool ma=false, mb=false;
  if(sinks(A,C,r.x,wind)){ t=A;A=C;C=t; ma=true; } if(sinks(B,D,r.y,wind)){ t=B;B=D;D=t; mb=true; }
  if(!ma&&!mb){ float k=r2.z; bool ad=loose(B)||loose(C);
    if(ad&&k<.5&&(A.r!=SNOW||r.z<.3)&&sinks(A,D,r.z,wind)){ t=A;A=D;D=t; ma=true; }
    else if((loose(A)||loose(D))&&(B.r!=SNOW||r.z<.3)&&sinks(B,C,r.z,wind)){ t=B;B=C;C=t; mb=true; }
    else if(ad&&k>=.5&&(A.r!=SNOW||r.z<.3)&&sinks(A,D,r.z,wind)){ t=A;A=D;D=t; ma=true; } }
  if(!ma&&!mb&&!wind){ // liquids run sideways the way they were already running, and turn back when they meet a wall
    for(int row=0;row<2;row++){ uvec4 L=row==0?A:C, R=row==0?B:D; bool rl=runny(L), rr=runny(R); float slow=(L.r==LAVA||R.r==LAVA||L.r==MELT||R.r==MELT)?.18:.96, k=row==0?r.x:r.y;
      if(rl&&loose(R)&&dens(R,false)<dens(L,false)){ if((L.a&1u)==1u){ if(k<slow){ t=L;L=R;R=t; } } else if(k<.06) L.a^=1u; }
      else if(rr&&loose(L)&&dens(L,false)<dens(R,false)){ if((R.a&1u)==0u){ if(k<slow){ t=L;L=R;R=t; } } else if(k<.06) R.a^=1u; }
      else { if(rl&&!loose(R)) L.a&=~1u; if(rr&&!loose(L)) R.a|=1u; if(L.r<=SMOKE&&R.r<=SMOKE&&L.r!=R.r&&k<.3){ t=L;L=R;R=t; } else if(rl&&rr&&L.r==R.r&&k<.3&&L.r==WATER){ t=L;L=R;R=t; } }
      if(row==0){ A=L;B=R; } else { C=L;D=R; } } }
  s[ix.x]=A; s[ix.y]=B; s[ix.z]=C; s[ix.w]=D; o=s[q.x+2*q.y]; }`;

// What grains do to each other: burning, melting, freezing, growing, dissolving, healing. Also the visitor's hand.
export const CHEM =
  HEAD +
  `
uniform usampler2D uS, uH; uniform int uT, uNb, uNt; uniform ivec4 uReg; uniform float uGrow[8]; uniform vec4 uB[10], uBp[10], uTile[6]; uniform float uLevel; uniform ivec2 uMix[32]; out uvec4 o;
bool hotty(uvec4 s){ return s.r==FIRE||s.r==LAVA||(s.b>0u&&(s.r==WOOD||s.r==OIL||s.r==PLANT||s.r==PETAL)); }
uvec4 mk(uint id, vec3 r, float hue){ uint g=uint(r.x*255.), b=0u, a=0u; if(id==FIRE) b=26u+uint(r.y*60.); else if(id==STEAM) b=110u+uint(r.y*140.); else if(id==SMOKE) b=60u+uint(r.y*150.); else if(id==SAND||id==SEED) a=uint(clamp(hue+r.z*10.,0.,255.)); else if(id>=OIL&&id<=LAVA) a=uint(r.z*2.)|(uint(hue)<<1u); return uvec4(id,g,b,a); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); uvec4 c=texelFetch(uS,p,0), h=texelFetch(uH,p,0); uint id=c.r; o=c; if(id==ROCK||id==SPOUT||id==DRAIN) return;
  vec3 r=rnd(p,uT), q=rnd(p+4801,uT); vec2 P=vec2(p)+.5; int ch=int(h.b&15u);
  for(int i=0;i<uNt;i++){ vec4 k=uTile[i]; if(k.z>0.&&P.x>k.x&&P.y>k.y&&P.x<k.x+k.z&&P.y<k.y+k.w){ o=uvec4(0u); return; } }
  for(int i=0;i<uNb;i++){ vec4 b=uB[i], k=uBp[i]; int mode=int(k.y); float d; // the hand: k = chance, mode, colour, width of a box
    if(mode==4){ if(abs(P.x-b.x)<b.z&&abs(P.y-b.y)<k.w&&r.x<k.x){ o=mk(uint(b.w),q,k.z); return; } continue; }
    if(mode==6){ if(id==AIR&&abs(P.x-b.x)<b.z&&abs(P.y-b.y)<k.w&&r.x<k.x){ o=mk(uint(b.w),q,k.z); return; } continue; } // a thread of grains from the roof
    d=length(P-b.xy); if(d>b.z) continue; float f=1.-d/b.z;
    if(mode==5){ if(id>=WOOD) o=r.x<.35?mk(ASH,q,0.):uvec4(0u); return; } // the fuse, eaten
    if(mode==0){ if(id<=SMOKE&&r.x<k.x){ o=mk(uint(b.w),q,k.z); return; } }
    else if(mode==1){ if(id<=SMOKE&&r.x<k.x){ o=mk(FIRE,q,0.); return; } if((id==WOOD||id==PLANT||id==PETAL||id==OIL)&&c.b==0u&&r.x<.10) o.b=200u; if((id==ICE||id==SNOW||id==DRIFT)&&r.x<.10){ o=mk(WATER,q,0.); return; } if(id==WAX&&r.x<.06){ o=mk(MELT,q,0.); return; } if((id==CHARGE||id==POWDER)&&r.x<.5){ o=mk(FIRE,q,0.); return; } }
    else if(mode==2){ if(id==WATER&&r.x<.30){ o=uvec4(ICE,c.g,0u,0u); return; } if(id==FIRE||id==STEAM){ o=mk(SNOW,q,0.); return; } if(id==LAVA&&r.x<.10){ o=mk(RUBBLE,q,0.); return; } if(id==MELT){ o=uvec4(WAX,c.g,0u,0u); return; } o.b=(id==WOOD||id==PLANT||id==PETAL||id==OIL)?0u:o.b; if(id<=SMOKE&&r.x<.012){ o=mk(SNOW,q,0.); return; } }
    else if(mode==3){ float s=smoothstep(0.,.5,f)*k.x; if(id>=WOOD&&r.x<s){ if(id==WOOD||id==PLANT||id==PETAL) o=r.y<.3?uvec4(WOOD,c.g,0u,0u):mk(r.y<.5?FIRE:ASH,q,0.); else if(id==ICE||id==DRIFT) o=mk(SNOW,q,0.); else if(id==GLASS) o=mk(SAND,q,200.); else if(id==WAX) o=mk(MELT,q,0.); else if(id==STONE) o=mk(SAND,q,30.); else if(id==IRON) o=mk(SCRAP,q,0.); else if(id==BONE) o=mk(r.y<.6?SAND:SNOW,q,240.); else o=mk(FIRE,q,0.); return; } if(id==AIR&&r.y<s*.7) { o=mk(FIRE,q,0.); return; } if(id==POWDER){ o=mk(FIRE,q,0.); return; } } }
  uvec4 n[8]; n[0]=texelFetch(uS,p+ivec2(0,-1),0); n[1]=texelFetch(uS,p+ivec2(0,1),0); n[2]=texelFetch(uS,p+ivec2(-1,0),0); n[3]=texelFetch(uS,p+ivec2(1,0),0); n[4]=texelFetch(uS,p+ivec2(-1,1),0); n[5]=texelFetch(uS,p+ivec2(1,1),0); n[6]=texelFetch(uS,p+ivec2(-1,-1),0); n[7]=texelFetch(uS,p+ivec2(1,-1),0);
  int hot=0, lava=0, wet=0, acid=0, plant=0, same=0, air=0, firm=0, pack=0; bool drain=false;
  for(int i=0;i<8;i++){ uvec4 s=n[i]; if(hotty(s)) hot++; if(s.r==LAVA) lava++; if(s.r==WATER) wet++; if(s.r==ACID) acid++; if(s.r==PLANT||s.r==PETAL) plant++; if(s.r==h.r) same++; if(s.r==AIR) air++; if(s.r==PACK) pack++; if(s.r==DRAIN) drain=true; if(s.r>=ROCK||s.r==SAND||s.r==ASH) firm++; }
  if(drain&&id!=AIR&&id<ROCK&&r.x<.5){ o=uvec4(0u); return; }
  bool hurt=hot>0||acid>0;
  // the hills at the bottom: a grain that comes to rest where the name should be stays there as what it is, and the gaps fill with the layer that is forming
  if(h.r==PACK){ if(id==PACK){ if(acid>0&&r.z<.01*float(acid)) o=uvec4(0u); return; }
    if(float(h.a)<=uLevel*255.&&acid==0&&(pack>0||n[1].r>=SAND)){ if(id>=ASH&&id<ROCK){ if(r.z<.5) o=uvec4(PACK,c.g,id,c.a); return; }
      if(r.z<(id<=SMOKE?.20:id<=LAVA?.02:0.)){ ivec2 m=uMix[clamp((int(h.a)+int(h.g>>4u)-8)>>3,0,31)]; o=uvec4(PACK,uint(q.x*255.),uint(m.x),uint(clamp(m.y+int(q.z*12.),0,255))); return; } } }
  if(id==AIR){
    if(n[1].r==SPOUT&&n[1].g<=3u&&n[1].g>0u&&r.x*255.<float(n[1].b)){ o=mk(n[1].g,q,0.); return; }
    if(n[0].r==SPOUT&&n[0].g>3u&&r.x*255.<float(n[0].b)*(n[0].b<9u?.04:1.)){ o=mk(n[0].g,q,float(n[0].a)); return; }
    for(int i=1;i<6;i++) if(n[i].b>0u&&(n[i].r==WOOD||n[i].r==OIL||n[i].r==PLANT||n[i].r==PETAL)&&r.x<.075){ o=mk(FIRE,q,0.); return; }
    if(n[1].r==LAVA&&r.x<.0012){ o=mk(FIRE,q,0.); o.b=2u+uint(q.z*3.); return; }
    if(plant>0&&!hurt){ for(int i=1;i<8;i++){ if(i==6||i==7) continue; uvec4 s=n[i]; if(s.r==PLANT&&s.a>2u&&i!=2&&i!=3&&plant<=1&&r.x<.09){ o=s.a<=5u?uvec4(PETAL,s.g,0u,4u):uvec4(PLANT,s.g,0u,s.a-1u-uint(q.x*1.6)); return; } if(s.r==PETAL&&s.a>1u&&r.y<.05){ o=uvec4(PETAL,s.g,0u,s.a-1u); return; } }
      for(int i=6;i<8;i++) if(n[i].r==PETAL&&n[i].a>1u&&r.y<.05){ o=uvec4(PETAL,n[i].g,0u,n[i].a-1u); return; } } }
  else if(id==FIRE){ if(wet>0&&r.x<.5) o=mk(STEAM,q,0.); else if(c.b<=2u) o=r.x<.12?mk(SMOKE,q,0.):uvec4(0u); else o.b=c.b-(r.y<.75?2u:1u); return; }
  else if(id==STEAM||id==SMOKE){ if(c.b<=1u) o=(id==STEAM&&r.x<.22)?mk(WATER,q,0.):uvec4(0u); else if(r.y<.42) o.b=c.b-1u; if(o.r==c.r) return; }
  else if(id==OIL){ if(c.b>0u){ if(r.x<.3) o.b=c.b-1u; if(c.b<=1u) o=mk(FIRE,q,0.); return; } if(hot>0&&air>0&&r.x<.2){ o.b=50u+uint(q.y*60.); return; } }
  else if(id==MELT){ if(hot==0&&firm>0&&r.x<.02){ o=uvec4(WAX,c.g,0u,0u); return; } }
  else if(id==WATER){ if(lava>0&&r.x<.45||hot>0&&r.x<.05){ o=mk(STEAM,q,0.); return; } if(plant>0&&r.x<.0012){ o=uvec4(PLANT,c.g,0u,uint(20.+q.x*50.)); return; } }
  else if(id==ACID){ for(int i=0;i<8;i++) if(n[i].r>=ASH&&n[i].r!=ROCK&&n[i].r!=GLASS&&n[i].r!=SPOUT&&n[i].r!=DRAIN&&r.x<.012){ o=r.y<.5?mk(SMOKE,q,0.):uvec4(0u); return; } }
  else if(id==LAVA){ if(wet>0&&r.x<.10){ o=mk(RUBBLE,q,0.); return; } }
  else if(id==ASH){ if(r.x<.0016){ o=uvec4(0u); return; } }
  else if(id==SNOW){ if(hot>0&&r.x<.3||ch!=1&&r.y<.0022){ o=r.z<.4?mk(WATER,q,0.):uvec4(0u); return; } }
  else if(id==SEED){ if(firm>0&&n[1].r!=AIR&&r.x<.012){ o=uvec4(PLANT,c.g,0u,n[1].r==PACK?uint(5.+q.y*q.y*20.):uint(24.+q.y*q.y*90.)); return; } if(hot>0) { o=mk(FIRE,q,0.); return; } }
  else if(id==POWDER){ if(hot>0&&r.x<.5){ o=mk(FIRE,q,0.); return; } }
  else if(id==SAND||id==GOLD){ if(lava>0&&r.x<.002){ o=uvec4(GLASS,c.g,0u,0u); return; } }
  else if(id==RUBBLE){ if(lava>1&&r.x<.012){ o=mk(LAVA,q,0.); return; } if(r.y<.0008){ o=uvec4(0u); return; } }
  else if(id==SCRAP){ if(r.x<.004*uGrow[ch]){ o=uvec4(0u); return; } }
  else if(id==WOOD){ if(c.b>0u){ if(wet>0&&r.y<.3) o.b=0u; else if(r.x<.16) o.b=c.b-1u; if(c.b<=1u) o=r.y<.35?mk(ASH,q,0.):uvec4(0u); return; } if(hot>0&&r.x<.010){ o.b=150u+uint(q.x*100.); return; } }
  else if(id==PLANT||id==PETAL){ if(c.b>0u){ o.b=c.b>5u?c.b-5u:0u; if(c.b<=5u) o=r.y<.3?mk(ASH,q,0.):uvec4(0u); return; } if(hot>0&&r.x<.12){ o.b=70u; return; } if(h.r!=c.r&&r.y<.00003){ o=uvec4(0u); return; } }
  else if(id==ICE||id==DRIFT){ if(hot>0&&r.x<.03){ o=mk(WATER,q,0.); return; } }
  else if(id==WAX){ if(hot>0&&r.x<.012){ o=mk(MELT,q,0.); return; } }
  else if(id==CHARGE){ if(hot>0&&r.x<.45){ o=mk(FIRE,q,0.); return; } }
  if(acid>0&&id>=ASH&&id!=GLASS&&r.z<.01*float(acid)){ o=uvec4(0u); return; }
  // healing: a thing that belongs here grows back from whatever is left of it
  if(h.r!=id&&!hurt){ float g=uGrow[ch]; if(h.r>=WOOD&&h.r!=SPOUT&&h.r!=DRAIN&&h.r!=PACK){ if(r.z<g*(float(same)*.035+.00006)) o=uvec4(h.r,h.g,0u,h.a); } else if((h.r==WATER||h.r==LAVA)&&id<=SMOKE&&same+firm>1&&r.z<g*.03) o=uvec4(h.r,h.g,0u,h.a); else if(id>=WOOD&&id!=PLANT&&id!=PETAL&&r.z<g*.0012) o=id==ICE?mk(WATER,q,0.):uvec4(0u); } }`;
