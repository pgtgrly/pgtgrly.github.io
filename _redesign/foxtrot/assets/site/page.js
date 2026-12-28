/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The page and the picture: which stop the scroll bar is at, where the cards with his words are, and what the visitor's hand is doing.
const rows = [...document.querySelectorAll('[data-shot]')];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const cards = rows.map((r) => r.querySelector('.copy')),
  acts = rows.map((r) => r.querySelector('.act'));
let tops = [],
  travel = 1,
  rest = [],
  last = 0, // where the scroll bar was
  way = 1, // and which way it went
  still = 0, // seconds since then
  ahead = 0; // how far the street has gone on without it
const PATIENCE = 0.18; // seconds
// A short window can hold less than a whole programme. Turn the next
// stretch of page into travel inside the paper, leaving the street still.
let extra = [];
const seen = rows.map(() => -1);
function read() {
  const y = scrollY;
  for (let i = 0; i < cards.length; i++) {
    if (!extra[i]) continue;
    const at = Math.round(clamp(y - tops[i] - (i ? travel : 0), 0, extra[i]));
    if (seen[i] === at) continue;
    seen[i] = at;
    cards[i].scrollTop = at;
  }
}

export const page = {
  names: rows.map((r) => r.dataset.shot),
  rows,
  // where everything is when nothing is on its way
  measure() {
    const lengths = cards.map((c) => (c ? Math.max(0, c.scrollHeight - c.clientHeight) : 0));
    for (const [i, n] of lengths.entries()) {
      if (n === extra[i]) continue;
      rows[i].style.setProperty('--spill', n ? n + 'px' : '');
      seen[i] = -1;
    }
    extra = lengths;
    tops = rows.map((r) => r.getBoundingClientRect().top + scrollY);
    travel = Math.max(1, rows[0].offsetHeight - rows[0].firstElementChild.offsetHeight - tops[1]);
    this.lay();
    read();
  },
  lay() {
    rest = cards.map(
      (c) => c && [c.offsetLeft, c.offsetTop, c.offsetLeft + c.offsetWidth, c.offsetTop + c.offsetHeight],
    );
  },
  // left, top, right and bottom of the words of stop k, in the window, when it is there
  card: (k) => rest[k],
  // the top of whatever stands under the picture on a tall window
  words: (k) => Math.min(...[cards[k], acts[k]].filter(Boolean).map((c) => c.offsetTop)),
  // the stop the scroll bar is at. 2.25 is a quarter of the way from the third to the fourth
  where() {
    const y = scrollY;
    let k = 0;
    while (k < rows.length - 1 && y >= tops[k + 1] + travel - 1) k++;
    return k + (k < rows.length - 1 ? clamp((y - tops[k + 1]) / travel) : 0);
  },
  // where the street should be. While the page moves it follows the scroll bar. Nobody should have to look at half a card: when the
  // page rests between two stops, the street rolls on by itself to the next one, and waits there for the scroll bar
  follow(dt) {
    const u = this.where(),
      by = u - last;
    last = u;
    if (by) {
      still = 0;
      way = Math.sign(by);
      // towards that stop: wait for it. Away from it: let go of it, little by little
      if (by * ahead > 0) ahead = Math.sign(ahead) * Math.max(0, Math.abs(ahead) - Math.abs(by));
      else ahead *= Math.exp(-5 * Math.abs(by));
    } else still += dt;
    const k = Math.floor(u + (way > 0 ? 0.7 : 0.3));
    if (still > PATIENCE)
      ahead += (k - u - ahead) * (1 - Math.exp(-dt * Math.min(5, (still - PATIENCE) * 8)));
    return u + ahead;
  },
  jump(u, control) {
    const k = Math.floor(clamp(u, 0, rows.length - 1) + 1e-6),
      t = u - k,
      from = k ? tops[k] + travel : 0,
      to = tops[k + 1] ?? document.documentElement.scrollHeight - innerHeight;
    let offset = !k || extra[k] ? 0 : (to - from) * 0.4;
    const card = cards[k];
    if (extra[k] && control && card.contains(control)) {
      const lane = control.closest('.apps-nav'),
        box = card.getBoundingClientRect(),
        full = lane?.parentElement.getBoundingClientRect(),
        b = full && full.height < box.height - 24 ? full : (lane ?? control).getBoundingClientRect();
      const dy =
        b.bottom > box.bottom - 5
          ? b.bottom - box.bottom + 12
          : b.top < box.top + 5
            ? b.top - box.top - 12
            : 0;
      offset = clamp(card.scrollTop + dy, 0, extra[k]);
    }
    scrollTo({
      top: t > 0.001 && k < rows.length - 1 ? tops[k + 1] + t * travel : from + offset,
      behavior: 'instant',
    });
    read();
  },
  // the words of stop k have gone this far to the side, and this much of them is there
  slide(k, x, seen = 1) {
    const far = Math.abs(x) > innerWidth * 1.3;
    for (const el of [cards[k], acts[k]]) {
      if (!el) continue;
      const css = far || seen < 0.01 ? 'gone' : `${Math.round(x)} ${seen.toFixed(2)}`;
      if (el.was === css) continue;
      el.was = css;
      el.style.transform = `translate3d(${Math.round(clamp(x, -innerWidth * 1.4, innerWidth * 1.4))}px, 0, 0)`;
      el.style.opacity = far ? 0 : seen;
      const away = far || seen < 0.5;
      el.style.pointerEvents = away ? 'none' : '';
      el.toggleAttribute('data-away', away);
    }
  },
  // film: whoever wants to know about the hand. act: the scene at stop k
  start(film, act) {
    addEventListener('scroll', read, { passive: true });
    addEventListener('click', (e) => {
      if (e.button || e.target.closest?.('a, button, summary, .copy, .app')) return;
      film.point(e.clientX, e.clientY);
      film.press();
    });
    // somebody on the keyboard has reached a link of another stop: go there, or it would be out of the picture
    document.addEventListener('focusin', ({ target }) => {
      const k = rows.indexOf(target.closest('[data-shot]'));
      if (
        k >= 0 &&
        target.matches(':focus-visible') &&
        (Math.abs(this.where() - k) > 0.01 || (extra[k] && cards[k].contains(target)))
      )
        this.jump(k, target);
    });
    document.querySelector('.skip')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.jump(1);
      rows[1].querySelector('h2').focus?.({ preventScroll: true });
    });
    // buttons say what they do: data-do="squirt" calls squirt() on the scene they belong to
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-do]');
      if (!b) return;
      const row = b.closest('[data-shot]');
      act(rows.indexOf(row))?.[b.dataset.do]?.(b);
      film.redraw();
    });
    const again = new ResizeObserver(() => {
      this.measure();
      film.fit();
      film.redraw();
    });
    for (const c of cards)
      if (c) {
        again.observe(c);
        for (const list of c.querySelectorAll('details,ul,.apps')) again.observe(list);
      }
  },
};
