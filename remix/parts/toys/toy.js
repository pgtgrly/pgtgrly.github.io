/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */












import{Fall}from'./fall.js';
import{Crowd}from'./crowd.js';
import{Rim}from'./rim.js';
import{Grains}from'./grains.js';

const TOYS={pop:Fall,attract:Crowd,orbit:Rim,pour:Grains};

export function toyFor(app,options={}){
const Kind=TOYS[app?.motion]??Rim;
const spell=(options.pair??app?.spell??[]).map((word)=>String(word).toUpperCase());
const guest=options.guest??app?.guest??'';
const mark=TOYS[app?.motion]?'':(app?.mark??'');
return new Kind({...options,pair:spell,guest,mark});
}
