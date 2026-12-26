/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the two gardeners are made of: fired clay that has stood outside for years, and glaze with fine cracks in it.
import { paint, painted } from '../kit/geo.js';

export const TERRA = '#a86a45',
  EMBER = '#e8792b',
  CREAM = '#ead9b8',
  IVORY = '#ece4d2',
  TEAL = '#1f6a63',
  INK = '#0b0d0e',
  CANE = '#b28f52',
  PALE = '#ffe9bd';

/* The second number of a painted piece says what it is: raw clay weathers, glaze shines, dipped glaze ends in teal lower down. */
const RAW = 0.5,
  GLAZED = 0.8,
  DIPPED = 0.95;
export const raw = (g, tone = TERRA) => paint(g, tone, 0.9, RAW),
  glazed = (g, tone) => paint(g, tone, 0.16, GLAZED),
  dipped = (g, tone = IVORY) => paint(g, tone, 0.2, DIPPED),
  cane = (g, tone = CANE) => paint(g, tone, 0.55, 0),
  shine = (g, tone = PALE, k = 1.15) => paint(g, tone, 0.3, 0, k);

const NOISE = `uniform float uSnow;float gh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1)),f.x),f.y),f.z);}
// how far it is to the next crack in the glaze
float craze(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int k=0;k<27;k++){vec3 o=vec3(k%3,(k/3)%3,k/9)-1.;vec3 r=o+vec3(gh(i+o),gh(i+o+7.),gh(i+o+13.))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}
float bumpH=0.;`;
const SKIN = `vec3 up=normalize(cross(dFdx(vWp),dFdy(vWp)));if(!gl_FrontFacing)up=-up;float n1=gn(vO*5.),n2=gn(vO*19.),n3=gn(vO*70.);
if(pm>.3&&pm<.7){vec3 c=diffuseColor.rgb;c*=.72+.5*n1;c*=.9+.2*n3;c*=1.+.05*sin(vO.y*88.+n1*3.);
c=mix(c,vec3(.80,.70,.58),smoothstep(.55,.82,gn(vO*3.1+4.)*.62+n2*.38)*.55);
float m=smoothstep(.60,.74,gn(vO*2.7+11.)*.5+n2*.24+clamp(up.y,0.,1.)*.24);c=mix(c,mix(vec3(.045,.075,.012),vec3(.19,.25,.045),n3)*(.7+.6*n2),m);
diffuseColor.rgb=c;pr=.93;bumpH=.010*n2+.006*n3+m*.028*n3;}
else if(pm>.7){vec3 c=diffuseColor.rgb;if(pm>.9){float l=vO.y+.05*sin(vO.z*9.+vO.x*7.)+.05*(n1-.5);c=mix(c,vec3(.012,.115,.10)*(.8+.7*n1),smoothstep(-.055,-.075,l));c*=1.-.35*exp(-pow((l+.06)/.012,2.));}
c*=.92+.14*n1;float k=craze(vO*7.);c*=mix(.80,1.,smoothstep(.0,.045,k));diffuseColor.rgb=c;bumpH=.004*n1;}
{float s=smoothstep(.02,.16,uSnow*1.2-.40+(up.y-.72)*1.5+(n2-.5)*.25)*smoothstep(.45,.7,up.y)*step(vM.z,.01);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.94),s);pr=mix(pr,.75,s);bumpH+=s*.012*n2;}
pm=0.;`;

export function pottery(uSnow) {
  const m = painted({ key: 'pottery', head: NOISE, frag: SKIN, uniforms: { uSnow }, coat: 0.0 }),
    compile = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => {
    compile(sh);
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      '{vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec2 h=vec2(dFdx(bumpH),dFdy(bumpH));vec3 r1=cross(b,normal),r2=cross(normal,a);float d=dot(a,r1);normal=normalize(abs(d)*normal-sign(d)*(h.x*r1+h.y*r2));}',
    );
  };
  return m;
}
