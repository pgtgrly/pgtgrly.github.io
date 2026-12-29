/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the visitor is, as one number: 0 is the first stop, 1 the second, and 0.5 halfway on the way there.
// A stop holds while its sheet stands still; the way is the stretch in between.
export function stops() {
  const list = [...document.querySelectorAll('[data-stop]')].map((el) => ({
    el,
    name: el.dataset.stop,
    sheet: el.querySelector('.sheet'),
  }));
  const measure = () => {
    const H = innerHeight;
    const heights = list.map(({ sheet }) => sheet?.offsetHeight);
    list.forEach(({ sheet }, i) => sheet?.style.setProperty('--tall', heights[i] + 'px'));
    for (const s of list) {
      const r = s.el.getBoundingClientRect(),
        top = r.top + scrollY;
      s.from = Math.max(0, top - H * 0.04);
      s.to = Math.max(s.from, top + r.height - H * 1.04);
    }
    list[0].from = 0;
  };
  measure();
  document.fonts?.ready.then(measure);
  return {
    list,
    measure,
    at(y = scrollY) {
      let i = 0;
      while (i < list.length - 1 && y >= list[i + 1].from) i++;
      const a = list[i],
        b = list[i + 1];
      if (!b || y <= a.to) return i;
      return i + Math.min(1, (y - a.to) / Math.max(1, b.from - a.to));
    },
    read(i, target) {
      const { sheet, name, from } = list[i];
      let y = i ? this.y(i) : 0;
      if (target && sheet && name !== 'writing') {
        const { top } = sheet.getBoundingClientRect();
        let r = target.getBoundingClientRect();
        const group = target.closest('.apps')?.getBoundingClientRect();
        if (group && group.height < innerHeight - 20) r = group;
        const base = from + innerHeight * 0.04 - top;
        y = Math.min(base + r.top - 6, Math.max(y, base + r.bottom - innerHeight + 8));
      }
      scrollTo({ top: y, behavior: 'instant' });
    },
    // the scroll that shows this number
    y(u) {
      const i = Math.min(list.length - 1, Math.floor(u)),
        f = u - i,
        a = list[i],
        b = list[i + 1];
      return f && b ? a.to + (b.from - a.to) * f : a.from + (a.to - a.from) * 0.5;
    },
  };
}
