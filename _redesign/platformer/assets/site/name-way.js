/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way over the rooftops, and the short tour for the strip on other pages.

export function ways({ tall, z, PX, letters, top, mid, base, A2, P1, N1, A1, V1, G1, A3, R2, G2, LX, RX }) {
  z.path = (p) => {
    const l = letters,
      ch = (i) => [l[i].x, l[i].x + l[i].w],
      tx = tall ? 0.5 : 1;
    const c = tall ? 0.34 : 0.56,
      run = (from) => {
        p.walk(ch(0)[1] - c, top);
        p.jump(ch(1)[0] + 0.2, top, 0.45);
        p.walk(ch(1)[1] - c, top);
        const a = A2.x + A2.w / 2;
        p.jump(a, top, tall ? 0.5 : 0.7);
        p.jump(ch(3)[0] + 0.25 * tx, top, tall ? 0.5 : 0.55);
        p.jump(ch(3)[1] - 0.4 * tx, top, tall ? 0.6 : 0.6);
        const a4 = A1.x + A1.w / 2;
        p.jump(a4, top, 0.45);
      };
    p.from(P1.x + P1.w * 0.42, top)
      .do('sleep', 1.4)
      .do('look', 0.9, { f: 1 })
      .mark('loop')
      .do('wave', 1.5, { f: 1 })
      .mark('go');
    run();
    const vb = V1.y + V1.h;
    p.jump(V1.x + 0.36 * tx, vb, 0.55);
    p.jump(V1.x + V1.w - 0.36 * tx, vb, 0.6);
    p.do('look', 0.8, { f: 1 }).mark('split');
    p.jump(RX, top - 1.3, 0.3)
      .slide(base, 9)
      .mark('down');
    p.walk(tall ? 5.2 : 9.2, base).do('idle', 0.8, { f: -1 });
    if (tall) {
      p.jump(G2.x + G2.w * 0.72, base + 6.3 * 0.47, 0.5);
      p.jump(G2.x + G2.w * 0.55, mid, 0.55);
    } else {
      p.walk(6.9, base).swing(z.rope, 3, G2.x + G2.w - 0.9, mid, 0.45);
    }
    p.walk(G2.x + c, mid);
    p.jump(R2.x + R2.w - c, mid, 0.45).walk(R2.x + 0.2, mid);
    p.jump(A3.x + A3.w / 2, mid, 0.6)
      .jump(G1.x + G1.w - c, mid, 0.6)
      .walk(z.bomb.x + (tall ? 0.95 : 1.35), mid)
      .do('light', 0.9, { f: -1, cue: 'spark' })
      .walk(G1.x + c * 1.2, mid, 6.4);
    p.jump(LX, mid + 1.2, 0.3)
      .climb(top, 3.8)
      .jump(P1.x + 0.3, top, 0.3)
      .walk(P1.x + P1.w * 0.42, top)
      .mark('end');
    run();
    p.jump(V1.x + 0.36 * tx, vb, 0.45)
      .jump(V1.x + V1.w - 0.36 * tx, vb, 0.6)
      .jump(RX, top - 1.3, 0.3)
      .slide(base, 9)
      .walk(PX[1] - 0.15, base);
  };
  // the short tour along the rooftops, for the strip at the head of the inner pages
  z.tour = (p) => {
    const l = letters,
      c = 0.56,
      xs = [
        [0, l[0].x + 1],
        [0, l[0].x + l[0].w - c],
        [1, l[1].x + 0.2],
        [1, l[1].x + l[1].w - c],
        [2, l[2].x + l[2].w / 2],
        [3, l[3].x + 0.25],
        [3, l[3].x + l[3].w - 0.4],
        [4, l[4].x + l[4].w / 2],
        [5, l[5].x + 0.36],
        [5, l[5].x + l[5].w - 0.36],
      ],
      go = (a, b) => (a[0] === b[0] && a[0] < 2 ? p.walk(b[1], top, 5) : p.jump(b[1], top, 0.5));
    p.from(xs[0][1], top).do('wave', 1.6, { f: 1 }).mark('go');
    for (let i = 1; i < xs.length; i++) go(xs[i - 1], xs[i]);
    p.do('look', 1.6, { f: 1 }).do('sit', 4, { f: -1 });
    for (let i = xs.length - 1; i; i--) go(xs[i], xs[i - 1]);
    p.do('look', 1.2, { f: -1 }).do('idle', 1.4, { f: 1 }).mark('end').do('idle', 0.2);
  };
}
