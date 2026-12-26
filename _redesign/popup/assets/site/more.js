/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A list with more in it than one page can carry in letters large enough to read. What fits is printed. For the rest of the talks there is a line at the end that prints the next ones over them; the posts have a page of their own.

const lists = new Map();

const show = (own) => {
  const [from, to] = [own.cuts[own.at], own.cuts[own.at + 1]];
  own.items.forEach((li, i) => li.classList.toggle('later', i < from || i >= to));
  if (own.more)
    own.more.textContent = own.at < own.cuts.length - 2 ? 'More talks' : 'Back to the first talks';
};
const endOf = (list, turned) => {
  const li = document.createElement('li'),
    button = document.createElement('button'),
    words = document.createElement('span');
  button.type = 'button';
  words.className = 'pr';
  words.textContent = 'More talks';
  button.append(words);
  li.append(button);
  list.append(li);
  button.addEventListener('click', () => {
    const own = lists.get(list);
    own.at = (own.at + 1) % (own.cuts.length - 1);
    show(own);
    turned();
  });
  return words;
};
/** Everything on one page again, to measure it. */
export const unfold = () => {
  for (const li of document.querySelectorAll('.list > li')) li.classList.remove('later');
  for (const { more } of lists.values()) more?.closest('li').classList.add('later');
};
/** Cuts a list into pages of so much height. turned: what to do when somebody has asked for the next one. */
export function share(list, room, turned) {
  const own = lists.get(list) || { items: [...list.children], at: 0 };
  lists.set(list, own);
  const talks = list.dataset.more !== undefined,
    top = (li) => li.offsetTop - own.items[0].offsetTop;
  if (talks) own.more ??= endOf(list, turned);
  own.more?.closest('li').classList.remove('later');
  const line = own.more ? own.more.closest('li').offsetHeight * 1.3 : 0;
  own.cuts = [0];
  own.items.forEach((li, i) => {
    const from = own.cuts.at(-1);
    if (i > from && top(li) + li.offsetHeight - top(own.items[from]) > room - line) own.cuts.push(i);
  });
  own.cuts.push(own.items.length);
  own.at = Math.min(own.at, own.cuts.length - 2);
  show(own);
}
