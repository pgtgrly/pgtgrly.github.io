/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The tunnels between the stops: a wall of wet stone that sweeps across the picture, runs past close by with its cables and lamps, and lets you out somewhere else.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';
import { clamp, smooth } from './kit/shape.js';

const HALF = 0.17; // how much of the way before and after the middle between two stops a tunnel takes

const FRAGMENT = `${GLSL.NOISE}
uniform vec2 uEdge;uniform float uS,uLamps,uSoft,uAspect,uTime,uWarm;
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
// a cable hangs from hook to hook, and seen from a train it swings up and down
float cable(vec2 p,float y,float sag,float w,float far){float t=fract(p.x*far)*2.-1.,c=y-sag*(1.-t*t),d=abs(p.y-c);return smoothstep(w+.004,w-.001,d);}
void main(){
vec2 e=smoothstep(-uSoft,uSoft,vec2(vUv.x-uEdge.x,uEdge.y-vUv.x));float a=e.x*e.y;if(a<=.001)discard;
vec2 p=vec2(vUv.x*uAspect+uS,vUv.y);
// courses of stone, smeared along the way we go
float row=floor(p.y*11.),up=fract(p.y*11.);float stone=sn(vec2(p.x*.7+row*7.3,row))*.55+sn(vec2(p.x*2.1,p.y*150.))*.3+sn(vec2(p.x*.35,p.y*44.))*.35;
float joint=smoothstep(.0,.10,up)*smoothstep(1.,.90,up);
float wet=smoothstep(.52,.80,sn(vec2(p.x*.5,p.y*3.+4.)));
// lamps in little cages, one after another. They are smeared too: a glow comes, stands for a moment, and goes
float x=(fract(uLamps)-.5)*2.6;vec2 l=vec2((vUv.x-.5+x)*1.5,vUv.y-.80);float near=exp(-dot(l*vec2(1.,1.5),l*vec2(1.,1.5))*3.2);
float bulb=smoothstep(.030,.004,abs(l.y))*smoothstep(.44,.0,abs(l.x));
vec3 lamp=mix(vec3(1.,.56,.22),vec3(.86,.93,1.),uWarm);
vec3 c=vec3(.055,.060,.070)*(.35+.9*stone)*mix(.45,1.,joint);
vec3 lit=c*(.055+lamp*near*1.5)+lamp*wet*near*.030*smoothstep(.2,.9,stone);
float k=max(cable(p,.655,.050,.0055,.42),max(cable(p+vec2(.0,0.),.625,.056,.0055,.42),cable(p,.590,.040,.008,.42)));
lit=mix(lit,vec3(.004)+lamp*near*.05*smoothstep(.3,.9,sn(vec2(p.x*1.5,p.y*90.))),k*.92);
lit+=lamp*bulb*.55;
// the last of the light on the arch of the way in, and of the way out
float rim=smoothstep(.10,.0,abs(vUv.x-uEdge.x-uSoft*.6))+smoothstep(.10,.0,abs(vUv.x-uEdge.y+uSoft*.6));lit+=vec3(.014,.018,.025)*rim*(.5+.7*stone);
lit*=smoothstep(1.25,.25,length((vUv-.5)*vec2(1.,1.1)));
lit=pow(lit*1.5/(lit*1.1+1.),vec3(1./2.2));lit+=(h21(gl_FragCoord.xy+fract(uTime)*917.)-.5)*.028;
gl_FragColor=vec4(lit,a);}`;

export class Tunnel {
  constructor(look) {
    this.look = look;
    this.u = {
      uEdge: { value: new T.Vector2() }, // where the wall begins and ends, across the picture
      uS: { value: 0 },
      uLamps: { value: 0 },
      uSoft: { value: 0.05 },
      uAspect: { value: 1.6 },
      uTime: { value: 0 },
      uWarm: { value: 0 },
    };
    this.wall = look.mat(FRAGMENT, this.u);
    this.wall.transparent = true;
    this.q = 0;
  }
  /* u: where the visitor is. Says how far through a tunnel that is, 0 to 1, and how dark the world outside has become */
  at(u, last) {
    const i = Math.floor(u);
    const w = u - i - 0.5;
    this.q = i < 0 || i >= last || Math.abs(w) > HALF ? 0 : (w + HALF) / (2 * HALF);
    this.number = i;
    const { q } = this;
    this.dark = q ? smooth(0, 0.22, q) * (1 - smooth(0.78, 1, q)) : 0;
    this.full = q > 0.44 && q < 0.56;
    return this;
  }
  step(dt, speed) {
    this.u.uS.value = (this.u.uS.value + dt * (0.5 + speed * 0.05)) % 700;
    // never more than one lamp in a second, however fast you go
    this.u.uLamps.value = (this.u.uLamps.value + dt * clamp(speed / 46, 0.24, 0.85)) % 1000;
    this.u.uTime.value += dt;
  }
  draw() {
    const { q, u } = this;
    if (!q) return;
    const across = (t) => 1.2 - 1.4 * t;
    u.uEdge.value.set(across(smooth(0.04, 0.42, q)), across(smooth(0.58, 0.96, q)));
    u.uAspect.value = innerWidth / innerHeight;
    u.uWarm.value = this.number % 2;
    this.look.blit(this.wall, null);
  }
}
