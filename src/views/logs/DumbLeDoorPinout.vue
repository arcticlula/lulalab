<template>
  <LogTemplate id="dumb-le-door-pinout">
    <LazyImage src="dumb-le-door-logs/images/build_log_1/wall-mount.jpg" description="the wall mount's screw terminal, behind the monitor" />
    <n-p>
      From what we can see in the image above we have the <span class="squid-text-alt">VKP/203 BB</span> wall mount
      (for the <span class="squid-text-alt">BPT 200</span> receiver).
    </n-p>
    <n-p>
      From the screw terminal we see that only 3 to 9 and 20 are connected to the unit. After some research and reading through some service manuals,
      some oscilloscope probing and a little bit of AI enquiry I got to each pin's function. It goes as follows:
    </n-p>

    <n-p class="squid-semi-title">Video</n-p>
    <n-ul>
      <n-li>Pin 3 - Video Signal (+): <span class="squid-text-alt">coaxial or twisted pair video line</span></n-li>
      <n-li>Pin 4 - Video Signal Shield (-): <span class="squid-text-alt">video ground/shield</span></n-li>
    </n-ul>
    <n-p>These lines weren't probed because they probably won't be used on this project, at least for now.</n-p>

    <n-p class="squid-semi-title">Power Supply</n-p>
    <n-ul>
      <n-li>Pin 5 - Negative Supply (-): <span class="squid-text-alt">0V - GND reference</span></n-li>
      <n-li>Pin 6 - Positive Supply (+): <span class="squid-text-alt">~16.5V DC</span></n-li>
    </n-ul>
    <n-p>These were the easiest to figure out for obvious reasons. Now we get to the difficult part.</n-p>

    <n-p class="squid-semi-title">Misc</n-p>
    <n-ul>
      <n-li>Pin 7 - Call Input (from the Main Entrance): <span class="squid-text-alt">12V, 625 Hz square wave</span></n-li>
    </n-ul>
    <n-p>
      This was one of the most painful to get an oscilloscope reading of, since it required me to go downstairs every time I wanted to capture the signal,
      and since I didn't know what to expect, it was a few times! My workaround was having friends over and asking them to ring a few times while I took some readings.
      Also good that they arrived sparsely.
    </n-p>
    <ScopeViewer :views="callLobby" />
    <n-p>We can see the voltage stabilizes around 12V and is a square wave, the only thing left is to measure its frequency.</n-p>
    <ScopeViewer :views="callLobbyZoom" />
    <n-p>With this signal characterized let's go to the next one.</n-p>

    <n-ul>
      <n-li>Pin 8 - Audio to Monitor: <span class="squid-text-alt">analog audio (voice from the downstairs panel's microphone)</span></n-li>
    </n-ul>
    <n-p>I also left this one for later since I don't need to capture the audio coming from the entrance right now.</n-p>

    <n-ul>
      <n-li>
        Pin 9 - Audio to Lobby: <span class="squid-text-alt">multi-level DC voltage</span>
        <n-ul>
          <n-li>Idle: <span class="squid-text-alt">12.8V</span></n-li>
          <n-li>Talk: <span class="squid-text-alt">7.2V</span></n-li>
          <n-li>Unlock: <span class="squid-text-alt">2.8V</span></n-li>
        </n-ul>
      </n-li>
    </n-ul>
    <n-p>For this one I simply hooked up the probe to pin 9 and saw there was a DC voltage of 12.8V.</n-p>
    <ScopeViewer :views="audioIdle" :volts="dcVolts" />
    <n-p>I turned on the intercom's monitor and the voltage stabilized at 7.2V.</n-p>
    <ScopeViewer :views="audioTalk" :volts="dcVolts" />
    <n-p>
      Also tried to capture what happened if I talked through the handset. This was a bit more complicated at the start because of the 7.2V DC bias voltage,
      since I always had to adjust the vertical position after reducing the volts-per-division (V/div).
    </n-p>
    <n-p>
      As I had to reduce to 200mV/div to see the signal clearly, I would have to move 37 "squares" to get there and the maximum was 20 - moving here means
      rotating the vertical position knob until you get to 7.2V.
    </n-p>
    <n-p>
      So there had to be a better way. After some fiddling with the menus (never used them much until now) I found an option to change the coupling to AC
      (it removes the DC component) and it centered the signal - see below.
    </n-p>
    <ScopeViewer :views="audioVoice" description="AC coupled, so the 7.2V is taken out and only the voice is left" />
    <n-p>
      Saw that there wasn't anybody downstairs through the camera (just in case) and talked moderately loud - to have a maximum reference signal amplitude.
    </n-p>
    <n-p>Now all that's left is pressing the unlock button. We can see below that there's a 2.8V DC voltage.</n-p>
    <ScopeViewer :views="audioUnlock" :volts="dcVolts" />
    <n-p>After writing down all the values I obtained, I went through the final pin.</n-p>

    <n-p class="squid-semi-title">Local Apartment Doorbell</n-p>
    <n-ul>
      <n-li>Pin 20 - Call Input (from the Apartment Door): <span class="squid-text-alt">5.4V, 625 Hz square wave</span></n-li>
    </n-ul>
    <n-p>
      If somebody saw me I must have looked a little crazy going out of my house, ringing and going inside again (some 4 or 5 times in a row ahah).
      But luckily no one did.
    </n-p>
    <n-p>This signal is similar to the one coming from the apartment's lobby button. It just differs in its amplitude - see below.</n-p>
    <ScopeViewer :views="callDoor" description="the gap in the first pulse is where the scope's label covered the trace" />
    <n-p>
      It has a peak of 8V and about the same frequency as the other one. This signal was one of the first I measured, hence the lack of more detail -
      at least a frequency measurement would be good, I was still getting used to the oscilloscope.
    </n-p>
    <ScopeViewer
      :views="callDoorFirst"
      description="first time I captured this signal - the volts-per-div confuse me but the mean voltage checks out with the previous capture"
    />
    <n-p>Since I couldn't find a pendrive anywhere at my house, all these captures were stored on a friend's PSP I'm fixing.</n-p>
    <LazyImage src="dumb-le-door-logs/images/build_log_1/psp.jpg" description="the PSP in USB mode, standing in for a pendrive" />
    <n-p>In hindsight I shouldn't have gone with the colored stickers.</n-p>

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><router-link :to="{ name: 'dumb-le-door' }"><n-a>[Dumbledoor]</n-a></router-link></n-li>
      <n-li><n-a href="https://hackaday.io/project/203886-dumbledoor" target="_blank" rel="noopener noreferrer">[Hackaday]</n-a></n-li>
      <n-li><n-a href="https://github.com/arcticlula/dumbledoor" target="_blank" rel="noopener noreferrer">[GitHub Repository]</n-a></n-li>
    </n-ul>
  </LogTemplate>
</template>

<script setup lang="ts">
import LogTemplate from '../../components/LogTemplate.vue';
import LazyImage from '../../components/LazyImage.vue';
import ScopeViewer from '../../components/ScopeViewer.vue';
import { IScopeView } from '../../models/scope';

// every figure is a single capture, named after the pin the probe was on
const capture = (id: string, pin: string): IScopeView[] => [
  { key: id, label: id, captures: [`dumb-le-door-logs/scope/build_log_1/${id}.json`], channels: { CH1: pin } },
];

const callLobby = capture('pin7-call', 'Pin 7');
const callLobbyZoom = capture('pin7-call-cursors', 'Pin 7');
const audioIdle = capture('pin9-idle', 'Pin 9');
const audioTalk = capture('pin9-talk', 'Pin 9');
const audioVoice = capture('pin9-voice-ac', 'Pin 9');
const audioUnlock = capture('pin9-unlock', 'Pin 9');
const callDoor = capture('pin20-doorbell', 'Pin 20');
const callDoorFirst = capture('pin20-doorbell-first', 'Pin 20');

// pin 9's three DC levels on one scale, so the drop from idle to unlock shows
const dcVolts: [number, number] = [0, 16];
</script>

<style scoped lang="sass">
</style>
