<script setup lang="ts">
import { computed, ref } from 'vue'
import { fixed, formatNumber } from '@/i18n/formatters'
import { useLocale } from '@/composables/useLocale'
import { localizeExperimentText } from '@/i18n/experiment-ui'
import { COSMOLOGIES, cosmicTime, scaleFactorAtTemperature } from '@/physics'
import { ERAS, EVIDENCE_LABELS, type Era } from './eras'
import type { EraId } from './useEvolvingSpace'

const emit = defineEmits<{ visit: [era: EraId] }>()
const { locale } = useLocale()
const tx = (value: string) => localizeExperimentText(value, locale.value) ?? value

const our = COSMOLOGIES.find((c) => c.id === 'our')!
const SECONDS_PER_GYR = 3.15576e16
const chosen = ref<EraId>('cmb')
const visited = ref<EraId | null>(null)
const shown = computed<Era | null>(() => (visited.value === chosen.value ? ERAS.find((e) => e.id === chosen.value) ?? null : null))
function goBack() {
  visited.value = chosen.value
  emit('visit', chosen.value)
}

const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** A number as m × 10ⁿ, with the mantissa in the reader's language. */
function scientific(value: number): string {
  const exponent = Math.floor(Math.log10(value))
  const mantissa = value / 10 ** exponent
  const power = String(Math.abs(exponent)).split('').map((d) => SUPERSCRIPT[Number(d)]).join('')
  return `${fixed(mantissa, 1)} × 10${exponent < 0 ? '⁻' : ''}${power}`
}
const reading = computed(() => {
  if (!shown.value) return null
  const a = scaleFactorAtTemperature(shown.value.temperature)
  const seconds = cosmicTime(our, a) * SECONDS_PER_GYR
  const time = seconds >= 3.15576e7
    ? `${formatNumber(seconds / 3.15576e7, { maximumSignificantDigits: 2 })} ${tx('years')}`
    : seconds >= 60
      ? `${fixed(seconds / 60, 0)} ${tx('minutes')}`
      : `${scientific(seconds)} s`
  return { temperature: `${scientific(shown.value.temperature)} K`, size: scientific(1 / a), time }
})
</script>

<template>
  <div class="card panel-card">
    <h3>{{ tx('How far back can we test it?') }}</h3>
    <p class="small muted">{{ tx('Run the model back and the universe gets hotter and denser. Choose an era, go back to it, and see what, if anything, tests the model there.') }}</p>
    <div class="panel-grid">
      <fieldset class="eras">
        <legend>{{ tx('Era') }}</legend>
        <label v-for="era in ERAS" :key="era.id" class="era">
          <input v-model="chosen" type="radio" name="cosmology-era" :value="era.id" />
          <span>{{ tx(era.label) }}</span>
        </label>
        <button class="btn btn-primary" type="button" @click="goBack">{{ tx('Go back to this era') }}</button>
      </fieldset>
      <div>
        <div v-if="shown && reading" class="readouts" aria-live="polite">
          <div><span>{{ tx('Temperature of the radiation') }}</span><strong>{{ reading.temperature }}</strong></div>
          <div><span>{{ tx('Time since the Big Bang, in the model') }}</span><strong>{{ reading.time }}</strong></div>
          <div><span>{{ tx('Distances since then have grown by a factor of') }}</span><strong>{{ reading.size }}</strong></div>
          <div :class="['evidence', shown.evidence]"><span>{{ tx('What tests it') }}</span><strong>{{ tx(EVIDENCE_LABELS[shown.evidence]) }}</strong><small>{{ tx(shown.what) }}</small></div>
        </div>
        <p v-else class="pending">{{ tx('Go back to an era to see the model’s readings and the evidence for it.') }}</p>
        <p class="small muted">{{ tx('Times before about a second are indicative: the model keeps today’s particle content, and the real early universe had more kinds of particles.') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel-card { margin-top:16px; }
.panel-card h3 { margin:0 0 4px; }
.panel-grid { display:grid; grid-template-columns:minmax(220px,.8fr) minmax(0,1.4fr); gap:16px; align-items:start; margin-top:12px; }
.eras { display:grid; gap:8px; margin:0; padding:0; border:0; }
.eras legend { font-size:.86rem; margin-bottom:4px; }
.era { display:flex; gap:8px; align-items:flex-start; font-size:.9rem; }
.era input { margin-top:3px; accent-color:var(--accent); }
.readouts { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin-bottom:10px; }
.readouts div { padding:10px; border-radius:8px; background:var(--surface-2); }
.readouts .evidence { grid-column:1/-1; border-left:3px solid var(--accent); }
.readouts .evidence.untested { border-left-color:var(--text-muted); border-left-style:dashed; }
.readouts span,.readouts strong,.readouts small { display:block; }
.readouts span { color:var(--text-muted); font-size:.78rem; }
.readouts strong { margin-top:4px; font-variant-numeric:tabular-nums; }
.readouts small { margin-top:4px; font-size:.85rem; }
.pending { margin:0 0 10px; padding:12px 14px; border-left:3px solid var(--accent); border-radius:var(--radius-sm); background:var(--surface-2); }
.small { font-size:.85rem; margin:0; }
@media(max-width:760px) { .panel-grid { grid-template-columns:1fr; } .readouts { grid-template-columns:1fr; } }
</style>
