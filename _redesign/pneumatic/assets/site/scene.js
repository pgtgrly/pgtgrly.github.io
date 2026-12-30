// The house with its pipe. layout.js says where everything is, mail.js and word.js move the letters, engine.js draws, and
// drive.js says when.
import { surface } from './surface.js';
import { card } from './stage/card.js';
import { level } from './stage/levels.js';
import { ahead } from './stage/ahead.js';
import { engine } from './engine.js';
import { around } from './around.js';
import { blinds, prints } from './prints.js';
import { ROOMS, SUN } from './rooms.js';
import { layout } from './layout.js';
import { clay } from './clay.js';
import { walls } from './walls.js';
import { front } from './front.js';
import { botch, fetch } from './crew.js';
import { list as apps } from './words.js';
import { letter, skin } from './gold.js';
import { lens } from './lens.js';
import { way } from './way.js';
import { mail } from './mail.js';
import { word } from './word.js';
import { drive } from './drive.js';
import { max, min, mix } from './paintbox.js';

const canvas = document.querySelector('.world');
const HOW = {
  full: { sides: 44, shade: [1024, 1024], step: 1 },
  light: { sides: 26, shade: [512, 768], step: 2 },
};
const NAME = [...document.querySelector('h1').textContent.replace(/\s/g, '').toUpperCase()];
const FACE = "'Josefin Sans'";

// where each letter of the heading is on the page
function written(h1) {
  const text = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT),
    size = parseFloat(getComputedStyle(h1).fontSize),
    out = [];
  const c = document.createElement('canvas').getContext('2d');
  c.font = `700 ${size}px ${FACE}`;
  const m = c.measureText('H');
  for (let node = text.nextNode(); node; node = text.nextNode())
    for (let i = 0; i < node.length; i++) {
      if (!node.data[i].trim()) continue;
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect(),
        middle = (r.top + r.bottom) / 2 + scrollY;
      out.push({
        x: r.left + scrollX,
        line: middle + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2,
        size,
      });
    }
  return out;
}

async function start() {
  if (!(await surface(canvas, { depth: true, colour: false, antialias: true }))) return;
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    how = HOW[level.now] ?? HOW.light,
    next = ahead();
  const g = engine(kit, how);
  const signs = [...new Set(NAME)],
    order = NAME.map((q) => signs.indexOf(q));
  await document.fonts.load(`700 100px ${FACE}`, NAME.join(''));
  const list = [];
  for (const q of signs)
    next.add(function* () {
      const l = yield* letter(q, FACE);
      l.skin = skin(l, how.step);
      list.push(l);
    });

  const tiles = [...new Set([...(apps.find((a) => a.spell)?.spell.join('') ?? ''), ...NAME])];
  let env, holes, printed;
  next.add(() => (env = around(kit, ROOMS)));
  next.add(() => blinds(kit)).then((t) => (holes = t));
  next.add(() => prints(kit, { name: NAME, tiles, apps, face: FACE })).then((t) => (printed = t));
  await next.hurry();
  g.letters(list, order);
  g.rooms(ROOMS, SUN);
  await kit.ready();

  let k, pipe, post, name, parts = [], rooms = []; // prettier-ignore
  // where the letters are in the pipe when the page is at `scroll`
  let leads = [];
  const leadAt = (y) => {
    const i = Math.max(
        0,
        leads.findLastIndex((q) => q[0] <= y),
      ),
      [a, b] = [leads[i], leads[i + 1] ?? leads[i]];
    return b[0] === a[0] ? a[1] : mix(a[1], b[1], (y - a[0]) / (b[0] - a[0]));
  };
  // the visitor's eye. The wall stays where the page is, whatever the eye does
  function look(s) {
    const { W, H, y } = s;
    const [cx, cy] = [W / 2, -(y + H / 2)];
    const [ex, ey] = [cx + k.eye.x, cy + k.eye.y];
    return lens({ at: [ex, ey, k.far], far: k.far, shift: [ex - cx, ey - cy] }, W, H);
  }
  function build(s) {
    const { W, H, frames } = s;
    const marks = written(document.querySelector('h1')).map((m, i) => {
      const l = list[order[i]];
      return { x: m.x + l.x * m.size, dx: l.x * m.size - m.w / 2, y: m.line - l.y * m.size, line: m.line, size: m.size, w: l.wide * m.size, h: l.tall * m.size }; // prettier-ignore
    });
    k = layout({ W, H, frames, name: marks });
    pipe = way(k.corners);
    post = mail(pipe, { looks: order });
    g.state = g.lay(pipe);
    const mouth = pipe.at(0);
    name = word({
      places: marks.map((m) => ({ ...m, y: -m.y, z: 17 * k.e })),
      mouth: mouth.p.map((v, i) => v - mouth.t[i] * 22 * k.e),
      mail: post,
      e: k.e,
    });
    let bones = 1;
    const c = clay();
    Object.assign(k, {
      c,
      pipe,
      post,
      word: name,
      eye: { x: 0, y: 0 },
      awake: 6,
      bone: () => bones++,
      set: g.set,
      tell: (what, power = 1, more) =>
        document.dispatchEvent(new CustomEvent('noise', { detail: { what, power, ...more } })),
    });
    k.crew = {
      botch: botch({ ...k, size: 1.12 * k.e }),
      fetch: fetch({ ...k, size: 1.15 * k.e }),
    };
    rooms = [walls(k), front(k)];
    for (const b of parts) b.drop();
    parts = [g.lumps(c.done())];
    // the last letter leaves the board as soon as the page moves, and all of them are where the reader is
    leads = [[0, -1]];
    const dist = (page) => pipe.nearestTo([k.at, -page, 42 * k.e]);
    frames.forEach((f, i) => {
      if (!i) return leads.push([H * 0.03, 10], [H * 0.5, dist(f.end + H * 1.05)]);
      leads.push([f.top, dist(f.top + H * 0.86)]);
      if (f.end > f.top + 1) leads.push([f.end, dist(f.end + H * 0.86)]);
    });
    leads = leads.filter((q, i) => !i || q[0] > leads[i - 1][0]);
  }
  window.debug = { get all() { return { k, pipe, post, name, leads, g }; } }; // prettier-ignore

  await drive(gl, canvas, {
    level() {},
    size: build,
    jump(s) {
      post.lead = leadAt(s.y);
      name.jump();
      post.jump();
      for (let i = 0; i < NAME.length; i++) if (post.out[i]) post.fat[i] = 0;
    },
    step(s, dt) {
      post.lead = leadAt(s.y);
      k.awake = Math.abs(s.speed) > 0.01 ? 6 : max(0, k.awake - dt);
      if (level.now === 'full' || s.held) k.awake = 6;
      let moves = name.step(dt);
      post.step(dt);
      moves ||= !post.calm();
      for (const r of rooms) if (r.step?.(dt, s)) moves = true;
      return moves;
    },
    draw(s) {
      const eye = look(s),
        { W, H, y } = s;
      name.write(g.knots);
      let [from, to] = [Infinity, -1];
      pipe.slices.forEach((q, i) => {
        const [a, b, big] = eye.seen(...q.p);
        const m = 120 * big;
        if (big > 0 && a > -m && a < W + m && b > -m && b < H + m) [from, to] = [min(from, i), max(to, i)];
      });
      if (to < 0) from = to = 0;
      from = max(0, from - 1);
      to = min(pipe.slices.length - 1, to + 1);
      post.write(g.state, from, to);
      g.draw(eye, {
        batches: parts,
        from,
        to,
        letters: y < s.frames[0].end + H * 1.2,
        haze: [0.6, 0.75, 0.8, -30],
        back: [0.6, 0.8, 0.8],
        area: [-60, W + 60, -y - H - 60, -y + 60],
        around: env,
        blinds: holes,
        prints: printed,
        puff: 9.5 * k.e,
        time: s.t,
      });
    },
    tap() {},
    press() {},
    change() {},
  });
}
start().catch((error) => {
  document.documentElement.classList.remove('lit', 'developing');
  console.error(error);
});
