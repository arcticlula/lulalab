<template>
  <div class="home">
    <router-view></router-view>

    <div v-if="$route.name === 'projects'" class="toggle-wrapper">
      <!-- mousedown.prevent: a clicked button keeps no focus outline, which would make an unpicked one look picked -->
      <div class="side-toggles" role="group" aria-label="Show projects">
        <n-button
          v-for="side in sides"
          :key="side.value"
          :type="pickedSides.includes(side.value) ? 'primary' : 'default'"
          :aria-pressed="pickedSides.includes(side.value)"
          @mousedown.prevent
          @click="toggleSide(side.value)"
        >
          {{ side.label }}
        </n-button>
      </div>
      <n-radio-group v-model:value="viewMode" size="medium">
        <n-radio-button value="grid" title="Grid View">
          <n-icon size="18" style="vertical-align: middle;"><GridIcon /></n-icon>
        </n-radio-button>
        <n-radio-button value="tree" title="Tree View">
          <n-icon size="18" style="vertical-align: middle;"><TreeIcon /></n-icon>
        </n-radio-button>
      </n-radio-group>
    </div>
    
    <div v-if="$route.name === 'projects' && viewMode === 'tree'" class="tree-view-container">
      <div class="tree-sidebar">
        <n-tree
          block-line
          expand-on-click
          selectable
          default-expand-all
          :data="treeData"
          :render-label="renderTreeLabel"
          @update:selected-keys="handleTreeSelect"
        />
      </div>
      <div class="tree-content">
        <div
          v-for="project in displayedProjects"
          :key="project.name"
          :id="'project-' + project.name"
          class="project-details"
          :class="{ favourite: project.favourite }"
        >
          <div class="post-date">{{ formatMonthYear(project.date) }}</div>
          <div class="post-title squid-title">{{ project.name }}</div>

          <div class="project-media-container">
            <router-link :to="{ name: project.routeName }">
              <!-- Images: use <picture> for graceful fallback -->
              <template v-if="project.srcType === 'image'">
                <picture v-if="!failedAvif.has(project.name)">
                  <source :srcset="project.avifSrc" type="image/avif" />
                  <img
                    class="project-media"
                    :src="project.originalSrc"
                    :alt="project.name + ' preview'"
                    loading="lazy"
                    @error="onImageAvifFail(project)"
                  />
                </picture>
                <img
                  v-else
                  class="project-media"
                  :src="project.originalSrc"
                  :alt="project.name + ' preview'"
                  loading="lazy"
                />
              </template>
              <!-- Videos: prefer AVIF still; fallback to video if AVIF fails -->
              <template v-else>
                <img
                  v-if="!failedAvif.has(project.name)"
                  class="project-media"
                  :src="project.avifSrc"
                  :alt="project.name + ' video preview'"
                  loading="lazy"
                  @error="onVideoAvifFail(project)"
                />
                <video
                  v-else
                  class="project-media"
                  :src="project.originalSrc"
                  autoplay
                  loop
                  muted
                  playsinline
                  preload="auto"
                />
              </template>
            </router-link>
          </div>
          
          <div class="card-content project-desc">
            {{ project.description }}
          </div>
          
          <div class="project-footer">
            <n-space>
              <n-tag
                v-for="keyword in project.keywords"
                size="small"
                :key="keyword"
                class="keyword-tag"
                :type="activeTags.includes(keyword) ? 'info' : 'success'"
                :bordered="false"
                @click="toggleTagFilter(keyword)"
              >
                {{ keyword }}
              </n-tag>
            </n-space>
          </div>
        </div>
      </div>
    </div>

    <n-grid v-if="$route.name === 'projects' && viewMode === 'grid'" cols="1 s:2 m:2 l:3" :x-gap="24" :y-gap="24" responsive="screen">
      <n-gi v-for="{ key, members, shown: project, favourite } in gridCards" :key="key">
        <n-card class="card" :class="{ favourite, grouped: members.length > 1 }" hoverable>
          <template #header>
            <div class="card-header">
              <span class="card-title squid-title">{{ project.name }}</span>
              <span class="card-date">{{  formatMonthYear(project.date) }}</span>
            </div>
          </template>
          <template v-if="members.length > 1" #header-extra>
            <n-radio-group
              :value="project.routeName"
              size="small"
              aria-label="Version"
              @update:value="(routeName: string) => pickedVersion[key] = routeName"
            >
              <n-radio-button v-for="member in members" :key="member.routeName" :value="member.routeName">
                {{ member.version ?? member.name }}
              </n-radio-button>
            </n-radio-group>
          </template>
          <template #cover>
            <!-- keyed so a different version gets a fresh picture and video -->
            <router-link :key="project.routeName" :to="{ name: project.routeName }">
              <!-- Images: use <picture> for graceful fallback -->
              <template v-if="project.srcType === 'image'">
                <picture v-if="!failedAvif.has(project.name)">
                  <source :srcset="project.avifSrc" type="image/avif" />
                  <img
                    class="card-image"
                    :src="project.originalSrc"
                    :alt="project.name + ' preview'"
                    @error="onImageAvifFail(project)"
                  />
                </picture>
                <img
                  v-else
                  class="card-image"
                  :src="project.originalSrc"
                  :alt="project.name + ' preview'"
                />
              </template>
              <!-- Videos: prefer AVIF still; fallback to video if AVIF fails -->
              <template v-else>
                <img
                  v-if="!failedAvif.has(project.name)"
                  class="card-image"
                  :src="project.avifSrc"
                  :alt="project.name + ' video preview'"
                  @error="onVideoAvifFail(project)"
                />
                <video
                  v-else
                  class="card-video"
                  :src="project.originalSrc"
                  autoplay
                  loop
                  muted
                  playsinline
                  preload="auto"
                />
              </template>
            </router-link>
          </template>
          <div class="card-content">
            {{ project.description }}
          </div>
          <template #footer>
            <n-space>
              <n-tag
                v-for="keyword in project.keywords"
                size="small"
                :key="keyword"
                class="keyword-tag"
                :type="activeTags.includes(keyword) ? 'info' : 'success'"
                :bordered="false"
                @click="toggleTagFilter(keyword)"
              >
                {{ keyword }}
              </n-tag>
            </n-space>
          </template>
        </n-card>
      </n-gi>
    </n-grid>

    <!-- Sticky filter at the bottom -->
    <div v-if="$route.name === 'projects'" class="sticky-filter-wrapper">
      <div class="filter-space glass-pill" v-if="activeTags.length > 0">
        <n-space align="center">
          <span>Filtering by:</span>
          <n-tag
            v-for="tag in activeTags"
            :key="tag"
            type="info"
            closable
            @close="removeTagFilter(tag)"
          >
            {{ tag }}
          </n-tag>
          <n-button text type="error" @click="clearAllFilters">Clear All</n-button>
        </n-space>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, h, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import type { TreeOption } from 'naive-ui';
  import { Grid24Regular as GridIcon, TextBulletListTree24Regular as TreeIcon } from '@vicons/fluent';

  import { formatMonthYear } from '../utils/date';
  import { projectData, Project, Category } from '../data/projects';

  type ViewMode = 'grid' | 'tree';
  const viewMode = ref<ViewMode>((localStorage.getItem('viewMode') as ViewMode) || 'grid');

  watch(viewMode, (newMode) => {
    localStorage.setItem('viewMode', newMode);
  });

  interface TreeProjectOption {
    label: string;
    key: string;
    isLeaf?: boolean;
    favourite?: boolean;
    children?: TreeProjectOption[];
  }

  const selectedProjectKey = ref<string | null>(null);

  const activeTags = ref<string[]>([]);

  // Hardware / Software / 3D Printing filters. With none picked, every project is listed. ?focus= holds the picked
  // ones (comma-separated), so a link can open the listing already filtered.
  const sides: { value: Category; label: string }[] = [
    { value: 'hardware', label: 'Hardware' },
    { value: 'software', label: 'Software' },
    { value: 'printing', label: '3D Printing' },
  ];
  const allSides = sides.map(s => s.value);
  const route = useRoute();
  const router = useRouter();
  const pickedSides = computed<Category[]>(() => {
    const q = typeof route.query.focus === 'string' ? route.query.focus.split(',') : [];
    return allSides.filter(s => q.includes(s));
  });

  function toggleSide(side: Category) {
    const picked = pickedSides.value;
    const next = allSides.filter(s => s === side ? !picked.includes(s) : picked.includes(s));
    router.replace({ query: { ...route.query, focus: next.length ? next.join(',') : undefined } });
  }

  /** sum of the project's scores in the picked sides */
  function sideScore(project: Project) {
    return pickedSides.value.reduce((sum, side) => sum + (project.scores[side] ?? 0), 0);
  }

  const projects = ref<Project[]>(projectData.filter(p => !p.hidden));

  import { useAvif } from '../composables/useAvif';
  const { deriveAvifPath } = useAvif();

  interface DisplayProject extends Project { avifSrc: string; originalSrc: string }
  const failedAvif = ref<Set<string>>(new Set());
  
  const sortedProjects = computed(() => {
    return [...projects.value].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  });

  const treeData = computed(() => {
    const groups: Record<string, TreeProjectOption[]> = {};
    filteredProjects.value.forEach(p => {
      const year = new Date(p.date).getFullYear().toString();
      if (!groups[year]) {
        groups[year] = [];
      }
      groups[year].push({
        label: p.name,
        key: p.name,
        isLeaf: true,
        favourite: !!p.favourite
      });
    });
    
    return Object.keys(groups)
      .sort((a, b) => Number(b) - Number(a))
      .map(year => ({
        label: year,
        key: `year-${year}`,
        children: groups[year]
      }));
  });



  function renderTreeLabel({ option }: { option: TreeOption }) {
    return h('span', { class: { 'favourite-name': option.favourite } }, option.label);
  }

  function handleTreeSelect(keys: Array<string | number>, option: Array<any>) {
    if (keys.length > 0) {
      const selectedOption = option[0];
      if (selectedOption?.isLeaf) {
        selectedProjectKey.value = selectedOption.key as string;
        const elementId = `project-${selectedOption.key}`;
        const element = document.getElementById(elementId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        selectedProjectKey.value = null;
      }
    } else {
      selectedProjectKey.value = null;
    }
  }

  const filteredProjects = computed(() => {
    return sortedProjects.value.filter(project =>
      (!pickedSides.value.length || sideScore(project) > 0) &&
      activeTags.value.every(tag => project.keywords.includes(tag))
    );
  });

  function toDisplay(p: Project): DisplayProject {
    const explicitIsAvif = p.src.toLowerCase().endsWith('.avif');
    const avifCandidate = explicitIsAvif ? p.src : deriveAvifPath(p.src);
    return { ...p, avifSrc: avifCandidate, originalSrc: p.src };
  }

  /** the tree, in date order */
  const displayedProjects = computed<DisplayProject[]>(() => filteredProjects.value.map(toDisplay));

  interface GridCard {
    key: string;
    /** the members that pass the filters, oldest first */
    members: DisplayProject[];
    /** the member picked on the card, or the one it opens on (the highest favourite, then the newest) */
    shown: DisplayProject;
    favourite: number;
  }

  /** the routeName picked on each group card, by card key */
  const pickedVersion = ref<Record<string, string>>({});

  // A family or group shares one grid card, at its newest member's place. Higher favourite levels come first, then
  // the highest scores in the picked sides (all 0 with none picked); ties keep the date order (sort is stable).
  // A card ranks by its best member.
  const gridCards = computed<GridCard[]>(() => {
    const byKey = new Map<string, Project[]>();
    for (const p of filteredProjects.value) {
      const groupKey = p.group ?? p.family;
      const key = groupKey ? `group:${groupKey}` : `project:${p.routeName}`;
      const members = byKey.get(key);
      if (members) members.push(p);
      else byKey.set(key, [p]);
    }

    const cards = [...byKey].map(([key, newestFirst]) => {
      // a pick that the filters hide falls back to the lead; reduce keeps the earlier, newer member on a tie
      const lead = newestFirst.reduce((best, p) => (p.favourite ?? 0) > (best.favourite ?? 0) ? p : best);
      const shown = newestFirst.find(p => p.routeName === pickedVersion.value[key]) ?? lead;
      return {
        key,
        members: [...newestFirst].reverse().map(toDisplay),
        shown: toDisplay(shown),
        favourite: Math.max(...newestFirst.map(p => p.favourite ?? 0)),
        score: Math.max(...newestFirst.map(sideScore)),
      };
    });
    cards.sort((a, b) => b.favourite - a.favourite || b.score - a.score);
    return cards;
  });

  function onImageAvifFail(project: DisplayProject) {
    if (!failedAvif.value.has(project.name)) {
      const s = new Set(failedAvif.value);
      s.add(project.name);
      failedAvif.value = s;
    }
  }
  function onVideoAvifFail(project: DisplayProject) {
    if (!failedAvif.value.has(project.name)) {
      const s = new Set(failedAvif.value);
      s.add(project.name);
      failedAvif.value = s;
    }
  }

  function toggleTagFilter(tag: string) {
    const index = activeTags.value.indexOf(tag);
    if (index === -1) {
      activeTags.value.push(tag);
    } else {
      activeTags.value.splice(index, 1);
    }
  }

  function removeTagFilter(tag: string) {
    const index = activeTags.value.indexOf(tag);
    if (index > -1) {
      activeTags.value.splice(index, 1);
    }
  }

  function clearAllFilters() {
    activeTags.value = [];
  }
</script>

<style scoped lang="sass">
a
  text-decoration: none
  color: inherit

.toggle-wrapper
  display: flex
  justify-content: space-between
  align-items: center
  flex-wrap: wrap
  gap: 12px
  width: 100%
  margin-bottom: 16px
  position: relative
  z-index: 10

// separate buttons, not a segmented control: each side is picked and unpicked by itself
.side-toggles
  display: flex
  gap: 6px

.sticky-filter-wrapper
  position: sticky
  bottom: 24px
  z-index: 100
  pointer-events: none
  display: flex
  justify-content: center
  margin-top: 24px

.filter-space
  pointer-events: auto
  display: inline-block

.glass-pill
  background: rgba(0, 0, 0, 0.4)
  backdrop-filter: blur(10px)
  padding: 8px 16px
  border-radius: 8px
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2)

.keyword-tag
  cursor: pointer
  transition: opacity 0.2s
  &:hover
    opacity: 0.8

// clipping to the card's own radius keeps the cover's corners inside the border; Naive UI rounds the cover at 3px
.card
  border-radius: 12px
  overflow: hidden

// the version picker sits beside the title, and wraps under the date when both don't fit on one line.
// Naive gives the title flex: 1 with a zero basis, which would squeeze the title instead of wrapping
.card.grouped :deep(.n-card-header)
  flex-wrap: wrap
  gap: 12px
  .n-card-header__main
    flex: 1 1 auto

.card-image
  width: 100%
  height: 300px
  object-fit: cover
  cursor: pointer

.card-video
  width: 100%
  height: 300px
  object-fit: cover
  cursor: pointer

.card-content
  text-align: justify
  hyphens: auto

.card-header
  display: flex
  flex-direction: column

.card-title
  font-weight: bold
  font-size: 1.2em

.card-date
  font-size: 0.9em
  color: #888

.tree-view-container
  display: flex
  flex-direction: row
  gap: 32px
  max-width: 1200px
  margin: 0 auto
  padding: 24px
  padding-top: 0
  align-items: flex-start
  @media (max-width: 768px)
    padding: 12px
    padding-top: 0
    flex-direction: column
    margin: 0
    
.tree-sidebar
  flex: 0 0 250px
  background: var(--n-color-modal, rgba(0, 0, 0, 0.02))
  padding: 16px
  padding-top: 0
  border-radius: 8px
  position: sticky
  top: 24px
  height: max-content
  max-height: calc(100vh - 48px)
  overflow-y: auto
  @media (max-width: 768px)
    flex: none
    width: 100%
    position: static
    
.tree-content
  flex: 1
  min-width: 0

.project-details
  padding: 16px 0
  margin-bottom: 64px
  border-bottom: 1px solid var(--n-border-color, rgba(0, 0, 0, 0.1))
  &:last-child
    border-bottom: none
    margin-bottom: 32px

.post-date
  font-weight: 600
  font-size: 1.1em
  opacity: 0.7
  margin-bottom: 8px

.post-title
  font-size: 2em
  font-weight: bold
  margin-bottom: 24px
  line-height: 1.2

.project-media
  width: 100%
  max-height: 600px
  object-fit: cover
  border-radius: 8px
  cursor: pointer
  margin-bottom: 24px
  transition: transform 0.2s ease
  &:hover
    transform: scale(1.01)

.project-desc
  font-size: 1.1em
  line-height: 1.6
  opacity: 0.9
  margin-bottom: 24px

.project-footer
  margin-top: 16px

// gold names for favourites in the sidebar. :deep reaches the labels, which n-tree renders
.tree-sidebar :deep(.favourite-name)
  color: #e6c04a

// faint gold wash for favourite projects, strongest at the top left
$favourite-wash: linear-gradient(135deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.05) 60%)

.card.favourite
  background-image: $favourite-wash
  border: 1px solid rgba(212, 175, 55, 0.45)

// in the tree view the wash reaches past the content and fades out, so a favourite lines up with the other projects
.project-details.favourite
  position: relative
  isolation: isolate
  &::before
    content: ''
    position: absolute
    inset: -8px -24px
    z-index: -1
    background-image: $favourite-wash
    mask-image: linear-gradient(to right, transparent, #000 24px calc(100% - 24px), transparent), linear-gradient(to bottom, transparent, #000 24px calc(100% - 24px), transparent)
    mask-composite: intersect
  // the gold wash lifts the background, so the date needs more opacity to keep 4.5:1
  .post-date
    opacity: 0.85

.empty-selection
  display: flex
  justify-content: center
  align-items: center
  height: 400px
  opacity: 0.7
</style>
