/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The colours everything that moves is painted with, and a short way to write a point.
import { mix } from '../kit/shape.js';
import { T, hex } from './engine.js';

export const V = (x, y, z) => new T.Vector3(x, y, z),
  C = Object.fromEntries(
    Object.entries({
      white: '#ffffff',
      cloud: '#fff7f4',
      ink: '#1b1d26',
      tile: '#efdfba',
      letter: '#1d2450',
      ivory: '#f4f0e6',
      orange: '#ff5a1f',
      red: '#e2383f',
      deep: '#b02338',
      gold: '#ffc93c',
      sun: '#ffd257',
      wood: '#9a6547',
      darkwood: '#6b4438',
      skin: '#f3c7a5',
      skin2: '#b97a55',
      skin3: '#7d4b36',
      cream: '#fffdf5',
      sky: '#7cc6f2',
      blue: '#2f6fd0',
      navy: '#20356e',
      grey: '#8d8fa3',
      smoke: '#e9e2ea',
      soot: '#5a5364',
      wool: '#fffaf2',
      face: '#3c3444',
      green: '#4e9f4a',
      pink: '#ff94ad',
      lamp: '#fff0c9',
      whale: '#3d5f9e',
    }).map(([k, v]) => [k, hex(v)]),
  );
export const CLOTHES = [
  '#ff5a5f',
  '#3f63d8',
  '#ffc93c',
  '#fff3ee',
  '#3e9d7b',
  '#8a5bc7',
  '#f58a5c',
  '#2b3a67',
].map(hex);
export const mixc = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
