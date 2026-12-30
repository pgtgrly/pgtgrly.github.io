/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';

const flat=()=>{
document.documentElement.classList.remove('js','lit','ready','scoped');
document.documentElement.classList.add('flat');
import('/remix/parts/apps.js');
};
if(
!/[?&]nogl/.test(location.search)&&
(await surface(document.querySelector('#view'),{depth:true,colour:false}))
)
(["/remix/worlds/greetings/scene.js","/remix/parts/reader.js","/remix/parts/page-turns.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/three.min.js","/remix/parts/kit/fetch.js","/remix/parts/kit/shape.js","/remix/worlds/greetings/paint.js","/remix/worlds/greetings/paintings.js","/remix/parts/kit/geo.js","/remix/worlds/greetings/sun.js","/remix/worlds/greetings/town/crowd.js","/remix/worlds/greetings/town/folk.js","/remix/parts/kit/detail.js","/remix/parts/kit/gather.js","/remix/worlds/greetings/town/build.js","/remix/worlds/greetings/alphabet.js","/remix/worlds/greetings/town/land.js","/remix/worlds/greetings/town/compact.js","/remix/worlds/greetings/town/tiles.js","/remix/worlds/greetings/town/town.js","/remix/worlds/greetings/town/shore.js","/remix/worlds/greetings/town/things.js","/remix/worlds/greetings/town/plan.js","/remix/worlds/greetings/fish.js","/remix/worlds/greetings/cast.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/worlds/greetings/town/stand.js","/remix/parts/kit/studio.js","/remix/worlds/greetings/views.js","/remix/worlds/greetings/desk.js","/remix/worlds/greetings/back.js","/remix/worlds/greetings/card.js","/remix/worlds/greetings/rack.js","/remix/worlds/greetings/flight.js","/remix/worlds/greetings/heads.js","/remix/worlds/greetings/press.js","/remix/worlds/greetings/scope.js","/remix/worlds/greetings/show.js","/remix/worlds/greetings/film.js","/remix/parts/marks.js","/remix/worlds/greetings/stall.js","/remix/parts/speller.js","/remix/worlds/greetings/stops.js","/remix/worlds/greetings/town/banners.js","/remix/worlds/greetings/walk.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'))
.then((m)=>m.begin(flat))
.catch((e)=>{
console.error(e);
flat();
});
else flat();
