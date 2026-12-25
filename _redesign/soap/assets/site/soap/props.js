// The few solid things in the room: letter tiles, a penguin and the studio's bomb.
import * as T from '../kit/three.min.js';
import { paint, at, join, ball, can, box, ring, blob } from '../kit/geo.js';
import { smin } from '../kit/shape.js';
import { bomb, BRAND } from '../kit/studio.js';
import { solid } from './optics.js';
import { tiles as spelt } from '../words.js';

export function props(u) {
  const c = document.createElement('canvas');
  const many = Math.max(1, spelt.length);
  c.width = many * 128;
  c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, 128);
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font =
    '800 100px "Arial Rounded MT Bold", Nunito, "Varela Round", Inter, "Helvetica Neue", Arial, sans-serif';
  spelt.forEach((l) => x.fillText(l.letter, l.i * 128 + 64, 69, 104));
  const tex = new T.CanvasTexture(c);
  tex.anisotropy = 4;
  const uT = { value: tex };
  const plain = solid(u),
    tile = solid(
      { ...u, uT },
      'if(vM.z<-.5){vM_;}'.replace('vM_', 'c=mix(c,vec3(.02,.05,.16),texture2D(uT,vUv).r)'),
      'uniform sampler2D uT;',
    );
  tile.fragmentShader = tile.fragmentShader.replace('c*vM.z', 'c*max(vM.z,0.)');
  const tiles = spelt.map(({ i, late }) => {
    const g = paint(box(1, 1, 0.5, 0.17, 5), !late ? '#ffc02e' : '#f8fbff', 0.25),
      p = g.attributes.position,
      n = g.attributes.normal,
      uv = g.attributes.uv,
      m = g.attributes.aM;
    for (let k = 0; k < p.count; k++) {
      const f = n.getZ(k) > 0.6;
      uv.setXY(k, (i + 0.5 + p.getX(k) * 1.12) / many, 0.5 + p.getY(k) * 1.12);
      if (f) m.setZ(k, -1);
    }
    const o = new T.Mesh(g, tile);
    return o;
  });
  const bl = '#3f97e6',
    fz = [
      paint(
        blob(
          (X, Y, Z) =>
            smin(
              Math.hypot(X / 0.62, (Y - 0.82) / 0.8, Z / 0.58) * 0.6 - 0.6,
              Math.hypot(X, Y - 1.72, Z) - 0.46,
              0.3,
            ),
          [-0.9, -0.2, -0.9],
          [0.9, 2.4, 0.9],
          0.07,
        ),
        bl,
        0.35,
      ),
      paint(at(ball(0.5, 24, 16), 0, 0.78, 0.17, 0, 0, 0, [0.94, 1.3, 0.92]), '#f6fbff', 0.5),
      paint(at(ball(0.31, 20, 14), 0, 1.7, 0.2, 0, 0, 0, [1.12, 0.9, 0.95]), '#f6fbff', 0.5),
      ...[-1, 1].flatMap((s) => [
        paint(at(ball(0.082, 12, 10), s * 0.16, 1.8, 0.47), '#10151e', 0.05),
        paint(at(ball(0.028, 8, 6), s * 0.16 + 0.03, 1.835, 0.545), '#ffffff', 0.2),
        paint(at(ball(0.21, 14, 10), s * 0.27, 0.06, 0.22, 0, 0, 0, [1, 0.42, 1.5]), '#ff9f1e', 0.4),
        paint(at(ball(0.3, 16, 12), s * 0.66, 0.98, 0, 0, 0, s * 0.5, [0.34, 1.2, 0.8]), bl, 0.35),
      ]),
      paint(at(new T.ConeGeometry(0.13, 0.32, 14), 0, 1.62, 0.6, Math.PI / 2), '#ff9f1e', 0.3),
    ];
  const fizz = new T.Mesh(join(fz), plain),
    b = bomb(),
    P = [
      paint(b.body, '#15171c', 0.12),
      paint(b.cap, '#1b1d22', 0.2),
      paint(b.fuse, '#2b2624', 0.6),
      paint(b.crack, BRAND.ivory, 0.5, 0, 0.5),
    ],
    body = new T.Group();
  body.add(new T.Mesh(join(P), plain));
  const star = b.star;
  star.translate(-b.end.x, -b.end.y, 0);
  const spark = new T.Mesh(paint(star, BRAND.ivory, 0.35, 0, 0.25), plain);
  spark.position.copy(b.end);
  body.add(spark);
  body.end = spark;
  const badge = new T.Mesh(
    join([
      paint(at(can(1.52, 1.52, 0.14, 72), 0, 0, 0, Math.PI / 2), BRAND.orange, 0.3),
      paint(at(ring(1.62, 0.13, 72, 12), 0, 0, 0.02), BRAND.ivory, 0.3),
    ]),
    plain,
  );
  const mini = new T.Mesh(join([paint(bomb({ fine: 0.4 }).body, '#15171c', 0.12)]), plain);
  return { tiles, fizz, body, badge, plain, mini };
}
