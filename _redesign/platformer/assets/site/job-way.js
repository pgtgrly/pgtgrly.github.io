/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way through the day job: along the keys, up the cable, from slide to slide, over the bars of a chart, and back down.
export function way({ L, z, cx, P, tall, stage, cord, board: { nx, kx0, kl, ky }, kp }) {
  L.K4 = [kx0 + nx * kp - P(0.2, 0.1), ky];
  // onto the bars, one after another
  const climbBars = (p, bars) => {
    p.jump(bars[0].x - bars[0].w, p.y, 0.4);
    p.mark('pose').do('look', 0.9, { f: 1 });
    for (const b of bars) p.jump(b.x, b.ledge, 0.35);
    p.do('cheer', 1.2, { f: 1 });
  };
  z.path = (p) => {
    p.from(...L.K3).jump(kx0 + P(1.4, 1.1), kl, P(1.0, 0.4));
    if (!tall) p.walk(cx - 11.5, kl);
    p.mark('go')
      .walk(cord, kl)
      .climb(stage[0].fy + 0.2, 4.6);
    for (const [i, s] of stage.entries()) {
      if (!tall && i) p.walk(stage[i - 1].X + stage[i - 1].w * 0.42, stage[i - 1].fy);
      p.jump(s.X - s.w * 0.36, s.fy, i ? 0.6 : 0.3);
      if (s.bars) climbBars(p, s.bars);
      else if (i) p.do('look', 2.0, { f: 1 });
      else p.do('light', 1.0, { f: 1 }).do('cheer', 0.8, { f: 1 });
      if (!s.bars && i === stage.length - 1) p.mark('pose').do('look', 1.4, { f: 1 });
    }
    if (!tall) p.jump(cx + 12.8, kl, 0.5).walk(cx - 11.5, kl, 6);
    else p.jump(cx + 1.8, kl, 0.5).walk(kx0 + 1.1, kl, 6);
    p.mark('end').walk(L.K4[0], kl, 6.5);
  };
}
