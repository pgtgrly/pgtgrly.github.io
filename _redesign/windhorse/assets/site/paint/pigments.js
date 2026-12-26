/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The colours on the table: ground stone, earth, dye and gold. Everything in the painting is one of these, or two of them mixed.
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export const P = Object.fromEntries(
  Object.entries({
    chalk: '#f8f3e7',
    shell: '#efe6d0',
    azurite: '#1d489c',
    deep: '#122f74', // azurite ground coarse
    sky: '#5e97cf', // azurite ground fine
    pale: '#bcd8ea',
    malachite: '#2b8758',
    moss: '#175b45',
    leaf: '#74b878',
    mint: '#cfe6c6',
    cinnabar: '#d13a2b',
    minium: '#ee6a24',
    orpiment: '#f2b431',
    straw: '#f8dd93',
    lac: '#8c1f43',
    rose: '#e58a93',
    blush: '#f7cfc6',
    violet: '#8f78b5',
    lilac: '#d5c6e2',
    indigo: '#1a2148',
    slate: '#7f8196',
    earth: '#a9734a',
    clay: '#e0b088',
    gold: '#d9a531',
    soot: '#26222c',
  }).map(([k, v]) => [k, hex(v)]),
);
