/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the shaders here share. There is one lamp, and it is a picture: the cloth, a frame of film, a table lit from below.
// Everything in the place asks it "what do you show where I look?", so whatever plays colours the hair, the velvet and the gold.
export const LAMP = `
uniform sampler2D film; // what the lamp shows, with smaller and smaller copies of itself
uniform vec3 lampC, lampU, lampV, lampN; // its middle, half its width, half its height, and which way it shines
uniform vec4 lampK; // how strong; how much comes out at its back; how sharp its picture is in a mirror; how far it carries
uniform vec4 spot, spotK; // a second light: where, how far; its colour, and how strong
uniform vec3 above, below; // what comes from everywhere, from the top and from the floor
uniform vec4 haze; // the smoke between: how thick for each metre, and how much of the lamp it shows
uniform vec4 throwA; // the lens: where, and how strong it is on what stands in its way
uniform vec4 hole; // of the cloth: middle, how big, and 1 when it counts
// the film keeps finished colours, so they are turned back into light here
vec3 played(vec2 q, float lod) { vec3 c = textureLod(film, q, lod).rgb; return c * c; }
vec2 onLamp(vec3 p) {
  vec3 d = p - lampC;
  return vec2(dot(d, lampU) / dot(lampU, lampU), dot(d, lampV) / dot(lampV, lampV));
}
// the light of a glowing rectangle on a small piece of something
vec3 wash(vec3 P, vec3 N, float soft) {
  vec2 near = clamp(onLamp(P), -0.72, 0.72);
  vec3 L = lampC + lampU * near.x + lampV * near.y - P;
  float dd = dot(L, L), area = 4.0 * length(lampU) * length(lampV);
  L *= inversesqrt(dd + 1e-4);
  float out1 = -dot(L, lampN);
  out1 = max(out1, -out1 * lampK.y);
  float n = max(0.0, (dot(N, L) + soft) / (1.0 + soft));
  float e = area / (area + lampK.w * dd);
  vec3 c = played(near * 0.5 + 0.5, clamp(lampK.z + 3.4 + 0.5 * log2(dd / area + 0.02), 5.0, 8.0)); // a cloth beside it takes the colour of a part of it, not the edge of a letter
  return c * (out1 * n * e * lampK.x);
}
// and as something shiny shows it
vec3 mirror(vec3 P, vec3 R, float rough) {
  float t = dot(R, lampN);
  vec3 d = lampC - P;
  float along = dot(d, lampN) / (abs(t) < 1e-3 ? 1e-3 : t);
  vec2 q = onLamp(P + R * along);
  vec2 far1 = max(abs(q) - 1.0, 0.0);
  float edge = 0.06 + rough * 1.4;
  float in1 = max(0.0, 1.0 - length(far1) / edge);
  in1 *= in1 * step(0.0, along) * smoothstep(0.0, 0.12, abs(t));
  return played(clamp(q, -0.98, 0.98) * 0.5 + 0.5, lampK.z + rough * 5.0) * in1 * lampK.x * 0.5;
}
// what the lens throws onto something that stands in the beam
vec3 thrown(vec3 P, vec3 N) {
  if (throwA.w <= 0.0) return vec3(0);
  float k = (lampC.z - throwA.z) / (P.z - throwA.z);
  vec3 hit = throwA.xyz + (P - throwA.xyz) * k;
  vec2 q = onLamp(hit);
  float in1 = step(max(abs(q.x), abs(q.y)), 1.0);
  if (P.z < lampC.z - 0.01) in1 *= hole.w * smoothstep(1.06, 0.9, length(hit.xy - hole.xy) / hole.z);
  return played(q * 0.5 + 0.5, 0.6) * smoothstep(0.04, 0.3, dot(N, normalize(throwA.xyz - P))) * max(0.0, dot(N, normalize(throwA.xyz - P))) * in1 * throwA.w;
}
vec3 second(vec3 P, vec3 N, float soft) {
  vec3 L = spot.xyz - P;
  float dd = dot(L, L), n = max(0.0, (dot(N, L * inversesqrt(dd + 1e-4)) + soft) / (1.0 + soft));
  float e = max(0.0, 1.0 - dd / (spot.w * spot.w));
  return spotK.rgb * spotK.w * n * e * e / (0.35 + 6.0 * dd / (spot.w * spot.w));
}
`;
// from light to what a screen can show
export const FILM = `
vec3 film1(vec3 c) {
  c = max(c, 0.0);
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
`;
// `fine`: the light itself, for look.js to finish. Otherwise the finished picture
export const give = (fine) => `${FILM}
uniform float bright;
vec4 give(vec3 c, float a) { return ${fine ? 'vec4(clamp(c * bright, 0.0, 14.0) * a, a)' : 'vec4(film1(c * bright) * a, a)'}; }
`;
export const NOISE = `
float hash1(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float mist(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash1(i), hash1(i + vec2(1, 0)), u.x), mix(hash1(i + vec2(0, 1)), hash1(i + vec2(1, 1)), u.x), u.y);
}
`;
