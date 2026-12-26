/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The scenes of the film, by the name of their stop.
import { Title } from './title.js';
import { PostOffice } from './post.js';
import { Stand } from './stand.js';
import { Boss } from './boss.js';
import { Palace } from './palace.js';
import { News } from './news.js';
import { End } from './end.js';

export const SCENES = {
  name: Title,
  job: PostOffice,
  talks: Stand,
  studio: Boss,
  apps: Palace,
  writing: News,
  end: End,
};
