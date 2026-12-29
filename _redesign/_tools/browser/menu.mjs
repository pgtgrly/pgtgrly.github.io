/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A screenshot can hide the entire line covered by a fixed menu. Check
// the geometry before the compositor removes it, including the padding
// around each link. Runs in the page at the two reading sizes.
export function menu() {
  const row = document.getElementById('site-links');
  const links = row ? [...row.querySelectorAll('a[href]')] : [];
  if (
    links.map((a) => a.textContent.trim()).join(' ') !== 'Blog Résumé Studio' ||
    new Set(links.map((a) => a.href)).size !== 3
  )
    return ['missing site menu'];
  const w = document.documentElement.clientWidth,
    h = innerHeight;
  const visible = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  function reachable(el) {
    const r = el.getBoundingClientRect();
    return (
      r.width &&
      r.height &&
      r.left >= -1 &&
      r.top >= -1 &&
      r.right <= w + 1 &&
      r.bottom <= h + 1 &&
      visible(el) &&
      el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
    );
  }
  const list = row.hidden ? [...document.links] : links;
  const faults = new Set();
  for (const a of links) {
    if (!list.some((el) => el.href === a.href && reachable(el))) faults.add('cannot reach ' + a.textContent);
  }
  const native = [...document.links].filter((a) => !a.closest('#site-links,#first-view'));
  const together = native.some((first) => {
    let el = first,
      top = 0,
      bottom = h;
    for (const link of links) {
      if (el?.href !== link.href || !reachable(el)) return false;
      const b = el.getBoundingClientRect();
      top = Math.max(top, b.top);
      bottom = Math.min(bottom, b.bottom);
      el = el.nextElementSibling;
    }
    return bottom > top;
  });
  if (row.hidden) {
    if (!together) faults.add('site links are scattered');
    return [...faults];
  }
  if (together) faults.add('site menu duplicates visible links');
  const r = row.getBoundingClientRect();
  if (
    row.scrollWidth > row.clientWidth + 1 ||
    links.some((a) => {
      const b = a.getBoundingClientRect();
      return Math.min(b.width, b.height) < 43.99 || Math.abs(b.top - r.top) > 1;
    })
  )
    faults.add('site links must fit in one row with 44 px targets');
  const hits = (b) =>
    b.width > 0.5 &&
    b.height > 0.5 &&
    b.right > r.left + 0.5 &&
    b.left < r.right - 0.5 &&
    b.bottom > r.top + 0.5 &&
    b.top < r.bottom - 0.5;
  function covered(el, rects, label) {
    if (![...rects].some(hits) || !visible(el)) return;
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      const css = getComputedStyle(p);
      if (+css.opacity < 0.03 || css.clipPath.startsWith('inset(50%')) return;
      if (css.overflowY !== 'visible' && !hits(p.getBoundingClientRect())) return;
    }
    faults.add('site menu covers “' + label.trim().replace(/\s+/g, ' ').slice(0, 40) + '”');
  }
  const control = 'a[href],button,select,textarea,input,summary,[role=button],[data-menu-clear]';
  const ignore = '#site-links,.skip,.vh,script,style,svg,noscript,template';
  for (const el of document.querySelectorAll(control)) {
    if (!el.closest(ignore))
      covered(
        el,
        el.getClientRects(),
        el.ariaLabel || el.dataset.menuClear || el.textContent || el.localName,
      );
  }
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let t = words.nextNode(); t; t = words.nextNode()) {
    const el = t.parentElement;
    if (
      !t.data.trim() ||
      el.closest(ignore + ',' + control) ||
      getComputedStyle(el).color === 'rgba(0, 0, 0, 0)'
    )
      continue;
    range.selectNodeContents(t);
    covered(el, range.getClientRects(), t.data);
  }
  return [...faults];
}
