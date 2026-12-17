<template>
  <div class="layout-wrapper" @mousemove="onMouseMove">
    <div
      class="pattern-background"
      :style="dynamicPatternStyle"
    />

    <div class="content-slot">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const mouseX = ref(0);
const mouseY = ref(0);

const baseBackgroundImage = `
  repeating-linear-gradient(22.5deg, transparent, transparent 2px, rgba(16, 185, 129, 0.18) 2px, rgba(16, 185, 129, 0.18) 3px, transparent 3px, transparent 8px),
  repeating-linear-gradient(67.5deg, transparent, transparent 2px, rgba(245, 101, 101, 0.10) 2px, rgba(245, 101, 101, 0.10) 3px, transparent 3px, transparent 8px),
  repeating-linear-gradient(112.5deg, transparent, transparent 2px, rgba(234, 179, 8, 0.08) 2px, rgba(234, 179, 8, 0.08) 3px, transparent 3px, transparent 8px),
  repeating-linear-gradient(157.5deg, transparent, transparent 2px, rgba(249, 115, 22, 0.06) 2px, rgba(249, 115, 22, 0.06) 3px, transparent 3px, transparent 8px)
`;

function onMouseMove(event) {
  mouseX.value = event.clientX;
  mouseY.value = event.clientY;
}

const dynamicPatternStyle = computed(() => {
  const x = mouseX.value;
  const y = mouseY.value;

  const pos1 = `${x / -20}px ${y / 30}px`;
  const pos2 = `${x / 15}px ${y / -25}px`;
  const pos3 = `${x / -10}px ${y / 15}px`;
  const pos4 = `${x / 25}px ${y / -10}px`;

  return {
    backgroundImage: baseBackgroundImage,
    backgroundPosition: `${pos1}, ${pos2}, ${pos3}, ${pos4}`,
  };
});
</script>

<style scoped>
.layout-wrapper {
  min-height: 100vh;
  width: 100%;
  background-color: #0f0f0f;
  position: relative;
  color: #ffffff;
  overflow: hidden;
}

.pattern-background {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 0;
  pointer-events: none;
  transition: background-position 0.1s ease-out;
}

.content-slot {
  position: relative;
  z-index: 10;
}
</style>