<template>
  <!-- named by the project, described by its date and description, not read out as one long link -->
  <router-link
    :to="{ name: project.routeName }"
    class="project-card"
    :class="[size, { favourite: project.favourite }]"
    :aria-labelledby="`card-${project.routeName}-name`"
    :aria-describedby="`card-${project.routeName}-date card-${project.routeName}-desc`"
  >
    <div class="card-media">
      <template v-if="project.srcType === 'image'">
        <picture v-if="!failedAvif">
          <source :srcset="deriveAvifPath(project.src)" type="image/avif" />
          <img :src="project.src" alt="" @error="failedAvif = true" />
        </picture>
        <img v-else :src="project.src" alt="" />
      </template>
      <!-- a video shows as its animated AVIF, and as the mp4 when that fails -->
      <template v-else>
        <img v-if="!failedAvif" :src="deriveAvifPath(project.src)" alt="" @error="failedAvif = true" />
        <video v-else :src="project.src" autoplay loop muted playsinline />
      </template>
    </div>
    <div class="card-body">
      <h3 :id="`card-${project.routeName}-name`" class="card-name squid-title">{{ project.name }}</h3>
      <span :id="`card-${project.routeName}-date`" class="card-date">{{ formatMonthYear(project.date) }}</span>
      <p :id="`card-${project.routeName}-desc`" class="card-desc">{{ project.description }}</p>
    </div>
  </router-link>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useAvif } from '../composables/useAvif';
import { formatMonthYear } from '../utils/date';
import type { Project } from '../data/projects';

withDefaults(defineProps<{
  project: Project;
  /** lead: a big card with a three-line description; compact: a smaller card that turns into a row in a narrow shelf */
  size?: 'lead' | 'compact';
}>(), { size: 'lead' });

const { deriveAvifPath } = useAvif();
const failedAvif = ref(false);
</script>

<style scoped lang="sass">
.project-card
  display: flex
  flex-direction: column
  height: 100%
  border-radius: 12px
  overflow: hidden
  background: rgba(255, 255, 255, 0.03)
  border: 1px solid rgba(255, 255, 255, 0.08)
  color: inherit
  text-decoration: none
  transition: border-color 0.3s ease-out

// the picture rests a little dimmed and powers up on hover or focus, like a screen coming on.
// Only where there is hover: on a touch screen it would never light up.
.card-media img, .card-media video
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), filter 0.35s ease-out
  @media (hover: hover)
    filter: brightness(0.82) saturate(0.85)

.project-card:focus-visible
  outline: 2px solid var(--semi-title)
  outline-offset: 3px

.project-card:hover, .project-card:focus-visible
  border-color: color-mix(in srgb, var(--semi-title) 70%, transparent)
  .card-media img, .card-media video
    filter: none
    transform: scale(1.03)

@media (prefers-reduced-motion: reduce)
  .project-card, .card-media img, .card-media video
    transition: none
  .project-card:hover, .project-card:focus-visible
    .card-media img, .card-media video
      transform: none

.card-media
  aspect-ratio: 16 / 10
  overflow: hidden
  background: rgba(255, 255, 255, 0.04)
  picture
    display: contents
  img, video
    display: block
    width: 100%
    height: 100%
    object-fit: cover

.card-body
  display: flex
  flex-direction: column
  gap: 4px
  padding: 16px 20px 20px

.card-name
  margin: 0
  font-size: 1.15em
  line-height: 1.3
  overflow-wrap: anywhere
  text-wrap: balance

.card-date
  font-size: 0.9em
  color: #9a9a9a

.card-desc
  margin: 8px 0 0
  color: #cecece
  line-height: 1.5
  text-wrap: pretty
  display: -webkit-box
  -webkit-line-clamp: 3
  -webkit-box-orient: vertical
  overflow: hidden

.lead .card-media
  aspect-ratio: 16 / 9

.compact
  .card-body
    padding: 12px 16px 16px
  .card-name
    font-size: 1em
  .card-desc
    -webkit-line-clamp: 2

// the same gold wash as a favourite in the projects listing
.favourite
  background-image: linear-gradient(135deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.05) 60%)
  border-color: rgba(212, 175, 55, 0.45)

// a narrow shelf lists compact cards as rows, the picture at the left
@container (max-width: 720px)
  .compact
    flex-direction: row
    .card-media
      flex: 0 0 38%
      aspect-ratio: 4 / 3
    .card-body
      min-width: 0
      justify-content: center
</style>
