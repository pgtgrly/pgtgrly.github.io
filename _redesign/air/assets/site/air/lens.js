// How the air is seen: light goes straight through it, past the edge of a blade, on to the plate. Where air is warmer on one side than the other the light bends, and the plate gets lighter or darker.
export const PLATE = `in vec2 vU; uniform sampler2D uT, uS, uK, uGrain; uniform vec2 uR, uRes; uniform float uFilter, uAngle, uGain, uOn, uFine; uniform vec4 uCalm[6]; out vec4 col;
float box(vec2 p, vec4 r, float e){ vec2 c = (r.xy + r.zw) * .5, h = (r.zw - r.xy) * .5; vec2 d = abs(p - c) - h + e; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - e; }
vec3 hue(float h){ return .5 + .5 * cos(6.2832 * (h + vec3(0., .33, .67))); }
float warm(vec2 u){ if (uFine < .5) return texture(uT, u).r; vec2 S = vec2(textureSize(uT, 0)), p = u * S - .5, i = floor(p), f = p - i, g = 1. - f, w0 = g * g * g / 6., w1 = 2. / 3. - .5 * f * f * (2. - f), w3 = f * f * f / 6., w2 = 1. - w0 - w1 - w3, a = w0 + w1, b = w2 + w3, x = (i - .5 + w1 / a) / S, y = (i + 1.5 + w3 / b) / S; return a.y * (a.x * texture(uT, x).r + b.x * texture(uT, vec2(y.x, x.y)).r) + b.y * (a.x * texture(uT, vec2(x.x, y.y)).r + b.x * texture(uT, y).r); }
void main(){ vec2 u = vec2(vU.x, 1. - vU.y), px = 1. / vec2(textureSize(uT, 0)), p = u * uR, h = px * uR; // central differences, wide and narrow
  vec2 g = vec2(warm(u + vec2(px.x, 0)) - warm(u - vec2(px.x, 0)), warm(u + vec2(0, px.y)) - warm(u - vec2(0, px.y))) / (2. * h.x) * 9.; vec2 w = px * 3.; vec2 G = vec2(warm(u + vec2(w.x, 0)) - warm(u - vec2(w.x, 0)), warm(u + vec2(0, w.y)) - warm(u - vec2(0, w.y))) / (6. * h.x) * 26.;
  vec2 q = 1. / vec2(textureSize(uS, 0)), hs = q * uR; vec2 s = vec2(texture(uS, u + vec2(q.x, 0)).r - texture(uS, u - vec2(q.x, 0)).r, texture(uS, u + vec2(0, q.y)).r - texture(uS, u - vec2(0, q.y)).r) / (2. * hs.x) * 7.;
  vec2 b = (g + G * .55 + s) * uGain; float calm = 0.; for (int i = 0; i < 6; i++) if (uCalm[i].z > uCalm[i].x) calm = max(calm, 1. - smoothstep(-10., 46., box(p, uCalm[i], 24.))); b *= 1. - calm * .86; vec4 k0 = texture(uK, u); b *= 1. - .5 * smoothstep(.2, .6, max(k0.r, k0.g));
  float m = length(b); vec2 k = vec2(cos(uAngle), sin(uAngle)); float e = dot(b, k), l = e / (1. + abs(e) * .92), side = dot(b, vec2(-k.y, k.x)); side /= 1. + abs(side);
  // the plate: silver, darker towards the rim of the mirror
  vec2 r = (u - .5) * uR / max(uR.x, uR.y); float rim = dot(r, r), lit = .735 - rim * .20 + (u.x - .5) * .035; float v = lit + (l > 0. ? l * .34 : l * .80); vec3 c = vec3(v) * vec3(.972, .992, 1.012);
  // a breath of colour: cold steel on one side of the light, copper on the other
  float sat = m / (1. + m); c += vec3(.075, .012, -.075) * side * 1.5 * uOn; c *= mix(vec3(1), mix(vec3(.82, .93, 1.10), vec3(1.10, .97, .84), smoothstep(-.5, .5, side)), sat * .55);
  // the other blade: a colour wheel, so every way the light bends has its own colour
  if (uFilter > 0.) { float a = atan(b.y, b.x) / 6.2832; vec3 w2 = hue(a + .04) ; w2 = mix(vec3(dot(w2, vec3(.3, .55, .15))), w2, 1.25); vec3 d = mix(vec3(lit * .93), w2 * (.40 + .62 * lit) * (1. + l * .35), smoothstep(.0, .42, sat)); c = mix(c, d, uFilter); }
  float n = texture(uGrain, gl_FragCoord.xy / 256.).r - .5; c += n * mix(.075, .035, clamp(v, 0., 1.)); col = vec4(c, 1.); }`;
