<template>
  <LogTemplate id="ps2-multitap-poc">
    <n-p>
      I've had a BlueRetro receiver for a while and had some sd2psx boards produced in the meantime. 
      Before designing a whole board for the <router-link :to="{ name: 'ps2-multitap' }"><n-a>PS2 Multi-Tappy</n-a></router-link> I wanted to know if the idea even worked,
      using hardware I already had: a <span class="squid-text-alt">sd2psx</span> rev4 as the memory card and a <span class="squid-text-alt">BlueRetro</span>
      receiver for the bluetooth pads, on my PlayStation 2 Slim. 
      Neither of them "makes" a PS2 multitap alone, so the plan was to make both of them do their part.
    </n-p>
    <div class="device-photos">
      <LazyImage src="ps2-multitap-logs/images/proof_of_concept/sd2psx.jpg" :height="240" alt="a sd2psx in a PS2's memory card port">
        <template #caption>a sd2psx in a PS2's memory card port <router-link :to="{ hash: '#ps2-multitap-poc-ref-1' }"><n-a>[1]</n-a></router-link></template>
      </LazyImage>
      <LazyImage src="ps2-multitap-logs/images/proof_of_concept/blueretro.jpg" :height="240" alt="a BlueRetro PS1/2 receiver in a controller port">
        <template #caption>a BlueRetro PS1/2 receiver in a controller port <router-link :to="{ hash: '#ps2-multitap-poc-ref-2' }"><n-a>[2]</n-a></router-link></template>
      </LazyImage>
    </div>
    <n-p class="squid-semi-title">How a PS2 Multitap Works</n-p>
    <n-p>
      On the PS2 the controller and the memory card of a port each get their own select line, and each device answers to its own first byte - 0x01 for the pad, 0x81 for the card.
      A multitap answers to a third one, <span class="squid-text-alt">0x21</span>, and here lies the issue: it comes in on the <span class="squid-text-alt">memory card</span> 
      instead of the controller port - the console asks how many slots there are and picks which one (A to D) the next pad or card command goes to.
    </n-p>
    <n-p>
      BlueRetro sits in the controller port, so it never sees those commands. The sd2psx sits in the memory card port right above it, so it can -
      the sd2psx pretends to be the multitap (whilst being the memory card in slot A simultaneously), BlueRetro answers the pad polls for slots A to D.
    </n-p>

    <n-p class="squid-semi-title">The sd2psx Side</n-p>
    <n-p>
      The sd2psXtd firmware got a handler for the 0x21 commands: <span class="squid-text-alt">0x12</span> and <span class="squid-text-alt">0x13</span> report 4 pad slots and 4 card slots,
      <span class="squid-text-alt">0x21</span> and <span class="squid-text-alt">0x22</span> select one. Two things weren't obvious:
    </n-p>
    <n-ul>
      <n-li>Every command has to be answered to the last byte: <span class="squid-text-alt">the PS2's SIO2 doesn't flag a device that goes quiet halfway through a command.</span></n-li>
      <n-li>The card has to play dead on slots B to D: <span class="squid-text-alt">while the memory card manager has one of them selected, 0x81 goes unanswered like an empty slot - for at most 100 ms,
        so a manager that never selects anything gets slot A back.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">The BlueRetro Side</n-p>
    <n-p>
      First I stripped my fork down to PS1 and PS2 only. Then I reused the Multitap setting <span class="squid-text-alt">Alt</span>, which turns
      port 1 into a PS2 multitap with bluetooth pads 1 to 4 (port 2 gets pad 5).
    </n-p>
    <n-p>
      <b>I wanted to see if it was possible with no wiring between the two devices</b> - BlueRetro has no idea which slot the sd2psx just selected. 
      But the PS2's pad driver is quite regular: it polls every open slot once per frame, back to back. So a poll that comes more than 3 ms after the previous one starts a new frame and is slot A, 
      and every one after it is the next slot.
      In a future board I reserved 4 lines between the two microcontrollers, two per port: 00 is slot A, 01 is B, 10 is C and 11 is D,
      so the ESP32 always knows which pad is being polled on either multitap.
    </n-p>

    <n-p class="squid-semi-title">Six Test Builds Later</n-p>
    <n-p>
      After some six builds in about a day I've got it working! What helped the most was putting the timing on the sd2psx's OLED: polls per second for each slot,
      multitap probes per second, and the longest gap between two polls of the same frame. Inside a frame the slots come back to back, and the gap after the last one
      is much longer, so anything over 3 ms means the frame is over and the next poll is slot A again (A B C D, gap, repeat). 
    </n-p>
    <n-p>
      After that the diagnostic shrank to one line in the header, <span class="squid-text-alt">MT aa bb cc dd</span>, the polls per second of each slot, and it stayed in for the test build.
      One of the builds also fixed a sneaky problem: the sd2psx stopped the card while it switches cards (normally goes from boot card to the game specific card - gameId) and the multitap stopped answering,
      but a game checks for the multitap right when it starts, which is exactly when Game ID switches the card. Now the multitap keeps answering through the switch.
    </n-p>

    <n-p class="squid-semi-title">It Works!</n-p>
    <n-p>
      I might have gotten it to work earlier but I was testing with FIFA Street 2 - you can only use the multitap in port 2 - so I thought it didn't work at all until I realized that and moved
      both card and receiver to port 2 since a multitap on port 1 does not work even for just one player - this game only works with the first player on port 1 and the first three multitap slots on port 2.
    </n-p>
    <LazyImage src="ps2-multitap-logs/images/proof_of_concept/PXL_20261022_152707552.jpg" description="three bluetooth pads in FIFA Street 2's pick sides screen, all of them through controller port 2" />
    <LazyImage src="ps2-multitap-logs/images/proof_of_concept/PXL_20261022_152716751.jpg" description="MT 50 50 50 00 - the game reads slots A, B and C fifty times a second (PAL 50Hz) and D sits unused" />
    <LazyImage src="ps2-multitap-logs/images/proof_of_concept/PXL_20261022_152727218.jpg" description="sd2psx in the memory card port, BlueRetro receiver in the controller port, no wires between them" />

    <n-p class="squid-semi-title">The Test Build</n-p>
    <n-p>
      I packaged it as a test build, <span class="squid-text-alt">ps2-multitap-test1</span>, for anyone with an sd2psx rev4 and a hw1 BlueRetro receiver. 
      It's still a proof of concept with some known limits:
    </n-p>
    <n-ul>
      <n-li>The multitap always reports 4 pads, even with fewer connected.</n-li>
      <n-li>Some games only read memory cards on port 1, so with the sd2psx on port 2 they need a real card on port 1 for saves.</n-li>
      <n-li>Games that read the pads their own way, not through the standard driver, can mix up the players - the timing guess only knows the standard one.</n-li>
    </n-ul>

    <n-p class="squid-semi-title">What's Next</n-p>
    <n-p>
      Two adapters sticking out of the front with no wire between them works, but the guessing might be a future weak spot.
      So the next logical step is having both of them inside the console, on one board, with real slot lines between them - the
      <router-link :to="{ name: 'ps2-multitap' }"><n-a>Multi-Tappy</n-a></router-link>.
    </n-p>
    <LazyImage src="ps2-multitap-logs/images/proof_of_concept/PXL_20261022_152743102.jpg" description="the test bench - my modified first revision slim (SCPH-70004) with a HDD, a BlueRetro receiver and an sd2psx in the memory card port" />

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><router-link :to="{ name: 'ps2-multitap' }"><n-a>[PS2 Multi-Tappy]</n-a></router-link></n-li>
      <n-li><n-a href="https://github.com/arcticlula/BlueRetro-PS2-Multitap/tree/ps2-multitap-poc" target="_blank" rel="noopener noreferrer">[BlueRetro Fork - PoC Branch]</n-a></n-li>
      <n-li><n-a href="https://github.com/arcticlula/sd2psXtd-PS2-Multitap/tree/ps2-multitap-poc" target="_blank" rel="noopener noreferrer">[sd2psXtd Fork - PoC Branch]</n-a></n-li>
    </n-ul>

    <n-p class="squid-semi-title">References</n-p>
    <div id="ps2-multitap-poc-ref-1" class="reference">
      <span>[1]</span>
      <span>Critical Hits, <n-a href="https://criticalhits.com.br/games/nova-atualizacao-do-sd2psx-adiciona-suporte-a-jogos-e-homebrew-de-ps2-pelo-memory-card/" target="_blank" rel="noopener noreferrer">Nova atualização do SD2PSX adiciona suporte a jogos e homebrew de PS2 pelo Memory Card</n-a> - the sd2psx photo</span>
    </div>
    <div id="ps2-multitap-poc-ref-2" class="reference">
      <span>[2]</span>
      <span>Instructables, <n-a href="https://www.instructables.com/How-to-Make-a-PS2-Bluetooth-Adapter-Use-Any-Blueto/" target="_blank" rel="noopener noreferrer">How to Make a PS2 Bluetooth Adapter Use Any Bluetooth Controller on PlayStation 1 and 2</n-a> - the BlueRetro receiver photo</span>
    </div>
  </LogTemplate>
</template>

<script setup lang="ts">
import LogTemplate from '../../components/LogTemplate.vue';
import LazyImage from '../../components/LazyImage.vue';
</script>

<style scoped lang="sass">
.reference
  display: flex
  gap: 8px
  margin-bottom: 8px
  text-align: left

.device-photos
  display: flex
  gap: 24px

  > *
    flex: 1
    min-width: 0

@media (max-width: 800px)
  .device-photos
    flex-direction: column
    gap: 0

    > * + *
      margin-top: 0
</style>
