/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
const root=document.documentElement,
plain=()=>root.classList.remove('js','live');
const sized=()=>
new Promise((go)=>{
const look=()=>{
if(innerWidth&&innerHeight){
removeEventListener('resize',look);
go();
}
};
addEventListener('resize',look);
look();
});
if(await surface(document.querySelector('.set canvas'),{depth:true,colour:'half'})){
await sized();
await (["/remix/worlds/backstage/main.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/worlds/backstage/house.js","/remix/parts/kit/look.js","/remix/parts/kit/fetch.js","/remix/parts/kit/warm.js","/remix/worlds/backstage/crew.js","/remix/parts/kit/geo.js","/remix/worlds/backstage/wood.js","/remix/worlds/backstage/hero.js","/remix/worlds/backstage/glyph.js","/remix/worlds/backstage/parts.js","/remix/parts/faces.js","/remix/worlds/backstage/moves.js","/remix/worlds/backstage/cast.js","/remix/worlds/backstage/room.js","/remix/worlds/backstage/board.js","/remix/worlds/backstage/studio.js","/remix/parts/kit/studio.js","/remix/worlds/backstage/partners.js","/remix/parts/kit/mascot.js","/remix/parts/kit/mascot-flat.js","/remix/parts/speller.js","/remix/worlds/backstage/scenery.js","/remix/parts/marks.js","/remix/parts/reader.js","/remix/worlds/backstage/track.js","/remix/worlds/backstage/talks.js","/remix/worlds/backstage/tower.js","/remix/worlds/backstage/bow.js","/remix/worlds/backstage/sound.js","/remix/parts/sound/page.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./main.js')).catch((e)=>{
console.info('The page could not be turned, so it stays as it is.',e);
plain();
});
}else plain();
