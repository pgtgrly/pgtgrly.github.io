// © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
// The one light, for real. The picture is painted flat on two sheets, the far one and the near one. This holds a light
// between them: what is on the near sheet stands in its way, so it casts shadows, catches colour on the side that faces
// the light, and lets rays through where there are gaps. What burns by itself is painted on a third, small sheet.
//
// Shadows: the near sheet is unrolled around the light (angle across, distance down), and everything between the light
// and a place is added up, by adding each half to the next, eight times over. Then one look tells how much gets through.
import { linked, prepared } from './linking.js';
import { lowPower, paced } from './surface.js';
import { VERTEX, ADD, BLUR, COPY, FINAL, UNROLL } from './shaders.js';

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
  const card = gl.getExtension('WEBGL_debug_renderer_info');
  const basic = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
  // A narrower roll and one fewer pass for a smaller lamp. The
  // optical depth of each ray still sums to one over its full reach.
  const lean = basic || lowPower,
    passes = lean ? 7 : 8,
    steps = 2 ** passes,
    angles = lean ? 768 : 1536;
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  /* ---- programs ---- */
  function program(source, vertex = VERTEX) {
    const p = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, source],
    ]) {
      const s = gl.createShader(kind);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.bindAttribLocation(p, 0, 'at');
    gl.linkProgram(p);
    const where = {};
    linked(gl, p, () => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(p) || 'no program');
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
        const { name, size, type } = gl.getActiveUniform(p, i);
        where[name.replace('[0]', '')] = { at: gl.getUniformLocation(p, name), size, type };
      }
    });
    return { p, where };
  }
  const how = {
    [gl.FLOAT]: 'uniform1fv',
    [gl.FLOAT_VEC2]: 'uniform2fv',
    [gl.FLOAT_VEC3]: 'uniform3fv',
    [gl.FLOAT_VEC4]: 'uniform4fv',
  };
  function use({ p, where }, values) {
    gl.useProgram(p);
    let unit = 0;
    for (const [name, v] of Object.entries(values)) {
      const u = where[name];
      if (!u) continue;
      if (v instanceof WebGLTexture) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, v);
        gl.uniform1i(u.at, unit++);
      } else gl[how[u.type]](u.at, typeof v === 'number' ? [v] : v);
    }
  }
  const P = Object.fromEntries(
    Object.entries({ COPY, UNROLL, ADD, BLUR, FINAL }).map(([k, source]) => [k, program(source)]),
  );

  await prepared(gl);

  /* ---- sheets ---- */
  function sheet(round = false) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function target(w, h, round, reuse) {
    if (reuse && reuse.w === w && reuse.h === h) return reuse;
    const t = reuse?.t ?? sheet(round);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    if (reuse) return Object.assign(reuse, { w, h });
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  }
  const free = (q) => q && (gl.deleteTexture(q.t), gl.deleteFramebuffer(q.f));
  function onto(q, w = q?.w, h = q?.h) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, q?.f ?? null);
    gl.viewport(0, 0, w, h);
  }
  const fill = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  const [far, near, burn] = [sheet(), sheet(), sheet()],
    rolls = [target(angles, steps, true), target(angles, steps, true)];
  let W = 1,
    H = 1,
    small = null,
    soft = [];
  const sizes = new Map();
  function lay(t, picture) {
    const size = `${picture.width} ${picture.height}`,
      what = [gl.RGBA, gl.UNSIGNED_BYTE, picture];
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (sizes.get(t) === size) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ...what);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ...what);
    sizes.set(t, size);
  }

  return {
    basic,
    pace: (draw) => paced(gl, draw),
    size(w, h) {
      if (W === w && H === h && small) return;
      W = w;
      H = h;
      small = target(Math.ceil(w / FEW), Math.ceil(h / FEW), false, small);
      soft = [8, 16, 32, 64].map((n, i) =>
        [0, 1].map((j) => target(Math.ceil(w / n) + 1, Math.ceil(h / n) + 1, false, soft[i]?.[j])),
      );
    },
    putAway() {
      if (gl.isContextLost()) return;
      gl.useProgram(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      free(small);
      soft.flat().forEach(free);
      rolls.forEach(free);
      for (const t of [far, near, burn]) gl.deleteTexture(t);
      gl.deleteBuffer(quad);
      for (const { p } of Object.values(P)) gl.deleteProgram(p);
    },
    // `mood` is how the light is in this place, see LIT in moods.js
    draw({ back, front, glow }, s, mood) {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.activeTexture(gl.TEXTURE0);
      lay(far, back);
      lay(near, front);
      lay(burn, glow);
      gl.disable(gl.BLEND);
      const size = [W, H],
        lights = [s.lamp, s.hearth, s.flash].map((l) => l ?? [W / 2, H / 2, 0]),
        spot = lights.map(([x, y]) => [x, H - y]).flat(),
        reach = Math.hypot(W, H);
      // what stands in the way, small
      onto(small);
      use(P.COPY, { picture: near, pixel: [1 / W, 1 / H] });
      fill();
      // unrolled around all three lights
      onto(rolls[0]);
      use(P.UNROLL, {
        picture: small.t,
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
        use(P.ADD, { picture: rolls[i % 2].t, hop: 2 ** i / steps });
        fill();
      }
      // what burns, spread out over its surroundings: smaller and smaller, and back up
      let from = burn;
      for (const [a, b] of soft) {
        onto(a);
        use(P.BLUR, { picture: from, pixel: [1 / a.w, 0], more: 0, wide: from });
        fill();
        onto(b);
        use(P.BLUR, { picture: a.t, pixel: [0, 1 / b.h], more: 0, wide: from });
        fill();
        from = b.t;
      }
      for (let i = soft.length - 1; i-- > 0;) {
        const [a, b] = soft[i];
        onto(a);
        use(P.BLUR, { picture: b.t, pixel: [0.5 / a.w, 0.5 / a.h], more: 0.85, wide: from });
        fill();
        from = a.t;
      }
      onto(null, canvas.width, canvas.height);
      use(P.FINAL, {
        back: far,
        front: near,
        burn,
        bloom: from,
        way: rolls[passes % 2].t,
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
        time: s.time,
      });
      fill();
    },
  };
}
