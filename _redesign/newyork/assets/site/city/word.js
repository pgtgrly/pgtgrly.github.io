/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { write, ink } from '../kit/strokes.js';
// words, fitted into a box. style: paint, or neon (a glowing tube)
export function word(x, s, cx, cy, w, h, c, { weight = 0.16, neon = false, gap = 0.26, tall = 0 } = {}) {
  const t = write(s, { height: 1, gap, lead: 1.5 });
  let k = Math.min(w / (t.box.w + weight), h / (t.box.h + weight)),
    ky = tall ? Math.min(h / (t.box.h + weight), k * tall) : k;
  if (!neon) {
    x.strokeStyle = c;
    return ink(x, t, cx, cy, k, ky, weight * k);
  }
  const line = (lw, col, blur = 0) => {
    x.lineWidth = lw;
    x.strokeStyle = col;
    x.lineCap = x.lineJoin = 'round';
    x.shadowColor = c;
    x.shadowBlur = blur;
    for (const st of t.strokes) {
      x.beginPath();
      st.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](cx + a * k, cy - b * ky));
      x.stroke();
    }
    x.shadowBlur = 0;
  };
  x.globalAlpha = 0.5;
  line(weight * k * 1.7, c, 26);
  x.globalAlpha = 1;
  line(weight * k * 0.75, c, 12);
  line(weight * k * 0.3, '#fff', 0);
}
