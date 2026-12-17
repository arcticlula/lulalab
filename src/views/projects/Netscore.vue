<template>
  <ProjectTemplate id="netscore" :media="media" :models="models">
    <n-p class="squid-semi-title">The Story</n-p>
    <n-p>
      Netscore is a scoreboard system designed to track game scores in real time using one or more Bluetooth buttons. 
      Each button can be assigned to increase the home or away score, making it easy for players/anyone to update the display wirelessly. 
      The system runs on an ESP32-S2 and drives 3 pairs of multiplexed 7-segment displays, showing both points and sets. 
      To ensure the score is visible from both sides of the court, the displays are mirrored on a back-to-back board.
    </n-p>
    <n-p>
      Originally, the plan was to increment the score directly on the device itself - it's mounted on the net, so anyone nearby could press a button to update it. 
      After some feedback from my friends, it became clear that external BLE buttons would be a better approach. 
    </n-p>
    <n-p>
      That's where I hit a snag: the ESP32-S2 lacks native Bluetooth. 
      Instead of starting over right away, I added a separate ESP32 to act as a "Bluetooth hub." This ESP32 handles all Bluetooth input and forwards events to the ESP32-S2 controller via ESP-NOW -
      a proprietary peer-to-peer communication protocol. Some of the structural ideas were inherited from <router-link :to="{ name: 'goalie-rotation-timer' }"><n-a>Goalie Rotation Timer</n-a></router-link>, 
      and I plan to merge both concepts - scoring and timed rotations, for football - in a future version.
    </n-p>
    
    <n-p class="squid-semi-title">Scoreboard Simulation</n-p>
    <n-p>Press the buttons in the remotes to navigate and hold to enter the menus.</n-p>
    <LazyIframe src="netscore/component/index.html" class="netscore-iframe" scrolling="no" fit-content />
    
    <n-p class="squid-semi-title">Key Features</n-p>
    <n-ul>
      <n-li>Real-time score updates via cheap off-the-shelf BLE buttons (HID over GATT) - AB Shutter camera remotes (1 and 2 button models) and iTAG keyfinders, more than one can be paired at a time.</n-li>
      <n-li>Displays both points and sets for home and away teams.</n-li>
      <n-li>Six multiplexed 7-segment displays controlled by a TLC5940 constant-current driver.</n-li>
      <n-li>Unique dual-MCU architecture communicating via ESP-NOW.</n-li>
    </n-ul>
    <n-p class="squid-semi-title">Tech Stack</n-p>
    <n-ul>
      <n-li>Controller: <span class="squid-text-alt">ESP32-S2-WROVER-I</span></n-li>
      <n-li>Bluetooth Hub: <span class="squid-text-alt">ESP32</span></n-li>
      <n-li>Wireless Protocols: <span class="squid-text-alt">ESP-NOW, BLE</span></n-li>
      <n-li>Display Drivers: <span class="squid-text-alt">TLC5940 Constant-Current LED Driver + 3 MOSFETs (for multiplexing the 7-segment displays) </span></n-li>
      <n-li>Sound: <span class="squid-text-alt">Passive Buzzer, driven directly from a GPIO through a small FET</span></n-li>
      <n-li>Power: <span class="squid-text-alt">1S Li-ion, TP4056 charger + FS312MH protection + AP2112K-3.3 LDO</span></n-li>
      <n-li>Ambient Light: <span class="squid-text-alt">BH1750FVI for automatic brightness - designed in, but never actually soldered: it ended up somewhere on the board where it couldn't measure anything useful</span></n-li>
      <n-li>Programming: <span class="squid-text-alt">C/C++ (ESP-IDF)</span></n-li>
    </n-ul>
    <n-p class="squid-semi-title">Challenges & Lessons Learned</n-p>
    <n-p>
      The primary challenge was discovering that my chosen main controller, the ESP32-S2, did not support Bluetooth 
      after the hardware was already designed. This led to a creative workaround: implementing a two-chip solution. 
      This experience was actually a good lesson in adaptability, forcing me to learn and implement
      ESP-NOW as a robust communication bridge between two microcontrollers - which i'm using right now to mirror the display to another board.
      It also demonstrated how to salvage a design by augmenting it rather than starting from scratch.
    </n-p>
    <n-p>
      The bluetooth thing was the headline bug, but this board collected a few more that were only found after assembly. The USB data lines were swapped and needed bodge wires to
      program it at all - and they weren't routed as a differential pair either, that only got done properly from V2 onwards. The battery protection was miswired with BAT- tied
      straight to GND instead of the FS312's sense pin, which quietly defeats the whole protection circuit, and a couple of strapping pins were missing pullups or reused for
      functions that fight the boot mode. The buzzer was far too quiet: a piezo's loudness scales with drive voltage and driving it straight off a 3.3V GPIO gives you nowhere
      near what the element wants, which is something no amount of firmware can fix. And the power button circuit was just plain finnicky - sometimes it turned the MCU on by
      itself, sometimes it wouldn't turn it on at all.
    </n-p>
    <n-p>
      The one that annoyed me most day to day wasn't electrical though. The buttons were soldered onto the edges of the display boards, one on each side, which meant two things:
      you had to take the whole thing apart to get at anything, and you were forced to run both display sides even if you only wanted one, because otherwise half the buttons
      simply weren't there. That's the constraint that pushed the buttons off the device entirely and onto the BLE remotes, and it's why
      <router-link :to="{ name: 'netscore-v2' }"><n-a>V2</n-a></router-link> made a single display panel a valid configuration.
    </n-p>
    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><n-a href="https://github.com/arcticlula/Netscore">[GitHub Repository]</n-a></n-li>
      <n-li><n-a href="https://cad.onshape.com/documents/5af115b264f13c6d19cfb86a/w/78d0cccd4b7bd4c9cd24db7d/e/aa530ea7120c1b1ae398de3b?renderMode=0&uiState=6920aefbc94d45a0ef83195a">[Onshape]</n-a></n-li>
      <n-li><router-link :to="{ name: 'netscore-v2' }"><n-a>[Netscore V2]</n-a></router-link></n-li>
      <n-li><router-link :to="{ name: 'netscore-v3' }"><n-a>[Netscore V3]</n-a></router-link></n-li>
      <n-li><n-a href="netscore/schematics/main-board-schematic.pdf" target="_blank">[Main Board Schematic]</n-a></n-li>
      <n-li><n-a href="netscore/schematics/display-board-schematic.pdf" target="_blank">[Display Board Schematic]</n-a></n-li>
    </n-ul>
  </ProjectTemplate>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import LazyIframe from '../../components/LazyIframe.vue';
import ProjectTemplate from '../../components/ProjectTemplate.vue';
import { netscorePcbModels, netscoreSuctionCupMount } from '../../data/netscore';
import { IMedia, ICascadeCategory } from '../../models/media';

const media = ref<IMedia[]>([
  { type: 'video', src: 'netscore/videos/PXL_20250301_000010858.mp4', description: "first time testing all the boards together + ESP32 Hub" },
  { type: 'video', src: 'netscore/videos/PXL_20241117_223828664.mp4', description: "testing the display board" },
  { type: 'video', src: 'netscore/videos/PXL_20250205_191319538.mp4', description: "showing different modes (volleyball, ping pong, and padel for now)" },
  { type: 'image', src: 'netscore/images/PXL_20241106_210348109.jpg', description: "early build to test the TLC5926 and two multiplexed segments" },
  { type: 'video', src: 'netscore/videos/PXL_20241107_190212057.mp4' },
  { type: 'image', src: 'netscore/images/IMG-20241108-WA0001.jpg' },
  { type: 'image', src: 'netscore/images/PXL_20241114_132224068.jpg' },
  { type: 'image', src: 'netscore/images/PXL_20241114_161855706.jpg' },
  { type: 'image', src: 'netscore/images/PXL_20241222_193515647.jpg', description: "battery assembly" },
  { type: 'image', src: 'netscore/images/PXL_20241226_180411652.jpg', description: "showing display holder's heat fitted threads" },
  { type: 'image', src: 'netscore/images/PXL_20250108_142958239.jpg' },
  { type: 'image', src: 'netscore/images/PXL_20250207_171005662.jpg', description: "that time I couldn't program it via usb-c" },
  { type: 'image', src: 'netscore/images/PXL_20250428_131037974.jpg', description: "trying to make a build with an esp32 before making a new revision" },
  { type: 'video', src: 'netscore/videos/PXL_20250304_154156214.mp4', description: "had to tape it down since TPU likes to peel from the plate" }
]);

  const models = ref<ICascadeCategory[]>([
    {
      key: 'ns-assembly',
      label: 'Assembly',
      children: [
        {
          key: 'ns-assembly-small',
          label: 'Main Unit',
          // the front display faces -Y, so open on that side rather than the back
          view: { x: 0.5, y: -1, z: 0.6 },
          children: [
            {
              key: 'ns-v1.0',
              label: 'v1.0',
              isGroup: true,
              children: [
                { key: 'ns-handle-v1.0', label: 'Handle', src: 'netscore/models/assembly/v1.0/assembly-handle-v1.0.stl', colorHex: '0xf9e1a8', explodeOffset: {x: 0, y: 0, z: 20}},
                { key: 'ns-top-v1.0', label: 'Top', src: 'netscore/models/assembly/v1.0/assembly-top-v1.0.stl', colorHex: '0xff7f00', explodeOffset: {x: 0, y: 0, z: 10}},
                { key: 'ns-button-v1.0', label: 'Button', src: 'netscore/models/assembly/v1.0/assembly-btn-v1.0.stl', colorHex: '0xd6e5bd', explodeOffset: {x: 0, y: 0, z: 15}, defaultHidden: true},
                { key: 'ns-main-board-v1.0', label: 'Main Board', src: 'netscore-common/models/pcb/main-board-v1.0.glb',
                  scale: 1000, position: {x: -100, y: 100, z: -0.8}, explodeOffset: {x: 0, y: 0, z: 6}},
                { key: 'ns-bottom-v1.0', label: 'Bottom', src: 'netscore/models/assembly/v1.0/assembly-bottom-v1.0.stl', colorHex: '0xff7f00', explodeOffset: {x: 0, y: 0, z: -15}},
                { key: 'ns-body-front-v1.0', label: 'Body Front', src: 'netscore/models/assembly/v1.0/assembly-inner-body-front-v1.0.stl', colorHex: '0xbcd8ec', explodeOffset: {x: 0, y: -10, z: 0}},
                { key: 'ns-display-front-v1.0', label: 'Display Front', src: 'netscore-common/models/pcb/display-board-small-v1.1.glb',
                  scale: 1000, rotation: {x: 90, y: 0, z: 0}, position: {x: -100, y: -12.275, z: 76.3}, explodeOffset: {x: 0, y: -20, z: 0}},
                { key: 'ns-body-back-v1.0', label: 'Body Back', src: 'netscore/models/assembly/v1.0/assembly-inner-body-back-v1.0.stl', colorHex: '0xbcd8ec', explodeOffset: {x: 0, y: 10, z: 0}},
                { key: 'ns-display-back-v1.0', label: 'Display Back', src: 'netscore-common/models/pcb/display-board-small-v1.1.glb',
                  scale: 1000, rotation: {x: 90, y: 180, z: 0}, position: {x: 100, y: 12.275, z: 76.3}, explodeOffset: {x: 0, y: 20, z: 0}},
                { key: 'ns-body-union-v1.0', label: 'Body Union', src: 'netscore/models/assembly/v1.0/assembly-inner-body-union-v1.0.stl', colorHex: '0xdcccec', explodeOffset: {x: 0, y: 0, z: -4}},
                { key: 'ns-body-spacer-v1.0', label: 'Spacer', src: 'netscore/models/assembly/v1.0/assembly-inner-body-spacer-v1.0.stl', colorHex: '0xf9e1a8', explodeOffset: {x: 0, y: 0, z: 3}}
              ]
            },
            {
              key: 'ns-v2.0',
              label: 'Padel',
              isGroup: true,
              children: [
                { key: 'ns-top-v1.5', label: 'Top', src: 'netscore/models/assembly/v1.5/assembly-top-v1.5.stl', colorHex: '0xff7f00', explodeOffset: {x: 0, y: 0, z: 20}},
                { key: 'ns-handle-v1.5', label: 'Handle', src: 'netscore/models/assembly/v1.5/assembly-handle-v1.5.stl', colorHex: '0xf9e1a8', explodeOffset: {x: 0, y: 0, z: 20}, defaultHidden: true},
                { key: 'ns-button-v1.5', label: 'Button', src: 'netscore/models/assembly/v1.5/assembly-btn-v1.5.stl', colorHex: '0xd6e5bd', explodeOffset: {x: 0, y: 0, z: 25}, defaultHidden: true},
                { key: 'ns-main-board-v1.5', label: 'Main Board', src: 'netscore-common/models/pcb/main-board-v1.0.glb',
                  scale: 1000, position: {x: -100, y: 100, z: -0.8}, explodeOffset: {x: 0, y: 0, z: 6}},
                { key: 'ns-bottom-v1.5', label: 'Bottom', src: 'netscore/models/assembly/v1.5/assembly-bottom-v1.5.stl', colorHex: '0xff7f00', explodeOffset: {x: 0, y: 0, z: -15}},
                { ...netscoreSuctionCupMount('ns-suction-mount-left-v1.5'), label: 'Suction Cup L.', partGroup: 'Suction Cups', position: {x: -69, y: -38, z: -11}, rotation: {x: -90, y: 0, z: 0}, explodeOffset: {x: 0, y: -15, z: -15}},
                { ...netscoreSuctionCupMount('ns-suction-mount-right-v1.5'), label: 'Suction Cup R.', partGroup: 'Suction Cups', position: {x: 69, y: -38, z: -11}, rotation: {x: -90, y: 0, z: 0}, explodeOffset: {x: 0, y: -15, z: -15}},
                { key: 'ns-body-v1.5', label: 'Body', src: 'netscore/models/assembly/v1.5/assembly-inner-body-v1.5.stl', colorHex: '0xbcd8ec', explodeOffset: {x: 0, y: 0, z: 0}},
                { key: 'ns-display-front-v1.5', label: 'Display Front', src: 'netscore-common/models/pcb/display-board-small-v1.1.glb',
                  scale: 1000, rotation: {x: 90, y: 0, z: 0}, position: {x: -100, y: -12.275, z: 80.3}, explodeOffset: {x: 0, y: -20, z: 0}},
                { key: 'ns-display-back-v1.5', label: 'Display Back', src: 'netscore-common/models/pcb/display-board-small-v1.1.glb',
                  scale: 1000, rotation: {x: 90, y: 180, z: 0}, position: {x: 100, y: 12.275, z: 80.3}, explodeOffset: {x: 0, y: 20, z: 0}},
                { key: 'ns-body-spacer-v1.5', label: 'Spacer', src: 'netscore/models/assembly/v1.5/assembly-inner-body-spacer-v1.5.stl', colorHex: '0xf9e1a8', explodeOffset: {x: 0, y: 0, z: 15}}
              ]
            }
          ]
        },
        {
          key: 'ns-assembly-prototype',
          label: 'Prototype',
          children: [
            {
              key: 'ns-prototype-v0.99',
              label: 'v0.99',
              isGroup: true,
              children: [
                { key: 'ns-handle-v0.99', label: 'Handle', src: 'netscore/models/assembly/prototype/assembly-handle-v0.99.stl', colorHex: '0xf9e1a8', explodeOffset: {x: 0, y: 0, z: 20}},
                { key: 'ns-top-v0.99', label: 'Top', src: 'netscore/models/assembly/prototype/assembly-top-v0.99.stl', colorHex: '0xff7f00', explodeOffset: {x: 0, y: 0, z: 10}},
                { key: 'ns-button-v0.99', label: 'Button', src: 'netscore/models/assembly/prototype/assembly-btn-v0.99.stl', colorHex: '0x00ff00', explodeOffset: {x: 0, y: 0, z: 15}},
                { key: 'ns-middle-v0.99', label: 'Middle', src: 'netscore/models/assembly/prototype/assembly-middle-v0.99.stl', colorHex: '0xff7f00', explodeOffset: {x: 0, y: 0, z: 0}},
                { key: 'ns-bottom-v0.99', label: 'Bottom', src: 'netscore/models/assembly/prototype/assembly-bottom-v0.99.stl', colorHex: '0xff7f00', explodeOffset: {x: 0, y: 0, z: -10}}
              ]
            }
          ]
        }
      ]
    },
    netscorePcbModels(1),
    {
      key: 'ns-inner',
      label: 'Inner Structure',
      children: [
        {
          key: 'ns-inner-struct',
          label: 'Body',
          children: [
            { key: 'ns-inner-struct-v0.1', label: '0.1', src: 'netscore/models/inner/inner-struct-v0.1.stl', colorHex: '0xff7f00'},
            { key: 'ns-inner-struct-v0.2', label: '0.2', src: 'netscore/models/inner/inner-struct-v0.2.stl', colorHex: '0xff7f00'},
            { key: 'ns-inner-struct-v0.5', label: '0.5', src: 'netscore/models/inner/inner-struct-v0.5.stl', colorHex: '0xff7f00'},
            { key: 'ns-inner-struct-v1.0', label: '1.0', src: 'netscore/models/inner/inner-struct-v1.0.stl', colorHex: '0xff7f00'}
          ]
        },
        {
          key: 'ns-inner-union',
          label: 'Body Union',
          children: [
            { key: 'ns-inner-union-v1.0', label: '1.0', src: 'netscore/models/inner/inner-struct-union-v1.0.stl'}
          ]
        }
      ]
    },
    {
      key: 'ns-outer',
      label: 'Outer Shell',
      children: [
        {
          key: 'ns-handle',
          label: 'Handle',
          children: [
            { key: 'ns-handle-v0.5', label: 'v0.5', src: 'netscore/models/outer/outer-handle-v0.5.stl', colorHex: '0xff7f00'},
            { key: 'ns-handle-v1.0', label: 'v1.0', src: 'netscore/models/outer/outer-handle-v1.0.stl', colorHex: '0xff7f00'}
          ]
        },
        {
          key: 'ns-top',
          label: 'Top',
          children: [
            { key: 'ns-top-v0.5', label: 'v0.5', src: 'netscore/models/outer/outer-top-v0.5.stl', colorHex: '0xff7f00'},
            { key: 'ns-top-v0.6', label: 'v0.6', src: 'netscore/models/outer/outer-top-v0.6.stl', colorHex: '0xff7f00'},
            { key: 'ns-top-v1.0', label: 'v1.0', src: 'netscore/models/outer/outer-top-v1.0.stl', colorHex: '0xff7f00'}
          ]
        },
        {
          key: 'ns-button',
          label: 'Button',
          children: [
            { key: 'ns-button-v1.0', label: 'v1.0', src: 'netscore/models/outer/btn-v1.0.stl', colorHex: '0x00ff00'}
          ]
        },
        {
          key: 'ns-middle',
          label: 'Middle',
          children: [
            { key: 'ns-middle-v0.1', label: 'v0.1', src: 'netscore/models/outer/outer-middle-v0.1.stl', colorHex: '0xff7f00'}
          ]
        },
        {
          key: 'ns-bottom',
          label: 'Bottom',
          children: [
            { key: 'ns-bottom-v1.0', label: 'v1.0', src: 'netscore/models/outer/outer-bottom-v1.0.stl', colorHex: '0xff7f00'}
          ]
        },
        {
          key: 'ns-spacer',
          label: 'Spacer',
          children: [
            { key: 'ns-spacer-v0.5', label: 'v0.5', src: 'netscore/models/outer/spacer-v0.5.stl', colorHex: '0x00ff00'}
          ]
        }
      ]
    }
  ]);
</script>

<style scoped lang="sass">
.netscore-iframe
  width: 100%
  // placeholder until the simulator loads and fit-content takes over
  height: 480px
  border: none
  margin-top: 16px


@media (max-width: 768px) 
  .netscore-iframe
    height: 260px
</style>