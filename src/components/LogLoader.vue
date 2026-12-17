<template>
  <div ref="container" class="log-loader-container" :style="{ minHeight: reserved ? reserved + 'px' : undefined }">
    <!-- out-in, so the placeholder and the log are never both in the page during the fade -->
    <Transition name="fade" mode="out-in">
      <div v-if="isLoaded && isVisible" class="component-wrapper">
        <component :is="dynamicComponent" />
      </div>
      <div v-else class="log-placeholder">
        <div class="placeholder-content">
          <n-h2 class="log-title">{{ log.name }}</n-h2>
          <div class="log-date">{{ formatMonthYear(log.date) }}</div>
          <div class="divider" style="margin-top: 16px;"></div>
          <n-skeleton text :repeat="10" />
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, shallowRef, defineAsyncComponent } from 'vue';
import { Log } from '../data/logs';
import { formatMonthYear } from '../utils/date';

const props = defineProps<{
  log: Log;
}>();

const container = ref<HTMLElement | null>(null);
const isVisible = ref(false);
const isLoaded = ref(false);
const dynamicComponent = shallowRef<any>(null);

const loadComponent = () => {
  if (isLoaded.value) return;
  
  // the import path must be relative to this component or absolute from src
  dynamicComponent.value = defineAsyncComponent(() =>
    import(`../views/logs/${props.log.componentName}.vue`)
  );
  isLoaded.value = true;
};

// the entry's height when it unloaded, held so that an entry above the reader doesn't
// shrink the page under them
const reserved = ref(0);

const unloadComponent = () => {
  reserved.value = container.value?.offsetHeight ?? 0;
  dynamicComponent.value = null;
  isLoaded.value = false;
};

// a new width reflows every entry, so a held height no longer fits
let width = window.innerWidth;
const onResize = () => {
  if (window.innerWidth === width) return;
  width = window.innerWidth;
  reserved.value = 0;
};

let observer: IntersectionObserver | null = null;

onMounted(() => {
  window.addEventListener('resize', onResize);
  observer = new IntersectionObserver((entries) => {
    const entry = entries[0];
    if (entry.isIntersecting) {
      isVisible.value = true;
      loadComponent();
    } else {
      isVisible.value = false;
      unloadComponent();
    }
  }, {
    rootMargin: '600px 0px 600px 0px', // Load before it enters, deload after it leaves by 600px
    threshold: 0
  });

  if (container.value) {
    observer.observe(container.value);
  }
});

onUnmounted(() => {
  observer?.disconnect();
  window.removeEventListener('resize', onResize);
});
</script>

<style scoped lang="sass">
.log-loader-container
  min-height: 400px
  margin-bottom: 80px
  width: 100%

.log-placeholder
  padding: 16px 0
  
.placeholder-content
  opacity: 0.5

.log-date
  font-family: monospace
  font-size: 1.1em
  margin-bottom: 8px

.log-title
  font-size: 2.5em
  font-weight: bold
  margin-bottom: 24px

.fade-enter-active, .fade-leave-active
  transition: opacity 0.5s ease

.fade-enter-from, .fade-leave-to
  opacity: 0
</style>
