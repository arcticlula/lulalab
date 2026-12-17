<template>
  <NotePage title="Ideas" subtitle="things I might build one day">
    <div v-for="idea in sorted" :key="idea.text" class="idea">
      <span class="squid-highlight idea-date">{{ formatDateTime(idea.date) }}</span>
      <n-p class="squid-text idea-text">{{ idea.text }}</n-p>

      <div v-if="idea.details || idea.link" class="idea-actions">
        <button
          v-if="idea.details"
          type="button"
          class="idea-toggle squid-text-alt"
          :aria-expanded="open.has(idea.text)"
          @click="toggle(idea.text)"
        >
          {{ open.has(idea.text) ? 'less' : 'more' }}
        </button>
        <router-link v-if="idea.link" :to="{ name: idea.link.routeName }" class="idea-project">
          → {{ idea.link.name }}
        </router-link>
      </div>

      <div v-if="idea.details && open.has(idea.text)" class="idea-details">
        <n-p v-for="(paragraph, i) in idea.details" :key="i" class="squid-text">{{ paragraph }}</n-p>
      </div>
    </div>
  </NotePage>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import NotePage from '../components/NotePage.vue';
import { ideas, newestFirst } from '../data/notes';
import { projectData } from '../data/projects';
import { formatDateTime } from '../utils/date';

// A hidden project stays unlinked, so this page doesn't give it away
const sorted = newestFirst(ideas).map(idea => ({
  ...idea,
  link: projectData.find(p => p.routeName === idea.project && !p.hidden),
}));

const open = ref(new Set<string>());

const toggle = (text: string) => {
  if (open.value.has(text)) open.value.delete(text);
  else open.value.add(text);
};
</script>

<style scoped lang="sass">
.idea
  margin-bottom: 32px

.idea-date
  display: block
  font-size: 0.85em

.idea-text
  margin: 4px 0 0
  font-size: 1.05em

.idea-actions
  display: flex
  align-items: center
  gap: 16px
  margin-top: 4px
  font-size: 0.85em

.idea-toggle
  padding: 0
  border: 0
  background: none
  font: inherit
  cursor: pointer
  &:hover
    color: var(--semi-title)

.idea-project
  color: var(--semi-title)
  text-decoration: none
  &:hover
    text-decoration: underline

.idea-details
  margin-top: 8px
  padding-left: 12px
  border-left: 2px solid #3a3a3a
</style>
