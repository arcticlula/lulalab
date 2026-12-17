<template>
  <ProjectTemplate id="lulalab" :media="media">
    <span class="squid-ink">Well, this is a little meta.</span>
    <n-p class="squid-semi-title">The Story</n-p>
    <n-p>
      I've been creating things for a while, usually starts with a random idea or with something I need that does not exist - or it does and I just prefer to build it my way.
      Luckily I used to took photos of most of the stuff i worked on so I just needed to put it all together somehow - cue to here <span class="squid-text-alt">Helloooo!!</span>. 
      Since most of my projects involve a combination of software, hardware design and some kind of enclosure I needed to create something that showcased all the work it goes into it.
    </n-p>
    <n-p>
      The only constraint, one that most of my web Apps share is that is no backend, everything is done in the browser.
      Also, the whole thing builds into a folder of static files that sit on GitHub Pages. That costs nothing to run - that was true before i bought my own domain.
    </n-p>

    <n-p class="squid-semi-title">The Board Viewer</n-p>
    <n-p>
      Photos of the PCB and the 3D prints would be quite the nuisance to take since I go through multiple revisions. 
      I already have the model files that I used to prepare the print so I just needed a way to show them. 
      For the PCBs I just export a wrml file from Kicad - usually is >=10MB when exported with all the compoents, so compression is mandatory.
      Ended up going with Draco compressed files <span class="squid-text-alt">(.glb)</span>, rendered using <span class="squid-text-alt">three.js</span> with orbit controls. 
      Part of the 3D viewer is a dropdown that lets you select either the individual parts or the whole assembly. 
      For the PCBs you can see it either as a bare board or the fully assembled board. For the assemblies you can "explode" the view and see how the parts come together.
      It's also lazy loaded when you get near it.
    </n-p>
    <LazyModelViewer :models="models" :height="500" controls
      description="a selection of parts and assemblies from the other pages - use the mouse to pan, two fingers to zoom and the button above to explode the view" />

    <n-p class="squid-semi-title">The AVIF Feature Detection</n-p>
    <n-p>
      There is tons of media here: photos, board renders, schematics and screen recordings. Most pages have a gallery of images and possibily a 3D Viewer, 
      the media downloads start to add up and it's important for the content to be instantely loaded. 
      The most obvious solution would be to find a way to reduce the file size whilst maintaining the quality, so I decided to use the AVIF format since it's widely supported by now.
      Every image/video has it's own AVIF sibling generated next to it, so <span class="squid-text-alt">project/images/board.png</span> has a <span class="squid-text-alt">project/images/avif/board.avif</span>.
    </n-p>
    <n-p>
      AVIF support detection runs once per session, but the components don't block on it - they optimistically ask for the AVIF, and an <span class="squid-text-alt">@error</span> handler swaps that one source
      back to the original and remembers the failure.
    </n-p>
    <n-p>
      Videos get the same treatment. The clips are re-encoded as <strong>animated</strong> AVIF and rendered in an
      <span class="squid-text-alt">&lt;img&gt;</span> tag, with the <span class="squid-text-alt">&lt;video&gt;</span> element kept only as the fallback. 
      Across the whole media folder the AVIF side is about 103 MB against 268 MB of originals, and a browser that supports AVIF only downloads the smaller half.
      The screenshots on this very page are 2.4 MB as JPEG and 316 KB as AVIF.
    </n-p>
    <n-p class="squid-semi-title">Simulators</n-p>
    <n-p>
      The simulators started as a way to test some code - faster to test the menus and display functions <n-a href="https://www.reddit.com/r/grammar/comments/1k39cuz/can_someone_explain_the_use_of_semicolon_i_feel/" target="_blank">;</n-a> not having to flash the device constantly. It ended up proving itself useful and a 
      nice adition to the netscore project pages. Imported as Iframes and only loaded when scrolled into view.
    </n-p>
    <n-p class="squid-semi-title">Small Screens</n-p>
    <n-p>
      Most of the site's responsiveness is handled by CSS - the project grid drops from three columns to one, the project tree's sticky sidebar unsticks
      and stacks above the content, the image carousel gives up its fixed height, the 3D viewer controls stack into a column, body text drops a point
      below 600px, etc.. The image carousel also swaps its side arrows for dots below a 768px screen width - since it will probably be a phone and you can swipe it instead of clicking the arrows.
    </n-p>
    <n-p>
      The CV is the exception, it's normally a three column layout - education on the left, experience on the right, everything else
      in the middle - in a mobile device would be hard since you don't have enough width. 
      So when it is below 800px the whole component is swapped for a
      different one that renders the same data as a single vertical timeline.
    </n-p>

    <n-p class="squid-semi-title">Themes</n-p>
    <n-p>
      Just to give a little customization option to the user and to make use of the way that the colors are defined already - with CSS variables.
      
    </n-p>

    <n-p class="squid-semi-title">Key Features</n-p>
    <n-ul>
      <n-li>Static Site: <span class="squid-text-alt">no need for backend and db so everything runs from here.</span></n-li>
      <n-li>Interactive 3D Viewer: <span class="squid-text-alt">Draco compressed GLB files - to save file size - rendered with three.js, with revision picking, a bare board toggle for the pcbs and an animated explode view for assemblies.</span></n-li>
      <n-li>Renders On Demand: <span class="squid-text-alt">the viewer is lazily imported 200px before it's needed, only runs its render loop while something is actually moving, and stops entirely when scrolled off screen.</span></n-li>
      <n-li>AVIF Support Detection: <span class="squid-text-alt">every image and video on the site resolves to an AVIF sibling by path convention, with a per source fallback on error.</span></n-li>
      <n-li>Two Ways to Browse the Projects: <span class="squid-text-alt">a year grouped tree or a card grid, filterable by clicking any keyword tag, with the choice remembered in localStorage.</span></n-li>
      <n-li>Pick a Theme: <span class="squid-text-alt">the palette is user chosen and persisted, deriving the hover, pressed and complementary underline colors from a single hex - and skipping the picker enough times gets you something you deserve.</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Tech Stack</n-p>
    <n-ul>
      <n-li>Framework: <span class="squid-text-alt">Vue 3 (Composition API)</span></n-li>
      <n-li>Language: <span class="squid-text-alt">TypeScript</span></n-li>
      <n-li>Build Tool: <span class="squid-text-alt">Vite, with auto imported components and composables</span></n-li>
      <n-li>UI Library: <span class="squid-text-alt">Naive UI (dark theme, overridden at runtime with the picked accent color)</span></n-li>
      <n-li>3D: <span class="squid-text-alt">three.js - GLTF/Draco, STL and VRML loaders, OrbitControls and custom modifications</span></n-li>
      <n-li>Styling: <span class="squid-text-alt">SASS, plus a CSS variable driven palette and a CRT interlace overlay over the whole page</span></n-li>
      <n-li>Routing: <span class="squid-text-alt">Vue Router in hash mode, with lazily imported project pages</span></n-li>
      <n-li>Hosting: <span class="squid-text-alt">GitHub Pages with a redirect to lulalab.pt</span></n-li>
    </n-ul>

    <n-p class="squid-semi-title">Challenges &amp; Lessons Learned</n-p>
    <n-p>
      The viewer was where most of the time went in the beginning. Biggest problems were finding a good lighting setup to showcase the models 
      and adding features almost always broke an existing one. After playing with the site for a bit, a slowdown was very noticeable and that is 
      when i started to dwelve deeper into web performance - loading when needed, unloading when not needed, stopping loops when not rendering.
    </n-p>
    <n-p>
      Regarding the AVIF debacle, my first instinct was to detect support properly and only then decide what to request, which
      means every image on the page waits for a promise that resolves the same way for 95% of visitors. 
      Asking for AVIF right away and handling the failure turned out to be faster (and less code).
    </n-p>

    <n-p class="squid-semi-title">Links</n-p>
    <n-ul>
      <n-li><n-a href="https://github.com/arcticlula/lulalab" target="_blank">[GitHub Repository]</n-a></n-li>
      <n-li><n-a href="https://lulalab.pt/" target="_blank">[Live Site]</n-a></n-li>
      <n-li><router-link :to="{ name: 'netscore-v3' }"><n-a>[A page using the board viewer]</n-a></router-link></n-li>
    </n-ul>
  </ProjectTemplate>
</template>

<script setup lang="ts">
import { ref } from 'vue';

import LazyModelViewer from '../../components/LazyModelViewer.vue';
import ProjectTemplate from '../../components/ProjectTemplate.vue';
import { netscoreBoardModel, netscoreV3Assembly } from '../../data/netscore';
import { IMedia, ICascadeCategory } from '../../models/media';

const media = ref<IMedia[]>([
  { type: 'image', src: 'lulalab/images/projects-grid.jpg', description: "projects grid view - gotta love the infinite mirror effect" },
  { type: 'image', src: 'lulalab/images/projects-tree.jpg', description: "projects tree view - all my projects grouped by year" },
  { type: 'video', src: 'lulalab/videos/3dviewer.mp4', description: "3D viewer - you can see all the 3d models and pcbs pertaining to a project and interact with them" },
  { type: 'image', src: 'lulalab/images/simulator.jpg', description: "the netscore simulator in a volleyball match - big digits are the points and the smaller ones the sets" },
  { type: 'image', src: 'lulalab/images/responsive-cv.jpg', description: "the cv page changes layout when in mobile view" },
  { type: 'image', src: 'lulalab/images/themes.jpg', description: "themes - the title, the timeline and the crt scanlines try to follow the main theme color" }
]);

const models = ref<ICascadeCategory[]>([
  {
    key: 'll-assembly',
    label: 'Assembly',
    children: [
      { ...netscoreV3Assembly(), label: 'Netscore V3' }
    ]
  },
  {
    key: 'll-pcb',
    label: 'PCB',
    children: [
      netscoreBoardModel('display-board', 'Display Board (Netscore)', 'small'),
      {
        key: 'll-pcb-goalie-rotation-timer',
        label: 'Goalie Rotation Timer',
        children: [
          { key: 'll-pcb-goalie-rotation-timer-v1.0', label: '1.0', src: 'goalie-rotation-timer/models/pcb/Goalie-Rotation-Timer-v1.0.glb' },
          { key: 'll-pcb-goalie-rotation-timer-v2.0', label: '2.0', src: 'goalie-rotation-timer/models/pcb/Goalie-Rotation-Timer-v2.0.glb' }
        ]
      }
    ]
  },
  {
    key: 'll-parts',
    label: 'Parts',
    children: [
      {
        key: 'll-part-speaker-scroll',
        label: 'Speaker Scroll (Netscore V3)',
        children: [
          { key: 'll-part-speaker-scroll-v1.0', label: '1.0', src: 'netscore-v3/models/inner/inner-speaker-left-scroll-v1.0.stl',
            leftSrc: 'netscore-v3/models/inner/inner-speaker-left-scroll-v1.0.stl',
            rightSrc: 'netscore-v3/models/inner/inner-speaker-right-scroll-v1.0.stl', colorHex: '0xbcd8ec' },
          { key: 'll-part-speaker-scroll-v1.1', label: '1.1', src: 'netscore-v3/models/inner/inner-speaker-left-scroll-v1.1.stl',
            leftSrc: 'netscore-v3/models/inner/inner-speaker-left-scroll-v1.1.stl',
            rightSrc: 'netscore-v3/models/inner/inner-speaker-right-scroll-v1.1.stl', colorHex: '0xbcd8ec' },
          { key: 'll-part-speaker-scroll-v1.2', label: '1.2', src: 'netscore-v3/models/inner/inner-speaker-left-scroll-v1.2.stl',
            leftSrc: 'netscore-v3/models/inner/inner-speaker-left-scroll-v1.2.stl',
            rightSrc: 'netscore-v3/models/inner/inner-speaker-right-scroll-v1.2.stl', colorHex: '0xbcd8ec' },
          { key: 'll-part-speaker-scroll-v1.21', label: '1.21', src: 'netscore-v3/models/inner/inner-speaker-left-scroll-v1.21.stl',
            leftSrc: 'netscore-v3/models/inner/inner-speaker-left-scroll-v1.21.stl',
            rightSrc: 'netscore-v3/models/inner/inner-speaker-right-scroll-v1.21.stl', colorHex: '0xbcd8ec' }
        ]
      },
      {
        key: 'll-part-body',
        label: 'Body (Netscore V2)',
        children: [
          { key: 'll-part-body-small-v1.7', label: '1.7', size: 'small', src: 'netscore-v2/models/inner/inner-body-small-v1.7.stl', colorHex: '0xff7f00' },
          { key: 'll-part-body-big-v1.0', label: '1.0', size: 'big', src: 'netscore-v2/models/inner/inner-body-big-v1.0.stl', colorHex: '0xff7f00' }
        ]
      },
      {
        key: 'll-part-bridge',
        label: 'Bridge (Foosball Goal Counter)',
        children: [
          { key: 'll-part-bridge-v2.0', label: '2.0', src: 'foosball-goal-counter/models/bridge/matrecos-bridge-v2.0.stl', colorHex: '0x00aa55' },
          { key: 'll-part-bridge-v2.2', label: '2.2', src: 'foosball-goal-counter/models/bridge/matrecos-bridge-v2.2.stl', colorHex: '0x00aa55' },
          { key: 'll-part-bridge-v2.3', label: '2.3', src: 'foosball-goal-counter/models/bridge/matrecos-bridge-v2.3.stl', colorHex: '0x00994d' },
          { key: 'll-part-bridge-v2.4', label: '2.4', src: 'foosball-goal-counter/models/bridge/matrecos-bridge-v2.4.stl', colorHex: '0x008f48' }
        ]
      },
      {
        key: 'll-part-top',
        label: 'Top (Plant Sniffer)',
        children: [
          { key: 'll-part-top-v0.1', label: '0.1', src: 'plant-sniffer/models/plant-sniffer-top-v0.1.stl', colorHex: '0xff7f00' },
          { key: 'll-part-top-v0.5', label: '0.5', src: 'plant-sniffer/models/plant-sniffer-top-v0.5.stl', colorHex: '0xff7f00' },
          { key: 'll-part-top-v0.51', label: '0.51', src: 'plant-sniffer/models/plant-sniffer-top-v0.51.stl', colorHex: '0xff7f00' },
          { key: 'll-part-top-v0.8', label: '0.8', src: 'plant-sniffer/models/plant-sniffer-top-v0.8.stl', colorHex: '0xff7f00' },
          { key: 'll-part-top-v1.0', label: '1.0', src: 'plant-sniffer/models/plant-sniffer-top-v1.0.stl', colorHex: '0xff7f00' }
        ]
      }
    ]
  }
]);
</script>

<style scoped lang="sass">
</style>
