<template>
  <figure ref="container" class="scope-viewer">
    <div class="options-div">
      <div class="option-list" v-if="views.length > 1">
        <label class="label"><strong>Capture:</strong></label>
        <n-radio-group v-model:value="viewKey" class="option-grid">
          <n-radio v-for="option in views" :key="option.key" :value="option.key">{{ option.label }}</n-radio>
        </n-radio-group>
      </div>
      <div class="option-list" v-if="channelIds.length">
        <label class="label"><strong>Channels:</strong></label>
        <div class="option-grid">
          <n-checkbox v-for="id in channelIds" :key="id" :checked="shown[id]" @update:checked="(on: boolean) => shown[id] = on">
            <span :style="{ color: CHANNEL_COLORS[id] }">{{ channelName(id) }}</span>
          </n-checkbox>
        </div>
      </div>
      <n-button-group class="zoom-buttons" size="small">
        <n-button tertiary title="Zoom in" :disabled="!canZoomIn" @click="zoomBy(0.5)">
          <template #icon><n-icon><ZoomIn /></n-icon></template>
        </n-button>
        <n-button tertiary title="Zoom out" :disabled="!canZoomOut" @click="zoomBy(2)">
          <template #icon><n-icon><ZoomOut /></n-icon></template>
        </n-button>
        <n-button tertiary title="Fit" :disabled="!canZoomOut" @click="fit">
          <template #icon><n-icon><ZoomFit /></n-icon></template>
        </n-button>
      </n-button-group>
    </div>

    <div ref="plot" class="scope-plot" :style="{ height: height + 'px' }">
      <canvas
        ref="canvas"
        :class="{ dragging }"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @pointerleave="onPointerLeave"
        @dblclick="fit"
      ></canvas>
      <div v-if="status" class="scope-status squid-text-alt">{{ status }}</div>
    </div>

    <div class="scope-readout">
      <span v-if="readout" class="readout-values">
        <span class="squid-highlight">t = {{ readout.time }}</span>
        <span v-for="value in readout.channels" :key="value.id" :style="{ color: CHANNEL_COLORS[value.id] }">
          {{ value.name }} {{ value.text }}
        </span>
      </span>
      <span v-else class="squid-text-alt">{{ hint }}</span>
      <span class="squid-text-alt">{{ info }}</span>
    </div>
    <figcaption v-if="description" class="scope-viewer-description squid-description">[ {{ description }} ]</figcaption>
  </figure>
</template>

<script setup lang="ts">
import { ZoomFit, ZoomIn, ZoomOut } from '@vicons/carbon';
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue';
import { IScopeCapture, IScopeChannel, IScopeView, ScopeChannelId } from '../models/scope';
import { decimalsFor, loadCapture, niceStep } from '../utils/scope';

interface Props {
  /** several only when they belong together - they get a Capture radio */
  views: IScopeView[];
  /** a line under the plot, styled like the gallery's */
  description?: string;
  height?: number;
  /** a fixed volt range in place of fitting the visible trace - for DC levels read against 0 V */
  volts?: [number, number];
}

const props = withDefaults(defineProps<Props>(), {
  height: 320,
});

const CHANNEL_COLORS: Record<ScopeChannelId, string> = { CH1: '#f7e83a', CH2: '#35e3f0' };
const CHANNEL_ORDER: ScopeChannelId[] = ['CH1', 'CH2'];

// room for the volt labels on the left and the time labels underneath
const MARGIN = { left: 56, right: 12, top: 12, bottom: 24 };
const LINE = 1.5;
const ESTIMATED_ALPHA = 0.45;
// the narrowest window, in columns of the finest capture
const MIN_COLUMNS = 20;
// keeps a flat trace from filling the plot with quantization steps
const MIN_VOLT_SPAN = 0.4;
const FONT = '11px monospace';
const COLORS = {
  plot: 'rgba(0, 0, 0, 0.35)',
  border: 'rgba(255, 255, 255, 0.12)',
  grid: 'rgba(255, 255, 255, 0.07)',
  zero: 'rgba(255, 255, 255, 0.2)',
  band: 'rgba(255, 255, 255, 0.045)',
  trigger: 'rgba(255, 255, 255, 0.35)',
  cursor: 'rgba(255, 255, 255, 0.55)',
  label: '#828282',
};

interface Layer {
  capture: IScopeCapture;
  channel: IScopeChannel;
  start: number;
  end: number;
  estimated: Uint8Array;
  /** spans a finer capture of the same acquisition draws instead */
  covered: [number, number][];
}

interface Frame {
  left: number;
  top: number;
  w: number;
  h: number;
  start: number;
  end: number;
  x: (t: number) => number;
  y: (v: number) => number;
}

interface Sample {
  lo: number;
  hi: number;
  estimated: boolean;
  dt: number;
}

const container = ref<HTMLElement | null>(null);
const plot = ref<HTMLElement | null>(null);
const canvas = ref<HTMLCanvasElement | null>(null);

const viewKey = ref(props.views[0]?.key);
const view = computed(() => props.views.find(v => v.key === viewKey.value) ?? props.views[0]);
const captures = shallowRef<IScopeCapture[]>([]);
const status = ref('');
const shown = reactive<Record<ScopeChannelId, boolean>>({ CH1: true, CH2: true });
/** visible window in seconds, trigger at 0 */
const range = ref({ start: 0, end: 1 });
const cursor = ref<number | null>(null);
const dragging = ref(false);
const size = ref({ w: 0, h: 0 });

const channelName = (id: ScopeChannelId) => view.value?.channels?.[id] ?? id;

// per channel, coarsest capture first so the finer ones land on top
const layers = computed(() => {
  const out: Partial<Record<ScopeChannelId, Layer[]>> = {};
  for (const id of CHANNEL_ORDER) {
    const list: Layer[] = captures.value
      .filter(c => c.channels.some(ch => ch.id === id))
      .sort((a, b) => b.dt - a.dt)
      .map(capture => {
        const channel = capture.channels.find(ch => ch.id === id)!;
        const estimated = new Uint8Array(channel.min.length);
        for (const [a, b] of channel.estimated) estimated.fill(1, a, b);
        return {
          capture,
          channel,
          start: capture.t0 - capture.dt / 2,
          end: capture.t0 + (channel.min.length - 0.5) * capture.dt,
          estimated,
          covered: [],
        };
      });
    list.forEach((layer, i) => {
      layer.covered = list.slice(i + 1).map(l => [l.start, l.end] as [number, number]);
    });
    if (list.length) out[id] = list;
  }
  return out;
});

const channelIds = computed(() => CHANNEL_ORDER.filter(id => layers.value[id]));
const allLayers = computed(() => channelIds.value.flatMap(id => layers.value[id]!));

const extent = computed(() => {
  const all = allLayers.value;
  if (!all.length) return { start: 0, end: 1 };
  return { start: Math.min(...all.map(l => l.start)), end: Math.max(...all.map(l => l.end)) };
});

const minSpan = computed(() =>
  captures.value.length ? MIN_COLUMNS * Math.min(...captures.value.map(c => c.dt)) : 1
);

const canZoomIn = computed(() => range.value.end - range.value.start > minSpan.value * 1.001);
const canZoomOut = computed(() => range.value.end - range.value.start < (extent.value.end - extent.value.start) * 0.999);

function box() {
  return {
    left: MARGIN.left,
    top: MARGIN.top,
    w: Math.max(size.value.w - MARGIN.left - MARGIN.right, 1),
    h: Math.max(size.value.h - MARGIN.top - MARGIN.bottom, 1),
  };
}

function setRange(start: number, end: number) {
  const { start: lo, end: hi } = extent.value;
  const span = Math.min(Math.max(end - start, minSpan.value), hi - lo);
  const from = Math.min(Math.max(start, lo), hi - span);
  range.value = { start: from, end: from + span };
}

/** keeps time t at the same spot on screen */
function zoomAt(t: number, factor: number) {
  const { start, end } = range.value;
  const { start: lo, end: hi } = extent.value;
  const span = Math.min(Math.max((end - start) * factor, minSpan.value), hi - lo);
  const from = t - (t - start) / (end - start) * span;
  setRange(from, from + span);
}

function zoomBy(factor: number) {
  const { start, end } = range.value;
  const t = cursor.value !== null && cursor.value >= start && cursor.value <= end ? cursor.value : (start + end) / 2;
  zoomAt(t, factor);
}

function fit() {
  setRange(extent.value.start, extent.value.end);
}

function timeAt(px: number) {
  const { left, w } = box();
  const { start, end } = range.value;
  return start + (px - left) / w * (end - start);
}

function insidePlot(px: number) {
  const { left, w } = box();
  return px >= left && px <= left + w;
}

function visibleColumns(layer: Layer, start: number, end: number): [number, number] {
  const { t0, dt } = layer.capture;
  return [
    Math.max(0, Math.floor((start - t0) / dt)),
    Math.min(layer.channel.min.length - 1, Math.ceil((end - t0) / dt)),
  ];
}

/** min/max under one screen pixel at time t, from the finest capture covering it */
function sampleAt(id: ScopeChannelId, t: number): Sample | null {
  const list = layers.value[id] ?? [];
  const { start, end } = range.value;
  const halfPixel = (end - start) / box().w / 2;
  for (let k = list.length - 1; k >= 0; k--) {
    const layer = list[k];
    if (t < layer.start || t > layer.end) continue;
    const { t0, dt } = layer.capture;
    const { min, max } = layer.channel;
    const i0 = Math.max(0, Math.round((t - halfPixel - t0) / dt));
    const i1 = Math.min(min.length - 1, Math.round((t + halfPixel - t0) / dt));
    let lo = Infinity;
    let hi = -Infinity;
    let estimated = true;
    for (let i = i0; i <= i1; i++) {
      const a = min[i];
      const b = max[i];
      if (a === null || b === null) continue;
      lo = Math.min(lo, a);
      hi = Math.max(hi, b);
      if (!layer.estimated[i]) estimated = false;
    }
    return lo > hi ? null : { lo, hi, estimated, dt };
  }
  return null;
}

/** fits the channels that are on, over the visible window only */
function voltRange() {
  if (props.volts) {
    const [lo, hi] = props.volts;
    return { lo, hi, step: niceStep((hi - lo) / 6) };
  }
  let lo = Infinity;
  let hi = -Infinity;
  for (const id of channelIds.value) {
    if (!shown[id]) continue;
    for (const layer of layers.value[id]!) {
      const [i0, i1] = visibleColumns(layer, range.value.start, range.value.end);
      for (let i = i0; i <= i1; i++) {
        const a = layer.channel.min[i];
        const b = layer.channel.max[i];
        if (a === null || b === null) continue;
        lo = Math.min(lo, a);
        hi = Math.max(hi, b);
      }
    }
  }
  if (lo > hi) {
    lo = 0;
    hi = 4;
  }
  const mid = (lo + hi) / 2;
  const span = Math.max(hi - lo, MIN_VOLT_SPAN) * 1.15;
  const step = niceStep(span / 6);
  return {
    lo: Math.floor((mid - span / 2) / step) * step,
    hi: Math.ceil((mid + span / 2) / step) * step,
    step,
  };
}

function formatSeconds(s: number) {
  if (s >= 1) return `${+s.toPrecision(3)} s`;
  if (s >= 1e-3) return `${+(s * 1e3).toPrecision(3)} ms`;
  return `${+(s * 1e6).toPrecision(3)} µs`;
}

function formatSample(s: Sample) {
  const value = s.lo === s.hi ? s.lo.toFixed(2) : `${s.lo.toFixed(2)} – ${s.hi.toFixed(2)}`;
  return `${s.estimated ? '≈' : ''}${value} V`;
}

const readout = computed(() => {
  const t = cursor.value;
  if (t === null || !captures.value.length) return null;
  const samples = channelIds.value
    .filter(id => shown[id])
    .map(id => ({ id, name: channelName(id), sample: sampleAt(id, t) }));
  const dt = Math.min(...samples.map(s => s.sample?.dt ?? Infinity), ...captures.value.map(c => c.dt));
  return {
    time: `${(t * 1e3).toFixed(decimalsFor(dt * 1e3))} ms`,
    channels: samples.map(s => ({ id: s.id, name: s.name, text: s.sample ? formatSample(s.sample) : '—' })),
  };
});

const coarsePointer = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
const hint = coarsePointer
  ? 'drag to pan · pinch to zoom · tap for values'
  : 'hover for values · drag to pan · ctrl + scroll or pinch to zoom · double-click to fit';

const info = computed(() => {
  const base = [...captures.value].sort((a, b) => b.dt - a.dt)[0];
  if (!base) return '';
  const parts = [`${formatSeconds(base.timePerDiv)}/div`];
  const trigger = base.trigger;
  if (trigger) {
    parts.push(`trigger ${channelName(trigger.source)} ${trigger.slope === 'rising' ? '↑' : '↓'} ${trigger.level.toFixed(2)} V`);
  }
  return parts.join(' · ');
});

// ---- drawing ----

let frame = 0;

function scheduleDraw() {
  if (!frame) frame = requestAnimationFrame(() => {
    frame = 0;
    draw();
  });
}

function draw() {
  const ctx = canvas.value?.getContext('2d');
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size.value.w, size.value.h);
  if (!captures.value.length) return;

  const { left, top, w, h } = box();
  const { start, end } = range.value;
  const volts = voltRange();
  const f: Frame = {
    left, top, w, h, start, end,
    x: t => left + (t - start) / (end - start) * w,
    y: v => top + (volts.hi - v) / (volts.hi - volts.lo) * h,
  };

  ctx.fillStyle = COLORS.plot;
  ctx.fillRect(left, top, w, h);
  ctx.font = FONT;

  drawDetailBands(ctx, f);
  drawGrid(ctx, f, volts);
  drawTrigger(ctx, f, volts);

  for (const id of channelIds.value) {
    if (!shown[id]) continue;
    for (const layer of layers.value[id]!) drawLayer(ctx, f, layer, CHANNEL_COLORS[id]);
  }

  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(left + 0.5, top + 0.5, w - 1, h - 1);

  drawCursor(ctx, f);
}

/** shades where a finer capture takes over, labelled with its timebase */
function drawDetailBands(ctx: CanvasRenderingContext2D, f: Frame) {
  const coarsest = Math.max(...captures.value.map(c => c.dt));
  const seen = new Set<IScopeCapture>();
  for (const layer of allLayers.value) {
    if (layer.capture.dt >= coarsest || seen.has(layer.capture)) continue;
    seen.add(layer.capture);
    const x0 = Math.max(f.x(layer.start), f.left);
    const x1 = Math.min(f.x(layer.end), f.left + f.w);
    if (x1 <= x0) continue;
    ctx.fillStyle = COLORS.band;
    ctx.fillRect(x0, f.top, x1 - x0, f.h);
    if (x1 - x0 > 70) {
      ctx.fillStyle = COLORS.label;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`${formatSeconds(layer.capture.timePerDiv)}/div`, x0 + 6, f.top + 4);
    }
  }
}

function drawGrid(ctx: CanvasRenderingContext2D, f: Frame, volts: { lo: number; hi: number; step: number }) {
  const tStep = niceStep((f.end - f.start) / Math.max(f.w / 70, 1));
  const tDecimals = decimalsFor(tStep * 1e3);
  const vDecimals = decimalsFor(volts.step);
  const firstT = Math.ceil(f.start / tStep);
  const vCount = Math.round((volts.hi - volts.lo) / volts.step);

  ctx.lineWidth = 1;
  ctx.strokeStyle = COLORS.grid;
  ctx.beginPath();
  for (let k = firstT; k * tStep <= f.end; k++) {
    const px = Math.round(f.x(k * tStep)) + 0.5;
    ctx.moveTo(px, f.top);
    ctx.lineTo(px, f.top + f.h);
  }
  for (let k = 0; k <= vCount; k++) {
    const py = Math.round(f.y(volts.lo + k * volts.step)) + 0.5;
    ctx.moveTo(f.left, py);
    ctx.lineTo(f.left + f.w, py);
  }
  ctx.stroke();

  if (volts.lo < 0 && volts.hi > 0) {
    ctx.strokeStyle = COLORS.zero;
    ctx.beginPath();
    const py = Math.round(f.y(0)) + 0.5;
    ctx.moveTo(f.left, py);
    ctx.lineTo(f.left + f.w, py);
    ctx.stroke();
  }

  ctx.fillStyle = COLORS.label;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let k = firstT; k * tStep <= f.end; k++) {
    const t = k * tStep;
    ctx.fillText((t * 1e3).toFixed(tDecimals), f.x(t), f.top + f.h + 6);
  }
  ctx.textAlign = 'right';
  ctx.fillText('ms', f.left - 8, f.top + f.h + 6);
  ctx.textBaseline = 'middle';
  for (let k = 0; k <= vCount; k++) {
    const v = volts.lo + k * volts.step;
    ctx.fillText(`${(Math.abs(v) < 1e-9 ? 0 : v).toFixed(vDecimals)} V`, f.left - 8, f.y(v));
  }
}

/** t = 0 and the trigger level, where the scope puts them */
function drawTrigger(ctx: CanvasRenderingContext2D, f: Frame, volts: { lo: number; hi: number }) {
  if (f.start <= 0 && f.end >= 0) {
    const px = Math.round(f.x(0)) + 0.5;
    ctx.strokeStyle = COLORS.trigger;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(px, f.top);
    ctx.lineTo(px, f.top + f.h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = COLORS.label;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('T', px + 4, f.top + f.h - 4);
  }

  const trigger = captures.value[0]?.trigger;
  if (!trigger || !shown[trigger.source] || trigger.level < volts.lo || trigger.level > volts.hi) return;
  const py = f.y(trigger.level);
  const right = f.left + f.w;
  ctx.fillStyle = CHANNEL_COLORS[trigger.source];
  ctx.beginPath();
  ctx.moveTo(right, py - 5);
  ctx.lineTo(right - 7, py);
  ctx.lineTo(right, py + 5);
  ctx.fill();
}

function drawLayer(ctx: CanvasRenderingContext2D, f: Frame, layer: Layer, color: string) {
  const { t0, dt } = layer.capture;
  const { min, max } = layer.channel;
  const right = f.left + f.w;

  // the plot, minus what a finer capture draws
  ctx.save();
  ctx.beginPath();
  let from = f.left;
  for (const [a, b] of layer.covered) {
    const xa = Math.min(f.x(a), right);
    if (xa > from) ctx.rect(from, f.top, xa - from, f.h);
    from = Math.max(from, f.x(b));
  }
  if (from < right) ctx.rect(from, f.top, right - from, f.h);
  ctx.clip();
  ctx.fillStyle = color;

  const [i0, i1] = visibleColumns(layer, f.start, f.end);
  const pxPerColumn = dt / (f.end - f.start) * f.w;

  if (pxPerColumn < 1) {
    // several columns share a pixel, so draw each pixel's min to max
    let px = NaN;
    let lo = Infinity;
    let hi = -Infinity;
    let estimated = true;
    const flush = () => {
      if (lo > hi) return;
      const yt = f.y(hi);
      ctx.globalAlpha = estimated ? ESTIMATED_ALPHA : 1;
      ctx.fillRect(px, yt - LINE / 2, 1, f.y(lo) - yt + LINE);
    };
    for (let i = i0; i <= i1; i++) {
      const p = Math.floor(f.x(t0 + i * dt));
      if (p !== px) {
        flush();
        px = p;
        lo = Infinity;
        hi = -Infinity;
        estimated = true;
      }
      const a = min[i];
      const b = max[i];
      if (a === null || b === null) continue;
      lo = Math.min(lo, a);
      hi = Math.max(hi, b);
      if (!layer.estimated[i]) estimated = false;
    }
    flush();
  } else {
    // a step per column, with a riser where neighbours don't overlap
    let prev: { lo: number; hi: number } | null = null;
    for (let i = i0; i <= i1; i++) {
      const a = min[i];
      const b = max[i];
      if (a === null || b === null) {
        prev = null;
        continue;
      }
      const xl = f.x(t0 + (i - 0.5) * dt);
      const yt = f.y(b);
      const yb = f.y(a);
      ctx.globalAlpha = layer.estimated[i] ? ESTIMATED_ALPHA : 1;
      ctx.fillRect(xl, yt - LINE / 2, pxPerColumn, yb - yt + LINE);
      if (prev && (a > prev.hi || b < prev.lo)) {
        const y0 = a > prev.hi ? f.y(prev.hi) : f.y(prev.lo);
        const y1 = a > prev.hi ? yb : yt;
        ctx.fillRect(xl - LINE / 2, Math.min(y0, y1), LINE, Math.abs(y1 - y0));
      }
      prev = { lo: a, hi: b };
    }
  }
  ctx.restore();
}

function drawCursor(ctx: CanvasRenderingContext2D, f: Frame) {
  const t = cursor.value;
  if (t === null || t < f.start || t > f.end) return;
  const px = Math.round(f.x(t)) + 0.5;
  ctx.strokeStyle = COLORS.cursor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px, f.top);
  ctx.lineTo(px, f.top + f.h);
  ctx.stroke();

  for (const id of channelIds.value) {
    if (!shown[id]) continue;
    const s = sampleAt(id, t);
    if (!s) continue;
    ctx.fillStyle = CHANNEL_COLORS[id];
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
    for (const v of s.lo === s.hi ? [s.lo] : [s.lo, s.hi]) {
      ctx.beginPath();
      ctx.arc(px, f.y(v), 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

// ---- input ----

const pointers = new Map<number, { x: number; y: number }>();
let gesture: { range: { start: number; end: number }; x: number; distance: number; moved: boolean } | null = null;

function local(e: { clientX: number; clientY: number }) {
  const rect = canvas.value!.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

/** restarts from the current pointers, so a lifted finger doesn't make the view jump */
function beginGesture(moved: boolean) {
  const [a, b] = [...pointers.values()];
  gesture = {
    range: { ...range.value },
    x: b ? (a.x + b.x) / 2 : a.x,
    distance: b ? Math.hypot(a.x - b.x, a.y - b.y) : 0,
    moved,
  };
}

function onPointerDown(e: PointerEvent) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (pointers.size >= 2) return;
  canvas.value?.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, local(e));
  beginGesture(pointers.size > 1);
}

function onPointerMove(e: PointerEvent) {
  const p = local(e);
  if (!pointers.has(e.pointerId)) {
    if (e.pointerType === 'mouse') cursor.value = insidePlot(p.x) ? timeAt(p.x) : null;
    return;
  }
  pointers.set(e.pointerId, p);
  if (!gesture) return;

  const { left, w } = box();
  const { start, end } = gesture.range;
  const span = end - start;
  const [a, b] = [...pointers.values()];

  if (!b) {
    const dx = p.x - gesture.x;
    if (!gesture.moved && Math.abs(dx) < 4) return;
    gesture.moved = true;
    dragging.value = true;
    const shift = dx / w * span;
    setRange(start - shift, end - shift);
  } else {
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    if (!distance || !gesture.distance) return;
    // the time under the fingers' starting midpoint follows the midpoint
    const anchor = start + (gesture.x - left) / w * span;
    const { start: lo, end: hi } = extent.value;
    const next = Math.min(Math.max(span * gesture.distance / distance, minSpan.value), hi - lo);
    const from = anchor - ((a.x + b.x) / 2 - left) / w * next;
    setRange(from, from + next);
  }
  if (e.pointerType === 'mouse') cursor.value = insidePlot(p.x) ? timeAt(p.x) : null;
}

function onPointerUp(e: PointerEvent) {
  if (!pointers.has(e.pointerId)) return;
  // a touch that didn't move places the cursor, there is no hover
  if (e.type === 'pointerup' && e.pointerType !== 'mouse' && gesture && !gesture.moved && pointers.size === 1) {
    const p = local(e);
    cursor.value = insidePlot(p.x) ? timeAt(p.x) : null;
  }
  pointers.delete(e.pointerId);
  if (pointers.size) {
    beginGesture(true);
  } else {
    gesture = null;
    dragging.value = false;
  }
}

function onPointerLeave(e: PointerEvent) {
  if (e.pointerType === 'mouse' && !pointers.size) cursor.value = null;
}

// pinch on a trackpad arrives as ctrl + wheel, except in Safari
function onWheel(e: WheelEvent) {
  const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    if (safariGesture) return;
    const dy = Math.max(-60, Math.min(60, e.deltaY * scale));
    zoomAt(timeAt(local(e).x), Math.exp(dy * 0.01));
  } else if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
    // horizontal scrolling pans, vertical is left to the page
    e.preventDefault();
    const { start, end } = range.value;
    const shift = (e.deltaX || e.deltaY) * scale / box().w * (end - start);
    setRange(start + shift, end + shift);
  }
}

// Safari's trackpad pinch - not part of the TS DOM types
interface SafariGestureEvent extends UIEvent {
  scale: number;
  clientX: number;
  clientY: number;
}

let safariGesture = false;
let gestureScale = 1;

function onGestureStart(e: Event) {
  e.preventDefault();
  safariGesture = true;
  gestureScale = 1;
}

function onGestureChange(e: Event) {
  e.preventDefault();
  // on touch screens the pointer events already handle the pinch
  if (pointers.size > 1) return;
  const g = e as SafariGestureEvent;
  zoomAt(timeAt(local(g).x), gestureScale / g.scale);
  gestureScale = g.scale;
}

function onGestureEnd(e: Event) {
  e.preventDefault();
  safariGesture = false;
}

// ---- loading ----

let active = false;

async function load() {
  const current = view.value;
  if (!current) return;
  status.value = 'loading…';
  try {
    const loaded = await Promise.all(current.captures.map(loadCapture));
    if (current !== view.value) return;
    captures.value = loaded;
    status.value = '';
    cursor.value = null;
    fit();
  } catch {
    if (current === view.value) status.value = 'could not load the capture';
  }
}

function resize() {
  const el = canvas.value;
  const host = plot.value;
  if (!el || !host) return;
  const dpr = window.devicePixelRatio || 1;
  el.width = Math.round(host.clientWidth * dpr);
  el.height = Math.round(host.clientHeight * dpr);
  size.value = { w: host.clientWidth, h: host.clientHeight };
  // resizing the canvas clears it, so redraw now rather than next frame
  draw();
}

watch(viewKey, () => {
  if (active) load();
});

watch([range, cursor, captures, size, () => shown.CH1, () => shown.CH2], scheduleDraw);

let intersectionObserver: IntersectionObserver | null = null;
let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  // fetches only once near the viewport, like the other lazy figures
  intersectionObserver = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    active = true;
    load();
    intersectionObserver?.disconnect();
    intersectionObserver = null;
  }, { rootMargin: '200px' });
  if (container.value) intersectionObserver.observe(container.value);

  resizeObserver = new ResizeObserver(resize);
  if (plot.value) resizeObserver.observe(plot.value);

  const el = canvas.value;
  el?.addEventListener('wheel', onWheel, { passive: false });
  el?.addEventListener('gesturestart', onGestureStart);
  el?.addEventListener('gesturechange', onGestureChange);
  el?.addEventListener('gestureend', onGestureEnd);
});

onBeforeUnmount(() => {
  intersectionObserver?.disconnect();
  resizeObserver?.disconnect();
  cancelAnimationFrame(frame);
  const el = canvas.value;
  el?.removeEventListener('wheel', onWheel);
  el?.removeEventListener('gesturestart', onGestureStart);
  el?.removeEventListener('gesturechange', onGestureChange);
  el?.removeEventListener('gestureend', onGestureEnd);
});
</script>

<style scoped lang="sass">
.scope-viewer
  margin: 24px 0
  width: 100%

.options-div
  display: flex
  flex-wrap: wrap
  align-items: center
  gap: 8px 24px
  margin-bottom: 8px

.option-list
  display: flex
  flex-wrap: wrap
  align-items: center

.option-grid
  display: flex
  flex-wrap: wrap
  gap: 4px 12px

.label
  margin-right: 8px

.zoom-buttons
  margin-left: auto

.scope-plot
  position: relative
  width: 100%

  canvas
    position: absolute
    inset: 0
    width: 100%
    height: 100%
    display: block
    // vertical swipes still scroll the page, horizontal ones pan
    touch-action: pan-y
    cursor: crosshair

    &.dragging
      cursor: grabbing

.scope-status
  position: absolute
  inset: 0
  display: flex
  align-items: center
  justify-content: center
  font-size: 12px
  pointer-events: none

.scope-readout
  display: flex
  flex-wrap: wrap
  justify-content: space-between
  gap: 4px 16px
  margin-top: 6px
  font-size: 12px
  line-height: 1.5
  text-align: left
  font-variant-numeric: tabular-nums

.readout-values
  display: flex
  flex-wrap: wrap
  gap: 0 16px

.scope-viewer-description
  margin-top: 8px
  text-align: center
  font-size: 12px
</style>
