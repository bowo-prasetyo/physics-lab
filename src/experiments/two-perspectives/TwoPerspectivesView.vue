<script setup lang="ts">
import { fixed, formatNumber } from '@/i18n/formatters'
import LocalizedExperimentGuide from '@/components/LocalizedExperimentGuide.vue'
import { getExperimentModuleEyebrow, experimentSectionLabel } from '@/i18n/experiment-metadata'
import ShareExperiment from '@/components/ShareExperiment.vue'
import ExperimentSupport from '@/components/ExperimentSupport.vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import MathFormula from '@/components/MathFormula.vue'
import ParameterSlider from '@/components/ParameterSlider.vue'
import PredictionCard from '@/components/PredictionCard.vue'
import InfoCallout from '@/components/InfoCallout.vue'
import PredictionChart, { type ChartSeries } from '@/components/PredictionChart.vue'
import TwoPerspectivesMath from './TwoPerspectivesMath.vue'
import { PREDICTIONS } from './predictions'
import { DESCRIPTION_INFO, SCENARIO_INFO, derivation } from './content'
import { BETA_RANGE, SCENARIOS, isScenario, useTwoPerspectives } from './useTwoPerspectives'
import { DESCRIPTIONS, GALILEAN_DILATION_FACTOR, TIME_DILATION_MEASUREMENTS, predict, type Description } from '@/physics'
import { snapToRange, useQuerySync } from '@/composables/useQuerySync'
import { useLevel } from '@/composables/useLevel'
import { atLeast, isLevel } from '@/levels'
import { useLocale } from '@/composables/useLocale'
import { localizeExperimentText } from '@/i18n/experiment-ui'
import { localizePredictions } from '@/i18n/experiment-content'

const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const tx = (value: string) => localizeExperimentText(value, locale.value) ?? value

// A setup can be shared as a link, e.g. #/relativity/two-perspectives?level=advanced&scenario=flashes&beta=0.6
if (isLevel(route.query.level)) level.value = route.query.level
const { scenario, beta, measured, observations, predictions, measurement, measure, dataShown, compareWithData } = useTwoPerspectives({
  scenario: isScenario(route.query.scenario) ? route.query.scenario : 'light',
  beta: snapToRange(route.query.beta, BETA_RANGE, 0.5),
})

useQuerySync({
  sources: [scenario, beta, level],
  write: () => ({ level: level.value, scenario: scenario.value, beta: beta.value.toFixed(2) }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    if (isScenario(query.scenario)) scenario.value = query.scenario
    beta.value = snapToRange(query.beta, BETA_RANGE, beta.value)
  },
})

const predictionList = computed(() => localizePredictions('two-perspectives', PREDICTIONS, locale.value).filter((p) => atLeast(level.value, p.minLevel)))
const observed = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.observed(observations.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, localizeExperimentText(p.hint?.(observations.value) ?? null, locale.value)])))

const info = computed(() => SCENARIO_INFO[scenario.value])

// Measured against predicted dilation factors for fast muons: relativity predicts the line y = x, Galilean physics y = 1.
const DATA_MAX = 32
const dx = (f: number) => 56 + (f / DATA_MAX) * 500
const dy = (f: number) => 262 - (f / DATA_MAX) * 240
const DATA_TICKS = [0, 8, 16, 24, 32]
const showWorkingOpen = computed(() => atLeast(level.value, 'intermediate'))

const format = (value: number) => `${fixed(value, info.value.digits)} ${info.value.unit}`

/** How a description's prediction compares with the measurement. */
function verdict(d: Description): { ok: boolean; text: string } {
  const diff = predictions.value[d] - measurement.value
  if (Math.abs(diff) < 1e-9) return { ok: true, text: tx('Matches the measurement') }
  const pct = Math.abs((100 * diff) / measurement.value)
  const percent = measurement.value !== 0 ? ` (${pct >= 10 ? fixed(pct, 0) : formatNumber(pct, { maximumSignificantDigits: 2 })}%)` : ''
  return { ok: false, text: tx(`Off by ${fixed(Math.abs(diff), info.value.digits)} ${info.value.unit}${percent}`) }
}

const SAMPLES = Array.from({ length: 100 }, (_, i) => i / 100)
const chartSeries = computed<ChartSeries[]>(() =>
  DESCRIPTIONS.map((d) => ({
    id: d,
    kind: d,
    label: tx(d === 'spacetime' ? `${DESCRIPTION_INFO[d].title} (dashed: lies on the Lorentz line)` : DESCRIPTION_INFO[d].title),
    dashed: d === 'spacetime',
    points: SAMPLES.map((x) => ({ x, y: predict(scenario.value, d, x) })),
  })),
)
</script>

<template>
  <article class="lesson container">
    <header class="lesson-head">
      <p class="eyebrow">{{ getExperimentModuleEyebrow('two-perspectives', locale) }}</p>
      <h1>{{ localizeExperimentText('Space and time versus spacetime', locale) ?? 'Space and time versus spacetime' }}</h1>
      <p class="lead">{{ localizeExperimentText('Three mathematical descriptions of the same situations. Which ones match what we measure, and do the ones that match disagree about anything at all?', locale) ?? 'Three mathematical descriptions of the same situations. Which ones match what we measure, and do the ones that match disagree about anything at all?' }}</p>
    </header>

    <ShareExperiment />

    <ExperimentSupport experiment-id="two-perspectives" :module-number="4" focus="Compare predictions from Galilean, Lorentzian space-and-time, and spacetime descriptions without confusing mathematical language with experimental differences." prompt="Can two mathematical descriptions disagree about their interpretation yet make the same measurable predictions?" action="Choose each scenario, compare all three descriptions at several speeds, then reveal the measurement evidence." reflect="Which predictions agree with observation, and which disagreements are about interpretation rather than measured outcomes?" />

    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ experimentSectionLabel('predict', locale) }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. Each explanation unlocks only after you have tested it in the experiment below.') }}</p>
      <div class="prediction-grid">
        <PredictionCard
          v-for="(p, i) in predictionList"
          :key="p.id"
          :prediction="p"
          :observed="observed[p.id] ?? false"
          :hint="hints[p.id]"
          :index="i + 1"
        />
      </div>
    </section>

    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ experimentSectionLabel('experiment', locale) }}</h2>

      <div class="card setup">
        <fieldset class="tabs">
          <legend>{{ localizeExperimentText('Situation', locale) ?? 'Situation' }}</legend>
          <label v-for="s in SCENARIOS" :key="s" :class="{ active: scenario === s }">
            <input v-model="scenario" type="radio" :value="s" class="sr-only" />
            {{ tx(SCENARIO_INFO[s].tab) }}
          </label>
        </fieldset>
        <p class="setup-text">{{ tx(info.setup) }}</p>
        <div class="setup-row">
          <ParameterSlider v-model="beta" :label="localizeExperimentText('Ship speed', locale) ?? 'Ship speed'" symbol="v/c" unit="c" v-bind="BETA_RANGE" :digits="2" :signed="false" />
          <p class="question"><span class="muted">{{ tx('Predicting:') }}</span> <strong>{{ tx(info.quantity) }}</strong></p>
        </div>
      </div>

      <div class="columns">
        <article v-for="d in DESCRIPTIONS" :key="d" :class="['card', 'description', d]">
          <h3>{{ tx(DESCRIPTION_INFO[d].title) }}</h3>
          <p class="assumption">{{ tx(DESCRIPTION_INFO[d].assumption) }}</p>
          <details class="working" :open="showWorkingOpen">
            <summary>{{ localizeExperimentText('Show the working', locale) ?? 'Show the working' }}</summary>
            <MathFormula display :tex="derivation(scenario, d, beta)" />
          </details>
          <p class="value num">{{ format(predictions[d]) }}</p>
          <p v-if="measured" class="badge" :class="verdict(d).ok ? 'ok' : 'off'">
            {{ verdict(d).ok ? '✓' : '✗' }} {{ verdict(d).text }}
          </p>
        </article>

        <article class="card description measurement" aria-live="polite">
          <h3>{{ tx('What experiments find') }}</h3>
          <template v-if="!measured">
            <p class="assumption">{{ tx('Nature decides. Compare the three predictions, then check them against real measurements.') }}</p>
            <button class="btn btn-primary" type="button" @click="measure">{{ localizeExperimentText('Make the measurement', locale) ?? 'Make the measurement' }}</button>
          </template>
          <template v-else>
            <p class="value num">{{ format(measurement) }}</p>
            <p class="evidence">{{ tx(info.evidence) }}</p>
          </template>
        </article>
      </div>

      <div class="card chart-card">
        <h3>{{ tx("The predictions at every speed") }}</h3>
        <PredictionChart
          :series="chartSeries"
          :x-max="1"
          :x-label="tx('ship speed v (fraction of c)')"
          :y-label="tx(info.axis)"
          :marker="beta"
          :measured="measured ? measurement : null"
        />
      </div>

      <div class="card data-card">
        <h3>{{ tx('Measured: fast muons') }}</h3>
        <p class="muted small">{{ tx('Muons decay. Fast ones survive longer than muons at rest by a dilation factor. Two published experiments measured it; each point is plotted at the factor relativity predicted for that experiment.') }}</p>
        <svg class="data-plot" viewBox="0 0 600 300" role="img" :aria-label="tx('Measured dilation factor against predicted dilation factor')">
          <g class="data-grid">
            <line v-for="f in DATA_TICKS" :key="'gx' + f" :x1="dx(f)" :x2="dx(f)" :y1="dy(0)" :y2="dy(DATA_MAX)" />
            <line v-for="f in DATA_TICKS" :key="'gy' + f" :x1="dx(0)" :x2="dx(DATA_MAX)" :y1="dy(f)" :y2="dy(f)" />
          </g>
          <line class="data-axis" :x1="dx(0)" :y1="dy(0)" :x2="dx(DATA_MAX)" :y2="dy(0)" />
          <line class="data-axis" :x1="dx(0)" :y1="dy(0)" :x2="dx(0)" :y2="dy(DATA_MAX)" />
          <text v-for="f in DATA_TICKS" :key="'tx' + f" class="data-tick" :x="dx(f)" :y="dy(0) + 16" text-anchor="middle">{{ f }}</text>
          <text v-for="f in DATA_TICKS" :key="'ty' + f" class="data-tick" :x="dx(0) - 6" :y="dy(f) + 4" text-anchor="end">{{ f }}</text>
          <text class="data-label" :x="dx(DATA_MAX / 2)" y="296" text-anchor="middle">{{ tx('Predicted dilation factor') }}</text>
          <text class="data-label" x="14" :y="dy(DATA_MAX / 2)" text-anchor="middle" :transform="`rotate(-90 14 ${dy(DATA_MAX / 2)})`">{{ tx('Measured dilation factor') }}</text>
          <line class="line-relativity" :x1="dx(0)" :y1="dy(0)" :x2="dx(DATA_MAX)" :y2="dy(DATA_MAX)" />
          <line class="line-galilean" :x1="dx(0)" :y1="dy(GALILEAN_DILATION_FACTOR)" :x2="dx(DATA_MAX)" :y2="dy(GALILEAN_DILATION_FACTOR)" />
          <template v-if="dataShown">
            <g v-for="m in TIME_DILATION_MEASUREMENTS" :key="m.id" class="data-point">
              <line :x1="dx(m.predicted - m.predictedUncertainty)" :x2="dx(m.predicted + m.predictedUncertainty)" :y1="dy(m.measured)" :y2="dy(m.measured)" />
              <line :x1="dx(m.predicted)" :x2="dx(m.predicted)" :y1="dy(m.measured - m.measuredUncertainty)" :y2="dy(m.measured + m.measuredUncertainty)" />
              <circle :cx="dx(m.predicted)" :cy="dy(m.measured)" r="5" />
            </g>
          </template>
        </svg>
        <div class="data-legend">
          <span><i class="legend-relativity"></i>{{ tx('Space + time and spacetime: measured = predicted') }}</span>
          <span><i class="legend-galilean"></i>{{ tx('Galilean: a factor of 1 at every speed') }}</span>
        </div>
        <button v-if="!dataShown" class="btn btn-primary" type="button" @click="compareWithData">{{ tx('Compare with the measurements') }}</button>
        <div v-else class="table-scroll">
          <table>
            <thead><tr><th scope="col">{{ tx('Experiment') }}</th><th scope="col">{{ tx('Predicted by relativity') }}</th><th scope="col">{{ tx('Measured') }}</th></tr></thead>
            <tbody>
              <tr v-for="m in TIME_DILATION_MEASUREMENTS" :key="m.id">
                <th scope="row">{{ tx(m.label) }} ({{ m.year }})<span class="source">{{ tx('Source') }}: {{ m.reference }}</span></th>
                <td class="num">{{ m.predictedUncertainty > 0 ? `${formatNumber(m.predicted)} ± ${formatNumber(m.predictedUncertainty)}` : formatNumber(m.predicted) }}</td>
                <td class="num">{{ `${fixed(m.measured, m.measuredUncertainty < 0.1 ? 2 : 1)} ± ${fixed(m.measuredUncertainty, m.measuredUncertainty < 0.1 ? 2 : 1)}` }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <details class="lesson-disclosure">
      <summary>{{ experimentSectionLabel('mathematicsDisclosure', locale) }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
      <h2 id="maths-title"><span class="step-no">3</span> {{ experimentSectionLabel('mathematics', locale) }}</h2>
      <TwoPerspectivesMath :level="level" :beta="beta" />
    </section>
    </details>

    <details class="lesson-disclosure">
      <summary>{{ experimentSectionLabel('meaningDisclosure', locale) }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
      <h2 id="meaning-title"><span class="step-no">4</span> {{ experimentSectionLabel('meaning', locale) }}</h2>
      <div class="meaning">
        <InfoCallout kind="physics" :title="experimentSectionLabel('establishedPhysics', locale)">
          <ul>
            <li>
              {{ localizeExperimentText('The speed of light is the same for every observer, whatever the motion of its source (Michelson and Morley, 1887; CERN, 1964). The Galilean description cannot accommodate this.', locale) }}
            </li>
            <li>{{ localizeExperimentText('The Galilean description is the low-speed limit of relativity: for objects much slower than light its errors are tiny.', locale) }}</li>
            <li>
              {{ localizeExperimentText('The space + time (Lorentz) description and the spacetime description are mathematically equivalent formulations of special relativity. They make identical predictions for every measurement.', locale) }}
            </li>
          </ul>
        </InfoCallout>
        <InfoCallout kind="interpretation" :title="experimentSectionLabel('interpretation', locale)">
          <ul>
            <li>
              <strong>{{ localizeExperimentText('Is spacetime real, or a convenient bookkeeping?', locale) }}</strong> {{ localizeExperimentText('Equivalent predictions cannot settle this. Some physicists and philosophers take the four-dimensional geometry as the basic reality; others see it as a compact way of describing how measurements by different observers relate, with space and time (or the behaviour of rods and clocks) more basic.', locale) }}
            </li>
            <li>
              <strong>{{ localizeExperimentText('An instructive historical case:', locale) }}</strong> {{ localizeExperimentText('Lorentz’s own interpretation kept an absolute space and time, with a hidden “true” rest frame, and explained time dilation as an effect on moving clocks. It predicts exactly the same measurements as Einstein’s relativity, yet most physicists set it aside because its special frame can never be detected.', locale) }}
            </li>
            <li>
              <strong>{{ localizeExperimentText('Choosing a description', locale) }}</strong> {{ localizeExperimentText('is often a matter of convenience: 3 + 1 splits are standard in computer simulations of colliding black holes, while four-dimensional geometry makes invariants obvious.', locale) }}
            </li>
          </ul>
        </InfoCallout>
      </div>
      <LocalizedExperimentGuide experiment-id="two-perspectives" />
    </section>
    </details>

    <nav class="next card" :aria-label="experimentSectionLabel('nextSteps', locale)">
      <p>{{ localizeExperimentText('Next: “Gravity and clock rates”, in which gravity, not motion, changes how fast clocks tick.', locale) }}</p>
      <span class="nav-links">
        <RouterLink to="/relativity/moving-clocks">{{ tx("← Different clocks") }}</RouterLink>
        <RouterLink to="/gravity/clock-rates">{{ tx('Gravity and clock rates →') }}</RouterLink>
        <RouterLink to="/">{{ tx("All modules") }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
section[aria-labelledby='experiment-title'] {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 0 0 10px;
  padding: 0;
  border: 0;
}

.tabs legend {
  float: left;
  margin-right: 6px;
  font-weight: 700;
}

.tabs label {
  padding: 6px 14px;
  border: 1px solid var(--border);
  border-radius: 999px;
  font-weight: 600;
  cursor: pointer;
}

.tabs label.active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
}

.tabs label:has(input:focus-visible) {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}

.setup-text {
  max-width: 75ch;
}

.setup-row {
  display: grid;
  grid-template-columns: minmax(220px, 360px) 1fr;
  gap: 16px 24px;
  align-items: center;
}

.question {
  margin: 0;
}

.columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  align-items: stretch;
}

.description {
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-top: 5px solid var(--border);
  min-width: 0;
}

.description h3 {
  margin: 0;
}

.description.galilean {
  border-top-color: var(--observer);
}

.description.lorentz {
  border-top-color: var(--accent);
}

.description.spacetime {
  border-top-color: var(--success);
}

.description.measurement {
  border-top-color: var(--text);
  background: var(--surface-2);
}

.assumption {
  color: var(--text-muted);
  font-size: 0.92rem;
}

.working :deep(.katex-display) {
  font-size: 0.92em;
}

.working summary {
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9rem;
}

.value {
  margin: auto 0 0;
  font-size: 1.7rem;
  font-weight: 700;
}

.badge {
  margin: 0;
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  font-weight: 700;
}

.badge.ok {
  background: var(--success-soft);
  color: var(--success);
}

.badge.off {
  background: var(--warn-soft);
  color: var(--warn);
}

.evidence {
  font-size: 0.88rem;
  margin: 0;
}

.measurement .btn {
  margin-top: auto;
}

.data-card { display: grid; gap: 10px; }
.data-card h3 { margin: 0; }
.data-card .btn { justify-self: start; }
.data-plot { display: block; width: 100%; max-height: 340px; }
.data-grid line { stroke: var(--grid); stroke-width: 1; }
.data-axis { stroke: var(--axis); stroke-width: 1.5; }
.data-tick, .data-label { fill: var(--text-muted); font-size: 12px; }
.line-relativity { stroke: var(--accent); stroke-width: 2.5; }
.line-galilean { stroke: var(--warn); stroke-width: 2.5; stroke-dasharray: 7 5; }
.data-point line { stroke: var(--text); stroke-width: 2; }
.data-point circle { fill: var(--text); stroke: var(--surface); stroke-width: 2; }
.data-legend { display: flex; flex-wrap: wrap; gap: 12px; font-size: .8rem; color: var(--text-muted); }
.data-legend span { display: flex; align-items: center; gap: 6px; }
.data-legend i { display: inline-block; width: 22px; border-top: 3px solid var(--accent); }
.data-legend .legend-galilean { border-color: var(--warn); border-top-style: dashed; }
.data-card .table-scroll { overflow-x: auto; }
.data-card table { width: 100%; border-collapse: collapse; font-size: .88rem; }
.data-card th, .data-card td { padding: 4px 8px; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top; }
.data-card td.num { white-space: nowrap; font-variant-numeric: tabular-nums; }
.data-card .source { display: block; margin-top: 2px; font-weight: 400; font-size: .78rem; color: var(--text-muted); }
.chart-card h3 {
  margin-bottom: 8px;
}

.nav-links {
  display: inline-flex;
  gap: 16px;
}

@media (max-width: 640px) {
  .setup-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .card {
    padding: 14px;
  }

  .prediction-grid,
  .meaning {
    grid-template-columns: 1fr;
  }
}
</style>
