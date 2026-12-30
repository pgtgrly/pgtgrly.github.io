<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# dirigible

**Rebuild.** By Codex. Score today 8 of 20. Size L. Order: wave 4. Shared parts: sheets, lamp, flight, swarm, levels, toys.

Lovely drawings stand still in a card layout, and the one thing an airship has, a giant that weighs nothing, is never felt.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 0 | 1 | 1 | 1 | 0 | 1 | 1 |

## Now

A red and gold airship with PRANAV GARG on its hull hangs in a poster sky with balloons and a biplane. Scrolling swaps in four more flying machines (horn boat, cargo lift, mail chute, lighthouse ship), each parked above a card of words while the sky goes from day to night. A tap makes one small thing happen on that machine.

**Weak:** The ship never goes anywhere. Every stop is the same page: a machine as wide as the phone, bobbing above a framed card. The painted sun lights nothing, the clouds slide past like stickers, and nothing is ever bigger than the screen, though an airship is the biggest thing people ever flew. The four apps are one crate with another badge.

**Keep:** The best drawings of Codex's worlds: the striped hull with its bent letters, the captain and his horn, Botch and Fetch on the cargo deck, the bird postman, the lamp ship; the day to night sky.

## The idea

**Real airships hid above the clouds and let one person down on a cable to look. Your scroll pays out that cable: you sink from the sunny ship into blind white cloud and drop out of the bottom over a dusk town, and at night her lamplit belly comes down through the cloud for you.**

- **First three seconds:** White. A shadow grows in it, the nose breaks out, and the hull slides past so close that one letter fills the phone. She draws off until the whole name hangs above a sea of cloud, with her own shadow on it inside a ring of rainbow.
- **On the way down:**
  - Stop 1: above the clouds in low sun, Botch opens the hatch, Fetch stands on the winch pedal, the basket swings out with the first sentence on its side
  - Between: cable runs out as fast as you scroll; the hull shrinks overhead, the cloud closes, only the cable and a small lamp are left
  - Stop 2, talks: a grey shape turns into the captain's horn boat; one blast blows a round hole in the fog with the ship above and roofs far below
  - Between: you fall out of the cloud and the whole evening town opens under your feet
  - Stop 3, studio: the cargo deck hangs on the same cable and swings over the streets
  - Stop 4, writing: at roof height the bird throws the mail; chimneys and washing lines catch it
  - Stop 5: you stand in a dark field and look up; the cloud begins to glow
- **A tap:** Drops a bag of ballast water. The basket bounces, the ship heaves up, rain falls on the town, and where it lands a window lights and stays lit. At the end your windows are the landing lights.
- **Light:** One low sun above the cloud, shadowless white inside it, blue dusk below, and at the end the ship herself lit from inside, letters black against the cloth.
- **Depth:** The cable runs from your nose to the vanishing point; cloud passes in front of and behind you; chimney pots go by at arm's length.
- **What makes it move:** The basket is a weight on a long cable: it lags your scroll, swings through and settles, and each weight that leaves lets the ship rise.
- **The end:** The glowing belly fills the sky, the name black across it, and a rope ladder drops in front of your face.

## The apps

- **fall** (Word Game Pop): Letter crates come down the cable and stack. Tap sends AIR off on a small parachute; wait for AIRSHIP and the stack swells into a little airship that tears loose with a bang.
- **crowd** (Magnet Mob): Passengers in red caps run down the gangway through ticket gates that multiply them. The lifting magnet under the hull pulls up rivets, trays and hats, then rains them back.
- **rim** (AFTERARC): A rubber ball bounces inside one bare hull ring; a rudder blade rides round the rim; hailstones shatter in the middle.
- **grains** (Drizzl): Ballast sand pours onto the deck in coloured layers. Scroll tilts the deck, the heap slides off onto the town, and the lightened ship climbs.

## Levels

- **light**, build this one first: One pass, 0.45 million dots, 30 a second: sky gradient, three cloud sheets, the hull as one picture on a bent strip, basket, cable, one long town strip, all painted behind the opening white. The rainbow ring and small traffic go first. It strikes by scale: a hull wider than the phone, a white-out, a town falling open.
- **full:** Lit cut-outs in true perspective, eight cloud sheets with soft edges, moving shadows on the cloud tops, rain and windows as a swarm.
- **still:** Ship, two cloud layers, basket and town as five pictures moved by the scroll alone.

## Speed today, on an M2

Smooth on the M2. The first picture is late because each machine is thousands of strokes, and each new machine causes a hitch when you first reach it, about half a second on the test phone.

**Most expensive:** Painting the next machine while the visitor is already scrolling to it.

Numbers of 29 December, phone size: first picture 5797 ms; script [1.2, 2.3] ms; frame gap [16.7, 18.2]; frozen while loading [0, 0]; scroll script [2.3, 15.6, 88], gap [16.7, 18.7, 84], frozen [148, 90]; alive 13.3, after tap 18.4; 37 files, 111 kB; 31 canvases, 6.7 million dots

## Building it

- **Drawn today with:** A flat 2D surface repainted every frame from machines that were painted once
- **Needs of its own:** A white-out that hides the change of place, and a cable drawn as one long tapering line.
- **Files that change first:** `dirigible/assets/site/scene.js`, `dirigible/assets/site/sky.js`, `dirigible/assets/site/clouds.js`, `dirigible/assets/site/vessel.js`, `dirigible/assets/site/freight.js`, `dirigible/assets/site/site.css`
- **Watch out:** Cumulus owns cloud as the hero, so here cloud is only what you pass through. Words over plain white need the basket's side behind them.

## Done when

**Here, on any machine**

- [ ] In the opening one letter is wider than the phone, and the whole name is readable by second three.
- [ ] There is a moment with nothing but white, the cable and the words, and it ends when the town appears.
- [ ] After the scroll stops the basket swings and settles within two seconds.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check dirigible` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The test phone never pauses longer than 100 ms from top to bottom.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
