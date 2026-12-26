/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The writing: wet clay on the wall, and a row drawn into it with three fingers for every post. The newest row is still wet, and
// there is room for the visitor's own fingers.
import * as T from '../kit/three.min.js';
import { HEAD } from '../stone/bake.js';
import { NOISE } from '../stone/noise.js';
import { LIGHT } from '../stone/light.js';
import { curve, rng } from '../hand/sheet.js';
import { stops } from '../page.js';
import { WRITING } from '../layout.js';
import { say } from '../heard.js';

const FINGER = 0.0165;
const BASE = 150; // how high untouched clay is, 0 to 255
export function clay({ u, at, tall, fine }) {
  const { pic } = at;
  const box = [pic.x - pic.w * 0.52, pic.y, pic.w * 1.04, pic.h];
  const wide = Math.round((tall ? 1000 : 1280) * fine);
  const k = wide / box[2];
  const c = Object.assign(document.createElement('canvas'), { width: wide, height: Math.round(box[3] * k) });
  const x2 = c.getContext('2d');
  const px = ([x, y]) => [(x - box[0]) * k, c.height - (y - box[1]) * k];
  x2.lineCap = x2.lineJoin = 'round';
  const map = new T.CanvasTexture(c);
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.anisotropy = 4;
  // one finger drawn through it: what it pushes aside stands up on both sides, and it lifts off slowly at the end
  const LAYERS = [
    [2.05, 160],
    [1.8, 176],
    [1.55, 186],
    [1.34, 172],
    [1.18, 142],
    [1, 112],
    [0.82, 90],
    [0.6, 74],
    [0.36, 66],
  ];
  function groove(pts, size = FINGER, lifts = true) {
    const n_ = pts.length - 1;
    const part = Math.max(2, Math.ceil(n_ / 40));
    for (const [w, v] of LAYERS) {
      x2.strokeStyle = `rgb(${v},${v},${v})`;
      for (let i = 0; i < n_; i += part) {
        const u_ = i / n_;
        const press = lifts
          ? Math.min(1, 0.72 + u_ * 6, 0.3 + (1 - u_) * 7) * (1 + 0.07 * Math.sin(u_ * 23))
          : 1;
        x2.lineWidth = w * size * k * press;
        x2.beginPath();
        pts.slice(i, i + part + 1).forEach((p, j) => x2[j ? 'lineTo' : 'moveTo'](...px(p)));
        x2.stroke();
      }
    }
  }
  const titles = [...stops[WRITING].querySelectorAll('.list a')].map((a) => a.textContent.trim());
  const n = Math.max(1, titles.length);
  const high = Math.min(0.24, (box[3] - 0.24) / n);
  const top = box[1] + box[3] / 2 + (high * n) / 2;
  const rows = titles.map((_, i) => top - high * (i + 0.5));
  // a title as the hand goes along it: a short word is a ripple, a longer one a wide arch, and the longest turn over in a loop
  function row(title, i) {
    const r = rng(title.length * 131 + title.charCodeAt(0) * 7 + 3);
    // short words go with the one after them
    const words = [];
    for (const w of title.split(/\s+/)) {
      const last_ = words.length - 1;
      if (last_ >= 0 && words[last_] < 6) words[last_] += w.length + 1;
      else if (words.length < 6) words.push(w.length);
    }
    const all = words.reduce((s, w) => s + w + 2, 0);
    const [from, long] = [box[0] + 0.12 + r() * 0.05, (box[2] - 0.3) * Math.min(1, 0.6 + all / 80)];
    const tilt = (r() - 0.5) * 0.05;
    const mid = (x) =>
      rows[i] + (x - from) * tilt - ((x - from) / long - 0.5) ** 2 * high * 0.35 + high * 0.04;
    const pts = [[from, mid(from) - high * 0.1 * r()]];
    let x = from;
    for (const w of words) {
      const l = ((w + 2) / all) * long;
      const a = high * Math.min(0.36, 0.08 + w * 0.026) * (0.8 + r() * 0.4);
      const lean = 0.3 + r() * 0.25;
      if (w > 9)
        pts.push(
          [x + l * 0.4, mid(x) - a * 0.4],
          [x + l * 0.74, mid(x) + a * 0.35],
          [x + l * 0.5, mid(x) + a],
          [x + l * 0.3, mid(x) + a * 0.3],
          [x + l * 0.62, mid(x) - a * 0.75],
        );
      else pts.push([x + l * lean, mid(x) + a], [x + l * (lean + 0.42), mid(x) - a * (0.35 + r() * 0.5)]);
      x += l;
    }
    pts.push([x + 0.02, mid(x) + (r() - 0.2) * high * 0.2]);
    const line = curve(pts, 16);
    const fingers = [3, 4, 3, 2, 3][title.length % 5];
    for (let f = 0; f < fingers; f++) {
      const [d, late, soon] = [
        (f - (fingers - 1) / 2) * FINGER * 1.75,
        Math.floor(r() * 9),
        Math.floor(r() * 14),
      ];
      groove(
        line
          .slice(late, line.length - soon)
          .map(([a, b], j) => [a + d * 0.35, b + d + Math.sin(j * 0.11 + f) * 0.002]),
        FINGER * (f === 1 ? 1.08 : 0.92),
      );
    }
  }
  function paint() {
    const r = rng(77);
    x2.fillStyle = `rgb(${BASE},${BASE},${BASE})`;
    x2.fillRect(0, 0, c.width, c.height);
    // it was smoothed on with the flat of a hand
    for (let i = 0; i < 90; i++) {
      const [a, b, l] = [box[0] + r() * box[2], box[1] + r() * box[3], 0.12 + r() * 0.25];
      const v = r() < 0.5 ? 128 : 172;
      x2.strokeStyle = `rgba(${v},${v},${v},.10)`;
      x2.lineWidth = (0.03 + r() * 0.05) * k;
      x2.beginPath();
      x2.moveTo(...px([a, b]));
      x2.quadraticCurveTo(
        ...px([a + l * 0.5, b + (r() - 0.3) * 0.12]),
        ...px([a + l, b + (r() - 0.5) * 0.12]),
      );
      x2.stroke();
    }
    titles.forEach((_, i) => row(titles[n - 1 - i], n - 1 - i));
    map.needsUpdate = true;
    mesh.visible = true;
  }
  const own = {
    relief: { value: map },
    place: { value: new T.Vector4(...box) },
    texel: { value: new T.Vector2(1 / c.width, 1 / c.height) },
    wet: { value: new T.Vector2(rows[0] ?? 0, high * 0.42) },
    look: { value: new T.Vector3(0, high * 0.42, 0) },
  };
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1, 1, 60, 44).translate(0.5, 0.5, 0),
    new T.ShaderMaterial({
      glslVersion: '300 es',
      uniforms: { ...u, ...own },
      transparent: true,
      vertexShader: `uniform sampler2D big;uniform vec4 bigBox,place;out vec2 p;
      void main(){p=place.xy+position.xy*place.zw;float z=textureLod(big,(p-bigBox.xy)/bigBox.zw,0.).x;gl_Position=projectionMatrix*viewMatrix*vec4(p,z+.012,1.);}`,
      fragmentShader: `${HEAD}in vec2 p;out vec4 o;${NOISE}${LIGHT}uniform sampler2D relief;uniform vec4 place;uniform vec2 texel,wet;uniform vec3 look;
      const float DEEP=.030;
      float up(vec2 q){return texture(relief,q).r*DEEP;}
      void main(){
        vec2 q=(p-place.xy)/place.zw;
        // it ends where the hand ran out of it
        vec2 in_=(.5-abs(q-.5))*place.zw,c_=max(.17-in_,0.);float edge=.17-length(c_)+min(min(in_.x,in_.y)-.17,0.)*0.-.028+fbm(p*3.1,0,91,4)*.10+noise(p*30.,0,92)*.008;
        if(edge<0.)discard;
        Stone s=stone(p);float grain=noise(p*260.,0,93)*.6+noise(p*90.,0,94)*.5;
        vec2 e=texel*1.6;
        vec2 g=vec2(up(q+vec2(e.x,0.))-up(q-vec2(e.x,0.)),up(q+vec2(0.,e.y))-up(q-vec2(0.,e.y)))/(2.*e*place.zw);
        float fresh=smoothstep(wet.y*1.5,wet.y*.6,abs(p.y-wet.x)+noise(p*7.,0,95)*.02);
        fresh=max(fresh,look.z*smoothstep(look.y*1.4,look.y*.7,abs(p.y-look.x)));
        // dry clay has opened in small cracks
        vec2 w=p*21.+vec2(noise(p*9.,0,96),noise(p*9.,0,97))*1.1;float crack=smoothstep(.055,.0,abs(noise(w,0,98)))*smoothstep(.075,.02,edge+noise(p*6.,0,99)*.04)*(1.-fresh);
        float h=up(q);
        vec4 b=bigAt(p);
        g+=vec2(noise(p*260.+7.,0,93),noise(p*260.+19.,0,93))*mix(.10,.03,fresh);
        float lip=smoothstep(.0,.022,edge);
        s.at=vec3(p,b.x+h*lip);s.hollow=g;s.n=normalize(vec3(-(b.yz+g),1.));s.deep=(h/DEEP-.55)*2.6;s.grain=.5+.5*grain;
        vec3 c=mix(vec3(.53,.41,.285),vec3(.33,.225,.14),fresh*.95+.15*smoothstep(-.3,.3,noise(p*3.,0,90)));
        c*=.86+.22*grain;c*=1.-crack*.62;c*=mix(.55,1.,lip);
        // the grooves throw their own small shadows
        vec3 to=lamp-s.at;float d=length(to.xy);vec2 dir=to.xy/max(d,1e-4);float rise=to.z/max(d,1e-4),block=0.,t=.003;
        for(int k=0;k<8;k++){block=max(block,(up(q+dir*t/place.zw)-(h+.0004+rise*t))/t);t*=1.42;}
        float sh=1.-smoothstep(0.,.2,block);
        o=vec4(litBy(s,c,mix(.10,.62,fresh),sh),smoothstep(0.,.006,edge));
      }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 1;
  // the visitor's own three fingers: the line so far, and the clay as it was before it
  let line = null;
  const before = document.createElement('canvas');
  function own_(lifts) {
    x2.drawImage(before, 0, 0);
    const pts = curve(line, 4);
    for (const f of [-1, 0, 1])
      groove(
        pts.map(([x, y], i) => {
          const [p, q] = [pts[Math.max(0, i - 7)], pts[Math.min(pts.length - 1, i + 7)]];
          const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
          return [x - ((q[1] - p[1]) / d) * f * FINGER * 1.6, y + ((q[0] - p[0]) / d) * f * FINGER * 1.6];
        }),
        FINGER,
        lifts,
      );
    map.needsUpdate = true;
  }
  let want = -1;
  const inside = (x, y) =>
    x > box[0] + 0.07 && x < box[0] + box[2] - 0.07 && y > box[1] + 0.07 && y < box[1] + box[3] - 0.07;
  return {
    meshes: [],
    beasts: [],
    bulges: [],
    solids: [mesh],
    rows,
    inside,
    // the row of a post: the lamp goes there, and it shines as if it were new
    look(i) {
      want = i;
      if (i >= 0) own.look.value.x = rows[i];
      return i < 0 ? null : { x: box[0] + 0.02, y: rows[i], z: 0.2 };
    },
    step(dt) {
      own.look.value.z += ((want >= 0 ? 1 : 0) - own.look.value.z) * Math.min(1, dt * 5);
    },
    drag(x, y) {
      if (!inside(x, y)) return this.lift();
      const from = line?.at(-1);
      if (from && Math.hypot(x - from[0], y - from[1]) < 0.007) return line;
      if (!line || line.length > 300) {
        Object.assign(before, { width: c.width, height: c.height }).getContext('2d').drawImage(c, 0, 0);
        line = from ? [from] : [];
      }
      line.push([x, y]);
      if (line.length < 2) return line;
      own_(false);
      say('clay', { x, gain: Math.min(1, Math.hypot(x - from[0], y - from[1]) * 14) });
      return line;
    },
    lift() {
      if (line?.length > 2) own_(true);
      return (line = null);
    },
    over: inside,
    paint: [paint],
  };
}
