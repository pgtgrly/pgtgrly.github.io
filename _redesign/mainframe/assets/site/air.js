/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every shader here shares: the lens, the colours, the smoke in the studio, the writing, and how a cut edge of acrylic carries light.
import { SHELF } from './name.js';
import { COLUMN, SHAPE } from './engrave.js';

export const FOG = 0.00105; // how much of the light the smoke takes, per metre

// orange, acid green, cyan, violet, red, amber
export const HUES = [
  [1, 0.3, 0.045],
  [0.42, 1, 0.1],
  [0.05, 0.62, 1],
  [0.42, 0.12, 1],
  [1, 0.09, 0.4],
  [1, 0.56, 0.17],
];

export const LENS = `
uniform vec3 uEye; uniform mat3 uAxes; uniform vec4 uLens; uniform float uPix, uFocus, uIris, uTime, uFlip;
vec4 film(vec3 P){ P.y*=uFlip; vec3 v=(P-uEye)*uAxes; return vec4(v.x*uLens.x+v.z*uLens.z, v.y*uLens.y+v.z*uLens.w, v.z-.6, v.z); }

// the city can be painted: the new colours start at one point and run outwards
uniform vec3 uHue[6], uHueNew[6]; uniform vec4 uPaint;
vec3 hue(float i, vec2 at){ int k=int(i+.5); return mix(uHue[k],uHueNew[k],smoothstep(uPaint.z,uPaint.z-26.,distance(at,uPaint.xy))); }

// and a bang runs down every street: the ring itself, and the time just after it has passed
uniform vec4 uBlast;
float crest(vec2 at){ float k=(distance(at,uBlast.xy)-uBlast.z)/19.; return uBlast.w*exp(-k*k); }
float wake(vec2 at){ float k=uBlast.z-distance(at,uBlast.xy); return uBlast.w*smoothstep(4.,16.,k)*smoothstep(330.,300.,k); }
`;

export const AIR = `
uniform sampler2D uCut, uWhich, uDark; uniform float uRows[2]; uniform vec4 uStand[10]; uniform float uLate[8], uLates, uDawn;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float hash1(float p){ return hash(vec2(p,p*1.7+3.1)); }

// one over a direction, for a look that may run exactly along a wall
vec3 inverse_(vec3 r){ vec3 s=vec3(r.x<0.?-1.:1.,r.y<0.?-1.:1.,r.z<0.?-1.:1.); return s/max(abs(r),2e-4); }

// how wide one dot of the picture is out there (a little more where the lens will blur it anyway), what the lens is told about the distance, and how much light the smoke lets through
float grain(float d){ return d*uPix+.30*uIris*abs(d-uFocus)/uFocus; }
float depth(float d){ return log2(max(d,.05)); }
float reach(float d){ return exp(-d*${FOG.toFixed(5)}); }

// where the name's letters lie on their picture: metres to the nearest wall, and the way out
uniform sampler2D uShape;
const vec2 SIZE=vec2(${SHELF.w.toFixed(2)},${SHELF.h.toFixed(2)}); const float DOT=${SHELF.dot.toFixed(4)}, EDGE=${SHELF.edge.toFixed(2)};
float solid(vec2 p, float n){ vec2 q=(p+EDGE)/DOT; vec2 b=vec2(${SHELF.across}.,${SHELF.down}.); q=clamp(q,vec2(1.),b-1.); return texture(uShape,vec2((n*b.x+q.x)/(b.x*${SHELF.count}.),1.-q.y/b.y)).r; }
vec2 away(vec2 p, float n){ vec2 e=vec2(DOT*1.5,0.); return normalize(vec2(solid(p+e.xy,n)-solid(p-e.xy,n),solid(p+e.yx,n)-solid(p-e.yx,n))+1e-5); }
float rise(float y, float h){ return .13+1.0*exp(-y/(h*.24))+.42*smoothstep(h*.72,h,y); }

// the smoke: violet, lit from the streets, thickest where the city is. High up, before sunrise, the edge of the sky is already warm
vec3 smoke(vec3 V){ float up=V.y; float a=exp(-max(up,0.)*5.5), b=exp(-abs(up+.02)*13.);
  vec3 c=vec3(.0012,.0006,.0042)+vec3(.0085,.0020,.0230)*a+vec3(.0330,.0060,.0400)*b;
  float side=V.x/max(.2,-V.z); c+=vec3(.105,.026,.040)*b*exp(-side*side*7.); c+=vec3(.95,.34,.20)*exp(-abs(up)*42.)*exp(-side*side*260.)*step(V.z,0.);
  float u=max(up+.03,0.); c+=uDawn*(vec3(1.9,.62,.15)*exp(-u*15.)+vec3(.34,.085,.13)*exp(-u*6.5)+vec3(.030,.030,.100)*exp(-u*1.6))*smoothstep(-.16,.0,up)*(.35+.65*exp(-side*side*1.1)); return c; }

// the name itself, seen in a pane or a roof: where the mirrored look from p meets the row of letters
vec3 named(vec3 p, vec3 r){ vec3 c=vec3(0.); for(int k=0;k<2;k++){ float z=uRows[k], t=(z-p.z)*inverse_(r).z; if(t<4.||t>700.) continue; vec3 q=p+r*t; if(q.y<0.||q.y>SIZE.y+20.) continue;
  float best=60., n=0.; for(int i=0;i<10;i++){ if(abs(uStand[i].y-z)>1.) continue; float x=q.x-uStand[i].x; if(x>-5.&&x<SIZE.x+5.){ best=x; n=uStand[i].z; } } if(best>50.) continue;
  float soft=1.5+t*.02, s=solid(vec2(best,q.y),n); c+=uHue[0]*(1.-smoothstep(-soft,soft,s))*reach(t)*(.5+.5*rise(q.y,SIZE.y)); } return c*1.8; }

// what a pane mirrors: the rest of the city, out of focus, as tall streaks of light
vec3 around(vec3 p, vec3 r, float seed){ float a=atan(r.x,-r.z)*14.+seed*3., i=floor(a), f=fract(a); float h=hash1(i), top=.10+.5*h*h; vec3 c=smoke(r)*1.6;
  float streak=smoothstep(.0,.3,f)*smoothstep(1.,.6,f)*smoothstep(top,top*.3,abs(r.y))*step(.45,hash1(i+9.)); return c+uHue[int(hash1(i+3.)*5.99)]*streak*.30*(.2+h*h)+named(p,r); }

// a thin line of light, as bright as it should be when it is thinner than a dot
float cut(float d, float w, float g){ float s=max(w,g*.75); return w/s*exp(-d*d/(s*s)); }

// writing: at.x signs across, at.y lines down; g is how much of a line one dot covers, run is how far the lines move while the shutter is open. For a moment after the bang only the late letters are left
float ink(vec2 at, vec3 text, float g, float run, float late){ float row=mod(floor(at.y),text.z), col=mod(floor(at.x),${COLUMN.step}.); float far=smoothstep(.30,.75,max(g,run)); float v=0.;
  if(far<1.){ float s=texelFetch(uWhich,ivec2(text.x+col,text.y+row),0).r*255.; if(s>32.5){ if(late>.5) s=uLate[int(mod(col+row*2.,max(uLates,1.)))]; float n=floor(s-31.5); vec2 cell=vec2(mod(n,16.),floor(n/16.)); vec2 k=vec2(1./16.,1./6.);
    v=textureGrad(uCut,(cell+fract(at))*k,vec2(g*.6/${SHAPE.toFixed(4)},0.)*k,vec2(0.,max(g*.6,run))*k).r; } }
  if(far>0.){ vec2 k=1./vec2(textureSize(uDark,0)); float rr=text.y+mod(at.y,text.z); v=mix(v,textureGrad(uDark,vec2(text.x+mod(at.x,${COLUMN.step}.),rr)*k,vec2(g/${SHAPE.toFixed(4)},0.)*k,vec2(0.,max(g,run))*k).r*.34,far); }
  return v; }
float loud1(float row, float seed){ float h=hash(vec2(row,seed)); return .30+.5*h+1.9*step(.90,h); }
float loud(float y, float seed, float g){ float row=floor(y), f=y-row, e=min(f,1.-f), w=.5*max(0.,1.-e/(.5*clamp(g,.02,1.))); return mix(mix(loud1(row,seed),loud1(row+(f>.5?1.:-1.),seed),w),.74,smoothstep(.8,2.4,g)); }

// light travels up a cut edge in short runs
float pulse(float y, float seed, float t){ float k=fract(y*.011-t*(.05+.08*hash1(seed))+hash1(seed+5.)); return exp(-(1.-k)*16.)+.35*exp(-(1.-k)*4.); }
`;
