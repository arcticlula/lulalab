<template>
  <n-tooltip>
    <template #trigger>
      <abbr class="abbr"><slot /></abbr>
    </template>
    {{ title }}
  </n-tooltip>
</template>

<script setup lang="ts">
defineProps<{ title: string }>();
</script>

<style scoped lang="sass">
.abbr
  text-decoration: underline dotted
  text-underline-offset: 3px
  cursor: help
</style>
