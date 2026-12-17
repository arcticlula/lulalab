<template>
  <n-config-provider :theme="darkTheme" :theme-overrides="themeOverrides" class="app-container">
    <n-global-style />

    <div class="screen-overlay" />
    <div
      class="background-layer"
      :style="dynamicBackgroundStyle"
    />

    <div class="content-wrapper">
      <n-flex class="top-bar" justify="center">
        <n-flex class="header" justify="center">
          <router-link to="/"><n-button text>Home</n-button></router-link> |
          <router-link to="/projects"><n-button text>Projects</n-button></router-link> |
          <router-link to="/logs"><n-button text>Logs</n-button></router-link> |
          <router-link to="/cv"><n-button text>CV</n-button></router-link>
          <!-- | <router-link to="/about"><n-button text>Acerca</n-button></router-link> -->
        </n-flex>

        <n-icon v-if="!userIsSkiparoo" class="theme-button" @click="openModal">
            <ColorSwitch />
        </n-icon>

        <div v-if="showNotes" class="header-extras">
          <GlowLink v-if="rantsFound" to="/rants" label="rants" :off="MegaphoneLoud20Regular" :on="MegaphoneLoud20Filled" />
          <router-link v-else to="/rants" class="rants-link squid-text-alt" @click="markRantsFound">RANTS</router-link>
          <GlowLink v-if="ideasFound" to="/ideas" label="ideas" :off="Lightbulb20Regular" :on="Lightbulb20Filled" />
        </div>
      </n-flex>
      <div class="body">
        <router-view />
      </div>
    </div>

    <ColorPickerModal :theme-overrides="themeOverrides" @update:theme-overrides="pickedOverrides = $event" @skiparoo="handleSkiparoo" ref="colorPickerRef"/>
  </n-config-provider>
</template>

<script setup lang="ts">
import { darkTheme, GlobalThemeOverrides } from 'naive-ui'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ColorSwitch } from '@vicons/carbon';
import { Lightbulb20Filled, Lightbulb20Regular, MegaphoneLoud20Filled, MegaphoneLoud20Regular } from '@vicons/fluent';

import { defaultOverrides } from './themes/custom'
import ColorPickerModal from './components/ColorPickerModal.vue'
import GlowLink from './components/GlowLink.vue'
import { useFound } from './composables/useFound'
import { showNotes } from './data/notes'

const windowWidth = ref(window.innerWidth)
const updateWidth = () => {
  windowWidth.value = window.innerWidth
}

// One scanline is 1 CSS px rounded down to whole device pixels, so lines stay even on fractional-DPR screens (Pixel 5 is 2.75)
const updateScanline = () => {
  const dpr = window.devicePixelRatio || 1
  document.documentElement.style.setProperty('--scanline', `${Math.max(1, Math.floor(dpr)) / dpr}px`)
}
updateScanline()

onMounted(() => {
  window.addEventListener('resize', updateWidth)
  window.addEventListener('resize', updateScanline)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateWidth)
  window.removeEventListener('resize', updateScanline)
})

// Overrides written by ColorPickerModal (accent color, skiparoo background)
const pickedOverrides = ref<GlobalThemeOverrides>({
  ...defaultOverrides,
  common: {
    ...defaultOverrides.common,
    lineHeight: '1.3',
    fontFamily: 'monospace',
    bodyColor: '#101014',
  },
})

const themeOverrides = computed<GlobalThemeOverrides>(() => {
  const isMobile = windowWidth.value <= 600
  return {
    ...pickedOverrides.value,
    common: {
      ...pickedOverrides.value.common,
      fontSize: isMobile ? '12px' : '14px',
    },
  }
})

const route = useRoute()
const { found: ideasFound } = useFound('ideas')
const { found: rantsFound, markFound: markRantsFound } = useFound('rants')

const cvBackground = 'linear-gradient(to right, rgba(255,198,194,0.4), rgba(195,224,221,0.4), rgba(250,233,218,0.4))'

const backgroundDefinitions = {
  cv: () => ({
    backgroundImage: cvBackground,
    backgroundColor: 'black',
    backgroundSize: 'auto',
    backgroundPosition: '0 0',
    transition: 'none',
  }),

  black: () => ({
    backgroundColor: 'transparent',
    transition: 'none',
  }),
}

const defaultBackgroundKey: keyof typeof backgroundDefinitions = 'black';

const dynamicBackgroundStyle = computed(() => {
  const bgKey = (route.meta.background as keyof typeof backgroundDefinitions) || defaultBackgroundKey;
  const styleFn = backgroundDefinitions[bgKey] || backgroundDefinitions[defaultBackgroundKey];
  return styleFn();
})

const colorPickerRef = ref<InstanceType<typeof ColorPickerModal>>()
const userIsSkiparoo = ref(false);

function openModal() {
  colorPickerRef.value?.openModal()
}

function handleSkiparoo() {
  userIsSkiparoo.value = true;
}
</script>

<style lang="sass">
@keyframes interlace
  0%
    transform: translateY(var(--scanline))
  50%
    transform: translateY(var(--scanline))
  51%
    transform: translateY(0)
  100%
    transform: translateY(0)
</style>

<style scoped lang="sass">
.app-container
  position: relative
  min-height: 100vh
  width: 100%
  overflow: clip

.screen-overlay
  position: fixed
  top: 0
  left: 0
  height: 100lvh
  width: 100lvw
  opacity: 15%
  z-index: 20
  pointer-events: none
  animation: interlace 0.01s infinite
  background-image: repeating-linear-gradient(to bottom, var(--background-color), var(--background-color) var(--scanline), var(--semi-title) var(--scanline), var(--semi-title) calc(var(--scanline) * 2))

.background-layer
  position: absolute
  inset: 0
  z-index: 0
  pointer-events: none

.content-wrapper
  position: relative
  z-index: 10
  min-height: 100vh

.body
  margin: 16px 32px

.header
  padding: 16px
  > *
    margin: 0 16px

.top-bar
  position: relative

// Pinned to the header's right edge, in line with .body's margin, out of the flow so the nav stays centred.
// Its font-size sets the size of the icons in it.
.header-extras
  position: absolute
  right: 32px
  top: 50%
  transform: translateY(-50%)
  display: flex
  align-items: center
  gap: 16px
  font-size: 18px

.rants-link
  font-size: 2px
  letter-spacing: 1px
  text-decoration: none
  &:hover
    color: var(--semi-title)

.theme-button
  color: var(--theme-button)
  align-self: center
  margin-top: 1px
  :hover
    cursor: pointer
    color: var(--theme-button)

@media (max-width: 800px)
  .body
    margin: 8px 16px
  .header
    padding: 8px 0 !important
    > *
      margin: 0 12px
  .header-extras
    right: 16px
    font-size: 16px

// Too narrow to sit beside the centred nav, so it takes its own row under it, at the right
@media (max-width: 500px)
  .header-extras
    position: static
    transform: none
    flex-basis: 100%
    justify-content: flex-end
    margin: -4px 16px 0 0
</style>