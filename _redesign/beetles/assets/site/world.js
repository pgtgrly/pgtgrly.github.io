/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { clip, ease, mix, max, min, hypot, sin, cos, abs, PI } from './paintbox.js';
import { level } from './stage/levels.js';
import { nameRows } from './words.js';
import { shop as shopOf } from './shop.js';
import { made as madeOf } from './made.js';
import { relief as reliefOf, LENGTH } from './shell.js';
import { lettered } from './letters.js';
import { field as fieldOf } from './field.js';
import { beetle } from './beetle.js';
import { at, on, turn, tilt, roll, scaled, moved, turned } from './forms.js';

const NAME = { wide: 5.4, high: 1.62, apart: 0.5, y: 5.6 }; // on the skin: how wide, how high a letter, and where its middle is
export function world(kit, held) {
  const { gl } = kit,
    full = level.now === 'full',
    shop = shopOf(kit, { film: false, shade: full ? 1536 : 640 }),
    made = madeOf(kit),
    P = shop.pictures,
    bake = reliefOf(kit, made.sheet),
    ground = fieldOf(kit);
  let big;
  const skies = [];
  const queue = [];
  const needed = [
    function* () { P.colours = made.colours(); yield; P.grain = made.grain(full ? 512 : 256); yield; P.veins = made.veins(full ? 1024 : 512, full ? 512 : 256); },
    function* () { skies[0] = yield* made.sky(0, full ? 256 : 128); },
    function* () { skies[4] = yield* made.sky(4, full ? 256 : 128); },
    function* () {
      const box = [0, NAME.y, 6.4, 5.4], w = full ? 1024 : 512, h = Math.round(w * box[3] / box[2]);
      const d = yield* lettered(nameRows, { w, h, box, wide: NAME.wide, high: NAME.high, apart: NAME.apart });
      const t = kit.texture(false, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, d);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      yield;
      P.relief = yield* bake(full ? 2048 : 1024, t, box);
      kit.drop({ t });
    },
    function* () { big = beetle(shop); },
  ]; // prettier-ignore
  P.field = ground.t;
  let view = {};
  function layout(s) {
    const { W, H } = s,
      tall = clip((1.3 - W / H) / 0.6),
      ly = mix(0.5, 0.74, tall);
    view = { lens: [(ly * W) / H, ly, 0.4], W, H, tall };
  }
  function draw(s) {
    const { lens, W, H, tall } = view,
      q = new URLSearchParams(location.search),
      num = (k, d) => (q.has(k) ? +q.get(k) : d),
      pitch = num('pitch', mix(0.62, 0.78, tall)),
      d = NAME.wide / (2 * lens[0] * mix(0.5, 0.86, tall)),
      v = s.frames[0].view,
      cy = (v.y + v.h * num('cy', 0.56)) / H,
      m = on(at(0, (1 - cy * 2) * lens[1] * d, -d), tilt(pitch), at(0, -3.15, -1.0));
    const sp = num('sp', 0.16);
    const lampAt = moved(m, [num('lx', -1.5), num('ly', 5.2), num('lz', -1.5)]);
    big.put(m, { open: num('open', 0), spread: num('spread', 0), unfold: num('unfold', 0), t: s.t, stand: 1 });
    ground.send();
    shop.send();
    const c = cos(sp), e = sin(sp);
    const light = {
      lens, dots: [gl.canvas.width, gl.canvas.height], blur: num('blur', 1),
      skyA: skies[0], skyB: skies[4], sky: [num('mix', 0), num('bright', 1), full ? 1 : 0, 0], turn: [1, 0, 0, 0, c, e, 0, -e, c],
      lampAt, lampHot: [3.2, 1.9, 0.85].map((v) => v * num('lamp', 2.2)), reach: [num('reach', 10), num('hz', 14), 16, 0.5],
      sunWay: turned(on(tilt(sp)), [-0.1, 0.14, -0.98]), sunHot: [1.6, 0.8, 0.5].map((v) => v * num('sun', 0.8)),
      haze: [0.12, 0.22, 0.32], whose: 1, name: [1, 1, 0, 0], mood: [num('ex', 1), 0.8, 0, 0], time: s.t,
    }; // prettier-ignore
    light.dim = shop.dimmed({ from: lampAt, to: moved(m, [0, 2, 2]), wide: 1.6 });
    shop.dark(light.dim);
    shop.draw(light, () => kit.onto(null));
  }
  return {
    size: layout,
    async ready() {
      await kit.ready();
      for (const n of needed) queue.push(n());
      while (queue.length) {
        const from = performance.now();
        while (queue.length && performance.now() - from < 12) if (queue[0].next().done) queue.shift();
        await new Promise((r) => setTimeout(r));
      }
      ground.all(+(new URLSearchParams(location.search).get('been') ?? 0));
    },
    async idle() {}, begin() {}, step() {}, jump() {}, draw, level() {}, press() {}, tap() {}, change() {},
  }; // prettier-ignore
}
