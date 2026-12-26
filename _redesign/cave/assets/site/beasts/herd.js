/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An animal on the wall. Its trunk is painted once, its legs eight times, and the lamp picks which of the eight can be seen:
// the hollows of the rock give up the old set and take on the new one each in its own time, so nothing moves but the flame.
import * as T from '../kit/three.min.js';
import { calm, clamp } from '../page.js';
import { decal, pack, paintMaterial, texture } from '../stone/paint.js';
import { POSES, body, pose } from './beast.js';
import { horse } from './horse.js';
import { bison } from './bison.js';
import { ibex } from './ibex.js';
import { cat } from './cat.js';
import { fetch as dog } from '../people/fetch.js';
import { botch as robot } from '../people/botch.js';

const KINDS = { horse, bison, ibex, cat, dog, robot };
const made = new Map();
// four poses side by side, two and two; the other four lie in the last two channels of the same sheet
function together(poses) {
  const { w, h } = poses[0].red;
  const d = new Uint8Array(w * 2 * h * 2 * 4);
  poses.forEach((p, i) => {
    const [x0, y0, c] = [(i % 2) * w, (Math.floor(i / 2) % 2) * h, i < 4 ? 0 : 2];
    const [red, coal] = [p.red.grey(), p.coal.grey()];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const at = ((y0 + y) * w * 2 + x0 + x) * 4 + c;
        d[at] = red[y * w + x];
        d[at + 1] = coal[y * w + x];
      }
  });
  return texture(d, w * 2, h * 2);
}
// the sheets for one kind of animal, painted the first time they are wanted
export function sheets(kind, fine = 1) {
  if (!made.has(kind)) {
    const spec = KINDS[kind];
    const poses = Array.from({ length: POSES }, (_, i) => pose(spec, i, Math.round(560 * fine)));
    const b = body(spec, Math.round(880 * fine), poses);
    made.set(kind, { legs: together(poses), body: pack([b.red, b.coal, b.pale, b.ghost]) });
  }
  return made.get(kind);
}
// `from` and `pace`: while it runs, each pose is painted a little further along the wall than the one before
const LOOK = `uniform sampler2D legs,body;uniform vec4 home;uniform float when,all,much,from,pace,flip,earth,ghost,over;
  vec2 leg(vec2 q,int n,vec2 dx,vec2 dy){
    int i=((n%8)+8)%8;vec2 at=(vec2(i&1,1-((i>>1)&1))+clamp(q,.004,.996))*.5;
    vec4 a=textureGrad(legs,at,dx,dy);return i<4?a.xy:a.zw;
  }
  void main(){
    Stone s=stone(p);float g=grit(p),hi=clamp(smoothstep(-.7,.8,s.deep)*.45+smoothstep(.25,.75,s.grain)*.6,0.,1.);
    vec3 to=normalize(lamp-s.at);
    float turn=dot(normalize(s.hollow+1e-5),-normalize(to.xy+1e-5)),slow=clamp(.5+turn*.2+(s.id-.5)*.75,0.,1.);
    float f=clamp(fract(when)*1.75-slow*.75,0.,1.);int n=int(floor(when));
    // two sets of legs are faintly there at once, never none; the black goes first
    vec2 there=vec2(smoothstep(1.,.35,f),smoothstep(0.,.65,f)),black=vec2(smoothstep(.55,.25,f),smoothstep(.45,.75,f));
    if(all>.5){there=vec2(1.);black=vec2(.6);}
    vec4 sum=vec4(0.);
    vec2 q0=(p-home.xy)/home.zw,dx=dFdx(q0)*.5,dy=dFdy(q0)*.5;
    for(int k=0;k<2;k++){
      vec2 q=q0-vec2((float(n+k)-from)*pace/home.z,0.);if(flip>.5)q.x=1.-q.x;
      if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;
      vec2 l=leg(q,n+k,dx,dy);
      vec4 b=textureGrad(body,q,dx*2.,dy*2.);float whole=pace==0.?1.:there[k];
      float red=max(b.x*1.2*whole,min(l.x*1.9,1.15)*there[k]);
      red=max(red,b.w*(all>.5?.72:ghost*whole));
      sum=max(sum,vec4(red,max(b.y*(pace==0.?1.:black[k]),min(l.y*1.25,1.1)*black[k]*(1.-over*smoothstep(.15,.5,b.x))),b.z*whole,0.));
    }
    if(sum.x+sum.y+sum.z<.004)discard;
    sum*=much;
    float r=spray(sum.x*1.1,g*.8+(1.-hi)*.2);
    o=vec4(r*(1.-earth),stick(sum.y,g,hi),rub(sum.z,g,hi),r*earth);
  }`;
const STRIDE = 2; // so many lengths of the trunk does a stride cover
// at: [x, y] of its feet. size: metres to one unit of the drawing. late: where in its stride it is painted, 0 to 1
export function beast(
  u,
  kind,
  { at, size, left = false, fine = 1, order = 1, earth = 0, late = 0, ghost = 0.2 },
) {
  const spec = KINDS[kind];
  const [bx, by, bw, bh] = spec.box.map((v) => v * size);
  const home = new T.Vector4(at[0] + (left ? -bx - bw : bx), at[1] + by, bw, bh);
  const v = (value) => ({ value });
  const own = {
    legs: v(null),
    body: v(null),
    home: v(home),
    place: v(home.clone()),
    when: v(0),
    all: v(+calm),
    much: v(1),
    from: v(0),
    pace: v(0),
    flip: v(+left),
    earth: v(earth),
    ghost: v(ghost),
    over: v(spec.over ?? 0.9),
  };
  const mesh = decal(paintMaterial(u, own, LOOK), order);
  mesh.visible = false;
  const step = ((STRIDE * size) / POSES) * (left ? -1 : 1);
  let extra = late * POSES; // poses it has gone through by itself
  let trip = null;
  return Object.assign(mesh, {
    own,
    kind,
    size,
    home,
    much: 1,
    painted: false,
    away: false, // it has run off and is not back yet
    // paints its sheets, if no other of its kind has done so
    paint() {
      const s = sheets(kind, fine);
      own.legs.value = s.legs;
      own.body.value = s.body;
      this.visible = this.painted = true;
    },
    // runs out of the light, and comes back from the other side
    flee(far = 2.2) {
      if (trip || calm) return false;
      const out = Math.ceil(far / Math.abs(step));
      trip = { out, all: out * 2, at: 0, start: null };
      return true;
    },
    // goes through its poses once, where it is
    stir(strides = 1) {
      this.left = Math.min(2, (this.left ?? 0) + strides);
    },
    step(dt, poses) {
      if (this.left > 0) {
        const d = Math.min(this.left, dt * 1.5);
        this.left -= d;
        extra += d * POSES;
      }
      let much = this.much;
      if (trip) {
        trip.start ??= Math.floor(poses + extra);
        const go = Math.min(trip.all - trip.at, dt * 2 * POSES * clamp(0.35 + trip.at / 6));
        trip.at += go;
        extra += go;
        const back = trip.at > trip.out;
        own.pace.value = step;
        own.from.value = trip.start + (back ? trip.all : 0);
        const gone = back ? (trip.all - trip.at) / trip.out : trip.at / trip.out;
        much *= 1 - clamp((gone - 0.62) / 0.3);
        if (trip.at >= trip.all) {
          extra = Math.round(poses + extra) - poses;
          trip = null;
          own.pace.value = 0;
        }
      }
      this.away = trip !== null;
      own.when.value = poses + extra;
      own.much.value = much;
      const { value: place } = own.place;
      place.copy(home);
      if (own.pace.value) {
        const a = (Math.floor(own.when.value) - 1 - own.from.value) * step;
        place.x += Math.min(a, a + step * 3);
        place.z += Math.abs(step) * 3;
      }
    },
    hit(x, y) {
      const q = [(x - home.x) / home.z, (y - home.y) / home.w];
      return this.visible && this.much > 0.5 && q[0] > 0.12 && q[0] < 0.92 && q[1] > 0.04 && q[1] < 0.88;
    },
    middle: [home.x + home.z * 0.5, home.y + home.w * 0.45],
    // where the rock has to stand out for it: [x, y, half width, half height, how far, how rough]
    bulges: spec.bulge.map(([x, y, w, h, m]) => [
      at[0] + (left ? -x : x) * size,
      at[1] + y * size,
      w * size,
      h * size,
      m * Math.min(1, size * 1.7),
      0.95,
    ]),
  });
}
