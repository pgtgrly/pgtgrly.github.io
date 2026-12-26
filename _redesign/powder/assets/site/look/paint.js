/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Paint. Every point of the screen is painted from the grains round it, in the light that reaches them.
import { HEAD } from './stuff.js';
import { STUFFS } from './surfaces.js';

export const PAINT = `${HEAD}
uniform usampler2D uS, uH;
uniform sampler2D uE, uX, uC, uN, uGl;
uniform vec2 uO, uL, uView, uRes, uWH;
uniform float uPx, uTime, uGlN;
uniform vec4 uCave[8], uTile[8], uTileC[8], uDisc, uStar, uLow[8];
uniform vec3 uPal[32];
uniform int uNt;
out vec4 o;
${STUFFS}

// what lies round this point: how much of it is wet, solid or loose, and which grain is nearest
struct Near { float wet, solid, all, loose, fire; uvec4 liquid, thing, grain; };
Near look(vec2 p){
  Near w=Near(0.,0.,0.,-9.,0.,uvec4(0),uvec4(0),uvec4(0));
  ivec2 ip=ivec2(floor(p));
  vec2 f=p-vec2(ip);
  float ml=0., ms=0.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    uvec4 s=at(ip+ivec2(i,j));
    vec2 c=vec2(i,j)+.5-f;
    float k=exp(-dot(c,c)*1.7);
    w.all+=k;
    if(s.r>=ROCK){ w.solid+=k; if(k>ms){ ms=k; w.thing=s; } }
    else if(s.r>=ASH){
      vec2 jt=(vec2(float(s.g&15u),float(s.g>>4u))/15.-.5)*.55;
      float g=.66-length(c+jt);
      if(g>w.loose){ w.loose=g; w.grain=s; }
    } else if(s.r>=OIL){ w.wet+=k; if(k>ml){ ml=k; w.liquid=s; } }
    else if(s.r==FIRE) w.fire+=smoothstep(.85,.1,length(c))*(.3+min(1.,float(s.b)/45.));
  }
  return w;
}
// which way the surface faces, from how full the squares round it are
vec2 slope(vec2 lp){
  vec2 t=1./uL, a=vec2(textureLod(uX,lp+vec2(t.x,0),0.).a-textureLod(uX,lp-vec2(t.x,0),0.).a,textureLod(uX,lp+vec2(0,t.y),0.).a-textureLod(uX,lp-vec2(0,t.y),0.).a);
  t*=3.;
  vec2 b=vec2(textureLod(uX,lp+vec2(t.x,0),1.6).a-textureLod(uX,lp-vec2(t.x,0),1.6).a,textureLod(uX,lp+vec2(0,t.y),1.6).a-textureLod(uX,lp-vec2(0,t.y),1.6).a);
  return -(a*.55+b*.75);
}
// the letter tiles: blocks of pressed sand, the letter in a darker one
vec3 tiles(vec2 p,vec3 col,vec2 gn){
  vec2 cell=floor(p)+.5;
  vec3 k3=h3(floor(p));
  for(int i=0;i<uNt;i++){
    vec4 k=uTile[i];
    if(k.z<=0.) continue;
    vec2 c=cell-k.xy-k.zw*.5, q=abs(c)-k.zw*.5+4.;
    float d=length(max(q,0.))+min(max(q.x,q.y),0.)-4.;
    if(d>.1) continue;
    vec2 g=c/k.zw+.5, own=floor(cell-k.xy);
    vec3 kk=rnd(ivec2(own)+i*300,33);
    float ink=texture(uGl,vec2((g.x+uTileC[i].x)/uGlN,g.y)).r;
    vec3 face=mix(vec3(1.,.62,.06),vec3(.97,.90,.72),uTileC[i].y)*(.66+.5*kk.x)*(1.08-.24*g.y);
    face=mix(face,vec3(.030,.045,.15)*(.6+1.1*kk.y),step(.5,ink));
    vec2 bn=normalize(c+1e-4)*smoothstep(-4.2,-.6,d);
    col=face*(lit(bn*1.4+(kk.xy-.5)*.7,.46)*1.5+.42)*(1.-.4*step(-1.2,d)*step(0.,c.y));
  }
  return col;
}
// the spark at the end of the fuse
vec3 spark(vec2 p,vec3 col){
  vec2 q=p-uStar.xy;
  float r=uStar.z, m=0.;
  for(int i=0;i<3;i++){
    float t=uTime*1.3+float(i)*1.0472;
    vec2 u=vec2(cos(t),sin(t));
    m=max(m,smoothstep(r*.20,r*.12,abs(dot(q,vec2(-u.y,u.x))))*smoothstep(r,r*.9,abs(dot(q,u))));
  }
  return mix(col,vec3(3.4,3.1,2.5),m*uStar.w)+vec3(1.4,.75,.25)*uStar.w*exp(-length(q)/r*1.7);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), p=uView+px*uPx, lp=(p-uO)/3./uL;
  light(p);
  ivec2 ip=ivec2(floor(p));
  int ch=int(texelFetch(uH,clamp(ip,ivec2(0),ivec2(uWH)-1),0).b&15u);
  Near w=look(p);
  vec3 A=(L4[0]+L4[1]+L4[2]+L4[3])*.25, hh=h3(floor(p)), gr=vec3(0), em;
  vec2 nn=slope(lp), gn=(hh.xy-.5)*.5;
  float edge=min(1.,length(nn)), heat=textureLod(uE,lp+vec2(0.,8./uL.y),2.5).r;
  // the back wall, wavering where the air is hot, and a little haze
  vec2 wob=(N(p*.006+vec2(0.,uTime*.10)).rg-.5)*min(heat*7.,6.);
  vec3 col=back(p+wob,ch,A*1.15+.02)+A*.055;
  if(w.wet>0.) col=mix(col,liquid(w.liquid,p,ch,A,hh,edge),smoothstep(.36,.64,(w.wet+w.solid)/w.all));
  if(w.solid>0.) col=mix(col,thing(w.thing,p,ch,A,hh,nn,gn,edge),smoothstep(.40,.60,w.solid/w.all));
  if(w.loose>-1.){
    float k=float(w.grain.g)/255.;
    vec2 jn=vec2(fract(k*17.3),fract(k*41.7))-.5;
    vec3 c=grain(w.grain.r,w.grain.a,k,A,em), r=(c*(lit(nn*.8+jn*.9,.52)*2.1+.15)+em)*(.72+.5*smoothstep(.0,.45,w.loose));
    col=mix(col,r,smoothstep(-uPx*.5,uPx*.7,w.loose));
  }
  col=tiles(p,col,gn);
  float st=textureLod(uE,lp,.7).a*(.75+.7*N(p*.02+vec2(0.,uTime*.05)).r);
  col=mix(col,A*1.25+.03,clamp(st*.85,0.,.72));
  col+=vec3(4.6,1.35,.20)*w.fire*.55+vec3(1.2,1.,.5)*pow(min(w.fire,1.6),3.)*.7;
  if(uStar.w>0.) col=spark(p,col);
  o=vec4(max(col,0.),1.);
}`;
