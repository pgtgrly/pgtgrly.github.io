/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two pictures for every frame: what lies in the cap, seen straight on, and then that picture seen down the mirrors. A little glow at the end.
import { GEMS } from './cap/stones.js';
import { SIDE } from './cap/bench.js';
import { jewel } from './cap/fill.js';
import { rot } from './cap/chamber.js';
import { pinned, still } from './page.js';
import { BAKED, BEAD, DOWN, GEM, LOOK, OIL, TUBE } from './gl/shaders.js';

export const programs = (g) => ({
  gem: g.make(GEM, true),
  bead: g.make(BEAD, true),
  baked: g.make(BAKED, true),
  oil: g.make(OIL),
  tube: g.make(TUBE),
  down: g.make(DOWN),
  look: g.make(LOOK),
});

const facets = GEMS.map((planes) => new Float32Array(planes.flat()));
export function drawing(w, P) {
  const { g, atlas } = w,
    { gl } = g,
    quick = g.soft && !pinned && !still;
  const common = () => ({
    uC: [...w.uE, Math.cos(w.phi), Math.sin(w.phi)],
    uE: w.uE,
    uLamp: [w.lamp * 1.3 + w.phi, 0, 0, 0],
    uKey: w.key.map((v, i) => v * (w.crew?.glow()[i] ?? 1)),
  });

  const KIND = {
    gem(o, base) {
      const u = g.use(P.gem),
        planes = GEMS[o.gem];
      g.set(u, { ...base, uCol: o.col, uIor: 1.72 });
      gl.uniform4fv(u.uP, facets[o.gem]);
      gl.uniform1i(u.uN, planes.length);
      gl.uniform1i(u.uDeep, quick ? 3 : 5);
      gl.uniformMatrix3fv(u.uR, false, o.m);
      g.bind(u, { tBack: w.half.t });
    },
    bead(o, base) {
      const u = g.use(P.bead);
      g.set(u, { ...base, uCol: o.col, uCol2: o.col2, uKind: o.bead });
      gl.uniformMatrix3fv(u.uR, false, o.m);
      g.bind(u, { tBack: w.half.t });
    },
    baked(o, base) {
      const u = g.use(P.baked),
        source = o.pic === 'app' ? w.enamel : atlas,
        lean = o.set === 'foil' ? 0.9 : o.home || o.pic === 'arrow' ? 0 : 0.42;
      g.set(u, {
        ...base,
        uUV: source === w.enamel ? [0, 0, 1, 1] : [...atlas.at[o.pic], 1 / SIDE, o.pic === 'mark' ? 2 : 1],
        uTurn: [Math.cos(-o.a), Math.sin(-o.a), Math.sin(o.tx || 0) * lean, Math.sin(o.ty || 0) * lean],
        uCol: o.col || [1, 1, 1],
        uHot: w.fuse > 0 && o.set === 'bomb' ? 0.7 + 0.5 * Math.sin(w.t * 47) : 0,
        uTall: o.stretch || 1,
        uFlip: o.flip || 1,
      });
      g.bind(u, { tA: source.shape, tB: source.coat, tBack: w.half.t });
    },
  };
  // one thing. k: how many points of the picture go to one of the page
  function thing(o, k) {
    if (o.kind === 'charm') {
      for (const p of w.crew.parts(o)) thing({ ...p, s: p.s * o.k }, k);
      return;
    }
    const tall = o.kind === 'baked' && o.stretch > 1 ? o.stretch : 1;
    if (o.s * tall < 0.6 || (o.kind === 'baked' && o.pic !== 'app' && !atlas.at[o.pic])) return;
    KIND[o.kind](o, {
      ...common(),
      uO: [o.x, o.y, o.s, 0],
      uPad: 1.42 * tall,
      uPx: 1 / (o.s * k),
      uLit: (o.layer === 0 && !o.home ? 0.72 : 1) * (o.lit || 1),
      uSeed: o.seed || 0,
      uT: w.t,
    });
    g.draw();
  }

  // the visitor's pointer, and the trail of stones after it
  function pointer(k) {
    const { trail, U } = w;
    trail.forEach((_, j) => {
      const i = trail.length - 1 - j,
        a = trail[i];
      if (!i) return;
      const m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      rot(m, Math.sin(a.age + i) * 0.5, Math.cos(a.age * 0.8 + i) * 0.5, a.age * 0.7 + i);
      thing(
        {
          kind: 'gem',
          gem: [0, 4, 2, 3][i % 4],
          col: jewel(i),
          x: a.x,
          y: a.y,
          s: (30 - i * 0.5) * U,
          m,
          seed: i,
        },
        k,
      );
    });
    if (trail[0])
      thing(
        { kind: 'baked', pic: 'arrow', x: trail[0].x + 10 * U, y: trail[0].y + 16 * U, s: 46 * U, a: 0 },
        k,
      );
  }
  const rank = (t) => (t.set === 'charm' ? 6 : (t.home ? 2 : 0) + (t.grab ? 7 : 0) + t.layer);

  function theCap(k) {
    const { cell, half } = w;
    g.onto(half);
    let u = g.use(P.down);
    g.set(u, { uPx: [1 / half.w, 1 / half.h] });
    g.bind(u, { tI: cell.t });
    g.draw();
    g.mips(half.t);
    g.onto(cell);
    u = g.use(P.oil);
    g.set(u, {
      ...common(),
      uOil: [w.t * 0.012, w.t * 0.007, w.phi * 0.9, 0],
      uCalm: calm(),
      uT: still ? 3 : w.t,
      uDpr: k,
    });
    g.draw();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (w.aim === 2) pointer(k);
    else
      for (const t of w.T.filter((o) => o.k > 0.03).sort((a, b) => rank(a) - rank(b) || a.seed - b.seed))
        thing(t, k);
    gl.disable(gl.BLEND);
    g.mips(cell.t);
  }
  const calm = () => w.calm.map((v, i) => (i > 1 && w.shown <= 0.5 ? 0 : v));

  function theMirrors(k, words) {
    const { view, M0 } = w,
      away = still ? 1 : 1 - w.rush * 0.6,
      walls = M0.walls.slice(0, 8);
    g.onto(view);
    const u = g.use(P.tube);
    g.set(u, {
      uR: [w.W, w.H],
      uE: w.uE,
      uMid: [w.mx, w.my],
      uH: 1500,
      uHole: w.hole,
      uCrack: w.crack,
      uT: w.t,
      uOpen: Math.max(w.open, 0),
      uSoft: 1 / w.dpr,
      uRound: M0.round * away,
      uText: words ? w.shown * (w.aim ? 0 : 1) : 0,
      uPage: w.aim === 1 ? 1 : 0,
      uPhi: [Math.cos(w.phi), Math.sin(w.phi)],
      uPg: w.sheet.at,
      uHit: [0, 0, 0, Math.log2(k / w.dpr)],
      uTx: w.print,
      uTexK: w.sheet.print?.k ?? 1,
    });
    const flat = new Float32Array(32);
    walls.forEach(([x, y, d], i) => flat.set([x, y, d * away, 0], i * 4));
    gl.uniform4fv(u.uW, flat);
    gl.uniform1i(u.uN, walls.length);
    g.bind(u, { tC: w.cell.t, tT: w.words.print, tP: w.sheet.print?.t ?? w.words.print });
    g.draw();
  }
  function theWindow() {
    const { view, glow, canvas } = w;
    g.onto(glow);
    let u = g.use(P.down);
    g.set(u, { uPx: [1 / glow.w, 1 / glow.h] });
    g.bind(u, { tI: view.t });
    g.draw();
    g.mips(glow.t);
    g.onto(null, canvas.width, canvas.height);
    u = g.use(P.look);
    g.set(u, {
      uR: [w.W, w.H],
      uMid: [w.mx, w.my],
      uT: w.t,
      uFlash: w.flash * w.flash * 2.4,
      uStill: still ? 1 : 0,
      uHole: w.hole,
      uCalm: calm(),
    });
    g.bind(u, { tI: view.t, tG: glow.t });
    g.draw();
  }

  return {
    render(words = true) {
      const k = w.cell.w / (2 * w.uE[0]);
      gl.disable(gl.BLEND);
      if (w.aim !== 1) theCap(k);
      theMirrors(k, words);
      theWindow();
    },
    // one thing on its own, as a small canvas for a button
    portrait(o, n = 88) {
      const into = g.target(n, n),
        kept = [w.uE, w.phi],
        raw = new Float32Array(n * n * 4),
        c = Object.assign(document.createElement('canvas'), { width: n, height: n }),
        x = c.getContext('2d'),
        d = x.createImageData(n, n);
      [w.uE, w.phi] = [[n / 2, n / 2], 0];
      g.onto(into);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      thing(o, 1);
      gl.disable(gl.BLEND);
      gl.readPixels(0, 0, n, n, gl.RGBA, gl.FLOAT, raw);
      [w.uE, w.phi] = kept;
      g.drop(into);
      const tone = (v) => ((v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14)) ** (1 / 2.2);
      for (let i = 0; i < n * n; i++) {
        const s = ((n - 1 - Math.floor(i / n)) * n + (i % n)) * 4,
          a = Math.max(1e-3, raw[s + 3]);
        for (let j = 0; j < 3; j++)
          d.data[i * 4 + j] = 255 * Math.min(1, tone(Math.max(0, raw[s + j] / a) * 1.2));
        d.data[i * 4 + 3] = raw[s + 3] * 255;
      }
      x.putImageData(d, 0, 0);
      return c;
    },
  };
}
export const FACING = [0.9, 0.2, -0.38, -0.1, 0.96, 0.26, 0.42, -0.2, 0.88];
