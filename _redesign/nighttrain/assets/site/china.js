/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands on the trolley: the silver pot, the cups, a pile of plates, a chocolate cake.
import * as T from './kit/three.min.js';
import { at, ball, can, join, pipe, ring, turn, V } from './kit/geo.js';
import { guest } from './speller.js';
import { penguin } from './crew.js';

export const TOP = 0.8;

export function china(cart) {
  const silver = new T.MeshStandardMaterial({
    color: new T.Color(0.72, 0.7, 0.66),
    roughness: 0.16,
    metalness: 1,
  });
  coffee(cart, silver);
  plates(cart);
  cake(cart, silver);
  if (guest === 'fizz') {
    cart.fizz = penguin();
    cart.fizz.scale.setScalar(0.135);
    cart.fizz.position.set(-0.0, TOP + 0.018, -0.12);
    cart.fizz.rotation.y = 0.35;
    cart.group.add(cart.fizz);
  }
}

function coffee(cart, silver) {
  const pot = join([
    at(
      turn(
        [
          [0, 0],
          [0.05, 0],
          [0.078, 0.03],
          [0.086, 0.068],
          [0.07, 0.11],
          [0.044, 0.128],
          [0.046, 0.134],
          [0.0, 0.135],
        ],
        40,
      ),
      0,
      0,
      0,
    ),
    at(
      turn(
        [
          [0, 0.135],
          [0.04, 0.136],
          [0.03, 0.156],
          [0.01, 0.162],
          [0.012, 0.176],
          [0, 0.182],
        ],
        30,
      ),
      0,
      0,
      0,
    ),
    pipe(
      [V(0.076, 0.05, 0), V(0.115, 0.075, 0), V(0.13, 0.122, 0), V(0.15, 0.138, 0)],
      (t) => 0.017 - 0.008 * t,
      10,
      18,
    ),
    pipe([V(-0.07, 0.11, 0), V(-0.12, 0.125, 0), V(-0.13, 0.07, 0), V(-0.082, 0.04, 0)], 0.0085, 10, 18),
  ]);
  cart.add(pot, silver, -0.4, TOP + 0.016, -0.1);
  const cup = () => [
    at(
      turn(
        [
          [0.018, 0],
          [0.034, 0.012],
          [0.042, 0.05],
          [0.04, 0.05],
          [0.03, 0.012],
          [0, 0.008],
        ],
        28,
      ),
      0,
      0.012,
      0,
    ),
    at(
      turn(
        [
          [0, 0],
          [0.035, 0.002],
          [0.07, 0.012],
          [0.07, 0.015],
          [0.03, 0.007],
          [0, 0.007],
        ],
        32,
      ),
      0,
      0,
      0,
    ),
    at(ring(0.016, 0.004, 16, 8), 0.047, 0.036, 0),
  ];
  cart.add(
    join(
      [
        [-0.22, -0.13],
        [-0.08, -0.14],
      ].map(([x, z]) => cup().map((g) => at(g, x, TOP + 0.016, z))),
    ),
    cart.stuff.china,
  );
}

/* below: plates, and a cake that really is one */
function plates(cart) {
  cart.add(
    join(
      Array.from({ length: 7 }, (_, i) =>
        at(
          turn(
            [
              [0, 0],
              [0.07, 0],
              [0.115, 0.014],
              [0.115, 0.018],
              [0.07, 0.006],
              [0, 0.006],
            ],
            36,
          ),
          -0.3,
          0.342 + i * 0.013,
          0.0,
        ),
      ),
    ),
    cart.stuff.china,
  );
}

function cake(cart, silver) {
  const sponge = join([
    at(can(0.12, 0.12, 0.075, 40), 0, 0.09, 0),
    at(can(0.122, 0.118, 0.012, 40), 0, 0.133, 0),
  ]);
  cart.add(
    sponge,
    new T.MeshStandardMaterial({ color: new T.Color(0.1, 0.032, 0.014), roughness: 0.45 }),
    0.18,
    0.35,
    0,
  );
  cart.add(
    join(
      Array.from({ length: 8 }, (_, i) =>
        at(ball(0.017, 14, 10), Math.cos((i / 8) * 6.283) * 0.09, 0.153, Math.sin((i / 8) * 6.283) * 0.09),
      ),
    ),
    new T.MeshPhysicalMaterial({ color: new T.Color(0.42, 0.012, 0.016), roughness: 0.2, clearcoat: 1 }),
    0.18,
    0.35,
    0,
  );
  cart.add(
    join([
      at(
        turn(
          [
            [0, 0],
            [0.05, 0],
            [0.018, 0.012],
            [0.016, 0.038],
            [0.15, 0.048],
            [0.15, 0.052],
            [0, 0.052],
          ],
          40,
        ),
        0,
        0,
        0,
      ),
    ]),
    silver,
    0.18,
    0.342,
    0,
  );
}
