/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// When brush lettering would have to be set too small to read, put
// the caption on a strip of rice paper and give it more scroll length.
export function passages(sections) {
  const paper = sections.map((e) => e.querySelector('.passage'));
  const rise = sections.map(() => 0),
    length = sections.map(() => 0);
  let from = [];
  const lift = () => {
    for (let i = 0; i < paper.length; i++) {
      if (!length[i]) continue;
      const y = Math.round(Math.min(length[i], Math.max(0, scrollY - from[i])));
      if (rise[i] !== y) {
        rise[i] = y;
        paper[i].style.setProperty('--lift', -y + 'px');
      }
    }
  };
  const update = (measure) => {
    from = measure;
    lift();
  };
  const layout = (column, only) => {
    const changed = only == null ? paper : [paper[only]];
    for (const item of changed) item?.style.removeProperty('--lift');
    const heights = changed.map((item) =>
      item && column ? Math.max(0, item.scrollHeight - item.clientHeight) : 0,
    );
    for (const [j, h] of heights.entries()) {
      const i = only ?? j;
      rise[i] = 0;
      if (length[i] !== h) {
        length[i] = h;
        sections[i].style.setProperty('--spill', h ? h + 'px' : '');
      }
    }
  };
  const read = (i, target) => {
    if (!length[i] || !target || !paper[i].contains(target)) return from[i];
    const b = paper[i].getBoundingClientRect(),
      nav = target.closest('.apps-nav'),
      app = nav?.parentElement.getBoundingClientRect(),
      t = app && app.height < b.height - 24 ? app : (nav ?? target).getBoundingClientRect();
    let dy = 0;
    if (t.top < b.top + 5) dy = t.top - b.top - 12;
    else if (t.bottom > b.bottom - 5) dy = t.bottom - b.bottom + 12;
    return from[i] + Math.max(0, Math.min(length[i], rise[i] + dy));
  };
  return { length, lift, update, layout, read };
}
