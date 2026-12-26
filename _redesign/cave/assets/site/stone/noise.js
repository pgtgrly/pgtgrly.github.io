/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Noise that goes on for ever, and noise that comes round, for the shaders that make the stone.
export const NOISE = `
uvec3 mixed(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 rnd(ivec2 c,int s){return vec3(mixed(uvec3(c+8192,s)))/4294967295.;}
ivec2 round_(ivec2 c,int n){return n>0?ivec2(((c.x%n)+n)%n,((c.y%n)+n)%n):c;}
// n: how many cells until it comes round, 0 for never
float noise(vec2 p,int n,int s){
  ivec2 i=ivec2(floor(p));vec2 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  float v[4];
  for(int k=0;k<4;k++){ivec2 o=ivec2(k&1,k>>1);vec2 g=rnd(round_(i+o,n),s).xy*2.-1.;v[k]=dot(g,f-vec2(o));}
  return mix(mix(v[0],v[1],u.x),mix(v[2],v[3],u.x),u.y)*1.4;
}
float fbm(vec2 p,int n,int s,int octaves){
  float a=.5,v=0.;
  for(int k=0;k<octaves;k++){v+=a*noise(p,n,s+k);p*=2.;n*=2;a*=.5;}
  return v;
}
// water-cut hollows: round bowls of different sizes with worn edges between them. y: a number of its own for each hollow
vec2 bowls(vec2 p,int n,int s,float sizes,float worn){
  ivec2 i=ivec2(floor(p));float sum=0.,best=1e9,id=0.;
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
    ivec2 c=i+ivec2(x,y);vec3 r=rnd(round_(c,n),s);
    vec2 d=p-(vec2(c)+.5+(r.xy-.5)*.95);float q=dot(d,d)-r.z*sizes;
    sum+=exp(-worn*q);if(q<best){best=q;id=fract(r.x*7.31+r.y*3.17+r.z);}
  }
  return vec2(-log(sum)/worn,id);
}
`;
