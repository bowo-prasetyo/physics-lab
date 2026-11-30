<script setup lang="ts">
import { computed, ref } from 'vue'
import { fixed, formatNumber } from '@/i18n/formatters'
import { useLocale } from '@/composables/useLocale'
import { localizeExperimentText } from '@/i18n/experiment-ui'
import { COSMOLOGIES, horizonAngleAt } from '@/physics'

const emit = defineEmits<{ measure: [z: number] }>()
const { locale } = useLocale()
const tx = (value: string) => localizeExperimentText(value, locale.value) ?? value

const our = COSMOLOGIES.find((c) => c.id === 'our')!
/** Redshifts offered: light from galaxies, the earliest galaxies, and the CMB (z ≈ 1090, Planck 2018). */
const CHOICES = [3, 10, 100, 1090] as const
const z = ref<(typeof CHOICES)[number]>(10)
const measured = ref<number | null>(null)
const shown = computed(() => measured.value === z.value)
function measure() {
  measured.value = z.value
  emit('measure', z.value)
}
const angle = computed(() => horizonAngleAt(our, 1 / (1 + z.value)))
/** How many horizon-sized patches fit across half the sky (180°). */
const patches = computed(() => Math.max(1, Math.round(180 / angle.value)))

const W = 560
const H = 90
const left = 10
const right = 10
const strip = computed(() => {
  const n = Math.min(patches.value, 400)
  const width = (W - left - right) / n
  return Array.from({ length: n }, (_, i) => ({ x: left + i * width, width }))
})
</script>

<template>
  <div class="card panel-card">
    <h3>{{ tx('The horizon problem') }}</h3>
    <p class="small muted">{{ tx('Light we receive left its source long ago. By then, how far could any signal have travelled since the Big Bang? Choose some light, and see how large a patch of our sky that is.') }}</p>
    <div class="panel-grid">
      <div>
        <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="tx('Half the sky, divided into patches that had been in contact')">
          <template v-if="shown">
            <rect v-for="(p, i) in strip" :key="i" :class="i % 2 ? 'patch odd' : 'patch'" :x="p.x" y="20" :width="p.width" height="40" />
            <text class="caption" :x="W / 2" y="80" text-anchor="middle">{{ tx('Half the sky (180°), in patches that had been in contact') }}</text>
          </template>
          <text v-else class="pending-text" :x="W / 2" y="48" text-anchor="middle">{{ tx('Measure the horizon to divide the sky.') }}</text>
        </svg>
      </div>
      <div class="controls">
        <fieldset class="choices">
          <legend>{{ tx('Light that left when the redshift was') }}</legend>
          <label v-for="choice in CHOICES" :key="choice"><input v-model="z" type="radio" name="cosmology-horizon" :value="choice" /> z = {{ formatNumber(choice) }}<span v-if="choice === 1090"> ({{ tx('the CMB') }})</span></label>
        </fieldset>
        <button class="btn btn-primary" type="button" @click="measure">{{ tx('Measure the horizon') }}</button>
        <div v-if="shown" class="readouts" aria-live="polite">
          <div><span>{{ tx('Size of the horizon then, on our sky today') }}</span><strong>{{ fixed(angle, angle < 10 ? 1 : 0) }}°</strong></div>
          <div><span>{{ tx('Patches across half the sky, none ever in contact with another') }}</span><strong>{{ formatNumber(patches) }}</strong></div>
        </div>
        <p v-else class="pending">{{ tx('Measure the horizon to see the angle.') }}</p>
        <p class="small muted">{{ tx('Our universe (ΛCDM) with no inflation, run back to a = 0; a flat universe, so angles follow from comoving distances.') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel-card { margin-top:16px; }
.panel-card h3 { margin:0 0 4px; }
.panel-grid { display:grid; grid-template-columns:minmax(0,1.4fr) minmax(230px,1fr); gap:16px; align-items:start; margin-top:12px; }
.panel-grid svg { display:block; width:100%; }
.patch { fill:var(--accent); opacity:.85; }
.patch.odd { opacity:.45; }
.caption,.pending-text { fill:var(--text-muted); font-size:13px; }
.choices { display:grid; gap:6px; margin:0; padding:0; border:0; font-size:.9rem; }
.choices legend { font-size:.86rem; margin-bottom:4px; }
.choices input { accent-color:var(--accent); }
.pending { margin:4px 0; padding:12px 14px; border-left:3px solid var(--accent); border-radius:var(--radius-sm); background:var(--surface-2); }
.controls { display:grid; gap:10px; }
.readouts { display:grid; gap:10px; }
.readouts div { padding:10px; border-radius:8px; background:var(--surface-2); }
.readouts span,.readouts strong { display:block; }
.readouts span { color:var(--text-muted); font-size:.78rem; }
.readouts strong { margin-top:4px; font-variant-numeric:tabular-nums; }
.small { font-size:.85rem; margin:0; }
@media(max-width:760px) { .panel-grid { grid-template-columns:1fr; } }
</style>
