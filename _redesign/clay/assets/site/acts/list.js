/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every shot of the film, by the name of its row on the page (data-shot)
import { Yard } from './yard.js';
import { Cellar } from './cellar.js';
import { Garage } from './garage.js';
import { Shop } from './shop.js';
import { Hall } from './hall.js';
import { Desk } from './desk.js';
import { End } from './end.js';

export const SHOTS = {
  name: Yard,
  job: Cellar,
  studio: Garage,
  apps: Shop,
  talks: Hall,
  writing: Desk,
  end: End,
};
