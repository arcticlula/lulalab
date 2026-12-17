<template>
  <div class="project-view">
    <!-- Header Section -->
    <n-h1 :class="['squid-title', titleClass]">{{ name }}</n-h1>
    <div class="subtitle">
      <n-p class="squid-highlight">{{ formattedDate }}</n-p>
      <n-tag size="small" :type="statusType" :bordered="false">
        {{ status }}
      </n-tag>
    </div>    
    <n-blockquote v-if="description">
      {{ description }}
    </n-blockquote>
    <VersionTimeline :id="id" />
    
    <!-- Media Carousel -->
    <div v-if="media && media.length > 0" class="carousel-wrapper">
      <MediaCarousel :media="media" />
    </div>
    
    <!-- Main Content Slot -->
    <slot></slot>
    
    <!-- 3D Model Viewer -->
    <template v-if="models && models.length > 0">
      <n-p class="squid-semi-title">3D Model Viewer</n-p>
      <div ref="viewerContainer" class="viewer-container-wrapper">
        <ModelViewer
          v-if="shouldLoad3D"
          ref="viewer"
          :models="models"
          />
          <!-- :backgroundColor="0x1a1a1a" -->
      </div>
    </template>

    <!-- References, at the very end of the page -->
    <slot name="references"></slot>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount, defineAsyncComponent } from 'vue';
import { useRoute } from 'vue-router';

import { IMedia, ICascadeCategory } from '../models/media';
import { formatMonthYear } from '../utils/date';
import MediaCarousel from './MediaCarousel.vue';
import VersionTimeline from './VersionTimeline.vue';
import { getProjectByRouteName, Project } from '../data/projects';

const ModelViewer = defineAsyncComponent(() => import('./ModelViewer.vue'));

interface Props {
  id: string;
  media?: IMedia[];
  models?: ICascadeCategory[];
  /** extra class on the title, for a page that sets its own title font */
  titleClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
  media: () => [],
  models: () => [],
});

const project = computed<Project | undefined>(() => getProjectByRouteName(props.id));
const name = computed(() => project.value?.name);
const date = computed(() => project.value?.date);
const status = computed(() => project.value?.status);
const description = computed(() => project.value?.description);
const formattedDate = computed(() => formatMonthYear(date.value ?? ''));

const statusType = computed(() => {
  switch (status.value) {
    case 'Completed':
      return 'success';
    case 'Proof of Concept':
    case 'Prototype':
      return 'warning';
    case 'Deprecated':
      return 'error';
    case 'Ongoing':
    default:
      return 'info';
  }
});

const viewerContainer = ref<HTMLDivElement | null>(null);
const shouldLoad3D = ref(false);
let observer: IntersectionObserver | null = null;

onMounted(() => {
  if (props.models && props.models.length > 0) {
    observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        shouldLoad3D.value = true;
        if (observer && viewerContainer.value) {
          observer.unobserve(viewerContainer.value);
          observer.disconnect();
          observer = null;
        }
      }
    }, { rootMargin: '200px' }); // Start loading 200px before it comes into view

    if (viewerContainer.value) {
      observer.observe(viewerContainer.value);
    }
  }
});

// the viewer grows past its reserved height when it mounts, so a jump to a reference
// below it is re-aimed then, until the reader scrolls themselves or the page settles
const PIN_MS = 5000;
// the same gap the router leaves above a hash target
const PIN_OFFSET = 24;
let unpin: (() => void) | null = null;

function pinReference(hash: string) {
  unpin?.();
  if (!hash.startsWith('#ref-')) return;
  const el = document.getElementById(hash.slice(1));
  const content = viewerContainer.value;
  if (!el || !content) return;

  let height = content.offsetHeight;
  const resize = new ResizeObserver(() => {
    if (content.offsetHeight === height) return;
    height = content.offsetHeight;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - PIN_OFFSET, behavior: 'smooth' });
  });
  resize.observe(content);

  const inputs = ['wheel', 'touchstart', 'keydown', 'mousedown'];
  const stop = () => {
    resize.disconnect();
    clearTimeout(timer);
    inputs.forEach(type => window.removeEventListener(type, stop));
    unpin = null;
  };
  const timer = setTimeout(stop, PIN_MS);
  inputs.forEach(type => window.addEventListener(type, stop, { passive: true }));
  unpin = stop;
}

const route = useRoute();
onMounted(() => pinReference(route.hash));
watch(() => route.hash, pinReference);

onBeforeUnmount(() => {
  unpin?.();
  if (observer) {
    observer.disconnect();
  }
});
</script>

<style scoped lang="sass">
.project-view
  padding: 0 32px
  text-align: justify
  hyphens: auto
  .n-h1
    margin-bottom: 0
  .n-card
    margin-top: 24px

.subtitle
  display: flex
  align-items: center
  .n-p
    margin-top: 16px
    margin-right: 16px

.carousel-wrapper
  display: flex
  justify-content: center
  margin-top: 24px

.viewer-container-wrapper
  min-height: 500px

@media (max-width: 800px)
  .project-view
    padding: 0 !important
  .subtitle
    justify-content: space-between
</style>