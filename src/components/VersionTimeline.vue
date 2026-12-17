<template>
  <ol v-if="show" class="version-timeline">
    <li
      v-for="node in nodes"
      :key="node.routeName"
      class="node"
      :class="{ current: node.current }"
    >
      <div v-if="node.current" class="node-head" aria-current="page">
        <span class="dot" />
        <span class="label">{{ node.label }}</span>
        <span class="date">{{ node.date }}</span>
      </div>
      <router-link v-else class="node-head" :to="{ name: node.routeName }">
        <span class="dot" />
        <span class="label">{{ node.label }}</span>
        <span class="date">{{ node.date }}</span>
      </router-link>

      <router-link
        v-for="log in node.logs"
        :key="log.routeName"
        class="log-link"
        :to="{ name: 'logs', hash: '#log-' + log.routeName }"
        :title="log.name"
      >
        <n-tag size="small" :bordered="false">
          <template #icon>
            <n-icon><Notebook24Regular /></n-icon>
          </template>
          {{ log.label }}
        </n-tag>
      </router-link>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Notebook24Regular } from '@vicons/fluent';
import { getProjectVersions } from '../data/projects';
import { getLogsByProject } from '../data/logs';
import { formatMonthYear } from '../utils/date';

const props = defineProps<{
  id: string;
}>();

const nodes = computed(() => getProjectVersions(props.id).map(project => ({
  routeName: project.routeName,
  label: project.version ?? project.name,
  date: formatMonthYear(project.date, 'short'),
  current: project.routeName === props.id,
  logs: getLogsByProject(project.routeName).map(log => ({
    routeName: log.routeName,
    name: log.name,
    // 'Netscore V3 - Build Log #1' reads as 'Build Log #1' under the V3 node
    label: log.name.replace(`${project.name} - `, ''),
  })),
})));

const show = computed(() => nodes.value.length > 1 || nodes.value.some(node => node.logs.length > 0));
</script>

<style scoped lang="sass">
$grey: #828282
$dot: 12px

.version-timeline
  display: flex
  list-style: none
  margin: 4px 0 0
  padding: 4px 0
  overflow-x: auto
  text-align: left
  hyphens: manual

.node
  position: relative
  flex: 0 0 auto
  min-width: 140px
  display: flex
  flex-direction: column
  align-items: flex-start
  gap: 8px
  // line from this dot to the next one
  &:not(:last-child)::before
    content: ''
    position: absolute
    top: calc($dot / 2 - 1px)
    left: $dot + 6px
    right: 6px
    height: 2px
    background: $grey
    opacity: 0.5

.node-head
  display: flex
  flex-direction: column
  align-items: flex-start
  color: $grey
  text-decoration: none
  transition: color 0.2s

.dot
  width: $dot
  height: $dot
  box-sizing: border-box
  border: 2px solid $grey
  border-radius: 50%
  margin-bottom: 8px
  transition: border-color 0.2s, background-color 0.2s

.label
  font-weight: bold

.date
  font-size: 0.85em

a.node-head:hover
  color: var(--theme-button)
  .dot
    border-color: var(--theme-button)

.current .node-head
  color: var(--title)
  .dot
    border-color: var(--theme-button)
    background: var(--theme-button)

.log-link
  text-decoration: none
  &:hover .n-tag
    // naive sets --n-text-color inline, so only !important can override it
    --n-text-color: var(--theme-button) !important

@media (max-width: 800px)
  .node
    min-width: 104px
</style>
