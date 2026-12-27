/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where things are in the workshop. One unit is ten centimetres; the back wall is z = 0 and the middle of the room x = 0.
// on an upright screen the bench is shorter, and everything on it stands closer together
const narrow = innerWidth < innerHeight * 0.9;
const either = (wide, tall) => (narrow ? { ...wide, ...tall } : wide);
export const ROOM = { left: -19, right: 19, floor: -9.2, top: 23, front: 30 };
export const BENCH = { y: -2.2, deep: 8.6, thick: 0.7 };
export const WINDOW = { z: 9, y: 5, w: 6.5, h: 6.6 }; // in the right wall: its middle, and half its size
export const DOOR = { z: 20.5, w: 3.6, top: 8.4 }; // in the left wall: the way to the store room
export const TABLE = either({ x: -11.4, z: 4.3 }, { x: -5.6 }); // the turntable, with a globe for each app
export const SHELF = either({ x: 2.6, z: 5.6, gap: 2, size: 1 }, { x: 1.2, gap: 1.55, size: 0.8 }); // a globe for each post
export const LAST = either({ x: 11.2, y: 0.45, z: 5, r: 1.8 }, { x: 7.4 }); // the globe with this room in it
export const LAMP = either({ x: 13.4, y: 5.5, z: 3.2 }, { x: 11.8, y: 1.2 });

// the last globe holds this room: how much smaller it is in there, and which point of the room is the middle of the glass
export const SMALL = (LAST.r * 0.86) / 27;
export const HEART = [0, 3.4, 12.5];
export const intoGlobe = (v) =>
  v.set(
    (v.x - HEART[0]) * SMALL + LAST.x,
    (v.y - HEART[1]) * SMALL + LAST.y,
    (v.z - HEART[2]) * SMALL + LAST.z,
  );
export const outOfGlobe = (v) =>
  v.set(
    (v.x - LAST.x) / SMALL + HEART[0],
    (v.y - LAST.y) / SMALL + HEART[1],
    (v.z - LAST.z) / SMALL + HEART[2],
  );
