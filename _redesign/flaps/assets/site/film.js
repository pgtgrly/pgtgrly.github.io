// The pictures that move all the time, worked out block by block: six little blocks to a card. Each of these gives back a function that says
// which paint a block wants, or -1 for whatever is behind it.
import { clamp, mix, smooth } from './kit/shape.js';
import { C } from './board.js';
const PI = Math.PI;
// the penguin from the next game
export function penguin(w, h, t, glad, lit) {
  const hop = glad ? Math.abs(Math.sin(t * 7)) * 5 : 0,
    sw = Math.sin(t * 1.7) * 0.06,
    bl = Math.sin(t * 0.9) > 0.985;
  return (px, py) => {
    let x = (px / 2 / w - 0.5) * 2.1,
      y = (py / 3 / h - 0.5) * 2.5 + hop * 0.04;
    x += y * sw;
    const e = (cx, cy, a, b) => ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 < 1;
    if (!bl && (e(-0.2, -0.34, 0.1, 0.13) || e(0.2, -0.34, 0.1, 0.13))) return C.navy;
    if (e(0, -0.1, 0.2, 0.12)) return C.coral;
    if (e(-0.25, -0.36, 0.33, 0.36) || e(0.25, -0.36, 0.33, 0.36) || e(0, 0.42, 0.58, 0.6)) return C.white;
    if (e(-0.34, 1.06, 0.28, 0.12) || e(0.34, 1.06, 0.28, 0.12)) return C.coral;
    const f = Math.sin(t * (glad ? 14 : lit ? 20 : 3)) * (glad ? 0.3 : lit ? 0.14 : 0.06);
    if (e(0, 0.1, 0.8, 0.98)) return C.blue;
    if (e(-0.88, 0.2 - f, 0.17, 0.48) || e(0.88, 0.2 + f, 0.17, 0.48)) return C.cobalt;
    return -1;
  };
}
export function train(W, h, ch, t) {
  const len = 260,
    T = 21,
    u = (t % T) / 14,
    X = mix(W * 2 + 20, -len - 30, u),
    ky = ch / 1.5,
    rail = h * 3 * ky - 6;
  return (x, y) => {
    y *= ky;
    const q = x - X,
      car = Math.floor(q / 62),
      k = q - car * 62;
    if (y >= rail)
      return y < rail + 2 ? C.sand : Math.floor((x + y) / 5) % 2 && y < rail + 5 ? C.moss : C.bottle;
    if (q > 0 && q < len && u < 1.05) {
      const nose = q < 22 ? (22 - q) ** 1.5 * 0.12 : 0,
        roof = 1 + nose;
      if (car > 0 && k < 2 && y > 5) return y > rail - 7 ? C.ink : C.bottle;
      if (y < roof) return -1;
      if (y > rail - 4) {
        const w = Math.abs((k % 20) - 10);
        return w < 3.6 ? C.ink : w < 5 ? C.sand : C.bottle;
      }
      if (y < roof + 1.4) return C.cream;
      if (y > rail - 9 && y < rail - 6.5) return C.cream;
      if (y > 6 && y < rail - 11) {
        if (q < 20) return q > 7 + nose * 0.6 ? C.sky : C.coral;
        const w = k % 12;
        if (k > 6 && k < 58 && w > 2 && w < 10) {
          const seat = Math.floor(k / 12) + car * 5,
            man =
              ((seat * 7) % 5 < 3 && y > 11 && Math.hypot((w - 6) * 1.1, y - 13.5) < 2.7) ||
              ((seat * 7) % 5 < 3 && y > 15 && Math.abs(w - 6) < 3);
          return man ? C.wine : C.butter;
        }
      }
      return C.coral;
    }
    const pole = x % 64;
    return pole < 1 ? C.moss : y < 2 ? (y >= 1 ? C.moss : -1) : C.bottle;
  };
}
export function sea(W, H, tall, t) {
  return (x, y) => {
    const k = H * 3;
    let c = -1;
    for (let i = 0; i < 4; i++) {
      const ph = x * 0.045 * (1 + i * 0.22) * (tall ? 1.4 : 1) + t * (0.5 + i * 0.17) + i * 2.1,
        cr = Math.sin(ph) * 0.5 + Math.sin(ph * 2 + 0.6) * 0.22,
        hy = k * (0.38 + i * 0.17 - cr * 0.15);
      if (y > hy) c = y - hy < 2.2 ? C.white : [C.mint, C.lake, C.blue, C.cobalt][i];
    }
    if (c < 0 && Math.hypot(x - W * 1.5, y - k * 0.3) < 8) return C.coral;
    return c;
  };
}
// a tiger in cut paper. It watches the pointer, or the butterfly when nobody is there, goes cross-eyed when the butterfly sits on its nose, and yawns
export function tiger(f, ch, W, H, t, { mouse, yawn, calm }) {
  const asp = (f.h * ch) / f.w,
    TY = asp - 1.02 - 0.02,
    bt = t % 19,
    sit = smooth(9, 10.4, bt) * (1 - smooth(14, 14.8, bt)),
    gape =
      yawn !== undefined && t > yawn && t < yawn + 3.4
        ? smooth(0, 0.8, t - yawn) * (1 - smooth(2.5, 3.4, t - yawn))
        : smooth(4, 4.8, bt) * (1 - smooth(6.6, 7.4, bt)),
    yw = calm && !yawn ? 0 : gape;
  const hx = mouse.on
      ? clamp(((mouse.x - (f.x + f.w / 2)) / W) * 1.6, -1, 1) * 0.07
      : Math.sin(t * 0.5) * 0.03,
    hy =
      (mouse.on
        ? clamp(((mouse.y - (f.y + f.h * 0.4)) / H) * 1.6, -1, 1) * 0.04
        : Math.sin(t * 0.33) * 0.02) -
      yw * 0.06,
    blink = (t + 2.6) % 4.7 < 0.16 || (t + 4) % 11.3 < 0.12,
    breath = Math.sin(t * 1.5) * 0.012,
    ear = Math.sin(t * 23) * 0.05 * (t % 6.1 < 0.4 ? 1 : 0);
  const fly = [
      mix(Math.sin(t * 0.9) * 0.72, hx, sit),
      mix(-0.35 + Math.sin(t * 1.43 + 1) * 0.5, hy + 0.13 - yw * 0.04, sit),
    ],
    flap = Math.abs(sit > 0.9 ? Math.sin(t * 2.2) * 0.6 + 0.4 : Math.sin(t * 13)) * 0.85 + 0.15,
    tx = mouse.on ? ((mouse.x - f.x) / f.w - 0.5) * 2 : fly[0],
    ty = mouse.on ? ((mouse.y - f.y) / f.h) * 2 * asp - 1.02 : fly[1];
  const EY = -0.1,
    EX = 0.3,
    gz = [-1, 1].map((s) => {
      const a = tx - hx - s * EX,
        b = ty - hy - EY,
        d = Math.hypot(a, b) + 0.25;
      return [(a / d) * 0.062, (b / d) * 0.05];
    }),
    shut = Math.max(blink ? 1 : 0, smooth(0.25, 0.7, yw)),
    jaw = yw * 0.36,
    tail = Array.from({ length: 9 }, (_, i) => {
      const k = i / 8,
        a = -1.9 + k * 2.3 + Math.sin(t * 1.3 - k * 2.4) * 0.34 * k;
      return [
        -0.66 - Math.sin(k * 2.5) * 0.2 + Math.sin(t * 1.3 - k * 2) * 0.06 * k,
        0.92 - k * 1.02 + a * 0,
      ];
    });
  const e = (x, y, a, b) => (x / a) ** 2 + (y / b) ** 2,
    taper = (u, v, w) => u > 0 && u < 1 && Math.abs(v) < w * Math.sin(u * PI * 0.62 + 0.3) * (1 - u ** 3);
  return (px, py) => {
    const X = (px / (f.w * 2) - 0.5 + 0.25 / f.w) * 2,
      Y = (py / (f.h * 3)) * 2 * asp - 1.02,
      d = (px + py) % 2 === 0;
    {
      const a = X - fly[0],
        b = Y - fly[1] + 0.02,
        q = Math.abs(a),
        w = q / flap;
      if (q < 0.016 && Math.abs(b) < 0.075) return C.night;
      if (e(w - 0.085, b + 0.055, 0.085, 0.075) < 1)
        return e(w - 0.09, b + 0.06, 0.035, 0.032) < 1 ? C.cream : C.mint;
      if (e(w - 0.065, b - 0.045, 0.062, 0.055) < 1) return C.white;
    }
    const x = X - hx,
      y = Y - hy,
      ax = Math.abs(x),
      s = x < 0 ? 0 : 1,
      dark = x > 0.02 + Math.sin(y * 5 + 1) * 0.03,
      fur = dark ? C.rust : C.orange,
      my = y - jaw * 0.16;
    // nose, muzzle and the mouth under it
    if (e(x, y - 0.15, 0.115, 0.062) < 1 && y > 0.108 + ax * 0.1 && y < 0.215 - ax * 0.62)
      return y < 0.135 ? C.peach : C.rose;
    if (ax < 0.012 && y > 0.19 && y < 0.285) return C.night;
    const pf = e(ax - 0.15, y - 0.3, 0.195, 0.135);
    if (yw > 0.02) {
      const mw = 0.262 * (1 - 0.25 * yw),
        top = 0.335,
        bot = 0.37 + jaw * 1.25,
        v = (y - top) / (bot - top);
      if (
        v > 0 &&
        v < 1 &&
        pf > 0.72 - 0.3 * v &&
        ax < mw * Math.sin(Math.min(1, v * 0.86 + 0.16) * PI) ** 0.45
      ) {
        const fang = (cx, w, l, up) => {
          const h2 = up ? (y - top - 0.045) / l : (bot - 0.01 - y) / l;
          return h2 > -0.6 && h2 < 1 && Math.abs(ax - cx) < w * (1 - Math.max(0, h2));
        };
        if (fang(0.135, 0.058, 0.19 * yw, true) || fang(0.105, 0.046, 0.13 * yw, false)) return C.white;
        if (ax < 0.07 && v > 0.86) return C.ivory;
        if (e(x, y - bot + 0.02, 0.125, jaw * 0.74) < 1) return ax < 0.01 ? C.rust : C.rose;
        return v < 0.3 ? C.night : C.wine;
      }
      if (e(x, y - bot + 0.015, mw * 0.92, 0.085) < 1 && y > top + 0.05) return C.white;
    }
    if (pf < 1) {
      const dots = [
        [0.12, 0.27],
        [0.2, 0.255],
        [0.16, 0.325],
        [0.245, 0.315],
      ];
      for (const [a, b] of dots) if (Math.hypot(ax - a, y - b) < 0.0165) return C.night;
      if (
        yw < 0.3 &&
        ax < 0.235 &&
        Math.abs(y - 0.292 - 0.062 * Math.abs(Math.sin((ax * PI) / 0.215)) ** 0.8) < 0.0145
      )
        return C.night;
      return dark && d && ax > 0.17 ? C.sand : C.white;
    }
    if (yw <= 0.3 && e(x, y - 0.435, 0.165, 0.085) < 1 && y > 0.4) return y > 0.485 ? C.sand : C.white;
    // whiskers
    for (let i = 0; i < 3; i++) {
      const wy = 0.285 + i * 0.055 + (ax - 0.3) * (i - 1) * 0.34 + Math.sin(t * 1.1 + i) * 0.012 * ax;
      if (ax > 0.3 && ax < 0.93 - i * 0.05 && Math.abs(y - wy) < 0.0125) return C.white;
    }
    // eyes
    const sg = s ? 1 : -1,
      ex = ax - EX,
      ey = y - EY - ex * -0.24,
      er = e(ex, ey, 0.165, 0.118);
    if (er < 1) {
      const lid = -0.118 + 0.236 * shut;
      if (shut > 0.55 ? er > 0.6 && ey > 0.02 : er > 0.74) return C.night;
      if (ey < lid || shut > 0.9) return shut <= 0.55 && Math.abs(ey - lid) < 0.02 ? C.night : fur;
      const g = gz[s],
        qx = x - sg * EX - g[0],
        qy = y - EY - g[1],
        qr = Math.hypot(qx, qy);
      if (Math.hypot(qx + 0.034, qy + 0.036) < 0.023) return C.white;
      if (qr < 0.048) return C.night;
      if (qr < 0.097) return qr > 0.082 ? C.moss : qy > 0 && d ? C.butter : C.mint;
      return C.cream;
    }
    if (
      ax > 0.115 &&
      ax < 0.2 &&
      y > EY + 0.07 &&
      y < 0.1 &&
      Math.abs(ax - 0.155 + (y - 0.02) * 0.35) < 0.017
    )
      return C.night; // the dark line running from the eye to the nose
    if (e(ex + 0.02, y - EY + 0.175, 0.115, 0.068) < 1) return C.white;
    if (ax < 0.1 - (y > 0 ? y * 0.18 : 0) && y > -0.16 && y < 0.14)
      return yw > 0.4 && Math.abs((y + 0.02) % 0.07) < 0.014 && ax < 0.08 ? C.wine : dark ? C.coral : C.peach;
    // head, with a ragged white ruff
    const an = Math.atan2(y - 0.02, ax),
      rag = 0.03 * Math.abs(Math.sin(an * 13)),
      hd = e(x, y - 0.02, 0.7 + rag, 0.635 + rag * 0.6),
      ruff = ax > 0.33 && y > 0.06 - (ax - 0.5) * 0.4 && y < 0.6;
    if (hd < 1) {
      for (const [w, l, y0, k] of [
        [0.052, 0.2, -0.52, 0.1],
        [0.045, 0.235, -0.415, 0.16],
        [0.04, 0.19, -0.315, 0.2],
      ])
        if (ax < l && Math.abs(y - y0 + ax * ax * k * -6) < w * (1 - (ax / l) ** 2) * 0.82) return C.night;
      if (ax < 0.022 && y < -0.24 && y > -0.58) return C.night;
      for (const [y0, c, w, l] of [
        [-0.36, 0.42, 0.048, 0.36],
        [-0.17, 0.28, 0.044, 0.22],
        [0.03, 0.1, 0.046, 0.25],
        [0.19, -0.1, 0.046, 0.27],
        [0.35, -0.3, 0.042, 0.27],
      ])
        if (taper((0.73 - ax) / l, y - y0 - (0.73 - ax) * -c, w)) return C.night;
      if (ruff && hd > 0.3 + 0.12 * Math.sin(an * 9)) return dark && d ? C.sand : C.cream;
      return dark && ax > 0.42 && d ? C.wine : fur;
    }
    {
      const rx = ax - 0.5,
        ry = y + 0.56,
        c = Math.cos(0.5 + ear + yw * 0.3),
        q = Math.sin(0.5 + ear + yw * 0.3),
        u = rx * c + ry * q,
        v = -rx * q + ry * c,
        er2 = e(u, v, 0.205, 0.215);
      if (er2 < 1)
        return e(u - 0.01, v - 0.03, 0.12, 0.14) < 1
          ? d && dark
            ? C.rose
            : C.peach
          : er2 > 0.7 && v < 0.02
            ? C.night
            : fur;
    }
    // chest and shoulders
    const by = Y - 0.56 - breath,
      bw = 0.6 + 0.55 * smooth(0, 0.5, by);
    if (by > -0.1 && Math.abs(X) < bw) {
      const bx = Math.abs(X);
      if (by > 0.62 + bx * 0.5) {
        const leg = bx < 0.44 - 0.05 * Math.sin(by * 3);
        if (bx < 0.016 || (leg && bx > 0.405 - 0.05 * Math.sin(by * 3))) return C.night;
        if (leg) {
          for (let i = 0; i < 6; i++)
            if (taper((0.43 - bx) / 0.27, by - 0.86 - i * 0.15 + (0.43 - bx) * 0.25, 0.032)) return C.night;
          return bx < 0.1 && by < 1.0 + bx ? C.cream : X > 0.02 ? C.rust : C.orange;
        }
      }
      if (bx < 0.3 - 0.12 * Math.sin(by * 5) + 0.03 * Math.abs(Math.sin(by * 26)))
        return Math.floor(by * 16 + bx * 9) % 5 === 0 && bx > 0.05 ? C.sand : C.cream;
      for (let i = 0; i < 9; i++)
        if (taper((bw + 0.02 - bx) / 0.46, by - 0.06 - i * 0.135 + (bw - bx) * -0.3, 0.04)) return C.night;
      return X > 0.1 && d && bx > 0.55 ? C.wine : X > 0.02 ? C.rust : C.orange;
    }
    for (let i = 1; i < tail.length; i++) {
      const [a, b] = tail[i - 1],
        [c, g] = tail[i],
        q = clamp(((X - a) * (c - a) + (Y - b) * (g - b)) / ((c - a) ** 2 + (g - b) ** 2));
      if (Math.hypot(X - a - (c - a) * q, Y - b - (g - b) * q) < 0.062 - i * 0.002)
        return i > 7 || (i % 2 && q > 0.3 && q < 0.8) ? C.night : C.orange;
    }
    const disc = Math.hypot(X, Y + 0.02);
    if (disc < 0.985) {
      const ray = Math.sin(Math.atan2(Y + 0.02, X) * 18 + t * 0.12);
      return disc > 0.8 && ray > 0.55 ? C.cream : Y > 0.3 - X * 0.4 && d ? C.orange : C.butter;
    }
    return -1;
  };
}
