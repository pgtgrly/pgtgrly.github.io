/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: one great openwork board of black leather, with letters of pale hide.
import { TAU, mix, clamp } from '../kit/shape.js';
import { write, distance } from '../kit/strokes.js';
import { DYE, piece, circle, inset, walk, bounds } from '../hide.js';
const { black: K, red, green, leaf, gold } = DYE;

// one great openwork board. w,h in units of 100. The letters are pale hide, the ground is black leather punched like a night sky
export function nameBoard(lines, w, h, { res = 1, small = false } = {}) {
  const hang = 40,
    body = [];
  const cusps = Math.max(5, Math.round(w / 170)),
    top = -h / 2,
    bot = h / 2,
    L = -w / 2,
    R = w / 2;
  for (let i = 0; i <= cusps * 10; i++) {
    const u = i / (cusps * 10),
      arch = Math.sin(u * Math.PI) * h * 0.075,
      c = Math.abs(Math.sin(u * cusps * Math.PI));
    body.push([mix(L, R, u), top - arch - c * 12]);
  }
  for (let i = 1; i < 14; i++)
    body.push([R + Math.sin((i / 14) * Math.PI * 5) ** 2 * 7, mix(top, bot, i / 14)]);
  for (let i = 0; i <= cusps * 12; i++) {
    const u = i / (cusps * 12),
      c = Math.abs(Math.sin(u * cusps * 1.5 * Math.PI));
    body.push([mix(R, L, u), bot + c * 18]);
  }
  for (let i = 1; i < 14; i++)
    body.push([L - Math.sin((i / 14) * Math.PI * 5) ** 2 * 7, mix(bot, top, i / 14)]);
  return piece(
    [L - 16, top - h * 0.075 - 30, R + 16, bot + 34 + hang],
    (H) => {
      const c = H.c,
        m = small ? 0.72 : 1,
        B = 44 * m;
      H.cut(body, K, 5);
      // beads hanging from the foot
      for (let i = 0; i < cusps * 3; i++) {
        const x = mix(L, R, (i + 0.5) / (cusps * 3)),
          y = bot + 17;
        H.line(
          [
            [x, y],
            [x, y + 16],
          ],
          2,
        );
        H.cut(circle(x, y + 24, 8 * m, 16, 11 * m), i % 2 ? red : gold, 2.4);
        H.punch(x, y + 24, 0, 'dot', 2.2 * m);
      }
      const f1 = inset(body, 12 * m),
        F = (d) => {
          const P = [],
            q = 10 * m,
            x0 = L + d,
            x1 = R - d,
            y0 = (u) => top - Math.sin(u * Math.PI) * h * 0.075 + d,
            y1 = bot - d;
          for (let i = 0; i <= 40; i++) {
            const u = i / 40;
            P.push([mix(x0 + q, x1 - q, u), y0(u)]);
          }
          P.push([x1, y0(1) + q]);
          for (let i = 1; i < 12; i++) P.push([x1, mix(y0(1) + q, y1 - q, i / 12)]);
          P.push([x1, y1 - q], [x1 - q, y1]);
          for (let i = 1; i < 40; i++) P.push([mix(x1 - q, x0 + q, i / 40), y1]);
          P.push([x0 + q, y1], [x0, y1 - q]);
          for (let i = 1; i < 12; i++) P.push([x0, mix(y1 - q, y0(0) + q, i / 12)]);
          P.push([x0, y0(0) + q]);
          return P;
        },
        f2 = F(B * 0.66);
      H.row(f1, 9.5 * m, 'dot', 2.3 * m, true);
      c.save();
      H.trace(body);
      c.clip();
      H.trace(f2, true);
      c.lineWidth = B * 0.6;
      c.strokeStyle = red;
      c.stroke();
      H.trace(f2);
      c.globalCompositeOperation = 'multiply';
      c.restore();
      H.line(F(B * 0.34), 2.6 * m, true).line(F(B * 0.98), 2.6 * m, true);
      let q = 0;
      walk(f2, 41 * m, (x, y, a) => {
        if (q++ % 2) H.punch(x, y, a, 'flower', 4.6 * m);
        else {
          H.punch(x, y, a + Math.PI / 2, 'petal', 6 * m, gold);
          H.punch(x, y, a + Math.PI / 2, 'petal', 3 * m);
        }
      });
      walk(f2, 41 * m, (x, y, a) => {
        const dx = Math.cos(a) * 20.5 * m,
          dy = Math.sin(a) * 20.5 * m;
        for (const s of [-1, 1])
          H.punch(x + dx - Math.sin(a) * s * 8 * m, y + dy + Math.cos(a) * s * 8 * m, 0, 'dot', 2 * m);
      });
      H.row(F(B * 1.17), 8.4 * m, 'dot', 1.9 * m, true);
      H.line(F(B * 1.4), 5.5 * m, true, leaf);
      H.row(F(B * 1.4), 11 * m, 'dot', 1.5 * m, true);
      // the letters
      const inW = w - B * (small ? 3.0 : 4.0),
        inH = h - B * 3.1,
        n = lines.length,
        big = write(lines, { height: 1, gap: small ? 0.24 : 0.3, lead: 1.3 }),
        H1 = Math.min(inH / (n === 1 ? 1.12 : 1 + 1.3 * (n - 1) + 0.1), inW / (big.box.w + 0.2)),
        sx = Math.min(H1 * 1.42, inW / (big.box.w + 0.2)),
        t = write(lines, { height: 1, gap: small ? 0.24 : 0.3, lead: 1.3 }),
        W = H1 * 0.235,
        oy = h * 0.012,
        S = t.strokes.map((s) => s.map(([a, b]) => [a * sx, oy - b * H1])),
        D = distance(S.map((s) => s.map((p) => [p[0], p[1]])));
      const stroke = (width, col) => {
        c.lineWidth = width;
        c.strokeStyle = col;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        for (const s of S) {
          H.trace(s, false);
          c.stroke();
        }
      };
      // the ground: rays of punches, bigger by the letters, so the name stands in its own light
      const G = F(B * 1.66),
        gap = 10.6 * m,
        b = bounds(G);
      let j = 0;
      for (let y = b[1]; y < b[3]; y += gap * 0.866, j++)
        for (let x = b[0] + ((j % 2) * gap) / 2; x < b[2]; x += gap) {
          if (
            Math.abs(x) > w / 2 - B * 1.7 ||
            y > bot - B * 1.5 ||
            y < top - Math.cos((x / w) * Math.PI) * h * 0.075 + B * 1.55
          )
            continue;
          const d = D(x, y) - W / 2;
          if (d < 8 * m) continue;
          const ring = 0.5 + 0.5 * Math.cos((d / (gap * 1.7)) * TAU),
            near = clamp(1 - d / (W * 1.9));
          H.punch(x, y, 0, 'dot', (0.75 + ring * (0.7 + near * 1.5)) * m);
        }
      stroke(W + 15 * m, K);
      stroke(W + 7 * m, red);
      stroke(W + 1 * m, K);
      stroke(W - 4 * m, '#ffedc4');
      // worked down the middle: a fine dyed line each side, flowers and petals between
      stroke(W * 0.56, '#ffc65a');
      stroke(W * 0.56 - 5 * m, '#fff3d6');
      for (const s of S) {
        walk(
          s,
          W * 0.46,
          (x, y, a, i) => {
            if (i % 2) {
              H.punch(x, y, a, 'flower', W * 0.078, red);
              H.punch(x, y, 0, 'dot', W * 0.03);
            } else {
              H.punch(x, y, a, 'petal', W * 0.075, green);
              H.punch(x, y, a, 'petal', W * 0.034);
            }
          },
          false,
        );
        for (const k of [-1, 1]) {
          const off = s.map((p, i) => {
            const a = s[Math.max(0, i - 1)],
              e = s[Math.min(s.length - 1, i + 1)],
              l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1;
            return [p[0] - ((e[1] - a[1]) / l) * W * 0.375 * k, p[1] + ((e[0] - a[0]) / l) * W * 0.375 * k];
          });
          walk(
            off,
            8.4 * m,
            (x, y) => {
              if (D(x, y) > W * 0.34) H.punch(x, y, 0, 'dot', 1.7 * m, '#e08a34');
            },
            false,
          );
        }
      }
    },
    { res, pad: 8 },
  );
}
