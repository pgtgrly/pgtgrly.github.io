/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one light, for real. The picture is painted flat on two sheets, the far one and the near one. This holds a light
// between them: what is on the near sheet stands in its way, so it casts shadows, catches colour on the side that faces
// the light, and lets rays through where there are gaps. What burns by itself is painted on a third, small sheet.
//
// Shadows: the near sheet is unrolled around the light (angle across, distance down), and everything between the light
// and a place is added up, by adding each half to the next, eight times over. Then one look tells how much gets through.
//
//   const l = await lamp(canvas);             three lights, about 20 small passes for a picture. null without a graphics card
//   l.size(W, H);                             the window, in px
//   l.draw({ back, front, glow }, s, mood);   the three sheets: canvases that are sent each time, or targets of card.js
//
// `s` says where the lights are: s.lamp, s.hearth and s.flash are [x, y, how strong, how wide it is itself] or null, s.rush
// is [x, y, how much] of a fall, s.e the size of the window's things and s.time the time. `mood` has the numbers of a place:
// dim (what is left without light), light (its colour), far, haze, glow, rim and thick.
//
// That is for the full level. A weak phone has lantern.js for what moves, and may use bench() to light a picture once that
// stays as it is: draw(…, into) with a target.
import { lowPower, paced } from '../surface.js';
import { card } from './card.js';
import { ADD, BLUR, COPY, FINAL, SOFTEN, UNROLL } from './shaders.js';

const FEW = 3; // the picture that light is stopped in is this many times smaller than the window
export const GLOW = 4; // and the one with what burns by itself

export async function lamp(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: lowPower ? 'low-power' : 'high-performance',
    failIfMajorPerformanceCaveat: true, // a processor that plays at being a graphics card is too slow for this
  });
  if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const basic = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
  const kit = card(gl),
    // a narrower roll and one fewer pass for a smaller lamp. The optical depth of each ray still sums to one over its full reach
    light = bench(kit, basic || lowPower ? { passes: 7, angles: 768 } : {});
  await kit.ready();
  return {
    ...light,
    basic,
    pace: (draw) => paced(gl, draw),
    putAway() {
      light.putAway();
      kit.putAway();
    },
  };
}

export function bench(kit, { passes = 8, angles = 1536 } = {}) {
  const { gl, use, onto, fill } = kit,
    steps = 2 ** passes;
  const [copy, unroll, add, soften, blur, final] = [COPY, UNROLL, ADD, SOFTEN, BLUR, FINAL].map((text) =>
    kit.program(text),
  );
  let own, rolls; // made when the first picture is lit
  let W = 1,
    H = 1,
    small = null,
    form = [],
    soft = [];
  const sizes = new Map();
  // a canvas is sent to the card each time, a target is there already
  function lay(i, picture) {
    if (picture.t) return picture.t;
    const t = own[i],
      size = `${picture.width} ${picture.height}`,
      what = [gl.RGBA, gl.UNSIGNED_BYTE, picture];
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (sizes.get(t) === size) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ...what);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ...what);
    sizes.set(t, size);
    return t;
  }

  return {
    size(w, h) {
      if (W === w && H === h && small) return;
      W = w;
      H = h;
      small = kit.target(Math.ceil(w / FEW), Math.ceil(h / FEW), { reuse: small });
      form = [0, 1].map((i) => kit.target(Math.ceil(w / 6) + 1, Math.ceil(h / 6) + 1, { reuse: form[i] }));
      soft = [8, 16, 32, 64].map((n, i) =>
        [0, 1].map((j) => kit.target(Math.ceil(w / n) + 1, Math.ceil(h / n) + 1, { reuse: soft[i]?.[j] })),
      );
    },
    putAway() {
      if (gl.isContextLost()) return;
      for (const q of [small, ...form, ...soft.flat(), ...(rolls ?? [])]) kit.drop(q);
      for (const t of own ?? []) gl.deleteTexture(t);
      [small, form, soft, own, rolls] = [null, [], [], null, null];
      sizes.clear();
    },
    draw({ back, front, glow }, s, mood, into = null) {
      own ??= [kit.texture(), kit.texture(), kit.texture()];
      rolls ??= [kit.target(angles, steps, { round: true }), kit.target(angles, steps, { round: true })];
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.activeTexture(gl.TEXTURE0);
      const [far, near, burn] = [back, front, glow].map((picture, i) => lay(i, picture));
      gl.disable(gl.BLEND);
      const size = [W, H],
        lights = [s.lamp, s.hearth, s.flash].map((l) => l ?? [W / 2, H / 2, 0]),
        spot = lights.map(([x, y]) => [x, H - y]).flat(),
        reach = Math.hypot(W, H);
      // what stands in the way, small
      onto(small);
      use(copy, { picture: near, pixel: [1 / W, 1 / H] });
      fill();
      // unrolled around all three lights
      onto(rolls[0]);
      use(unroll, {
        picture: small,
        size,
        spot,
        reach,
        thick: mood.thick * s.e,
        slice: 1 / steps,
        bare: lights.map((l) => l[3] ?? 0),
      });
      fill();
      for (let i = 0; i < passes; i++) {
        onto(rolls[1 - (i % 2)]);
        use(add, { picture: rolls[i % 2], hop: 2 ** i / steps });
        fill();
      }
      onto(rolls[1 - (passes % 2)]);
      use(soften, { picture: rolls[passes % 2], wide: mood.soft ?? 0.012 });
      fill();
      // how far inside a thing each place is, softly: that gives things a body
      onto(form[0]);
      use(blur, { picture: small, pixel: [1.5 / form[0].w, 0], more: 0, wide: small });
      fill();
      onto(form[1]);
      use(blur, { picture: form[0], pixel: [0, 1.5 / form[0].h], more: 0, wide: small });
      fill();
      // what burns, spread out over its surroundings: smaller and smaller, and back up
      let from = burn;
      for (const [a, b] of soft) {
        onto(a);
        use(blur, { picture: from, pixel: [1 / a.w, 0], more: 0, wide: from });
        fill();
        onto(b);
        use(blur, { picture: a, pixel: [0, 1 / b.h], more: 0, wide: from });
        fill();
        from = b.t;
      }
      for (let i = soft.length - 1; i-- > 0;) {
        const [a, b] = soft[i];
        onto(a);
        use(blur, { picture: b, pixel: [0.5 / a.w, 0.5 / a.h], more: 0.85, wide: from });
        fill();
        from = a.t;
      }
      onto(into);
      use(final, {
        back: far,
        front: near,
        burn,
        bloom: from,
        way: rolls[1 - (passes % 2)],
        form: form[1],
        pixel: [1 / form[1].w, 1 / form[1].h],
        shade: mood.shade ?? 1,
        body: mood.body ?? 2.6,
        rich: mood.rich ?? 1.1,
        size,
        spot,
        reach,
        power: lights.map((l) => l[2]),
        dim: mood.dim,
        light: mood.light,
        far: mood.far * reach,
        haze: mood.haze,
        glow: mood.glow,
        rim: mood.rim * s.e,
        rush: s.rush ?? [0.5, 0.5, 0],
      });
      fill();
    },
  };
}
