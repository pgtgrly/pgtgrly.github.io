/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Progress is in stops. Keep the words and their camera still near each stop.
// Both sides of the flight have the same speed as they meet halfway.
export function dwell(progress, radius = 0.26) {
  const stop = Math.round(progress);
  const d = progress - stop;
  const travel = Math.max(0, (Math.abs(d) - radius) / (0.5 - radius));
  return stop + Math.sign(d) * 0.5 * travel * travel;
}
