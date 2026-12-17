<template>
  <LogTemplate id="netscore-v3-assembly">
    <n-p class="squid-semi-title">Were we go again!</n-p>
    <n-p>
       This time I decided to order the <router-link :to="{ name: 'netscore-v3' }"><n-a>Netscore V3</n-a></router-link> boards partially pre-assembled, mostly because of the new 0.5mm pitch connectors and 
      partially because i don't want to assemble the boards from scratch - too many, small, and different valued components plus the QFN packages.
    </n-p>
    <n-p class="squid-semi-title">Before The Boards Arrived</n-p>
    <n-p>
      While I waited for the boards to arrive, I started modeling the enclosure in Onshape. 
      One of the first things I've tried to change from the previous versions was to lower the main board so the top height can be reduced and the whole device becomes smaller.
    </n-p>
    <LazyImage src="netscore-logs/images/v3_build_log/S2026-09-24012912.jpg" description="possible now due to the flexibility of the fpc connectors" />
    <n-p>
      The problem was that at least one electrolytic cap is too near the edge and makes it difficult to line up with one of the display holes.
    </n-p>
    <LazyModelViewer
      :models="mainBoardInBody"
      description="the electrolytic cap colision is highlighted in red - use the mouse to move around and two fingers to zoom in and out "
    />
    <n-p>
      Also while double checking everything in the schematic I discovered a schematic mistake that was in V2 too (funnily enough correct on V1). 
      Q3, the transistor that is supposed to let the battery feed the VCC rail when USB isn't plugged in, has it's drain and source swapped, which means 
      the body diode points the wrong way. What happens is that when USB is plugged in, the 5V goes through the body diode and directly to the battery, shorting with the charger's output. 
    </n-p>

    <LazyImage src="netscore-logs/images/v3_build_log/S2026-09-24020718.jpg" description="the P-Mosfet is off with 5V at the gate but conducts through the body diode" />

    <n-p class="squid-semi-title">The Boards Arrive</n-p>
    <n-p>
      The first thing I did before soldering anything was to connect the flat cable between the two boards and test continuity with the multimeter - everything ok with the routing, phew.
      If it was reversed it would be a big problem since there aren't twisted FPC connectors that could save me.
    </n-p>

    <n-p> Now on to the last problem I described previously - the P-Mosfet being in backwards. It was already soldered so I removed it, flipped it and rotated in a way the pins line up close to the correct pads.</n-p>
    <LazyImage src="netscore-logs/images/v3_build_log/PXL_20260911_161717390.MP.jpg" description="Q3 flipped and rotated onto its pads, notice also D5 pads are too small - one more correction for v3.1" />
    <n-p> Unfortunately it's very easy to miss since everything just works with it backwards.</n-p>

    <n-p class="squid-semi-title">The Jigs</n-p>
    <n-p>
      The digits were always a problem to line up so i decided to generate a Jig to help with the soldering process and reliability - the parts being surface mount make them prone to move while soldering.
    </n-p>
    <LazyModelViewer
      :models="displayBoardJig"
      explode
      description="the 7 segment jig sitting on the display board - press the button above to lift the jig"
    />
    <n-p>
      The second jig is a holding jig, once the board is partially assembled it stops sitting flat. Now the board is stable and can be flipped.
    </n-p>
    <LazyImage src="netscore-logs/images/v3_build_log/PXL_20260925_003210407.jpg" description="said jig with my latest 'quick' project, a desk fan to exhaust the solder fumes" />

    <n-p class="squid-semi-title">Noticed Along the Way</n-p>
    <n-p class="squid-ink">Main Board</n-p>
    <n-ul>
      <n-li>Battery Charger LED placement: <span class="squid-text-alt">Moved LED to it's resistor footprint so it is symetric to the other LED around the USB Port - becomes easier to design the enclosure. </span></n-li>
      <n-li>Misaligned center hole: <span class="squid-text-alt">One of the center holes is off by 0.1mm.</span></n-li>
      <n-li>D5 pad too small: <span class="squid-text-alt">the PMEG2020EJ between VBUS and VCC - the one diode on the board that isn't a BAT20J and unfortunatelly the one that carries the most current.</span></n-li>
      <n-li>RTC: <span class="squid-text-alt"> I2C Pullups and VCC Cap should be connected to LDO_CTRL and not LDO - LDO_CTRL is the firmware togglable LDO Rail.</span></n-li> 
      <n-li>RTC Clock Out: <span class="squid-text-alt"> Still havent got it to work, conflicting ESP32 S3 revisions regarding the clock input amplitude.</span></n-li> 
    </n-ul>
    <n-p class="squid-ink">Display Board</n-p>
    <n-ul>
      <n-li>BH1750FVI I2C Address Jumper: <span class="squid-text-alt">JP1 pin 3 taps the middle of the R2/C2 network instead of LDO side. Also missing a 100k resistor to ADDR, an easy fix for GND - solder the resistor between the pads - but for VCC you need a resistor plus a patch wire.</span></n-li>
    </n-ul>
    <n-p class="squid-semi-title">Boards Assembled!</n-p>

    <n-p>
      For the main board I had to solder all of the top face components which include the ESP32-S3, the DRV8662 IC and the USB-C Port - the latter two being the worst components to get right the first time.
    </n-p>
    <LazyImage src="netscore-logs/images/v3_build_log/image.jpg" description="assembled main board - top and bottom side, with the flat cable in" />
    <n-p>
      The display board was a bit more direct, just need to solder all the 7 Segment digits and LEDS of the front panel - the tough part being lining them up <span class="squid-text-alt">(jig helped)</span> and making everything square 
      + the light sensor IC having really tiny leads.
    </n-p>    
    <n-p class="squid-semi-title">First Power Up</n-p>
    <n-p>
      With the boards assembled and programmed, the display came up working - except the sets digits; eventually found the short but it took a while. 
    </n-p>
    <n-p>
      The light sensor reads as well, nice!. Everything seems to work so I decided to assemble the enclosure before i delved in the piezo driver, and put it to the test.
    </n-p>

    <n-p class="squid-semi-title">Side B</n-p>
    <n-p>
      When i assembled it, I placed the brass threaded inserts on the back side of the inner structure so i had to use slot B of the main board. 
      Right away it stopped working (showing anything in the display) - actually a software bug that took a while to discover because it didn't manifest
      in V2 and, the hardware didn't change much in that regard besides the connectors themselves, so i didn't look at the software right away.
    </n-p>

    <LazyImage src="netscore-logs/images/v3_build_log/PXL_20260823_080957942.jpg" description="first power up - sorry about the quality, my phone was going through surgery too" />
    <LazyImage src="netscore-logs/images/v3_build_log/PXL_20260908_141808591.jpg" description="assembly - notice the FPC Cable is too big, had ordered a 50mm cable since it is the most common one" />   
    <LazyImage src="netscore-logs/images/v3_build_log/PXL_20260908_154819765.jpg" description="fitting the speaker holders + screwing the external TPU enclosure" />
    <n-p> Decided to go with a 18650 instead of the vape batteries, 3500mAh vs 1000mAh! - problem is that one of the speaker ports is covered so had to get creative and solder the speakers in paralell for now. 
      Both speaker ports are actually in parallel in the board already so it wasn't the end of the world</n-p>
    <LazyImage src="netscore-logs/images/v3_build_log/PXL_20260908_172722881.jpg" description="Curing the UV resin to avoid shorting out the piezos" />
    <n-p>
      <span class="squid-ink">Left to test properly:</span> the audio driver, which is the one part of V3 that is completely new with respect to V2 - the DRV8662 boost
      stage and the sigma-delta feed driving it. Got it to work but it's very clicky, raspy and constantly crashes the TLC5951 controller - the original bug that made me create v3!!
    </n-p>

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><router-link :to="{ name: 'netscore-v3' }"><n-a>[Netscore V3]</n-a></router-link></n-li>
      <n-li><n-a href="https://github.com/arcticlula/Netscore" target="_blank" rel="noopener noreferrer">[GitHub Repository]</n-a></n-li>
      <n-li><n-a href="netscore-v3/schematics/display-board-big-schematic.pdf" target="_blank">[Display Board Schematic]</n-a></n-li>
    </n-ul>
  </LogTemplate>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import LogTemplate from '../../components/LogTemplate.vue';
import LazyModelViewer from '../../components/LazyModelViewer.vue';
import { ICascadeCategory } from '../../models/media';

const mainBoardInBody = ref<ICascadeCategory[]>([
  {
    key: 'ns3-log-assembly',
    label: 'Assembly',
    children: [
      {
        key: 'ns3-log-assembly-v1.0',
        label: 'v1.0',
        // from the +y side, where the highlighted electrolytic sits against the rail
        view: { x: -0.5, y: 1, z: 0.25 },
        children: [
          {
            key: 'ns3-log-main-inner-v1.0',
            label: 'Main Board + Inner Body',
            isGroup: true,
            // the 4mm electrolytic hanging under the board, and the slice of rail it runs into
            highlights: [{ min: { x: -37.5, y: 9.5, z: -5.5 }, max: { x: -33, y: 14, z: -0.05 } }],
            children: [
              { key: 'ns3-log-asm-main-board-v3.0', label: 'Main Board', src: 'netscore-logs/models/v3_build_log/main-board-v3.0.glb',
                scale: 1000, position: { x: -100, y: 100, z: 0.875 }},
              { key: 'ns3-log-asm-inner-body-big-v1.0', label: 'Inner Body Big', src: 'netscore-logs/models/v3_build_log/inner-body-big-v1.0.stl',
                colorHex: '0xFAB601'}
            ]
          }
        ]
      }
    ]
  }
]);

const displayBoardJig = ref<ICascadeCategory[]>([
  {
    key: 'ns3-log-jig',
    label: 'Jig',
    children: [
      {
        key: 'ns3-log-jig-7seg',
        label: '7 Segment Jig',
        view: { x: 0.3, y: -1, z: 1.2 },
        children: [
          {
            key: 'ns3-log-jig-7seg-v1.6',
            label: 'Display Board + Jig',
            isGroup: true,
            children: [
              { key: 'ns3-log-jig-display-board-v3.0', label: 'Display Board', src: 'netscore-common/models/pcb/display-board-big-v3.0-bare.glb',
                scale: 1000, position: { x: -100, y: 100, z: 0.875 }, explodeOffset: { x: 0, y: 0, z: 0 }},
              { key: 'ns3-log-jig-7seg-part-v1.6', label: '7 Segment Jig', src: 'netscore-v3/models/jig/jig-display-board-big-7seg-v1.6.stl',
                colorHex: '0x83BC68', rotation: { x: 180, y: 0, z: 0 }, position: { x: -52.9, y: 21.9, z: 3.75 },
                explodeOffset: { x: 0, y: 0, z: 20 }}
            ]
          }
        ]
      }
    ]
  }
]);
</script>

<style scoped lang="sass">
</style>
