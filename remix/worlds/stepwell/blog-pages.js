---
layout: null
stops:
  modules: [scene, well, land, langur, falls, kit/three.min, kit/world, kit/look, kit/shape, kit/geo, kit/letters, kit/strokes, kit/nature, kit/life, kit/studio, kit/mascot, kit/mascot-flat, crew]
  hint: "Slide sideways to move the sun. Scroll to walk down."
  stops:
    - { id: rim, kind: about, note: "A stepwell is a building made of stairs. However low the water drops, you can still walk down to it." }
    - { id: mob, touch: true, title: The residents, text: "Langurs run this end of the well. Tap a step and the troop goes there." }
    - { id: sand, title: Dust, text: "In May, a few weeks before the rain, the sky turns this colour and sand comes down the stairs." }
    - { id: hall, kind: job, title: The day job, note: "The shaded side, with a room on every floor. People came down here to wait out the afternoon." }
    - { id: rain, title: Then the rain, text: "Three months of water arrive at once and run down every stair.", note: "Peacocks dance when it starts. This one has been waiting since March." }
    - { id: studio, kind: studio, touch: true, note: "Tap to throw a bomb in. The water takes a word away and gives back a longer one." }
    - { id: under, kind: writing, title: Writing, note: "By September the stairs carry on underwater, and something lives on them." }
  end: { title: Lamps on the water, text: "One night a year every step gets a lamp. Touch the water and they move.", again: Climb back up }
---
/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */{%- include remix/content.html -%}window.LOOK = {"name": "stepwell", "theme": "#2b211e", "early": "", "hold": false, "gl": false, "type": ["mukta-400.woff2", "mukta-700.woff2", "eczar.woff2"], parts: {blog: [{% capture x %}{% include remix/worlds/stepwell/inner-top.html url='/blog/' layout='' %}{% endcapture %}{{ x | jsonify }}, {% capture x %}{% include remix/worlds/stepwell/inner-end.html url='/blog/' layout='' %}{% endcapture %}{{ x | jsonify }}], post: [{% capture x %}{% include remix/worlds/stepwell/inner-top.html url='/a-post/' layout='post' %}{% endcapture %}{{ x | jsonify }}, {% capture x %}{% include remix/worlds/stepwell/inner-end.html url='/a-post/' layout='post' %}{% endcapture %}{{ x | jsonify }}], lost: [{% capture x %}{% include remix/worlds/stepwell/inner-top.html url='/404.html' layout='' %}{% endcapture %}{{ x | jsonify }}, {% capture x %}{% include remix/worlds/stepwell/inner-end.html url='/404.html' layout='' %}{% endcapture %}{{ x | jsonify }}]} };
