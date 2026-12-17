<template>
  <div class="home">
    <div class="home-container">
      <div class="avatar-container">
        <n-avatar :size="250" round bordered>
          <picture v-if="!failedAvif">
            <source srcset="/home/avif/eu.avif" type="image/avif" alt="Esta camisola foi roubada no labirinto :/" />
            <img
              src="/home/eu.jpg"
              @error="failedAvif = true"
              alt="Esta camisola foi roubada no labirinto :/"
              style="width: 100%; height: 100%; object-fit: contain;"
            />
          </picture>
          <img
            v-else
            src="/home/eu.jpg"
            alt="Esta camisola foi roubada no labirinto :/"
            style="width: 100%; height: 100%; object-fit: contain;"
          />
        </n-avatar>
      </div>
      <div class="description-container">
        <n-h1>Welcome!</n-h1>
        <n-p>
          Hey I'm Luis, a web developer and electronics enthusiast. 
          This website is a showcase of my personal projects, from hardware 
          tinkering to full-stack web applications.
        </n-p>
        <n-p>
          Feel free to browse my <router-link to="/projects">projects</router-link> 
          or check out my <router-link to="/cv">CV</router-link>.
          If something here helped you out or you want to see more content, you can always
          <a href="https://buymeacoffee.com/lulalab" target="_blank" rel="noopener">buy me a coffee</a> ☕
        </n-p>
      
        <div class="featured-projects">
          <n-h3 style="margin-top: 16px; margin-bottom: 16px; font-weight: 600;">Favourite Projects</n-h3>
          <n-flex gap="12px" align="center">
            <router-link
              v-for="project in favouriteProjects"
              :key="project.routeName"
              :to="{ name: project.routeName }"
              class="project-btn"
            >
              <n-button secondary type="primary" size="small" round>
                {{ project.name }}
              </n-button>
            </router-link>
          </n-flex>

          <n-h3 style="margin-top: 24px; margin-bottom: 16px; font-weight: 600;">Recent Projects</n-h3>
          <n-flex gap="12px" align="center">
            <router-link 
              v-for="project in recentProjects" 
              :key="project.routeName" 
              :to="{ name: project.routeName }"
              class="project-btn"
            >
              <n-button secondary type="primary" size="small" round>
                {{ project.name }}
              </n-button>
            </router-link>
          
            <router-link to="/projects" class="view-all-link">
              View all →
            </router-link>

            <n-button text type="warning" @click="goToRandomProject" class="random-btn">
              Pick a Random Project 🎲
            </n-button>
          </n-flex>
        </div>
      </div>
    </div>
    <div class="home-photo">
      <picture>
        <source srcset="/home/avif/DSC_0942v2.avif" type="image/avif" />
        <img src="/home/DSC_0942v2.jpg" alt="My workbench" />
      </picture>
      <router-link v-if="showNotes" to="/ideas" class="bulb" aria-label="Ideas" title="ideas" @click="markIdeasFound">
        <n-icon><Idea /></n-icon>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Idea } from '@vicons/carbon';
import { projectData, type Project } from '../data/projects';
import { useFound } from '../composables/useFound';
import { showNotes } from '../data/notes';

const failedAvif = ref(false);
const router = useRouter();
const { markFound: markIdeasFound } = useFound('ideas');

const visibleProjects = computed(() => projectData.filter(p => !p.hidden));

const newestFirst = (a: Project, b: Project) => b.date.localeCompare(a.date);

// the three highest favourite levels, newest first within a level
const favouriteProjects = computed(() => {
  return visibleProjects.value
    .filter(p => p.favourite)
    .sort((a, b) => (b.favourite ?? 0) - (a.favourite ?? 0) || newestFirst(a, b))
    .slice(0, 3);
});

// the three newest, leaving out the favourites already listed above
const recentProjects = computed(() => {
  return visibleProjects.value
    .filter(p => !favouriteProjects.value.includes(p))
    .sort(newestFirst)
    .slice(0, 3);
});

function goToRandomProject() {
  const pool = visibleProjects.value;
  const randomProject = pool[Math.floor(Math.random() * pool.length)];
  router.push({ name: randomProject.routeName });
}
</script>

<style scoped lang="sass">
.home
  margin: 0 auto
  padding: 24px 0 0

.home-container
  display: flex
  flex-direction: row
  gap: 40px

.avatar-container
  flex: 0 0 auto 
  display: flex
  justify-content: center
  align-items: center
  
  :deep(.n-avatar__text)
    transform: translateX(-50%) translateY(-40%) scale(2) !important

.description-container
  flex: 1
  display: flex
  flex-direction: column
  justify-content: center
  
  .n-h1
    margin-bottom: 16px

  .n-p
    font-size: 1.1em
    text-align: justify
    hyphens: auto

  .n-p a
    text-decoration: none
    color: #58a6ff
    font-weight: bold
    transition: text-decoration 0.2s
    &:hover
      text-decoration: underline

  .project-btn
    text-decoration: none
    &:hover
      text-decoration: none

  .view-all-link
    text-decoration: none
    color: #888
    font-size: 0.9em
    font-weight: bold
    transition: color 0.2s
    margin-left: 4px
    &:hover
      color: #58a6ff
      text-decoration: none

  .random-btn
    margin-left: auto
    font-weight: bold
    transition: transform 0.2s
    &:hover
      transform: scale(1.05)

// The photo's dark edges don't match the page, so they fade out instead of ending in a box.
// Its width follows the window height so the page fits one screen: 480px is about what the nav, the intro and the spacing take.
.home-photo
  display: flex
  width: 100%
  margin: 0 auto
  mask-image: linear-gradient(to right, transparent, #000 8%, #000 97%, transparent), linear-gradient(to bottom, transparent, #000 45%, #000 88%, transparent)
  mask-composite: intersect
  position: relative

  picture
    width: 100%

  img
    display: block
    width: 100%
    object-fit: cover

// Hangs under the magnifier lamp's ring as if it were the lamp's bulb, barely visible until hovered.
// Placed in % of the photo, which is never cropped (3:2 source shown at 3:2).
.bulb
  position: absolute
  left: 29.3%
  top: 27.6%
  transform: translateX(-50%)
  display: flex
  font-size: clamp(12px, 1.3vw, 20px)
  color: var(--semi-title)
  opacity: 0.08
  transition: opacity 0.4s, filter 0.4s
  &:hover
    opacity: 1
    filter: drop-shadow(0 0 6px var(--semi-title))

@media (max-width: 639px)
  .home
    padding: 16px 0

  .home-container
    flex-direction: column
    align-items: center
    gap: 24px

  // bleeds past the 16px page margin to the screen edges
  .home-photo
    width: auto
    margin: 40px -16px 0

    img
      aspect-ratio: 3 / 2

  .description-container
    .random-btn
      flex: 0 0 100%
</style>