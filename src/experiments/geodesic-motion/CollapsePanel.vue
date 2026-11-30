<script setup lang="ts">
import { computed, ref } from 'vue'
import { fixed, significant } from '@/i18n/formatters'
import { useLocale } from '@/composables/useLocale'
import {
  collapseArrivalTime, collapseHorizonParameter, collapseProperTime, collapseRedshift, collapseTimeToCentre, collapseTimeToHorizon,
  newtonianFreeFallTime, schwarzschildRadius, SOLAR_MASS, SPEED_OF_LIGHT,
} from '@/physics'
import { localizeGeodesicText } from './copy'
import type { CollapseRun } from './predictions'

defineProps<{ advanced: boolean }>()
const emit = defineEmits<{ run: [run: CollapseRun] }>()
const { locale } = useLocale()
const tx = (value: string) => localizeGeodesicText(value, locale.value)

// A ball of dust with the mass of ten Suns collapses from rest (Oppenheimer–Snyder).
// Times are converted from r_s/c to milliseconds for this mass.
const STAR_MASS = 10
const MS = (schwarzschildRadius(STAR_MASS * SOLAR_MASS) / SPEED_OF_LIGHT) * 1000
const START = { min: 1.5, max: 10, step: 0.5 }
const start = ref(5)
const measured = ref<number | null>(null)
const shown = computed(() => measured.value !== null && measured.value === start.value)
function collapse() {
  measured.value = start.value
  emit('run', { kind: 'collapse', start: start.value })
}

const horizonParameter = computed(() => collapseHorizonParameter(start.value))
const atHorizon = computed(() => collapseTimeToHorizon(start.value))
const atCentre = computed(() => collapseTimeToCentre(start.value))

/** Parameter η where a target is first reached by an increasing function of η, by bisection before the horizon. */
function solve(target: number, value: (eta: number) => number): number {
  let lo = 0
  let hi = horizonParameter.value
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    if (mid === lo || mid === hi) break
    if (value(mid) < target) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}
// The chart runs until the light is stretched a thousandfold.
const span = computed(() => collapseArrivalTime(start.value, solve(1000, (e) => collapseRedshift(start.value, e))))
const last = computed(() => {
  const eta = solve(span.value, (e) => collapseArrivalTime(start.value, e))
  return { reading: collapseProperTime(start.value, eta), stretch: collapseRedshift(start.value, eta) }
})

const W = 560
const H = 300
const left = 52
const right = 16
const top = 14
const bottom = 40
const yTop = computed(() => atCentre.value * 1.08)
const x = (arrival: number) => left + (arrival / span.value) * (W - left - right)
const y = (reading: number) => top + (1 - reading / yTop.value) * (H - top - bottom)
const telescope = computed(() => {
  const etas: number[] = []
  for (let i = 0; i <= 120; i++) etas.push((0.95 * horizonParameter.value * i) / 120)
  for (let j = 1; j <= 90; j++) etas.push(horizonParameter.value * (1 - 0.05 * 10 ** (-(7 * j) / 90)))
  const points: string[] = []
  for (const eta of etas) {
    const arrival = collapseArrivalTime(start.value, eta)
    points.push(`${x(Math.min(arrival, span.value)).toFixed(1)} ${y(collapseProperTime(start.value, eta)).toFixed(1)}`)
    if (arrival >= span.value) break
  }
  return 'M ' + points.join(' L ')
})
const ms = (value: number) => (value * MS >= 10 ? fixed(value * MS, 1) : fixed(value * MS, 2))
const ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((f) => f * yTop.value))
</script>

<template>
  <div class="card dynamic-card">
    <h3>{{ tx('A star collapses') }}</h3>
    <p class="small muted">{{ tx('A star of ten solar masses, with nothing left to hold it up, collapses from rest. A clock rides on its surface; a telescope far away watches it.') }}</p>
    <div class="dynamic-grid">
      <div>
        <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="tx('Surface clock reading seen through the telescope, against time at the telescope')">
          <g class="chart-axes">
            <line :x1="left" :y1="y(0)" :x2="W - right" :y2="y(0)" />
            <line :x1="left" :y1="y(0)" :x2="left" :y2="top" />
          </g>
          <text class="axis-label" :x="(W + left) / 2" :y="H - 6" text-anchor="middle">{{ tx('Time at the telescope (ms)') }}</text>
          <text class="axis-label" :x="14" :y="(H - bottom) / 2" text-anchor="middle" :transform="`rotate(-90 14 ${(H - bottom) / 2})`">{{ tx('Surface clock reading (ms)') }}</text>
          <template v-if="shown">
            <g class="chart-ticks">
              <template v-for="(value, i) in ticks" :key="i">
                <line :x1="left - 4" :y1="y(value)" :x2="left" :y2="y(value)" />
                <text :x="left - 8" :y="y(value) + 4" text-anchor="end">{{ ms(value) }}</text>
              </template>
              <text :x="left" :y="y(0) + 16" text-anchor="start">0</text>
              <text :x="W - right" :y="y(0) + 16" text-anchor="end">{{ ms(span) }}</text>
            </g>
            <line class="centre-line" :x1="left" :y1="y(atCentre)" :x2="W - right" :y2="y(atCentre)" />
            <line class="horizon-line" :x1="left" :y1="y(atHorizon)" :x2="W - right" :y2="y(atHorizon)" />
            <path class="telescope" :d="telescope" />
          </template>
          <text v-else class="pending-text" :x="W / 2" :y="H / 2" text-anchor="middle">{{ tx('Let the star collapse to see what the telescope shows.') }}</text>
        </svg>
        <div v-if="shown" class="orbit-legend">
          <span><i class="legend-telescope"></i>{{ tx('Surface clock, seen through the telescope') }}</span>
          <span><i class="legend-horizon"></i>{{ tx('Its reading as it crosses the horizon') }}</span>
          <span><i class="legend-centre"></i>{{ tx('Its reading at the centre') }}</span>
        </div>
      </div>
      <div class="controls">
        <label class="control-label" for="geodesic-collapse-start"><span>{{ tx('Starting radius of the star') }}</span><strong>{{ fixed(start, 1) }} rₛ</strong></label>
        <input id="geodesic-collapse-start" v-model.number="start" type="range" v-bind="START" />
        <button class="btn btn-primary" type="button" @click="collapse">{{ tx('Let it collapse') }}</button>
        <div v-if="shown" class="readouts" aria-live="polite">
          <div><span>{{ tx('Surface clock at the horizon') }}</span><strong>{{ ms(atHorizon) }} ms</strong></div>
          <div><span>{{ tx('Surface clock at the centre') }}</span><strong>{{ ms(atCentre) }} ms</strong></div>
          <div><span>{{ tx('Seen through the telescope at the end of the chart') }}</span><strong>{{ ms(last.reading) }} ms</strong><small>{{ tx('Light stretched by a factor of {n}').replace('{n}', significant(last.stretch, 2)) }}</small></div>
          <div v-if="advanced"><span>{{ tx('Newton’s free-fall time to the centre') }}</span><strong>{{ ms(newtonianFreeFallTime(start)) }} ms</strong></div>
        </div>
        <p v-else class="pending">{{ tx('Let the star collapse to see the surface clock’s readings.') }}</p>
        <p class="small muted">{{ tx('Pressureless dust collapsing from rest (Oppenheimer–Snyder). The telescope receives light sent straight outward; dimming is not drawn.') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dynamic-card { margin-top:16px; }
.dynamic-card h3 { margin:0 0 4px; }
.dynamic-grid { display:grid; grid-template-columns:minmax(0,1.4fr) minmax(230px,1fr); gap:16px; align-items:start; margin-top:12px; }
.dynamic-grid svg { display:block; width:100%; }
.chart-axes line { stroke:var(--text-muted); stroke-width:1.2; }
.chart-ticks line { stroke:var(--text-muted); }
.chart-ticks text,.axis-label { fill:var(--text-muted); font-size:12px; }
.telescope { fill:none; stroke:var(--accent); stroke-width:2.6; stroke-linejoin:round; }
.horizon-line { stroke:var(--text); stroke-dasharray:8 4; stroke-width:1.5; }
.centre-line { stroke:var(--text-muted); stroke-dasharray:2 4; stroke-width:1.5; }
.pending-text { fill:var(--text-muted); font-size:14px; }
.pending { margin:4px 0; padding:12px 14px; border-left:3px solid var(--accent); border-radius:var(--radius-sm); background:var(--surface-2); }
.orbit-legend { display:flex; flex-wrap:wrap; gap:12px; font-size:.78rem; color:var(--text-muted); }
.orbit-legend span { display:flex; align-items:center; gap:6px; }
.orbit-legend i { display:inline-block; width:20px; border-top:2px solid var(--accent); }
.orbit-legend .legend-horizon { border-color:var(--text); border-top-style:dashed; }
.orbit-legend .legend-centre { border-color:var(--text-muted); border-top-style:dotted; }
.controls { display:grid; gap:10px; }
.control-label { display:flex; justify-content:space-between; gap:8px; font-size:.86rem; }
.control-label strong { font-variant-numeric:tabular-nums; }
.controls input[type=range] { width:100%; accent-color:var(--accent); }
.readouts { display:grid; gap:10px; }
.readouts div { padding:10px; border-radius:8px; background:var(--surface-2); }
.readouts span,.readouts strong,.readouts small { display:block; }
.readouts span { color:var(--text-muted); font-size:.78rem; }
.readouts strong { margin-top:4px; font-variant-numeric:tabular-nums; }
.readouts small { margin-top:2px; color:var(--text-muted); font-size:.75rem; }
.small { font-size:.85rem; margin:0; }
@media(max-width:760px) { .dynamic-grid { grid-template-columns:1fr; } }
</style>
