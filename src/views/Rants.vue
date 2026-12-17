<template>
  <NotePage title="Rants" subtitle="that nobody asked for">
    <div v-for="rant in sorted" :key="rant.title" class="rant">
      <n-h2 class="squid-semi-title rant-title">{{ rant.title }}</n-h2>
      <span class="squid-highlight rant-date">{{ formatDateTime(rant.date) }}</span>
      <n-p v-for="(paragraph, i) in rant.body" :key="i" class="squid-text">{{ paragraph }}</n-p>
    </div>
  </NotePage>
</template>

<script setup lang="ts">
import NotePage from '../components/NotePage.vue';
import { newestFirst, rants } from '../data/notes';
import { formatDateTime } from '../utils/date';

const sorted = newestFirst(rants);
</script>

<style scoped lang="sass">
.rant
  margin-bottom: 48px

.rant-title
  margin-bottom: 4px

.rant-date
  display: block
  margin-bottom: 16px
  font-size: 0.9em
</style>
