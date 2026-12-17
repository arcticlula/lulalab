<template class="stl-viewer">
  <div class="options-div" v-if="!hideControls || explodeAvailable">
    <div class="select-div">
      <n-cascader v-if="!hideControls" class="select-model" v-model:value="cascaderValue" :options="cascadeOptions" :show-path="true" check-strategy="child"/>
      <n-button class="select-button" @click="toggleExplode" tertiary v-if="explodeAvailable">
        <template #icon>
          <n-icon>
            <ArrowMoveInward20Regular v-if="isExploded" />
            <ArrowMove20Regular v-if="!isExploded" />
          </n-icon>
        </template>
      </n-button>
      </div>
      <template v-if="!hideControls">
      <div class="radio-list" v-if="sizeOptions.length > 1">
        <label class="label"><strong>Size:</strong></label>
        <n-radio-group v-model:value="size">
          <div class="radio-grid">
            <n-radio v-for="option in sizeOptions" :key="option" :value="option">
              {{ SIZE_LABELS[option] }}
            </n-radio>
          </div>
        </n-radio-group>
      </div>
      <div class="radio-list" v-if="versionOptions.length > (selectedVersionIsGroup ? 1 : 0)">
        <label class="label"><strong>Version:</strong></label>
        <n-radio-group v-model:value="selectedVersionSrc" >
          <div class="radio-grid">
              <n-radio v-for="version in versionOptions" :key="version.value" :value="version.value">
                {{ version.label }}
              </n-radio>
          </div>
        </n-radio-group>
      </div>
      <div class="bare-list" v-if="bareCapable">
        <n-checkbox v-model:checked="bare" :disabled="!bareAvailable">Bare board</n-checkbox>
      </div>
      <div class="radio-list" v-if="sideAvailable">
        <label class="label"><strong>Side:</strong></label>
        <n-radio-group v-model:value="side">
          <div class="radio-grid">
            <n-radio value="left">Left</n-radio>
            <n-radio value="right">Right</n-radio>
          </div>
        </n-radio-group>
      </div>
      <div class="radio-list" v-if="variantOptions.length > 1">
        <label class="label"><strong>Variant:</strong></label>
        <n-radio-group :value="variant" @update:value="setVariant">
          <div class="radio-grid">
            <n-radio v-for="option in variantOptions" :key="option" :value="option">
              {{ option }}
            </n-radio>
          </div>
        </n-radio-group>
      </div>
      <div class="checkbox-list" v-if="selectedVersionIsGroup">
      <label class="label"><strong>Parts:</strong></label>
        <div class="checkbox-grid">
            <n-checkbox v-for="entry in partDisplayEntries" :key="entry.key"
              :checked="isPartEntryVisible(entry.partKeys)"
              @update:checked="(visible: boolean) => setPartEntryVisible(entry.partKeys, visible)">
              {{ entry.label }}
            </n-checkbox>
        </div>
    </div>
      </template>

  </div>
  <div ref="viewerContainer" class="viewer"></div>
</template>

<script setup lang="ts">
import { ArrowMove20Regular, ArrowMoveInward20Regular } from '@vicons/fluent';
import * as THREE from 'three';
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { VRMLLoader } from "three/examples/jsm/loaders/VRMLLoader.js";
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { IModel, ICascadeCategory, IHighlight, ModelSize } from '../models/media';

type CascaderOption = {
  label: string;
  value: string;
  children?: CascaderOption[];
};

const props = defineProps<{
  models: ICascadeCategory[],
  backgroundColor?: number,
  disableExplode?: boolean,
  /** viewer only - drops the cascader, version and parts controls, leaving the canvas
   * and, unless disableExplode is set, the explode toggle */
  hideControls?: boolean,
  height?: number
}>();

const viewerContainer = ref<HTMLDivElement | null>(null);

let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let currentGroup: THREE.Group | null = null;
let pivotHelpers: THREE.Group = new THREE.Group();
let loadToken = 0;

let rafId: number | null = null;
let renderRequested = false;
let isVisible = true;
let visibilityObserver: IntersectionObserver | null = null;

const stlLoader = new STLLoader();
const vrmlLoader = new VRMLLoader();

// Draco decoding runs in a worker so loading a big PCB doesn't freeze the page
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath(`${import.meta.env.BASE_URL}draco/`);
dracoLoader.setDecoderConfig({ type: 'wasm' });

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

const selectedPath = ref<string[] | null>(null);
const previousSelectedPath = ref<string[] | null>(null);
const cascaderValue = ref<string | null>(null);

const visibleParts = ref<string[]>([]);
const selectedVersionSrc = ref<string | null>(null);
// show the board with no components on it, when a bare counterpart exists
const bare = ref(false);
// which half of a mirrored part to show, when both halves exist
const side = ref<'left' | 'right'>('left');
// which size to list versions for; unlike bare/side this narrows the version list rather than swapping one file
const size = ref<ModelSize | null>(null);
const SIZES: ModelSize[] = ['small', 'big'];
const SIZE_LABELS: Record<ModelSize, string> = { small: 'Small', big: 'Big' };
// which variant of an assembly to load; parts outside it aren't loaded at all
const variant = ref<string | null>(null);

let currentModuleName: string | null = null;
const isExploded = ref(false);
let originalPositions = new Map<string, THREE.Vector3>();
let originalRotations = new Map<string, THREE.Euler>();
let baseDirections = new Map<string, THREE.Vector3>();
let customExplodeOffsets = new Map<string, { x: number; y: number; z: number }>();
let customExplodeRotations = new Map<string, { x: number; y: number; z: number }>();
let modelSize = 1;

type Tween = {
  mesh: THREE.Object3D;
  startPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  startQuat: THREE.Quaternion;
  endQuat: THREE.Quaternion;
  startTime: number;
};
const EXPLODE_DURATION = 350;
const activeTweens: Tween[] = [];

// shared across every material to avoid a texture upload per mesh
let noiseTexture: THREE.DataTexture | null = null;

function getNoiseTexture() {
  if (noiseTexture) return noiseTexture;

  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < data.length; i++) data[i] = 128 + Math.random() * 40;

  noiseTexture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  noiseTexture.wrapS = noiseTexture.wrapT = THREE.RepeatWrapping;
  noiseTexture.repeat.set(10, 10);
  noiseTexture.needsUpdate = true;
  return noiseTexture;
}

let modelLookupCache = new Map<string, any>();
let partGroupMap = new Map<string, string>();

const cascadeOptions = computed(() => {
  modelLookupCache.clear();
  partGroupMap.clear();

  // Only one level of children shown; versions (leaf nodes with src) appear via radio buttons, not cascader
  const options: CascaderOption[] = (props.models as ICascadeCategory[]).map(top => {
    modelLookupCache.set(top.key, top);
    const hasChildren = top.children && top.children.length > 0;
    if (!hasChildren) {
      return { label: top.label, value: top.key };
    }

    // If all children have src -> these are versions; treat top-level as direct selectable
    const childrenAreVersions = top.children!.every((c: any) => !!c.src);
    if (childrenAreVersions) {
      return { label: top.label, value: top.key };
    }

    const childOpts = top.children!.map((child: any) => {
      modelLookupCache.set(child.key, child);
      partGroupMap.set(child.key, top.key);
      return { label: child.label, value: child.key } as CascaderOption;
    });
    return { label: top.label, value: top.key, children: childOpts };
  });
  return options;
});

type LoadPart = { key: string; path: string; entry: any };

// assembly parts declare a transform into the shared frame; standalone models carry none and are untouched
function applyPlacement(obj: THREE.Object3D, part: any) {
  if (!part) return;

  if (part.scale !== undefined) {
    const s = typeof part.scale === 'number'
      ? { x: part.scale, y: part.scale, z: part.scale }
      : part.scale;
    obj.scale.set(s.x, s.y, s.z);
  }

  if (part.rotation) {
    obj.rotation.set(
      THREE.MathUtils.degToRad(part.rotation.x),
      THREE.MathUtils.degToRad(part.rotation.y),
      THREE.MathUtils.degToRad(part.rotation.z)
    );
  }

  // added, not set: the STL may already offset the mesh to keep a custom rotation pivot in place
  if (part.position) {
    obj.position.add(new THREE.Vector3(part.position.x, part.position.y, part.position.z));
  }
}

// side picks the file, bare then overrides it; an entry missing one just falls back to src
function resolveSrc(entry: any, fallback: string | null = null): string | null {
  const sided = hasSides(entry)
    ? (side.value === 'left' ? entry.leftSrc : entry.rightSrc)
    : null;
  const src = sided ?? entry?.src ?? fallback;
  if (!src) return null;
  return bare.value && entry?.bareSrc ? entry.bareSrc : src;
}

// only offered when the part exists as a pair - a lone half stays on src
function hasSides(entry: any): boolean {
  return !!(entry?.leftSrc && entry?.rightSrc);
}

function selectedItem(): ICascadeCategory | undefined {
  const path = selectedPath.value;
  return path?.length ? modelLookupCache.get(path[path.length - 1]) : undefined;
}

function versionValue(v: any): string {
  const isGroup = !!(v.children && v.children.length > 0);
  return isGroup ? (v.key || v.src) : (v.src || v.key);
}

// opens on the version flagged isDefault, else the last
function openingVersion(versions: any[]) {
  return versions.find((v: any) => v.isDefault) ?? versions[versions.length - 1];
}

function sizesOf(versions: any[]): ModelSize[] {
  return SIZES.filter(s => versions.some((v: any) => v.size === s));
}

function variantsOf(parts: any[]): string[] {
  return [...new Set(parts.map((p: any) => p.variant).filter(Boolean) as string[])];
}

function inVariant(part: any): boolean {
  return !part.variant || part.variant === variant.value;
}

// what an assembly shows on opening: its first variant, minus the parts flagged defaultHidden
function openAssembly(parts: any[]) {
  variant.value = variantsOf(parts)[0] ?? null;
  visibleParts.value = parts.filter(c => !c.defaultHidden && inVariant(c)).map((c: any) => c.key);
}

const versionData = computed(() => {
  const none = { versionOptions: [], isGroup: false, children: [], filePaths: [], hasBare: false, hasAnyBare: false, hasSides: false, sizes: [] as ModelSize[], variants: [] as string[] };
  if (!selectedPath.value || selectedPath.value.length < 1) {
    return none;
  }

  const itemKey = selectedPath.value[selectedPath.value.length - 1];
  const item = modelLookupCache.get(itemKey);
  if (!item) {
    return none;
  }

  // Leaf item without versions: load directly
  if (!item.children || item.children.length === 0) {
    const src = resolveSrc(item);
    return {
      versionOptions: [],
      isGroup: false,
      children: [],
      filePaths: src ? [{ key: item.key, path: src, entry: item }] : [],
      hasBare: !!item.bareSrc,
      hasAnyBare: !!item.bareSrc,
      hasSides: hasSides(item),
      sizes: [],
      variants: []
    };
  }

  // versions tagged with neither size show under both
  const sizes = sizesOf(item.children);
  const listed = sizes.length > 1
    ? (item.children as any[]).filter((v: any) => !v.size || v.size === size.value)
    : item.children as any[];

  const versionOptions = listed.map((v: any) => {
    const isGroup = !!(v as any).children && (v as any).children.length > 0;
    const value = (v as any).isGroup || isGroup ? (v.key || v.src) : (v.src || v.key);
    return {
      label: v.label,
      value,
      key: v.key,
      raw: v,
      isGroup,
      children: (v as any).children,
      src: (v as any).src,
      bareSrc: (v as any).bareSrc,
      leftSrc: (v as any).leftSrc,
      rightSrc: (v as any).rightSrc,
      colorHex: (v as any).colorHex,
      opacity: (v as any).opacity
    };
  });

  const currentVersion = versionOptions.find(v => v.value === selectedVersionSrc.value);
  const isCurrentGroup = !!(currentVersion && currentVersion.children && currentVersion.children.length > 0);
  
  let children: any[] = [];
  let filePaths: LoadPart[] = [];

  const single = (v: any, fallback: string | null = null): LoadPart[] => {
    const path = resolveSrc(v, fallback);
    return path ? [{ key: v?.key ?? path, path, entry: v?.raw ?? v }] : [];
  };

  if (selectedVersionSrc.value) {
    if (selectedVersionSrc.value.includes('/')) {
      filePaths = single(currentVersion, selectedVersionSrc.value);
    } else if (currentVersion) {
      if (isCurrentGroup && currentVersion.children) {
        // hidden children still load, just start with mesh.visible false; other variants' don't
        children = (currentVersion.children as any[]).filter(inVariant).map((c: any) => ({ ...c }));
        filePaths = children
          .flatMap((c: any) => {
            const path = resolveSrc(c);
            return path ? [{ key: c.key, path, entry: c }] : [];
          });
      } else if (currentVersion.src) {
        filePaths = single(currentVersion);
      }
    }
  }

  return {
    versionOptions,
    isGroup: isCurrentGroup,
    children,
    filePaths,
    hasBare: !isCurrentGroup && !!(currentVersion as any)?.bareSrc,
    // checks siblings too, so switching revisions doesn't pop the checkbox in/out
    hasAnyBare: !isCurrentGroup && versionOptions.some(v => !!v.bareSrc),
    hasSides: !isCurrentGroup && hasSides(currentVersion),
    sizes: sizes.length > 1 ? sizes : [],
    variants: isCurrentGroup ? variantsOf(currentVersion!.children) : []
  };
});

const versionOptions = computed(() => versionData.value.versionOptions);
const selectedVersionIsGroup = computed(() => versionData.value.isGroup);
const explodeAvailable = computed(() => selectedVersionIsGroup.value && !props.disableExplode);
const currentVersionChildren = computed(() => versionData.value.children);

// parts sharing a partGroup collapse into one row that toggles all of them together
const partDisplayEntries = computed(() => {
  const entries: { key: string; label: string; partKeys: string[] }[] = [];
  const groupIndex = new Map<string, number>();

  for (const part of currentVersionChildren.value as any[]) {
    const groupLabel = part.partGroup;
    if (!groupLabel) {
      entries.push({ key: part.key, label: part.name ?? part.label ?? 'Unnamed Part', partKeys: [part.key] });
      continue;
    }

    const existingIndex = groupIndex.get(groupLabel);
    if (existingIndex === undefined) {
      groupIndex.set(groupLabel, entries.length);
      entries.push({ key: `group:${groupLabel}`, label: groupLabel, partKeys: [part.key] });
    } else {
      entries[existingIndex].partKeys.push(part.key);
    }
  }

  return entries;
});

function isPartEntryVisible(partKeys: string[]): boolean {
  return partKeys.every(key => visibleParts.value.includes(key));
}

function setPartEntryVisible(partKeys: string[], visible: boolean) {
  const next = new Set(visibleParts.value);
  for (const key of partKeys) {
    if (visible) next.add(key);
    else next.delete(key);
  }
  visibleParts.value = Array.from(next);
}
const filePaths = computed(() => versionData.value.filePaths);
const bareAvailable = computed(() => versionData.value.hasBare);
// stays present but disabled on revisions without a bare export, so the panel doesn't reflow
const bareCapable = computed(() => versionData.value.hasAnyBare);
const sideAvailable = computed(() => versionData.value.hasSides);
const sizeOptions = computed(() => versionData.value.sizes);
const variantOptions = computed(() => versionData.value.variants);

// swaps in the new variant's own parts at their defaults; common parts keep what the user toggled
function setVariant(next: string) {
  const parts = (versionOptions.value.find(v => v.value === selectedVersionSrc.value)?.children ?? []) as any[];
  const common = new Set(parts.filter(p => !p.variant).map(p => p.key));

  variant.value = next;
  visibleParts.value = [
    ...visibleParts.value.filter(key => common.has(key)),
    ...parts.filter(p => p.variant === next && !p.defaultHidden).map(p => p.key)
  ];
  loadModel();
}

watch(() => props.models, () => {
  if (selectedPath.value) return;

  const models = props.models as ICascadeCategory[];
  if (!models || models.length === 0) return;

  // trigger cascadeOptions computation to populate cache
  void cascadeOptions.value;

  for (const item of models) {
    // a top level whose children are all versions is itself the item, as in cascadeOptions
    const childrenAreVersions = !!item.children?.length && item.children.every((c: any) => !!c.src);
    if (item.children && item.children.length > 0 && !childrenAreVersions) {
      const firstChild = item.children[0];
      if (firstChild) {
        selectedPath.value = [item.key, firstChild.key];
        cascaderValue.value = firstChild.key;
        return;
      }
    } else if (item.src || childrenAreVersions) {
      selectedPath.value = [item.key];
      cascaderValue.value = item.key;
      return;
    }
  }
}, { immediate: true });

watch(cascaderValue, (leafValue) => {
  if (!leafValue) {
    selectedPath.value = null;
    return;
  }

  const valueKey = Array.isArray(leafValue) ? leafValue[leafValue.length - 1] : leafValue;
  const path: string[] = [];
  let current: string | undefined = valueKey;
  const visited = new Set<string>();

  while (current && !visited.has(current)) {
    path.unshift(current);
    visited.add(current);
    current = partGroupMap.get(current);
  }

  if (path.length === 0) {
    path.push(valueKey);
  }

  selectedPath.value = path;
});

watch(selectedPath, (path) => {
  if (!path || path.length < 1) return;

  const itemKey = path[path.length - 1];
  const item = modelLookupCache.get(itemKey);

  if (!item) {
    selectedVersionSrc.value = null;
    visibleParts.value = [];
    size.value = null;
    variant.value = null;
    loadModel();
    return;
  }

  if (!item.children || item.children.length === 0) {
    selectedVersionSrc.value = item.src || null;
    visibleParts.value = [];
    size.value = null;
    variant.value = null;
    loadModel();
    return;
  }

  const versions = item.children as any[];
  const initial = openingVersion(versions);
  const isGroup = !!(initial.children && initial.children.length > 0);

  selectedVersionSrc.value = versionValue(initial);
  // after the version, so the size watcher finds it already in that size
  size.value = sizesOf(versions).length > 1 ? (initial.size ?? SIZES[0]) : null;
  if (isGroup && initial.children) {
    openAssembly(initial.children);
  } else {
    visibleParts.value = [];
    variant.value = null;
  }
  loadModel();
}, { immediate: true });

watch(selectedVersionSrc, (val) => {
  if (!val || !selectedPath.value || selectedPath.value.length < 1) {
    loadModel();
    return;
  }

  const itemKey = selectedPath.value[selectedPath.value.length - 1];
  const item = modelLookupCache.get(itemKey);
  if (!item || !item.children) {
    loadModel();
    return;
  }

  const versionObj = item.children.find((v: any) => {
    const isGroup = !!(v.children && v.children.length > 0);
    const value = isGroup ? (v.key || v.src) : (v.src || v.key);
    return value === val;
  });

  if (versionObj && versionObj.children) {
    openAssembly(versionObj.children);
  } else {
    variant.value = null;
  }
  loadModel();
}, { immediate: true });

watch(visibleParts, () => {
  // For assembly groups: just toggle mesh visibility instead of reloading
  if (!selectedVersionIsGroup.value || !currentGroup) {
    loadModel();
    return;
  }

  const visibleSet = new Set(visibleParts.value);
  currentGroup.children.forEach((mesh) => {
    if (mesh instanceof THREE.Mesh || (mesh instanceof THREE.Object3D && mesh.children.length > 0)) {
      mesh.visible = visibleSet.has(mesh.userData.partKey as string);
    }
  });
  
  if (isExploded.value) {
    reapplyExplosion();
  }

  requestRender();
}, { deep: true });


// same selection, different file: reload without touching the camera
watch(bare, () => {
  if (!bareAvailable.value) return;
  loadModel();
});

// avoid a disabled checkbox left checked implying a bare board that isn't shown
watch(bareAvailable, (available) => {
  if (!available) bare.value = false;
});

watch(side, () => {
  if (!sideAvailable.value) return;
  loadModel({ forceFit: true });
});

// switching size lands on that size's opening version, camera stays for comparison
watch(size, (next) => {
  if (!next || !selectedPath.value) return;

  const item = modelLookupCache.get(selectedPath.value[selectedPath.value.length - 1]);
  if (!item?.children?.length) return;

  const versions = item.children as any[];
  const current = versions.find((v: any) => versionValue(v) === selectedVersionSrc.value);
  if (current && (!current.size || current.size === next)) return;

  const pool = versions.filter((v: any) => v.size === next);
  if (pool.length) selectedVersionSrc.value = versionValue(openingVersion(pool));
});

watch(selectedVersionIsGroup, (isGroup) => {
  if (!isGroup && isExploded.value) {
    isExploded.value = false;
    resetModel();
  }
});

onMounted(() => {
  initThree();

  // Stop rendering entirely while the viewer is scrolled out of view
  visibilityObserver = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible) scheduleFrame();
    else cancelFrame();
  }, { rootMargin: '100px' });
  visibilityObserver.observe(viewerContainer.value!);

  loadModel();
  requestRender();
});

onBeforeUnmount(() => {
  cancelFrame();
  isVisible = false;
  activeTweens.length = 0;

  visibilityObserver?.disconnect();
  visibilityObserver = null;

  controls?.dispose();

  if (currentGroup) {
    scene.remove(currentGroup);
    disposeObject(currentGroup);
    currentGroup = null;
  }
  clearPivotHelpers();
  scene?.clear();

  if (renderer) {
    renderer.dispose();
    // releases the WebGL context immediately; browsers cap how many stay alive at once
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }
});

function initThree() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(props.backgroundColor || getComputedStyle(document.documentElement).getPropertyValue('--background-color').trim() || '#101014');

  const w = viewerContainer.value!.clientWidth;
  const h = props.height ?? 500;

  camera = new THREE.PerspectiveCamera(45, w / h, 0.01, 10000);
  // models are Z-up (KiCad, prints); OrbitControls clamps its polar angle around camera.up
  camera.up.set(0, 0, 1);
  camera.position.set(60, -60, 60);

  // logarithmicDepthBuffer avoids z-fighting between coplanar layers at assembly-view distances
  renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
  renderer.setSize(w, h);
  // uncapped DPR renders 4x the fragments on a retina panel for no visible gain
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  viewerContainer.value!.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.addEventListener('change', requestRender);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 0.8);
  keyLight.position.set(5, 5, 5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
  fillLight.position.set(-5, 0, -5);
  scene.add(fillLight);

  const backLight = new THREE.DirectionalLight(0xffffff, 0.3);
  backLight.position.set(0, -5, -5);
  scene.add(backLight);
  scene.add(pivotHelpers);
}

async function loadModel(options: { forceFit?: boolean } = {}) {
  if (!scene) {
    return;
  }
  if (!filePaths.value.length) return;

  // guards against concurrent loads interleaving meshes; only the newest token wins
  const token = ++loadToken;

  const cascaderChanged = JSON.stringify(previousSelectedPath.value) !== JSON.stringify(selectedPath.value);
  // a variant swaps parts in and out, so the explode vectors need recomputing like a new version
  const moduleName = variant.value ? `${selectedVersionSrc.value}#${variant.value}` : selectedVersionSrc.value;
  const isNewModule = moduleName !== currentModuleName;

  const group = new THREE.Group();
  const meshes: THREE.Mesh[] = [];

  // KiCad exports boards flat; the category can stand one up for every version at once
  const selected = selectedItem();
  if (selected?.orientation) {
    group.rotation.set(
      THREE.MathUtils.degToRad(selected.orientation.x),
      THREE.MathUtils.degToRad(selected.orientation.y),
      THREE.MathUtils.degToRad(selected.orientation.z)
    );
  }

  for (const { key, path, entry } of filePaths.value) {
    const lower = path.toLowerCase();
    const isVRML = lower.endsWith('.wrl') || lower.endsWith('.vrml');
    const isGLTF = lower.endsWith('.glb') || lower.endsWith('.gltf');

    let obj: THREE.Object3D;
    if (isGLTF) {
      obj = await loadGLTF(path);
      if (entry?.colorHex) applyPartMaterial(obj, entry);
    } else if (isVRML) {
      obj = await loadVRML(path);
    } else {
      obj = createMeshWithMaterial(await loadSTL(path), entry);
    }

    obj.userData.src = path;
    obj.userData.partKey = key;
    obj.userData.partEntry = entry;
    applyPlacement(obj, entry);
    if (selectedVersionIsGroup.value) obj.visible = visibleParts.value.includes(key);
    meshes.push(obj as any);
    group.add(obj);
  }

  // a version's own highlights win over its category's
  const version = versionOptions.value.find(v => v.value === selectedVersionSrc.value);
  applyHighlights(group, version?.raw?.highlights ?? selected?.highlights);

  // a newer load started while this one was fetching - drop this result
  if (token !== loadToken || !scene) {
    disposeObject(group);
    return;
  }

  previousSelectedPath.value = selectedPath.value ? [...selectedPath.value] : null;

  if (currentGroup) {
    scene.remove(currentGroup);
    disposeObject(currentGroup);
  }
  currentGroup = group;
  scene.add(currentGroup);

  if (isNewModule) {
    currentModuleName = moduleName ?? null;

    const v = versionOptions.value.find(v => v.value === selectedVersionSrc.value);
    if (v && v.isGroup && v.children) {
      if (meshes.length > 0) {
        // the group is not in the scene yet, so its matrices need forcing
        currentGroup.updateMatrixWorld(true);
        computeBaseExplosionVectors(meshes, currentGroup, v.children as any[]);
      }
      
      if (cascaderChanged) {
        fitCameraToModel(currentGroup, selected?.view);
      }
    } else {
      if (cascaderChanged) {
        fitCameraToModel(currentGroup, selected?.view);
      }
    }
  } else if (options.forceFit) {
    // left/right STL exports don't share an origin, so re-center rather than assume the footprint
    fitCameraToModel(currentGroup, selected?.view);
  } else {
    controls.update();
  }

  currentGroup.children.forEach((mesh) => {
    if (!mesh.userData.partKey) return;
    const key = mesh.userData.partKey;
    if (!originalPositions.has(key)) {
      originalPositions.set(key, mesh.position.clone());
    }
    if (!originalRotations.has(key)) {
      originalRotations.set(key, mesh.rotation.clone());
    }
  });

  if (isExploded.value) {
    reapplyExplosion();
  }

  updatePivotHelpers();
  requestRender();
}

function clearPivotHelpers() {
  pivotHelpers.children.forEach(child => {
    const dot = child as THREE.Mesh;
    dot.geometry?.dispose();
    (dot.material as THREE.Material)?.dispose();
  });
  pivotHelpers.clear();
}

function updatePivotHelpers() {
  clearPivotHelpers();
  if (!currentGroup) return;
}


function loadSTL(path: string): Promise<THREE.BufferGeometry> {
  return new Promise((resolve, reject) => {
    stlLoader.load(path, resolve, undefined, reject);
  });
}

function loadVRML(path: string): Promise<THREE.Scene> {
  return new Promise((resolve, reject) => {
    vrmlLoader.load(path, resolve, undefined, reject);
  });
}

function loadGLTF(path: string): Promise<THREE.Group> {
  return new Promise((resolve, reject) => {
    gltfLoader.load(path, (gltf) => resolve(gltf.scene), undefined, reject);
  });
}

function createPartMaterial(part: IModel | undefined) {
  const colorHex = part?.colorHex ?? "0xffffff";
  const opacity = part?.opacity ?? 1;

  const material = new THREE.MeshStandardMaterial({
    color: parseInt(colorHex.replace("#", ""), 16),
    transparent: opacity < 1,
    opacity,
    roughness: 0.6,
    metalness: 0.05,
    emissive: 0x111111,
    normalMap: getNoiseTexture(),
    normalScale: new THREE.Vector2(0.2, 0.2),
    side: THREE.DoubleSide,
  });

  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      `#include <dithering_fragment>`,
      `
        #include <dithering_fragment>
        // vNormal only exists under smooth shading; 'normal' works either way
        float rim = 1.0 - max(dot(normalize(normal), normalize(vec3(0.0, 0.5, 1.0))), 0.0);
        gl_FragColor.rgb += rim * 0.25;
      `
    );
  };

  return material;
}

// stl2glb parts carry no material, so give them the same surface as their STL neighbours; board exports bake their own and are left alone
function applyPartMaterial(obj: THREE.Object3D, entry: any) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!(mesh as any).isMesh) return;

    const material = createPartMaterial(entry as IModel);
    // stl2glb drops normals; shade those flat since Draco needs the welded, unindexed geometry
    material.flatShading = !mesh.geometry.getAttribute('normal');

    const previous = mesh.material;
    mesh.material = material;
    if (Array.isArray(previous)) previous.forEach(disposeMaterial);
    else if (previous) disposeMaterial(previous);
  });
}

const MAX_HIGHLIGHTS = 4;
const HIGHLIGHT_COLOR = '0xff3030';

// raw sRGB components - the tint is mixed in after the colorspace conversion
function hexToSrgb(colorHex: string) {
  const hex = parseInt(colorHex.replace('#', ''), 16);
  return new THREE.Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
}

// tints every surface inside the highlight boxes, whichever part (STL, GLB or VRML) it belongs to
function applyHighlights(group: THREE.Group, highlights?: IHighlight[]) {
  if (!highlights?.length) return;

  const boxes = highlights.slice(0, MAX_HIGHLIGHTS);
  // GLSL arrays are fixed size, so the unused slots are padded out
  const padded = <T>(values: T[], filler: () => T) =>
    [...values, ...Array.from({ length: MAX_HIGHLIGHTS - values.length }, filler)];

  group.updateMatrix();
  const uniforms = {
    hlCount: { value: boxes.length },
    hlMin: { value: padded(boxes.map(b => new THREE.Vector3(b.min.x, b.min.y, b.min.z)), () => new THREE.Vector3()) },
    hlMax: { value: padded(boxes.map(b => new THREE.Vector3(b.max.x, b.max.y, b.max.z)), () => new THREE.Vector3()) },
    hlColor: { value: padded(boxes.map(b => hexToSrgb(b.colorHex ?? HIGHLIGHT_COLOR)), () => new THREE.Vector3()) },
    // boxes are in the assembly frame, so the category's orientation is undone
    hlFrame: { value: group.matrix.clone().invert() },
  };

  // board GLBs share one material across many meshes - patch each only once
  const patched = new Set<THREE.Material>();
  group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (patched.has(material)) continue;
      patched.add(material);
      patchHighlightShader(material, uniforms);
    }
  });
}

function patchHighlightShader(material: THREE.Material, uniforms: Record<string, THREE.IUniform>) {
  const previous = material.onBeforeCompile;
  // read before onBeforeCompile is replaced: the default key is that function's source,
  // so without it the STL (rim) and GLB materials would end up sharing one program
  const baseKey = material.customProgramCacheKey();

  material.onBeforeCompile = (shader, renderer) => {
    previous.call(material, shader, renderer);
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform mat4 hlFrame;
        varying vec3 vHlPos;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vHlPos = (hlFrame * modelMatrix * vec4(transformed, 1.0)).xyz;`);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform int hlCount;
        uniform vec3 hlMin[${MAX_HIGHLIGHTS}];
        uniform vec3 hlMax[${MAX_HIGHLIGHTS}];
        uniform vec3 hlColor[${MAX_HIGHLIGHTS}];
        varying vec3 vHlPos;`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        for (int i = 0; i < ${MAX_HIGHLIGHTS}; i++) {
          if (i >= hlCount) break;
          if (all(greaterThanEqual(vHlPos, hlMin[i])) && all(lessThanEqual(vHlPos, hlMax[i]))) {
            gl_FragColor.rgb = mix(gl_FragColor.rgb, hlColor[i], 0.65);
          }
        }`);
  };
  material.customProgramCacheKey = () => `${baseKey}|highlight`;
  material.needsUpdate = true;
}

function createMeshWithMaterial(geometry: THREE.BufferGeometry, entry: any) {
  geometry.computeVertexNormals();

  const part = entry as IModel | undefined;

  let finalPivot = new THREE.Vector3(0, 0, 0);
  if (part?.rotationPivot) {
    geometry.computeBoundingBox();
    const center = new THREE.Vector3();
    geometry.boundingBox!.getCenter(center);
    
    finalPivot.set(
      part.rotationPivot.x + center.x,
      part.rotationPivot.y + center.y,
      part.rotationPivot.z + center.z
    );

    geometry.translate(-finalPivot.x, -finalPivot.y, -finalPivot.z);
  }

  const mesh = new THREE.Mesh(geometry, createPartMaterial(part));
  
  if (part?.rotationPivot) {
    mesh.position.copy(finalPivot);
  } else {
    mesh.position.set(0, 0, 0);
  }

  return mesh;
}

function fitCameraToModel(obj?: THREE.Object3D, view?: { x: number; y: number; z: number }) {
  const targetObj = obj ?? currentGroup;
  if (!targetObj) return;

  targetObj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(targetObj);
  const size = box.getSize(new THREE.Vector3()).length();
  const center = box.getCenter(new THREE.Vector3());

  // same distance the old fixed (1, 1, 1) corner gave, whichever way it looks from
  const offset = new THREE.Vector3(view?.x ?? 1, view?.y ?? 1, view?.z ?? 1)
    .normalize()
    .multiplyScalar(size * 0.8 * Math.sqrt(3));

  controls.target.copy(center);
  camera.position.copy(center).add(offset);
  camera.lookAt(center);
}

function scheduleFrame() {
  if (rafId === null && isVisible && renderer) rafId = requestAnimationFrame(renderFrame);
}

function cancelFrame() {
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
}

function requestRender() {
  renderRequested = true;
  scheduleFrame();
}

function renderFrame() {
  rafId = null;
  if (!isVisible || !renderer) return;

  renderRequested = false;
  stepTweens(performance.now());
  // update() reports whether damping is still settling the camera
  const cameraMoving = controls.update();
  renderer.render(scene, camera);

  if (cameraMoving || renderRequested || activeTweens.length > 0) scheduleFrame();
}

function stepTweens(now: number) {
  for (let i = activeTweens.length - 1; i >= 0; i--) {
    const tween = activeTweens[i];
    const t = Math.min((now - tween.startTime) / EXPLODE_DURATION, 1);
    const easedT = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    tween.mesh.position.lerpVectors(tween.startPos, tween.targetPos, easedT);
    tween.mesh.quaternion.slerpQuaternions(tween.startQuat, tween.endQuat, easedT);

    if (t >= 1) activeTweens.splice(i, 1);
  }
}

function disposeObject(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();

    const material = mesh.material;
    if (Array.isArray(material)) material.forEach(disposeMaterial);
    else if (material) disposeMaterial(material);
  });
}

function disposeMaterial(material: THREE.Material) {
  // the noise map is shared across every mesh, so it outlives any single one
  const normalMap = (material as THREE.MeshStandardMaterial).normalMap;
  if (normalMap && normalMap !== noiseTexture) normalMap.dispose();
  material.dispose();
}

function toggleExplode() {
  if (!currentGroup) return;

  if (!isExploded.value) {
    explodeModel();
  } else {
    resetModel();
  }

  isExploded.value = !isExploded.value;
}

function explodeModel() {
  if (!currentGroup) return;

  originalPositions.clear();

  const distance = modelSize * 0.25;

  currentGroup.children.forEach((mesh) => {
    if (!mesh.userData.partKey) return;

    const key = mesh.userData.partKey;
    originalPositions.set(key, mesh.position.clone());

    const customOffset = customExplodeOffsets.get(key);
    let target: THREE.Vector3;
    
    if (customOffset) {
      target = mesh.position.clone().add(new THREE.Vector3(customOffset.x, customOffset.y, customOffset.z));
    } else {
      const dir = baseDirections.get(key);
      if (!dir) return;
      target = mesh.position.clone().add(dir.clone().multiplyScalar(distance));
    }

    const customRotation = customExplodeRotations.get(key);
    let targetRot = originalRotations.get(key)!.clone();
    if (customRotation) {
      targetRot.set(
        THREE.MathUtils.degToRad(customRotation.x),
        THREE.MathUtils.degToRad(customRotation.y),
        THREE.MathUtils.degToRad(customRotation.z)
      );
    }

    animateMesh(mesh, target, targetRot);
  });
}

function reapplyExplosion() {
  const distance = modelSize * 0.25;

  currentGroup!.children.forEach((mesh) => {
    if (!mesh.userData.partKey) return;

    const key = mesh.userData.partKey;
    const customOffset = customExplodeOffsets.get(key);
    let target: THREE.Vector3;
    
    if (customOffset) {
      target = originalPositions.get(key)!.clone().add(new THREE.Vector3(customOffset.x, customOffset.y, customOffset.z));
    } else {
      const dir = baseDirections.get(key);
      if (!dir) return;
      target = mesh.position.clone().add(dir.clone().multiplyScalar(distance));
    }
    
    const customRotation = customExplodeRotations.get(key);
    let targetRot = originalRotations.get(key)!.clone();
    if (customRotation) {
      targetRot.set(
        THREE.MathUtils.degToRad(customRotation.x),
        THREE.MathUtils.degToRad(customRotation.y),
        THREE.MathUtils.degToRad(customRotation.z)
      );
    }

    mesh.position.copy(target);
    mesh.rotation.copy(targetRot);
  });
}

function computeBaseExplosionVectors(meshes: THREE.Object3D[], referenceGroup: THREE.Group, parts?: any[]) {
  baseDirections.clear();
  customExplodeOffsets.clear();
  customExplodeRotations.clear();

  const box = new THREE.Box3().setFromObject(referenceGroup);
  const centerWorld = box.getCenter(new THREE.Vector3());
  const centerLocal = referenceGroup.worldToLocal(centerWorld.clone());

  modelSize = box.getSize(new THREE.Vector3()).length();

  for (const mesh of meshes) {
    const meshBox = new THREE.Box3().setFromObject(mesh);
    const meshCenterWorld = meshBox.getCenter(new THREE.Vector3());
    const meshCenterLocal = referenceGroup.worldToLocal(meshCenterWorld.clone());

    const dir = meshCenterLocal.clone().sub(centerLocal);

    if (dir.length() < 0.0001) {
      dir.set(0, 0, 0);
    } else {
      dir.normalize();
    }

    baseDirections.set(mesh.userData.partKey, dir);

    if (parts) {
      const partData = parts.find((p: any) => p.key === mesh.userData.partKey) as IModel | undefined;
      if (partData?.explodeOffset) {
        customExplodeOffsets.set(mesh.userData.partKey, partData.explodeOffset);
      }
      if (partData?.explodeRotation) {
        customExplodeRotations.set(mesh.userData.partKey, partData.explodeRotation);
      }
    }
  }
}

function resetModel() {
  if (!currentGroup) return;

  currentGroup.children.forEach(mesh => {
    if (!mesh.userData.partKey) return;

    const origPos = originalPositions.get(mesh.userData.partKey);
    const origRot = originalRotations.get(mesh.userData.partKey);
    if (!origPos || !origRot) return;

    animateMesh(mesh, origPos, origRot);
  });
}

// queued onto the shared render loop rather than each mesh driving its own rAF
function animateMesh(mesh: THREE.Object3D, targetPos: THREE.Vector3, targetRot: THREE.Euler) {
  const inFlight = activeTweens.findIndex(t => t.mesh === mesh);
  if (inFlight > -1) activeTweens.splice(inFlight, 1);

  activeTweens.push({
    mesh,
    startPos: mesh.position.clone(),
    targetPos: targetPos.clone(),
    startQuat: mesh.quaternion.clone(),
    endQuat: new THREE.Quaternion().setFromEuler(targetRot),
    startTime: performance.now()
  });

  scheduleFrame();
}
</script>

<style scoped lang="sass">
  .stl-viewer
    text-align: center

  .options-div
    display: flex
    flex-direction: row
    flex-wrap: wrap
    align-items: center
    column-gap: 16px

  .select-div
    display: flex
    flex: 1 0 auto
    margin-bottom: 8px

  .select-button
    margin-left: 16px

    &:first-child
      margin-left: 0

  .checkbox-list, .radio-list, .bare-list
    display: flex
    flex-direction: row
    flex: 0 0 auto !important
    width: max-content
    min-width: max-content

  .checkbox-list
    flex: 0 0 100% !important

  .bare-list
    white-space: nowrap
    margin-bottom: 4px

  .checkbox-grid
    display: grid
    grid-auto-flow: column
    grid-template-columns: repeat(auto-fit, minmax(max-content, 1fr))

    .n-checkbox
      display: flex
      align-items: center
      flex-direction: row
      white-space: nowrap

  .radio-grid
    display: grid
    grid-auto-flow: column
    grid-template-columns: repeat(auto-fit, minmax(50px, max-content))

    .n-radio
      display: flex
      align-items: center
      flex-direction: row
      white-space: nowrap

  .label
    margin-right: 8px
    margin-bottom: 4px

  @media (max-width: 1300px)
    .options-div
      flex-direction: column
      align-items: flex-start
      row-gap: 8px
    .select-div
      width: 100%
      margin-bottom: 8px
    .select-button
      margin-left: 8px
    .checkbox-list, .radio-list, .bare-list
      width: 100%
      min-width: 0
      flex-direction: column
    .checkbox-list
      flex: 0 0 auto !important
      margin-bottom: 8px
      margin-left: 0
    .checkbox-grid
      grid-auto-flow: unset
      grid-template-columns: repeat(auto-fit, minmax(80px, 150px))
      column-gap: 8px
      row-gap: 8px
    .radio-grid
      grid-auto-flow: unset
      grid-template-columns: repeat(auto-fit, minmax(50px, 150px))
      column-gap: 8px
      row-gap: 8px
</style>