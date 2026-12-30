/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draws everything that is solid, and the people. One shader for gold, velvet, wood, iron, skin and painted boards: what a
// corner is made of comes with it. People have the same light, but their own way to bend.
//
//   const S = solid(kit, tiles, { fine });
//   const hall = S.still(shapes);                 stands where it is
//   const hats = S.many(shapes, 200);             hats.set(i, matrix, [r, g, b, glow]) and hats.n = how many
//   const folk = S.people(shapes, 200);           folk.data holds 32 numbers for each one: people.js
//   S.light({ eye, rows, … });                    for everything that comes after it
//   S.draw(hall);
import { SIZE } from './mesh.js';
import { LAMP, give } from './glsl.js';

const PLACES = [
  'at',
  'lean',
  'tint',
  'stuff',
  'uv',
  'more',
  'm0',
  'm1',
  'm2',
  'dye',
  'h0',
  'h1',
  'h2',
  'arms',
  'who',
];
export const DYES = 48;

const vertex = (who, weak) => `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
${weak ? '#define WEAK' : ''}
${who ? '#define WHO' : ''}
layout(location = 0) in vec3 at;
layout(location = 1) in vec4 lean;
layout(location = 2) in vec4 tint;
layout(location = 3) in vec4 stuff;
layout(location = 4) in vec3 uv;
layout(location = 5) in vec4 more;
layout(location = 6) in vec4 m0;
layout(location = 7) in vec4 m1;
layout(location = 8) in vec4 m2;
#ifdef WHO
layout(location = 10) in vec4 h0;
layout(location = 11) in vec4 h1;
layout(location = 12) in vec4 h2;
layout(location = 13) in vec4 arms;
layout(location = 14) in vec4 who;
uniform vec3 dyes[${DYES}];
#else
layout(location = 9) in vec4 dye;
#endif
uniform vec4 rows[4];
uniform vec3 eye;
${LAMP}
out vec3 P, N, tone, wet;
out vec4 kind; // gloss, metal, soft, glow
out vec4 where; // place on the tile, which tile, bump
out vec4 air; // the smoke in front of it, and how open it lies
flat out float cut;
void main() {
  vec3 p = at, n = lean.xyz;
  vec3 c = tint.rgb;
  float glow = stuff.w;
#ifdef WHO
  float part = more.z * 255.0 + 0.5, role = more.w * 255.0 + 0.5;
  vec4 a0 = m0, a1 = m1, a2 = m2;
  if (part > 2.0) {
    // an arm: up by arms.x or arms.y, and bent at the elbow
    float side = part > 4.0 ? 1.0 : -1.0, up = side > 0.0 ? arms.y : arms.x;
    float fore = part > 5.0 || (part > 3.0 && part < 4.0) ? 1.0 : 0.0;
    vec3 elbow = vec3(0.0, -0.27, 0.0);
    float b = fore * (1.25 - 0.95 * up);
    vec3 q = p - elbow * fore;
    q = vec3(q.x, q.y * cos(b) - q.z * sin(b), q.y * sin(b) + q.z * cos(b));
    n = vec3(n.x, n.y * cos(b) - n.z * sin(b), n.y * sin(b) + n.z * cos(b));
    p = q + elbow * fore;
    float a = 0.55 + up * 2.35;
    p = vec3(p.x, p.y * cos(a) - p.z * sin(a), p.y * sin(a) + p.z * cos(a));
    n = vec3(n.x, n.y * cos(a) - n.z * sin(a), n.y * sin(a) + n.z * cos(a));
    float o = side * (0.1 - 0.42 * up + arms.z * 0.3);
    p = vec3(p.x * cos(o) - p.y * sin(o), p.x * sin(o) + p.y * cos(o), p.z);
    n = vec3(n.x * cos(o) - n.y * sin(o), n.x * sin(o) + n.y * cos(o), n.z);
    p += vec3(side * 0.215, 0.5, 0.0);
  } else if (part > 1.0) { a0 = h0; a1 = h1; a2 = h2; }
  c = role < 1.0 ? c : dyes[int(role < 2.0 ? who.x : role < 3.0 ? who.y : role < 4.0 ? who.z : who.x)];
  c *= tint.rgb;
  vec4 q4 = vec4(p, 1.0);
  P = vec3(dot(a0, q4), dot(a1, q4), dot(a2, q4));
  N = normalize(vec3(dot(a0.xyz, n), dot(a1.xyz, n), dot(a2.xyz, n)));
  where = vec4(uv.xy, more.x * 255.0, lean.w);
  // his own face
  if (more.x > 0.0) where.xy = (vec2(mod(floor(who.w), 4.0), floor(floor(who.w) / 4.0)) + clamp(uv.xy, 0.02, 0.98)) / 4.0;
  if (more.x > 0.0) where.z += arms.w;
#else
  vec4 q4 = vec4(p, 1.0);
  P = vec3(dot(m0, q4), dot(m1, q4), dot(m2, q4));
  N = normalize(vec3(dot(m0.xyz, n), dot(m1.xyz, n), dot(m2.xyz, n)));
  c *= dye.rgb;
  glow *= dye.a;
  where = vec4(uv.xy, more.x * 255.0, lean.w);
#endif
  tone = c * c;
  kind = vec4(stuff.xyz, glow);
  cut = more.y;
  vec4 w = vec4(P, 1.0);
  gl_Position = vec4(dot(rows[0], w), dot(rows[1], w), dot(rows[2], w), dot(rows[3], w));
  // the smoke of the hall, lit by what is played
  vec3 to = P - eye;
  float far1 = length(to), thick = 1.0 - exp(-far1 * haze.x);
  vec2 seen = clamp(onLamp(P), -0.9, 0.9) * 0.5 + 0.5;
  vec3 smoke = played(seen, lampK.z + 5.0) * haze.y + above * haze.z;
  air = vec4(smoke * thick, 1.0 - thick);
  wet = vec3(tint.a, 0.0, 0.0);
#ifdef WEAK
  vec3 V = normalize(eye - P), M = dot(N, V) < -0.2 ? -N : N;
  wet = wash(P, M, 0.18 + 0.5 * kind.z) + second(P, M, 0.15) + mix(below, above, M.y * 0.5 + 0.5);
  wet *= tint.a;
#endif
}`;

const fragment = (fine, weak) => `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DArray;
${weak ? '#define WEAK' : ''}
uniform vec3 eye;
uniform sampler2DArray tiles;
uniform vec4 grade[2]; // for what is played: a dark and a light colour instead of its own, and how much of that
${LAMP}
${give(fine)}
in vec3 P, N, tone, wet;
in vec4 kind, where, air;
flat in float cut;
layout(location = 0) out vec4 o;
void main() {
  vec4 T = texture(tiles, vec3(where.xy, floor(where.z + 0.5)));
  vec3 n = normalize(N), v = normalize(eye - P);
  float a = 1.0;
  if (cut > 0.75) { a = T.a; if (a < 0.4) discard; a = smoothstep(0.4, 0.62, a); T.rgb *= T.rgb; }
  else if (where.w != 0.0) {
    // the relief, from how the height changes on the way to the next dot
    vec3 px = dFdx(P), py = dFdy(P);
    vec3 r1 = cross(py, n), r2 = cross(n, px);
    float det = dot(px, r1), hx = dFdx(T.a), hy = dFdy(T.a);
    vec3 g = sign(det) * (hx * r1 + hy * r2) * where.w * 0.5;
    // seen from the side a relief would only sparkle
    vec2 px1 = fwidth(where.xy);
    g *= min(1.0, 0.45 * abs(det) / max(length(g), 1e-9)) / (1.0 + 5000.0 * dot(px1, px1));
    n = normalize((abs(det) + 1e-9) * n - g);
  }
  float look = dot(n, v);
  if (look < -0.2) { n = -n; look = -look; }
  vec3 base = tone;
  // a face lies on the skin, a painted board is only paint
  if (cut > 0.25 && cut < 0.75) base = mix(base, T.rgb * T.rgb, T.a); else base *= cut > 0.75 ? T.rgb : T.rgb * T.rgb;
  float gloss = kind.x, metal = kind.y, soft = kind.z;
  float edge = 1.0 - clamp(look, 0.0, 1.0);
  float rim = edge * edge * edge;
#ifdef WEAK
  vec3 light = wet;
#else
  vec3 light = wash(P, n, 0.12 + 0.5 * soft) + second(P, n, 0.1) + mix(below, above, n.y * 0.5 + 0.5);
  light *= wet.x;
#endif
  light += thrown(P, n) * smoothstep(0.0, 0.2, dot(N, throwA.xyz - P));
  vec3 c = base * light * (1.0 - 0.72 * metal);
  // velvet and cloth shine where they turn away
  c += base * light * soft * rim * 3.0;
  vec3 r = reflect(-v, n);
  vec3 shine = mirror(P, r, 1.0 - gloss);
  vec3 tint1 = mix(vec3(0.045 + 0.3 * rim), base * 1.35 + 0.12 * rim, metal);
  c += shine * tint1 * gloss * (metal > 0.5 ? 2.6 : 1.5) * ${weak ? '(0.35 + 0.65 * min(1.0, dot(wet, vec3(0.5)) * 6.0))' : 'wet.x'};
  vec3 h = normalize(normalize(spot.xyz - P) + v);
  float s = pow(max(0.0, dot(n, h)), 6.0 + 90.0 * gloss * gloss);
  c += second(P, h, 0.0) * s * tint1 * (1.0 + 5.0 * gloss);
  c += base * kind.w * 6.0;
  // the edge of light on whoever sits before a bright picture
  c += shine * rim * (0.25 + 0.75 * base) * (1.0 - metal) * 2.2 * min(1.0, gloss * 4.0 + soft);
  c = c * air.a + air.rgb;
  if (grade[0].a > 0.0) {
    float l = dot(c, vec3(0.3, 0.55, 0.15));
    c = mix(c, mix(grade[0].rgb * min(1.0, l * 6.0), grade[1].rgb, l / (l + grade[1].a)) * (0.05 + l * 1.4), grade[0].a);
  }
  o = give(c, a);
}`;

export function solid(kit, { fine = false, weak = false } = {}) {
  const { gl } = kit,
    plain = kit.program(fragment(fine, weak), vertex(false, weak), PLACES.slice(0, 10)),
    folk = kit.program(fragment(fine, weak), vertex(true, weak), PLACES);
  // the picture on the cloth is always drawn straight away, without what look.js does later
  const inner = fine ? kit.program(fragment(false, weak), vertex(false, weak), PLACES.slice(0, 10)) : plain;
  let frame = {},
    sent = new Set(),
    into = false;
  const all = new Set();

  function base(shapes, both) {
    const { at, order, corners } = shapes.done(),
      vao = gl.createVertexArray(),
      points = gl.createBuffer(),
      ids = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(at), both ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    const small = corners < 65536;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ids);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, small ? Uint16Array.from(order) : order, gl.STATIC_DRAW);
    [
      [3, gl.FLOAT, false, 0],
      [4, gl.BYTE, true, 12],
      [4, gl.UNSIGNED_BYTE, true, 16],
      [4, gl.UNSIGNED_BYTE, true, 20],
      [3, gl.FLOAT, false, 24],
      [4, gl.UNSIGNED_BYTE, true, 32],
    ].forEach(([n, type, norm, from], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, i === 4 ? 2 : n, type, norm, SIZE, from);
    });
    const own = {
      vao,
      points,
      ids,
      count: order.length,
      wide: small ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT,
      corners,
      raw: both ? at : null,
    };
    all.add(own);
    return own;
  }
  const own = {
    still(shapes) {
      const it = base(shapes);
      gl.bindVertexArray(null);
      return it;
    },
    // its corners can be moved: it.write(bytes)
    moving(shapes) {
      const it = base(shapes, true);
      gl.bindVertexArray(null);
      it.f = new Float32Array(it.raw);
      it.i8 = new Int8Array(it.raw);
      it.send = () => {
        gl.bindBuffer(gl.ARRAY_BUFFER, it.points);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, it.i8);
      };
      return it;
    },
    many(shapes, most, { per = 16, first = 6, rows = 4 } = {}) {
      const it = base(shapes);
      it.data = new Float32Array(most * per);
      it.many = gl.createBuffer();
      it.n = 0;
      it.per = per;
      gl.bindBuffer(gl.ARRAY_BUFFER, it.many);
      gl.bufferData(gl.ARRAY_BUFFER, it.data.byteLength, gl.DYNAMIC_DRAW);
      for (let k = 0; k < rows; k++) {
        // a person has no dye of his own: his colours are numbers in a list
        const i = first + k + (rows > 4 && k > 2 ? 1 : 0);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, per * 4, k * 16);
        gl.vertexAttribDivisor(i, 1);
      }
      gl.bindVertexArray(null);
      it.set = (i, m, d) => {
        it.data.set(m, i * 16);
        if (d) it.data.set(d, i * 16 + 12);
        it.stale = true;
      };
      // put one more there
      it.add = (m, d = [1, 1, 1, 1]) => it.n < most && it.set(it.n++, m, d);
      it.stale = true;
      return it;
    },
    people: (shapes, most) => own.many(shapes, most, { per: 32, rows: 8 }),
    light(values, inside = false) {
      frame = values;
      into = inside;
      sent = new Set();
    },
    draw(it, how) {
      const people = it.per === 32,
        p = people ? folk : into ? inner : plain;
      if (it.many && !it.n) return;
      if (!sent.has(p) || how) kit.use(p, how ? { ...frame, ...how } : frame);
      else gl.useProgram(p.p);
      if (how) sent.delete(p);
      else sent.add(p);
      gl.bindVertexArray(it.vao);
      if (it.many) {
        if (it.stale) {
          gl.bindBuffer(gl.ARRAY_BUFFER, it.many);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, it.data, 0, it.n * it.per);
          it.stale = false;
        }
        gl.drawElementsInstanced(gl.TRIANGLES, it.count, it.wide, 0, it.n);
      } else {
        gl.vertexAttrib4f(6, 1, 0, 0, 0);
        gl.vertexAttrib4f(7, 0, 1, 0, 0);
        gl.vertexAttrib4f(8, 0, 0, 1, 0);
        gl.vertexAttrib4f(9, 1, 1, 1, 1);
        gl.drawElements(gl.TRIANGLES, it.count, it.wide, 0);
      }
      gl.bindVertexArray(null);
    },
    drop(it) {
      if (!it) return;
      all.delete(it);
      gl.deleteVertexArray(it.vao);
      for (const b of [it.points, it.ids, it.many]) if (b) gl.deleteBuffer(b);
    },
    putAway() {
      for (const it of all) own.drop(it);
    },
  };
  return own;
}
