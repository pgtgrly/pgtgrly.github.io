/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The catalogue. Every word of the blog, in order, and a way to find the page that has what you asked for.
const clean = (w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''),
  esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export class Catalogue {
  constructor(posts) {
    this.posts = posts;
    this.tokens = [];
    posts.forEach((p, n) => {
      p.words = p.x
        .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
        .replace(
          /&(amp|lt|gt|quot|nbsp);/g,
          (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' })[e],
        )
        .split(/\s+/)
        .filter(Boolean);
      p.from = this.tokens.length;
      p.map = [];
      p.words.forEach((w, i) => {
        const c = clean(w);
        if (!c) return;
        p.map.push(i);
        this.tokens.push({ w: c, k: c.toLowerCase(), n, i, id: this.tokens.length });
      });
    });
    this.keys = new Map();
    for (const t of this.tokens) {
      let a = this.keys.get(t.k);
      if (!a) this.keys.set(t.k, (a = []));
      a.push(t.id);
    }
  }
  terms(q) {
    return [...new Set(q.toLowerCase().split(/\s+/).map(clean).filter(Boolean))].slice(0, 6);
  }
  find(q) {
    const terms = this.terms(q);
    if (!terms.length) return null;
    const sets = terms.map((t) => {
        const keys = [...this.keys.keys()]
          .filter((k) => k === t || (t.length > 2 && k.startsWith(t)))
          .sort((a, b) => (b === t) - (a === t) || this.keys.get(b).length - this.keys.get(a).length);
        return { t, keys, at: keys.flatMap((k) => this.keys.get(k)).sort((a, b) => a - b) };
      }),
      rare = sets.filter((s) => s.at.length);
    if (!rare.length) return { terms, words: [], count: 0, posts: 0, hits: [] };
    const all = rare.flatMap((s) => s.at.map((a) => [a, s])).sort((a, b) => a[0] - b[0]),
      hits = [];
    let j = 0;
    for (let i = 0; i < all.length; i++) {
      while (all[i][0] - all[j][0] > 45) j++;
      const n = this.tokens[all[i][0]].n,
        seen = new Map();
      let c = 0;
      for (let k = j; k <= i; k++)
        if (this.tokens[all[k][0]].n === n) {
          seen.set(all[k][1], 1);
          c++;
        }
      let s = Math.min(c, 5) * 0.4;
      for (const q of seen.keys()) s += 4 + 2 / Math.log2(2 + q.at.length);
      const title = this.posts[n].t.toLowerCase();
      for (const q of rare) if (title.includes(q.t)) s += 1.2;
      hits.push({ s, id: all[j][0], n });
    }
    hits.sort((a, b) => b.s - a.s || a.id - b.id);
    const out = [],
      per = {};
    for (const h of hits) {
      if (out.length >= 5) break;
      if (out.some((o) => Math.abs(o.id - h.id) < 90) || (per[h.n] || 0) > 1) continue;
      per[h.n] = (per[h.n] || 0) + 1;
      out.push(h);
    }
    const count = rare.reduce((a, s) => a + s.at.length, 0),
      words = [];
    for (let i = 0; words.length < 12 && i < 12; i++)
      for (const s of rare) if (s.keys[i] && words.length < 12) words.push(s.keys[i]);
    return { terms, words, count, posts: new Set(all.map((a) => this.tokens[a[0]].n)).size, hits: out };
  }
  line(id, terms) {
    const t = this.tokens[id],
      p = this.posts[t.n],
      a = Math.max(0, t.i - 3);
    return this.html(
      p.words.slice(a, a + 13).filter((w) => w !== '¶'),
      terms,
    );
  }
  html(words, terms, one) {
    return words
      .map((w, i) => {
        const c = clean(w).toLowerCase();
        return i === one || terms?.some((t) => c === t || (t.length > 2 && c.startsWith(t)))
          ? `<mark>${esc(w)}</mark>`
          : esc(w);
      })
      .join(' ');
  }
  /* a post cut into pages of so many letters, always at the same places */
  pages(n, size) {
    const p = this.posts[n];
    if (p.cut?.size === size) return p.cut;
    const cut = [0];
    let c = 0;
    p.words.forEach((w, i) => {
      const l = w === '¶' ? 46 : w.length + 1;
      if (c + l > size && i > cut[cut.length - 1] + 5) {
        cut.push(i);
        c = 0;
      }
      c += l;
    });
    cut.size = size;
    return (p.cut = cut);
  }
  pageOf(id, size) {
    const t = this.tokens[id],
      c = this.pages(t.n, size);
    let k = 0;
    while (k + 1 < c.length && c[k + 1] <= t.i) k++;
    return k;
  }
  page(n, k, size, terms, id) {
    const c = this.pages(n, size),
      p = this.posts[n];
    if (k < 0 || k >= c.length) return '';
    const a = c[k],
      W = p.words.slice(a, c[k + 1]),
      one = id == null ? -1 : this.tokens[id].i - a,
      out = [];
    let s = 0;
    for (let i = 0; i <= W.length; i++)
      if (i === W.length || W[i] === '¶') {
        const part = W.slice(s, i);
        if (part.length) out.push(`<p>${this.html(part, terms, one - s)}</p>`);
        s = i + 1;
      }
    return out.join('');
  }
}
