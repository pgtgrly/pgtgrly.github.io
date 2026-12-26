/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Can the page be used? The Tab key, every button, and the studio's apps one after another.
import { stops } from './open.mjs';

const PRESSABLE = 'button:not([data-sound]):not([data-tune])';

/* ---- the keyboard ---- */
// Runs in the page: what the Tab key is on now
function focused() {
  const e = document.activeElement;
  if (!e || e === document.body) return null;
  const r = e.getBoundingClientRect(),
    s = getComputedStyle(e);
  return {
    says: (e.getAttribute('aria-label') || e.textContent || e.tagName)
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 40),
    skip: e.matches('.skip'),
    seen: r.width > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth,
    ring: (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none',
    looks: [s.color, s.backgroundColor, s.borderColor, s.textDecoration, s.transform].join(),
    last: e.dataset.tab,
  };
}

export async function keyboard(page, fault) {
  await page.evaluate(() => (document.activeElement?.blur(), scrollTo(0, 0)));
  const total = await page.evaluate(() => {
    const all = [...document.querySelectorAll('a[href], button, input, select, summary, [tabindex="0"]')];
    return all.filter((e) => !e.disabled && e.checkVisibility({ visibilityProperty: true })).length;
  });
  const seen = new Set();
  for (let i = 0; i < Math.min(total + 10, 120); i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(i ? 160 : 300);
    let on = await page.evaluate(focused);
    // the page may still be on its way there
    for (let t = 0; t < 5 && on && !(on.seen && on.ring); t++) {
      await page.waitForTimeout(t ? 900 : 450);
      const was = on;
      on = await page.evaluate(focused);
      if (on?.seen && was.seen) break; // it has arrived, and there is no ring round it
    }
    if (!on) break; // past the end of the page
    if (i === 0 && !on.skip)
      fault('keyboard', `the first Tab goes to “${on.says}”, not to the link that skips to the words`);
    if (!on.seen) fault('keyboard', `Tab goes to “${on.says}”, which is out of sight`);
    if (!on.ring) {
      const calm = await page.evaluate(() => {
        const e = document.activeElement;
        e.blur();
        const s = getComputedStyle(e),
          looks = [s.color, s.backgroundColor, s.borderColor, s.textDecoration, s.transform].join();
        e.focus();
        return looks;
      });
      if (calm === on.looks) fault('keyboard', `nothing shows that “${on.says}” has the keyboard`);
    }
    seen.add(on.says);
  }
  if (seen.size < 5) fault('keyboard', `Tab reaches only ${seen.size} things`);
}

/* ---- every button ---- */
export async function buttons(page, fault) {
  let now = 'before any button';
  page.on('pageerror', (e) => fault('buttons', `after “${now}”: ${e.message.slice(0, 160)}`));
  const count = await page.locator(PRESSABLE).count();
  for (let i = 0; i < count; i++) {
    const says = await page.evaluate(
      ([all, i]) => {
        const b = document.querySelectorAll(all)[i];
        if (!b || b.hidden || b.disabled) return '';
        b.scrollIntoView({ block: 'center', behavior: 'instant' });
        return (b.getAttribute('aria-label') || b.textContent || b.className)
          .trim()
          .replace(/\s+/g, ' ')
          .slice(0, 40);
      },
      [PRESSABLE, i],
    );
    if (!says) continue;
    now = says;
    await page.waitForTimeout(150);
    // the world runs on for a while after it, so that a mistake later in the show is found too
    await page
      .evaluate(
        ([all, i]) => {
          window.world?.run?.(1);
          document.querySelectorAll(all)[i]?.click();
          window.world?.run?.(100);
        },
        [PRESSABLE, i],
      )
      .catch((e) => fault('buttons', `“${now}”: ${e.message.split('\n')[0].slice(0, 160)}`));
    await page.waitForTimeout(150);
  }
  return count;
}

/* ---- the studio's apps ---- */
const shownApps = () =>
  [...document.querySelectorAll('.app')].flatMap((a) => {
    const h = a.querySelector('h3'),
      shows = h?.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    return shows ? [h.textContent.trim()] : [];
  });

// Steps through the apps with the page's own arrow. Each one must come into view, alone, within a few seconds.
export async function apps(page, fault) {
  const all = () => page.evaluate(() => [...document.querySelectorAll('.app h3')].map((h) => h.textContent.trim()));
  // some worlds put their words together letter by letter: wait until they say the same twice
  let names = await all();
  for (let t = 0, was; t < 20 && was !== names.join(); t++) {
    was = names.join();
    await page.waitForTimeout(400);
    names = await all();
  }
  if (!names.length) return fault('apps', 'the studio shows no apps');
  if (names.length < 2) return;
  const arrow = page.locator('.apps-nav [data-step="1"]').first();
  if (!(await arrow.count())) return; // this world shows all of them at once
  await arrow.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(800);
  // words that stand still in front of a moving scene can only be seen at their own stop
  const inSight = async () => (await page.evaluate(shownApps)).length > 0;
  if (!(await inSight())) {
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); // stops() goes down from the top
    await stops(page, async (u) => {
      if (await inSight()) return true;
      // a door may still have to open, a board to be painted, or somebody to walk there
      for (let i = 0; i < 4; i++) {
        await page.evaluate((u) => window.photograph?.(u, 12), u).catch(() => {});
        await page.waitForTimeout(700);
        if (await inSight()) return true;
      }
    });
  }
  for (let i = 1; i <= names.length; i++) {
    const next = names[i % names.length];
    await arrow.evaluate((e) => e.click());
    let on = [];
    for (let t = 0; t < 30 && on.join() !== next; t++) {
      await page.waitForTimeout(250);
      await page.evaluate(() => window.world?.run?.(8));
      on = await page.evaluate(shownApps);
    }
    if (on.join() !== next)
      fault('apps', `the arrow should lead to ${next}, but the page shows ${on.join(' and ') || 'nothing'}`);
  }
}

/* ---- names for people who listen to the page ---- */
export async function names(page, fault) {
  const bad = await page.evaluate(() => {
    const out = [];
    const says = (e) =>
      (e.getAttribute('aria-label') || e.textContent || e.title || e.querySelector('img')?.alt || '').trim();
    for (const e of document.querySelectorAll('a[href], button'))
      if (!says(e))
        out.push(`a ${e.tagName === 'A' ? 'link' : 'button'} without a name: ${e.outerHTML.slice(0, 80)}`);
    for (const e of document.querySelectorAll('img:not([alt])'))
      out.push(`a picture without alt text: ${e.outerHTML.slice(0, 80)}`);
    let level = 0;
    for (const h of document.querySelectorAll('h1, h2, h3, h4, h5')) {
      if (+h.tagName[1] > level + 1)
        out.push(
          `the heading “${h.textContent.trim().slice(0, 40)}” jumps from h${level} to ${h.tagName.toLowerCase()}`,
        );
      level = +h.tagName[1];
    }
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
    for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i)))
      out.push(`two things on the page have the id ${id}`);
    if (!document.documentElement.lang) out.push('the page does not say its language');
    if (!document.querySelector('main')) out.push('the page has no <main>');
    return out;
  });
  for (const what of bad) fault('names', what);
}
