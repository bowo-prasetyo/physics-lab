<script setup lang="ts">
import { SISTER_APP_NAME, sisterAppUrl } from '@/family'
import { fixed } from '@/i18n/formatters'
import { computed, ref, useId } from 'vue'
import { useRoute } from 'vue-router'
import ExperimentSupport from '@/components/ExperimentSupport.vue'
import InfoCallout from '@/components/InfoCallout.vue'
import MathFormula from '@/components/MathFormula.vue'
import PendulumView from '@/components/PendulumView.vue'
import PredictionCard from '@/components/PredictionCard.vue'
import ShareExperiment from '@/components/ShareExperiment.vue'
import { useAnimationFrame } from '@/composables/useAnimationFrame'
import { useLevel } from '@/composables/useLevel'
import { useQuerySync, snapToRange } from '@/composables/useQuerySync'
import { useLocale } from '@/composables/useLocale'
import { atLeast, isLevel } from '@/levels'
import { localizePredictions } from '@/i18n/experiment-content'
import { getExperimentModuleEyebrow, experimentSectionLabel } from '@/i18n/experiment-metadata'
import {
  HAND_TIMING_SIGMA, SECONDS_PER_DAY, STEEL_EXPANSION, PENDULUM_CALIBRATION_TEMPERATURE,
  clockError, clockRateError, exactPeriod, meanAndSpread, periodFromTiming, periodUncertainty, raisedClockRateGain, simulatedTimingError,
  type ClockId,
} from '@/physics'
import { localizeComparingClocksText } from './copy'
import { DURATIONS, PREDICTIONS, SWING_CHOICES, type ClockRun, type RoomRun, type TimingRun } from './predictions'

const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const id = useId()
const tx = (value: string) => localizeComparingClocksText(value, locale.value)
// The sister app's lesson that continues the atom's story (docs/product/FAMILY.md)
const qubitLessonUrl = computed(() => sisterAppUrl(locale.value, 'interference'))

const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))

// The pendulum being timed: 1 m long on the Earth, released from 10°.
const G = 9.81
const LENGTH = 1
const AMPLITUDE_DEG = 10
const TRUE_PERIOD = exactPeriod(LENGTH, G, (AMPLITUDE_DEG * Math.PI) / 180)

/** Room temperature (°C). */
const TEMPERATURE = { min: 0, max: 40, step: 1 }
const temperature = ref(snapToRange(route.query.temp, TEMPERATURE, 20))
const days = ref<number>(DURATIONS.find((d) => String(d) === route.query.days) ?? 7)
const swings = ref<number>(SWING_CHOICES.find((n) => String(n) === route.query.n) ?? 1)
const raised = ref(route.query.raised === '1')
if (isLevel(route.query.level)) level.value = route.query.level
useQuerySync({
  sources: [temperature, days, swings, raised, level],
  write: () => ({ level: level.value, temp: String(temperature.value), days: String(days.value), n: String(swings.value), raised: raised.value ? '1' : '0' }),
  read: (query) => {
    if (isLevel(query.level)) level.value = query.level
    temperature.value = snapToRange(query.temp, TEMPERATURE, temperature.value)
    days.value = DURATIONS.find((d) => String(d) === query.days) ?? days.value
    swings.value = SWING_CHOICES.find((n) => String(n) === query.n) ?? swings.value
    raised.value = query.raised === '1'
  },
})

const runs = ref<ClockRun[]>([])
const timings = computed(() => runs.value.filter((r): r is TimingRun => r.kind === 'timing'))

// The pendulum swings in real time, so the learner's own presses carry their real reaction time.
const swinging = ref(false)
const t = ref(0)
useAnimationFrame(swinging, (dt) => { t.value += dt })
const omega = (2 * Math.PI) / TRUE_PERIOD
const theta = computed(() => ((AMPLITUDE_DEG * Math.PI) / 180) * Math.cos(omega * t.value))
/** The bob crosses the centre line moving right at t = (3/4 + k) T. */
const crossingsBy = (time: number) => Math.floor(time / TRUE_PERIOD - 0.75) + 1

const startedAt = ref<number | null>(null)
const elapsed = computed(() => (startedAt.value === null ? 0 : t.value - startedAt.value))
const swingsSinceStart = computed(() => (startedAt.value === null ? 0 : Math.max(0, crossingsBy(t.value) - crossingsBy(startedAt.value))))

function toggleSwing(): void {
  swinging.value = !swinging.value
  if (!swinging.value) startedAt.value = null
}
function record(mode: TimingRun['mode'], total: number): void {
  runs.value = [...runs.value, { kind: 'timing', mode, swings: swings.value, total, period: periodFromTiming(total, swings.value) }]
}
function pressStopwatch(): void {
  if (!swinging.value) return
  if (startedAt.value === null) {
    startedAt.value = t.value
    return
  }
  const total = t.value - startedAt.value
  startedAt.value = null
  record('own', total)
}
function simulateTiming(): void {
  const index = timings.value.filter((r) => r.mode === 'simulated').length
  record('simulated', swings.value * TRUE_PERIOD + simulatedTimingError(index))
}

const lastTiming = computed(() => timings.value.at(-1) ?? null)
// For each swing count timed at least twice: the mean and spread of the periods, against σ/N.
const timingGroups = computed(() =>
  SWING_CHOICES.flatMap((n) => {
    const periods = timings.value.filter((r) => r.swings === n).map((r) => r.period)
    if (periods.length < 2) return []
    const { mean, spread } = meanAndSpread(periods)
    return [{ swings: n, count: periods.length, mean, spread: spread as number, expected: periodUncertainty(HAND_TIMING_SIGMA, n) }]
  }),
)

const lastRoom = ref<RoomRun | null>(null)
function runClocks(): void {
  const run: RoomRun = { kind: 'room', temperature: temperature.value, days: days.value, raised: advanced.value && raised.value }
  lastRoom.value = run
  runs.value = [...runs.value, run]
}
const CLOCK_NAMES: Record<ClockId, string> = {
  pendulum: 'Pendulum clock (steel rod)',
  quartz: 'Quartz watch',
  atomic: 'Atomic clock (reference)',
}
const DURATION_TEXT: Record<number, string> = {
  1: '1 day',
  7: '1 week',
  30: '30 days',
  365: '1 year',
}
const clockRows = computed(() => {
  const room = lastRoom.value
  if (!room) return []
  return (['pendulum', 'quartz', 'atomic'] as const).map((clock) => {
    const rate = clockRateError(clock, room.temperature)
    return { clock, perDay: clockError(rate, SECONDS_PER_DAY), total: clockError(rate, room.days * SECONDS_PER_DAY) }
  })
})
const rodChange = computed(() => (lastRoom.value ? STEEL_EXPANSION * (lastRoom.value.temperature - PENDULUM_CALIBRATION_TEMPERATURE) * 100 : 0))
const raisedGain = computed(() => (lastRoom.value?.raised ? clockError(raisedClockRateGain(1, G), lastRoom.value.days * SECONDS_PER_DAY) : null))

const predictions = computed(() => localizePredictions('comparing-clocks', PREDICTIONS, locale.value).filter((p) => atLeast(level.value, p.minLevel)))
const observed = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.observed(runs.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => {
  const hint = p.hint?.(runs.value) ?? null
  return [p.id, hint === null ? null : tx(hint)]
})))

const zero = (x: number) => (Object.is(x, -0) ? 0 : x)
const signed = (x: number, digits: number) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${fixed(Math.abs(zero(x)), digits)}`
const seconds = (x: number) => `${signed(x, Math.abs(x) < 1 ? 3 : 1)} s`
/** A clock's error over a run: seconds, or minutes and hours once it is large. */
const drift = (x: number) => (Math.abs(x) >= 3 * 3600 ? `${signed(x / 3600, 1)} h` : Math.abs(x) >= 600 ? `${signed(x / 60, 1)} min` : seconds(x))
const MODE_TEXT: Record<TimingRun['mode'], string> = { own: 'Your presses', simulated: 'Simulated' }
</script>

<template>
  <article class="lesson container clocks-lab">
    <header class="lesson-head">
      <p class="eyebrow">{{ getExperimentModuleEyebrow('comparing-clocks', locale) }}</p>
      <h1>{{ tx('Comparing clocks') }}</h1>
      <p class="lead">{{ tx('Time a pendulum with a stopwatch, then leave three clocks built on different physics in a warm or a cold room. How precisely can you measure a time, and which clock can you trust?') }}</p>
    </header>

    <ShareExperiment />

    <ExperimentSupport
      experiment-id="comparing-clocks"
      :module-number="2"
      focus="Every clock counts a repeating process, and keeps time only as well as that process ignores its surroundings. Every time measurement has an uncertainty."
      prompt="If two clocks disagree, how do you decide which one is wrong, and how precisely can you time anything by hand?"
      action="Time the pendulum one swing and many swings at a time; then change the room’s temperature and compare how far each clock drifts."
      reflect="Why is the second defined by atoms rather than by a pendulum or a crystal, and what limits a measurement made by hand?"
    />

    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ experimentSectionLabel('predict', locale) }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. Each explanation unlocks only after you have made the timing or run that tests it.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(p, i) in predictions" :key="p.id" :prediction="p" :observed="observed[p.id] ?? false" :hint="hints[p.id]" :index="i + 1" />
      </div>
    </section>

    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ experimentSectionLabel('experiment', locale) }}</h2>
      <div class="experiment-grid">
        <div class="card">
          <h3>{{ tx('Time the pendulum') }}</h3>
          <p class="small muted">{{ tx('Start the stopwatch as the bob crosses the centre line moving right. Stop it when the bob has crossed it moving right as many times as the swings you chose.') }}</p>
          <PendulumView :theta="theta" :amplitude-deg="AMPLITUDE_DEG" :length="LENGTH" :mass="1" />
          <div class="stopwatch" aria-live="polite">
            <div><span>{{ tx('Stopwatch') }}</span><strong>{{ fixed(elapsed, 2) }} s</strong></div>
            <div><span>{{ tx('Swings completed since you started') }}</span><strong>{{ swingsSinceStart }}</strong></div>
          </div>
          <div class="row">
            <button class="btn" type="button" @click="toggleSwing">{{ tx(swinging ? 'Stop the pendulum' : 'Release the pendulum') }}</button>
            <button class="btn btn-primary" type="button" :disabled="!swinging" @click="pressStopwatch">{{ tx(startedAt === null ? 'Start the stopwatch' : 'Stop the stopwatch') }}</button>
          </div>
          <fieldset class="choices">
            <legend>{{ tx('Swings to time') }}</legend>
            <label v-for="n in SWING_CHOICES" :key="n" class="chip-option"><input v-model="swings" type="radio" :name="`${id}-swings`" :value="n" :disabled="startedAt !== null" /> {{ n }}</label>
          </fieldset>
          <button class="btn btn-small" type="button" :disabled="startedAt !== null" @click="simulateTiming">{{ tx('Simulate a person timing it') }}</button>
          <p class="small muted">{{ tx('The simulated person’s presses are late by a random reaction time: a start-and-stop timing is off by about 0.1 s, as measured for real timekeepers.') }}</p>
          <div v-if="lastTiming" class="readouts">
            <div><span>{{ tx('Period from your last timing') }}</span><strong>{{ fixed(lastTiming.period, 3) }} s</strong></div>
            <div><span>{{ tx('True period of this pendulum') }}</span><strong>{{ fixed(TRUE_PERIOD, 3) }} s</strong></div>
            <div class="wide"><span>{{ tx('Difference from the true period') }}</span><strong>{{ seconds(lastTiming.period - TRUE_PERIOD) }}</strong></div>
          </div>
        </div>

        <div class="card">
          <h3>{{ tx('Three clocks in a room') }}</h3>
          <p class="small muted">{{ tx('All three clocks were set to keep perfect time: the pendulum clock at 20 °C, the quartz watch at 25 °C, where its crystal is at its best.') }}</p>
          <label class="control-label" :for="`${id}-temp`"><span>{{ tx('Room temperature') }}</span><strong>{{ fixed(temperature, 0) }} °C</strong></label>
          <input :id="`${id}-temp`" v-model.number="temperature" type="range" v-bind="TEMPERATURE" />
          <fieldset class="choices">
            <legend>{{ tx('Run for') }}</legend>
            <label v-for="d in DURATIONS" :key="d" class="chip-option"><input v-model="days" type="radio" :name="`${id}-days`" :value="d" /> {{ tx(DURATION_TEXT[d] ?? '') }}</label>
          </fieldset>
          <label v-if="advanced" class="check"><input v-model="raised" type="checkbox" /> {{ tx('Raise a second atomic clock by 1 m') }}</label>
          <button class="btn btn-primary" type="button" @click="runClocks">{{ tx('Run the clocks') }}</button>
          <div v-if="lastRoom" class="table-scroll" aria-live="polite">
            <table>
              <caption>{{ tx('Each clock against the true time') }} · {{ fixed(lastRoom.temperature, 0) }} °C · {{ tx(DURATION_TEXT[lastRoom.days] ?? '') }}</caption>
              <thead><tr><th scope="col">{{ tx('Clock') }}</th><th scope="col">{{ tx('Gains (+) or loses (−) per day') }}</th><th scope="col">{{ tx('Off after the run') }}</th></tr></thead>
              <tbody>
                <tr v-for="row in clockRows" :key="row.clock">
                  <th scope="row">{{ tx(CLOCK_NAMES[row.clock]) }}</th><td>{{ seconds(row.perDay) }}</td><td>{{ drift(row.total) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="lastRoom" class="readouts">
            <div v-if="intermediate"><span>{{ tx('Pendulum rod length, compared with 20 °C') }}</span><strong>{{ signed(rodChange, 3) }} %</strong></div>
            <div v-if="raisedGain !== null"><span>{{ tx('Raised atomic clock, ahead of the lower one') }}</span><strong>{{ signed(raisedGain * 1e9, 2) }} ns</strong></div>
          </div>
          <p v-else class="pending">{{ tx('Run the clocks to compare them.') }}</p>
        </div>
      </div>

      <div v-if="timings.length" class="card runs">
        <div class="runs-heading"><h3>{{ tx('Your timings') }}</h3><button class="btn btn-small" type="button" @click="runs = runs.filter((r) => r.kind !== 'timing')">{{ tx('Clear timings') }}</button></div>
        <div class="table-scroll">
          <table>
            <thead><tr><th>#</th><th>{{ tx('Timed by') }}</th><th>{{ tx('Swings') }}</th><th>{{ tx('Stopwatch') }}</th><th>{{ tx('Period') }}</th><th>{{ tx('Difference from the true period') }}</th></tr></thead>
            <tbody>
              <tr v-for="(run, i) in timings" :key="i">
                <td>{{ i + 1 }}</td><td>{{ tx(MODE_TEXT[run.mode]) }}</td><td>{{ run.swings }}</td><td>{{ fixed(run.total, 2) }} s</td><td>{{ fixed(run.period, 3) }} s</td><td>{{ seconds(run.period - TRUE_PERIOD) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="advanced && timingGroups.length" class="table-scroll">
          <table>
            <caption>{{ tx('Spread of the periods, for each number of swings timed') }}</caption>
            <thead><tr><th>{{ tx('Swings') }}</th><th>{{ tx('Timings') }}</th><th>{{ tx('Mean period') }}</th><th>{{ tx('Spread (standard deviation)') }}</th><th>{{ tx('Expected for a 0.1 s hand error, σ/N') }}</th></tr></thead>
            <tbody>
              <tr v-for="g in timingGroups" :key="g.swings">
                <td>{{ g.swings }}</td><td>{{ g.count }}</td><td>{{ fixed(g.mean, 3) }} s</td><td>{{ fixed(g.spread, 3) }} s</td><td>{{ fixed(g.expected, 3) }} s</td>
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
        <h3>{{ tx('Timing many periods') }}</h3>
        <p>{{ tx('Timing N periods at once, in a time t, and dividing by N gives the period T. A hand-timed start and stop has a random error of about σ ≈ 0.1 s, and dividing by N divides that error too:') }}</p>
        <MathFormula display tex="T = \frac{t}{N}, \qquad \Delta T \approx \frac{\sigma}{N}" />
        <p>{{ tx('A clock that gains or loses a fraction r of each second is off by r × t after a time t. A rate error of one part in 100 000 is almost a second a day.') }}</p>
        <template v-if="intermediate">
          <h3>{{ tx('Why each clock drifts') }}</h3>
          <p>{{ tx('A steel rod warmed by ΔT expands by a fraction αΔT, and the pendulum’s period T grows as the square root of its length, so it changes by a fraction δT/T, about half as much:') }}</p>
          <MathFormula display tex="T \propto \sqrt{L}, \quad L = L_0(1 + \alpha\,\Delta T) \;\Rightarrow\; \frac{\delta T}{T} \approx \tfrac{1}{2}\,\alpha\,\Delta T" />
          <p>{{ tx('A quartz tuning fork’s frequency falls on both sides of its best temperature T₀ ≈ 25 °C, with k ≈ 0.034 parts per million per degree squared:') }}</p>
          <MathFormula display tex="\frac{\Delta f}{f} = -k\,(T - T_0)^2" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('Averaging, and the height of a clock') }}</h3>
          <p>{{ tx('Averaging M separate timings reduces a random error by √M; timing N periods reduces it by N. Doing both gives') }}</p>
          <MathFormula display tex="\Delta T \approx \frac{\sigma}{N\sqrt{M}}" />
          <p>{{ tx('A clock raised by a height h in a gravitational field g runs faster than one below it by a fraction') }}</p>
          <MathFormula display tex="\frac{\Delta f}{f} \approx \frac{g\,h}{c^2} \approx 1.1 \times 10^{-16} \times \frac{h}{1\ \text{m}}" />
        </template>
      </section>
    </details>

    <details class="lesson-disclosure">
      <summary>{{ experimentSectionLabel('meaningDisclosure', locale) }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ experimentSectionLabel('meaning', locale) }}</h2>
        <div class="meaning">
          <InfoCallout kind="physics" :title="experimentSectionLabel('establishedPhysics', locale)">
            <ul>
              <li>{{ tx('Since 1967 the second has been defined as 9 192 631 770 oscillations of the radiation from a caesium-133 transition. The best caesium clocks realise it to about one part in 10¹⁶.') }}</li>
              <li>{{ tx('Measured for real timekeepers, a hand-timed start and stop is typically off by about 0.1 s, whatever the stopwatch’s display shows.') }}</li>
              <li>{{ tx('Pendulum clocks lose time in summer because their rods expand; quartz watches drift by seconds a month, more in the cold or the heat.') }}</li>
            </ul>
          </InfoCallout>
          <InfoCallout kind="interpretation" :title="experimentSectionLabel('interpretation', locale)">
            <ul>
              <li>
                <strong>{{ tx('Which clock tells the real time?') }}</strong>
                {{ tx('No clock is checked against time itself, only against other clocks. We trust the clocks that agree best with each other and depend least on their surroundings, and define the second by them. Whether there is a “true” time behind that agreement is a question physics leaves open; relativity adds that clocks moving or at different heights need not agree at all.') }}
              </li>
            </ul>
          </InfoCallout>
        </div>
        <h3>{{ tx('What this model assumes') }}</h3>
        <p>{{ tx('Each clock has one stated cause of drift: the expansion of a steel rod, or the temperature curve of a quartz crystal. Real clocks also age, and feel air pressure, humidity and wear. The atomic clock is treated as exact; its real uncertainty is stated, not modelled. The simulated person’s timing errors are random and illustrative.') }}</p>
        <h3>{{ tx('Beyond this thread: the atom as a qubit') }}</h3>
        <p>
          {{ tx('An atomic clock reads its caesium atoms as two-level systems. In Ramsey’s method, two short pulses with a wait between them make each atom’s two states interfere, and the clock steers its microwave frequency to keep that interference at its peak. A qubit is the same kind of two-level system. Quantum physics is not part of Physica’s thread, but its sister app shows this interference with a single qubit:') }}
          <a :href="qubitLessonUrl">{{ SISTER_APP_NAME }} · {{ tx('Phase you can see: interference') }}</a>
        </p>
      </section>
    </details>

    <nav class="next card" :aria-label="experimentSectionLabel('nextSteps', locale)">
      <p>{{ tx('Next: Module 3 asks how motion changes. Later, “Different clocks” and “Gravity and clock rates” meet clocks that disagree without any fault: because they move, or sit at different heights.') }}</p>
      <span class="nav-links">
        <RouterLink to="/gravity/clock-rates">{{ tx('Gravity and clock rates') }}</RouterLink>
        <RouterLink to="/relativity/moving-clocks">{{ tx('Different clocks') }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.experiment-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; align-items: start; }
.experiment-grid .card { display: grid; gap: 10px; }
.experiment-grid h3 { margin: 0; }
.stopwatch, .readouts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.stopwatch div, .readouts div { padding: 10px; border-radius: 8px; background: var(--surface-2); }
.readouts .wide { grid-column: 1 / -1; }
.stopwatch span, .stopwatch strong, .readouts span, .readouts strong { display: block; }
.stopwatch span, .readouts span { color: var(--text-muted); font-size: .78rem; }
.stopwatch strong, .readouts strong { margin-top: 4px; font-variant-numeric: tabular-nums; }
.stopwatch strong { font-size: 1.4rem; }
.row { display: flex; flex-wrap: wrap; gap: 8px; }
.choices { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 0; padding: 0; border: 0; }
.choices legend { width: 100%; margin-bottom: 4px; font-size: .86rem; }
.chip-option, .check { display: inline-flex; align-items: center; gap: 6px; font-size: .9rem; }
.control-label { display: flex; justify-content: space-between; gap: 8px; font-size: .86rem; }
.control-label strong { font-variant-numeric: tabular-nums; white-space: nowrap; }
input[type=range] { width: 100%; accent-color: var(--accent); }
.pending { margin: 4px 0; padding: 12px 14px; border-left: 3px solid var(--accent); border-radius: var(--radius-sm); background: var(--surface-2); }
.runs { margin-top: 16px; display: grid; gap: 12px; }
.runs-heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.runs-heading h3 { margin: 0; }
.table-scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; font-size: .9rem; }
caption { margin-bottom: 4px; color: var(--text-muted); text-align: left; font-size: .8rem; }
th, td { padding: 4px 8px; border-bottom: 1px solid var(--border); text-align: right; white-space: nowrap; }
th[scope=row], thead th:first-child { text-align: left; }
thead th, th[scope=row] { white-space: normal; vertical-align: bottom; }
.btn-small { min-height: 32px; padding: 0 10px; font-size: .85rem; justify-self: start; }
.small { font-size: .85rem; margin: 0; }
.nav-links { display: inline-flex; flex-wrap: wrap; gap: 16px; }
@media (max-width: 860px) { .experiment-grid { grid-template-columns: 1fr; } }
</style>
