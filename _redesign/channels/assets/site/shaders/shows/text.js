/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pages of text, for people who cannot sleep.
export const text = `vec3 pic(vec2 p,float t) {
  vec3 c=vec3(.0,.0,.012);
  vec2 q=uv;
  q.y=1.-q.y;
  vec3 k=uX.x<.5?vec3(.05,.12,.95):vec3(.88,.10,.10),y=uX.x<.5?vec3(1.,.95,.10):vec3(.10,.95,.98);
  if(q.y>.105&&q.y<.262) {
    c=k;
    vec2 cell=vec2(80.,60.);
    vec2 u=(floor(uv*cell)+.5)/cell;
    vec2 z=(u-.5)*vec2(2.6667,2.);
    float d=uX.x<.5?L(z).b:L(z).a;
    float seen=step(floor(u.x*80.),uAge*110.);
    if(d<.040&&seen>.5)c=y;
  }
  if(q.y>.952) {
    float i=floor(q.x*4.);
    c=i<1.?vec3(.9,.08,.08):i<2.?vec3(.05,.85,.15):i<3.?vec3(.95,.9,.08):vec3(.08,.85,.95);
  }
  return c;
}`;
