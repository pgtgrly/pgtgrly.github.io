/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export const lowPower=document.documentElement.hasAttribute('data-low-power');
export const state={
pin:null,
now:40,
step:0,
at:0,
p:0,
w:0,
h:0,
side:false,
stack:false,
pages:null,
cam:undefined,
taps:[],
told:[],
closer:false,
queued:0,
};
