<template>
  <figure class="lazy-image" :style="{ '--lazy-image-height': height + 'px' }">
    <!-- not lazy: it loads along with its log, as a picture that only opens up once it's
         scrolled to pushes down whatever the reader is looking at below it -->
    <video v-if="failedAvif && isVideo" :src="src" autoplay loop muted playsinline preload="auto" />
    <n-image
      v-else
      :src="failedAvif ? src : deriveAvifPath(src)"
      :alt="alt ?? description ?? ''"
      object-fit="contain"
      @error="failedAvif = true"
    />
    <!-- the caption slot takes markup, such as a link to a reference -->
    <figcaption v-if="description || $slots.caption" class="lazy-image-description squid-description">
      [ <slot name="caption">{{ description }}</slot> ]
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useAvif } from '../composables/useAvif';

interface Props {
  src: string;
  /** a line under the image, styled like the gallery's */
  description?: string;
  alt?: string;
  /** max height - portrait phone photos would otherwise fill several screens */
  height?: number;
}

const props = withDefaults(defineProps<Props>(), {
  height: 480,
});

// asks for the avif/ sibling first, swaps to the original if it fails
const { deriveAvifPath } = useAvif();
const failedAvif = ref(false);
// an mp4 shows as its animated avif, and needs a <video> if that fails
const isVideo = computed(() => /\.mp4$/i.test(props.src));
</script>

<style scoped lang="sass">
.lazy-image
  margin: 24px 0
  width: 100%
  display: flex
  flex-direction: column
  align-items: center
  :deep(img), video
    max-width: 100%
    max-height: var(--lazy-image-height)
    width: auto
    height: auto
    display: block

.lazy-image-description
  margin-top: 8px
  text-align: center
  font-size: 12px
</style>
