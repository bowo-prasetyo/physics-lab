<script setup lang="ts">
import { computed, ref } from 'vue'
import { fixed } from '@/i18n/formatters'
import { useLocale } from '@/composables/useLocale'
import { localizeExperimentText } from '@/i18n/experiment-ui'
import { emptyLuminosityDistance, fitFlatModel, flatLuminosityDistance, PANTHEON_PLUS_BINS } from '@/physics'

const emit = defineEmits<{ fit: [omegaM: number] }>()
const { locale } = useLocale()
const tx = (value: string) => localizeExperimentText(value, locale.value) ?? value

// Matter fraction of a flat universe (dark energy is the rest). The model curve
// appears only after the learner fits it, and only while the slider matches.
const matter = ref(0.5)
const fitted = ref<number | null>(null)
const shown = computed(() => fitted.value !== null && fitted.value === matter.value)
const fit = computed(() => fitFlatModel(matter.value))
function fitModel() {
  fitted.value = matter.value
  emit('fit', matter.value)
}

// Everything is drawn relative to an empty universe, anchored on the nearby supernovae (z < 0.05),
// where every model agrees: points above zero are fainter, and so farther, than in an empty universe.
const empty = (z: number) => 5 * Math.log10(emptyLuminosityDistance(z))
const nearby = PANTHEON_PLUS_BINS.filter((b) => b.z < 0.05)
const anchor = nearby.reduce((s, b) => s + (b.mu - empty(b.z)) / b.error ** 2, 0) / nearby.reduce((s, b) => s + 1 / b.error ** 2, 0)
const points = PANTHEON_PLUS_BINS.map((b) => ({ z: b.z, dmu: b.mu - empty(b.z) - anchor, error: b.error }))

const W = 560
const H = 300
const left = 56
const right = 16
const top = 14
const bottom = 40
const Z_MIN = 0.01
const Z_MAX = 2
const Y_MIN = -0.8
const Y_MAX = 0.8
const x = (z: number) => left + (Math.log10(z / Z_MIN) / Math.log10(Z_MAX / Z_MIN)) * (W - left - right)
const y = (dmu: number) => top + ((Y_MAX - dmu) / (Y_MAX - Y_MIN)) * (H - top - bottom)
const curve = computed(() => {
  const parts: string[] = []
  for (let i = 0; i <= 120; i++) {
    const z = Z_MIN * (Z_MAX / Z_MIN) ** (i / 120)
    const dmu = 5 * Math.log10(flatLuminosityDistance(z, matter.value)) + fit.value.offset - empty(z) - anchor
    parts.push(`${x(z).toFixed(1)} ${y(Math.max(Y_MIN, Math.min(Y_MAX, dmu))).toFixed(1)}`)
  }
  return 'M ' + parts.join(' L ')
})
const zTicks = [0.01, 0.1, 1]
const yTicks = [-0.8, -0.4, 0, 0.4, 0.8]
</script>

<template>
  <div class="card panel-card">
    <h3>{{ tx('Measured: distant supernovae') }}</h3>
    <p class="small muted">{{ tx('Type Ia supernovae all reach nearly the same peak brightness, so how bright one looks gives its distance. These are 1 580 measured supernovae, grouped by redshift. Fit a flat universe of matter and dark energy to them.') }}</p>
    <div class="panel-grid">
      <div>
        <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="tx('Brightness of supernovae against redshift, compared with an empty universe')">
          <g class="axes">
            <line :x1="left" :y1="y(Y_MIN)" :x2="W - right" :y2="y(Y_MIN)" />
            <line :x1="left" :y1="y(Y_MIN)" :x2="left" :y2="top" />
            <line class="zero" :x1="left" :y1="y(0)" :x2="W - right" :y2="y(0)" />
          </g>
          <g class="ticks">
            <template v-for="t in yTicks" :key="t">
              <line :x1="left - 4" :y1="y(t)" :x2="left" :y2="y(t)" />
              <text :x="left - 8" :y="y(t) + 4" text-anchor="end">{{ fixed(t, 1) }}</text>
            </template>
            <template v-for="t in zTicks" :key="t">
              <line :x1="x(t)" :y1="y(Y_MIN)" :x2="x(t)" :y2="y(Y_MIN) + 4" />
              <text :x="x(t)" :y="y(Y_MIN) + 16" text-anchor="middle">{{ fixed(t, t < 0.1 ? 2 : 1) }}</text>
            </template>
          </g>
          <text class="axis-label" :x="(W + left) / 2" :y="H - 6" text-anchor="middle">{{ tx('Redshift z') }}</text>
          <text class="axis-label" :x="12" :y="(H - bottom) / 2" text-anchor="middle" :transform="`rotate(-90 12 ${(H - bottom) / 2})`">{{ tx('Fainter than an empty universe (mag)') }}</text>
          <path v-if="shown" class="model" :d="curve" />
          <g class="data">
            <template v-for="(p, i) in points" :key="i">
              <line :x1="x(p.z)" :y1="y(p.dmu - p.error)" :x2="x(p.z)" :y2="y(p.dmu + p.error)" />
              <circle :cx="x(p.z)" :cy="y(p.dmu)" r="3.5" />
            </template>
          </g>
        </svg>
        <div class="legend">
          <span><i class="legend-data"></i>{{ tx('Measured (Pantheon+)') }}</span>
          <span v-if="shown"><i class="legend-model"></i>{{ tx('Fitted model') }}</span>
        </div>
      </div>
      <div class="controls">
        <label class="control-label" for="cosmology-matter"><span>{{ tx('Matter, Ωₘ (dark energy is the rest)') }}</span><strong>{{ fixed(matter, 2) }}</strong></label>
        <input id="cosmology-matter" v-model.number="matter" type="range" min="0" max="1" step="0.01" />
        <button class="btn btn-primary" type="button" @click="fitModel">{{ tx('Fit this model') }}</button>
        <div v-if="shown" class="readouts" aria-live="polite">
          <div><span>{{ tx('Matter and dark energy') }}</span><strong>Ωₘ = {{ fixed(matter, 2) }}, ΩΛ = {{ fixed(1 - matter, 2) }}</strong></div>
          <div><span>{{ tx('Misfit χ² for 12 groups') }}</span><strong>{{ fixed(fit.chiSquare, 1) }}</strong><small>{{ tx('A model that fits well gives about 10.') }}</small></div>
        </div>
        <p v-else class="pending">{{ tx('Fit the model to compare it with the supernovae.') }}</p>
        <p class="small muted">{{ tx('Pantheon+ (2022), 1 580 supernovae with z ≥ 0.01. Only uncorrelated uncertainties are used; the published analysis also includes correlations and systematic effects.') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel-card { margin-top:16px; }
.panel-card h3 { margin:0 0 4px; }
.panel-grid { display:grid; grid-template-columns:minmax(0,1.4fr) minmax(230px,1fr); gap:16px; align-items:start; margin-top:12px; }
.panel-grid svg { display:block; width:100%; }
.axes line { stroke:var(--text-muted); stroke-width:1.2; }
.axes .zero { stroke-dasharray:3 4; }
.ticks line { stroke:var(--text-muted); }
.ticks text,.axis-label { fill:var(--text-muted); font-size:12px; }
.data line { stroke:var(--text); stroke-width:1.4; }
.data circle { fill:var(--text); }
.model { fill:none; stroke:var(--accent); stroke-width:2.6; }
.legend { display:flex; flex-wrap:wrap; gap:12px; font-size:.78rem; color:var(--text-muted); }
.legend span { display:flex; align-items:center; gap:6px; }
.legend i { display:inline-block; width:20px; border-top:2px solid var(--accent); }
.legend .legend-data { width:8px; height:8px; border:none; border-radius:50%; background:var(--text); }
.pending { margin:4px 0; padding:12px 14px; border-left:3px solid var(--accent); border-radius:var(--radius-sm); background:var(--surface-2); }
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
@media(max-width:760px) { .panel-grid { grid-template-columns:1fr; } }
</style>
