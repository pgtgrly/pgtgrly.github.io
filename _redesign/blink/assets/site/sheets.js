/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Most rooms hang a wooden frame or a sheet of paper behind each link.
// When the notes won't fit on that wall, lay them out as a longer file.
// It follows the document's own scroll. There is no second scroll area.
function fits(list, limit) {
  const cards = [];
  for (const item of list.children) {
    const box = item.getBoundingClientRect();
    if (!box.width || box.bottom > limit || item.scrollHeight > item.clientHeight + 1) return false;
    if (
      cards.some((b) => b.top < box.bottom && b.bottom > box.top && b.left < box.right && b.right > box.left)
    )
      return false;
    cards.push(box);
  }
  return true;
}

export function measureSheets(parts, height) {
  const rooms = new Map();
  const groups = [];
  for (const part of parts) {
    const list = part.querySelector('.frames,.papers');
    if (!list) continue;
    part.classList.remove('unfolded');
    groups.push({ part, list, plot: list.closest('.plot'), caption: part.querySelector('.say') });
  }
  const hands = document.querySelector('.hands').getBoundingClientRect();
  const top = document.querySelector('.top').getBoundingClientRect().bottom;
  const bottom = (hands.top > height / 2 ? hands.top : height) - 12;
  for (const group of groups) {
    const { part, list, plot, caption } = group;
    const limit = caption ? Math.min(bottom, caption.getBoundingClientRect().top - 16) : bottom;
    if (fits(list, limit)) continue;
    group.start = Math.ceil(Math.max(top, plot.querySelector('.torn').getBoundingClientRect().bottom) + 6);
    rooms.set(part, group);
  }
  for (const { part, start } of rooms.values()) {
    part.style.setProperty('--file-top', start + 'px');
    part.style.setProperty('--file-bottom', height - bottom + 'px');
    part.style.setProperty('--lift', '0px');
    part.classList.add('unfolded');
  }
  for (const group of rooms.values()) {
    const { part, list, caption, start } = group;
    const end = (caption || list).getBoundingClientRect().bottom;
    group.travel = Math.max(0, Math.ceil(end + 12 - bottom));
    group.lead = height * 0.18;
    group.middle = (start + bottom) / 2;
    group.lift = 0;
    part.style.setProperty('--travel', group.travel + 'px');
  }
  return rooms;
}

const clamp = (y, max) => Math.min(Math.max(y, 0), max);

// All measurements are made at layout time. Keep scrolling to one
// transform change, with a short pause at either end of the file.
export function readSheet(group, y) {
  if (!group) return;
  const lift = Math.round(clamp(y - group.lead, group.travel));
  if (lift === group.lift) return;
  group.lift = lift;
  group.part.style.setProperty('--lift', -lift + 'px');
}

export function sheetFocus(group, target) {
  if (!target) return group.lead;
  const box = target.getBoundingClientRect();
  const middle = box.top + box.height / 2;
  return group.lead + clamp(group.lift + middle - group.middle, group.travel);
}
