/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What talks to the graphics card. Things are built once and then only put somewhere, as often as somebody likes:
//
//   const thing = shop.build(gather().put(…));      once, and shop.finish() makes them
//   shop.put(thing, place, [left, glow, hue, dead]);       in each picture. All that are the same go out in one draw
//   shop.dark(from, to, …);  shop.draw(light);             the shadows, then the picture
//
// A thing has a kind: 'solid', 'back' (the big one's cases), 'leaf'. Wings and small lights have calls of their own.
import * as L from './light.js';
import { BYTES } from './forms.js';
import { max, min, hypot } from './paintbox.js';

const MOST = 1600, // things in one picture
  MOTES = 900;
const flag = (text, ...names) => text.replace('precision highp float;', 'precision highp float;\n' + names.map((n) => `#define ${n}\n`).join('')); // prettier-ignore

export function shop(kit, { film, shade }) {
  const { gl } = kit,
    look = (text, ...more) => (film ? flag(text, 'FILM', ...more) : more.length ? flag(text, ...more) : text);
  const programs = {
    solid: kit.program(look(L.SOLID), L.VERTEX, L.PLACES),
    back: kit.program(look(L.BACK, 'RELIEF'), flag(L.VERTEX, 'RELIEF'), L.PLACES),
    leaf: kit.program(look(L.LEAF), L.VERTEX, L.PLACES),
    wing: kit.program(look(L.WING), L.WING_VERTEX, L.WING_PLACES),
    mote: kit.program(look(L.MOTE), L.MOTE_VERTEX, L.MOTE_PLACES),
    dim: kit.program(L.DIM, L.DIM_VERTEX, L.PLACES),
    behind: kit.program(look(L.BEHIND)),
  };
  const how = { [gl.FLOAT]: 'uniform1fv', [gl.FLOAT_VEC2]: 'uniform2fv', [gl.FLOAT_VEC3]: 'uniform3fv', [gl.FLOAT_VEC4]: 'uniform4fv' }; // prettier-ignore
  function use({ p, where }, values) {
    gl.useProgram(p);
    let unit = 0;
    for (const name in where) {
      const u = where[name],
        v = values[name];
      if (u.type in how) {
        if (v !== undefined) gl[how[u.type]](u.at, typeof v === 'number' ? [v] : v);
        continue;
      }
      // every picture gets a unit of its own, also one that isn't there: two kinds in one unit are an error
      gl.activeTexture(gl.TEXTURE0 + unit);
      const kind = u.type === gl.SAMPLER_CUBE ? gl.TEXTURE_CUBE_MAP : gl.TEXTURE_2D;
      gl.bindTexture(kind, v?.t ?? v ?? null);
      gl.uniform1i(u.at, unit++);
    }
  }

  /* ---- things ---- */
  const places = gl.createBuffer(),
    own = new Float32Array(MOST * 16),
    things = [];
  gl.bindBuffer(gl.ARRAY_BUFFER, places);
  gl.bufferData(gl.ARRAY_BUFFER, own.byteLength, gl.DYNAMIC_DRAW);
  function points(first) {
    gl.bindBuffer(gl.ARRAY_BUFFER, places);
    for (let i = 0; i < 4; i++) gl.vertexAttribPointer(first + i, 4, gl.FLOAT, false, 64, i * 16);
  }
  function move(first, from) {
    for (let i = 0; i < 4; i++) gl.vertexAttribPointer(first + i, 4, gl.FLOAT, false, 64, from * 64 + i * 16);
  }
  // `form` is only made later, by finish(), one after the other: until then nobody sees the thing
  const waiting = [];
  function build(form, { kind = 'solid', dim = true, both = false, after = false } = {}) {
    // `after`: it can be seen through, so it comes after what can't
    const thing = { box: null, n: 0, type: 0, kind, dim, both, after, list: [], from: 0, many: 0 };
    things.push(thing);
    waiting.push([thing, form]);
    return thing;
  }
  function fill(thing, { data, index }) {
    const box = gl.createVertexArray(),
      [a, b] = [gl.createBuffer(), gl.createBuffer()];
    gl.bindVertexArray(box);
    gl.bindBuffer(gl.ARRAY_BUFFER, a);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    [
      [3, gl.FLOAT, false, 0],
      [3, gl.BYTE, true, 12],
      [4, gl.UNSIGNED_BYTE, true, 16],
      [4, gl.UNSIGNED_BYTE, true, 20],
      [2, gl.FLOAT, false, 24],
    ].forEach(([n, type, whole, at], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, type, whole, BYTES, at);
    });
    points(5);
    for (let i = 5; i < 9; i++) (gl.enableVertexAttribArray(i), gl.vertexAttribDivisor(i, 1));
    gl.bindVertexArray(null);
    thing.box = box;
    thing.n = index.length;
    thing.type = index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  }
  const PLAIN = [1, 0, 0, 0];
  const put = (thing, m, how = PLAIN) => {
    if (how[0] <= 0.002 || !thing.n) return;
    thing.list.push(m, how);
  };

  /* ---- wings ---- */
  const wing = (() => {
    const nu = 26,
      nv = film ? 14 : 8,
      p = [],
      f = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(i / nu, j / nv);
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i,
          b = a + nu + 1;
        f.push(a, a + 1, b, a + 1, b + 1, b);
      }
    const box = gl.createVertexArray();
    gl.bindVertexArray(box);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(p), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(f), gl.STATIC_DRAW);
    points(1);
    for (let i = 1; i < 5; i++) (gl.enableVertexAttribArray(i), gl.vertexAttribDivisor(i, 1));
    gl.bindVertexArray(null);
    return { box, n: f.length, list: [], from: 0 };
  })();

  /* ---- small lights ---- */
  const motes = (() => {
    const data = new Float32Array(MOTES * 8),
      box = gl.createVertexArray(),
      buffer = gl.createBuffer();
    gl.bindVertexArray(box);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    for (const i of [1, 2]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    return { data, box, buffer, n: 0 };
  })();
  function mote(x, y, z, size, [r, g, b], k = 1, kind = 0) {
    if (motes.n >= MOTES || k <= 0.003) return;
    motes.data.set([x, y, z, size, r * k, g * k, b * k, kind], motes.n++ * 8);
  }

  /* ---- what the light can't reach ---- */
  const depth = kit.texture(false, gl.LINEAR);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, shade, shade);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const shadow = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadow);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const s = {
    use,
    build,
    *finish() {
      while (waiting.length) {
        const [thing, form] = waiting.shift();
        fill(thing, yield* form.done());
        yield;
      }
    },
    put,
    mote,
    pictures: {}, // grain, colours, veins, relief, field, pictures: set when they are made
    // a wing at its shoulder: unfolded, spread, the beat, how much of it is there
    wing: (m, how) => how[3] > 0.003 && wing.list.push(m, how),
    // everything that was put somewhere goes to the card at once
    send() {
      let n = 0;
      for (const t of [...things, wing]) {
        t.from = n;
        t.many = t.list.length / 2;
        for (let i = 0; i < t.list.length && n < MOST; i += 2, n++) {
          own.set(t.list[i], n * 16);
          own.set(t.list[i + 1], n * 16 + 12);
        }
        t.many = min(t.many, max(0, n - t.from));
        t.list.length = 0;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, places);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, own, 0, n * 16);
      gl.bindBuffer(gl.ARRAY_BUFFER, motes.buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, motes.data, 0, motes.n * 8);
    },
    // the picture from the light: rows for a point light (as wide as `wide` at 1 away) or for the sun
    dimmed({ from, to, wide, sun }) {
      const f = to.map((v, i) => v - from[i]),
        l = hypot(...f),
        front = f.map((v) => v / l),
        side = Math.abs(front[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
      let x = [front[1] * side[2] - front[2] * side[1], front[2] * side[0] - front[0] * side[2], front[0] * side[1] - front[1] * side[0]]; // prettier-ignore
      const k = hypot(...x);
      x = x.map((v) => v / k);
      const y = [x[1] * front[2] - x[2] * front[1], x[2] * front[0] - x[0] * front[2], x[0] * front[1] - x[1] * front[0]]; // prettier-ignore
      const row = (a, m, plus = 0) => [a[0] * m, a[1] * m, a[2] * m, -(a[0] * from[0] + a[1] * from[1] + a[2] * from[2]) * m + plus]; // prettier-ignore
      if (sun) return [row(x, 1 / wide), row(y, 1 / wide), row(front, 1 / l, -1), [0, 0, 0, 1]].flat();
      const near = 0.5,
        far = l * 2.4;
      return [row(x, 1 / wide), row(y, 1 / wide), row(front, (far + near) / (far - near), (-2 * far * near) / (far - near)), row(front, 1)].flat(); // prettier-ignore
    },
    dark(dim) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadow);
      gl.viewport(0, 0, shade, shade);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      if (!dim) return;
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(2.5, 4);
      use(programs.dim, { dim });
      for (const t of things) if (t.many && t.dim) draw(t);
      gl.disable(gl.POLYGON_OFFSET_FILL);
    },
    // everything that was put somewhere since the last time
    draw(light, onto) {
      const p = s.pictures,
        all = { ...light, ...p, dark: depth };
      onto();
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.depthFunc(gl.LEQUAL);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE);
      for (const kind of ['back', 'solid', 'leaf']) {
        let ready = false;
        for (const t of things) {
          if (t.kind !== kind || !t.many || t.after) continue;
          if (!ready) (use(programs[kind], all), (ready = true));
          (t.both ? gl.disable : gl.enable).call(gl, gl.CULL_FACE);
          draw(t);
        }
      }
      gl.disable(gl.CULL_FACE);
      // the garden behind, only where nothing stands before it
      gl.depthRange(1, 1);
      use(programs.behind, all);
      kit.fill();
      gl.depthRange(0, 1);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const kind of ['solid', 'leaf']) {
        let ready = false;
        for (const t of things) {
          if (t.kind !== kind || !t.many || !t.after) continue;
          if (!ready) (use(programs[kind], all), (ready = true));
          draw(t);
        }
      }
      if (wing.many) {
        use(programs.wing, all);
        gl.bindVertexArray(wing.box);
        gl.bindBuffer(gl.ARRAY_BUFFER, places);
        move(1, wing.from);
        gl.drawElementsInstanced(gl.TRIANGLES, wing.n, gl.UNSIGNED_SHORT, 0, wing.many);
        if (film) {
          // glass is as far away as it is, not as far as what is seen through it
          gl.colorMask(false, false, false, false);
          gl.depthMask(true);
          gl.drawElementsInstanced(gl.TRIANGLES, wing.n, gl.UNSIGNED_SHORT, 0, wing.many);
          gl.depthMask(false);
          gl.colorMask(true, true, true, true);
        }
      }
      if (motes.n) {
        use(programs.mote, all);
        gl.bindVertexArray(motes.box);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, motes.n);
        motes.n = 0;
      }
      gl.bindVertexArray(null);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    },
  };
  function draw(t) {
    gl.bindVertexArray(t.box);
    gl.bindBuffer(gl.ARRAY_BUFFER, places);
    move(5, t.from);
    gl.drawElementsInstanced(gl.TRIANGLES, t.n, t.type, 0, t.many);
  }
  return s;
}
