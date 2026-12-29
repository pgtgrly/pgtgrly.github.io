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

function available(group, w, h, menu) {
  // The three links must share a line. A slanted strip can have slightly
  // different baselines, so check that their vertical extents intersect.
  let top = 0,
    bottom = h;
  for (const el of group) {
    const r = el.getBoundingClientRect();
    top = Math.max(top, r.top);
    bottom = Math.min(bottom, r.bottom);
    if (
      !r.width ||
      bottom <= top ||
      // Scroll offsets can round either way. Allow one pixel on
      // every edge so a single row never appears twice at a boundary.
      r.top < -1 ||
      r.left < -1 ||
      r.right > w + 1 ||
      r.bottom > h + 1 ||
      !showing(el)
    )
      return false;
    const x = (r.left + r.right) * 0.5,
      y = (r.top + r.bottom) * 0.5;
    let under = document.elementFromPoint(x, y);
    // The original links can fade in where we are sitting. Look just
    // beneath the menu to see what would be tappable if it moved.
    if (menu.contains(under)) under = document.elementsFromPoint(x, y).find((item) => !menu.contains(item));
    if (!el.contains(under ?? null)) return false;
  }
  return true;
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
  document.body.append(menu);
  const urls = [...menu.querySelectorAll('a')].map((a) => a.href);
  // Colony and Stepwell also offer all three destinations among eight
  // footer buttons. Keep the row above the buttons in those scenes.
  const groups = [...document.links]
    .filter((el) => el.href === urls[0] && !el.closest('#first-view,#site-links'))
    .map((first) => [first, first.nextElementSibling, first.nextElementSibling?.nextElementSibling])
    .filter((group) => group.every((el, i) => el?.href === urls[i]));
  let frame,
    quiet,
    where,
    scan,
    pressed = false;
  function show() {
    frame = 0;
    if (document.hidden || pressed) return;
    const w = document.documentElement.clientWidth,
      h = innerHeight;
    const starting = document.documentElement.hasAttribute('data-starting');
    const opening = !starting && groups.find((group) => available(group, w, h, menu));
    if (starting || opening) {
      // Keyboard focus survives a page turn. Hand it back to the same
      // destination when the original row returns, without a scroll jump.
      const focus = document.activeElement;
      if (opening && menu.contains(focus)) {
        const link = opening[urls.indexOf(focus.href)];
        if (link) {
          // A scene can also scroll its own camera on focusin. This is
          // still the same destination. Let the next Tab bubble normally.
          const keepPlace = (event) => event.stopPropagation();
          link.addEventListener('focusin', keepPlace);
          try {
            link.focus({ preventScroll: true });
          } finally {
            link.removeEventListener('focusin', keepPlace);
          }
        }
      }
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
  addEventListener('blur', release);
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
  // A stop can take over after scrolling settles (Taper), or without
  // scrolling at all (Doodles). Watch the switches, not the transforms
  // written every frame.
  const parts = new Set(document.querySelectorAll('[data-stop]'));
  for (const link of exits) {
    for (let el = link; el && el !== document.documentElement; el = el.parentElement) parts.add(el);
  }
  const switches = { attributeFilter: ['class', 'hidden', 'inert'] };
  for (const part of parts) root.observe(part, switches);
  document.fonts.ready.then(queue);
  queue();
}
