/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{apps}from'/remix/parts/apps.js';
import{game}from'/remix/parts/speller.js';
export const state={

get toy(){
return!!apps.app&&apps.app!==game;
},
quality:null,
side:false,
dirty:true,
word:0,
tunedAt:-100,
wk:0,
u:0,
time:0,
calm:null,
calmK:null,
stay:0,
live:null,
W:0,
H:0,
tops:[],
says:-1,
ring:0,
};
