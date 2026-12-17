<template>
  <ProjectTemplate id="soundscope" :media="media">
    <n-p class="squid-semi-title">The Story</n-p>
    <n-p>
      I remember one of the times I booted a PS1 game on the CD Player (yes it's a thing - you can listen to a game's soundtrack) and somehow I
      might have pressed select on the controller and it took me into this crazy visualizer, the PS1 SoundScope. Recently I was browsing a Record Store with my GF
      and ended up buying some CDs, when I got home I put them on the PS1 (actually my only CD Player connected to my Amp), booted up the CD Player and pressed select.
      I just knew I had to get it out of my PS1 and make it available somehow.
      The PS1 <span class="squid-text-alt">SoundScope</span> was only available in certain PS1 models - SCPH-700x was the first revision to include it, my PS1 is a SCPH-7502.
      It has with 24 effects with some modifiers - pressing Cross and Up/Down changes the sensitivity of the effects, holding Square changes the colour, Triangle for long trails, Circle to shuffle effects, and Start pauses or plays.

      I dumped the BIOS of my own PS1 through a memory card exploit, ran it in an emulator with a test CD full of generated tones, decompiled
      the code until I could rewrite every effect and check it frame by frame against the original.
    </n-p>
    <n-p>
      Soundscope is the result: the browser version below and a build for streaming to my TV. The whole story - the dump, the decompiling, the MIPS quirks and the overflow in its FFT - is in the
      <router-link :to="{ name: 'logs', hash: '#log-ps1-soundscope-analysis' }"><n-a>PS1 Soundscope Analysis</n-a></router-link> log.
    </n-p>

    <n-p class="squid-semi-title">Try It</n-p>
    <n-p>
      Pick some of your own music or play the demo tune, then click the picture so the keys go to it.
      The arrows change the effect, hold <span class="squid-text-alt">S</span> to turn the colour and <span class="squid-text-alt">T</span> for long trails -
      the full list is under "Keyboard and controller".
      It also works <n-a href="soundscope/component/index.html" target="_blank" rel="noopener">on its own page</n-a>, offline, as a single file.
    </n-p>
    <LazyIframe
      src="soundscope/component/index.html"
      class="soundscope-iframe"
      title="PS1 Soundscope"
      allow="autoplay; fullscreen; gamepad; screen-wake-lock"
      allowfullscreen
      @load="darkPanel"
    />

    <n-p class="squid-semi-title">The Effects</n-p>
    <n-p>
      Every effect gets the same data: the last 512 samples of each side of the CD audio, about 11.6 ms of sound, fifty times a second (for PAL and 60 for NTSC).
      The picture is never cleared - each frame just darkens what's already there and draws on top, which is where the trails come from.
      The names are suggestions, the BIOS only numbers them. They come in four kinds:
    </n-p>
    <n-ul>
      <n-li>Waves: <span class="squid-text-alt">Filled wave, Colour bar, Stereo ribbon, Slanted wave, Flower disc, Thin wave, Chunky, Dancing thunder, Low res wave and Parting waves -
        the samples drawn as lines, bars, a disc or glowing blocks. Parting waves pushes its two waves apart as the music gets louder, and loud enough pushes them off the screen.</span></n-li>
      <n-li>Stereo: <span class="squid-text-alt">Stereo bow, Stereo line, Stereo butterfly, Stereo squiggly and Stereo squares - each sample is a point with the left channel as x and the right as y.
        They work best with wide stereo; a mono song squashes them into a diagonal line.</span></n-li>
      <n-li>Frequencies: <span class="squid-text-alt">Filled spectrum, Mirrored spectrum, Cylinders, Triangles and Spinning cones - a 256 point FFT turned into 64 bands that jump up at once and fall by 15% a frame.
        Cylinders, Triangles and Spinning cones squash those into six groups, from bass to treble.</span></n-li>
      <n-li>With memory: <span class="squid-text-alt">Rings shows the last three waves as rings, Pipes draws the wave along a random path that changes every few seconds or when the pitch suddenly drops,
        Rainbow tunnel glows with the volume and Radar sweeps around the wave's outline.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">The Controls</n-p>
    <n-p>
      My version keeps the original buttons, and a controller works through the browser's gamepad support (I haven't tried a real one yet).
      The keyboard gets its own keys:
    </n-p>
    <div class="controls-table">
      <n-table size="small" :single-line="false">
        <thead>
          <tr>
            <th>PS1 controller</th>
            <th>What it does</th>
            <th>Keyboard</th>
          </tr>
        </thead>
        <tbody>
          <tr><td class="button">Select</td><td data-label="Does:">Opens SoundScope from the CD player - here it hides the controls</td><td data-label="Keys:">H</td></tr>
          <tr><td class="button">Left / Right</td><td data-label="Does:">Previous or next effect</td><td data-label="Keys:">← →</td></tr>
          <tr><td class="button">Up / Down</td><td data-label="Does:">Reads the sound more or less often - from every frame down to once a second</td><td data-label="Keys:">↑ ↓</td></tr>
          <tr><td class="button">Cross + Up / Down</td><td data-label="Does:">Sensitivity, with blue marks on the sides of the screen while it changes</td><td data-label="Keys:">Hold X, then ↑ ↓</td></tr>
          <tr><td class="button">Square (hold)</td><td data-label="Does:">Turns the colour - a full turn takes 64 frames</td><td data-label="Keys:">Hold S</td></tr>
          <tr><td class="button">Triangle (hold)</td><td data-label="Does:">Long trails, which fade out over about 6 seconds once you let go</td><td data-label="Keys:">Hold T</td></tr>
          <tr><td class="button">Circle</td><td data-label="Does:">Shuffle - a random effect every two frames for 35 frames</td><td data-label="Keys:">C</td></tr>
          <tr><td class="button">Start</td><td data-label="Does:">Pause or play</td><td data-label="Keys:">Space</td></tr>
          <tr><td class="button">L1 / R1</td><td data-label="Does:">Previous or next track</td><td data-label="Keys:">P, N</td></tr>
          <tr><td class="button">L2 / R2</td><td data-label="Does:">Rewind or fast-forward - 5 seconds back or ahead here</td><td data-label="Keys:">J, L</td></tr>
          <tr><td class="button">Cross + R1</td><td data-label="Does:">Records your button presses, with a red dot</td><td data-label="Keys:">-</td></tr>
          <tr><td class="button">Cross + L1</td><td data-label="Does:">Plays the recording back on a loop, with a green dot</td><td data-label="Keys:">-</td></tr>
          <tr><td class="button">Cross + R2 / L2</td><td data-label="Does:">Saves the recording to a memory card or loads it back</td><td data-label="Keys:">-</td></tr>
        </tbody>
      </n-table>
    </div>
    <n-p>
      I never knew about most of these as a kid, i think it's in the manual - oh well!
    </n-p>
    <n-p>
      The original SoundScope can <b>record</b>. X + R1 gets it ready, and from your next effect button on it keeps up to 900 button presses.
      Played back, it restores the sensitivity and speed you recorded with, but not the effect or the colour - those carry on from wherever they are, so every loop looks a bit different.
      According to the code it can also save the recording to a memory card, and it supports the PlayStation Mouse too - I haven't tried either.
    </n-p>

    <n-p class="squid-semi-title">On My TV</n-p>
    <n-p>
      This was the next logical step, I wondered if I could create a similair APP to the default TV receiver - listed on my Mac sound devices.
      My TV is a Sony with Google TV and already takes AirPlay, so I forked <n-a href="https://github.com/jqssun/android-airplay-server" target="_blank" rel="noopener">android-airplay-server</n-a>, an open source AirPlay receiver for Android, and added SoundScope to the mix.
      On the Mac it appears as another speaker called <span class="squid-text-alt">PS1 Soundscope</span>: pick it as the sound output and the TV plays the music and switches to SoundScope,
      whatever it was showing.
    </n-p>
    <n-p>
      The effects are the C version I wrote for a MP3 player project (it's a secret project, shhh!), drawing the PS1's whole 640x512 picture instead of the player's round screen. The TV's 32-bit ARM chip draws a frame in 3 to 7 ms,
      so 50 frames a second is no problem. It takes the sound just before it goes to the speakers, before the volume is applied, like on the console, and holds the picture back by the TV's audio buffer
      (about 100 ms) to line it up with what you hear. 
    </n-p>
    <n-p>
      The remote does the basics: <span class="squid-text-alt">Left / Right</span> changes the effect, <span class="squid-text-alt">Up / Down</span> changes the sensitivity,
      <span class="squid-text-alt">OK</span> toggles the long trails, and the coloured buttons change the colour.
      It also updates only every other line each frame, like a real PS1 tries to do, so trails last twice as long - that's on by default and can be turned off in the app's settings.
    </n-p>
    <n-p>
      To make sure nothing got lost on the way, I gave the C version and the browser version the same sounds from my test CD - all 24 effects, five sounds and five settings, 100 frames each - and compared
      every pixel: <b>60,000 of 60,000</b> frames are identical. It took one fix to get there: in C, Rings moved its rings one sound too late.
      The whole build is in the <router-link :to="{ name: 'logs', hash: '#log-ps1-soundscope-tv' }"><n-a>PS1 Soundscope on the TV</n-a></router-link> log.
    </n-p>

    <n-p class="squid-semi-title">Key Features</n-p>
    <n-ul>
      <n-li>All 24 Effects, Checked: <span class="squid-text-alt">my Python model of the effects matches the drawing commands the BIOS sends to the GPU on 436 of 436 recorded frames,
        the browser version matches the model on 4,320 of 4,320, and the TV version matches the browser one on 60,000 of 60,000.</span></n-li>
      <n-li>PS1-Style Picture: <span class="squid-text-alt">640x512 at 50 frames a second (or NTSC, 640x480 at 60), 15-bit colour, dithering, and the same blending, drawing order and fade.</span></n-li>
      <n-li>Same Sound: <span class="squid-text-alt">the 512 samples you're hearing, at the level the PS1's sound chip gets them, with the jump in the wave where the console's ring buffer wraps
        - "Clean wave" takes it out.</span></n-li>
      <n-li>Same Overflow: <span class="squid-text-alt">the FFT wraps at 32 bits like the original, so loud music still makes bands jump where there's nothing playing.</span></n-li>
      <n-li>Your Music Stays Yours: <span class="squid-text-alt">files are played locally - drop them on the page or pick them.</span></n-li>
      <n-li>One File: <span class="squid-text-alt">the whole thing is a single 95KB HTML file that works offline.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Tech Stack</n-p>
    <n-ul>
      <n-li>Effects: <span class="squid-text-alt">plain JavaScript in 32-bit integer maths (<span class="mono">Math.imul</span> and <span class="mono">| 0</span>), so it wraps like the PS1's R3000</span></n-li>
      <n-li>Renderer: <span class="squid-text-alt">software, into a 15-bit 640x512 picture, with Mednafen's rules for edges and rounding</span></n-li>
      <n-li>Audio: <span class="squid-text-alt">Web Audio API, reading the samples that are coming out of the speakers right now</span></n-li>
      <n-li>TV: <span class="squid-text-alt">Android in Kotlin and C, on android-airplay-server (UxPlay for AirPlay, Oboe for the sound), with the effects drawn straight into a 640x512 surface</span></n-li>
      <n-li>Analysis: <span class="squid-text-alt">PCSX-Redux driven by Lua scripts, a Python model and a MIPS to pseudo-C converter</span></n-li>
      <n-li>BIOS Dump: <span class="squid-text-alt">FreePSXBoot and a BIOS dumper on an sd2psx, saving to virtual memory cards</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><router-link :to="{ name: 'logs', hash: '#log-ps1-soundscope-analysis' }"><n-a>[PS1 Soundscope Analysis Log]</n-a></router-link></n-li>
      <n-li><router-link :to="{ name: 'logs', hash: '#log-ps1-soundscope-tv' }"><n-a>[PS1 Soundscope on the TV Log]</n-a></router-link></n-li>
      <n-li><n-a href="soundscope/component/index.html" target="_blank" rel="noopener">[PS1 Soundscope]</n-a></n-li>
      <n-li><n-a href="https://github.com/arcticlula/PS1-Soundscope" target="_blank" rel="noopener">[GitHub Repository]</n-a></n-li>
      <n-li><n-a href="https://github.com/jqssun/android-airplay-server" target="_blank" rel="noopener">[android-airplay-server]</n-a></n-li>
    </n-ul>
  </ProjectTemplate>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import LazyIframe from '../../components/LazyIframe.vue';
import ProjectTemplate from '../../components/ProjectTemplate.vue';
import { IMedia } from '../../models/media';

// the page picks a silver or a black panel from the OS theme, and the site is always dark
function darkPanel(event: Event) {
  const page = (event.target as HTMLIFrameElement).contentDocument;
  page?.documentElement.style.setProperty('color-scheme', 'dark');
}

const media = ref<IMedia[]>([
  { type: 'video', src: 'soundscope/videos/effects-tour.mp4', description: "all 24 effects with a demo tune, a second and a half each - the colour turns the whole way round and some effects get long trails" },
  { type: 'image', src: 'soundscope/images/all-effects.png', description: "every effect, in the order Left and Right go through them - effect names are a suggestion" },
  { type: 'image', src: 'soundscope/images/tv-stereo-squares.png', description: "running on my TV! drawn from music the Mac is playing over AirPlay - taken from the TV's own screen through adb" },
  { type: 'video', src: 'soundscope/videos/tv-music.mp4', description: "the TV again, recorded through adb - quiet parts stay small and it grows as the music gets louder / frequency changes" },
  { type: 'image', src: 'soundscope/images/soundscope-ui.png', description: "the browser version playing a demo tune - you have the same controls as the original" }
]);
</script>

<style scoped lang="sass">
.mono
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace
  font-size: 0.92em

// the page lays out like a hi-fi: picture on the left, a 460px panel on the right, both one iframe tall
.soundscope-iframe
  display: block
  width: 100%
  height: 600px
  margin: 16px 0 8px
  border: none
  border-radius: 4px
  background: #000

.controls-table
  margin: 4px 0 16px

  .button
    white-space: nowrap

// the page stacks the panel under the picture and scrolls inside the frame, with the picture kept on top
@media (max-width: 800px)
  .soundscope-iframe
    height: 85vh
    height: 85svh

  .controls-table
    thead
      display: none

    tr, td
      display: block

    tr:not(:last-child)
      border-bottom: 1px solid var(--n-border-color)

    td
      border: none !important
      padding: 2px 12px

    .button
      color: var(--semi-title)
      font-weight: 600
      white-space: normal
      padding-top: 10px

    td:last-child
      padding-bottom: 10px

    td[data-label]::before
      content: attr(data-label) " "
      font-weight: 600
</style>
