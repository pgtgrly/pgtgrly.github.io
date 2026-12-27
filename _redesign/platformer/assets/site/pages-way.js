/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way from page to page.

export function way({ L, tall, coin, cx, z, w, order, pages, chain, tag }) {
  if (!tall) {
    const c1 = coin(z, cx - 13.2, -4.6, 0, 0.9),
      c2 = coin(z, cx - 10.6, -3.3, 1, 0.9),
      X = chain(cx - 4.35, pages[3].top, pages[1].top - 0.1);
    L.K5 = [tag[0] + tag[2] - 0.2, tag[1]];
    z.path = (p) => {
      const pg = (i) => pages[i],
        btn = (o, d) =>
          p
            .jump(
              o.bx,
              z.ledges.find((l) => l.page === o && l.x1 - l.x0 < 3),
              0.9,
            )
            .do('stomp', 1.0, { f: d })
            .jump(o.bx + d * 1.1, o.top, 0.25);
      p.from(...L.K4)
        .jump(c1[0], c1[1], 0.8)
        .jump(c2[0], c2[1], 0.7)
        .jump(pg(3).X - w / 2 + 0.5, pg(3).top, 0.7)
        .mark('go')
        .walk(X, pg(3).top)
        .climb(pg(0).top + 0.1, 4.4)
        .jump(pg(0).X + w / 2 - 0.3, pg(0).top, 0.4);
      btn(pg(0), 1);
      p.jump(pg(1).X - w / 2 + 0.5, pg(1).top, 0.9)
        .mark('pose')
        .walk(pg(1).X + 0.6, pg(1).top);
      btn(pg(1), 1);
      p.jump(pg(2).X - w / 2 + 0.5, pg(2).top, 0.8);
      p.walk(pg(2).X - 0.6, pg(2).top).do('look', 0.8, { f: 1 });
      p.walk(pg(2).X - w / 2 + 0.3, pg(2).top).jump(pg(4).X + 1.0, pg(4).top, 0.4);
      btn(pg(4), -1);
      p.walk(pg(4).X - w / 2 + 0.4, pg(4).top).jump(pg(3).X + w / 2 - 0.5, pg(3).top, 0.7);
      btn(pg(3), -1);
      p.walk(pg(3).X - w / 2 + 0.5, pg(3).top).mark('end');
      p.walk(pg(3).X + w / 2 - 0.4, pg(3).top, 6.5)
        .jump(pg(4).X - w / 2 + 0.5, pg(4).top, 0.7)
        .walk(pg(4).X + w / 2 - 0.3, pg(4).top, 6.5)
        .jump(L.K5[0], L.K5[1], 0.6);
    };
  } else {
    const xs = [1, 2, 3, 4].map((k) => {
      const a = pages[order[k - 1]],
        b = pages[order[k]],
        X = b.X > cx ? cx - 5.0 : cx + 5.0;
      return chain(X, a.top, b.top - 0.1);
    });
    L.K5 = [pages[0].X + w / 2 - 0.1, pages[0].top];
    const c0 = coin(z, cx - 7.7, -7.3, 1, 0.8);
    z.path = (p) => {
      const o0 = pages[order[0]];
      p.from(...L.K4)
        .jump(c0[0], c0[1], 0.6)
        .jump(o0.X - w / 2 + 0.5, o0.top, 0.8);
      const goUp = (f) =>
        order.forEach((k, i) => {
          const o = pages[k];
          if (i) {
            p.walk(xs[i - 1], p.y, f ? 7 : 5.2)
              .climb(o.top + 0.05, f ? 9 : 4.8)
              .jump(o.X + (o.X > cx ? -1 : 1) * (w / 2 - 0.4), o.top, 0.35);
          }
          if (!f && i % 2 === 0)
            p.walk(o.bx - 1.2, o.top)
              .jump(
                o.bx,
                z.ledges.find((l) => l.page === o && l.x1 - l.x0 < 3),
                0.8,
              )
              .do('stomp', 0.9, { f: 1 })
              .jump(o.bx - 1.1, o.top, 0.25);
          if (i === 2 && !f)
            p.walk(o.X + w / 2 - 0.3, o.top)
              .mark('pose')
              .do('look', 1.4, { f: -1 });
        });
      goUp(0);
      const t0 = pages[0];
      p.mark('go')
        .do('look', 2.4, { f: 1 })
        .walk(t0.X - w / 2 + 0.5, t0.top)
        .do('sit', 2.4, { f: 1 })
        .walk(p.x + 5, t0.top)
        .do('wave', 1.6, { f: 1 });
      const e = p.legs.find((l) => l.t0 >= p.marks.go);
      p.walk(e.fn(0).x, t0.top)
        .mark('end')
        .walk(...L.K5);
    };
  }
}
