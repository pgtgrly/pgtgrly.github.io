/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const root=document.documentElement,
plain=()=>root.classList.remove('js','lit');
const able=()=>{
try{
const gl=document.createElement('canvas').getContext('webgl2');
if(!gl)return false;
const ok=
!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');
gl.getExtension('WEBGL_lose_context')?.loseContext();
return ok;
}catch{
return false;
}
};
if(able())
await (["/remix/worlds/kolam/kolam.js","/remix/worlds/kolam/stage.js","/remix/worlds/kolam/floor/floor.js","/remix/parts/kit/look.js","/remix/parts/kit/three.min.js","/remix/parts/kit/shape.js","/remix/worlds/kolam/page.js","/remix/worlds/kolam/floor/things.js","/remix/parts/kit/geo.js","/remix/worlds/kolam/line/knot.js","/remix/worlds/kolam/floor/flour.js","/remix/worlds/kolam/live.js","/remix/worlds/kolam/line/layout.js","/remix/worlds/kolam/way.js","/remix/worlds/kolam/floor/pools.js","/remix/worlds/kolam/yard.js","/remix/worlds/kolam/floor/flowers.js","/remix/worlds/kolam/line/place.js","/remix/worlds/kolam/stops/name.js","/remix/worlds/kolam/line/colours.js","/remix/worlds/kolam/stops/work.js","/remix/worlds/kolam/line/pour.js","/remix/worlds/kolam/floor/lamps.js","/remix/worlds/kolam/line/line.js","/remix/worlds/kolam/floor/steps.js","/remix/worlds/kolam/voice.js","/remix/parts/sound/sound.js","/remix/parts/sound/voices.js","/remix/parts/sound/theory.js","/remix/worlds/kolam/tune.js","/remix/parts/sound/score.js","/remix/worlds/kolam/floor/falling.js","/remix/worlds/kolam/hours.js","/remix/worlds/kolam/stops/hand.js","/remix/worlds/kolam/stops/field.js","/remix/worlds/kolam/stops/drawn.js","/remix/worlds/kolam/buttons.js","/remix/worlds/kolam/tick.js","/remix/worlds/kolam/mornings.js","/remix/worlds/kolam/line/journey.js","/remix/worlds/kolam/daylight.js","/remix/worlds/kolam/frames.js","/remix/worlds/kolam/animals/creatures.js","/remix/worlds/kolam/animals/limbs.js","/remix/parts/kit/life.js","/remix/worlds/kolam/animals/sparrows.js","/remix/worlds/kolam/animals/squirrel.js","/remix/worlds/kolam/animals/ants.js","/remix/worlds/kolam/animals/bicycle.js","/remix/worlds/kolam/animals/moth.js","/remix/worlds/kolam/animals/palm.js","/remix/worlds/kolam/floor/broom.js","/remix/worlds/kolam/stops/talks.js","/remix/worlds/kolam/stops/corners.js","/remix/worlds/kolam/stops/writing.js","/remix/worlds/kolam/stops/along.js","/remix/worlds/kolam/stops/supper.js","/remix/worlds/kolam/stops/studio.js","/remix/worlds/kolam/stops/picture.js","/remix/parts/marks.js","/remix/worlds/kolam/duo/figure.js","/remix/worlds/kolam/duo/sketch.js","/remix/worlds/kolam/stops/clean.js","/remix/worlds/kolam/stops/board.js","/remix/worlds/kolam/duo/crew.js","/remix/worlds/kolam/duo/botch.js","/remix/worlds/kolam/duo/fetch.js","/remix/worlds/kolam/duo/work.js","/remix/worlds/kolam/duo/stand.js","/remix/worlds/kolam/duo/leap.js","/remix/worlds/kolam/stops/tint.js","/remix/worlds/kolam/line/arrange.js","/remix/worlds/kolam/line/sheets.js","/remix/worlds/kolam/line/thread.js","/remix/worlds/kolam/line/patterns.js","/remix/worlds/kolam/line/string.js","/remix/worlds/kolam/pace.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./kolam.js')).catch(plain);
else plain();
