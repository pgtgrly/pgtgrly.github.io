/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A haystack, a magnifying glass, and one needle that wants to be found.
import * as T from '../kit/three.min.js';
import { at, box, can, ring, sheet, V } from '../kit/geo.js';
import { clamp, mix, rng, smooth } from '../kit/shape.js';
import { INKS as I, solid } from '../cast/gear.js';
import { Hero } from '../cast/hero.js';
import { merge, P, pen, tint } from '../pen.js';
import { blink, cam, flat, pin } from './props.js';

const STRAWS = 620;
const hill = (x, z) => 1.02 * Math.exp(-(x * x * 0.32 + z * z * 0.8)) + 0.05 * Math.sin(x * 5) - 0.1;

function stack(scene) {
  const r = rng(5);
  const slope = sheet(60, 30, (u, w) => {
    const [x, z] = [(u - 0.5) * 9, 1.6 - w * 4];
    return [x, hill(x, z), z];
  });
  const straw = new T.InstancedMesh(
    P(box(0.018, 0.34, 0.018), tint(0, 14, 88), { id: 32, line: 0.7 }),
    pen(),
    STRAWS,
  );
  straw.frustumCulled = false;
  const M = new T.Matrix4();
  for (let i = 0; i < STRAWS; i++) {
    const x = (r() - 0.5) * 6.4;
    const z = r() * 2.2 - 0.7;
    const e = new T.Euler(r() * 1.9 - 0.5, r() * 3, (r() - 0.5) * 2.4);
    M.compose(V(x, hill(x, z) + 0.035, z), new T.Quaternion().setFromEuler(e), V(1, 0.6 + r() * 0.9, 1));
    straw.setMatrixAt(i, M);
  }
  scene.add(solid(P(slope, tint(0, 22, 90), { id: 31, freq: 0.6 })), straw);
}

/* the glass, with an eye in it that is much too big */
const EYE =
  'vec2 q=vP.xy;float aw=fwidth(q.x);vec2 e=q/vec2(.255,.235);float d=(length(e)-1.)*.235,top=mix(-.24,.26,uLk.z);K=max(K,smoothstep(.013+aw,.013-aw,abs(d)));if(d<0.){if(q.y<top){vec2 g=q-uLk.xy*vec2(.12,.1);float p=length(g);c=p<.135?mix(vec3(.6,.35,.1),vec3(.75,.55,.9),smoothstep(.07,.13,p)):vec3(0.);K=max(K,smoothstep(.074+aw,.074-aw,p)*smoothstep(-aw,aw,length(g-vec2(-.035,.04))-.024));K=max(K,smoothstep(.009+aw,.009-aw,abs(p-.135)));if(p<.13&&p>.07)K=max(K,step(.62,fract(atan(g.y,g.x)*5.1)));if(abs(q.x)>.17)K=max(K,step(.8,vn(q*vec2(16.,70.))));}K=max(K,smoothstep(.014+aw,.014-aw,abs(q.y-top)));}else{for(int i=0;i<4;i++){float a=1.+float(i)*.32;vec2 n=vec2(cos(a),sin(a)),w=q-n*vec2(.255,.235);float f=dot(w,n);if(f>0.&&f<.07&&abs(dot(w,vec2(-n.y,n.x)))<.012*(1.-f/.07))K=1.;}}float gl=q.x*.7+q.y*.7;if(gl>.23&&gl<.27)c=vec3(.25,0.,0.);';
class Glass extends T.Group {
  constructor() {
    super();
    this.look = { value: new T.Vector4(0, 0, 1, 0) };
    this.add(
      solid(
        merge([
          P(ring(0.36, 0.045, 44, 10), I.brass, { id: 33 }),
          P(at(can(0.045, 0.055, 0.5, 12), 0, -0.63, 0), tint(20, 70, 90), { id: 34, dark: 0.3 }),
          P(at(can(0.06, 0.06, 0.06, 12), 0, -0.41, 0), I.steel, { id: 35 }),
        ]),
      ),
      solid(
        P(new T.CircleGeometry(0.345, 48), I.skin, { id: 36, flat: 0.9 }),
        pen({ uniforms: { uLk: this.look }, head: 'uniform vec4 uLk;', frag: EYE }),
      ),
    );
  }
  held(hand, look, t) {
    const a = hand.getWorldPosition(V());
    this.position.set(a.x + 0.03, a.y + 0.62, a.z + 0.12);
    this.rotation.set(-0.05, 0.05, 0.08 + 0.03 * Math.sin(t * 1.3));
    this.look.value.set(clamp(look.x, -1, 1), clamp(look.y, -1, 1), blink(t, 4.1), 0);
  }
}
const sparkle = () => {
  const g = solid(P(new T.OctahedronGeometry(0.07).scale(0.35, 1, 0.35), [0, 0, 0], { flat: 1, id: 39 }));
  const across = g.clone();
  across.rotation.z = Math.PI / 2;
  return g.add(across);
};

const SKY =
  'float g=clamp((q.y+1.)/6.,0.,1.);c=mix(vec3(.02,.02,.10),vec3(.62,.05,0.),g);vec2 k=q-vec2(-3.6,2.3);float d=length(k),a=atan(k.y,k.x);if(d<.8)c=vec3(0.,.12,1.);else if(d<1.25+.35*step(.5,fract(a*2.5465))&&fract(a*5.093)>.5)c=vec3(0.,.35,1.);';

export function hay(v) {
  const scene = new T.Scene();
  const c = cam(26, [0, 1.35, 5.4], [0, 1.12, 0]);
  const [hero, glass, needle, glint] = [new Hero(), new Glass(), pin(), sparkle()];
  stack(scene);
  scene.add(flat(30, 14, SKY, -6, 1.5), hero, glass, needle, glint);
  needle.rotation.z = -0.5;
  Object.assign(v, { scene, cam: c, sun: [-0.7, 0.8, 0.55], span: 3, at: [0, 0.8, 0], line: 2.4 });
  let got = -1;
  v.fit = (w, h) => {
    const wide = w / h;
    const n = wide < 1.1;
    v.x0 = n ? -0.08 : 0.3;
    c.fov = n ? 30 : 25;
    c.position.set(0, 1.4, n ? 6 : 5.4);
    c.lookAt(wide > 1.5 ? 0.38 : 0, n ? 1.3 : 1.12, 0);
    needle.position.set(n ? 0.72 : 1.02, 0.62, 1.05);
  };
  v.anchor = { hero: () => hero.mouth().add(V(0.34, 0.05, 0)) };
  v.tap = (ray, S) => {
    got = v.t;
    if (S.needle) return;
    S.needle = true;
    S.sound('ting');
    S.tell();
  };
  v.step = (dt, S, t) => {
    const m = S.point(v),
      look = m ? S.gaze(v, hero, 0.9) : { x: Math.sin(t * 0.9) * 0.8, y: -0.35 + 0.25 * Math.sin(t * 1.7) },
      k = S.needle ? smooth(0, 0.5, t - got) : 0;
    hero.position.set(v.x0 || -0.08, 0.4, -0.25);
    hero.pose({
      hip: [0, 0.5, 0],
      lean: [0.1, 0, 0],
      head: [
        clamp(-look.y * 0.3, -0.3, 0.3) + 0.05,
        clamp(look.x * 0.35, -0.5, 0.5),
        0.06 * Math.sin(t * 0.9),
      ],
      hands: [
        [mix(-0.12, -0.42, k), 0.52 + 0.02 * Math.sin(t * 1.3), 0.42],
        S.needle ? [0.4, 1.12 + 0.03 * Math.sin(t * 8), 0.3] : [0.38, 0.5, 0.3],
      ],
      hold: ['grip', S.needle ? 'grip' : 'open'],
      face: {
        look: [look.x, look.y],
        lid: blink(t, 4.1),
        open: S.needle ? 0.6 : 0.12 + 0.05 * Math.sin(t * 3),
        smile: S.needle ? 0.95 : 0.2,
        brow: S.needle ? [0.04, 0.1] : [-0.005, -0.25],
        soot: S.boom ? 0.85 : 0,
      },
      wind: [-0.6, 0.1, -0.2],
      wave: t * 2.4,
    });
    glass.held(hero.hands[0], look, t);
    if (S.needle) {
      const h = hero.hands[1].getWorldPosition(V());
      needle.position.lerp(V(h.x, h.y + 0.14, h.z + 0.12), 0.5);
      needle.rotation.z = 0.25;
    }
    glint.position.copy(needle.position).add(V(0, 0.36, 0.04));
    glint.scale.setScalar(0.01 + Math.max(0, Math.sin(t * 2.4)) ** 4 * 1.5);
  };
  return v;
}
