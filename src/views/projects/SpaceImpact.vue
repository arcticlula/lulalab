<template>
  <ProjectTemplate id="space-impact" :media="media" title-class="pixel-title">
    <n-p class="squid-semi-title">The Story</n-p>
    <n-p>
      Space Impact on the Nokia 3310 - 84x48 pixels, eight levels and a boss at the end of each one.
      I wanted it on a small handheld of my own, and not an "inspired by" version, the actual game. Turns out the game's data is all sitting inside
      the phone's firmware, so instead of redrawing anything I went looking for it there.
    </n-p>
    <n-p>
      The sprites, the wave schedule of all eight levels and the scrolling terrain are read straight out of a 3310 firmware image. The game logic was then ported
      to C for an <span class="squid-text-alt">RP2040</span> with a 2.4" <span class="squid-text-alt">ST7789</span> screen, and whenever a behaviour was in doubt I ran
      the firmware's own ARM code in an emulator and checked what it actually does.
    </n-p>

    <n-p class="squid-semi-title">Try It</n-p>
    <n-p>
      This is the browser test build, running the same engine as the handheld. Click the screen so the keys go to it, then
      fly with the arrows, fire with <span class="squid-text-alt">Space</span> and use the bonus weapon with <span class="squid-text-alt">X</span> -
      or play it like on the phone with the keypad keys on the side (on a number pad, # is the key beside 0).
      A tap moves the ship 1 pixel and holding moves it 2 per tick. Holding fire only gets you a short burst, like the original, so keep tapping -
      on the keypad you can also alternate 1 and 3, each press starts a new burst.
      <span class="squid-text-alt">L</span> turns the LCD smear off and on, <span class="squid-text-alt">M</span> the sound, and the level selector is only in this build - the handheld always starts at level 1.
      It also works <n-a href="space-impact/component/index.html" target="_blank" rel="noopener">on its own page</n-a>.
    </n-p>
    <n-p>
      Eight levels, each a run of waves over a scrolling landscape that ends in a boss. You get three lives and a short shield after every respawn,
      and touching an enemy, an enemy shot or the terrain costs a life. The bonus weapon hits four times as hard but has limited ammo,
      and destroyed enemies sometimes drop more ammo or, now and then, an extra life.
    </n-p>
    <LazyIframe
      src="space-impact/component/index.html"
      class="space-impact-iframe"
      title="Space Impact"
      scrolling="no"
      allow="autoplay"
      fit-content
    />

    <n-p class="squid-semi-title">Out of the Firmware</n-p>
    <n-p>
      The firmware is big-endian ARM, and the game's data sits in a few tables once you find them:
    </n-p>
    <n-ul>
      <n-li>Sprites: <span class="squid-text-alt">an 84 entry table, 12 bytes each - a pointer, the width and the height - for 61 unique bitmaps: the ship, the enemies, the bullets, the explosions and bosses up to 38x38.
        Every one decodes pixel for pixel the same as the original.</span></n-li>
      <n-li>Waves: <span class="squid-text-alt">179 records of 12 bytes across the eight levels - how many enemies, which kind, their spacing, speed, movement mode, the delay to the next wave, where they spawn, how often they shoot and how many hits they take.</span></n-li>
      <n-li>Terrain: <span class="squid-text-alt">7 tile maps and 29 tile banks of 32 bytes. Most levels have ground at the bottom, levels 5 and 6 hang it from the ceiling.</span></n-li>
    </n-ul>
    <n-p>
      The data is the easy part, the behaviour is where it gets interesting - a few things I only got right by reading the code:
    </n-p>
    <n-ul>
      <n-li>Clouds Don't Kill: <span class="squid-text-alt">the contact routine skips the terrain check on level 2, so you can fly through the clouds - the boss still bounces off them though.</span></n-li>
      <n-li>Inverse Video: <span class="squid-text-alt">levels 1, 5 and 6 are drawn light on a black background, which is why the ship of level 1 and those bosses are stored as negatives.</span></n-li>
      <n-li>Holding Fire: <span class="squid-text-alt">there is no limit on bullets on screen - the phone's key repeat gives a held key five repeats and then stops, so holding fires about three shots and tapping fires a stream.</span></n-li>
      <n-li>Move or Shoot: <span class="squid-text-alt">the keypad only reads one key at a time, so while you're moving you can't fire.</span></n-li>
      <n-li>The Final Boss: <span class="squid-text-alt">its body can't be hurt at all. Only a band of rows around its eye takes damage, checked pixel by pixel against the full 38x38 sprite.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">The Handheld</n-p>
    <n-p>
      The screen is a 320x240 IPS ST7789 in landscape. Every game pixel is a 3x3 block, so the 84x48 game takes 252x144 in the middle of the panel,
      sent over SPI with DMA. The game logic ticks at 10 Hz like the phone does, while the screen redraws every frame.
      There's a D-pad, an A button for the main gun and a B button for the bonus weapon, and the sound is single channel beeps on a piezo, like the phone's.
    </n-p>
    <n-p>
      The C engine and the browser one are checked against each other: a full playthrough that clears all eight levels, kills every boss and cycles all three bonus weapons
      (5462 ticks) ends with the <b>same state, byte for byte</b>, in both. What's left is flashing it on the real board and playing it there.
    </n-p>

    <n-p class="squid-semi-title">Key Features</n-p>
    <n-ul>
      <n-li>The Real Game Data: <span class="squid-text-alt">sprites, waves and terrain read from the firmware, not redrawn.</span></n-li>
      <n-li>All Eight Levels: <span class="squid-text-alt">every enemy movement mode, enemy fire, the bosses of each level and the final boss with its eye.</span></n-li>
      <n-li>Weapons and Pickups: <span class="squid-text-alt">the three bonus weapons - homing rocket, lobbed grenade and the vertical beam - plus the ammo and extra life pickups.</span></n-li>
      <n-li>Pixel Perfect Contact: <span class="squid-text-alt">collisions use the sprite bits themselves, per level, like the firmware does.</span></n-li>
      <n-li>Same Engine Twice: <span class="squid-text-alt">C for the RP2040, JavaScript for the browser, with identical results.</span></n-li>
      <n-li>LCD Look: <span class="squid-text-alt">the 3310's yellow-green screen with a bit of ghosting on moving pixels - it can be turned off.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Tech Stack</n-p>
    <n-ul>
      <n-li>Handheld: <span class="squid-text-alt">RP2040 with the Pico SDK, C11 - SPI and DMA for the screen, PWM for the piezo, GPIO buttons</span></n-li>
      <n-li>Screen: <span class="squid-text-alt">2.4" 320x240 IPS ST7789, the game at 3x</span></n-li>
      <n-li>Browser Build: <span class="squid-text-alt">a single HTML file, plain JavaScript and a canvas, Web Audio for the beeps</span></n-li>
      <n-li>Analysis: <span class="squid-text-alt">Python scripts to pull the tables out of the firmware and an ARM emulator to run its code</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><n-a href="space-impact/component/index.html" target="_blank" rel="noopener">[Space Impact]</n-a></n-li>
    </n-ul>
  </ProjectTemplate>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';

import LazyIframe from '../../components/LazyIframe.vue';
import ProjectTemplate from '../../components/ProjectTemplate.vue';
import { IMedia } from '../../models/media';

// the title is set in the game's pixel font, Silkscreen, loaded from Google Fonts like in the embedded game
const FONT_LINK_ID = 'silkscreen-font';
onMounted(() => {
  if (document.getElementById(FONT_LINK_ID)) return;
  const link = document.createElement('link');
  link.id = FONT_LINK_ID;
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Silkscreen&display=swap';
  document.head.appendChild(link);
});

const media = ref<IMedia[]>([
  { type: 'video', src: 'space-impact/videos/gameplay.mp4', description: "me playing a bit of every level on the browser build - a few bosses go down, a few lives too, and the final boss wins" },
  { type: 'image', src: 'space-impact/images/handheld-mock.png', description: "the handheld as drawn in the browser build - 320x240 screen, D-pad, A to fire and B for the bonus weapon" }
]);
</script>

<style scoped lang="sass">
.space-impact-iframe
  display: block
  width: 100%
  // placeholder until the page loads and fit-content takes over
  height: 750px
  margin: 16px 0 8px
  border: none
  // the game page goes dark and transparent when embedded; a matching scheme keeps the browser from painting a backdrop behind it
  color-scheme: dark

@media (max-width: 800px)
  .space-impact-iframe
    height: 800px
</style>

<style lang="sass">
// ProjectTemplate's title on this page, through titleClass
.squid-title.pixel-title
  font-family: 'Silkscreen', ui-monospace, monospace
  font-weight: 400
</style>
