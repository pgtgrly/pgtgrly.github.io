/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { surface } from './surface.js';
if (await surface(document.querySelector('.pour'), { colour: 'half' })) import('./main.js');
else document.documentElement.classList.add('flat');
