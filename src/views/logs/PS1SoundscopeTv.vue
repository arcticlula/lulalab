<template>
  <LogTemplate id="ps1-soundscope-tv">
    <n-p>
      After the browser version, the obvious next screen was the TV in the living room. I first thought of using the TV's microphone but rapidily discovered that it was possible to replicate the TV Receiver (AirPlay) - also SoundScope looks at the exact
      samples on the CD, so a mic picking up the room would not look the same. What I wanted: pick the TV as the Mac's sound output, like any wireless speaker,
      and have the TV play the music and draw SoundScope from the very same samples.
    </n-p>

    <n-p class="squid-semi-title">AirPlay Into the TV</n-p>
    <n-p>
      Choosing the TV as the Mac's output is AirPlay, so the TV has to be the receiver. Mine is a Sony BRAVIA with Google TV (Android 12 on a 32-bit ARM chip) and it already has
      Sony's own AirPlay built in - closed, so no way to hook into it. Instead I went with
      <n-a href="https://github.com/jqssun/android-airplay-server" target="_blank" rel="noopener noreferrer">android-airplay-server</n-a>, an open source AirPlay receiver
      for Android built on UxPlay, and tried the F-Droid build first. It wouldn't start: <span class="mono">Error initialising socket 98</span>, which means the address is already in use -
      Sony's receiver sits on port 7000. Moving mine to 7300 fixed it, and since the Mac finds receivers through Bonjour, both show up as separate speakers and live side by side.
    </n-p>

    <n-p class="squid-semi-title">The Fork</n-p>
    <n-p>
      With the test receiver playing music fine, I forked it into its own app, <span class="squid-text-alt">PS1 Soundscope</span>, with its own package so it doesn't clash with the original.
      The sound goes out through Oboe, and the fork grabs each block in the audio callback just before it goes to the speaker, and before the volume -
      like the console, where SoundScope gets the CD audio before the CD volume is applied.
    </n-p>
    <n-p>
      A thread steps the effects 50 times a second like a PAL console, using the C version I wrote for a MP3 player project, but drawing the PS1's whole 640x512 picture
       straight into an Android surface that the TV stretches to 4:3. The sound reaches the speaker a buffer later than the callback sees it,
      so the picture is held back by the same amount, about 100 ms, to line up with what you hear.
    </n-p>
    <n-p>
      When the Mac starts a stream the app jumps in front of whatever the TV is showing (it needs the "display over other apps" permission for that),
      and Back drops to the receiver's own screen until the Mac lets go.
    </n-p>
    <LazyImage src="soundscope-logs/images/tv_build/tv-stereo-squares.png"
      description="Stereo squares on the TV with music from the Mac - taken from the TV's own screen" />

    <n-p class="squid-semi-title">What Went Wrong on the Way</n-p>
    <n-ul>
      <n-li>32 frames a second: <span class="squid-text-alt">the first install ran some effects at 32 to 38 fps. Debug builds compile the native code with no optimisation at all,
        and a 640x512 frame took longer than the 20 ms it has. Building the effects with -O2 took it to a steady 50, at 3 to 7 ms a frame (13 at worst).</span></n-li>
      <n-li>No long trails: <span class="squid-text-alt">the C version counts how much to darken the last picture and resets that once a frame has been drawn top to bottom,
        in bands a multiple of 3 rows high because of the MP3 player's smaller copy of the picture. At full size the last band ends at row 512, which isn't a multiple of 3,
        so it never reset and every frame started from black.</span></n-li>
      <n-li>Rings, one sound late: <span class="squid-text-alt">found by the comparison below. The rings are the last three waves, and they move along one ring each time new sound comes in.
        The PS1 moves them at the end of the frame before; the C version moved them after drawing. That only shows when new sound doesn't come every frame - like on the TV,
        where it comes every second frame.</span></n-li>
      <n-li>60 Hz: <span class="squid-text-alt">the app asks Android for 50 frames a second, but this TV keeps its panel at 60 Hz, so movement can look a little uneven -
        same as the browser version on most screens.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Alternate Lines</n-p>
    <n-p>
      I knew something was missing from the TV version, and it was the alternate lines. On a real PS1 the GPU probably isn't allowed to draw on the half of the interlaced picture
      being shown, so each frame only updates every other line - and since each line only gets darkened every second frame, trails last twice as long.
      The browser version has it as an option, off until I test it on the real thing. On the TV it's now a setting and it's on by default.
    </n-p>

    <n-p class="squid-semi-title">Checking It</n-p>
    <n-p>
      Same idea as with the browser version: a test feeds the C version and the browser version the same sounds from my test CD, at the TV's pace, and compares every pixel -
      all 24 effects, five sounds (the made-up song, a sweep, left then right, white noise and loud volume steps) and five settings (normal, long trails with turned colours,
      low sensitivity, and alternate lines with and without trails), 100 frames each. <b>60,000 of 60,000</b> frames are identical.
      With the earlier checks - the browser version matches my model, and the model matches the drawing commands of my console's BIOS - the TV's drawing the same way the PS1 does.
    </n-p>

    <n-p class="squid-semi-title">The Remote</n-p>
    <n-ul>
      <n-li>Left / Right: <span class="squid-text-alt">previous or next effect, with its name and number on screen for a moment.</span></n-li>
      <n-li>Up / Down: <span class="squid-text-alt">more or less sensitive, about an eighth at a time.</span></n-li>
      <n-li>OK: <span class="squid-text-alt">long trails on or off.</span></n-li>
      <n-li>Red, green, yellow or blue (hold): <span class="squid-text-alt">changes the colours, it wraps around in about 2 seconds.</span></n-li>
      <n-li>Back: <span class="squid-text-alt">the receiver's own screen, until the Mac stops streaming.</span></n-li>
    </n-ul>
    <LazyImage src="soundscope-logs/images/tv_build/tv-filled-spectrum.png"
      description="Filled spectrum on the TV, with the bass on the left and the treble on the right" />

    <n-p class="squid-semi-title">What's Next</n-p>
    <n-ul>
      <n-li>Timing by eye: <span class="squid-text-alt">whether the picture really keeps time with the music, or the 100 ms needs nudging.</span></n-li>
      <n-li>Bugs Discovered: <span class="squid-text-alt">the Rings fix goes into the other builds.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><router-link :to="{ name: 'soundscope' }"><n-a>[PS1 Soundscope]</n-a></router-link></n-li>
      <n-li><router-link :to="{ name: 'logs', hash: '#log-ps1-soundscope-analysis' }"><n-a>[PS1 Soundscope Analysis Log]</n-a></router-link></n-li>
      <n-li><n-a href="https://github.com/jqssun/android-airplay-server" target="_blank" rel="noopener noreferrer">[android-airplay-server]</n-a></n-li>
      <n-li><n-a href="https://github.com/FDH2/UxPlay" target="_blank" rel="noopener noreferrer">[UxPlay]</n-a></n-li>
    </n-ul>
  </LogTemplate>
</template>

<script setup lang="ts">
import LogTemplate from '../../components/LogTemplate.vue';
import LazyImage from '../../components/LazyImage.vue';
</script>

<style scoped lang="sass">
.mono
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace
  font-size: 0.92em
</style>
