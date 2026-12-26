/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shape of the groove. The left wall is the left loudspeaker and the right wall is the right one: both are read from uWave, which was cut from the tune itself.
// Everything here is measured in groove widths. q.x across, q.y along (the record's own place is s = q.y + uAlong). The ride goes through stretches, each cut from its own track.
import { LEVELS, LONG, SPAN, START, STRETCHES } from '../sizes.js';

export const WALL = `
uniform sampler2D uWave, uStretch; uniform float uAlong, uRows, uNearby; uniform vec4 uEdge[2]; uniform float uRun[${STRETCHES}], uRow[${STRETCHES}];
uniform vec4 uLeft, uRight; // for each wall: where the eye of its letters is, how fast they stretch, where they begin, how fast they grow
int part(float s){ return int(dot(step(uEdge[0],vec4(s)),vec4(1))+dot(step(uEdge[1],vec4(s)),vec4(1))); }
// [bend, nip, left, right] at a place, seen in dots of size w
vec4 wave(float s,float w,int j){ float l=clamp(log2(max(w*40.+w*w*200.,1.)),0.,${LEVELS - 1}.); return textureLod(uWave,vec2((s+uRun[j])/${LONG}.,(uRow[j]*${LEVELS}.+l+.5)/uRows),0.); }
// [how much wider, how much it bends, how high its waves are, how plain the record is there]
vec4 stretch(float s){ return textureLod(uStretch,vec2((s+${-START}.)/${SPAN}.,.25),0.); }
// [how much dust, how large, how deep a scratch, -]
vec4 litter(float s){ return textureLod(uStretch,vec2((s+${-START}.)/${SPAN}.,.75),0.); }
// the face of the record at q: x height, y how far in from the nearer edge, z which wall (-1 left, 1 right, 0 flat), w place along the groove
vec4 cut(vec2 q,float w){ // where a dot covers much of a wall its waves are averaged away: what is left is a straight groove
  float calm=smoothstep(.17,.035,w), s=q.y+uAlong, x=q.x+q.y*q.y*(U/(2.*R0)), k=0., s2=s; vec4 h=stretch(s); int j=part(s); vec4 v=wave(s,w,j)*vec4(1.,calm,calm,calm); float wide=mix(1.5,h.x,uNearby), big=h.z;
  x-=v.x*h.y*uNearby;
  if(abs(x)>1.+wide){ // one of the grooves beside ours: the same tune, a turn earlier or later
    x-=sign(x)*wide; k=floor(x*.5+.5); x-=k*2.; wide=0.; s2=s+fract(sin(k*12.9898)*4375.85)*128.; v=wave(s2,w,j)*vec4(1.,.4*calm,calm,calm); big=.25+.5*fract(sin(k*78.233)*1758.5); s2+=4096.; }
  float h0=.5+wide, a=x+h0-(v.y*.55+v.z*.42)*big, b=h0-x-(v.y*.55-v.w*.42)*big;
  float m=smin(a,b,.10+.35*wide), deep=smin(m*STEEP,.80+1.05*wide,.25+.3*wide); // the point of the cutter is a little blunt
  const float lip=.045; float z=deep>lip?-(deep-lip*.5):deep>-lip?-(deep+lip)*(deep+lip)/(4.*lip):0.;
  if(k!=0.) z*=1.-h.w*uNearby;
  return vec4(z,min(a,b),m<-.04?0.:(a<b?-1.:1.),s2); }
// the name: a word on each wall. Its letters stretch and grow with the distance, so that from one spot they all look right
float along_(float s,vec4 e){ return log(max(1.+e.w/e.y*log(max(s-e.x,.01)/e.z),.01))/e.w; }
float carve(vec4 c,out float d){ d=1.; if(c.z==0.||c.w>2000.) return 0.;
  bool left=c.z<0.; vec4 e=left?uLeft:uRight; float far=along_(c.w,e), wide=left?uWords.x:uWords.y; if(far<-.2||far>wide+.2) return 0.;
  float wall=stretch(c.w).x, up=(c.y*STEEP)/(.80+1.05*wall), tall=uWords.z*exp(e.w*far);
  vec2 p=vec2(left?far:wide-far,.5+(uWords.w-up)/tall); if(p.y<-.14||p.y>1.14) return 0.;
  d=pen(p,left?0.:1.); return lines(d,.006); }
`;
