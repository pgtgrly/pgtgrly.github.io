/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A piece of intarsia. The picture governs every stitch, and the cast-off
// wool becomes the raised piping that keeps the edges from curling up.
import * as T from './kit/three.min.js';
import { smooth } from './kit/shape.js';
import { draw, loops } from './marks.js';
import { Knit, Strand } from './wool.js';

const CREAM = '#fff1bf';
const PALETTES = {
  attract: ['#b82242', '#f14534', '#302951'],
  orbit: ['#471867', '#733b9c', '#ffcf54'],
  pour: ['#093368', '#195aa6', '#65ead7'],
};
const colors = (app) => PALETTES[app.motion] ?? ['#682258', '#aa4e7b', '#f8e089'];
const DYES = {
  attract: ['#0083b6', '#13459c'],
  orbit: ['#ffab1d', '#ff500a'],
  pour: ['#35ecc2', '#05a2a6'],
};
const spread = 12.4;
const stitches = 35;
const loop = spread / stitches;

function ribbon() {
  const band = new Knit({ kind: 'knit', seg: 10, sides: 5, hairs: 4 });
  band.over(
    50,
    9,
    (i, j, o) => o.set((i - 24.5) * 0.45, 0.06 * Math.cos(i * 0.4), (4 - j) * 0.49),
    () => CREAM,
  );
  return band.done();
}

function intarsia(app) {
  const [dark, light, accent] = colors(app);
  const [edge, face, trim, thread, sand] = [dark, light, accent, CREAM, '#f3d896'].map((s) => new T.Color(s));
  const mask = document.createElement('canvas');
  mask.width = mask.height = stitches;
  const c = mask.getContext('2d', { willReadFrequently: true });
  draw(c, app, stitches / 2, stitches / 2, stitches);
  const m = c.getImageData(0, 0, stitches, stitches).data;
  mask.width = 0;
  const rise = (x, z) => 0.28 * Math.cos(x * 0.62) + 0.13 * Math.cos(z * 0.68);
  const K = new Knit({ kind: 'crochet', seg: 12, sides: 6, hairs: 6, loose: 0.52, cast: true });
  K.over(
    stitches,
    stitches,
    (i, j, o) => {
      const x = (i - (stitches - 1) / 2) * loop;
      const z = ((stitches - 1) / 2 - j) * loop;
      o.set(x, rise(x, z), z);
    },
    (i, j) => {
      if (m[4 * ((stitches - 1 - j) * stitches + i) + 3] < 105) return null;
      return j % 5 ? face : edge;
    },
  );
  const piece = K.done().g;
  // The cast-off is worked twice. The darker row is just visible at
  // the edge from above. The lighter row sits proud of the stitches.
  for (const outline of loops(app, 2)) {
    const n = outline.length;
    for (const [radius, h, tint] of [
      [0.22, -0.035, dark],
      [0.136, 0.155, CREAM],
    ]) {
      const hem = new Strand(n, radius, { kind: 'crochet', colour: () => tint });
      const pts = new Float32Array((n + 1) * 3);
      for (let i = 0; i <= n; i++) {
        const [x, y] = outline[i % n];
        pts.set([x * spread, h + rise(x * spread, -y * spread), -y * spread], i * 3);
      }
      hem.lay(pts);
      piece.add(hem.mesh);
    }
  }
  // The offcuts are knitted into a border on the blanket below.
  // Only the yarn changes. Recolour a single row of loops on the
  // loom, working alternate rows back to front just as Knit.over does.
  const stitch = (i, j) => {
    if (!j || j === 8) return edge;
    if (app.motion === 'attract') {
      if ((Math.abs(i - 24.5) - Math.abs(j - 4) - 0.5) % 6 === 0) return trim;
    } else if (app.motion === 'pour') {
      const wave = j - 4 - 1.6 * Math.sin(i * 0.55);
      if (Math.abs(wave) <= 0.8) return trim;
      if (Math.abs(wave - 1.2) < 0.65) return face;
    } else {
      const jewel = Math.abs(4 - j) + Math.abs(4.5 - ((i + 0.5) % 10));
      if (jewel === 3) return face;
      if (jewel < 3) return trim;
    }
    return (i + j) % 2 ? thread : sand;
  };
  const border = new Float32Array(50 * 9 * 3);
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 50; i++) {
      stitch(j & 1 ? 49 - i : i, j).toArray(border, (50 * j + i) * 3);
    }
  const swapInk = (DYES[app.motion] ?? ['#ff8c25', '#ea431e']).map((s) => new T.Color(s));
  return { piece, K, border, swapInk };
}

export class Pattern {
  constructor(scene) {
    this.scene = scene;
    this.cache = new Map();
  }
  set(app, still) {
    if (this.current) this.scene.remove(this.current.piece, this.band.g);
    this.current = null;
    if (!app) return;
    if (!this.cache.has(app)) {
      if (this.cache.size >= 3) {
        const old = this.cache.keys().next().value;
        const { piece, K } = this.cache.get(old);
        // Strand and shadow meshes share their material with the blanket.
        piece.traverse((o) => o.geometry?.dispose());
        K.mesh.material.dispose();
        K.fuzz?.material.dispose();
        K.shade?.customDepthMaterial?.dispose();
        this.cache.delete(old);
      }
      this.cache.set(app, intarsia(app));
    }
    this.current = this.cache.get(app);
    this.band ??= ribbon();
    const yarn = this.band.A.aC;
    yarn.array.set(this.current.border);
    yarn.needsUpdate = true;
    this.scene.add(this.current.piece, this.band.g);
    this.motion = app.motion;
    this.age = still ? 1 : 0;
  }
  dye(still) {
    const { K, swapInk } = this.current;
    this.current.swap = !this.current.swap;
    const cloth = K.A.aC;
    if (this.current.swap) {
      for (let i = 0; i < K.n; i++) swapInk[i % 2].toArray(cloth.array, i * 3);
    } else cloth.array.set(K.C);
    cloth.needsUpdate = true;
    if (!still) this.age = 0;
  }
  lay(dt, still, bomb, tiles, tall) {
    const { piece, K } = this.current;
    const band = this.band;
    const age = (this.age += still ? 0 : dt);
    const t = still ? 0 : age;
    const s = bomb.s;
    const pulse = smooth(0, 0.68, age);
    const bounce = Math.sin(pulse * Math.PI);
    const pour = this.motion === 'pour';
    const magnets = this.motion === 'attract';
    const arcs = this.motion === 'orbit';
    const wave = still ? 0 : Math.sin(t * 3.2);
    piece.position.copy(bomb.home);
    piece.position.y += (0.82 + bounce * 1.24) * s;
    piece.position.z -= s * (1.45 + (pour ? 0.56 * wave : 0));
    piece.rotation.y = bounce * 0.29 + (arcs ? 0.17 * wave : 0);
    // A wide blanket has the ball of yarn to the left and Botch to
    // the right. Keep the cast-off clear even as the poles spread.
    const fit = s * (tall ? 1 : 0.827);
    if (!tall) piece.position.x += 0.24 * s;
    piece.scale.set(fit * (1 + (magnets ? 0.064 * wave : 0)), fit, fit * 1.16);
    K.N.value = K.n * (0.21 + 0.82 * pulse);
    if (tiles.length) {
      const a = tiles[0],
        b = tiles.at(-1);
      const k = a.s;
      band.g.position.copy(a.home).lerp(b.home, 0.5);
      band.g.position.y += 0.4 * k;
      band.g.scale.setScalar(k);
      band.N.value = band.n * (0.04 + 1.02 * smooth(0.15, 0.86, age));
    } else band.g.visible = false;
  }
}
