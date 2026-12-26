/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A face on a screen, for those who have no other: solid black, with two eyes left out of the ink.
import * as T from '../kit/three.min.js';
import { P, pen, tint } from '../pen.js';
import { solid } from './gear.js';

const GLOW = tint(22, 0, 34);
const MOODS = { open: 0, glad: 1, pinched: 2, out: 3 }; // tall eyes, ^ ^, > <, x x
const HEAD = `uniform vec4 uEye;uniform vec3 uGlow,uBox;uniform vec2 uLook;uniform float uMood,uCrack;
float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,w=p-a;return length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.));}
float eye(vec2 e,vec2 r,float s){float w=r.x*.62;
if(uMood<.5){vec2 h=vec2(r.x,max(r.y*uEye.w,r.x*.32)),b=abs(e)-h+min(h.x,h.y)*.8;return length(max(b,0.))+min(max(b.x,b.y),0.)-min(h.x,h.y)*.8;}
if(uMood<1.5)return min(seg(e,vec2(-r.x*1.5,-r.y*.3),vec2(0.,r.y*.42)),seg(e,vec2(r.x*1.5,-r.y*.3),vec2(0.,r.y*.42)))-w;
if(uMood<2.5){e.x*=s;return min(seg(e,vec2(r.x*1.5,r.y*.55),vec2(-r.x*1.3,0.)),seg(e,vec2(r.x*1.5,-r.y*.55),vec2(-r.x*1.3,0.)))-w;}
return min(seg(e,vec2(-r.x,-r.y*.5)*1.3,vec2(r.x,r.y*.5)*1.3),seg(e,vec2(-r.x,r.y*.5)*1.3,vec2(r.x,-r.y*.5)*1.3))-w;}`;
const FRAG = `vec2 q=vP.xy,b=abs(q)-uBox.xy+uBox.z;if(length(max(b,0.))+min(max(b.x,b.y),0.)>uBox.z)discard;
float aw=fwidth(q.x)*.8+1e-5,d=1e3;for(int i=0;i<2;i++){float s=i==0?-1.:1.;d=min(d,eye(q-vec2(s*uEye.z,0.)-uLook*uBox.xy*vec2(.2,.24),uEye.xy,s));}
float on=smoothstep(aw,-aw,d),g=q.x*.62+q.y,top=uBox.y*1.18,shine=smoothstep(aw,-aw,abs(g-top)-uBox.y*.07)*step(uBox.x*.3,q.x);
if(uCrack>0.){vec2 k=q/uBox.xy;float z=k.y-.75+abs(fract(k.x*2.3+.2)-.5)*1.1-k.x*.35;shine=max(shine,smoothstep(aw,-aw,abs(z)*uBox.y*.7-.006)*step(-.45,k.x));}
flt=1.;c=uGlow*on;K=1.-max(on,shine);`;

export class Screen {
  /* w, h: half its size. eye: half width, half height, and how far from the middle */
  constructor({ w, h, eye, id = 48 }) {
    this.u = {
      uEye: { value: new T.Vector4(...eye, 1) },
      uGlow: { value: new T.Vector3(...GLOW) },
      uBox: { value: new T.Vector3(w, h, Math.min(w, h) * 0.32) },
      uLook: { value: new T.Vector2() },
      uMood: { value: 0 },
      uCrack: { value: 0 },
    };
    this.mesh = solid(
      P(new T.PlaneGeometry(w * 2, h * 2), [0, 0, 0], { flat: 1, id, line: 0.8 }),
      pen({ uniforms: this.u, head: HEAD, frag: FRAG }),
    );
    this.mesh.userData.noCast = true;
  }
  /* look: x, y in -1..1. lid: 1 open, 0 shut */
  set({ look = [0, 0], lid = 1, mood = 'open', crack = false } = {}) {
    const { u } = this;
    u.uLook.value.set(...look);
    u.uEye.value.w = lid;
    u.uMood.value = MOODS[mood];
    u.uCrack.value = crack ? 1 : 0;
  }
}
