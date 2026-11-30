<script setup lang="ts">
import { computed, ref } from 'vue'
import { fixed, significant } from '@/i18n/formatters'
import { useLocale } from '@/composables/useLocale'
import { chirpMass, gwCycles, gwFrequencyBeforeCoalescence, iscoGwFrequency, SOLAR_MASS, timeToCoalescence } from '@/physics'
import { localizeGeodesicText } from './copy'
import { chirpDuration, type InspiralRun } from './predictions'

defineProps<{ advanced: boolean }>()
const emit = defineEmits<{ run: [run: InspiralRun] }>()
const { locale } = useLocale()
const tx = (value: string) => localizeGeodesicText(value, locale.value)

// Two equal, non-spinning black holes, at leading order. Shown only after the
// learner lets them spiral in, and only while the mass still matches that run.
const MASS = { min: 1, max: 60, step: 1 }
const mass = ref(10)
const measured = ref<number | null>(null)
const shown = computed(() => measured.value !== null && measured.value === mass.value)
function spiral() {
  measured.value = mass.value
  emit('run', { kind: 'inspiral', mass: mass.value })
}

const LOW = 35
const HIGH = 150
const TOP = 250
const chirp = computed(() => chirpMass(mass.value, mass.value) * SOLAR_MASS)
const fromLow = computed(() => timeToCoalescence(chirp.value, LOW))
const lowToHigh = computed(() => chirpDuration(mass.value))
const cycles = computed(() => gwCycles(chirp.value, LOW, HIGH))
const isco = computed(() => iscoGwFrequency(2 * mass.value * SOLAR_MASS))

// Chart: frequency against time before the merger, from 35 Hz to the top of the plot.
const W = 560
const H = 300
const left = 52
const right = 16
const top = 14
const bottom = 40
const x = (timeLeft: number) => left + (1 - timeLeft / fromLow.value) * (W - left - right)
const y = (f: number) => top + (1 - f / TOP) * (H - top - bottom)
const curve = computed(() => {
  const below: string[] = []
  const above: string[] = []
  const steps = 240
  const end = timeToCoalescence(chirp.value, TOP)
  for (let i = 0; i <= steps; i++) {
    // Denser sampling near the end, where the frequency climbs fastest.
    const tau = end + (fromLow.value - end) * (1 - i / steps) ** 3
    const f = gwFrequencyBeforeCoalescence(chirp.value, tau)
    const point = `${x(tau).toFixed(1)} ${y(f).toFixed(1)}`
    if (f <= isco.value) below.push(point)
    else {
      const joint = below[below.length - 1]
      if (above.length === 0 && joint) above.push(joint)
      above.push(point)
    }
  }
  const path = (points: string[]) => (points.length > 1 ? 'M ' + points.join(' L ') : '')
  return { below: path(below), above: path(above) }
})
const seconds = (value: number) => (value >= 10 ? fixed(value, 0) : value >= 1 ? fixed(value, 1) : fixed(value, 2))
</script>

<template>
  <div class="card dynamic-card">
    <h3>{{ tx('Two black holes spiral together') }}</h3>
    <p class="small muted">{{ tx('Two equal black holes orbit each other and send out gravitational waves. Choose their masses, let them spiral in, and follow the frequency of the waves.') }}</p>
    <div class="dynamic-grid">
      <div>
        <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="tx('Frequency of the waves against the time left before the merger')">
          <g class="chart-axes">
            <line :x1="left" :y1="y(0)" :x2="W - right" :y2="y(0)" />
            <line :x1="left" :y1="y(0)" :x2="left" :y2="top" />
          </g>
          <g class="chart-ticks">
            <template v-for="f in [0, 50, 100, 150, 200, 250]" :key="f">
              <line :x1="left - 4" :y1="y(f)" :x2="left" :y2="y(f)" />
              <text :x="left - 8" :y="y(f) + 4" text-anchor="end">{{ fixed(f, 0) }}</text>
            </template>
          </g>
          <text class="axis-label" :x="(W + left) / 2" :y="H - 6" text-anchor="middle">{{ tx('Time before the merger (s)') }}</text>
          <text class="axis-label" :x="14" :y="(H - bottom) / 2" text-anchor="middle" :transform="`rotate(-90 14 ${(H - bottom) / 2})`">{{ tx('Frequency (Hz)') }}</text>
          <template v-if="shown">
            <g class="chart-ticks">
              <text :x="left" :y="y(0) + 16" text-anchor="start">−{{ seconds(fromLow) }}</text>
              <text :x="W - right" :y="y(0) + 16" text-anchor="end">0</text>
            </g>
            <line class="band" :x1="left" :y1="y(HIGH)" :x2="W - right" :y2="y(HIGH)" />
            <text class="band-label" :x="left + 6" :y="y(HIGH) - 5">{{ fixed(HIGH, 0) }} Hz</text>
            <template v-if="isco < TOP">
              <line class="isco" :x1="left" :y1="y(isco)" :x2="W - right" :y2="y(isco)" />
              <text class="band-label" :x="left + 6" :y="y(isco) - 5">{{ tx('Innermost stable orbit') }}</text>
            </template>
            <path class="chirp" :d="curve.below" />
            <path class="chirp beyond" :d="curve.above" />
          </template>
          <text v-else class="pending-text" :x="W / 2" :y="H / 2" text-anchor="middle">{{ tx('Let them spiral in to draw the chirp.') }}</text>
        </svg>
        <div v-if="shown" class="orbit-legend">
          <span><i class="legend-chirp"></i>{{ tx('Wave frequency (leading order)') }}</span>
          <span><i class="legend-beyond"></i>{{ tx('Past the innermost stable orbit: only a guide') }}</span>
        </div>
      </div>
      <div class="controls">
        <label class="control-label" for="geodesic-binary-mass"><span>{{ tx('Mass of each black hole') }}</span><strong>{{ fixed(mass, 0) }} M☉</strong></label>
        <input id="geodesic-binary-mass" v-model.number="mass" type="range" v-bind="MASS" />
        <button class="btn btn-primary" type="button" @click="spiral">{{ tx('Let them spiral in') }}</button>
        <div v-if="shown" class="readouts" aria-live="polite">
          <div><span>{{ tx('From 35 Hz to the merger') }}</span><strong>{{ seconds(fromLow) }} s</strong></div>
          <div><span>{{ tx('From 35 Hz to 150 Hz') }}</span><strong>{{ seconds(lowToHigh) }} s · {{ fixed(cycles, 0) }} {{ tx('cycles') }}</strong><small>{{ tx('Measured for GW150914: about 0.2 s and about 8 cycles') }}</small></div>
          <div v-if="advanced"><span>{{ tx('Frequency at the innermost stable orbit') }}</span><strong>{{ significant(isco, 3) }} Hz</strong></div>
        </div>
        <p v-else class="pending">{{ tx('Let them spiral in to see how long the chirp lasts.') }}</p>
        <p class="small muted">{{ tx('Leading-order (quadrupole) inspiral of two equal, non-spinning black holes. It does not model the merger or the ringdown that follows.') }}</p>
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
.chart-ticks text,.axis-label,.band-label { fill:var(--text-muted); font-size:12px; }
.band { stroke:var(--text-muted); stroke-dasharray:2 4; }
.isco { stroke:var(--text-muted); stroke-dasharray:8 4; }
.chirp { fill:none; stroke:var(--accent); stroke-width:2.6; stroke-linejoin:round; }
.chirp.beyond { stroke-dasharray:5 5; stroke-width:2; }
.pending-text { fill:var(--text-muted); font-size:14px; }
.pending { margin:4px 0; padding:12px 14px; border-left:3px solid var(--accent); border-radius:var(--radius-sm); background:var(--surface-2); }
.orbit-legend { display:flex; flex-wrap:wrap; gap:12px; font-size:.78rem; color:var(--text-muted); }
.orbit-legend span { display:flex; align-items:center; gap:6px; }
.orbit-legend i { display:inline-block; width:20px; border-top:2px solid var(--accent); }
.orbit-legend .legend-beyond { border-top-style:dashed; }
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
