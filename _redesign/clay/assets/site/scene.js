/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The film. It runs on twelve poses a second and the scroll bar is its clock: while something moves there is one quick picture
// for every pose, and as soon as it all holds still the exposure goes on until the picture is as good as it gets.
import * as T from './kit/three.min.js';
import { sampleLimit } from './surface.js';
import { light, detail, dust, thumb } from './film/stuff.js';
import { skin } from './film/skin.js';
import { Lamps } from './film/lamps.js';
import { Film } from './film/exposure.js';
import { Develop } from './film/develop.js';
import { fit, widen } from './film/frame.js';
import { Wipe } from './film/wipe.js';
import { built } from './film/warm.js';
import { workshop } from './film/workshop.js';
import { scrap } from './film/unpack.js';
import { Botch, Fetch } from './acts/puppets.js';
import { SHOTS } from './acts/list.js';
import { page } from './page.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';

const BEAT = 1000 / 12; // one pose
const COVER = 0.13; // how much of the way between two shots it takes to cover the glass
const Q = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('still');
const canvas = document.querySelector('canvas.world');
const gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
gl.outputColorSpace = T.LinearSRGBColorSpace;
gl.debug.onShaderError = (c, p, v, f) =>
  console.error('shader', (c.getShaderInfoLog(f) || c.getShaderInfoLog(v)).slice(0, 900));

const ctx = gl.getContext(),
  device = ctx.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    ctx.getParameter(device ? device.UNMASKED_RENDERER_WEBGL : ctx.RENDERER),
  ),
  proof = Q.has('n') || Q.has('fine'),
  small = Math.min(innerWidth, innerHeight) < 600,
  lite = soft || small || navigator.deviceMemory <= 4 || (navigator.hardwareConcurrency ?? 8) < 4,
  ENOUGH = soft && !proof ? 4 : lite ? 24 : 48;
light.dust.value = dust();
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(30, 1, 0.5, 60),
  lamps = new Lamps(gl, { unit: soft && !proof ? 256 : lite ? 448 : 640 }),
  shutter = new Film(gl, lamps, { smooth: soft ? 0 : sampleLimit(ctx)(lite ? 2 : 4) }),
  lab = new Develop(gl),
  wipe = new Wipe();
workshop.start(soft && !proof ? 1.92 : small ? 1.75 : 1.35);

const film = {
  gl,
  scene,
  cam,
  lamps,
  calm,
  lite,
  phone: innerWidth / innerHeight <= 0.8, // a tall window
  beat: 0,
  sound: new Sound(plan),
  botch: null,
  fetch: null,
  // the visitor's thumb: whatever clay is under it keeps the mark
  press(hand) {
    const shot = shots[on]?.made;
    if (!shot || wipe.k > 0.3) return;
    const hit = this.touch(hand);
    if (hit && !shot.press?.(hand, hit)) {
      this.dent(hit);
      for (const who of [this.botch, this.fetch])
        if (who.has(hit.object)) {
          who.poked();
          this.sound.play(who === this.botch ? 'hello' : 'bark', {
            pan: hit.point.x * 0.12,
            pitch: 1 + 0.1 * Math.sin(this.beat),
          });
        }
    }
    hold = 0;
  },
  touch(hand) {
    const seen = [];
    scene.traverseVisible(
      (o) => o.isMesh && !o.isInstancedMesh && o.userData.spec?.kind === 'clay' && seen.push(o),
    );
    return hand.ray.intersectObjects(seen, false)[0] ?? null;
  },
  dent(hit, wide = 0.1, deep = 0.045) {
    const k = hit.object.getWorldScale(new T.Vector3()).x,
      mark = thumb(
        hit.object,
        hit.object.worldToLocal(hit.point.clone()),
        hit.face.normal,
        wide / k,
        deep / k,
      );
    marks.push({ mark, deep: deep / k, t: 0 });
    this.sound.play('thumb', { pan: hit.point.x * 0.12 });
  },
};
const marks = []; // thumb marks that are still being pressed

const shots = page.names.map((name) => ({ Make: SHOTS[name], made: null, ready: null }));
let on = -1, // the shot in the picture
  hold = 0, // poses it has held still
  scale = 1, // how big the quick pictures are, next to the finished one
  due = 0,
  fence = null,
  asked = 0,
  slow = 0,
  was = '', // what the last picture showed
  picture = null;

// a set is modelled when it is next. Somebody who is already there gets a rough one first
let crew = null;
const get = (k, now) => {
  const { Make, ready } = shots[k];
  if (ready) return ready;
  const bring = (name, more) => (now ? workshop.rush(name, more, sharper) : workshop.order(name, more));
  crew ??= bring('crew', null).then((all) => {
    const [b, f] = [...all.children];
    film.botch = new Botch(b);
    film.fetch = new Fetch(f);
  });
  const set = bring(Make.set, { small, stacked: film.phone, ...Make.data?.() });
  // A quick scroll can get past a whole set while the worker is
  // shaping it. Release its pieces without bringing a stale set back.
  const ticket = Promise.all([set, crew]).then(async ([root]) => {
    if (shots[k].ready !== ticket) {
      scrap(root);
      return;
    }
    const old = shots[k].made;
    shots[k].made = new Make(film, root);
    await Promise.all([root, film.botch.root, film.fetch.root].map((o) => built(gl, o, cam, scene)));
    if (old) {
      if (on === k && shots[k].ready === ticket) show(k);
      old.gone?.();
      scrap(old.root);
      film.redraw?.();
    }
    return shots[k].made;
  });
  return (shots[k].ready = ticket);
};
// the window has changed its shape: every set has to be laid out again. The one in the picture stays until the new one is there
function turn() {
  shots.forEach((s, k) => {
    s.ready = null;
    if (k !== on) drop(s);
  });
  if (on >= 0) get(on, true);
}
function drop(s) {
  s.made?.gone?.();
  if (s.made) scrap(s.made.root);
  s.made = s.ready = null;
}
// finished pieces have come for something that is in the picture
function sharper() {
  if (on < 0) return;
  lamps.keep();
  was = '';
  film.redraw?.();
}
// what is two sets away is taken down
function tidy() {
  shots.forEach((s, k) => s.ready && Math.abs(k - on) > 1 && drop(s));
}

function show(k) {
  const { made } = shots[k],
    { botch, fetch } = film;
  const way = k < on ? -1 : 1;
  on = k;
  scene.clear();
  scene.add(made.root);
  for (const [who, uses] of [
    [botch, 'botch'],
    [fetch, 'fetch'],
  ])
    if (made.constructor.cast.includes(uses)) scene.add(who.root);
  made.enter?.();
  page.resume(k, made);
  made.act(page.where().t, true);
  scene.updateMatrixWorld(true);
  lamps.set(scene, made.rig(film.phone));
  document.documentElement.dataset.shot = page.names[k];
  film.sound.mood(Object.keys(SHOTS).indexOf(page.names[k]));
  hold = 0;
  was = '';
  tidy();
  if (shots[k + way] && !Q.has('u')) get(k + way);
}
function size() {
  const w = innerWidth,
    h = innerHeight;
  if (!w || !h) return false;
  const budget = soft && !proof ? 540000 : lite ? 1420000 : 2210000;
  const d = Math.min(
      devicePixelRatio || 1,
      film.lite ? 1.6 : 1.75,
      Math.sqrt(budget / (w * h)),
      gl.capabilities.maxTextureSize / Math.max(w, h),
    ),
    W = Math.max(2, Math.round(w * d)),
    H = Math.max(2, Math.round(h * d));
  if (W === shutter.w && H === shutter.h && film.phone === w / h <= 0.8) return false;
  if (film.phone !== w / h <= 0.8) {
    film.phone = !film.phone;
    turn();
  }
  gl.setPixelRatio(1);
  gl.setSize(W, H, false);
  shutter.resize(W, H, scale);
  lab.resize(W, H);
  cam.clearViewOffset();
  cam.aspect = w / h;
  if (on >= 0) lamps.set(scene, shots[on].made.rig(film.phone));
  hold = 0;
  was = '';
  return true;
}

const covered = (() => {
  // where the clay on the glass is drawn: over the finished exposure
  let t = null;
  return {
    get(w, h) {
      if (!t || t.width !== w || t.height !== h) {
        t?.dispose();
        t = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false });
      }
      return t;
    },
  };
})();

// develop what there is, with the glass in front of it
function develop(tex) {
  picture = tex;
  if (wipe.k > 0) {
    const t = covered.get(shutter.w, shutter.h);
    wipe.run(gl, tex, t);
    tex = t.texture;
  }
  const p = lab.print.u;
  p.frame.value = calm ? 1 : film.beat % 211;
  if (!calm) lab.dirt(film.beat);
  const j = calm ? 0 : Math.sin(film.beat * 12.9) * 0.5 + Math.sin(film.beat * 4.1) * 0.5;
  p.weave.value.set(j * 0.35, Math.cos(film.beat * 7.7) * 0.5).multiplyScalar(shutter.h / 900);
  p.power.value = (shots[on]?.made?.power ?? 1) * (1 + (calm ? 0 : 0.008 * j));
  lab.show(tex);
}
const none = new T.DataTexture(new Uint8Array([9, 6, 5, 255]), 1, 1);
none.needsUpdate = true;

// one pose: ask the shot what has changed, and take a quick picture if anything has
function pose(t, sure = false) {
  const shot = shots[on]?.made;
  film.beat++;
  if (!shot) {
    develop(none);
    return;
  }
  let moved = shot.act(t, sure);
  for (let i = marks.length - 1; i >= 0; i--) {
    const m = marks[i];
    m.mark.deep = m.deep * [0.55, 1.12, 1][m.t];
    moved = true;
    if (++m.t > 2) marks.splice(i, 1);
  }
  for (const who of [film.botch, film.fetch]) if (who.feels()) moved = true;
  const lens = shot.view(cam, t, film.phone);
  if (film.phone) fit(cam, lens.band, page.words(on));
  else widen(cam);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  const now = [...cam.matrixWorld.elements, ...cam.projectionMatrix.elements, lens.sharp]
    .map((v) => v.toFixed(4))
    .join();
  if (moved || now !== was || sure) {
    if (moved) {
      film.botch.boil(film.beat);
      film.fetch.boil(film.beat);
      scene.updateMatrixWorld();
      lamps.fresh();
    }
    was = now;
    hold = 0;
    film.lens = lens;
    develop(shutter.snap(cam, lens));
    page.lay(cam, shot, film.phone);
    if (moved && moved !== 'still') film.sound.play('shutter', { gain: 0.5 });
  } else {
    hold++;
    if (shutter.n >= ENOUGH || shutter.n === 0 || wipe.k > 0) develop(picture);
  }
}
// the shutter stays open for one more sample
function expose() {
  const tex = shutter.expose(cam, film.lens),
    { n } = shutter;
  if (tex && (n < 9 || n % 4 === 0))
    develop(shutter.blend(tex, Math.min(1, n / (shutter.strips > 2 ? 5 : 16))));
}

// how far the glass is covered, from where the page is between two shots
function glass(here) {
  const between = here.into ? 1 - here.into : here.out;
  let k = between ? 1 - Math.min(1, Math.abs(between - 0.5) / COVER) * 1 : 0;
  k = Math.min(1, k * 1.5);
  if (here.k !== on || !shots[on]?.made) k = 1;
  return k;
}
let shut = 1, // how covered the glass is now
  way = 0, // whether it is being covered or opened, and since which pose. It never turns round twice in half a second,
  turned = -9; // because every turn is a jump in brightness
function follow(beats) {
  const here = page.where(),
    was = shut;
  let want = calm ? 0 : glass(here);
  const next = Math.sign(want - shut);
  if (next && next !== way) {
    if (film.beat - turned < 6) want = shut;
    else [way, turned] = [next, film.beat];
  }
  shut = want > shut ? Math.min(want, shut + 0.34 * beats) : Math.max(want, shut - 0.2 * beats);
  if (here.k !== on && (shut >= 0.99 || calm)) {
    if (shots[here.k].made) show(here.k);
    else get(here.k, true);
  }
  if (shut !== was || (shut > 0 && shut < 1) || on < 0) {
    const side = here.into || here.k > on ? 1 : -1;
    wipe.dress(shots[here.k].Make.tones, was ? 0.16 : 1);
    wipe.set(shut, shut < was ? -side : side, film.beat, innerWidth / innerHeight);
  } else if (shut) wipe.set(shut, 1, film.beat, innerWidth / innerHeight);
  else wipe.k = 0;
  return here;
}

const done = () => {
  if (!fence) return true;
  const x = gl.getContext(),
    s = x.clientWaitSync(fence, 0, 0);
  if (s === x.TIMEOUT_EXPIRED) return false;
  x.deleteSync(fence);
  fence = null;
  return true;
};
const ask = () => {
  const x = gl.getContext();
  fence = x.fenceSync(x.SYNC_GPU_COMMANDS_COMPLETE, 0);
  x.flush();
  asked = performance.now();
};
const recut = (n) => {
  if (!shutter.strip) shutter.strips = n;
};
function loop(now) {
  if (document.hidden) return;
  pending = requestAnimationFrame(loop);
  page.fade();
  if (!done()) return; // the last picture is still being taken: nothing waits for it, and scrolling least of all
  const took = asked ? now - asked : 0;
  asked = 0;
  if (now - due >= BEAT) {
    const beats = Math.max(1, Math.min(5, Math.floor((now - due) / BEAT)));
    due = Math.max(due + BEAT, now - BEAT);
    // too much for this machine: a smaller picture, not a slower film
    if (hold === 0 && took > 1 && !window.loading?.walking) {
      slow = slow * 0.8 + (took > 70 ? 0.2 : 0);
      if (slow > 0.6 && scale > 0.4) {
        shutter.quicken((scale = Math.max(0.4, scale * 0.8)));
        was = '';
        slow = 0;
      }
    }
    const here = follow(beats);
    pose(here.k === on ? here.t : on < here.k ? 1 : 0);
    ask();
  } else if (hold > 0 && shutter.n < ENOUGH && on >= 0 && !wipe.k) {
    // a sample that holds things up is taken in more strips
    if (took > 60 && shutter.strips < 24) recut(shutter.strips * 2);
    else if (took && took < 12 && shutter.strips > 1) recut(shutter.strips / 2);
    expose();
    ask();
  }
}

// Every still begins with one sharp frame. A new choice can replace
// it at the next frame, even if the old exposure had samples to go.
let revision = 0,
  pending = 0;
const nextFrame = () => new Promise(requestAnimationFrame);
async function complete(ticket) {
  const fence = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!fence) return false;
  ctx.flush();
  try {
    while (ticket === revision && !document.hidden) {
      await nextFrame();
      const state = ctx.clientWaitSync(fence, 0, 0);
      if (state !== ctx.TIMEOUT_EXPIRED) return state !== ctx.WAIT_FAILED && ticket === revision;
    }
    return false;
  } finally {
    ctx.deleteSync(fence);
  }
}
async function still(samples, ms = 9000) {
  const ticket = ++revision,
    here = page.where();
  if (here.k !== on) {
    await get(here.k, true);
    if (ticket !== revision || !shots[here.k].made) return;
    show(here.k);
  }
  shut = wipe.k = 0;
  pose(calm ? (shots[on].made.constructor.still ?? 0.5) : here.t, true);
  page.fade();
  if (soft && !proof) samples = Math.min(samples, 2);
  if (!samples || !(await complete(ticket))) return;
  const from = performance.now();
  for (let i = 0; i < samples && performance.now() - from < ms; i++) {
    if (ticket !== revision || document.hidden) return;
    while (!shutter.expose(cam, film.lens));
    if (!(await complete(ticket))) return;
  }
  if (ticket === revision && shutter.n) develop(shutter.was.texture);
}

// The figures and the tile of prints are made at the same time.
const opening = page.where().k,
  first = get(opening, !Q.has('u'));
// The page opens with this set and the next one on the table. The others are modelled beside the page, two stops ahead
window.loading?.wait(first.then(() => shots[opening + 1] && get(opening + 1)));
if (soft && !proof) {
  scale = Q.has('u') ? 1 : 0.86;
  detail.taps = 3;
}
light.skin.value = skin(gl, proof ? [2048, 15] : soft ? [768, 7] : lite ? [1024, 12] : [1536, 15]);
page.start(film, () => shots[on]?.made);
size();
document.documentElement.classList.add('lit');
window.world = {
  film,
  shots,
  page,
  run(n = 1) {
    for (let i = 0; i < Math.max(1, Math.round(n / 5)); i++) shots[on]?.made.act(page.where().t);
    pose(page.where().t, true);
  },
  still,
  get shot() {
    return shots[on]?.made;
  },
  get tris() {
    let n = 0;
    scene.traverseVisible(
      (o) =>
        o.isMesh && (n += ((o.geometry.index ?? o.geometry.attributes.position).count / 3) * (o.count ?? 1)),
    );
    return Math.round(n);
  },
  get now() {
    return { on, hold, scale, samples: shutter.n };
  },
};
// for tests: the page at stop u, some frames later. n: samples, ms: the most time they may take
window.photograph = async (u, warm = 30) => {
  page.jump(u);
  const here = page.where();
  await get(here.k);
  if (!shots[here.k].made) return;
  if (here.k !== on) show(here.k);
  for (let i = 0; i < Math.round(warm / 5); i++) shots[on].made.act(here.t);
  await still(+(Q.get('n') ?? 14), +(Q.get('ms') ?? 9000));
};
addEventListener('resize', () => {
  if (size() && (calm || Q.has('u'))) still(4);
});
if (Q.has('u')) await window.photograph(+Q.get('u'), +(Q.get('warm') ?? 30));
else if (calm) {
  let k = -1;
  const redraw = () => {
    if (pending || document.hidden) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      k = page.where().k;
      still(ENOUGH, 2500);
    });
  };
  addEventListener(
    'scroll',
    () => {
      page.fade();
      if (page.where().k !== k) redraw();
    },
    { passive: true },
  );
  film.redraw = redraw;
  document.addEventListener('visibilitychange', redraw);
  k = page.where().k;
  await still(8, 2500);
} else {
  pending = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(pending);
    if (!document.hidden) {
      asked = 0;
      pending = requestAnimationFrame(loop);
    }
  });
}
document.title += ' ready';
