/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Stop 2: the bomb. It hangs in the loop like the studio's sign, drops on the rails, holds everybody up, and goes off. Then another one arrives.
import * as T from '../kit/three.min.js';
import { clamp, smooth, TAU } from '../kit/shape.js';
import { V, mesh } from '../kit/geo.js';
import { bomb as model, BRAND } from '../kit/studio.js';
import { STEP } from '../run/track.js';
import { WALL } from '../run/lay.js';
import { smoke } from './smoke.js';

// what happens when, in seconds
const DROP = 4.6,
  LANDS = 5.4,
  SWELLS = 7,
  BANG = 12,
  NEXT = 14.5;
const SIZE = 1.05;
const PARKED = 0.52; // how big it looks once it has been put away on the shelf

function build() {
  const b = model({ fine: 1.2 }),
    black = new T.MeshPhysicalMaterial({
      color: '#0c0d10',
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    }),
    ivory = new T.MeshPhysicalMaterial({
      color: BRAND.ivory,
      roughness: 0.4,
      emissive: BRAND.ivory,
      emissiveIntensity: 0.15,
    }),
    cord = new T.MeshPhysicalMaterial({ color: '#b98a4e', roughness: 0.8 }),
    star = new T.Group(),
    group = new T.Group();
  star.position.copy(b.end);
  star.add(mesh(b.star.translate(-b.end.x, -b.end.y, 0), ivory));
  group.add(mesh(b.body, black), mesh(b.cap, black), mesh(b.fuse, cord), mesh(b.crack, ivory), star);
  return { group, star, ivory };
}

// everybody within reach is thrown off the rails, up to forty of them
function scatter(w, from) {
  const X = V();
  let k = 0;
  for (let i = 0; i < w.count && k < 40; i++) {
    X.fromArray(w.pos, i * 3);
    if (w.gone[i] || X.distanceTo(from) > 5.2) continue;
    k++;
    w.gone[i] = 1;
    X.sub(from).normalize();
    const [x, y, z] = w.pos.subarray(i * 3, i * 3 + 3);
    w.loose.add(x, y, z, X.x * 15 + w.rand() * 3, X.y * 13 + 7, X.z * 5 + 2);
  }
}

export function bomb(w, { rod, steel }, shelf) {
  const { M, scene, acts, rand } = w,
    L = M.loop,
    tr = M.track,
    { group, star, ivory } = build(),
    air = smoke(w),
    fire = new T.PointLight('#ff9040', 0, 26, 1.8);
  scene.add(group, fire);
  rod([L.x, L.y, WALL + 1.2], [L.x, L.y, -0.9], 0.13, steel); // what it hangs on
  const home = V(L.x, L.y + 0.1, -0.6),
    away = V(shelf.x1 - 0.95, shelf.y + PARKED * 0.96, shelf.z - 0.5),
    stop = tr.P.findIndex(
      (p, i) => i > tr.marks.loop0 / STEP && p[1] < L.y - L.r + 1.1 && Math.abs(p[0] - L.x) > 2.4,
    ),
    rails = V(...tr.P[stop]).add(V(0, 0.5, 0.1)),
    jam = (w.jams.bomb = { t: stop * STEP - 0.06, on: false });
  let c = w.still ? 3 : 0, // where it is in its own story
    count = 0,
    done = false,
    flash = 0,
    put = 0, // 0 in the loop, 1 put away
    parked = false;
  const from = home.clone(),
    end = V();

  const bang = () => {
    const kind = count++ % 3;
    air.burst(group.position);
    w.shake = 1.2;
    flash = 1;
    w.noise('bang');
    w.word.knock();
    w.crew.bang();
    scatter(w, group.position);
    if (kind === 1) {
      w.loose.pull = 9;
      w.float = 5; // for a while, everything loose falls upwards
    }
    if (kind === 2) w.back = 4; // for a while, the machine runs backwards
  };

  const waiting = (p) => {
    p.copy(home);
    group.rotation.set(0, Math.sin(w.t * 1.3) * 0.25, Math.sin(w.t * 1.7) * 0.08);
    return SIZE * smooth(0, 0.5, c);
  };
  const falling = (p) => {
    const k = clamp((c - DROP) / (LANDS - DROP));
    p.lerpVectors(home, rails, k);
    p.y += Math.sin(k * Math.PI) * 1.6;
    group.rotation.z = -k * TAU;
    if (k > 0.9 && !jam.on) {
      jam.on = true;
      w.noise('drop');
      w.noise('fuse', { wait: 0.1 });
      w.word.unhook();
    }
    return SIZE;
  };
  const fizzing = (p) => {
    const q = clamp((c - SWELLS) / (BANG - SWELLS));
    p.copy(rails);
    p.x += Math.sin(w.t * 40) * 0.035 * q;
    group.rotation.z = Math.sin(w.t * 2) * 0.06;
    return SIZE * (1 + 0.05 * q * Math.sin(w.t * 18));
  };
  const over = () => {
    if (!done) {
      done = true;
      bang();
      jam.on = false;
    } else if (c > NEXT) {
      c = 0;
      done = false;
    }
    return 1e-3;
  };

  acts.push((dt) => {
    const p = group.position,
      near = Math.abs(w.A.y - L.y) < 26;
    put = clamp(put + (parked ? dt : -dt) / 0.28);
    if (put > 0) c = 0.5;
    else if (near || c > LANDS) c += dt;
    if (w.float > 0 && (w.float -= dt) <= 0) w.loose.pull = -26;
    if (w.back > 0) {
      w.back -= dt;
      w.clock -= dt * 2.4;
    }
    let s;
    if (put > 0) {
      const k = smooth(0, 1, put);
      p.lerpVectors(from, away, k);
      p.y += Math.sin(k * Math.PI) * 2.2;
      p.z += Math.sin(k * Math.PI) * 1.2;
      group.rotation.set(0, 0.2 * k, -k * TAU);
      s = SIZE + (PARKED - SIZE) * k;
    } else s = c < DROP ? waiting(p) : c < LANDS ? falling(p) : c < BANG ? fizzing(p) : over();
    group.scale.setScalar(s);

    const burning = !put && c > LANDS && c < BANG;
    star.rotation.z += dt * (burning ? 9 : 0.5);
    star.scale.setScalar(burning ? 1.25 + 0.3 * Math.sin(w.t * 31) : 1);
    ivory.emissiveIntensity = burning ? 3.4 : 0.12;
    star.getWorldPosition(end);
    if (burning) {
      if (rand() < 0.8) air.spark(end, 6);
      fire.position.copy(end);
      fire.intensity = 50 + 20 * Math.sin(w.t * 37);
    } else fire.intensity = Math.max(0, fire.intensity * Math.exp(-dt * 6));
    if (flash > 0) {
      fire.position.copy(p);
      fire.intensity = 2600 * flash;
      flash = Math.max(0, flash - dt * 5);
    }
    air.tick(dt);
  });
  return {
    at: group.position,
    // seconds until it goes off, once the fuse is burning
    get left() {
      return !put && c > LANDS && c < BANG ? BANG - c : null;
    },
    light() {
      if (!put && c < DROP) c = DROP;
      else if (!put && c < SWELLS) c = SWELLS;
    },
    // out of the way while the board in the loop has a picture on it
    park(on, now) {
      if (on === parked) return;
      parked = on;
      group.visible = !on;
      if (on) {
        fire.intensity = 0;
        flash = 0;
      }
      if (now || on) put = on ? 1 : 0;
      if (!on) return void from.copy(home);
      if (c > BANG) (group.position.copy(home), (done = false));
      from.copy(put > 0 && put < 1 ? home : group.position);
      jam.on = false;
    },
    get parked() {
      return parked;
    },
    hit: (ray) => !parked && c < BANG && ray.distanceToPoint(group.position) < 1.6,
  };
}
