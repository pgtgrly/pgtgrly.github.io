/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{lowPower,painted}from'/remix/parts/surface.js';
if(lowPower){
await painted();
await (["/remix/worlds/ruins/etching.js","/remix/parts/journey.js","/remix/parts/reader.js","/remix/worlds/ruins/seal.js","/remix/parts/paintbox.js","/remix/parts/marks.js","/remix/worlds/ruins/relief.js","/remix/parts/faces.js","/remix/parts/sound/button.js","/remix/parts/visible.js","/remix/parts/sound/page.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./etching.js')).catch((error)=>{
console.info('The city could not be drawn. The inscriptions are still available.',error);
document.documentElement.classList.remove('js','lit','drawn','etched','forge');
});
}else{
await import('/remix/worlds/ruins/start-kit.js');
}
