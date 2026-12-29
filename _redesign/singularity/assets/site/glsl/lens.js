/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// After the scene: the glow of bright things (made smaller and smaller, then added up again), and the film it is all seen on.
export const DOWN = `in vec2 uv;
out vec4 o;
uniform sampler2D t;
uniform vec2 px;
uniform float first;
vec3 S(vec2 d) {
  vec3 c = texture(t, uv + d * px).rgb;
  return first > .5 ? c / (1. + max(c.r, max(c.g, c.b)) * .12) : c;
}
void main() {
  vec3 c = S(vec2(0)) * .125 + (S(vec2(-1, -1)) + S(vec2(1, -1)) + S(vec2(-1, 1)) + S(vec2(1, 1))) * .125 + (S(vec2(-2, 0)) + S(vec2(2, 0)) + S(vec2(0, -2)) + S(vec2(0, 2))) * .0625 + (S(vec2(-2, -2)) + S(vec2(2, -2)) + S(vec2(-2, 2)) + S(vec2(2, 2))) * .03125;
  o = vec4(c, 1.);
}`;

export const UP = `in vec2 uv;
out vec4 o;
uniform sampler2D t;
uniform vec2 px;
void main() {
  vec3 c = vec3(0.);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) c += texture(t, uv + vec2(i, j) * px).rgb * float((2 - abs(i)) * (2 - abs(j)));
  o = vec4(c / 16., 1.);
}`;

// uNeg turns light into dark for the place you come out at. uWhite is the way through
export const POST = `in vec2 uv;
out vec4 o;
uniform sampler2D t, b;
uniform vec2 px;
uniform float uT, uWhite, uNeg, uAsp;
vec3 film(vec3 x) {
  return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.);
}
void main() {
  vec2 c = (uv - .5), ca = c * dot(c, c) * .004;
  vec4 base = texture(t, uv);
  vec3 m = vec3(texture(t, uv - ca).r, base.g, texture(t, uv + ca).b);
  vec3 near = texture(t, uv + px * vec2(.8, .3)).rgb + texture(t, uv - px * vec2(.8, .3)).rgb + texture(t, uv + px * vec2(-.3, .8)).rgb + texture(t, uv + px * vec2(.3, -.8)).rgb;
  m = max(m + (m - near * .25) * .22, 0.);
  vec3 g = texture(b, uv).rgb;
  m = m * .92 + g * .085;
  m *= 1. - .30 * dot(c * vec2(uAsp, 1.), c * vec2(uAsp, 1.)) / (.25 * (1. + uAsp * uAsp));
  m = film(m * .78);
  m = pow(m, vec3(1. / 2.2));
  // Limit even the hottest white after the film curve. On the other
  // side of the hole this becomes a pale place for dark writing.
  float peak = max(.36, max(max(m.r, m.g), m.b));
  m *= mix(.28 / peak, 1., smoothstep(.22, .49, base.a));
  if (uNeg > 0.) {
    float l = dot(m, vec3(.3, .59, .11));
    vec3 ng = vec3(1.) - l * vec3(.93, .97, 1.) ;
    ng = mix(ng, vec3(.87, .09, .07), clamp((m.r - m.b) * 1.5, 0., 1.) * clamp(l * 1.6, 0., 1.));
    m = mix(m, ng, uNeg);
  }
  m = mix(m, vec3(.80, .795, .785), clamp(uWhite * (1. + .7 * uWhite * max(m.r, m.b)), 0., 1.));
  m += (h21(gl_FragCoord.xy + fract(uT) * 91.) - .5) * mix(.026, .012, uNeg);
  o = vec4(m, 1.);
}`;
