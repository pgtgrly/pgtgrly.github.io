/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How one app's words give way to the next. Each move says what leaving and arriving look like; `d` is 1 going on and -1 going back.
// A design names one with `apps:` in its look.yml, or passes a function of its own to apps.words (see apps.js).
//
// leave / arrive: keyframes. ms: how long each takes. after: when the new words start, as a share of ms (1 = once the old ones have gone).
const px = (n) => `${n}px`;
const clip = (from, to, extra = {}) => [
  { clipPath: from, ...extra },
  { clipPath: to, ...extra },
];
const seen = [{ opacity: 1 }, { opacity: 0 }];
const back = (frames) => [...frames].reverse();

// moves with a mask need one number that a browser knows how to animate
let canMask = false;
try {
  CSS.registerProperty({
    name: '--change-by',
    syntax: '<percentage>',
    inherits: false,
    initialValue: '100%',
  });
  canMask = true;
} catch {
  canMask = typeof CSS !== 'undefined' && 'registerProperty' in CSS;
}
const masked = (mask, size = 'auto', ms = 520) => {
  if (!canMask) return { leave: () => seen, arrive: () => back(seen), ms: 260, after: 0.8 };
  const looks = { maskImage: mask, webkitMaskImage: mask, maskSize: size, webkitMaskSize: size };
  return {
    leave: () => [
      { '--change-by': '100%', ...looks },
      { '--change-by': '0%', ...looks },
    ],
    arrive: () => [
      { '--change-by': '0%', ...looks },
      { '--change-by': '100%', ...looks },
    ],
    ms,
    after: 0.75,
  };
};
const both = (leave, arrive, rest = {}) => ({
  leave,
  arrive,
  ms: 420,
  after: 0.35,
  ease: 'cubic-bezier(.3,.1,.2,1)',
  ...rest,
});
const steps = (n, frames) => frames.map((f) => ({ ...f, easing: `steps(${n})` }));

export const moves = {
  /* ---- things that slide, turn and fall ---- */
  slide: both(
    (d) => [
      { transform: 'none', opacity: 1 },
      { transform: `translateX(${-d * 60}%)`, opacity: 0 },
    ],
    (d) => [
      { transform: `translateX(${d * 60}%)`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
  ),
  lift: both(
    (d) => [
      { transform: 'none', opacity: 1 },
      { transform: `translateY(${-d * 2.2}rem)`, opacity: 0 },
    ],
    (d) => [
      { transform: `translateY(${d * 2.2}rem)`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
  ),
  drop: both(
    () => [
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.6,0,1,.6)' },
      { transform: 'translateY(5rem) rotate(4deg)', opacity: 0 },
    ],
    () => [
      { transform: 'translateY(-4rem)', opacity: 0, easing: 'cubic-bezier(.5,0,1,.7)' },
      { transform: 'none', opacity: 1, offset: 0.5, easing: 'cubic-bezier(0,.5,.5,1)' },
      { transform: 'translateY(-.7rem)', offset: 0.72, easing: 'cubic-bezier(.5,0,1,.7)' },
      { transform: 'none', opacity: 1 },
    ],
    { ms: 520, after: 0.6, ease: 'linear' },
  ),
  flip: both(
    (d) => [
      { transform: 'perspective(60rem) rotateY(0)' },
      { transform: `perspective(60rem) rotateY(${-d * 90}deg)` },
    ],
    (d) => [
      { transform: `perspective(60rem) rotateY(${d * 90}deg)` },
      { transform: 'perspective(60rem) rotateY(0)' },
    ],
    { ms: 260, after: 1, ease: 'ease-in-out' },
  ),
  page: both(
    (d) => [
      { transform: 'perspective(70rem) rotateY(0)', transformOrigin: d > 0 ? '0 50%' : '100% 50%' },
      {
        transform: `perspective(70rem) rotateY(${-d * 96}deg)`,
        transformOrigin: d > 0 ? '0 50%' : '100% 50%',
        opacity: 0.4,
      },
    ],
    () => [{ opacity: 0 }, { opacity: 1 }],
    { ms: 460, after: 0.3, ease: 'cubic-bezier(.4,0,.6,1)' },
  ),
  roll: both(
    (d) => [
      { transform: 'perspective(50rem) rotateX(0)', transformOrigin: '50% 50% -4rem', opacity: 1 },
      { transform: `perspective(50rem) rotateX(${d * 80}deg)`, transformOrigin: '50% 50% -4rem', opacity: 0 },
    ],
    (d) => [
      {
        transform: `perspective(50rem) rotateX(${-d * 80}deg)`,
        transformOrigin: '50% 50% -4rem',
        opacity: 0,
      },
      { transform: 'perspective(50rem) rotateX(0)', transformOrigin: '50% 50% -4rem', opacity: 1 },
    ],
    { after: 0 },
  ),
  fold: both(
    () => [
      { transform: 'perspective(50rem) rotateX(0)', transformOrigin: '50% 0' },
      { transform: 'perspective(50rem) rotateX(-90deg)', transformOrigin: '50% 0' },
    ],
    () => [
      { transform: 'perspective(50rem) rotateX(-90deg)', transformOrigin: '50% 0' },
      { transform: 'perspective(50rem) rotateX(12deg)', transformOrigin: '50% 0', offset: 0.7 },
      { transform: 'perspective(50rem) rotateX(0)', transformOrigin: '50% 0' },
    ],
    { ms: 340, after: 1 },
  ),
  swing: both(
    () => [
      { transform: 'rotate(0)', transformOrigin: '20% -60%', opacity: 1 },
      { transform: 'rotate(9deg)', transformOrigin: '20% -60%', opacity: 0 },
    ],
    () => [
      { transform: 'rotate(-9deg)', transformOrigin: '20% -60%', opacity: 0 },
      { transform: 'rotate(4deg)', transformOrigin: '20% -60%', opacity: 1, offset: 0.45 },
      { transform: 'rotate(-1.6deg)', transformOrigin: '20% -60%', offset: 0.75 },
      { transform: 'rotate(0)', transformOrigin: '20% -60%', opacity: 1 },
    ],
    { ms: 700, after: 0.25, ease: 'ease-in-out' },
  ),
  stamp: both(
    () => seen,
    () => [
      { transform: 'scale(1.35) rotate(-3deg)', opacity: 0 },
      { transform: 'scale(.98) rotate(.4deg)', opacity: 1, offset: 0.55 },
      { transform: 'none', opacity: 1 },
    ],
    { ms: 280, after: 0.7 },
  ),
  pop: both(
    () => [
      { transform: 'none', opacity: 1 },
      { transform: 'scale(1.12)', opacity: 0 },
    ],
    () => [
      { transform: 'scale(.6)', opacity: 0 },
      { transform: 'scale(1.05)', opacity: 1, offset: 0.6 },
      { transform: 'none', opacity: 1 },
    ],
    { ms: 320, after: 0.6 },
  ),
  through: both(
    (d) => [
      { transform: 'none', opacity: 1 },
      { transform: `scale(${d > 0 ? 1.9 : 0.5})`, opacity: 0 },
    ],
    (d) => [
      { transform: `scale(${d > 0 ? 0.5 : 1.9})`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
    { ms: 520, after: 0.2 },
  ),
  spin: both(
    (d) => [
      { transform: 'none', opacity: 1 },
      { transform: `rotate(${d * 24}deg) scale(.8)`, opacity: 0 },
    ],
    (d) => [
      { transform: `rotate(${-d * 24}deg) scale(.8)`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
    { after: 0.5 },
  ),
  /* ---- things that spread, soak and blow away ---- */
  soak: both(
    () => [
      { filter: 'blur(0)', opacity: 1 },
      { filter: 'blur(14px)', opacity: 0 },
    ],
    () => [
      { filter: 'blur(14px)', opacity: 0 },
      { filter: 'blur(0)', opacity: 1 },
    ],
    { ms: 700, after: 0.45, ease: 'ease-in-out' },
  ),
  smoke: both(
    () => [
      { filter: 'blur(0)', transform: 'none', opacity: 1 },
      { filter: 'blur(10px)', transform: 'translateY(-2.6rem) scale(1.1, 1.3)', opacity: 0 },
    ],
    () => [
      { filter: 'blur(8px)', transform: 'translateY(1.6rem)', opacity: 0 },
      { filter: 'blur(0)', transform: 'none', opacity: 1 },
    ],
    { ms: 800, after: 0.4, ease: 'ease-in-out' },
  ),
  sink: both(
    () => [
      { transform: 'none', opacity: 1, filter: 'blur(0)' },
      { transform: 'translateY(2.4rem) skewX(-4deg) scale(.96)', opacity: 0, filter: 'blur(4px)' },
    ],
    () => [
      { transform: 'translateY(2.4rem) skewX(4deg) scale(.96)', opacity: 0, filter: 'blur(4px)' },
      { transform: 'none', opacity: 1, filter: 'blur(0)' },
    ],
    { ms: 720, after: 0.45, ease: 'ease-in-out' },
  ),
  melt: both(
    () => [
      { transform: 'none', transformOrigin: '50% 0', opacity: 1, clipPath: 'inset(0 0 0 0)' },
      {
        transform: 'scaleY(1.6) skewX(3deg)',
        transformOrigin: '50% 0',
        opacity: 0,
        clipPath: 'inset(60% 0 0 0)',
      },
    ],
    () => clip('inset(0 0 100% 0)', 'inset(0 0 -10% 0)'),
    { ms: 760, after: 0.55, ease: 'cubic-bezier(.5,0,.4,1)' },
  ),
  smear: both(
    (d) => [
      { transform: 'none', filter: 'blur(0)', opacity: 1 },
      {
        transform: `translateX(${-d * 30}%) skewX(${d * 24}deg) scaleX(1.5)`,
        filter: 'blur(5px)',
        opacity: 0,
      },
    ],
    (d) => [
      {
        transform: `translateX(${d * 30}%) skewX(${d * 24}deg) scaleX(1.5)`,
        filter: 'blur(5px)',
        opacity: 0,
      },
      { transform: 'none', filter: 'blur(0)', opacity: 1 },
    ],
    { ms: 240, after: 0.5, ease: 'cubic-bezier(.5,0,.2,1)' },
  ),
  grow: both(
    () => clip('circle(120% at 18% 40%)', 'circle(0% at 18% 40%)'),
    () => clip('circle(0% at 18% 40%)', 'circle(120% at 18% 40%)'),
    { ms: 620, after: 0.7, ease: 'cubic-bezier(.5,0,.3,1)' },
  ),
  iris: both(
    () => clip('circle(75% at 50% 50%)', 'circle(0% at 50% 50%)'),
    () => clip('circle(0% at 50% 50%)', 'circle(75% at 50% 50%)'),
    { ms: 380, after: 1, ease: 'ease-in-out' },
  ),
  wipe: both(
    (d) => clip('inset(0 0 0 0)', d > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'),
    (d) => clip(d > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)', 'inset(0 0 0 0)'),
    { ms: 520, after: 0.15, ease: 'ease-in-out' },
  ),
  unroll: both(
    () => clip('inset(0 0 0 0)', 'inset(0 0 100% 0)'),
    () => clip('inset(0 0 100% 0)', 'inset(0 0 0 0)'),
    { ms: 520, after: 0.9 },
  ),
  slats: masked(
    'repeating-linear-gradient(90deg,#000 0 var(--change-by),transparent var(--change-by) 100%)',
    '1.6rem 100%',
  ),
  weave: masked(
    'linear-gradient(90deg,#000 var(--change-by),transparent var(--change-by)),linear-gradient(0deg,#000 var(--change-by),transparent var(--change-by))',
    '.7rem .7rem',
    620,
  ),
  dots: masked(
    'radial-gradient(circle,#000 calc(var(--change-by) * .74),transparent calc(var(--change-by) * .74 + 2%))',
    '.55rem .55rem',
  ),
  sand: masked(
    'radial-gradient(circle at 30% 60%,#000 calc(var(--change-by) * .8),transparent calc(var(--change-by) * .95)),radial-gradient(circle at 75% 20%,#000 calc(var(--change-by) * .8),transparent calc(var(--change-by) * .95))',
    '5px 7px,7px 5px',
    700,
  ),
  rub: masked(
    'repeating-linear-gradient(115deg,#000 0 var(--change-by),transparent calc(var(--change-by) + 6%) 100%)',
    '100% 1.1rem',
    640,
  ),
  sweep: masked(
    'conic-gradient(from -90deg at 0% 100%,#000 calc(var(--change-by) * .26),transparent calc(var(--change-by) * .26 + .5%))',
  ),
  /* ---- things a machine does ---- */
  cut: both(
    () => steps(1, seen),
    () => steps(1, back(seen)),
    { ms: 60, after: 1, ease: 'linear' },
  ),
  pixels: both(
    (d) => steps(6, clip('inset(0 0 0 0)', d > 0 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)')),
    (d) => steps(6, clip(d > 0 ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)', 'inset(0 0 0 0)')),
    { ms: 260, after: 1, ease: 'linear' },
  ),
  slip: both(
    (d) =>
      steps(1, [
        { transform: 'none', opacity: 1 },
        { transform: `translateX(${px(d * 9)}) skewX(8deg)`, clipPath: 'inset(20% 0 45% 0)', opacity: 1 },
        { transform: `translateX(${px(-d * 14)})`, clipPath: 'inset(60% 0 10% 0)', opacity: 1 },
        { transform: 'none', opacity: 0 },
      ]),
    (d) =>
      steps(1, [
        { transform: `translateX(${px(-d * 12)})`, clipPath: 'inset(10% 0 70% 0)', opacity: 1 },
        { transform: `translateX(${px(d * 7)}) skewX(-6deg)`, clipPath: 'inset(35% 0 20% 0)', opacity: 1 },
        { transform: 'none', clipPath: 'inset(0 0 0 0)', opacity: 1 },
      ]),
    { ms: 260, after: 1, ease: 'linear' },
  ),
  /* ---- things letters do ---- */
  type: { letters: 'type', ms: 700, after: 1, leave: () => steps(1, seen), out: 60 },
  scramble: { letters: 'scramble', ms: 720, after: 1, leave: () => steps(1, seen), out: 60 },
};
