/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Carry the lit signal from the instrument into the printed timetable and announce its destination.

export function service(key) {
  const rows = [...document.querySelectorAll('[data-' + key + ']')];
  const live = document.getElementById('call-' + key);
  let last;
  const call = (i, announce = true) => {
    last?.removeAttribute('data-here');
    last = rows[i];
    if (!last) return;
    last.toggleAttribute('data-here', true);
    if (announce && live) {
      const target = last.querySelector('a');
      live.textContent = [...target.childNodes]
        .map((n) => n.textContent.trim())
        .filter(Boolean)
        .join(', ');
    }
  };
  call(0, false);
  return { call, names: rows.map((el) => el.dataset[key]?.trim().toUpperCase() ?? '') };
}
