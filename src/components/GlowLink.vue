<template>
  <!-- The empty touchstart listener makes iOS Safari apply :active, so it lights up while pressed -->
  <router-link
    :to="to"
    class="glow-link squid-text-alt"
    :aria-label="label"
    :title="label"
    @touchstart.passive="() => {}"
  >
    <n-icon class="off"><component :is="off" /></n-icon>
    <n-icon class="on"><component :is="on" /></n-icon>
  </router-link>
</template>

<script setup lang="ts">
import type { Component } from 'vue';

defineProps<{
  to: string;
  label: string;
  /** outline icon shown at rest */
  off: Component;
  /** filled icon it crossfades to when lit */
  on: Component;
}>();
</script>

<style scoped lang="sass">
=lit
  .on
    opacity: 1
  > *
    color: var(--semi-title)
    filter: drop-shadow(0 0 4px var(--semi-title))

// Icon link that lights up in the accent color. Takes its size from the parent's font-size.
// Hover only where it is a real pointer hover, so a tap doesn't leave it lit after navigating.
.glow-link
  display: grid
  text-decoration: none
  > *
    grid-area: 1 / 1
    transition: opacity 0.3s, color 0.3s, filter 0.3s
  .on
    opacity: 0
  &:active, &:focus-visible
    +lit
  @media (hover: hover)
    &:hover
      +lit
</style>
