<template>
  <ProjectTemplate id="ps2-multitap" :media="media" :models="models">
    <n-p class="squid-semi-title">The Story</n-p>
    <n-p>
      I had this thought when I was a kid that I could emulate a controller, even bought some DS2 controller extension cables so 
      I could expose and capture the controller's signals. The thing is that, at the time, I didn't have enough knowledge, 
      both software and hardware wise to implement a working prototype so I just captured and decoded some SPI frames with a logic analyzer and mostly called it a day.
      Fast-Forward to the present and you have <n-a href="https://github.com/darthcloud/BlueRetro" target="_blank">BlueRetro</n-a> and many other open source solutions - but they still don't cover all of my requisites. 
      With BlueRetro you can currently emulate a multitap device, but just on the PS1 - the PS1 shares its controller and memory cards signals which means we 
      can capture and respond to most packets just by simply being connected to the controller port. The same is not verified on the PS2 where each controller and 
      memory card port has separate signals - also there are other major differences you can observe in the following table:
    </n-p>
    <div class="protocol-table">
      <n-table size="small" :single-line="false">
        <thead>
          <tr>
            <th></th>
            <th>PS1</th>
            <th>PS2</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="feature">Select lines</td>
            <td data-label="PS1">One per port, shared by the pad and the card - the first byte (0x01 or 0x81) says who's being talked to</td>
            <td data-label="PS2">The pad and the card each get their own select line</td>
          </tr>
          <tr>
            <td class="feature">Picking a multitap slot</td>
            <td data-label="PS1">Pads are read all at once in one big poll (0x42 with 0x01 in the 3rd byte), cards by first byte 0x81 to 0x84</td>
            <td data-label="PS2">0x21 commands on the card select pick slot A to D, then plain pad or card packets follow</td>
          </tr>
          <tr>
            <td class="feature">Pad replies</td>
            <td data-label="PS1">Fixed 8 bytes per slot, padded with 0xFF, all four in a single 34 byte reply</td>
            <td data-label="PS2">One packet per slot, each with its own length - up to 18 bytes with DS2 pressure buttons, plus the 0x40 to 0x4F config commands</td>
          </tr>
          <tr>
            <td class="feature">Speed</td>
            <td data-label="PS1">250 kHz for both the pads and the cards</td>
            <td data-label="PS2">Up to 500 kHz for the pads, 2 - 25 MHz for the cards</td>
          </tr>
        </tbody>
      </n-table>
    </div>
    <div class="multitap-photos">
      <LazyImage src="ps2-multitap/images/ps1-multitap-scph-1070.jpg" :height="240"
        description="PS1 multitap (SCPH-1070) - a single controller plug, each slot takes a pad and a card on the same lines." />
      <LazyImage src="ps2-multitap/images/ps2-multitap-scph-10090.jpg" :height="240"
        description="PS2 multitap (SCPH-10090) - the plug goes both into the controller port and the memory card port." />
    </div>
    <n-p>
      This comparison table + the multitap pics tell us two things:
    </n-p>
    <n-ul>
      <n-li>For the PS1 the controller port alone would be enough to reach both devices of that port - controller + memory card running at 250kHz.</n-li>
      <n-li>For the PS2 all ports are physically separated and a multitap needs both controller and memory card port - controller at 500kHz and memory card in the MHz range.</n-li>
    </n-ul>
    <n-p>
      Any device we make would then require something that connects to both ports akin to the ps2 multitap - also since the memory card can be handled at >= 10MHz we can't
      (just) use the ESP32 for this purpose - its SPI slave is
      <n-a href="https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/spi_slave.html#sclk-frequency-requirements" target="_blank">designed for up to 10MHz</n-a>.
      Enter the <n-a href="https://github.com/sd2psXtd/firmware" target="_blank">sd2psx</n-a>, it's an open source RP2040 based device that serves as an
      MMCE (Multipurpose Memory Card Emulator) so it can be used as both memory card and a game/homebrew loader.
      What it can also do is respond to the ps2 multitap requests that come from the ps2 itself - this works mostly because of the
      <n-a href="https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf" target="_blank">PIO</n-a> (programmable I/O, chapter 3 of the datasheet) interface in the RP2040.
    </n-p>
    <n-p>
      Since I have both a blueretro and a sd2psx I decided to create a <router-link :to="{ name: 'logs', hash: '#log-ps2-multitap-poc' }"><n-a>proof of concept</n-a></router-link> where I can "interconnect"
      both and try to emulate a multitap - see the <Abbr title="proof of concept">PoC</Abbr> log for more details.
    </n-p>
    <n-p class="squid-semi-title">How does it work?</n-p>
    <n-p>
      In a PS2 multitap the console picks the multitap slot (A to D) through the <span class="squid-text-alt">memory card</span> select
      of the port, not the controller one. The sd2psx sits in the memory card port, so it can answer the console as a multitap and still be the memory card,
      while the BlueRetro receiver in the controller port answers for the 4 pads behind it.
    </n-p>
    <n-p>
      With the PoC working I decided to start designing the PCB board with an ESP32 - running my BlueRetro fork on both controller ports - and a RP2040
      - running my sd2psXtd fork on both memory card ports. This time they're actually wired together - 4 slot lines, two per port (00 is slot A, 01 is B, 10 is C and 11 is D) that tell us which pad is currently being polled,
      and a UART link so they can talk. In this board we also have 4 current sensors for wired controller and memory card detection - so we can hot plug a controller or 
      memory card and disable the virtual one internally. The microSD and the pads for a little OLED live on a second board behind the front vent, hooked up through a 12 pin FFC.
    </n-p>
    <n-p>
      The main board sits on the underside of the PS2 motherboard, right above the pins of the controller and memory card ports - the pin positions came out of the vector drawings present on the SCPH-7000X service manual.
      The slim had a LOT of motherboard revisions though, so the outline and cut-outs were checked against 16 of them (GH-032 to GH-072) - a good use for AI - to make sure it clears whatever is under it.
      It ended up being a 6 layer board, with a GND plane on In2, a 3.3V plane on In4 and the signals on the other four - the first video in the gallery goes through all of them.
    </n-p>

    <n-p class="squid-semi-title">Key Features</n-p>
    <n-ul>
      <n-li>Up to 8 Players theoretically: <span class="squid-text-alt">a multitap on each port, with 4 bluetooth pads behind each one - bluetooth classic only allows up to 7 devices connected though.</span></n-li>
      <n-li>Per Game Setup: <span class="squid-text-alt">the RP2040 catches the game ID as it boots and looks it up in a list on the microSD - multitap on port 1, port 2, both or none, and which port the memory card goes on.
        The starter lists were drafted from online game lists and player counts
        <router-link :to="{ hash: '#ref-1' }"><n-a>[1]</n-a></router-link> <router-link :to="{ hash: '#ref-2' }"><n-a>[2]</n-a></router-link> <router-link :to="{ hash: '#ref-3' }"><n-a>[3]</n-a></router-link> -
        MobyGames also has a list of multitap games <router-link :to="{ hash: '#ref-4' }"><n-a>[4]</n-a></router-link>.</span></n-li>
      <n-li>Wired Pads Still Work: <span class="squid-text-alt">current sense detectors on both ports - plug a wired pad in and that port is handed over to it, the bluetooth pads move to the free port.</span></n-li>
      <n-li>Real Cards Too: <span class="squid-text-alt">same thing on the memory card ports - a real memory card turns the multitap off on its port and the virtual card moves to the other port.</span></n-li>
      <n-li>Remote Power On/Off: <span class="squid-text-alt">the slim has a single line for power and reset, so a paired pad turns the console on and shortcuts can reset it or put it in standby.</span></n-li>
      <n-li>Controller Shortcuts: <span class="squid-text-alt">to swap between the boot card and the game's card, <Abbr title="in-game reset">IGR</Abbr> and to toggle between controller modes.</span></n-li>
      <n-li>Updates Without Opening the PS2: <span class="squid-text-alt">the ESP32 updates over bluetooth from the web config, the RP2040 either from the microSD or from the web config through the ESP32.</span></n-li>
      <n-li>Status Screen: <span class="squid-text-alt">game name, card and slot, and both ports' pads with their battery level on a 0.91in OLED.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">The Status Screen</n-p>
    <n-p>
      I built the screen's code on my Mac while waiting for the boards to try out the layouts, so these are the firmware's own frames. 
      Shapes that are Outlines are what the board emulates (the virtual card, the bluetooth pads),
      Filled shapes are the real thing plugged into the front (a real card, a wired pad).
    </n-p>
    <div class="oled-grid">
      <LazyImage v-for="screen in oledScreens" :key="screen.src" :src="screen.src" :alt="screen.alt" />
    </div>

    <n-p class="squid-semi-title">Tech Stack</n-p>
    <n-ul>
      <n-li>Bluetooth &amp; Controller Ports: <span class="squid-text-alt">ESP32-MINI-1U running a BlueRetro fork</span></n-li>
      <n-li>Memory Cards &amp; Multitap: <span class="squid-text-alt">RP2040 + W25Q128 16MB flash + APS6404L 8MB PSRAM running an sd2psXtd fork, with the second card bus on the PIO too</span></n-li>
      <n-li>Port &amp; Card Detection: <span class="squid-text-alt">2x INA2180 current sense amplifiers</span></n-li>
      <n-li>Power: <span class="squid-text-alt">AP63203 buck converter from the console's 8.5V standby rail</span></n-li>
      <n-li>Main PCB: <span class="squid-text-alt">1mm thick with 6 layers, 1 GND and 3.3V Pour</span></n-li>
      <n-li>Vent PCB: <span class="squid-text-alt">microSD, OLED pads and two status LEDs, on a 12 pin 0.5mm FFC</span></n-li>
      <n-li>Web Config: <span class="squid-text-alt">a rewrite of BlueRetroWebCfg that works over Web Bluetooth <router-link :to="{ hash: '#ref-5' }"><n-a>[5]</n-a></router-link></span></n-li>
      <n-li>Programming: <span class="squid-text-alt">C/C++ (ESP-IDF and Pico SDK)</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Challenges &amp; Lessons Learned</n-p>
    <n-p>
      Guessing the multitap slot from poll timing might work well with most games, but games that read the pads their own way can mix up the players -
      the slot lines on the board take the guessing out - didn't actually test it enough to say for sure. 
      Wired pads and memory cards seem to work well with current sensing, ended up not using the current mirrors I saw in some designs since it introduced 
      too big of a voltage drop to be reliable - changed memory cards current sense resistors from 10ohm to 1ohm: when testing plugging in a card overloaded the readings;
      this way an external sd2psx can also be used (voltage drops 0.1V per 100mA). 
      I swapped the ESP32-WROOM module for an ESP32-MINI: the latter module has two more GPIO pins broken out but I was using the former module symbol with those pins hidden -
      could use those for sensing the console's reset button and for a buzzer in a next revision.
    </n-p>

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><router-link :to="{ name: 'logs', hash: '#log-ps2-multitap-poc' }"><n-a>[Proof of Concept Log]</n-a></router-link></n-li>
      <n-li><n-a href="https://github.com/arcticlula/BlueRetro-PS2-Multitap" target="_blank">[BlueRetro Fork]</n-a></n-li>
      <n-li><n-a href="https://github.com/arcticlula/sd2psXtd-PS2-Multitap" target="_blank">[sd2psXtd Fork]</n-a></n-li>
      <n-li><n-a href="ps2-multitap/schematics/main-board-schematic.pdf" target="_blank">[Main Board Schematic]</n-a></n-li>
      <n-li><n-a href="ps2-multitap/schematics/vent-board-schematic.pdf" target="_blank">[Vent Board Schematic]</n-a></n-li>
    </n-ul>

    <template #references>
      <n-p class="squid-semi-title">References</n-p>
      <div id="ref-1" class="reference">
        <span>[1]</span>
        <span>Wikipedia, <n-a href="https://en.wikipedia.org/wiki/PlayStation_Multitap" target="_blank">PlayStation Multitap</n-a></span>
      </div>
      <div id="ref-2" class="reference">
        <span>[2]</span>
        <span>PSX Data Center, <n-a href="https://psxdatacenter.com/" target="_blank">psxdatacenter.com</n-a></span>
      </div>
      <div id="ref-3" class="reference">
        <span>[3]</span>
        <span>Tom-Bruise, <n-a href="https://github.com/Tom-Bruise/PS2-OPL-CFG-Database" target="_blank">PS2 OPL CFG Database</n-a></span>
      </div>
      <div id="ref-4" class="reference">
        <span>[4]</span>
        <span>MobyGames, <n-a href="https://www.mobygames.com/attributes/attribute/135/" target="_blank">Additional Hardware Supported: Multitap</n-a></span>
      </div>
      <div id="ref-5" class="reference">
        <span>[5]</span>
        <div>
          MultiTappy web config, my rewrite of darthcloud's <n-a href="https://github.com/darthcloud/BlueRetroWebCfg" target="_blank">BlueRetroWebCfg</n-a> (not published yet).
          On top of the controller mapping, presets and ESP32 updates it now has:
          <n-ul class="reference-list">
            <n-li>PS3 pad pairing: writes BlueRetro's address into a DualShock 3 over USB, with WebHID</n-li>
            <n-li>DS4 and DualSense light bars: possible to define each player's colour by default and per game</n-li>
            <n-li>Game list: multitap on/off per port, card slot selection and each player's light bar colour per game, grouped with all of a game's regional IDs, and applied at once to the game that's running</n-li>
            <n-li>Live pads: each player's controller, battery, buttons and sticks, and a DualShock 2 drawing of what the board reads</n-li>
            <n-li>Save manager: you can see the PS2 and PS1 cards saves on the microSD, complete with animated 3D icons like in the PS2's browser - also can download/import .psu/.mcs, copy across cards and delete</n-li>
            <n-li>Card manager: add new cards and channels, rename channel names, backups/restore cards on the microSD</n-li>
            <n-li>RP2040 OTA updates via the ESP32</n-li>
            <n-li>A demo mode with a simulated board and microSD</n-li>
          </n-ul>
        </div>
      </div>
    </template>
  </ProjectTemplate>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import ProjectTemplate from '../../components/ProjectTemplate.vue';
import LazyImage from '../../components/LazyImage.vue';
import Abbr from '../../components/Abbr.vue';
import { IMedia, ICascadeCategory } from '../../models/media';

const media = ref<IMedia[]>([
  { type: 'image', src: 'ps2-multitap/images/PXL_20261122_052457285.jpg', description: "close up of the board soldered to the PS2 controller port" },
  { type: 'video', src: 'ps2-multitap/videos/main-board-layers.mp4', description: "my first 6 layer board! - layer by layer - parts, mask and all the layers" },
  { type: 'image', src: 'ps2-multitap/images/PXL_20261022_152716751.jpg', description: "the PoC - implemented the multitap protocol in each device, the header shows how many times per second each slot is read" },
  { type: 'image', src: 'ps2-multitap/images/ports-removed-front-back.jpg', description: "done messed up so had to desolder the whole connector, also cut both controller & memory card power traces - don't do this and just buy a desoldering pump" },
  { type: 'image', src: 'ps2-multitap/images/PXL_20261122_052439125.jpg', description: "the board soldered to the PS2 - USB to RP2040 and UART to the ESP32 to program/debug" },
  { type: 'video', src: 'ps2-multitap/videos/PXL_20261124_175645972.mp4', description: "after adding the sd card to the build - first time I managed to emulate the memory card!" },
  { type: 'image', src: 'ps2-multitap/images/PXL_20261129_190343358.jpg', description: "had a leftover kit for the PS2 SCPH-7000X HDD mod so I decided to also add it to the build to test against games being loaded on the board itself" },
  { type: 'image', src: 'ps2-multitap/images/flex-before-after-resin.jpg', description: "the HDD kit's flex soldered to the motherboard - the resin was just a precaution and to tie down the patch cable after I did a no-no" },
  { type: 'image', src: 'ps2-multitap/images/PXL_20261129_194514872.jpg', description: "the full test bench - the Multi-Tappy on the slim's motherboard with the sd card board with the sd card + OLED on, and a drive hooked up over SATA" },
  { type: 'image', src: 'ps2-multitap/images/pcbs/vent-board-front.png', description: "vent board - microSD, OLED pads and the FFC to the main board" },
]);

// rendered by the firmware's oled_sim (sim site + site.py): stills are PNG, animations mp4 with an animated AVIF
const oledScreens = [
  { src: 'ps2-multitap/images/oled/power-on.png', alt: "power on - the boot card in slot 1 and one bluetooth pad" },
  { src: 'ps2-multitap/videos/oled/card-loading.mp4', alt: "a game boots and its own card loads - the name types itself in with the progress" },
  { src: 'ps2-multitap/images/oled/multitap-port-1.png', alt: "TimeSplitters 2 - a multitap on port 1 with four bluetooth pads" },
  { src: 'ps2-multitap/images/oled/multitap-port-2.png', alt: "FIFA Street 2 - a wired pad on port 1 and three bluetooth pads on the port 2 multitap" },
  { src: 'ps2-multitap/videos/oled/eight-players.mp4', alt: "a multitap on each port for up to 8 players, a card shared through Game2Folder.ini - long names scroll" },
  { src: 'ps2-multitap/videos/oled/card-saving.mp4', alt: "a save - the spinner takes the virtual card's place while it's written, a real card sits in slot 2" },
  { src: 'ps2-multitap/images/oled/real-cards.png', alt: "real cards in both slots so no virtual card, and a wired pad on port 2" },
  { src: 'ps2-multitap/images/oled/no-sd-card.png', alt: "no microSD - the multitap comes from BlueRetro's saved setting" },
];

const models = ref<ICascadeCategory[]>([
  {
    key: 'ps2mt-pcb',
    label: 'PCB',
    children: [
      {
        key: 'ps2mt-pcb-main-board',
        label: 'Main Board',
        // mostly from above, port pins nearest - the long flat L is a sliver from the default corner
        view: { x: 0, y: -0.7, z: 1 },
        children: [
          {
            key: 'ps2mt-pcb-main-board-v1.0', label: '1.0',
            src: 'ps2-multitap/models/pcb/main-board-v1.0.glb',
            bareSrc: 'ps2-multitap/models/pcb/main-board-v1.0-bare.glb'
          }
        ]
      },
      {
        key: 'ps2mt-pcb-vent-board',
        label: 'Vent Board',
        view: { x: 0, y: -0.7, z: 1 },
        children: [
          {
            key: 'ps2mt-pcb-vent-board-v1.0', label: '1.0',
            src: 'ps2-multitap/models/pcb/vent-board-v1.0.glb',
            bareSrc: 'ps2-multitap/models/pcb/vent-board-v1.0-bare.glb'
          }
        ]
      }
    ]
  }
]);
</script>

<style scoped lang="sass">
.reference
  display: flex
  gap: 8px
  margin-bottom: 8px
  text-align: left

  .reference-list
    margin: 4px 0 0

.oled-grid
  display: grid
  grid-template-columns: repeat(4, 1fr)
  gap: 12px
  margin: 16px 0 32px

  > .lazy-image
    margin: 0

    :deep(img), :deep(video)
      border-radius: 6px

.protocol-table
  margin: 4px 0 16px

  .feature
    white-space: nowrap

.multitap-photos
  display: flex
  gap: 24px
  margin-bottom: 8px

  > *
    flex: 1
    min-width: 0

// stacks each row: the feature as a heading, then labelled PS1 and PS2 lines
@media (max-width: 800px)
  .oled-grid
    grid-template-columns: 1fr 1fr
    gap: 8px

  .multitap-photos
    flex-direction: column
    gap: 0

    // the figures' own 24px margins would otherwise stack into 48px
    > * + *
      margin-top: 0

  .protocol-table
    thead
      display: none

    tr, td
      display: block

    tr:not(:last-child)
      border-bottom: 1px solid var(--n-border-color)

    td
      border: none !important
      padding: 2px 12px

    .feature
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
