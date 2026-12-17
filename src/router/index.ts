import { createRouter, createWebHashHistory, RouteRecordRaw } from "vue-router";
import HomeView from "../views/Home.vue";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    name: "home",
    component: HomeView,
    meta: {
      background: 'crosshatch'
    }
  },
  {
    path: "/projects",
    name: "projects",
    component: () => import("../views/Projects.vue"),
    meta: {
      background: 'crosshatch'
    },
    children: [
      {
        path: 'fm-transmitter',
        name: 'fm-transmitter',
        component: () => import("../views/projects/FMTransmitter.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'mondays',
        name: 'mondays',
        component: () => import("../views/projects/Mondays.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'wtf',
        name: 'wtf',
        component: () => import("../views/projects/WTF.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'things',
        name: 'things',
        component: () => import("../views/projects/Things.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'goalie-rotation-timer',
        name: 'goalie-rotation-timer',
        component: () => import("../views/projects/GoalieRotationTimer.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'dumb-le-door',
        name: 'dumb-le-door',
        component: () => import("../views/projects/DumbLeDoor.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'mood-light',
        name: 'mood-light',
        component: () => import("../views/projects/MoodLight.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'netscore',
        name: 'netscore',
        component: () => import("../views/projects/Netscore.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'netscore-v2',
        name: 'netscore-v2',
        component: () => import("../views/projects/NetscoreV2.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'netscore-v3',
        name: 'netscore-v3',
        component: () => import("../views/projects/NetscoreV3.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'walkman-remote',
        name: 'walkman-remote',
        component: () => import("../views/projects/WalkmanRemote.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'soundscope',
        name: 'soundscope',
        component: () => import("../views/projects/Soundscope.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'space-impact',
        name: 'space-impact',
        component: () => import("../views/projects/SpaceImpact.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'ps2-multitap',
        name: 'ps2-multitap',
        component: () => import("../views/projects/PS2Multitap.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'lulalab',
        name: 'lulalab',
        component: () => import("../views/projects/Lulalab.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'comando-rita',
        name: 'comando-rita',
        component: () => import("../views/projects/ComandoRita.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'home-openscad',
        name: 'home-openscad',
        component: () => import("../views/projects/HomeOpenSCAD.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'plant-sniffer',
        name: 'plant-sniffer',
        component: () => import("../views/projects/PlantSniffer.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'foosball-goal-counter',
        name: 'foosball-goal-counter',
        component: () => import("../views/projects/FoosballGoalCounter.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'ian',
        name: 'ian',
        component: () => import("../views/projects/Ian.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'bat-charger',
        name: 'bat-charger',
        component: () => import("../views/projects/BatCharger.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'better-courts',
        name: 'better-courts',
        component: () => import("../views/projects/BetterCourts.vue"),
        meta: { background: 'black' }
      },
      {
        path: 'to-do',
        name: 'toDo',
        component: () => import("../views/projects/toDo.vue"),
        meta: { background: 'black' }
      }
    ],
  },
  {
    path: "/logs",
    name: "logs",
    component: () => import("../views/Logs.vue"),
    meta: {
      background: 'crosshatch'
    }
  },
  {
    path: "/cv",
    name: "cv",
    component: () => import("../views/CVWrapper.vue"),
    meta: {
      background: 'cv'
    }
  },
  {
    path: "/rants",
    name: "rants",
    component: () => import("../views/Rants.vue"),
    meta: {
      background: 'crosshatch'
    }
  },
  {
    path: "/ideas",
    name: "ideas",
    component: () => import("../views/Ideas.vue"),
    meta: {
      background: 'crosshatch'
    }
  },
  {
    path: "/about",
    name: "about",
    component: () => import("../views/About.vue"),
    meta: {
      background: 'crosshatch'
    }
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else if (to.hash) {
      return { el: to.hash, top: 24, behavior: 'smooth' };
    } else {
      return { top: 0 };
    }
  }
});

// After a deploy, a tab still open on the old build asks for page chunks that no longer exist.
// Reload once onto the page it was going to, which fetches the new build.
const CHUNK_RELOAD_KEY = 'chunk-reload';
router.onError((error, to) => {
  const isChunkError = /dynamically imported module|Importing a module script failed|Loading chunk/i.test(String(error?.message));
  if (!isChunkError || sessionStorage.getItem(CHUNK_RELOAD_KEY) === to.fullPath) return;
  sessionStorage.setItem(CHUNK_RELOAD_KEY, to.fullPath);
  window.location.hash = to.fullPath;
  window.location.reload();
});
router.afterEach(() => sessionStorage.removeItem(CHUNK_RELOAD_KEY));

export default router;