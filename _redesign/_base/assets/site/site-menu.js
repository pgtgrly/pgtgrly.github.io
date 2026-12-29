/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Supplement the opening links only when they have left the page.
// This also works on a page waiting for a slow scene or without WebGL.
// A canvas can paint words outside the text tree. A world can mark
// their small layout box, even when the canvas is as tall as the page.
const control = 'a[href],button,summary,select,input,textarea,[role=button],[data-menu-clear]';
const ignore = 'script,style,svg,template,noscript,.vh,.skip,#site-links';
const gap = 5;
// Display type can extend well beyond its line box (Morphogen, Cinema).
// Let Range measure those glyphs even when their parent is just off screen.
const bleed = 96;

function showing(el) {
  if (el.checkVisibility) return el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const css = getComputedStyle(el);
  return css.opacity !== '0' && css.visibility === 'visible';
}

function available(el, w, h, menu) {
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height || r.top < 0 || r.left < 0 || r.right > w + 1 || r.bottom > h + 1 || !showing(el))
    return false;
  const x = (r.left + r.right) * 0.5,
    y = (r.top + r.bottom) * 0.5;
  const under = document.elementFromPoint(x, y);
  // The original links can fade in where we are sitting. See what
  // would be tappable there if we got out of the way.
  if (menu.contains(under))
    return el.contains(document.elementsFromPoint(x, y).find((item) => !menu.contains(item)) ?? null);
  return el.contains(under);
}

// Each writing surface can be much larger than its text. Watch the
// parent of each line, then measure only the ink near the viewport.
function obstacles(menu, queue) {
  const targets = new Map();
  const visible = new Set();
  const watch = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      queue();
    },
    { rootMargin: bleed + 'px' },
  );
  function track(el, word) {
    if (targets.has(el)) {
      if (word) targets.get(el).push(word);
    } else {
      targets.set(el, word ? [word] : []);
      if (word) watch.observe(el);
      visible.add(el);
    }
  }
  function read(root) {
    if (root.nodeType !== 1 || root.closest(ignore)) return;
    if (root.matches(control)) track(root);
    for (const el of root.querySelectorAll(control)) if (!menu.contains(el)) track(el);
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.data.trim()) continue;
      const el = n.parentElement;
      if (!el.closest(ignore + ',' + control)) track(el, n);
    }
  }
  read(document.body);
  // Some galleries change the actual text node as a caption turns.
  const changes = new MutationObserver((batch) => {
    let changed = false;
    for (const record of batch) {
      const el = record.target;
      if (el.closest(ignore)) continue;
      // A clock or a score can refresh every frame. It is already tracked.
      if (
        record.addedNodes.length === 1 &&
        record.addedNodes[0].nodeType === 3 &&
        record.removedNodes.length === 1 &&
        record.removedNodes[0].nodeType === 3 &&
        targets.has(el)
      ) {
        const words = targets.get(el);
        const i = words.indexOf(record.removedNodes[0]);
        if (i !== -1) words[i] = record.addedNodes[0];
        continue;
      }
      changed = true;
      for (const node of record.addedNodes) {
        if (node.nodeType === 3) {
          if (node.data.trim() && !el.closest(control)) track(el, node);
        } else read(node);
      }
      for (const node of record.removedNodes) {
        if (node.nodeType === 3) {
          const words = targets.get(el);
          if (words)
            targets.set(
              el,
              words.filter((w) => w !== node),
            );
        } else if (node.nodeType === 1) {
          for (const e of targets.keys())
            if (node.contains(e) && !e.isConnected) {
              targets.delete(e);
              visible.delete(e);
              watch.unobserve(e);
            }
        }
      }
    }
    if (changed) queue();
  });
  changes.observe(document.body, { childList: true, subtree: true });
  const range = document.createRange();
  return (w, h) => {
    const boxes = [];
    for (const el of visible) {
      const rect = el.getBoundingClientRect();
      if (
        rect.bottom < -bleed ||
        rect.top > h + bleed ||
        rect.right < -bleed ||
        rect.left > w + bleed ||
        !rect.width ||
        !rect.height ||
        !showing(el)
      )
        continue;
      const words = targets.get(el);
      if (!words?.length) boxes.push(...el.getClientRects());
      else
        for (const word of words) {
          range.selectNodeContents(word);
          for (const r of range.getClientRects()) if (r.width && r.height) boxes.push(r);
        }
    }
    return boxes;
  };
}

function seat(menu, boxes, w, h, previous) {
  const width = menu.offsetWidth,
    height = menu.offsetHeight;
  const right = w - width,
    bottom = h - height;
  const fits = (x, y, pad = gap) =>
    boxes.every(
      (r) =>
        x >= r.right + pad || x + width <= r.left - pad || y >= r.bottom + pad || y + height <= r.top - pad,
    );
  // A reader already knows where the links sit. Keep a clear edge
  // through small changes in the page, including a collapsing toolbar.
  if (
    previous &&
    previous[0] <= right &&
    previous[1] <= bottom &&
    (previous[1] <= 10 || previous[1] >= bottom - 10) &&
    fits(...previous)
  )
    return previous;
  const cols = [right - 10, 10, Math.round(right / 2)];
  for (const y of [gap, bottom - gap, height + 13, bottom - height - 13]) {
    for (const x of cols) if (x >= 0 && x <= right && y >= 0 && y <= bottom && fits(x, y)) return [x, y];
  }

  // A single short line can leave room beside it, even in the middle
  // of a dense list. Move along the obstructions, not pixel by pixel.
  const sorted = boxes.slice().sort((a, b) => b.right - a.right);
  for (const pad of [gap, 1]) {
    const rows = [0, ...boxes.map((r) => Math.ceil(r.bottom + pad)), bottom].filter(
      (y) => y >= 0 && y <= bottom,
    );
    rows.sort((a, b) => Math.min(a, bottom - a) - Math.min(b, bottom - b));
    for (const y of rows) {
      let x = right - pad;
      for (const r of sorted) {
        if (y >= r.bottom + pad || y + height <= r.top - pad) continue;
        if (x >= r.right + pad) break;
        if (x + width > r.left - pad) x = Math.floor(r.left - width - pad);
        if (x < 0) break;
      }
      if (x >= 0) return [x, y];
    }
  }
  return null;
}

export function keepMenu(template) {
  if (!template || !window.IntersectionObserver) return;
  const menu = template.content.firstElementChild;
  // Resolve relative hrefs here, not in the inert template document.
  // A post link, a footer and Visit the studio can all be visible at
  // once. Only a group of links together can replace the menu.
  const originals = [...document.links].filter((el) => !el.closest('#first-view'));
  document.body.append(menu);
  const urls = [...menu.querySelectorAll('a')].map((a) => a.href);
  const groups = originals
    .filter((el) => el.href === urls[0])
    .map((first) =>
      urls.map((url) => originals.find((el) => el.parentElement === first.parentElement && el.href === url)),
    )
    .filter((group) => group.every(Boolean));
  let frame,
    quiet,
    where,
    scan,
    pressed = false;
  function show() {
    frame = 0;
    if (document.hidden || pressed || menu.matches(':focus-within')) return;
    const w = document.documentElement.clientWidth,
      h = innerHeight;
    if (
      document.documentElement.hasAttribute('data-starting') ||
      groups.some((group) => group.every((el) => available(el, w, h, menu)))
    ) {
      if (!menu.hidden) menu.hidden = true;
      where = null;
      return;
    }
    scan ??= obstacles(menu, queue);
    const boxes = scan(w, h);
    if (menu.hidden) menu.hidden = false;
    let next = seat(menu, boxes, w, h, where);
    if (!next && !menu.hasAttribute('data-compact')) {
      menu.setAttribute('data-compact', '');
      next = seat(menu, boxes, w, h, null);
    }
    if (!next) next = [gap, gap];
    if (where && next[0] === where[0] && next[1] === where[1]) return;
    where = next;
    menu.style.left = where[0] + 'px';
    menu.style.top = where[1] + 'px';
  }
  function queue() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(show);
  }
  function moved() {
    queue();
    clearTimeout(quiet);
    quiet = setTimeout(queue, 330);
  }
  menu.addEventListener('pointerdown', () => {
    pressed = true;
  });
  const release = () => {
    if (pressed) {
      pressed = false;
      queue();
    }
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  menu.addEventListener('focusout', queue);
  addEventListener('resize', () => {
    where = null;
    menu.removeAttribute('data-compact');
    moved();
  });
  addEventListener('scroll', moved, { passive: true });
  addEventListener('pageshow', queue);
  document.addEventListener('visibilitychange', queue);
  // The scene can move a fixed control after a scroll has finished.
  // Clay, for instance, puts Sound at the top while reading its posts.
  const root = new MutationObserver((changes) => {
    if (changes.some((c) => c.attributeName !== 'style')) queue();
  });
  // Below fades the opening sign in after the first drawing. On a
  // slow renderer the first frame can outlast a timer. Follow the
  // transition itself, only for elements containing a destination.
  const exits = groups.flat();
  function faded(event) {
    if (event.propertyName === 'opacity' && exits.some((a) => event.target.contains(a))) queue();
  }
  document.addEventListener('transitionend', faded);
  document.addEventListener('transitioncancel', faded);
  root.observe(document.documentElement, { attributes: true });
  document.fonts.ready.then(queue);
  queue();
}
