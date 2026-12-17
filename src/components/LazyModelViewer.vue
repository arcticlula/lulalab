<template>
  <figure ref="container" class="lazy-model-viewer">
    <!-- holds the viewer's height until it mounts, so nothing below it moves when it does -->
    <div :style="{ minHeight: reserved + 'px' }">
      <ModelViewer
        v-if="shouldLoad"
        :models="models"
        :height="height"
        :hide-controls="!controls"
        :disable-explode="!controls && !explode"
      />
    </div>
    <figcaption v-if="description" class="lazy-model-viewer-description squid-description">[ {{ description }} ]</figcaption>
  </figure>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, defineAsyncComponent } from 'vue';
import { ICascadeCategory } from '../models/media';

const ModelViewer = defineAsyncComponent(() => import('./ModelViewer.vue'));

interface Props {
  models: ICascadeCategory[];
  /** a line under the canvas, styled like the gallery's */
  description?: string;
  height?: number;
  /** off by default - an inline figure shows one thing, it isn't a model browser */
  controls?: boolean;
  /** keeps just the explode toggle when the rest of the controls are off */
  explode?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  height: 420,
  controls: false,
  explode: false,
});

// ModelViewer's row above the canvas: the explode toggle is a 34px button with an 8px
// margin, and the full controls take at least that line
const CONTROLS_ROW = 42;
const reserved = computed(() => props.height + (props.controls || props.explode ? CONTROLS_ROW : 0));

// mounts only once near the viewport - each viewer holds its own WebGL context
const container = ref<HTMLElement | null>(null);
const shouldLoad = ref(false);
let observer: IntersectionObserver | null = null;

onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      shouldLoad.value = true;
      observer?.disconnect();
      observer = null;
    }
  }, { rootMargin: '200px' });

  if (container.value) observer.observe(container.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<style scoped lang="sass">
.lazy-model-viewer
  margin: 24px 0
  width: 100%

.lazy-model-viewer-description
  margin-top: 8px
  text-align: center
  font-size: 12px
</style>
