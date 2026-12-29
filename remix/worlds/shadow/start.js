/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{surface}from'/remix/parts/surface.js';
import{Sound}from'/remix/parts/sound/sound.js';
import{plan}from'./tune.js';
const pin=new URLSearchParams(location.search).has('u');
if(
await surface(document.querySelector('.cloth'),{depth:true,colour:false,preserveDrawingBuffer:pin})
){
(["/remix/worlds/shadow/play.js","/remix/parts/visible.js","/remix/parts/kit/shape.js","/remix/worlds/shadow/light.js","/remix/parts/linking.js","/remix/worlds/shadow/hide.js","/remix/worlds/shadow/puppet.js","/remix/worlds/shadow/cast/frame.js","/remix/worlds/shadow/cast/store.js","/remix/worlds/shadow/cast/crowd.js","/remix/worlds/shadow/cast/things.js","/remix/parts/kit/strokes.js","/remix/worlds/shadow/acts.js","/remix/worlds/shadow/acts/name.js","/remix/worlds/shadow/cast.js","/remix/worlds/shadow/cast/sign.js","/remix/worlds/shadow/cast/people.js","/remix/worlds/shadow/cast/demon.js","/remix/worlds/shadow/cast/botch.js","/remix/worlds/shadow/cast/fetch.js","/remix/worlds/shadow/cast/elephant.js","/remix/worlds/shadow/cast/beasts.js","/remix/worlds/shadow/acts/common.js","/remix/worlds/shadow/acts/studio.js","/remix/parts/speller.js","/remix/worlds/shadow/cast/shield.js","/remix/parts/marks.js","/remix/worlds/shadow/acts/bomb.js","/remix/worlds/shadow/acts/letters.js","/remix/worlds/shadow/acts/burst.js","/remix/worlds/shadow/acts/errand.js","/remix/worlds/shadow/acts/herb.js","/remix/worlds/shadow/acts/scribe.js","/remix/worlds/shadow/acts/bow.js","/remix/parts/reader.js","/remix/parts/page-turns.js","/remix/worlds/shadow/boards.js","/remix/worlds/shadow/lamp.js","/remix/worlds/shadow/hand.js","/remix/worlds/shadow/drum.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./play.js'));
}else{

new Sound(plan);
document.documentElement.classList.add('flat');
if(pin)document.title+=' ready';
}
