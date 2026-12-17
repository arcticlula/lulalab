<template>
  <LogTemplate id="netscore-v3-power">
    <n-p class="squid-semi-title">Scope Time</n-p>
    <n-p>
      This entry was supposed to be about the piezo driving problems I've been having and the log showing the fixes, but it turned out it was only a 
      symptom of another major issue that this new board revision ended up amplifying - a power delivery one.
      I have been having a major bug since the second version of Netscore, where the screen would go full brightness after the end of a set. 
      The sequence of events leading to the failure is the following: 
      if a game has ended and the set won
        play a jingle and animate the display showing the winner
        send a signal through Wi-Fi (ESP-NOW) to other boards that might be listening
        don't forget this is also listening with Bluetooth for the two remote buttons that are adding to the score
    </n-p>
    <n-p>

      What happens here is that we have a display going to a bigger brightness thus consuming more current - driven by the TLC5951.
      The audio circuit is enabled (DRV8662), it's boost converter starts whirring introducing noise back into the power rails ; 
      it spends current driving the piezos.
      The ESP32-S3 has current spikes when using the Wi-Fi and Bluetooth shared radio.
    </n-p>
    <n-p>
      Basically this was the perfect storm of events that made me realize (first in the previous version) that 
      the power circuit needs extra care so I started with the basics.
      Tried to route all big power traces with the correct values for their track width - even ran the trace width calculator 
      on most to be sure - swapped the power supply bypass diode for a 2A rated one (used to be 1A) and also added a Big 100uF Cap to the 
      LDO output and another big on to the VCC line of the TCL5951  - here lies one of the problems, it should really had been on the 3.3V line.
    </n-p>
    <n-p>
      This bug - screen going into max-brightness after a set win - is the result of the TCL5951 browning out 
      (it means it's supply voltage decays it's allowed minimum) and resetting, at least that's what I thought until this moment. 
      I paused mid-sentence of this last paragragh and went to investigate one aspect of this that bugged me. 
      When USB is connected the VCC is 5V so even with all of those events, I spoke about earlier, happening at the same time this issue 
      should not manifest or at least not as often.
    </n-p>
      
      <n-p>  
        I went out to investigate what else it could be and found a routing mistake on my part - that started with V2 and the change from the TCL5940 to the TCL5951.


      Time to see what the battery and the power rails of the <router-link :to="{ name: 'netscore-v3' }"><n-a>Netscore V3</n-a></router-link> are actually doing.
      I saved the captures from the scope as screenshots, and since they're BMPs the traces can be pulled back out of the pixels -
      so instead of screenshots, here they are as data you can zoom around in and read the voltages from.
    </n-p>
    <n-p>
      Every capture triggers on CH2 rising, so t = 0 is the moment CH2 comes up. Where I zoomed in on the scope after stopping it, the zoomed-in
      capture is layered on top as a shaded band - zoom into it for the finer detail.
    </n-p>

    <n-p class="squid-ink">VCC_CTRL</n-p>
    <ScopeViewer :views="vccCtrl" description="the shaded band is the same capture at 4 ms/div - zoom in on it for the detail" />

    <n-p class="squid-ink">3.3V</n-p>
    <ScopeViewer :views="rail3v3" description="the two channels sit on top of each other once CH2 is up - toggle one off to see the other" />

    <n-p class="squid-ink">B+ to B-</n-p>
    <ScopeViewer :views="batteryTerminals" description="two separate runs of the same measurement" />

    <n-p class="squid-ink">B+ to GND</n-p>
    <ScopeViewer :views="batteryToGround" description="the shaded band is the same capture at 8 ms/div - the gap right after t = 0 is where the scope's trigger label covered CH1" />

    <n-p class="squid-ink">Straight at the Battery</n-p>
    <ScopeViewer :views="batteryDirect" />

    <n-p>
      Before the trigger CH1 sits between 3.8 and 4.1V on everything but the 3.3V rail. Once CH2 comes up, straight at the battery it stays there,
      across B+/B- it dips to 3.52V, from B+ to GND down to 3.28V and on VCC_CTRL all the way down to 3.04V.
    </n-p>

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><router-link :to="{ name: 'netscore-v3' }"><n-a>[Netscore V3]</n-a></router-link></n-li>
      <n-li><router-link :to="{ name: 'logs', hash: '#log-netscore-v3-assembly' }"><n-a>[Build Log #1]</n-a></router-link></n-li>
      <n-li><n-a href="https://github.com/arcticlula/Netscore" target="_blank" rel="noopener noreferrer">[GitHub Repository]</n-a></n-li>
    </n-ul>
  </LogTemplate>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import LogTemplate from '../../components/LogTemplate.vue';
import ScopeViewer from '../../components/ScopeViewer.vue';
import { IScopeView } from '../../models/scope';

const scope = (id: string) => `netscore-logs/scope/v3_build_log_2/${id}.json`;

const vccCtrl = ref<IScopeView[]>([
  { key: 'power-up', label: 'Power up', captures: [scope('vcc-ctrl-126-1'), scope('vcc-ctrl-126-2')] },
  { key: 'later', label: '200 ms in', captures: [scope('vcc-ctrl-127-1')] },
]);

const rail3v3 = ref<IScopeView[]>([
  { key: 'power-up', label: 'Power up', captures: [scope('3v3-127-3')] },
  { key: 'later', label: '54 ms in', captures: [scope('3v3-127-2')] },
]);

const batteryTerminals = ref<IScopeView[]>([
  { key: 'run-1', label: 'Run 1', captures: [scope('bplus-bminus-129-1')] },
  { key: 'run-2', label: 'Run 2', captures: [scope('bplus-bminus-129-2')] },
]);

const batteryToGround = ref<IScopeView[]>([
  { key: 'power-up', label: 'Power up', captures: [scope('bplus-gnd-128-1'), scope('bplus-gnd-128-2')] },
]);

// bat-direct-130-2 is this same screen with CH2 turned off
const batteryDirect = ref<IScopeView[]>([
  { key: 'power-up', label: 'Power up', captures: [scope('bat-direct-130-1')] },
]);
</script>

<style scoped lang="sass">
</style>
