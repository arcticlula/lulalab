<template>
  <iframe ref="frame" :src="booted ? src : undefined" @load="onLoad"></iframe>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

// the netscore simulators sleep when idle, so the iframe only gets its src once scrolled into view
// fitContent sizes the iframe to its page's height; only works for same-origin pages
const props = withDefaults(defineProps<{ src: string, rootMargin?: string, fitContent?: boolean }>(), { rootMargin: '200px 0px', fitContent: false });

const frame = ref<HTMLIFrameElement | null>(null);
const booted = ref(false);
let observer: IntersectionObserver | null = null;
let resizeObserver: ResizeObserver | null = null;

const stopObserving = () => {
  observer?.disconnect();
  observer = null;
};

// the blank document before boot also fires load, so wait for the real page
const onLoad = () => {
  resizeObserver?.disconnect();
  const body = frame.value?.contentDocument?.body;
  if (!props.fitContent || !booted.value || !body) return;

  resizeObserver = new ResizeObserver(() => {
    if (frame.value) frame.value.style.height = `${body.scrollHeight}px`;
  });
  resizeObserver.observe(body);
};

onMounted(() => {
  if (!frame.value || typeof IntersectionObserver === 'undefined') {
    booted.value = true;
    return;
  }

  observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    booted.value = true;
    stopObserving();
  }, { rootMargin: props.rootMargin });

  observer.observe(frame.value);
});

onBeforeUnmount(() => {
  stopObserving();
  resizeObserver?.disconnect();
});
</script>
