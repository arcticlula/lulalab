<template>
  <div class="home">
    <section class="intro">
      <div class="intro-head">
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
        <n-h1 class="home-title">Lulalab</n-h1>
      </div>
      <n-p>
        Hey I'm Luis, a web developer and electronics enthusiast.
        Lately that means taking old consoles and phones apart to see how they tick,
        then building boards and web apps around what I find.
      </n-p>
      <n-p>
        Feel free to browse my <router-link to="/projects">projects</router-link>
        or check out my <router-link to="/cv">CV</router-link>.
      </n-p>
    </section>

    <section v-if="favouriteProjects.length" class="shelf favourites" aria-labelledby="favourites-title">
      <n-h2 id="favourites-title" class="shelf-title">Favourite Projects</n-h2>
      <div class="cards lead">
        <ProjectCard v-for="project in favouriteProjects" :key="project.routeName" :project="project" size="lead" />
      </div>
    </section>

    <section class="shelf recent" :aria-labelledby="recentProjects.length ? 'recent-title' : undefined">
      <n-h2 v-if="recentProjects.length" id="recent-title" class="shelf-title">Recent Projects</n-h2>
      <div v-if="recentProjects.length" class="cards compact">
        <ProjectCard v-for="project in recentProjects" :key="project.routeName" :project="project" size="compact" />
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
// spacing: 8 / 16 inside a group, 24 between cards, 64 between groups.
// Wide: the intro and the bench photo share the first row, the shelves follow.
// Narrow: one column, and the photo closes the page after the shelves.
.home
  max-width: 1080px
  margin: 0 auto
  padding: 24px 0 0
  display: grid
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)
  grid-template-areas: "intro photo" "favourites favourites" "recent recent" "footer footer"
  column-gap: 48px

.intro
  grid-area: intro
  align-self: center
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

.intro-head
  display: flex
  align-items: center
  gap: 24px
  margin-bottom: 24px

// the site's heading signature (accent colour, complementary wavy underline) at display size
.intro-head .home-title
  margin: 0
  font-size: clamp(2.5rem, 4.6vw, 3.75rem)
  font-weight: 700
  line-height: 1.1
  letter-spacing: -0.02em
  text-wrap: balance
  color: var(--semi-title)
  text-decoration: var(--semi-title-decoration)
  text-decoration-thickness: 0.05em
  text-underline-offset: 0.18em

.avatar
  flex: 0 0 auto
  width: 96px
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

.favourites
  grid-area: favourites

.recent
  grid-area: recent

.shelf-title
  margin: 0 0 16px
  font-size: 1.3em
  font-weight: 600
  line-height: 1.3
  text-wrap: balance

.cards
  display: grid
  gap: 24px

.cards.lead
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr))

.cards.compact
  grid-template-columns: repeat(3, minmax(0, 1fr))
  gap: 20px

@container (max-width: 720px)
  .cards.compact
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
  grid-area: footer
  margin-top: 64px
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

// The photo's dark edges don't match the page, so they fade out instead of ending in a box
.home-photo
  grid-area: photo
  align-self: center
  position: relative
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

@media (max-width: 899px)
  .home
    grid-template-columns: minmax(0, 1fr)
    grid-template-areas: "intro" "favourites" "recent" "photo" "footer"

  .home-photo
    margin-top: 64px

// touch: 44px to hit for the two actions under the shelves
@media (pointer: coarse)
  .view-all-link, .random-btn
    min-height: 44px

// the site's phone base is 12px; the home page reads at 14px, and the intro at 15px
@media (max-width: 639px)
  .home
    padding: 16px 0
    font-size: 14px

  .intro .n-p
    font-size: 15px

  .shelf
    margin-top: 48px

  // bleeds past the 16px page margin to the screen edges
  .home-photo
    margin: 48px -16px 0
</style>
