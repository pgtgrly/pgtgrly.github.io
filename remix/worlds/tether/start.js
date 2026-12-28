/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
const root=document.documentElement;
const plain=()=>{
root.classList.remove('js','lit');
root.classList.add('flat');
};


const sized=()=>
new Promise((go)=>{
const look=()=>{
if(!innerWidth||!innerHeight)return;
removeEventListener('resize',look);
go();
};
addEventListener('resize',look);
look();
});

if(await surface(document.querySelector('.world'),{depth:true,colour:false})){
await sized();
await (["/remix/worlds/tether/scene.js","/remix/worlds/tether/paint/brush.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/speller.js","/remix/worlds/tether/levels/index.js","/remix/worlds/tether/levels/name.js","/remix/worlds/tether/letters.js","/remix/worlds/tether/levels/goals.js","/remix/worlds/tether/play/way.js","/remix/worlds/tether/levels/talks.js","/remix/worlds/tether/levels/writing.js","/remix/worlds/tether/levels/studio.js","/remix/worlds/tether/levels/end.js","/remix/worlds/tether/film.js","/remix/worlds/tether/stage.js","/remix/worlds/tether/paint/guide.js","/remix/worlds/tether/paint/mark.js","/remix/parts/marks.js","/remix/worlds/tether/paint/hand.js","/remix/worlds/tether/paint/sky.js","/remix/worlds/tether/paint/ground.js","/remix/worlds/tether/paint/places.js","/remix/worlds/tether/picture.js","/remix/worlds/tether/play/string.js","/remix/worlds/tether/cel/cel.js","/remix/worlds/tether/cel/act.js","/remix/worlds/tether/cel/botch.js","/remix/worlds/tether/cel/ink.js","/remix/worlds/tether/cel/fetch.js","/remix/worlds/tether/cel/fizz.js","/remix/worlds/tether/play/director.js","/remix/worlds/tether/game.js","/remix/worlds/tether/play/world.js","/remix/worlds/tether/play/shapes.js","/remix/worlds/tether/play/pair.js","/remix/worlds/tether/play/body.js","/remix/worlds/tether/play/lead.js","/remix/worlds/tether/play/bot.js","/remix/worlds/tether/play/tape.js","/remix/worlds/tether/page.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/tether/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js')).catch((e)=>{
console.info('The film could not start, so the page shows its words alone.',e);
plain();
});
}else plain();
