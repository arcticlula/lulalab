<template>
  <LogTemplate id="ps1-soundscope-analysis">
    <n-p>
      SoundScope is the music visualizer hiding in the PS1's CD player: put a music CD in, press Select and you get 24 effects dancing to it.
      I wanted to run it outside the console - which became <router-link :to="{ name: 'soundscope' }"><n-a>my PS1 Soundscope</n-a></router-link> -
      and I couldn't find anyone who had taken it apart before - that's because I didn't really search for it, there are a lot of projects already it seems. 
      The plan was: get the BIOS out of my own PS1, find SoundScope in it, understand every effect, then later on prove I got them right.
    </n-p>

    <n-p class="squid-semi-title">Getting the BIOS Out</n-p>
    <n-p>
      My console is a PAL <span class="squid-text-alt">SCPH-7502</span>, with BIOS 4.1 from December 1997 - a 512KB ROM mapped at
      <span class="mono">0xBFC00000</span>. The easiest way in without opening it up is <span class="squid-text-alt">FreePSXBoot</span>: a memory card image that exploits a bug
      in the BIOS's own memory card screen and runs whatever code comes with it. You open Memory Card from the boot menu and the card takes over.
      For the card itself I used my sd2psx, the same memory card emulator I used for the
      <router-link :to="{ name: 'ps2-multitap' }"><n-a>Multi-Tappy</n-a></router-link>, so every card image is just a file on its microSD.
    </n-p>
    <n-p>
      The code I wanted to run was a BIOS dumper that saves the ROM as 5 save files. It didn't fit:
    </n-p>
    <n-ul>
      <n-li>Too big: <span class="squid-text-alt">the dumper is 126KB, and everything FreePSXBoot runs has to fit in the first 64KB of the card. Most of it turned out to be empty space,
        so I wrote a tiny loader that copies just the non-empty parts into place, flushes the cache and jumps.</span></n-li>
      <n-li>Dirty RAM: <span class="squid-text-alt">a program started from a CD gets cleared memory, but the exploit fires in the middle of the BIOS, and the dumper seems to count on its variables starting at zero -
        so the loader also clears a big chunk of RAM first.</span></n-li>
      <n-li>No CD yet: <span class="squid-text-alt">the dumper starts by restarting the BIOS's CD routines, which aren't set up when the exploit fires, so those two calls went out.</span></n-li>
    </n-ul>
    <n-p>
      And then... nothing. Memory Card opened normally, but both slots were empty. A plain test card with a single save didn't show up either -
      yet the PS1 had written its usual write test into it, so the writes were getting through and the reads weren't - I even thought the slot 1 controller/mem card port might be broken because of 
      me forgetting to turn both blueretro and the sd2psx to PS1 mode (was previously using it for the <router-link :to="{ name: 'logs', hash: '#log-ps2-multitap-poc' }"><n-a>PS2 multitap POC</n-a></router-link>). 
      The sd2psx was on the newest firmware (sd2psXtd 1.5.2), which reworked the PS1 side, so I went back to 1.4.0 and FreePSXBoot started now from both slots.
      Slot 1 still wouldn't show the test save until I turned off the sd2psx's controller combos (Combos = No) - I never found out why.
    </n-p>
    <n-p>
      With that sorted the dumper ran from slot 2 and saved its five parts to blank virtual cards in slot 1. Glued back together, the dump has a CRC-32 of
      <span class="mono">318178bf</span>, the same as the known good dump of BIOS 4.1 E, and it says "System ROM Version 4.1 12/16/97 E" inside.
    </n-p>

    <n-p class="squid-semi-title">Finding SoundScope</n-p>
    <n-p>
      The ROM holds the kernel and the "shell" - the boot menu, the memory card manager and the CD player - but the shell is stored compressed,
      so you can't just disassemble it. The easier route is to let the BIOS unpack itself: I ran my dump in <span class="squid-text-alt">PCSX-Redux</span> and took snapshots of the RAM
      while SoundScope was running.
    </n-p>
    <n-p>
      First problem: the CD player never opened. That build of the emulator tells the BIOS every disc is a licensed game, so it always tries to boot it.
      PCSX-Redux can be driven by Lua scripts, so mine patches that one reply in the emulated RAM (after checking the code it's what it expects) - the BIOS file itself never changes.
      The same scripts press buttons on given frames, take screenshots, dump RAM and VRAM, save states and log what gets sent to the GPU, so every run can be repeated exactly.
    </n-p>
    <n-p>
      Music is not the best test signal, so I made my own test CD: nine tracks of generated sounds - silence, a 440 Hz tone at six volumes, single tones from 50 Hz to 12.8 kHz,
      a sweep, a tone on the left only, then the right only, then both with one side inverted, one click a second, a constant level, white noise, and a made-up song.
      Each one answers a question: which effects mix left and right, which ones only look at part of the sound, what the frequency bands really are.
    </n-p>
    <LazyImage src="soundscope-logs/images/soundscope_analysis/test-sounds.png"
      description="six of the effects with some of the test sounds - with one side inverted, everything that adds left and right cancels out, and a mono tone squashes the stereo effects into a diagonal line. drawn by my browser version" />
    <LazyImage src="soundscope-logs/images/soundscope_analysis/reactions.png" :height="1000"
      description="every effect against 11 of the test sounds, in the emulator running my BIOS - one row per effect, numbered from 0 as the BIOS counts them. click it to see it full size" />

    <n-p class="squid-semi-title">Where the Sound Comes From</n-p>
    <n-p>
      The PS1's sound chip (SPU) keeps the latest 512 samples of CD audio for each side in its own memory - 16-bit at 44.1 kHz, so about 11.6 ms - before the CD volume is applied.
      SoundScope copies the whole 2KB over with DMA, and that's all it ever sees. Two details you only get by measuring:
    </n-p>
    <n-ul>
      <n-li>The level: <span class="squid-text-alt">the CD audio reaches the SPU at 0.924 of its level on the disc, which my tones confirmed in the emulator to four digits.</span></n-li>
      <n-li>The jump: <span class="squid-text-alt">the 512 samples are a ring buffer and SoundScope never asks where the newest one is, so the wave usually has a jump where new sound meets old.
        882 new samples arrive every PAL frame, so the jump moves around every time - it's part of the look.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Decompiling the MIPS</n-p>
    <n-p>
      The PS1's CPU is an <span class="squid-text-alt">R3000A</span>: 32-bit MIPS I, no floating point. The effects are reached through a table of 24 function pointers,
      so finding them was easy - reading them less so. Instead of a full decompiler I wrote a small converter that turns the RAM dump into compact pseudo-C:
      straight-line code folded into expressions, jumps left as gotos. Most of the work was teaching it the things that make raw MIPS hard to read:
    </n-p>
    <n-ul>
      <n-li>Delay slots: <span class="squid-text-alt">the instruction right after a jump or branch runs <i>before</i> the jump lands, so arguments for a call often show up after the call.
        The converter swaps them back into the order they take effect.</span></n-li>
      <n-li>Division: <span class="squid-text-alt"><span class="mono">div</span> leaves the result in two special registers (LO and HI), and the compiler put a divide-by-zero
        and an overflow check with a <span class="mono">break</span> after every single one - pure noise, so they get skipped.</span></n-li>
      <n-li>Constants: <span class="squid-text-alt">the compiler turns <span class="mono">x * 10</span> into shifts and adds, and division by a constant into a multiply by a "magic" number
        keeping the top half of the 64-bit result. Both get folded back into a normal <span class="mono">*</span> or <span class="mono">/</span>.</span></n-li>
      <n-li>Unaligned loads: <span class="squid-text-alt">a 32-bit read from an odd address is two instructions (<span class="mono">lwl</span>/<span class="mono">lwr</span>) that the converter merges into one.</span></n-li>
    </n-ul>
    <n-p>
      Out came about 5,300 lines of pseudo-C for SoundScope, and I named the functions as I worked out what they did: colour conversion, the FFT, the bands, the fade, reading the SPU,
      one function per effect. That file is Sony's code in another form, so it stays on my disk.
    </n-p>

    <n-p class="squid-semi-title">Integer Maths, the Hard Way</n-p>
    <n-p>
      With no floating point everything is a 32-bit integer, and getting the same picture means getting the same rounding, every time:
    </n-p>
    <n-ul>
      <n-li>Angles and sines: <span class="squid-text-alt">a full circle is 4096 and sine and cosine come from a table where 4096 means 1.0.</span></n-li>
      <n-li>Two ways to divide: <span class="squid-text-alt">a shift (<span class="mono">x &gt;&gt; 7</span>) rounds down, a <span class="mono">div</span> rounds toward zero.
        For negative samples they're a pixel apart, and the code uses both - mix them up and frames stop matching.</span></n-li>
      <n-li>Square roots: <span class="squid-text-alt">a fast approximation (a hyperbolic CORDIC: seven shift-and-add steps, with step four done twice as CORDIC needs) with its own small errors,
        which the rewrite copies exactly.</span></n-li>
      <n-li>Sloppy limits: <span class="squid-text-alt">Stereo butterfly stops drawing early when the music is loud - probably to spare the GPU - but its angle gets shifted away until only "top half or bottom half"
        is left, and its rough sine says -56 for zero. So where it stops is a bit random. My version keeps both mistakes on purpose to match the original.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">The 32-bit Overflow</n-p>
    <n-p>
      The best one is in the FFT, which feeds all five frequency effects. It's a 256 point FFT in fixed point, with no window. The MIPS <span class="mono">mult</span>
      gives a 64-bit result in LO and HI, but the compiled code only ever keeps LO - so when a product doesn't fit in 32 bits it silently wraps around,
      and that garbage ends up in the bands. No check, no clamp.
    </n-p>
    <n-p>
      I thought it would only happen at full volume, but it happens with normal music at normal sensitivity: in my recordings it showed up with the 50 Hz tone and in one of the music runs,
      and the loudest test frame had 64 overflows. Running my version both ways on its demo tune, about 4% of the frames come out different, and a loud 50 Hz tone changes almost every frame.
      It keeps the wrap on purpose, with <span class="mono">Math.imul</span> and <span class="mono">| 0</span> doing what the R3000 does.
    </n-p>
    <LazyImage src="soundscope-logs/images/soundscope_analysis/overflow.png"
      description="left: the 32-bit FFT, like the PS1 - right: the same frame with numbers that can't overflow. top, a loud 50 Hz tone in Filled spectrum: the low bands hit the ceiling. bottom, a demo tune frame in Mirrored spectrum: a spike in the highest band that isn't in the music" />

    <n-p class="squid-semi-title">How the Picture Is Drawn</n-p>
    <n-p>
      The GPU side has its own habits, and every one of them changes the look:
    </n-p>
    <n-ul>
      <n-li>Never cleared: <span class="squid-text-alt">there's one picture and it's never wiped. Each frame starts with a full screen box that subtracts brightness -
        normally all 31 steps, but holding Triangle drops it to one step a frame, which is what makes the long trails.</span></n-li>
      <n-li>Drawn backwards: <span class="squid-text-alt">each new shape goes to the front of the GPU's list, so the last one added is drawn first. Where solid shapes overlap, the first one added ends up on top.</span></n-li>
      <n-li>15-bit colour: <span class="squid-text-alt">32 steps per colour with dithering on shaded shapes and lines, and blends that add until they turn white or yellow.</span></n-li>
      <n-li>Every other line (probably): <span class="squid-text-alt">the GPU isn't allowed to draw on the half of the interlaced picture being shown, so a real console likely updates each line only every other frame -
        which would make trails last twice as long. The emulator draws them all. It's an option in my version until I test it on the real thing.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Proving It</n-p>
    <n-p>
      I rewrote all 24 effects as a Python model, about 700 lines, one short function per effect. Given the previous frame and the sound, it predicts the exact list of shapes the BIOS sends to the GPU -
      every command, corner, colour and the order they're drawn in. On <b>436 of 436</b> recorded frames it matches exactly: 260,785 shapes, across music, silence, the test tones,
      lower sensitivity, other colours, long trails and the NTSC settings forced on in the emulator's memory.
    </n-p>
    <n-p>
      Most of the numbers came out as formulas. The band edges follow <span class="mono">round(128 × (101<sup>k/64</sup> − 1))</span> exactly,
      the brightness curve is a log curve that's off by one in 11 of its 1,024 entries, and the 64 band weights look tuned by hand. Drawn with a small PS1-style renderer, 12 effects match the emulator's screen pixel for pixel and the rest are within 2 of 31 brightness steps,
      apart from the edges of some diagonal lines. Along the way I found the emulator has a bug of its own: when it reverses a shaded line it swaps the ends but not the colours,
      so some of its pictures are the wrong way round.
    </n-p>
    <LazyImage src="soundscope-logs/images/soundscope_analysis/bios-vs-model.png"
      description="every effect twice: on the left the emulator running my BIOS, on the right my model drawing the same frame. numbered from 0, as the BIOS counts them" />

    <n-p class="squid-semi-title">The Controls</n-p>
    <n-p>
      I pressed every button in the emulator while logging the settings, so these are measured, not guessed - except where it says "read":
    </n-p>
    <n-ul>
      <n-li>Left / Right: <span class="squid-text-alt">previous or next effect. The first time you open it you get a random one, then it remembers the last.</span></n-li>
      <n-li>Up / Down: <span class="squid-text-alt">how often it reads new sound, every 1 to 50 frames. A slower setting also slows the echo in Rings.</span></n-li>
      <n-li>Cross + Up / Down: <span class="squid-text-alt">sensitivity, from 1/16 to 3x. It changes by about 3% a frame while held, with blue marks on the edges of the screen.</span></n-li>
      <n-li>Square: <span class="squid-text-alt">turns the colour while held - a full turn in 64 frames.</span></n-li>
      <n-li>Triangle: <span class="squid-text-alt">long trails while held, and they wind back over about 6 seconds after you let go.</span></n-li>
      <n-li>Circle: <span class="squid-text-alt">shuffle - a random effect every two frames for 35 frames, then it settles.</span></n-li>
      <n-li>Start, L1 / R1, L2 / R2: <span class="squid-text-alt">pause, previous or next track, rewind and fast-forward (L1, L2 and R2 read in the code).</span></n-li>
      <n-li>Cross + R1 / Cross + L1: <span class="squid-text-alt">record and play back. I had no idea SoundScope could record! It keeps up to 900 button presses, shows a red dot while recording
        and a green one on playback, and every loop restores the sensitivity and speed but not the effect or colour, so each repeat looks different.</span></n-li>
      <n-li>Cross + R2 / Cross + L2: <span class="squid-text-alt">save the recording to a memory card as "SoundScope" or load it back (read).</span></n-li>
      <n-li>PlayStation Mouse: <span class="squid-text-alt">sideways changes the speed, up and down the colour, and a button shuffles (read).</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">The Browser Version</n-p>
    <n-p>
      With the model checked, the browser version is a straight port to JavaScript: the effects and the renderer have no browser code in them at all, so they're easy to move elsewhere.
      The page around them plays your files and, fifty times a second, finds the 512 samples coming out of your speakers at that moment.
      The JavaScript matches the Python model on 4,320 of 4,320 frames, and a test drives the whole page in Chrome and checks the wave on screen against the decoded song, sample for sample.
      It uses up to 17% of one core on my Mac.
    </n-p>
    <LazyImage src="soundscope-logs/images/soundscope_analysis/soundscope-ui.png" description="the browser version running the demo tune on Rings" />
    <n-p>
      The version on this site uses the BIOS's own tables - you can
      <router-link :to="{ name: 'soundscope' }"><n-a>try it on the project page</n-a></router-link>.
    </n-p>

    <n-p class="squid-semi-title">What's Next</n-p>
    <n-ul>
      <n-li>The every-other-line test: <span class="squid-text-alt">hold Triangle, pause the music and time the trails - about 0.6 s means every line is updated, about 1.2 s means every other one.</span></n-li>
      <n-li>The real thing: <span class="squid-text-alt">whether the busiest effects keep up at 50 frames a second on a real console, and the buttons I've only read in the code.</span></n-li>
      <n-li>The ESP32 port: <span class="squid-text-alt">a C version for the MP3 player I'm building, drawn straight to a 240 pixel round screen with no frame buffer. It matches the browser version frame for frame on my Mac,
        but it hasn't run on the board yet.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><router-link :to="{ name: 'soundscope' }"><n-a>[PS1 Soundscope]</n-a></router-link></n-li>
      <n-li><n-a href="https://github.com/brad-lin/FreePSXBoot" target="_blank" rel="noopener noreferrer">[FreePSXBoot]</n-a></n-li>
      <n-li><n-a href="https://github.com/sd2psXtd/firmware" target="_blank" rel="noopener noreferrer">[sd2psXtd Firmware]</n-a></n-li>
      <n-li><n-a href="https://github.com/grumpycoders/pcsx-redux" target="_blank" rel="noopener noreferrer">[PCSX-Redux]</n-a></n-li>
      <n-li><n-a href="https://psx-spx.consoledev.net/" target="_blank" rel="noopener noreferrer">[psx-spx - PS1 Hardware Docs]</n-a></n-li>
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
