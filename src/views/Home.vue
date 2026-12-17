<template>
  <div class="home">
    <section class="intro">
      <!-- the page's name for screen readers and search; the intro itself says who this is -->
      <n-h1 class="visually-hidden">Lulalab</n-h1>
      <div class="avatar">
        <picture v-if="!failedAvatarAvif">
          <source :srcset="media.avatarAvif" type="image/avif" />
          <img
            :src="media.avatar"
            width="2000"
            height="2337"
            @error="failedAvatarAvif = true"
            alt="Esta camisola foi roubada no labirinto :/"
          />
        </picture>
        <img
          v-else
          :src="media.avatar"
          width="2000"
          height="2337"
          alt="Esta camisola foi roubada no labirinto :/"
        />
      </div>
      <div class="intro-text">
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
    </section>

    <section v-if="favouriteProjects.length" class="shelf favourites" aria-labelledby="favourites-title">
      <n-h2 id="favourites-title" class="shelf-title">Favourite Projects</n-h2>
      <div class="cards">
        <ProjectCard v-for="project in favouriteProjects" :key="project.routeName" :project="project" />
      </div>
    </section>

    <section class="shelf recent" :aria-labelledby="recentProjects.length ? 'recent-title' : undefined">
      <n-h2 v-if="recentProjects.length" id="recent-title" class="shelf-title">Recent Projects</n-h2>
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
// one column: a short intro, the two shelves, then the bench photo and the footer close the page.
// Spacing: 8 / 16 inside a group, 20 between cards, 64 between groups.
.home
  max-width: 1080px
  margin: 0 auto
  padding: 40px 0 0

.visually-hidden
  position: absolute
  width: 1px
  height: 1px
  margin: -1px
  overflow: hidden
  clip-path: inset(50%)
  white-space: nowrap

.intro
  display: flex
  align-items: center
  gap: 24px

.intro-text
  max-width: 65ch

  .n-p
    font-size: 1.1em
    line-height: 1.6
    text-align: left
    text-wrap: pretty
    hyphens: manual
    &:last-child
      margin-bottom: 0

  // links in the prose: the accent, underlined so colour isn't the only cue
  .n-p a
    color: var(--semi-title)
    font-weight: bold
    text-decoration: underline
    text-decoration-thickness: 1px
    text-underline-offset: 4px
    transition: text-decoration-thickness 0.2s
    &:hover
      text-decoration-thickness: 2px

.avatar
  flex: 0 0 auto
  width: 80px
  aspect-ratio: 1
  border-radius: 50%
  overflow: hidden
  border: 1px solid rgba(255, 255, 255, 0.12)
  img
    display: block
    width: 100%
    height: 100%
    object-fit: cover
    object-position: 50% 30%

.shelf
  container-type: inline-size
  margin-top: 64px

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
.view-all-link
  display: inline-flex
  align-items: center
  gap: 6px
  text-decoration: none
  color: #cecece
  font-weight: bold
  transition: color 0.2s
  &:hover
    color: var(--semi-title)

.home-footer
  margin-top: 48px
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
  display: inline-flex
  align-items: center
  gap: 6px
  padding: 0
  border: 0
  background: none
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
// It keeps its 3:2 shape (the bulb is placed in % of it) and narrows so it is never taller than 65% of the window.
.home-photo
  position: relative
  width: min(100%, 65vh * 1.5)
  margin: 80px auto 0
  mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent), linear-gradient(to bottom, transparent, #000 15%, #000 85%, transparent)
  mask-composite: intersect

  img
    display: block
    width: 100%
    height: auto
    aspect-ratio: 3 / 2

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

// touch: 44px to hit for the two actions under the shelves
@media (pointer: coarse)
  .view-all-link, .random-btn
    min-height: 44px

// the site's phone base is 12px; the home page reads at 14px, and the intro at 15px
@media (max-width: 639px)
  .home
    padding: 16px 0
    font-size: 14px

  .intro
    align-items: flex-start
    gap: 16px

  .avatar
    width: 56px

  .intro-text .n-p
    font-size: 15px

  .shelf
    margin-top: 48px

  // bleeds past the 16px page margin to the screen edges
  .home-photo
    width: auto
    margin: 56px -16px 0
</style>
