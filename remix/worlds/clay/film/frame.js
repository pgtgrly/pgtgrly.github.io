/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


const WIDE=390,
HIGH=844;


export function fit(cam,[from,to,top],words,w=innerWidth,h=innerHeight){
const k=Math.min(w/WIDE,Math.max(0.5,(words-top)/(to-from)));
cam.aspect=WIDE/HIGH;
cam.setViewOffset(WIDE,HIGH,(WIDE-w/k)/2,to-words/k,w/k,h/k);
}


export function widen(cam){
const more=1.6/cam.aspect;
if(more>1)cam.fov=(360/Math.PI)*Math.atan(Math.tan((cam.fov*Math.PI)/360)*more);
}
