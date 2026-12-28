/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The painter's side: one town, one lake that mirrors it, one sun, and a picture of any of the ten views on request.
import * as T from './kit/three.min.js';
import { mesh } from './kit/geo.js';
import { air, gouache, ready } from './paint.js';
import { Shade } from './sun.js';
import { crowd } from './town/crowd.js';
import { town } from './town/town.js';
import { height } from './town/land.js';
import { plinth, trout } from './fish.js';
import { Cast } from './cast.js';
import { TWIN, VIEWS, aim, camera } from './views.js';

export const HOME = [-14, -101, 1.3];

export class Paintings {
  constructor(renderer) {
    this.renderer = renderer;
    this.scene = new T.Scene();
    ready();
    this.town = town();
    crowd(this.town);
    this.fish = trout();
    this.stone = mesh(plinth(), gouache());
    this.stone.position.set(HOME[0], height(HOME[0], HOME[1]), HOME[1]);
    this.cast = new Cast();
    // on the last card there is one in town as well
    this.twin = new T.Mesh(this.fish.geometry, this.fish.material);
    this.twin.castShadow = this.twin.receiveShadow = true;
    this.twin.position.set(TWIN[0], height(TWIN[0], TWIN[1]) + TWIN[2], TWIN[1]);
    this.twin.rotation.y = -Math.PI / 2;
    this.twin.visible = false;
    this.extra = new T.Group(); // what other parts of the page put into the town
    for (const m of [this.fish, this.twin]) this.town.detail.add(m);
    this.cast.group.traverse((m) => m.isMesh && this.town.detail.add(m, { least: 0.12 }));
    this.scene.add(this.town.group, this.fish, this.twin, this.stone, this.cast.group, this.extra);
    this.cam = camera();
    this.down = camera();
    this.down.layers.enable(1); // the sky is in the water too
    const compact = Math.min(innerWidth, innerHeight) < 600;
    this.near = VIEWS.map(() => null);
    this.full = new Map();
    this.closeSize = compact ? 1152 : 1536;
    this.smallSize = compact ? 512 : 704;
    this.far = new Shade(compact ? 1536 : 2048).aim([0, 0, 0], 330);
    this.mirrors = [new T.WebGLRenderTarget(8, 8), new T.WebGLRenderTarget(8, 8)]; // for the window, and for small pictures
    this.spot = HOME;
    this.busy = false; // whether shadows were painted for this frame: that is enough for one
    this.scene.updateMatrixWorld(true);
  }
  // where his eyes are
  get face() {
    const { x, y, z } = this.fish.position;
    return [x, y + 13, z];
  }
  // he stands here now. All shadows have to be painted again
  move(spot) {
    if (spot.join() === this.spot.join() && this.placed) return;
    this.spot = spot;
    this.placed = false;
    for (const s of [...this.near, ...this.full.values(), this.roam]) if (s) s.old = true;
  }
  // the last card is coming, or going
  ending(on) {
    if (this.twin.visible === on) return;
    this.twin.visible = on;
    this.placed = false;
    this.stale(1);
  }
  // something moved in picture k: its close shadows have to be painted again
  stale(k) {
    if (this.near[k]) this.near[k].old = true;
    if (this.full.has(k)) this.full.get(k).old = true;
  }
  // the next picture is for this eye, and so many dots high: nothing in it is finer than that
  see(eye, high, { flip = false } = {}) {
    const { town: t, cam } = this;
    t.detail.look(eye, high);
    const wide = eye === this.far.eye;
    t.see(eye, high, [cam.position, this.aimed], wide);
    t.floor.see(wide, flip);
  }
  // A letter and a postage stamp need much less shadow detail than the
  // view inside one. Two close maps follow the visitor up and down the card.
  shadow(k, small) {
    if (this.full.has(k)) return this.full.get(k);
    const { focus } = VIEWS[k];
    if (small)
      return (this.near[k] ??= Object.assign(new Shade(this.smallSize).aim(focus, focus[3]), { old: true }));
    let s;
    if (this.full.size < 2) s = new Shade(this.closeSize);
    else {
      const [old, spare] = this.full.entries().next().value;
      this.full.delete(old);
      s = spare;
    }
    s.aim(focus, focus[3]);
    s.old = true;
    this.full.set(k, s);
    return s;
  }
  // view k (or a view of somebody's own) as a picture of w by h in this target.
  // look(cam) may turn the eye first, and say what place it looks at. meet(cam) is told where the eye ended up.
  // patient: when all shadows were painted, that is enough for now. Gives back whether there is a picture
  draw(k, target, w, h, { look = null, push = null, meet = null, small = false, patient = false } = {}) {
    const { renderer, scene, cam, fish, town: t } = this,
      v = VIEWS[k] ?? k,
      shade = v.shade ?? k;
    aim(cam, v, w / h, push);
    const spot = (this.aimed = look?.(cam) ?? null);
    meet?.(cam);
    const stand = ([x, z, up]) => {
      fish.position.set(x, height(x, z) + up, z);
      fish.rotation.y = Math.atan2(cam.position.x - x, cam.position.z - z);
      fish.updateMatrixWorld(true);
    };
    stand(this.spot);
    this.cast.place(k, fish.position);
    scene.updateMatrixWorld();
    air.uEye.value.copy(cam.position);
    const wait = patient && !this.placed;
    if (!this.placed) {
      this.busy = true;
      this.see(this.far.eye, this.far.size);
      this.far.draw(renderer, scene);
      this.placed = true;
    }
    if (v.fish) stand(v.fish);
    let near;
    if (spot) {
      // through the telescope the close shadows travel with what it looks at
      near = this.roam ??= Object.assign(new Shade(1024), { old: true, at: spot.clone().addScalar(99) });
      if (near.at.distanceTo(spot) > 9) {
        near.aim([spot.x, spot.y, spot.z], 34).at.copy(spot);
        near.old = true;
      }
    } else near = this.shadow(shade, small);
    if (near.old) {
      this.busy = true;
      this.see(near.eye, near.size);
      near.draw(renderer, scene);
      near.old = false;
    }
    if (wait) return false;
    this.far.use('far');
    near.use('near');
    const pool = t.pool.paint.uniforms,
      a = Math.max(8, w >> 1),
      b = Math.max(8, h >> 1);
    const mirror = this.mirrors[small ? 1 : 0];
    if (t.pool.in(cam)) this.reflect(mirror, a, b);
    pool.tBack.value = mirror.texture;
    pool.uBack.value = 1;
    pool.uSize.value.set(w, h);
    this.see(cam, h);
    renderer.setRenderTarget(target);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    return true;
  }
  // the lake looks up: the same eye, as far under the water as it is above
  reflect(mirror, a, b) {
    const { renderer, scene, cam, down, town: t } = this;
    if (mirror.width !== a || mirror.height !== b) mirror.setSize(a, b);
    const d = cam.getWorldDirection(new T.Vector3());
    down.fov = cam.fov;
    down.projectionMatrix.copy(cam.projectionMatrix);
    down.position.set(cam.position.x, -cam.position.y, cam.position.z);
    down.lookAt(down.position.x + d.x, down.position.y - d.y, down.position.z + d.z);
    down.updateMatrixWorld();
    t.pool.visible = false;
    this.see(down, b, { flip: true });
    air.uFlip.value = 1;
    renderer.setRenderTarget(mirror);
    renderer.render(scene, down);
    t.pool.visible = true;
    air.uFlip.value = 0;
  }
}
