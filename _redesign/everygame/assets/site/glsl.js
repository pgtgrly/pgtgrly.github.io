/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pieces of shader that several of the later ages share: dice, noise, the faces, and the picture on the television.
export const DICE = `
float h11(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h22(vec2 p){ float n = h21(p); return vec2(n, h21(p + n + 17.7)); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return vn(p) * .5 + vn(p * 2.03 + 7.1) * .27 + vn(p * 4.1 + 3.7) * .15 + vn(p * 8.3 + 1.3) * .08; }
`;

// face(): where on the front of a head we are (-1 to 1 both ways), and the mood: look x, look y, shut, glad.
// x: how much light the eyes give, y: 1 on the screen, z: 1 on the pale rim round it
export const FACE = `
vec3 face(vec2 q, vec4 mood){
  vec2 d = abs(q) - vec2(.77, .70); vec2 g = max(d + vec2(.16, .2), 0.) / vec2(.16, .2); float e = length(g) - 1.;
  float screen = 1. - smoothstep(-.04, .04, e), rim = (1. - smoothstep(.34, .42, e)) * (1. - screen);
  vec2 p = q - vec2(mood.x * .13, mood.y * .12); float x = abs(p.x) - .36; float open = mix(.40, .05, mood.z);
  vec2 b = vec2(max(abs(x) - .06, 0.), max(abs(p.y) - open + .06, 0.)); float eye = smoothstep(.10, .045, length(b * vec2(1., .8)));
  float arc = abs(p.y + abs(x) * 1.5 - .2); float smile = smoothstep(.14, .06, arc) * step(abs(x), .24);
  return vec3(mix(eye, smile, step(.3, mood.w)) * screen, screen, rim); }
`;

// The oldest picture, still on in the corner. q: -1 to 1 on the glass. play: left bat, right bat, ball x, ball z, each -1 to 1
export const TELLY = `
float bar(float v, float w, float e){ return smoothstep(w + e, w - e, abs(v)); }
float telly(vec2 q, vec4 play, float e){
  float v = bar(q.x + .82, .035, e) * bar(q.y + play.x * .72, .19, e) + bar(q.x - .82, .035, e) * bar(q.y + play.y * .72, .19, e);
  v += bar(q.x - play.z * .76, .045, e) * bar(q.y + play.w * .78, .06, e);
  v += bar(q.x, .015, e) * smoothstep(.0, e * 6. + .05, sin(q.y * 34.) ) * step(abs(q.y), .9) * .8;
  return min(v, 1.); }
`;

// A gym floor: narrow boards along x, varnish over them, and lines in paint.
//   p: x, z in metres. court: half its size. Gives a colour; w is how rough the varnish is. `tilt` is how much each board leans
export const BOARDS = `
vec4 boards(vec2 p, vec2 court, out vec2 tilt){
  const float W = .088; float row = floor(p.y / W), v = fract(p.y / W); float off = h11(row * 1.7) * 9.; float u = (p.x + off) / 1.46; float n = floor(u); float id = h21(vec2(n, row));
  float gx = abs(fract(u) - .5) * 1.46; float gap = min(min(v, 1. - v) * W, .73 - gx);
  vec3 a = mix(vec3(.46, .235, .098), vec3(.62, .37, .175), id); a = mix(a, vec3(.36, .165, .07), smoothstep(.86, 1., h11(id * 91.)));
  vec2 g = vec2(p.x * 1.1 + id * 71., p.y * 26. + id * 13.); float f = fbm(g + vec2(0., fbm(g * vec2(.8, .22)) * 2.6)); a *= .74 + f * .52;
  a *= 1. - .30 * smoothstep(.56, .80, vn(vec2(p.x * 9. + id * 31., p.y * 230.))) ;
  float rough = .10 + .10 * fbm(p * 1.7 + 4.) + .08 * smoothstep(.55, .85, fbm(vec2(p.x * 3.1, p.y * 3.7) + 9.));
  // the lines, a little worn
  float wear = smoothstep(.30, .52, fbm(p * 7.) + .16 * vn(p * 60.)); vec2 q = abs(p); float in_ = step(q.x, court.x + .3) * step(q.y, court.y);
  float r = length(p); float thin = max(max(smoothstep(.034, .028, abs(r - 1.25)), smoothstep(.034, .028, abs(q.x - court.x + .95))), smoothstep(.034, .028, abs(q.y - court.y + .28))) * in_;
  a = mix(a, vec3(.80, .56, .22), thin * wear * .85);
  float k = (p.y + court.y) / (court.y * 2.) * 21.; float dash = smoothstep(.085, .079, q.x) * step(0., k) * step(k, 21.) * step(mod(floor(k), 2.), .5); a = mix(a, vec3(.86, .85, .80), dash * mix(.72, 1., wear));
  a *= mix(.30, 1., smoothstep(.0006, .0022, gap)); tilt = (vec2(h11(id * 17.), h11(id * 29.)) - .5) * vec2(.005, .014) + vec2(0., (v - .5) * .010);
  return vec4(a, rough); }
`;
