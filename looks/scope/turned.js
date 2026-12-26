/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{turn as lathe}from'/looks/kit/geo.js';

export const turn=(p,n)=>lathe(p.slice().reverse(),n);
