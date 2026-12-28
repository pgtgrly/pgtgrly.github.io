/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Thin a drop with two pulls of the stylus. Echo each curve in the
// neighbouring colours to make a tulip in the Turkish floral tradition.
import { border, flecks, sparkle } from './illuminate.js';
import { brush, line, oval, place, wash, sin, cos, PI, random, min } from './paintbox.js';

const gold = '#f7ce7c',
  outline = '#08232f';
const dyes = [
  ['#931c1f', '#f84226', '#ff9760', '#ba1c19', '#660f1d'],
  ['#9b490b', '#e5830a', '#ffedaa', '#f2b43a', '#a9380a'],
  ['#992337', '#ef6472', '#ffcba3', '#ec4b51', '#791a32'],
];
function flower(c, x, y, angle, size, tone) {
  place(c, x, y, angle, size, () => {
    const palette = dyes[tone];
    const [red, light, peach, ruby, wine] = palette;
    const fire = wash(c, -130, -150, 132, -108, ...palette);
    const lighted = wash(c, -80, -199, 80, -100, peach, ruby, light, wine, ruby);
    brush(
      c,
      'M0 6 C-92 -7 -73 -117 -35 -192Q-3 -256 0 -313Q13 -266 50 -203C95 -115 93 -8 0 6Z',
      fire,
      gold,
      4.5,
    );
    brush(c, 'M0 -25Q-47 -125 -18 -214L1 -290Q5 -226 31 -179Q54 -121 0 -25Z', lighted, peach, 3.8);
    line(c, 'M-17 -90Q-16 -232 1 -258', red, 6);
    line(c, 'M11 -114Q33 -153 -1 -236', gold, 1.87);
    for (let side = 0; side < 2; side++) {
      const leaf = 'M5 4C-174 -4 -88 -177 -161 -277C-65 -216 -64 -102 -6 -78Q8 -71 5 4Z';
      brush(c, leaf, wash(c, -140, -89, 14, -113, wine, ruby, light, peach, red), '#ffde84', 3.69);
      brush(
        c,
        'M-4 -13C-131 -49 -62 -142 -144 -255C-57 -178 -92 -114 -4 -67C2 -54 1 -39 -4 -13Z',
        fire,
        peach,
        3.6,
      );
      line(c, 'M-18 -31C-89 -57 -77 -166 -112 -191', wine, 4.9);
      line(c, 'M-30 -28C-113 -58 -67 -152 -130 -223', gold, 2.2);
      line(c, 'M-21 -49Q-55 -90 -69 -135', peach, 2.2);
      brush(c, 'M0 0Q-61 0 -105 -104C-63 -56 -2 -80 0 0Z', lighted, gold, 2.6);
      c.scale(-1, 1);
    }
    brush(c, 'M0 -5C-72 -39 -4 -97 -3 -182C7 -110 83 -31 0 -5Z', lighted, peach, 4.84);
    brush(c, 'M0 -14C-35 -33 -15 -64 0 -129Q1 -87 16 -67Q37 -28 0 -14Z', fire, red, 2);
    line(c, 'M0 -19Q-17 -47 0 -102Q27 -46 0 -19', gold, 2.1);
    brush(c, 'M1 36Q-7 12 -58 -5Q-11 -6 0 4Q14 -10 60 -7C25 11 19 7 1 36Z', '#2fa896', gold, 4);
    oval(c, 0, 12, 6, 14, gold);
  });
}

function leaf(c, shape, vein, light = false) {
  const fill = light
    ? wash(c, 326, 326, 586, 982, '#6fd8b2', '#03675e', '#5ae5b3', '#186748', '#185346')
    : wash(c, 220, 370, 568, 902, '#19a394', '#12536a', '#34bd9c', '#195644', '#55af78');
  line(c, shape, outline, 13);
  brush(c, shape, fill, '#ebd584', 3.8);
  line(c, vein, '#063c4a', 12);
  line(c, vein, '#4bdfaa', 7);
  c.save();
  c.translate(3.1, 1.2);
  line(c, vein, gold, 2.36);
  c.restore();
}
function stem(c, path) {
  for (const [width, ink] of [
    [27, outline],
    [19, gold],
    [14, '#086b58'],
    [8, '#33baa0'],
    [2, '#d7ce68'],
  ])
    line(c, path, ink, width);
}
function arch(c) {
  const shape = 'M114 966V480C114 166 365 198 500 52C635 198 886 166 886 480V966';
  line(c, shape, outline, 19);
  line(c, shape, gold, 5);
  place(c, 18, 17, 0, 0.964, () => line(c, shape, '#fbca6d', 2));
  for (let i = 0; i < 2; i++) {
    const rand = random(51 + i);
    for (let n = 0; n < 23; n++) {
      const a = (n * PI) / 34;
      const x = 116 + 312 * (1 - cos(a)),
        y = 438 - 290 * sin(a);
      oval(c, x, y, 4, 5, gold, 0, outline, 1);
    }
    for (let j = 0; j < 10; j++) {
      const x = 145 + 250 * rand(),
        y = 161 + 338 * rand();
      sparkle(c, x, y, 6 + rand() * 11, '#f6d587');
    }
    c.translate(1000, 0);
    c.scale(-1, 1);
  }
}
export function garden(c, w, h) {
  flecks(c, w, h);
  c.save();
  c.translate(w / 2, h / 2);
  const k = min(w / 1000, h / 1000);
  c.scale(k, k);
  c.translate(-500, -500);
  arch(c);
  stem(c, 'M507 931C339 798 574 583 500 399');
  stem(c, 'M469 886C360 818 318 619 251 570');
  stem(c, 'M522 894C833 805 619 646 762 512');
  leaf(c, 'M452 861C336 846 389 575 153 592C306 634 195 779 452 861Z', 'M219 612C292 649 322 789 418 836');
  leaf(
    c,
    'M488 879C556 597 355 646 371 378C248 631 417 653 488 879Z',
    'M367 441C303 596 469 676 475 815',
    true,
  );
  leaf(c, 'M538 881C578 767 897 682 655 336C694 605 438 593 538 881Z', 'M670 417C717 590 523 661 542 812');
  leaf(
    c,
    'M538 925Q502 815 808 707Q900 672 923 573C960 765 778 773 687 798Q581 840 538 925Z',
    'M585 861C656 784 862 752 895 674',
    true,
  );
  flower(c, 252, 566, -0.45, 0.7, 1);
  flower(c, 762, 520, 0.43, 0.72, 2);
  leaf(c, 'M556 944C310 895 167 998 68 734C181 872 367 774 556 944Z', 'M113 789Q230 954 504 921', true);
  leaf(c, 'M445 944C691 895 858 998 932 734C818 872 643 758 445 944Z', 'M894 782Q824 878 503 921');
  sparkle(c, 500, 919, 30, gold);
  c.restore();
  border(c, w, h);
}
// Reserve just the centre of the bath for the bud. Its spreading petals
// can move freely without disturbing either the border or the arch behind.
export const bud = {
  area: [298, 68, 406, 394],
  draw(c) {
    flower(c, 500, 411, -0.035, 1, 0);
  },
};
