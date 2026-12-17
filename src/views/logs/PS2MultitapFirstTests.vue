<template>
  <LogTemplate id="ps2-multitap-first-tests">
    <n-p>
      The boards for the <router-link :to="{ name: 'ps2-multitap' }"><n-a>PS2 Multi-Tappy</n-a></router-link> arrived!
    </n-p>
    <LazyImage src="ps2-multitap-logs/images/build_log_1/ports-removed-front-back.jpg" description="top and underside of the motherboard with the controller and memory card ports off - a GH-032-31, two holes on each port are missing their pads" />
    <LazyImage src="ps2-multitap-logs/images/build_log_1/PXL_20261122_003256629.jpg" description="the same holes from the top side, the other way around" />
    <LazyImage src="ps2-multitap-logs/images/build_log_1/PXL_20261122_052432051.jpg" description="the board soldered on and the ports back in - the red wire goes to its 8.5V pad" />
    <LazyImage src="ps2-multitap-logs/images/build_log_1/PXL_20261122_052439125.jpg" description="USB-serial adapter for the ESP32 at the bottom, cut USB cable for the RP2040 held down with tape" />
    <LazyImage src="ps2-multitap-logs/images/build_log_1/PXL_20261122_052455627.jpg" description="the v1.0 silkscreen, squids included" />
    <LazyImage src="ps2-multitap-logs/images/build_log_1/PXL_20261122_052457285.jpg" description="the serial wires on the left, PWR_BTN below them and the USB cable on the right" />
    <LazyImage src="ps2-multitap-logs/videos/build_log_1/PXL_20261124_175645972.mp4" description="vent board connected with a microSD in it, and a memory card in the PS2's browser" />
  </LogTemplate>
</template>

<script setup lang="ts">
import LogTemplate from '../../components/LogTemplate.vue';
import LazyImage from '../../components/LazyImage.vue';
</script>
