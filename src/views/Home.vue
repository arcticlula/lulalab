<template>
  <div class="home">
    <div class="home-container">
      <div class="avatar-container">
        <n-avatar :size="250" round bordered>
          <picture v-if="!failedAvatarAvif">
            <source :srcset="media.avatarAvif" type="image/avif" />
            <img
              :src="media.avatar"
              @error="failedAvatarAvif = true"
              alt="Esta camisola foi roubada no labirinto :/"
              style="width: 100%; height: 100%; object-fit: contain;"
            />
          </picture>
          <img
            v-else
            :src="media.avatar"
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
        </n-p>
      </div>
    </div>

    <div class="workbench">
      <div class="shelves">
        <section v-if="favouriteProjects.length" class="shelf favourites" aria-labelledby="favourites-title">
          <n-h2 id="favourites-title" class="shelf-title">Some of My Favourite Projects</n-h2>
          <div class="cards">
            <ProjectCard v-for="project in favouriteProjects" :key="project.routeName" :project="project" />
          </div>
        </section>

        <section class="shelf recent" :aria-labelledby="recentProjects.length ? 'recent-title' : undefined">
          <n-h2 v-if="recentProjects.length" id="recent-title" class="shelf-title">Most Recent Projects</n-h2>
          <div v-if="recentProjects.length" class="cards">
            <ProjectCard v-for="project in recentProjects" :key="project.routeName" :project="project" />
          </div>
          <div class="shelf-actions">
            <router-link to="/projects" class="view-all-link">
              View all projects <n-icon><ArrowRight /></n-icon>
            </router-link>
            <button type="button" class="random-btn" @click="goToRandomProject">
              <n-icon><Shuffle /></n-icon>
              Pick a Random Project
            </button>
          </div>
        </section>
      </div>

      <div class="home-photo">
        <picture v-if="!failedPhotoAvif">
          <source :srcset="media.benchAvif" type="image/avif" />
          <img :src="media.bench" width="3000" height="2000" alt="My workbench" @error="failedPhotoAvif = true" />
        </picture>
        <img v-else :src="media.bench" width="3000" height="2000" alt="My workbench" />
        <router-link v-if="showNotes" to="/ideas" class="bulb" aria-label="Ideas" title="ideas" @click="markIdeasFound">
          <n-icon><Idea /></n-icon>
        </router-link>
      </div>
    </div>

    <footer class="home-footer">
      <p>
        Say hi at <a href="mailto:lula.sousa@gmail.com"><n-icon><Email /></n-icon>lula.sousa@gmail.com</a>,
        or find my code on <a href="https://github.com/arcticlula" target="_blank" rel="noopener"><n-icon><LogoGithub /></n-icon>GitHub</a>.
      </p>
      <p>
        If something here helped you out or you want to see more content, you can always
        <a href="https://buymeacoffee.com/lulalab" target="_blank" rel="noopener"><n-icon><Cafe /></n-icon>buy me a coffee</a>.
      </p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowRight, Cafe, Email, Idea, LogoGithub, Shuffle } from '@vicons/carbon';
import { projectData, type Project } from '../data/projects';
import { useFound } from '../composables/useFound';
import { showNotes } from '../data/notes';
import ProjectCard from '../components/ProjectCard.vue';

// bound rather than static, so the template compiler leaves these public/ paths alone; relative for the "./" base
const media = {
  avatar: 'home/eu.jpg',
  avatarAvif: 'home/avif/eu.avif',
  bench: 'home/DSC_0942v2.jpg',
  benchAvif: 'home/avif/DSC_0942v2.avif',
};

const failedAvatarAvif = ref(false);
const failedPhotoAvif = ref(false);
const router = useRouter();
const { markFound: markIdeasFound } = useFound('ideas');

const visibleProjects = computed(() => projectData.filter(p => !p.hidden));

const newestFirst = (a: Project, b: Project) => b.date.localeCompare(a.date);

/** the card a project shares in the projects grid: its group or family, or just itself */
const cardKey = (p: Project) => p.group ?? p.family ?? p.routeName;

/** the first `count` projects, one per family or group */
function onePerCard(projects: Project[], count: number, taken = new Set<string>()) {
  const picked: Project[] = [];
  for (const p of projects) {
    if (picked.length === count) break;
    if (taken.has(cardKey(p))) continue;
    taken.add(cardKey(p));
    picked.push(p);
  }
  return picked;
}

// the site's own entry stays off the shelves: on its home page it would only link to a page about itself
const shelfProjects = computed(() => visibleProjects.value.filter(p => p.routeName !== 'lulalab'));

// the three highest favourite levels, newest first within a level
const favouriteProjects = computed(() => onePerCard(
  shelfProjects.value
    .filter(p => p.favourite)
    .sort((a, b) => (b.favourite ?? 0) - (a.favourite ?? 0) || newestFirst(a, b)),
  3,
));

// the three newest, leaving out the families already shown above
const recentProjects = computed(() => onePerCard(
  [...shelfProjects.value].sort(newestFirst),
  3,
  new Set(favouriteProjects.value.map(cardKey)),
));

function goToRandomProject() {
  const pool = visibleProjects.value;
  if (!pool.length) return;
  const randomProject = pool[Math.floor(Math.random() * pool.length)];
  router.push({ name: randomProject.routeName });
}
</script>

<style scoped lang="sass">
// The avatar sits beside the intro; the shelves line up under the intro text (254px bordered avatar + 40px gap).
.home
  --text-column: 294px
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

// The bench photo lies behind the shelves: the cards cover its dark upper part (the parts bins)
// and the bench shows below them. The photo is 3:2 and as wide as the page, so the room left
// under the shelves for its lower 30% is 0.3 / 1.5 = 20% of the width.
.workbench
  position: relative
  padding-bottom: 20%
  // a dark glass fill, so card text stays readable over the photo
  --card-bg: linear-gradient(rgba(255, 255, 255, 0.03), rgba(255, 255, 255, 0.03)), color-mix(in srgb, var(--background-color) 82%, transparent)
  --card-backdrop: blur(6px)

// cards stop growing at about 350px each
.shelves
  position: relative
  z-index: 1
  max-width: 1080px
  margin: 40px 0 0 var(--text-column)

.shelf
  container-type: inline-size
  & + &
    margin-top: 48px

.shelf-title
  margin: 0 0 16px
  font-size: 1.3em
  font-weight: 600
  line-height: 1.3
  text-wrap: balance

.cards
  display: grid
  grid-template-columns: repeat(3, minmax(0, 1fr))
  gap: 20px

@container (max-width: 720px)
  .cards
    grid-template-columns: minmax(0, 1fr)
    gap: 16px

.shelf-actions
  display: flex
  flex-wrap: wrap
  align-items: center
  justify-content: space-between
  gap: 16px
  margin-top: 24px

// secondary links stay neutral and take the accent on hover
// both actions sit over the bright bench, so they get the cards' glass as a pill
.view-all-link, .random-btn
  display: inline-flex
  align-items: center
  gap: 6px
  padding: 6px 14px
  border-radius: 999px
  border: 1px solid rgba(255, 255, 255, 0.08)
  background: var(--card-bg)
  backdrop-filter: var(--card-backdrop)
  font-weight: bold

.view-all-link
  text-decoration: none
  color: #cecece
  transition: color 0.2s, border-color 0.2s
  &:hover
    color: var(--semi-title)
    border-color: color-mix(in srgb, var(--semi-title) 70%, transparent)

// overlaps the photo's bottom edge, which is dark desk fading out
.home-footer
  position: relative
  z-index: 1
  margin: -5% 0 0 var(--text-column)
  padding: 24px 0 32px
  border-top: 1px solid rgba(255, 255, 255, 0.08)
  color: #a8a8a8
  p
    margin: 0
    max-width: 75ch
    line-height: 1.6
    text-wrap: pretty
  p + p
    margin-top: 8px
  a
    color: #cecece
    font-weight: bold
    text-decoration: none
    white-space: nowrap
    transition: color 0.2s
    &:hover
      color: var(--semi-title)
  // inline with the text, sitting on its baseline like a letter
  .n-icon
    margin-right: 6px
    vertical-align: -0.15em

.random-btn
  color: var(--semi-title)
  font: inherit
  font-weight: bold
  cursor: pointer
  transition: transform 0.2s
  &:hover
    transform: scale(1.05)
  @media (prefers-reduced-motion: reduce)
    transition: none

// The photo's dark edges don't match the page, so they fade out instead of ending in a box.
// The mask is on the image only, so the bulb can sit above the shelves.
.home-photo
  position: absolute
  left: 0
  right: 0
  bottom: 0

  img
    display: block
    width: 100%
    height: auto
    aspect-ratio: 3 / 2
    mask-image: linear-gradient(to right, transparent, #000 8%, #000 97%, transparent), linear-gradient(to bottom, transparent, #000 45%, #000 88%, transparent)
    mask-composite: intersect

// Hangs under the magnifier lamp's ring as if it were the lamp's bulb, barely visible until hovered.
// Placed in % of the photo, which is never cropped (3:2 source shown at 3:2).
.bulb
  position: absolute
  z-index: 2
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

// touch: 44px to hit for the two actions under the shelves
@media (pointer: coarse)
  .view-all-link, .random-btn
    min-height: 44px
    padding-block: 0

// the site's phone base is 12px; the cards and the footer read at 14px
@media (max-width: 639px)
  .home
    padding: 16px 0

  .shelves, .home-footer
    font-size: 14px

  .home-container
    flex-direction: column
    align-items: center
    gap: 24px

  .shelves
    margin: 40px 0 0

  .home-footer
    margin-left: 0

  // Shown 1.5 times the screen width and cropped at its edges, so the bench isn't tiny:
  // the 3:2 photo is then as tall as the screen is wide (page + 32px of margins).
  // The shelves end 22% of the way down it, in the faded top, so the stacked actions stay off the bench.
  .workbench
    padding-bottom: calc((100% + 32px) * 0.78)

  .home-photo
    left: calc(-16px - (100% + 32px) / 4)
    right: calc(-16px - (100% + 32px) / 4)
</style>
