# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Lulalab (lulalab.pt, formerly "electrolula"): a personal portfolio site with hardware/software projects, build logs and a CV. It is a static Vue 3 + TypeScript SPA built with Vite, using Naive UI for the UI and three.js for an in-page 3D model/PCB viewer. It is deployed to GitHub Pages.

## Commands

- `npm run dev`: Vite dev server on http://localhost:5173
- `npm run build`: `vue-tsc` type check, then `vite build` into `dist/`
- `npx vue-tsc`: type check only. `strict`, `noUnusedLocals` and `noUnusedParameters` are on, so an unused import fails the build.
- `npm run preview`: serve the built `dist/`
- `npm run deploy`: builds, then pushes `dist/` to the `gh-pages` branch. `public/CNAME` holds the custom domain.

There is no linter and no test suite. The type check is the only static check. `test.js` at the root is a scratch file.

## Architecture

### Build setup (`vite.config.ts`)

- `unplugin-auto-import` auto-imports the `vue` and `vue-router` APIs. `unplugin-vue-components` with `NaiveUiResolver` auto-registers every `n-*` component, so Naive UI components are used in templates without imports. The generated `auto-imports.d.ts` and `components.d.ts` are rewritten on dev/build. Don't edit them by hand.
- `base: "./"` makes the same build work at a domain root and under a GitHub Pages project path. Public assets are referenced with relative paths and no leading slash (`'netscore-v3/images/...'`). Use `import.meta.env.BASE_URL` where an absolute base is needed (for example, the Draco decoder path).
- The router uses hash history (`createWebHashHistory`) because the site is hosted as static files.
- `three` is aliased and deduped so that only one instance gets bundled.

### Layout, routing, theming

- In `src/router/index.ts`, every project page is a child route of `/projects`. `Projects.vue` renders the listing (grid/tree toggle that opens on the grid, keyword filter) only when `$route.name === 'projects'`. On a child route it renders just its `<router-view>`.
- `route.meta.background` selects a background from `backgroundDefinitions` in `App.vue`.
- `App.vue` wraps the app in `n-config-provider` with `darkTheme` plus the overrides from `src/themes/custom.ts`. The colour button in the header opens `ColorPickerModal`, which saves the picked accent color in localStorage (it does not open by itself on a first visit). It writes CSS custom properties (`--title`, `--semi-title`, `--theme-button`, `--background-color`) on `:root`, and the global `.squid-*` classes in `src/style.sass` read them. Page headings use `squid-semi-title`, secondary inline text uses `squid-text-alt`, and so on. Don't hardcode accent colors.
- Mobile breakpoints: 800px in the SASS media queries, 768px in `useMobileDetection`. `CVWrapper` switches between `CV.vue` and `CVResponsive.vue` with CSS. Both read `src/data/cv.ts`.

### Adding a project

A new project touches three places:

1. `src/data/projects.ts`: a `projectData` entry with the metadata, the card thumbnail and a `routeName`. `scores` rates the project 1 to 5 in `hardware`, `software` and `printing`. The ratings are internal and never shown. A project lists under each of the Hardware / Software / 3D Printing filters it has a score for. With no filter picked, every project is listed. `favourite: <level>` (1 and up) gives it a faint gold background in both views and a gold name in the tree view's sidebar, and the grid view lists higher levels first. Then, with one or more filters picked, it lists the highest sum of the picked filters' scores. The tree view stays in date order. Projects with the same `family` are versions of each other (Netscore V1 to V3, labelled by `version`). They share the version timeline on their pages and one grid card, which opens on the highest favourite (then the newest) and has a picker for the other versions. A card ranks by its best member. `group: <family>` puts a related project that isn't a version on that grid card but keeps it off the timeline. The tree view lists every version on its own. `hidden: true` keeps the project off the listings and the home page's random pick, but its route still works. The home page shows the three highest favourites as cards under "Some of My Favourite Projects", then the three newest of the rest under "Most Recent Projects". Both shelves take one project per family or group, and leave out the site's own entry (`lulalab`).
2. `src/router/index.ts`: a child route under `/projects` whose `name` equals `routeName`.
3. `src/views/projects/<Name>.vue`: the page content, wrapped in `<ProjectTemplate id="<routeName>" :media="media" :models="models">`. The template looks up the name, date, status and description in `projectData` by `id`. The page supplies the prose (default slot), `IMedia[]` for the carousel and `ICascadeCategory[]` for the 3D viewer.

Assets go under `public/<slug>/{images,videos,models,schematics}`. The folder slug doesn't always match the `routeName` (for example, `home-scad` holds the assets for `home-openscad`).

### Media and AVIF

`MediaCarousel` uses `useAvif` to request an AVIF sibling for any file under an `images/` or `videos/` folder: `x/images/pcbs/a.jpg` becomes `x/images/pcbs/avif/a.avif`. If that request fails, the carousel falls back to the original file. Videos are shown as animated AVIF, with the mp4 as the fallback. New media should get an `avif/` counterpart next to it. A missing one only costs a failed request. `LazyImage` does the same for a single inline image, with a description in the gallery's style.

### 3D model viewer

`src/components/ModelViewer.vue` is the largest and most involved component. It is an async component, and `ProjectTemplate` and `LazyModelViewer` mount it only once it scrolls near the viewport, because each instance holds its own WebGL context.

The model tree types are in `src/models/media.ts`:

- `ICascadeCategory` nodes form the category cascader. The `children` of a selected item are its **versions**, which fill the version dropdown. `isDefault` sets the version that opens first; without it, the last version opens.
- A version with `isGroup: true` is an **assembly**. All of its children load together into one shared frame, placed by `scale`/`position`/`rotation`. The assembly shows a Parts checklist (`partGroup` merges rows, `defaultHidden` starts a part unchecked) and has an exploded view (`explodeOffset`, `explodeRotation`, `rotationPivot`). A `variant` on a part loads it only in that variant, and parts without one are common. When the parts name two or more variants, the assembly shows a "Variant" radio. It opens on the first variant named.
- `bareSrc` enables the "Bare board" toggle, `leftSrc`/`rightSrc` enable the "Side" toggle, and `size: 'small' | 'big'` enables the "Size" toggle. On a category, `orientation` rotates every version the same way and `view` sets the direction the camera opens from.
- `highlights` on a version tints every surface inside a box, whichever part it belongs to. The box is in the assembly frame, before `orientation`. The Netscore V3 log uses one to show where a part clashes.
- Loaders by extension:
  - `.stl`: flat-shaded material from `colorHex`/`opacity`.
  - `.glb`/`.gltf`: GLTFLoader with Draco. A `colorHex` replaces the baked materials. Board exports without one keep their KiCad materials.
  - `.wrl`/`.vrml`: legacy format.
- The Draco decoder is served from `public/draco/`. It must be the **gltf** build of the decoder (see `tools/stl2glb/README.md`).

The Netscore PCBs are shared by the three Netscore pages. The files are in `public/netscore-common/models/pcb/`, and `netscorePcbModels(generation)` in `src/data/netscore.ts` builds the PCB tree for each page. Add a board revision there, not in each page.

Units only matter once parts share an assembly frame:

- Onshape STL/GLB parts are in mm, Z up, and need no placement.
- KiCad board GLBs are in metres around the sheet origin, so assemblies place them with `scale: 1000, position: { x: -100, y: 100, ... }`.

The details and the one exception are in the "Units and origin" section of `tools/wrl2glb/README.md`. `netscoreV3Assembly()` in `src/data/netscore.ts` is the reference example.

### Asset conversion (`tools/`)

- `tools/stl2glb/`: welds a heavy Onshape STL in Python, then compresses it to a Draco GLB with `@gltf-transform/cli`. This is worth doing only for heavy parts.
- `tools/wrl2glb/`: converts a KiCad VRML export to GLB. The conversion runs in a browser page (`convert.html`, copied to the project root while it runs under `npm run dev`), which posts the result to `saver.py` on port 8907. The output is then Draco-compressed. This pipeline exists because KiCad 10's native GLB export renders black or see-through in three.js.
- `tools/pcb-layers/`: makes a top-view carousel animation of a KiCad board. It shows the assembled board, then the bare board, then each copper layer from F.Cu to B.Cu, as an animated AVIF with alpha plus an mp4 fallback. The board GLBs hold only the outer layers, so this script plots the inner ones from the board file.
- `tools/scope2json/`: digitizes Hantek scope screenshots (800x480 BMP) into per-channel min/max JSON for `ScopeViewer`. The scale settings are read off each screenshot by hand into a manifest (`netscore-v3.json`).
- `tools/space-impact-gameplay/`: records games played in the Space Impact browser build as per-tick input, then replays them through the page's own renderer into a cut gameplay video (mp4 + AVIF). The recordings replay exactly because the game is deterministic.

The READMEs give the exact commands, flags and verification steps. Follow them rather than improvising.

### Logs

`/logs` is a single feed. `src/data/logs.ts` lists the entries. `LogLoader` dynamically imports `src/views/logs/<componentName>.vue` when an entry comes near the viewport and unloads it when it moves far away, keeping its height. Content above the reader must not change height once it's laid out, or the page moves under them (browser scroll anchoring doesn't catch it while they scroll, and Safari has none). So `LazyImage` loads with its log rather than lazily, `LazyModelViewer` reserves its mounted height, and `Logs.vue` re-aims a jump to an entry (a `#log-` link or a tree click) while the entries above it load. Log pages use `LogTemplate`, embed 3D views with `LazyModelViewer`, whose viewer controls are off by default (`explode` keeps only the explode toggle), and embed single photos with `LazyImage`. `ScopeViewer` embeds scope captures from `tools/scope2json` on a canvas, with channel toggles, zoom/pan and a hover readout. It fetches its JSON once it scrolls near the viewport. Each `IScopeView` (`src/models/scope.ts`) lists one acquisition. Several captures in one view must be the same record at different timebases, and the finest is drawn on top. `Lorem1` and `Lorem2` are placeholder entries. `.gitignore` anchors `/logs` so that `src/views/logs/` stays tracked.

#### Log assets

A log's assets never go in the project's own folder (`public/<slug>/`). Each project has a separate logs folder, and inside it every asset type has one folder per log: `public/<project>-logs/{images,videos,models,scope}/<log>/`.

- `<log>` is the log's name in snake_case: `build_log_1`, `proof_of_concept`. All of a log's assets use the same `<log>` name. `netscore-logs` is shared by the Netscore generations, so its folders start with the generation (`v3_build_log`, `v3_build_log_2`).
- The `avif/` folder goes inside the log's folder, next to the files: `ps2-multitap-logs/images/build_log_1/avif/`.
- A photo or video that the project page also shows is copied, with its AVIF, so the page and the log each have their own.
- Models and schematics the project already has are referenced from the project's folder. A model goes in the log's folder only when the log needs a different version of it.

### Embedded simulators

`public/netscore*/component/` holds prebuilt standalone scoreboard simulators (`index.html` plus `build/netscore.js` and `.wasm`). They are not part of this Vite build. Pages embed them with `LazyIframe`, which sets the iframe `src` only when it scrolls into view.

### Other folders

- `docs/`: PDF exports of the original project write-ups, used as source material for the project pages.
- `dist/`: build output (gitignored).

## Conventions

- Comments are short and say what the code does, or why a value that isn't obvious is what it is. They don't narrate history or changes ("changed this because…", "now does X instead of Y").
- Project page prose is written in first person and informally, in the owner's voice. Match that tone when editing it.
