/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{bookmark}from'/remix/parts/reader.js';
import{surface}from'/remix/parts/surface.js';
import{options}from'./window.js';

async function begin(){
const root=document.documentElement;
if(typeof Worker!=='function'||!window.WebGL2RenderingContext)return;


const restore=bookmark('.wall');
root.classList.add('js');
restore();
if(!(await surface(document.querySelector('.set'),{colour:false,...options}))){
root.classList.remove('js');
return;
}
try{
const{r}=await (["/remix/worlds/morphogen/set.js","/remix/parts/kit/three.min.js","/remix/worlds/morphogen/coat.js","/remix/parts/kit/mirror.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./set.js'));
if(r)await (["/remix/worlds/morphogen/page.js","/remix/parts/page-turns.js","/remix/parts/visible.js","/remix/worlds/morphogen/set.js","/remix/parts/kit/three.min.js","/remix/worlds/morphogen/coat.js","/remix/parts/kit/mirror.js","/remix/worlds/morphogen/layout.js","/remix/parts/kit/shape.js","/remix/worlds/morphogen/cast.js","/remix/parts/linking.js","/remix/parts/kit/fetch.js","/remix/worlds/morphogen/dial.js","/remix/worlds/morphogen/places.js","/remix/worlds/morphogen/animals/leopard.js","/remix/worlds/morphogen/animals/parts.js","/remix/worlds/morphogen/forms/index.js","/remix/worlds/morphogen/forms/leopard.js","/remix/worlds/morphogen/sdf.js","/remix/worlds/morphogen/forms/zebra.js","/remix/worlds/morphogen/forms/puffer.js","/remix/worlds/morphogen/forms/box.js","/remix/worlds/morphogen/forms/chameleon.js","/remix/worlds/morphogen/forms/python.js","/remix/worlds/morphogen/forms/crew.js","/remix/worlds/morphogen/forms/flounder.js","/remix/worlds/morphogen/animals/zebra.js","/remix/worlds/morphogen/animals/puffer.js","/remix/worlds/morphogen/brand.js","/remix/worlds/morphogen/animals/boxfish.js","/remix/parts/speller.js","/remix/worlds/morphogen/animals/chameleon.js","/remix/worlds/morphogen/animals/python.js","/remix/worlds/morphogen/animals/crew.js","/remix/worlds/morphogen/animals/flounder.js","/remix/parts/marks.js","/remix/worlds/morphogen/burst.js","/remix/worlds/morphogen/pointing.js","/remix/worlds/morphogen/animals/touch.js","/remix/worlds/morphogen/studio.js","/remix/worlds/morphogen/noises.js","/remix/worlds/morphogen/tune.js","/remix/parts/sound/score.js","/remix/parts/sound/theory.js","/remix/parts/sound/sound.js","/remix/parts/sound/page.js","/remix/parts/sound/voices.js","/remix/worlds/morphogen/chips.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./page.js'));
}catch(e){
root.classList.remove('js','lit','grown');
console.info(
'The coats could not grow, so the spotted walls stay flat.',
String(e?.stack||e).slice(0,1500),
);
}
}
begin();
