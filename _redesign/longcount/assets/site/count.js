/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sums. Days are counted from 13.0.0.0.0 4 Ajaw 8 Kumk'u, which is day 584283 of the astronomers' day count (11 August 3114 BC in the calendar we would use now).
export const START = 584283;
export const SIGNS = [
  'Imix',
  'Ik’',
  'Ak’bal',
  'K’an',
  'Chikchan',
  'Kimi',
  'Manik’',
  'Lamat',
  'Muluk',
  'Ok',
  'Chuwen',
  'Eb',
  'Ben',
  'Ix',
  'Men',
  'K’ib',
  'Kaban',
  'Etz’nab',
  'Kawak',
  'Ajaw',
];
export const MONTHS = [
  'Pop',
  'Wo’',
  'Sip',
  'Sotz’',
  'Sek',
  'Xul',
  'Yaxk’in',
  'Mol',
  'Ch’en',
  'Yax',
  'Sak’',
  'Keh',
  'Mak',
  'K’ank’in',
  'Muwan',
  'Pax',
  'K’ayab',
  'Kumk’u',
  'Wayeb’',
];
const mod = (a, n) => ((a % n) + n) % n;
// the day number of a date in our calendar, years before 1 counted 0, -1, ...
export function julian(y, m, d) {
  const a = Math.floor((14 - m) / 12),
    Y = y + 4800 - a,
    M = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * M + 2) / 5) +
    365 * Y +
    Math.floor(Y / 4) -
    Math.floor(Y / 100) +
    Math.floor(Y / 400) -
    32045
  );
}
export function fromJulian(j) {
  const a = j + 32044,
    b = Math.floor((4 * a + 3) / 146097),
    c = a - Math.floor((146097 * b) / 4),
    d = Math.floor((4 * c + 3) / 1461),
    e = c - Math.floor((1461 * d) / 4),
    m = Math.floor((5 * e + 2) / 153);
  return {
    y: 100 * b + d - 4800 + Math.floor(m / 10),
    m: m + 3 - 12 * Math.floor(m / 10),
    d: e - Math.floor((153 * m + 2) / 5) + 1,
  };
}
export const dayOf = (y, m, d) => julian(y, m, d) - START,
  dateOf = (n) => fromJulian(n + START);
// where everything stands on day n
export function read(n) {
  const number = mod(n + 3, 13) + 1,
    sign = mod(n + 19, 20),
    h = mod(n + 348, 365),
    month = Math.floor(h / 20),
    day = h % 20;
  const r = mod(n, 1872000 * 20),
    long = [
      Math.floor(r / 144000),
      Math.floor(r / 7200) % 20,
      Math.floor(r / 360) % 20,
      Math.floor(r / 20) % 18,
      r % 20,
    ];
  if (n >= 0 && long[0] === 0 && n < 144000) long[0] = 13;
  return {
    n,
    number,
    sign,
    haab: h,
    month,
    day,
    long,
    name: `${number} ${SIGNS[sign]} ${day} ${MONTHS[month]}`,
    count: long.join('.'),
  };
}
