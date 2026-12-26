/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two papers, day and night, and the same twelve inks on each.
export const INK = {
  main: 0,
  sea: 1,
  red: 2,
  gold: 3,
  ice: 4,
  pale: 5,
  orange: 6,
  dark: 7, // the dark of a screen: it stays dark at night
  shell: 8, // the robot
  ivory: 9, // the dog, and his ears
  teal: 10,
  glow: 11, // what is lit from inside
};
export const DAY = {
  paper: '#ffd8cb',
  ink: [
    '#3b0d3f',
    '#1d3fd1',
    '#d92b14',
    '#a85a00',
    '#2f78b5',
    '#8d4a7c',
    '#e0430b',
    '#33083a',
    '#ef5a10',
    '#fff4e6',
    '#0c7a74',
    '#fff6d6',
  ],
};
export const NIGHT = {
  paper: '#1a0a2e',
  ink: [
    '#ffc9bd',
    '#8fa6ff',
    '#ff7a5c',
    '#ffc04a',
    '#a9dcff',
    '#cfb6e6',
    '#ff7a30',
    '#0c0418',
    '#ff7426',
    '#ffe8d6',
    '#46cfc2',
    '#fff2c0',
  ],
};
export const INKS = DAY.ink.length;
