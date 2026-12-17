<template>
  <div class="note-page">
    <div class="note-page-header">
      <n-h1 class="squid-title note-page-title">{{ title }}</n-h1>
      <span class="squid-text-alt">{{ subtitle }}</span>
    </div>

    <slot></slot>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string;
  subtitle: string;
}>();
</script>

<style scoped lang="sass">
.note-page
  max-width: 800px
  margin: 0 auto
  padding: 0 16px 64px

.note-page-header
  margin-bottom: 40px

.note-page-title
  margin-bottom: 4px

@media (max-width: 800px)
  .note-page
    padding: 0 4px 48px
</style>
