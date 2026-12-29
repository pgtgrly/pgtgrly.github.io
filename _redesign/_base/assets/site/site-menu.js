/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Supplement the opening links only when they have left the page.
// This also works on a page waiting for a slow scene or without WebGL.
const control = 'a[href],button,summary,select,input,textarea,[role=button]';
const ignore = 'script,style,svg,template,noscript,.vh,.skip,#site-links';
const gap = 5;

function showing(el) {
  if (el.checkVisibility) return el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const css = getComputedStyle(el);
  return css.opacity !== '0' && css.visibility === 'visible';
}

function available(el, w, h) {
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height || r.top < 0 || r.left < 0 || r.right > w + 1 || r.bottom > h + 1 || !showing(el))
    return false;
  const under = document.elementFromPoint((r.left + r.right) * 0.5, (r.top + r.bottom) * 0.5);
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
    { rootMargin: '96px 0px' },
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
        rect.bottom < 0 ||
        rect.top > h ||
        rect.right < 0 ||
        rect.left > w ||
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
  const right = w - width - 10,
    bottom = h - height - gap;
  const x0 = Math.max(0, Math.min(10, right)),
    y0 = gap;
  const fits = (x, y) =>
    boxes.every(
      (r) =>
        x >= r.right + gap || x + width <= r.left - gap || y >= r.bottom + gap || y + height <= r.top - gap,
    );
  // Keep a clear seat. Never shuttle between sides just because the
  // reader reached the space between two lines.
  if (
    previous &&
    previous[0] <= right &&
    previous[1] <= bottom &&
    (previous[1] <= gap + 5 || previous[1] >= bottom - 5) &&
    fits(...previous)
  )
    return previous;
  const cols = [right, x0, Math.round((w - width) / 2)];
  const rows = [y0, bottom, y0 + height + 8, bottom - height - 8];
  for (const y of rows)
    for (const x of cols) if (y >= 0 && x >= 0 && y <= bottom && fits(x, y)) return [x, y];
  // A projecting caption or a column of controls can break that grid.
  // Try the exact gaps along the edges, closest to the top first.
  const edges = boxes.map((r) => Math.ceil(r.bottom + gap)).filter((y) => y > gap && y <= bottom);
  for (const y of edges.sort((a, b) => a - b)) for (const x of cols) if (x >= 0 && fits(x, y)) return [x, y];
  return [x0, y0];
}

export function keepMenu(template) {
  if (!template || !window.IntersectionObserver) return;
  const menu = template.content.firstElementChild;
  // Resolve relative hrefs against this page, not the inert template document.
  const originals = [...document.links].filter((el) => !el.closest('#first-view'));
  document.body.append(menu);
  const destinations = [...menu.querySelectorAll('a')].map((a) =>
    originals.filter((el) => el.href === a.href),
  );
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
      destinations.every((group) => group.some((el) => available(el, w, h)))
    ) {
      if (!menu.hidden) menu.hidden = true;
      where = null;
      return;
    }
    scan ??= obstacles(menu, queue);
    const boxes = scan(w, h);
    if (menu.hidden) menu.hidden = false;
    const next = seat(menu, boxes, w, h, where);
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
  root.observe(document.documentElement, { attributes: true });
  document.fonts.ready.then(queue);
  queue();
}
