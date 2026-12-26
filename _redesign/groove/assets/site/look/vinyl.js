/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Black vinyl from far away: nobody can see a single groove, only what a thousand of them do to the light together.
// Each groove has two walls and a flat top. The walls lean to both sides but hardly ever along the groove, so a lamp shows wherever the half-way direction has no part along the groove: two bright wedges.
export const VINYL = `
uniform float uDead; // inside this there is no music, only a smooth ring round the label
uniform float uRush; // 1 while the eye falls fast: the bright rings run into one another, as they would on film
float lobe(vec3 h,vec3 E,vec3 T,float phi,float st,float sr){ float a=dot(h,T), b=atan(dot(h,E),h.z)-phi; return exp(-.5*(a*a/(st*st)+b*b/(sr*sr)))/(st*sr); }
// how loud the music is on that ring: 0 between two tracks. r in millimetres from the middle
float gaps(float r){ float g=1.; g*=smoothstep(.35,.75,abs(r-76.4)); g*=smoothstep(.35,.75,abs(r-112.9)); g*=smoothstep(.35,.75,abs(r-129.6)); return g*smoothstep(uDead,uDead+.8,r)*smoothstep(146.6,145.4,r); }
float loud(float r,float th,float fp){ float k=(nz(vec2(r*.9,3.5)).x-.5)*1.1+(nz(vec2(r*4.7,9.5)).y-.5)*.9*smoothstep(1.2,.3,fp)+(nz(vec2(r*23.,1.5)).z-.5)*.9*smoothstep(.25,.05,fp);
  k+=(nz(vec2(r*1.9+th*2.,th*41.)).x-.5)*mix(.5,.25,smoothstep(.05,.2,fp)); return sat(.5+k*(1.-.8*uRush)); }
vec3 vinylFar(vec2 q,float r,vec3 v,float fp,out float open){
  vec3 E=vec3(q/r,0.), T=vec3(-E.y,E.x,0.); float th=atan(q.y,q.x)+uTurn, g=gaps(r), l=loud(r,th,fp); open=g;
  vec3 c=vec3(.0016,.0014,.0014); float f=.045+.7*pow(1.-sat(v.z),5.);
  // dust, and the marks that a sleeve leaves
  vec2 w=mat2(cos(uTurn),sin(uTurn),-sin(uTurn),cos(uTurn))*q; float dull=smoothstep(.55,.9,fb(w*.05))*.6;
  for(int i=0;i<3;i++){ vec3 L=ld(i), h=normalize(L+v); float s=LS[i]*.5;
    float rub=.016+.050*l*l+.02*dull, st=sqrt(s*s*.6+rub*rub);
    float wall=.5*(lobe(h,E,T,.62,st,.40)+lobe(h,E,T,-.62,st,.40)), top=lobe(h,E,T,0.,sqrt(s*s+.0009),sqrt(s*s+.0009));
    c+=LC[i]*f*(wall*mix(.0,mix(.045+.055*l,.012+.13*l*l,smoothstep(.20,.05,fp)),g)+top*mix(.022,.003,g)); }
  return c; }
`;
