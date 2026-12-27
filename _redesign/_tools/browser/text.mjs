/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Can every line on the screen be read? Finds text that is cut off, covers other text, is too small, or too faint.
const SMALLEST = 13.5; // px
const FAINT = 4.5; // how far text must stand out from what is behind it (WCAG AA)
const FAINT_LARGE = 3; // the same for text over 24 px, or 18.5 px and bold

// Runs in the page: one entry for every line of text in view. `passing`: the page is on its way down, and words
// that are just going under a bar that stays where it is will come out again. Not when they stay where they are too.
// 'foot': the same, but only for a bar at the foot, because the page is at its top and can't go further up.
// A bar with `data-over` is made for that: on every screen the page runs on under it. So do words that a scene lays into
// its picture (a matrix3d): they are fixed for the browser, but travel with the picture.
export function lines(passing) {
  const W = innerWidth,
    H = innerHeight,
    out = [],
    brush = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  const rgba = (css) => {
    brush.clearRect(0, 0, 1, 1);
    brush.fillStyle = css;
    brush.fillRect(0, 0, 1, 1);
    return [...brush.getImageData(0, 0, 1, 1).data];
  };
  // how strongly an element shows, the box that cuts it off, and the part that shows of a strip that scrolls sideways
  const around = (e) => {
    let shows = 1,
      box = [0, 0, W, H],
      strip = null,
      blends = false;
    for (let a = e; a && a !== document.documentElement; a = a.parentElement) {
      const s = getComputedStyle(a);
      shows *= +s.opacity;
      blends ||= s.mixBlendMode !== 'normal';
      if (s.clipPath !== 'none' || s.clip !== 'auto') shows = 0;
      if (a === document.body) continue;
      const z = a.getBoundingClientRect();
      if (/hidden|clip/.test(s.overflowX + s.overflowY)) {
        if (z.width < 4 || z.height < 4) shows = 0;
        box = [
          Math.max(box[0], z.left),
          Math.max(box[1], z.top),
          Math.min(box[2], z.right),
          Math.min(box[3], z.bottom),
        ];
      }
      if (/auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 2) strip = [z.left, z.right];
      if (/auto|scroll/.test(s.overflowY) && a.scrollHeight > a.clientHeight + 2)
        [box[1], box[3]] = [Math.max(box[1], z.top), Math.min(box[3], z.bottom)];
    }
    return { shows, box, strip: strip || [-1e9, 1e9], blends };
  };
  const scale = (e) => {
    while (e && !e.offsetWidth) e = e.parentElement;
    if (!e) return 1;
    const r = e.getBoundingClientRect();
    const by = Math.sqrt((r.width * r.height) / (e.offsetWidth * e.offsetHeight));
    return Math.abs(by - 1) < 0.02 ? 1 : by; // offsetWidth is a round number: that little says nothing
  };
  const stays = (a) => {
    while (a && !/fixed|sticky/.test(getComputedStyle(a).position)) a = a.parentElement;
    return a;
  };
  const lets = (bar) =>
    passing === true ||
    (passing === 'foot' && bar.getBoundingClientRect().top > H / 2) ||
    bar.matches('[data-over]');
  const under = (e, x, ys) => {
    const held = stays(e),
      laid = held && /matrix3d/.test(held.style.transform);
    if (held && !laid) return false;
    return ys.some((y) => {
      const a = stays(document.elementFromPoint(x, y));
      return a && !a.contains(e) && (laid ? a.matches('[data-over]') : lets(a));
    });
  };
  // Words on something that leans: the box round a line of them is much taller than the line. For each line, the middle of
  // its first letter and of its last one, and how tall a letter's box is.
  const turned = (e) => {
    for (let a = e; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.rotate !== 'none') return true;
      if (s.transform === 'none') continue;
      const m = new DOMMatrixReadOnly(s.transform);
      if (!m.is2D || Math.abs(m.b) > 1e-3 || Math.abs(m.c) > 1e-3) return true;
    }
    return false;
  };
  const leans = (t) => {
    const out = [],
      range = document.createRange();
    let last = 1e9;
    for (let i = 0; i < t.length; i++) {
      if (!t.data[i].trim()) continue;
      range.setStart(t, i);
      range.setEnd(t, i + 1);
      const r = range.getClientRects()[0];
      if (!r) continue;
      const x = (r.left + r.right) / 2,
        y = (r.top + r.bottom) / 2;
      if (x < last - 2) out.push([x, y, x, y, r.height]);
      else out.at(-1).splice(2, 2, x, y);
      last = x;
    }
    return out;
  };
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const ids = new Map();
  for (let t; (t = texts.nextNode());) {
    const e = t.parentElement;
    if (document.documentElement.hasAttribute('data-starting') && !e.closest('#first-view, .exits')) {
      const r = e.getBoundingClientRect();
      if (r.bottom <= document.getElementById('first-view').getBoundingClientRect().bottom) continue;
    }
    // a hidden `pre` is a drawing made of letters, not words. `data-far`: a sign seen from far, whose words are for the next
    // stop, or a whole stop (`.stop[data-far]`) that the visitor has yet to come close to
    if (
      !t.data.trim() ||
      e.closest(
        'script, style, noscript, template, svg, .skip, .vh, dialog:not([open]), [aria-hidden="true"] pre, [aria-hidden="true"][data-far], .stop[data-far]',
      )
    )
      continue;
    if (!e.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true })) continue;
    const { shows, box, strip, blends } = around(e);
    if (shows < 0.3) continue;
    const s = getComputedStyle(e),
      px = parseFloat(s.fontSize) * scale(e),
      colour = rgba(s.webkitTextFillColor),
      range = document.createRange();
    if (!ids.has(e)) ids.set(e, ids.size);
    range.selectNodeContents(t);
    const lean = turned(e) ? leans(t) : [];
    // a large first letter with a colour and a ground of its own
    const initial =
      getComputedStyle(e, '::first-letter').color !== s.color &&
      e.textContent.trim().startsWith(t.data.trim());
    // `data-beside`: the next thing in a row, which may run off the screen
    const beside = !!e.closest('[data-beside]');
    for (const [i, q] of [...range.getClientRects()].entries()) {
      const [left, right] = [Math.max(q.left, strip[0]), Math.min(q.right, strip[1])];
      if (
        right - left < 3 ||
        q.bottom < box[1] + 2 ||
        q.top > box[3] - 2 ||
        left >= box[2] ||
        right <= box[0]
      )
        continue;
      if (under(e, (left + right) / 2, [q.top + 1, (q.top + q.bottom) / 2, q.bottom - 1])) continue;
      out.push({
        id: ids.get(e),
        whole: q.left >= box[0] - 1 && q.right <= box[2] + 1 && q.top >= box[1] - 1 && q.bottom <= box[3] + 1,
        copy: !e.closest('nav, .exits, .aside, button, [role="navigation"]'),
        href: e.closest('a')?.getAttribute('href'),
        says: t.data.trim().replace(/\s+/g, ' ').slice(0, 40),
        at: [left, Math.max(q.top, box[1]), right, Math.min(q.bottom, box[3])], // what shows of it in a list that scrolls
        lean: lean.find(
          ([x, y]) =>
            x > q.left - 1 && x < q.right + 1 && y > q.top - 1 && y < q.bottom + 1 && x - q.left < q.height,
        ),
        box,
        px,
        colour,
        shows,
        sliver: Math.min(q.bottom, box[3]) - Math.max(q.top, box[1]) < q.height * 0.6, // the edge of the screen runs through it
        large: px >= 24 || (px >= 18.5 && +s.fontWeight >= 700),
        beside,
        // drawn in some other way than in one colour, or the scene has the same words in paint right under them
        painted:
          (initial && !i) ||
          blends ||
          s.webkitBackgroundClip === 'text' ||
          parseFloat(s.webkitTextStrokeWidth) > 1 || // letters with a line round them
          !!e.closest('[data-painted]'),
      });
    }
  }
  // which elements sit inside which: a word in bold does not cover its own sentence
  const list = [...ids.keys()];
  for (const line of out)
    line.inside = list.flatMap((e, i) => (e !== list[line.id] && e.contains(list[line.id]) ? [i] : []));
  return out;
}

function cutOff({ at, box, says, beside }) {
  if (beside) return [];
  const over = Math.max(at[2] - box[2], box[0] - at[0]);
  return over > 2 ? [`“${says}” is cut off by ${Math.round(over)} px`] : [];
}

function covers(a, b) {
  if (a.beside || b.beside) return false;
  if (a.id === b.id || a.inside.includes(b.id) || b.inside.includes(a.id)) return false;
  // a line's box is taller than its letters: count the part where the letters are, in the middle of what they share
  const from = Math.max(a.at[0], b.at[0]),
    x = Math.min(a.at[2], b.at[2]) - from;
  const tall = ({ at, lean }) => {
      let [top, foot] = [at[1], at[3]];
      if (lean) {
        const [x0, y0, x1, y1, h] = lean,
          y = x1 - x0 > 1 ? y0 + ((from + x / 2 - x0) * (y1 - y0)) / (x1 - x0) : y0;
        [top, foot] = [y - h / 2, y + h / 2];
      }
      return [top + (foot - top) * 0.16, foot - (foot - top) * 0.12];
    },
    [p, q] = [tall(a), tall(b)],
    y = Math.min(p[1], q[1]) - Math.max(p[0], q[0]),
    low = Math.min(p[1] - p[0], q[1] - q[0]);
  return x > 6 && y > low * 0.45;
}

// Runs in the page: buttons and links that lie partly under another one, so that a press goes to the wrong one.
function buried(passing) {
  const says = (e) => (e.ariaLabel || e.textContent).trim().replace(/\s+/g, ' ').slice(0, 40);
  const stays = (a) => {
    while (a && !/fixed|sticky/.test(getComputedStyle(a).position)) a = a.parentElement;
    return a;
  };
  const lets = (bar) =>
    passing === true ||
    (passing === 'foot' && bar.getBoundingClientRect().top > innerHeight / 2) ||
    bar.matches('[data-over]');
  // faded or cut away with something it is in: nobody sees it, and nobody presses it
  const away = (e) => {
    for (let a = e; a; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (/^inset\(50%/.test(s.clipPath) || +s.opacity < 0.05) return true;
    }
    return false;
  };
  // scrolled or cut out of the box it is in
  const cut = (e, x, y) => {
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const r = a.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) return true;
    }
    return false;
  };
  const out = [];
  for (const e of document.querySelectorAll('a[href], button')) {
    const r = e.getClientRects()[0];
    if (!r || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    if (getComputedStyle(e).pointerEvents === 'none' || away(e)) continue; // put away: a press goes through it anyway
    for (const along of [0.25, 0.5, 0.75]) {
      const [x, y] = [r.left + r.width * along, r.top + r.height / 2];
      if (cut(e, x, y)) continue;
      const top = document.elementFromPoint(x, y)?.closest('a[href], button');
      if (!top || top === e || top.contains(e) || e.contains(top)) continue;
      // `data-nested`: links to things that stand one in front of another, as in a picture
      if (e.closest('[data-nested]')?.contains(top)) continue;
      const held = stays(e);
      const goes = !held || (passing === true && getComputedStyle(held).position === 'sticky');
      if (stays(top) && goes && lets(stays(top))) continue;
      if (held && /matrix3d/.test(held.style.transform) && stays(top)?.matches('[data-over]')) continue;
      out.push(`“${says(top)}” covers part of “${says(e)}”`);
      break;
    }
  }
  return out;
}

// Runs in an empty page: how far each line stands out from what is behind its letters. `shown` and `hidden` are pictures of
// the screen with and without the letters, `again` a later one with them: where they differ, there is a letter. Counts the
// worst tenth of those places.
async function contrasts({ shown, hidden, again, list }) {
  const pixels = async (png) => {
    const picture = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob()),
      c = new OffscreenCanvas(picture.width, picture.height).getContext('2d', { willReadFrequently: true });
    c.drawImage(picture, 0, 0);
    return c;
  };
  const [A, B, C] = [await pixels(shown), await pixels(hidden), again && (await pixels(again))],
    { width, height } = A.canvas,
    part = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
    light = (r, g, b) => 0.2126 * part(r / 255) + 0.7152 * part(g / 255) + 0.0722 * part(b / 255);
  return list.map(({ at: [x0, y0, x1, y1], colour: [r, g, b, a] }) => {
    const h = y1 - y0,
      X = Math.max(0, Math.round(x0)),
      Y = Math.max(0, Math.round(y0 + h * 0.18)), // the middle of the line, clear of an underline
      w = Math.min(width, Math.round(x1)) - X,
      v = Math.min(height, Math.round(y1 - h * 0.18)) - Y;
    if (w < 2 || v < 2) return 99;
    const with_ = A.getImageData(X, Y, w, v).data,
      ground = B.getImageData(X, Y, w, v).data,
      later = (C || A).getImageData(X, Y, w, v).data,
      o = a / 255,
      all = [],
      letters = [];
    for (let i = 0; i < ground.length; i += 4) {
      const [R, G, Z] = [ground[i], ground[i + 1], ground[i + 2]],
        back = light(R, G, Z),
        text = light(r * o + R * (1 - o), g * o + G * (1 - o), b * o + Z * (1 - o)),
        far = (Math.max(back, text) + 0.05) / (Math.min(back, text) + 0.05);
      all.push(far);
      // a letter brings its place nearer to its own colour; anything else that changed is the picture moving
      const off = (p, q, s) => Math.abs(p - r) + Math.abs(q - g) + Math.abs(s - b);
      const nearer = (P) => off(R, G, Z) - off(P[i], P[i + 1], P[i + 2]) > 60;
      if (nearer(with_) && nearer(later)) letters.push(far);
    }
    // too few: the letters can hardly be seen. Too many: the picture moved in between. Then the whole line counts
    const counted = letters.length > all.length * 0.02 && letters.length < all.length * 0.6 ? letters : all;
    return counted.sort((p, q) => p - q)[Math.floor(counted.length / 10)];
  });
}

const HIDE =
  '*, *::before, *::after { -webkit-text-fill-color: transparent !important; transition: none !important; }';

// The lines that are too faint. `desk` is an empty page to work the pictures out in.
async function faint(page, desk, all, path) {
  const list = all.filter((t) => t.shows > 0.9 && t.colour[3] > 100 && !t.painted && !t.sliver);
  if (!list.length && !path) return [];
  const picture = async (path) =>
    (await page.screenshot({ path, scale: 'css', timeout: 60000 })).toString('base64');
  const shown = await picture(path);
  if (!list.length) return [];
  // not page.addStyleTag: on a page without scripts it waits for ever
  const style = await page.evaluateHandle(
    (css) => document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css })),
    HIDE,
  );
  const hidden = await picture();
  const need = (t) => (t.large ? FAINT_LARGE : FAINT),
    poor = (by) => list.flatMap((t, i) => (by[i] < need(t) - 0.05 ? [[t, by[i]]] : []));
  let found = poor(await desk.evaluate(contrasts, { shown, hidden, list }));
  if (found.length) {
    // to be sure, two more pictures. One without the letters' shadows either: letters that glow stand out from what is
    // round the glow. And one with the letters: a lamp that blinks beside them is not a letter
    await style.evaluate((s, css) => (s.textContent = css), HIDE + '* { text-shadow: none !important; }');
    const bare = await picture();
    await style.evaluate((s) => (s.textContent = '*, *::before, *::after { transition: none !important; }'));
    const again = await picture(),
      a = await desk.evaluate(contrasts, { shown, hidden, again, list }),
      b = await desk.evaluate(contrasts, { shown, hidden: bare, again, list });
    found = poor(a.map((far, i) => Math.max(far, b[i])));
  }
  await style.evaluate((s) => s.remove());
  return found.map(([t, far]) => `“${t.says}” is too faint: ${far.toFixed(1)}, should be ${need(t)}`);
}

// Everything that is wrong with the text on the screen right now.
export async function read(page, { desk, only = null, passing = false, path } = {}) {
  const all = await page.evaluate(lines, passing),
    overlap = await page.evaluate(buried, passing),
    out = { 'cut off': all.flatMap(cutOff), overlap, 'text size': [], contrast: [], sideways: [] };
  all.forEach((a, i) => {
    for (const b of all.slice(i + 1))
      if (covers(a, b)) out.overlap.push(`“${a.says}” and “${b.says}” lie on top of each other`);
  });
  for (const t of all)
    if (t.shows > 0.9 && t.px < SMALLEST - 0.1)
      out['text size'].push(`“${t.says}” is ${t.px.toFixed(1)} px, should be ${SMALLEST}`);
  if (desk) out.contrast = await faint(page, desk, all, path);
  // a phone shows a page that is too wide smaller, so there its window says how wide it is
  const wide = await page.evaluate(
    () => Math.max(document.documentElement.scrollWidth, innerWidth) - Math.min(innerWidth, screen.width),
  );
  if (wide > 1) out.sideways.push(`the page is ${wide} px wider than the screen`);
  return Object.entries(out)
    .filter(([kind]) => !only || only.includes(kind))
    .flatMap(([kind, list]) => [...new Set(list)].map((what) => [kind, what]));
}
