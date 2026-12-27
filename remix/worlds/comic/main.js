/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{loaded}from'/remix/parts/faces.js';
import{paper}from'./paper.js';

const root=document.documentElement;
const asked=new URLSearchParams(location.search);
const PATIENCE=3500;

const able=()=>{
if(asked.has('nogl'))return false;
try{
const gl=document.createElement('canvas').getContext('webgl2');
gl?.getExtension('WEBGL_lose_context')?.loseContext();
return Boolean(gl);
}catch{
return false;
}
};
const flat=()=>{
root.classList.add('flat');
root.classList.remove('inked');
};
const ready=()=>{
if(asked.has('u')&&!document.title.endsWith(' ready'))document.title+=' ready';
root.classList.add('set');
};
async function start(){
paper();
if(!able()){
flat();
await loaded;
return ready();
}
const late=setTimeout(()=>root.classList.add('late'),PATIENCE);
try{
const[{comic}]=await Promise.all([(["/remix/worlds/comic/comic.js","/remix/worlds/comic/book.js","/remix/parts/kit/shape.js","/remix/worlds/comic/balloons.js","/remix/worlds/comic/hand.js","/remix/parts/kit/three.min.js","/remix/parts/kit/geo.js","/remix/worlds/comic/measure.js","/remix/worlds/comic/panels/index.js","/remix/worlds/comic/panels/finale.js","/remix/worlds/comic/cast/bomb.js","/remix/worlds/comic/pen.js","/remix/worlds/comic/glsl.js","/remix/worlds/comic/cast/gear.js","/remix/worlds/comic/cast/gloves.js","/remix/worlds/comic/cast/limb.js","/remix/worlds/comic/cast/dog.js","/remix/worlds/comic/cast/screen.js","/remix/worlds/comic/cast/hero.js","/remix/worlds/comic/cast/face.js","/remix/worlds/comic/cast/figure.js","/remix/worlds/comic/cast/robot.js","/remix/worlds/comic/panels/lettering.js","/remix/parts/kit/letters.js","/remix/parts/kit/strokes.js","/remix/parts/marks.js","/remix/worlds/comic/panels/props.js","/remix/worlds/comic/panels/hay.js","/remix/worlds/comic/panels/lens.js","/remix/worlds/comic/panels/mail.js","/remix/worlds/comic/panels/splash.js","/remix/worlds/comic/panels/stage.js","/remix/worlds/comic/panels/crowd.js","/remix/worlds/comic/panels/strip.js","/remix/worlds/comic/panels/chase.js","/remix/worlds/comic/panels/letters.js","/remix/worlds/comic/cast/fizz.js","/remix/worlds/comic/panels/prints.js","/remix/worlds/comic/panels/studio.js","/remix/worlds/comic/controls.js","/remix/worlds/comic/photo.js","/remix/worlds/comic/press.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/comic/story.js","/remix/worlds/comic/tune.js","/remix/parts/sound/score.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./comic.js')),loaded]);
clearTimeout(late);
root.classList.remove('late');
await comic(document.querySelector('.comic'),asked,flat);
}catch(e){
console.info('printed flat:',e.message);
flat();
}
return ready();
}
start();
