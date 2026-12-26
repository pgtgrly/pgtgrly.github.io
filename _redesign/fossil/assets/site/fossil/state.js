/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every part of the dig may look up or change: sizes, the time, what lies where.
export const dig = {};
// how fine a bone is carved. On a phone they are small, and closer points than this would never be seen
export const fine = (cell) => cell * (innerWidth < 760 ? 1.45 : 1);
