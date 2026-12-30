/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that is seen, put on the bench from the far end to the near one.
import { clip, ease, mix, min, max } from './paintbox.js';
import { level } from './stage/levels.js';
import { bench } from './bench.js';
import { sheet } from './lathe.js';
import { easel, brisk, LAYERS } from './skins.js';
import { view } from './view.js';
import { outline } from './dolls.js';
import { measured, shapes, opening, further } from './nest.js';
import { mother } from './mother.js';
import { botchSkin, nightSkin, paleSkin } from './sisters.js';
import { woodTile } from './timber.js';
import { letterDoll, onlyLetter, GLYPHS } from './ten.js';
import { ten as tenOf, DONE } from './name.js';
import { smallThing, WHITE } from './atlas.js';
import { room } from './room.js';
import { crew as crewOf } from './crew.js';
import { ledge } from './ledge.js';
import { halls } from './halls.js';
import { morning } from './morning.js';
import { studio } from './studio.js';
import { theatre } from './theatre.js';
import { dresser, blinks } from './dress.js';
import { knocks as knocksOf } from './knocks.js';
import { finale, BACK } from './finale.js';
import { turn, at, wide, on } from './place.js';
import { lighting, SUNS, BARK } from './light.js';
import { arrival } from './arrival.js';
import { apps } from './apps.js';

const LOW = [0.12, 0.3]; // of a window's height: how far below its upper edge the eye is, at home and in a doll
const COATS = [[0.8, 0.1, 0.1], [0.05, 0.31, 0.35], [0.17, 0.11, 0.42], [0.88, 0.75, 0.55], [0.8, 0.1, 0.1]]; // prettier-ignore
// how much paler (or, below zero, deeper) each of them is behind her words
const PAPER = [0, 0, 0, 0.55, -0.3];
const SEEN = 0.913; // how wide the first doll looks, as she stands a little behind the page
const SHINE = [1, 1, 0.9, 0.45, 1];
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const root = document.documentElement;

export function world(kit, next, held) {
  const full = level.now === 'full',
    b = bench(kit, { side: full ? 1536 : 768, layers: 9 }),
    board = b.shape(sheet()),
    paint = easel(b),
    around = full ? 96 : 56;
  const crew = crewOf(b, full),
    home = room(b, full, crew),
    ten = tenOf(b, full),
    rims = ledge(crew, b),
    inside = halls(b, crew, full),
    table = morning(b, home, crew, rims),
    toys = studio(b, crew, full),
    stage = theatre(b, crew, full),
    dress = dresser(b, crew, toys, stage),
    knocks = knocksOf(b),
    end = finale(b, full),
    guest = arrival();
  let v,
    dolls,
    last = 0,
    since = 0, // seconds since the biggest doll was put on the table
    closing = null, // seconds since somebody knocked at the last one
    struck = {}; // when each of the ten was hit

  function size(s) {
    const { W, H, frames } = s,
      old = dolls;
    v = view(W, H);
    dolls = frames.map((f, i) => {
      if (i) return measured(f, W, H);
      // the first one stands on the table, under the words
      const top = f.words.y + f.words.h + 0.022 * H,
        foot = (W > H * 0.95 ? 0.83 : 0.772) * H,
        // with room above her head for when she opens
        R = min((foot - top) / 3.72, 0.36 * W);
      const line = outline({ head: 0.65 * R, belly: R, seam: -2.24 * R, foot: -3.3 * R });
      return { line, crown: foot - 3.3 * R, R, S: foot - 1.06 * R };
    });
    last = dolls.length - 1;
    guest.aim(v, dolls[0], SEEN);
    for (const [i, d] of dolls.entries()) {
      d.gone = frames[i].end - frames[i].top;
      d.deep = d.line.seam - d.line.foot;
      const turn = () => void Object.assign(d, shapes(b, d, around, old?.[i]));
      // at first only the one that is seen, the others while she is looked at
      if (i && !old && !held) next.add(turn, { at: i });
      else turn();
    }
    home.size(dolls[0]);
    // one colour for each, until she is painted
    if (!old) for (const i in COATS) b.flat(+i, COATS[i]);
    ten.size(dolls[0], dolls[last], v, LOW.map((k) => k * H)); // prettier-ignore
    toys.fit(dolls[1].niche, dolls[1].line.seam);
    stage.fit(dolls[2].niche, dolls[2].line.seam);
    if (!toys.kind) toys.change(apps.app);
  }
  // how far the work is, for the loader: each part counts for as long as it takes on a weak phone
  const tell = (part) => window.loading?.to(part);
  function* first() {
    yield* paint.cells(LAYERS.small, 4, 4, 10 + GLYPHS.length, (c, i) => (i < 10 ? letterDoll(c, i) : onlyLetter(c, i - 10))); // prettier-ignore
    tell(0.1);
    yield* paint.cells(LAYERS.crew, 4, 4, 16, smallThing);
    yield* paint.tile(LAYERS.wood, woodTile);
    tell(0.18);
    yield* paint.skin(LAYERS.home, dolls[0].line.room, mother(dolls[0].line));
  }
  const skins = [
    null,
    function* () {
      yield* paint.cells(LAYERS.toys, 4, 4, toys.cells, toys.paint);
      yield* paint.skin(LAYERS.studio, dolls[1].line.room, botchSkin(dolls[1].line));
    },
    () => paint.skin(LAYERS.talks, dolls[2].line.room, nightSkin(dolls[2].line)),
    () => paint.skin(LAYERS.writing, dolls[3].line.room, paleSkin(dolls[3].line)),
    () => paint.skin(LAYERS.end, dolls[4].line.room, mother(dolls[4].line, { calm: 1 })),
  ];
  const painted = [true];
  function* later(i) {
    yield* skins[i]();
    painted[i] = true;
    if (painted.filter(Boolean).length === skins.length) paint.done();
  }

  /* ---- one doll, whole or in halves ---- */
  // g is how much bigger or smaller she is than she was made
  const whole = (d, crown, g = 1) => {
    const half = { r: d.R * g, y: crown - d.line.seam * g, tall: g, z: -d.R * g };
    return { lid: half, cup: half };
  };
  const leaning = (d, o, by = 0) => {
    const foot = o.cup.y + d.deep * o.cup.tall;
    return (m) => (by ? on(turn(0, -foot, o.cup.z, 1, 0, by), on(at(0, foot, -o.cup.z), m)) : m);
  };
  // `sway` is how she moves by herself: lean and tip in radians, up in half widths
  function halvesOf(i, o, hall, far, sway, soft = 0.05) {
    const d = dolls[i],
      look = { layer: i, marks: 30, shine: SHINE[i], wood: BARK[i], hall, far, soft };
    let lower = wide(at(0, -o.cup.y, o.cup.z), o.cup.r / d.R, o.cup.tall, o.cup.r / d.R),
      upper = wide(at(0, -o.lid.y, o.lid.z), o.lid.r / d.R, o.lid.tall, o.lid.r / d.R);
    if (sway) {
      const lean = leaning(d, o, sway.lean);
      lower = lean(lower);
      upper = lean(on(upper, turn(0, (sway.up ?? 0) * d.R, 0, 1, sway.spin ?? 0, 0, sway.tip ?? 0)));
    }
    b.put(d.lower, lower, look);
    b.put(d.upper, upper, { ...look, marks: 6 });
    return { lower, upper };
  }
  // Boards inside her that nobody sees. They go first, and what is behind her need not be worked out
  function boards(i, { cup, lid }, { lean: by, up } = {}) {
    const { line, R } = dolls[i],
      o = { cup, lid: up ? { ...lid, y: lid.y - up * R * lid.tall } : lid },
      lean = leaning(dolls[i], o, by),
      eye = -v.low;
    for (const top of [false, true]) {
      const half = top ? o.lid : o.cup;
      const rim = -half.y,
        y = (h) => rim + (h - line.seam) * half.tall,
        // once she is open one can look into her over the near edge
        edge = o.cup === o.lid ? rim : eye + (rim - eye) * (1 + half.r / max(1, v.D - half.z - half.r));
      const put = (from, to, w) =>
        from - to > 1 &&
        b.screen(board, lean(wide(at(0, (from + to) / 2, half.z), (w * half.r) / R, from - to, 1)));
      if (!top) put(min(rim, edge), y(line.foot + 0.3 * R), 1.76 * R);
      else {
        put(y(line.full), max(rim, edge), 1.76 * R);
        put(y(0.28 * line.neck), y(0.88 * line.neck), 1.64 * line.head);
      }
    }
  }
  function person(s, i, o, look, sway, m = halvesOf(i, o, look.hall, look.far ?? 0, sway)) {
    const outer = { ...look, hall: look.hall === 2 ? 0 : look.hall };
    const f = s.finger && s.t - s.finger.t < 6 ? s.finger : null,
      face = -m.upper[7] - dolls[i].line.head;
    const finger = f && [
      clip((f.x / s.W - 0.5) * 1.4 + 0.5) * 2 - 1,
      clip(((f.y - face) / s.H) * 1.2 + 0.5) * 2 - 1,
    ];
    dress(i, dolls[i], m.upper, outer, s, { woken: knocks.since[i], finger });
    knocks.draw(i, dolls[i], m.upper, outer);
    return m;
  }

  /* ---- the shells we are in ---- */
  const shellAt = (s, k) => opening(k, 1, s.frames[k + 1].top - s.frames[k].end, dolls[k], dolls[k + 1], v);
  function shells(s) {
    const { i, p } = s,
      now = i < last && p > 0 ? opening(i, p, s.past, dolls[i], dolls[i + 1], v) : null,
      old = [];
    for (let k = i - 1, away = p; k >= 0 && old.length < 2; k--, away++) {
      const less = 1 - 0.5 * ease(away) * (away > 1 ? 1.35 : 1);
      old.push({ k, away, o: further(shellAt(s, k), 1 + 1.2 * away, v, less) });
    }
    return { now, old };
  }
  function shell(s, k, o, { q, hall, far, run, gone = 0 }) {
    const look = { hall, far };
    inside.draw(k, o, { bark: BARK[k], look, t: s.t, q, cheer: clip(1.6 - knocks.since[k + 1]), wave: min(knocks.since[k], knocks.since[k + 1]), pass: s.p + s.i - k, v }); // prettier-ignore
    rims.draw(o, dolls[k], v, {
      q,
      run,
      side: rims.side(v, o),
      look: { ...look, cell: WHITE },
      eyes: blinks(s.t, 0.29),
      gone,
      still: k === last - 1 && q > 0.1 ? ease((q - 0.1) / 0.12) : 0,
    });
  }
  function clear(s, ink) {
    kit.onto(null);
    s.gl.clearColor(...ink, 1);
    s.gl.clear(s.gl.COLOR_BUFFER_BIT | s.gl.DEPTH_BUFFER_BIT);
  }
  // the words of stop k, where they are in the window now
  const wordsOf = (s, k, up) => {
    const w = k && s.frames[k]?.words;
    return w ? { ...w, y: w.y + up } : null;
  };

  function draw(s) {
    if (closing !== null) return drawClosing(s);
    const { H, i, p } = s;
    v.low = H * mix(...LOW, ease(s.u));
    const { now, old } = shells(s),
      gone = -s.inside - s.past,
      coming = i < last ? dolls[i + 1] : null;
    const pose =
      coming && (i + 1 === last ? end.birth(p, coming, s.left, H) : { g: 1, crown: coming.crown + s.left });
    const values = lighting(s, v, {
      from: i,
      to: min(last, i + 1),
      t: ease(p),
      dawn: i ? undefined : clip(p * 1.7),
      pane: home.pane,
      halls: [
        { o: old[0]?.o, room: i === 0, bark: old[0] ? BARK[old[0].k] : [1, 1, 1], beyond: SUNS[i].beyond },
        { o: now, bark: BARK[i], beyond: SUNS[min(last, i + 1)].beyond },
      ],
      dolls: [
        {
          d: dolls[i],
          crown: dolls[i].crown + gone,
          words: wordsOf(s, i, gone),
          paper: PAPER[i],
          open: i ? ease(p / 0.2) : 0,
        },
        coming &&
          !(i + 1 === last && p < 0.3) && {
            d: coming,
            ...pose,
            words: pose.g < 1 ? null : wordsOf(s, i + 1, pose.crown - coming.crown),
            paper: PAPER[i + 1],
          },
      ],
    });
    clear(s, values.behind);
    const near = coming && p > 0.02 && !(i + 1 === last && p < 0.3);
    const d = dolls[i],
      sway = i === 0 ? ten.bigOne(since) : {},
      quiet = 1 - ease(p / 0.05);
    for (const k in sway) sway[k] *= quiet;
    sway.lean = (sway.lean ?? 0) + knocks.lean(i) * quiet;
    if (i === 0) sway.up += peek(knocks.since[0]) * quiet;
    const swaying = { lean: knocks.lean(i + 1), up: i + 1 === last ? raised(p) : 0 };
    if (!now || p <= 0.05) boards(i, now ?? whole(d, d.crown + gone), sway);
    if (near) boards(i + 1, whole(coming, pose.crown, pose.g), swaying);
    // The nearest walls come first and hide what is behind them, so none of that is worked out in vain
    const within = now && p > 0.05 && halvesOf(i, now, 2, 0, null, 0);
    const hazes = old.map(({ away }) => clip(0.42 * away) * 0.75);
    old.forEach(({ k, o }, n) => halvesOf(k, o, 0, hazes[n], null, 0));
    if (i === 0) home.draw(s, now, p);
    for (const [n, { k, o, away }] of [...old.entries()].reverse()) {
      const far = hazes[n];
      if (away < 1) shell(s, k, o, { q: 1, hall: 0, far, run: s.t + k * 2.2, gone: clip((p - 0.04) / 0.12) });
    }
    if (now) {
      shell(s, i, now, { q: p, hall: 1, far: 0, run: s.t + i * 2.2 });
      inside.air(now, v, { q: p, t: s.t, look: { hall: 1 }, day: values.day });
    }
    if (near) person(s, i + 1, whole(coming, pose.crown, pose.g), { hall: 1 }, swaying);
    if (coming && i + 1 === last) {
      end.grain(p, coming, H, s.W, s.t, { hall: 1 }, values.day);
      if (p > end.GROWN) letters(s, pose.crown - coming.line.foot, end.hatch(p), { hall: 1 }); // prettier-ignore
    }

    const m = person(s, i, now ?? whole(d, d.crown + gone), { hall: now ? 2 : 0 }, sway, within || undefined);
    if (i === 0 && p <= 0.42) {
      ten.painted(since, m, { hall: 0 });
      table(s, since, dolls[0].R);
      ten.draw(since, home.place, { hall: 0, far: home.far }, { knock });
      home.dust(s, full ? 60 : 26);
    }
    if (i === last) letters(s, d.crown + gone - d.line.foot, DONE + 2, { hall: 0 });
    b.draw(values);
  }
  // her upper half goes up a little, for whoever is in there to look out
  const peek = (t) => (t > 2.4 ? 0 : 0.2 * ease((t - 0.25) / 0.15) * (1 - ease((t - 1.7) / 0.2)));
  const knock = (i) =>
    struck[i] === undefined || since - struck[i] > 2 ? null : { t: since - struck[i], much: 0.34 };
  // the last one opens for a moment, and the ten hop out of her
  const raised = (p) => (p > end.GROWN ? max(0, ten.bigOne(end.hatch(p)).up) * 0.8 : 0);
  // the ten in front of the last doll, whose foot is at `foot` px
  function letters(s, foot, clock, look) {
    const d = dolls[last];
    const place = (x, y, z, k = 1) => at(x, y - foot, z - d.R, k);
    ten.draw(clock, place, look, { at: 'last', big: d.R, deep: d.deep, knock });
  }

  // The ten hop back, the shells go, and round the doll there is the room again in which she stood
  function drawClosing(s) {
    const { H } = s,
      c = closing,
      d = dolls[last],
      a = dolls[0];
    const foot = d.crown - s.inside - d.line.foot,
      { t, g, foot: down, fade } = end.pose(c, a, d, foot),
      clock = end.clock(c);
    v.low = H * mix(LOW[1], LOW[0], t);
    const old = shells(s).old.map((q) => ({ ...q, o: end.away(q.o, t, H) })),
      pose = whole(a, down + a.line.foot * g, g);
    const values = lighting(s, v, {
      from: last,
      to: 0,
      t,
      pane: home.pane,
      halls: [
        { room: true, bark: [1, 1, 1], beyond: SUNS[0].beyond },
        { o: old[0].o, bark: BARK[last - 1], beyond: SUNS[last].beyond },
      ],
      dolls: [
        { d: a, g, crown: down + a.line.foot * g, words: null },
        { d, g: g * (a.R / d.R), crown: down + a.line.foot * g, words: null },
      ],
    });
    clear(s, values.behind);
    // The room is smaller than the hall she still stands in. So it lies in a layer behind it, and comes to light when the
    // hall goes. What is behind her is not worked out in either of them
    const sway = ten.bigOne(clock),
      sky = t ? 1 - clip(t * 3) : clip(c / 0.4),
      gone = clip((t - 0.25) * 2.2);
    b.layer(1);
    boards(0, pose, sway);
    const hall = () => {
      for (const { k, o, away } of old) {
        const far = gone ? 1 + gone : 0.75 * clip(0.42 * away) * (1 - 4 * t);
        halvesOf(k, o, 1, far, null, 0);
        if (away < 1) shell(s, k, o, { q: 1, hall: 1, far, run: s.t + k * 2.2 });
      }
    };
    if (!gone) hall();
    if (t) {
      b.layer(3);
      home.draw(s, { cup: { ...pose.cup, tall: g } }, 0);
    }
    b.layer(2);
    if (sky)
      b.put(board, wide(at(0, -H / 2, 0), s.W, H, 1), { layer: LAYERS.crew, cell: WHITE, dye: SUNS[last].air.map(Math.sqrt), glow: 0.5, far: sky < 1 ? 2 - sky : 0 }); // prettier-ignore
    b.layer(1);
    if (gone && gone < 1) hall();
    const m = halvesOf(0, pose, 0, 0, sway);
    dress(0, a, m.upper, { hall: 0 }, s, { woken: 99 });
    knocks.draw(0, a, m.upper, { hall: 0 });
    ten.painted(clock, m, { hall: 0 });
    // she had another skin a moment ago, with room for words
    if (fade < 1) {
      const k = (g * a.R * 1.006) / d.R,
        tall = (g * a.line.foot) / d.line.foot,
        seam = down - (d.line.foot - d.line.seam) * -tall;
      const half = { r: d.R * k, y: seam, tall, z: -g * a.R };
      const look = { hall: 1, far: fade && 1 + fade };
      b.layer(0);
      const { upper } = halvesOf(last, { lid: half, cup: half }, 1, look.far, sway);
      dress(last, d, upper, look, s, { woken: 99 });
      knocks.draw(last, d, upper, look);
      b.layer(1);
    }
    letters(s, foot, clock, { hall: 1 });
    if (t) table(s, 99, a.R, t);
    b.draw(values);
  }

  /* ---- what somebody does ---- */
  function said(what, power, toy) {
    noise({ land: 'peg', pop: power > 1 ? 'burst' : 'pop', gate: 'gate', bounce: 'bead', shatter: 'crack', pour: 'pour', slide: 'pour', pull: 'hum', fling: 'burst' }[what] ?? (toy ? 'peg' : 'knock')); // prettier-ignore
  }
  function answer(s, i, x, y) {
    const d = dolls[i],
      up = (i > s.i ? s.left : -s.inside - s.past) + d.crown;
    const w = wordsOf(s, i, 0);
    knocks.knock(
      i,
      d,
      x,
      y === undefined ? undefined : y - up,
      w && [w.y - d.crown - 6, w.y + w.h - d.crown + 6],
    );
    noise(['knock', 'knock2', 'knock3', 'knock4', 'knock'][i]);
  }
  function close(s) {
    if (s.calm) {
      s.home();
      since = DONE + 5;
      return;
    }
    closing = 0;
    root.classList.add('closing');
    noise('home');
  }
  const doll = (s, x, y) => {
    // the one that comes up is nearer
    for (const k of [s.i + 1, s.i]) {
      const d = dolls[k];
      if (!d || (k > s.i && s.p < 0.05)) continue;
      const down = y - (d.crown + (k > s.i ? s.left : -s.inside - s.past));
      if (down > -0.1 * d.R && down < -d.line.foot && Math.abs(x) < d.line.wide(-down) * 1.04) return k;
    }
    return -1;
  };
  // the words lean with the doll they are written on
  function leanWords(s) {
    s.frames.forEach((f, i) => {
      if (!i) return;
      const a = i === s.i || i === s.i + 1 ? knocks.lean(i) : 0,
        belly = (f.belly ??= f.e.querySelector('.belly'));
      // the last doll is there before the page is
      const pose = i === last && s.i === last - 1 && end.birth(s.p, dolls[i], s.left, s.H),
        ahead = pose ? Math.round(pose.crown - dolls[i].crown - s.left - raised(s.p) * dolls[i].R) : 0;
      if (i === last) belly.style.opacity = pose && pose.g < 1 ? 0 : 1;
      if (!a && !ahead && !f.leans) return;
      f.leans = !!a || !!ahead;
      belly.style.transformOrigin = `50% ${dolls[i].crown - dolls[i].line.foot - f.head.h}px`;
      belly.style.transform = f.leans ? `translateY(${ahead}px) rotate(${(-a).toFixed(4)}rad)` : '';
    });
  }
  async function rehearse(s) {
    const { gl } = s;
    gl.canvas.style.visibility = 'hidden';
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, 64, 64);
    b.screen(board, wide(at(0, 0, -20 * v.D), 60 * v.D, 60 * v.D, 1)); // drawing without colours is a program of its own
    draw(s);
    tell(0.62);
    await new Promise((go) => setTimeout(go));
    // the way back from the last doll is drawn as nothing else is
    closing = 0.2;
    draw(Object.assign(Object.create(s), { u: last, i: last, p: 0, inside: 0, past: 0, left: 0 }));
    closing = null;
    gl.disable(gl.SCISSOR_TEST);
    const drawn = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    for (let k = 0; k < 200 && gl.clientWaitSync(drawn, 0, 0) === gl.TIMEOUT_EXPIRED; k++) {
      if (k % 8 === 0) tell(1 - 0.34 * Math.exp(-k / 60));
      await new Promise((go) => setTimeout(go, 16));
    }
    gl.deleteSync(drawn);
    gl.canvas.style.visibility = '';
  }
  // how far the page is through the studio
  const progress = (s) => clip((s.u - 0.55) / 0.95);

  return {
    async ready(s) {
      await kit.ready();
      const painting = [next.add(() => brisk(first()), { at: 0 })];
      // well before she is there, so that somebody in a hurry meets her with a face
      for (let i = 1; i < skins.length; i++)
        painting.push(next.add(() => brisk(later(i)), { at: held ? 0 : i - 0.6 }));
      for (const [i, made] of painting.entries()) made.then(() => tell(0.28 + 0.07 * i));
      if (held) next.now();
      else await next.hurry((job) => job.at === 0);
      await painting[0];
      // nobody can scroll yet, so the others are painted as well before the page opens
      await next.hurry(() => window.loading?.on);
      // The card gets its programs ready only when it draws with them. That happens out of sight, and nobody waits for it
      if (!held) await rehearse(s);
    },
    size,
    draw,
    jump(s) {
      since = DONE + 5;
      closing = null;
      knocks.calm();
      toys.change(apps.app);
      toys.settle();
      toys.step(0.03, progress(s), 0, () => {});
      leanWords(s);
    },
    step(s, dt) {
      next.go(s.u);
      if (guest.over) since += dt;
      knocks.step(dt);
      leanWords(s);
      if (s.u > 0.4 && s.u < 1.8) toys.step(dt, progress(s), s.speed, said);
      if (closing === null) return;
      closing += dt;
      if (closing < BACK && s.i === last) return;
      const through = closing >= BACK;
      closing = null;
      root.classList.remove('closing');
      if (!through) return;
      root.classList.add('again');
      setTimeout(() => root.classList.remove('again'), 900);
      since = 0;
      struck = {};
      s.home();
    },
    tap(s, x, y) {
      if (closing !== null) return;
      const { W } = s;
      if (s.i === 1 || s.i === 0) if (toys.tap(v, x, y)) return noise('peg');
      const k = doll(s, x - W / 2, y);
      if (k === last) return close(s);
      if (k >= 0) return answer(s, k, x - W / 2, y);
      // somebody small, or the wood around
      if (s.u < 0.3) {
        const i = ten.hit(x, y, v, home.place);
        if (i >= 0) {
          struck[i] = since;
          return noise(`letter${i % 10}`);
        }
      }
      knocks.since[s.i] = 0;
      noise('knock');
    },
    press(s, k) {
      if (closing !== null) return;
      if (k === last) return close(s);
      if (k === 1) {
        const f = s.frames[1].room;
        toys.tap(v, f.x + f.w / 2, f.y + f.h * 0.62 - s.inside + (s.i < 1 ? s.left : 0));
      }
      answer(s, k);
    },
    change() {
      toys.change(apps.app);
      noise('turn');
    },
  };
}
