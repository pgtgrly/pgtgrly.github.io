/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every colour in the picture, by the place it belongs to. The words have theirs in site.css.
export const HOT = [
  '#fffdf0',
  '#fff0b0',
  '#ffd45e',
  '#ffab36',
  '#ff7a2f',
  '#f04a3a',
  '#c92a4d',
  '#951d59',
  '#62165a',
  '#3c1050',
  '#260b3f',
]; // the Sun, from its middle outwards

export const PAGE = '#2b0b42'; // what is behind everything: --bg in site.css, and theme_color in look.yml

export const BOTCH = {
  shell: '#ff8a34',
  shade: '#e2552f',
  bright: '#ffc06a',
  joint: '#a83a2e',
  screen: '#1a1440',
  pane: '#2c2263',
  eye: '#e9ffe0',
  lamp: '#fff3a6',
  foot: '#7a2734',
};
export const FETCH = {
  coat: '#fff3d6',
  shade: '#e8c9a8',
  dark: '#1f6f78',
  deep: '#134b5b',
  screen: '#132346',
  eye: '#dffff0',
  collar: '#ff8a34',
  wire: '#7fd9c4',
};
export const LIGHT = ['#fffef2', '#fff3a6', '#ffd24a', '#ff9d3c'];

export const LEAF = {
  deep: '#04222f',
  back: '#063945',
  mid: '#0a5a58',
  near: '#0f7a66',
  wall: '#0c4a55',
  green: ['#12805f', '#1fae6b', '#4fd46b', '#a6ee6a', '#e4fb8a'],
  steel: ['#2b3f7a', '#4562ad', '#8fb0ee'],
  coral: '#ff6b5e',
  pink: '#ff5c93',
  sugar: ['#ffffff', '#ffe3f0', '#f2a9d0'],
  brass: ['#c97a1e', '#ffc23d', '#fff0a6'],
  ink: '#062a33',
};

export const SPACE = {
  seed: 2,
  sky: ['#0a0730', '#1a0f58', '#331583'],
  // coloured air: where, how far across and down, its colour, how much, and its turn
  air: [
    [0, 0, 0.7, 0.56, '#ff4f7d', 0.34, 0.2],
    [0.06, 0.4, 0.5, 0.36, '#c12fae', 0.42, 0.7],
    [0.72, 0.4, 0.62, 0.17, '#4a3bff', 0.34, -0.42],
    [0.92, 0.05, 0.4, 0.24, '#1f7bd6', 0.3, -0.3],
    [0.45, 0.92, 0.7, 0.26, '#b02fb8', 0.4, 0],
  ],
  cloud: [
    ['#2c168a', '#6f4bff'],
    ['#3f1a9c', '#a25cff'],
    ['#5a1fa6', '#e070f0'],
    ['#7426a4', '#ff8fd0'],
  ],
  star: '#fff3d0',
  // base, shade, light, and what is drawn on it
  worlds: [
    ['#ff7a6b', '#d2435f', '#ffb59a', '#ff9c7a'],
    ['#2fc4b2', '#157f8d', '#96f2d6', '#ffd257'],
    ['#8f6bff', '#5a37c9', '#c6b0ff', '#6f49e6'],
    ['#ffbe3d', '#e07f2c', '#ffe89a', '#ff9d3c'],
    ['#4fa3ff', '#2560c4', '#b4dcff', '#dff3ff'],
    ['#7bd65a', '#3a9a56', '#d2f79a', '#2f7f6a'],
  ],
  folk: ['#ffd257', '#ff7aa2', '#6fe0d0', '#ff9a4d', '#c9b6ff', '#fff0cf'],
};

export const MIND = {
  sky: ['#170a3a', '#35126b', '#6b1c86'],
  far: ['#2a1160', '#3d1878', '#551f8c'],
  // body, shade, light
  cells: [
    ['#ff6fae', '#c93a8c', '#ffc1dc'],
    ['#9d6bff', '#6537d0', '#d3bcff'],
    ['#4cc4ff', '#2380d4', '#bfeaff'],
    ['#ff9a5c', '#dd5a4a', '#ffd9a8'],
  ],
  fire: '#fff3a6',
};

// the garden, by day and by night
export const LAND = {
  sky: [
    ['#2f8fe0', '#7fd0ef', '#ffe3a8'],
    ['#0f0b38', '#2a1766', '#6a2c8a'],
  ],
  hills: [
    ['#8fd0c0', '#5fbf8f', '#3fae62', '#2f9a52'],
    ['#2f2a78', '#27246a', '#1d2a63', '#173358'],
  ],
  grass: ['#58c556', '#1f5a5c'],
  leaf: [
    ['#2f9a4a', '#4fc653', '#8fe46a'],
    ['#174f58', '#1f6f68', '#3c9a84'],
  ],
  soil: ['#9a5a3f', '#7f4539', '#653438', '#4c2638', '#361b36'],
  potato: ['#f0bd6d', '#c98645', '#ffe0a0'],
};

export const EDGE = {
  seed: 7,
  sky: ['#040422', '#0c0c48', '#1b1470'],
  air: [
    [0.5, 0.26, 0.75, 0.3, '#5a35e8', 0.36, 0],
    [0.12, 0.7, 0.5, 0.28, '#1f6fd6', 0.3, 0.4],
    [0.9, 0.75, 0.5, 0.3, '#a02fb8', 0.36, -0.3],
  ],
  cloud: [
    ['#12135c', '#3f55e8'],
    ['#1d1a78', '#6a6bff'],
    ['#30208c', '#a07bff'],
  ],
  star: '#dfe9ff',
  web: ['#5f7dff', '#b06bff', '#ff7ac0'],
};
