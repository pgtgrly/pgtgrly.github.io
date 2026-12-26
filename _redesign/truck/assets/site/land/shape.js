/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the road goes and how the ground rises beside it. The same small sums place it here and on the graphics card.
import { smooth, TAU } from '../kit/shape.js';

export const LEG = 900,
  LOOP = LEG * 6,
  LANE = 4.2,
  MIDDLE = 4.2,
  HALF = 6.9;
export const G = (v) => Number(v).toFixed(5),
  w1 = TAU / LOOP;
const win = (a, b, c, d, x) => smooth(a, b, x) * (1 - smooth(c, d, x)),
  wrap = (s) => ((s % LOOP) + LOOP) % LOOP;
export const phase = (s) => wrap(s) / LEG;
export const roadX = (s) => {
    const p = phase(s);
    return (
      13 * Math.sin(3 * w1 * s) +
      6.5 * Math.sin(7 * w1 * s + 1) +
      7 * Math.sin(29 * w1 * s) * win(2.9, 3.25, 4.6, 4.95, p)
    );
  },
  roadY = (s) => {
    const p = phase(s);
    return 4 * Math.sin(5 * w1 * s) + 1.1 * Math.sin(13 * w1 * s + 1) + 16 * win(2.8, 3.4, 4.4, 5, p);
  };
// how much each stretch counts at p
export const share = (i, p) => {
  const d = ((p - i - 0.5 + 9) % 6) - 3;
  return 1 - smooth(0.36, 0.64, Math.abs(d));
};
export const rise = (s, l) => {
  const p = phase(s),
    d = Math.abs(l - MIDDLE) - HALF,
    o = Math.max(0, d),
    k = smooth(6, 60, o),
    L = l < MIDDLE ? 1 : 0,
    S = (i) => share(i, p);
  let y = -0.34 * smooth(0.2, 2.6, d);
  y +=
    S(0) *
    k *
    (5.5 * (1 - Math.abs(Math.sin(l * 0.021 + s * 0.0093 * 1.0 + 1.3 * Math.sin(s * 0.011)))) +
      2 * Math.sin(l * 0.05 + s * 0.031));
  y +=
    S(3) *
    (L
      ? smooth(3, 95, o) * 34 +
        smooth(4, 30, o) * (1.6 * Math.sin(s * 0.05 + l * 0.06) + 1.2 * Math.sin(s * 0.023))
      : -smooth(3, 60, o) * 22 + smooth(90, 230, o) * 46);
  y +=
    S(4) *
    (L
      ? smooth(4, 50, o) * (3 + 2 * Math.sin(s * 0.03)) +
        smooth(70, 120, o) * 26 * smooth(-0.1, 0.25, Math.sin(s * 0.012 + 1))
      : -smooth(6, 60, o) * 9 + smooth(110, 170, o) * 30 * smooth(0, 0.3, Math.sin(s * 0.009)));
  y -= S(2) * 0.35 * smooth(2, 6, o);
  return y;
};
export const GLSL = `uniform float uS;float win(float a,float b,float c,float d,float x){return smoothstep(a,b,x)*(1.-smoothstep(c,d,x));}float phase(float s){return mod(s,${G(LOOP)})/${G(LEG)};}
float roadX(float s){float p=phase(s),q=mod(s,${G(LOOP)})*${w1.toExponential(8)};return 13.*sin(3.*q)+6.5*sin(7.*q+1.)+7.*sin(29.*q)*win(2.9,3.25,4.6,4.95,p);}float roadY(float s){float p=phase(s),q=mod(s,${G(LOOP)})*${w1.toExponential(8)};return 4.*sin(5.*q)+1.1*sin(13.*q+1.)+16.*win(2.8,3.4,4.4,5.,p);}
float share(float i,float p){float d=mod(p-i-.5+9.,6.)-3.;return 1.-smoothstep(.36,.64,abs(d));}
float rise(float s,float l){float p=phase(s),d=abs(l-${G(MIDDLE)})-${G(HALF)},o=max(0.,d),k=smoothstep(6.,60.,o),L=step(l,${G(MIDDLE)}),y=-.34*smoothstep(.2,2.6,d);
y+=share(0.,p)*k*(5.5*(1.-abs(sin(l*.021+s*.0093+1.3*sin(s*.011))))+2.*sin(l*.05+s*.031));y+=share(3.,p)*mix(-smoothstep(3.,60.,o)*22.+smoothstep(90.,230.,o)*46.,smoothstep(3.,95.,o)*34.+smoothstep(4.,30.,o)*(1.6*sin(s*.05+l*.06)+1.2*sin(s*.023)),L);y+=share(4.,p)*mix(-smoothstep(6.,60.,o)*9.+smoothstep(110.,170.,o)*30.*smoothstep(0.,.3,sin(s*.009)),smoothstep(4.,50.,o)*(3.+2.*sin(s*.03))+smoothstep(70.,120.,o)*26.*smoothstep(-.1,.25,sin(s*.012+1.)),L);y-=share(2.,p)*.35*smoothstep(2.,6.,o);return y;}
`;
export const NOISE = `float g1(vec2 p){p=mod(p,289.);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(g1(i),g1(i+vec2(1,0)),f.x),mix(g1(i+vec2(0,1)),g1(i+vec2(1)),f.x),f.y);}float gf(vec2 p){return gn(p)*.5+gn(p*2.03+7.)*.27+gn(p*4.1+3.)*.15+gn(p*8.3)*.08;}`;
