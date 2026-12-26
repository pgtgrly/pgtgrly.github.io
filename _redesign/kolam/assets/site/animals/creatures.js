// Everybody who comes for the flour.
import { hand } from '../stops/hand.js';
import { limbs } from './limbs.js';
import { sparrows } from './sparrows.js';
import { march } from './ants.js';
import { squirrel } from './squirrel.js';
import { rider } from './bicycle.js';
import { flutter } from './moth.js';
import { palm } from './palm.js';

export const creatures = (dt) => {
  hand.idle = (hand.idle ?? 9) + dt;
  limbs.begin();
  sparrows(dt);
  march(dt);
  squirrel(dt);
  rider(dt);
  limbs.end();
  flutter();
  palm();
};
