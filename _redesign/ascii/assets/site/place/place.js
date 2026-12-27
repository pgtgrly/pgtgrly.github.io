/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything there is to see, put where it belongs. It is never seen directly, only through letters.
import * as T from '../kit/three.min.js';
import { rng } from '../kit/shape.js';
import { cast, list } from '../words.js';
import { animals } from './animals.js';
import { beam, fleet, quay } from './harbour.js';
import { bang } from './hill.js';
import { town } from './houses.js';
import { country } from './land.js';
import { materials } from './light.js';
import { Mould } from './mould.js';
import { name } from './name.js';
import { Pages } from './pages.js';
import { shadows } from './shadow.js';
import { trees } from './trees.js';
import { characters } from '../crew/coats.js';
import { brush, ladder, rod, rowboat, typewriter } from '../crew/props.js';

export function place(words) {
  const scene = new T.Scene();
  const inks = materials();
  const pages = new Pages(words);
  for (const o of country(inks)) {
    o.frustumCulled = false;
    scene.add(o);
  }
  const letters = name(scene, inks.stuff, pages, words.posts);
  const boats = fleet(scene, inks.stuff, pages, words.talks);
  const machine = typewriter(inks.stuff, pages, words.about);

  // all that stands still is one shape. r: the same dice every time, so it is the same town every time
  const site = { mould: new Mould(), pages, walls: [], r: rng(11) };
  const { newest, plot } = town(site, words.posts, words.rest, 6);
  trees(site);
  quay(site, 6);
  scene.add(site.mould.mesh(inks.stuff));

  const crew = {
    ...characters(inks.stuff),
    typewriter: machine,
    ladder: ladder(inks.stuff, 9.6),
    brush: brush(inks.stuff),
    boat: rowboat(inks.stuff),
    rod: rod(inks.stuff, cast.dog.toUpperCase()),
  };
  scene.add(crew.bot.group, crew.dog.group, crew.typewriter, crew.ladder, crew.boat);
  crew.bot.joints.foreR.add(crew.brush);
  crew.bot.group.add(crew.rod);
  const met = (puppet, who) =>
    puppet.group.traverse((o) => {
      if (o.isMesh) o.userData.hot = [who, puppet.group];
    });
  met(crew.bot, 'bot');
  met(crew.dog, 'dog');

  // Put the names into the atlas when the other pages are set. A fresh impression
  // on the hill then costs no replacement texture or reflow of every book in town.
  pages.studio = list.map((app) =>
    pages.room > 0 ? pages.add(`${app.name} ${app.line ?? ''} `.repeat(4)) : null,
  );
  return {
    U: inks.U,
    stuff: inks.stuff,
    depth: inks.depth,
    scene,
    pages,
    walls: site.walls,
    name: letters,
    boats,
    beam: beam(scene, inks.stuff),
    bang: bang(scene, inks.stuff, newest),
    ...animals(scene, inks.stuff, newest),
    newest: { page: newest, plot },
    crew,
    shadow: shadows(scene, inks),
  };
}
