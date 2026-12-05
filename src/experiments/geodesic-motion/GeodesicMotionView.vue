<script setup lang="ts">
import { fixed } from '@/i18n/formatters'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import ExperimentSupport from '@/components/ExperimentSupport.vue'
import ConceptBridge from '@/components/ConceptBridge.vue'
import InfoCallout from '@/components/InfoCallout.vue'
import MathFormula from '@/components/MathFormula.vue'
import PredictionCard from '@/components/PredictionCard.vue'
import ShareExperiment from '@/components/ShareExperiment.vue'
import { useLevel } from '@/composables/useLevel'
import { useQuerySync, snapToRange } from '@/composables/useQuerySync'
import { useLocale } from '@/composables/useLocale'
import { atLeast, isLevel } from '@/levels'
import { hoveringAccelerationFactor, kerrErgosphereEquatorialRadius, kerrHorizonRadius, kerrIscoRadius } from '@/physics'
import { localizePredictions } from '@/i18n/experiment-content'
import { getExperimentModuleEyebrow, experimentSectionLabel } from '@/i18n/experiment-metadata'
import { calculateGeodesic, integrationFor, nearCircularShift, newtonianReference, periapsisShiftPerOrbit, type GeodesicRun } from './geodesic'
import { localizeGeodesicText } from './copy'
import CollapsePanel from './CollapsePanel.vue'
import InspiralPanel from './InspiralPanel.vue'
import { PREDICTIONS, type LabRun, type OrbitRun } from './predictions'

const route = useRoute()
const level = useLevel()
const { locale } = useLocale()
const tx = (value: string) => localizeGeodesicText(value, locale.value)
const RADIUS = { min: 3.2, max: 12, step: 0.1 }
const ANGULAR = { min: 0.94, max: 1.04, step: 0.005 }
const RADIAL = { min: -0.035, max: 0.035, step: 0.001 }
const radius = ref(snapToRange(route.query.r, RADIUS, 8))
const angular = ref(snapToRange(route.query.l, ANGULAR, 0.985))
const radial = ref(snapToRange(route.query.vr, RADIAL, 0))
if (isLevel(route.query.level)) level.value = route.query.level
useQuerySync({
  sources: [radius, angular, radial, level],
  write: () => ({ level: level.value, r: radius.value.toFixed(1), l: angular.value.toFixed(3), vr: radial.value.toFixed(3) }),
  read: query => {
    if (isLevel(query.level)) level.value = query.level
    radius.value = snapToRange(query.r, RADIUS, radius.value)
    angular.value = snapToRange(query.l, ANGULAR, angular.value)
    radial.value = snapToRange(query.vr, RADIAL, radial.value)
  },
})

// The orbit is integrated only when the student runs the experiment, and
// shown only while the settings still match that run.
interface Integrated { key: string; relativistic: GeodesicRun; newtonian: GeodesicRun; shift: number | null }
const setupKey = computed(() => `${radius.value}|${angular.value}|${radial.value}`)
const latest = ref<Integrated | null>(null)
const shown = computed(() => (latest.value?.key === setupKey.value ? latest.value : null))
const runs = ref<LabRun[]>([])
const orbitRuns = computed(() => runs.value.filter((r): r is OrbitRun => r.kind === 'orbit'))

function runExperiment() {
  const settings = { initialRadius: radius.value, angularMomentumFactor: angular.value, radialVelocity: radial.value, ...integrationFor(radius.value) }
  const relativistic = calculateGeodesic(settings)
  const shift = relativistic.captured ? null : periapsisShiftPerOrbit(relativistic)
  latest.value = { key: setupKey.value, relativistic, newtonian: newtonianReference(settings), shift }
  runs.value = [...runs.value, {
    kind: 'orbit', radius: radius.value, angular: angular.value, radialVelocity: radial.value,
    captured: relativistic.captured, periapses: relativistic.periapses, shiftPerOrbit: shift,
  }]
}

const predictions = computed(() => localizePredictions('geodesic-motion', PREDICTIONS, locale.value).filter((p) => atLeast(level.value, p.minLevel)))
const observed = computed(() => Object.fromEntries(PREDICTIONS.map((p) => [p.id, p.observed(runs.value)])))
const hints = computed(() => Object.fromEntries(PREDICTIONS.map((p) => {
  const hint = p.hint?.(runs.value) ?? null
  return [p.id, hint === null ? null : tx(hint)]
})))

function clearOrbits() {
  runs.value = runs.value.filter((r) => r.kind !== 'orbit')
  latest.value = null
}

// A spinning (Kerr) black hole of the same mass: its radii are shown only
// after the learner measures the hole at the current spin.
const SPIN = { min: 0, max: 0.99, step: 0.01 }
const spin = ref(0)
const measuredSpin = ref<number | null>(null)
const spinShown = computed(() => measuredSpin.value !== null && measuredSpin.value === spin.value)
function measureSpin() {
  measuredSpin.value = spin.value
  runs.value = [...runs.value, { kind: 'spin', spin: spin.value }]
}
function record(run: LabRun) {
  runs.value = [...runs.value, run]
}
const kerr = computed(() => ({
  horizon: kerrHorizonRadius(spin.value),
  ergosphere: kerrErgosphereEquatorialRadius(spin.value),
  prograde: kerrIscoRadius(spin.value, 'prograde'),
  retrograde: kerrIscoRadius(spin.value, 'retrograde'),
}))
/** Radius scale of the spinning-hole diagram: 5 rₛ to the edge. */
const kx = (r: number) => r / 5 * 180

const intermediate = computed(() => atLeast(level.value, 'intermediate'))
const advanced = computed(() => atLeast(level.value, 'advanced'))
const bounds = 14
const px = (x: number) => 300 + x / bounds * 270
const py = (y: number) => 205 - y / bounds * 185
const pathFor = (points: { x: number; y: number }[]) => points.map((p, i) => (i ? 'L ' : 'M ') + px(p.x).toFixed(2) + ' ' + py(p.y).toFixed(2)).join(' ')
const relativisticPath = computed(() => (shown.value ? pathFor(shown.value.relativistic.points) : ''))
const newtonianPath = computed(() => (shown.value ? pathFor(shown.value.newtonian.points) : ''))
const minRadius = computed(() => (shown.value ? Math.min(...shown.value.relativistic.points.map(p => p.radius)) : 0))
const deg = (value: number) => `${fixed(value, 1)}°`
/** An accelerometer reads every push except gravity: zero in free fall, the engines' push when hovering. */
const hoveringReading = computed(() => `${fixed(hoveringAccelerationFactor(radius.value), 2)} × GM/r²`)
</script>

<template>
  <article class="lesson container geodesic-lab">
    <header class="lesson-head">
      <p class="eyebrow">{{ getExperimentModuleEyebrow('geodesic-motion', locale) }}</p>
      <h1>{{ tx('Geodesic Motion Lab: falling through curved spacetime') }}</h1>
      <p class="lead">{{ tx('An orbiting spacecraft is in free fall. Change its orbit and compare the path predicted by Newtonian gravity with the path of a freely moving object in Schwarzschild spacetime.') }}</p>
    </header>

    <ShareExperiment />

    <ExperimentSupport
      experiment-id="geodesic-motion"
      :module-number="5"
      focus="A freely falling test particle follows a timelike geodesic in the chosen spacetime geometry."
      prompt="Why can a freely falling object follow a curved orbit without a local gravitational force pushing it sideways?"
      action="Predict the orbit, vary angular momentum and initial radial velocity, then compare the Schwarzschild path with the Newtonian reference."
      reflect="What changes when the same initial conditions are evolved in curved spacetime rather than Newtonian gravity?"
    />

    <section aria-labelledby="predict-title">
      <h2 id="predict-title"><span class="step-no">1</span> {{ experimentSectionLabel('predict', locale) }}</h2>
      <p class="muted">{{ tx('Commit to an answer first. Each explanation unlocks only after you have run the orbit that tests it.') }}</p>
      <div class="prediction-grid">
        <PredictionCard v-for="(p, i) in predictions" :key="p.id" :prediction="p" :observed="observed[p.id] ?? false" :hint="hints[p.id]" :index="i + 1" />
      </div>
    </section>

    <section aria-labelledby="experiment-title">
      <h2 id="experiment-title"><span class="step-no">2</span> {{ experimentSectionLabel('experiment', locale) }}</h2>
      <div class="experiment-grid">
        <div class="card orbit-card">
          <strong>{{ tx('Relativistic geodesic') }} / {{ tx('Newtonian reference') }}</strong>
          <svg viewBox="0 0 600 420" role="img" :aria-label="tx('Relativistic geodesic') + ' / ' + tx('Newtonian reference')">
            <defs><clipPath id="geodesic-plot"><rect x="20" y="18" width="560" height="374" rx="8" /></clipPath></defs>
            <g class="orbit-grid">
              <circle v-for="r in [3, 6, 9, 12]" :key="r" cx="300" cy="205" :r="r / bounds * 270" />
              <line x1="30" y1="205" x2="570" y2="205" /><line x1="300" y1="20" x2="300" y2="390" />
            </g>
            <circle class="central-mass" cx="300" cy="205" r="11" />
            <circle class="horizon" cx="300" cy="205" :r="270 / bounds" />
            <g v-if="shown" clip-path="url(#geodesic-plot)">
              <path class="orbit-newton" :d="newtonianPath" />
              <path class="orbit-gr" :d="relativisticPath" />
            </g>
            <text v-else class="pending-text" x="300" y="45" text-anchor="middle">{{ tx('Run the experiment to integrate the orbit.') }}</text>
            <circle class="start-marker" :cx="px(radius)" :cy="py(0)" r="4" />
          </svg>
          <div class="orbit-legend">
            <span><i class="legend-gr"></i>{{ tx('Relativistic geodesic') }}</span>
            <span><i class="legend-newton"></i>{{ tx('Newtonian reference') }}</span>
            <span><i class="legend-horizon"></i>{{ tx('Schwarzschild radius') }}</span>
          </div>
          <div v-if="shown" class="readouts" aria-live="polite">
            <div><span>{{ tx('Closest approach') }}</span><strong>{{ fixed(minRadius, 2) }} rₛ</strong></div>
            <div><span>{{ tx('Periapsis passages') }}</span><strong>{{ shown.relativistic.periapses }}</strong></div>
            <div class="accelerometer"><span>{{ tx('Accelerometer, orbiting spacecraft (engines off)') }}</span><strong>0</strong></div>
            <div class="accelerometer"><span>{{ tx('Accelerometer, spacecraft hovering at the starting radius (engines on)') }}</span><strong>{{ hoveringReading }}</strong></div>
            <div v-if="shown.relativistic.captured" class="wide"><span>{{ tx('Outcome') }}</span><strong>{{ tx('Captured: the spacecraft crossed the horizon.') }}</strong></div>
            <div v-if="intermediate && !shown.relativistic.captured"><span>{{ tx('Periapsis shift per orbit') }}</span><strong>{{ shown.shift === null ? '—' : deg(shown.shift) }}</strong></div>
            <div v-if="advanced && !shown.relativistic.captured"><span>{{ tx('Near-circular estimate') }}</span><strong>{{ radius > 3 ? deg(nearCircularShift(radius)) : '—' }}</strong></div>
          </div>
          <p v-else class="pending">{{ tx('Run the experiment to see the relativistic path and the Newtonian reference.') }}</p>
          <p class="small muted">{{ tx('The trajectory is not a force diagram. It is the path followed by a freely falling test particle through the chosen spacetime geometry.') }}</p>
        </div>
        <aside class="card controls">
          <label class="control-label" for="geodesic-radius"><span>{{ tx('Initial orbital radius') }}</span><strong>{{ fixed(radius, 1) }} rₛ</strong></label>
          <input id="geodesic-radius" v-model.number="radius" type="range" v-bind="RADIUS" />
          <label class="control-label" for="geodesic-angular"><span>{{ tx('Angular momentum') }}</span><strong>{{ fixed(angular, 3) }} {{ tx('× L circular') }}</strong></label>
          <input id="geodesic-angular" v-model.number="angular" type="range" v-bind="ANGULAR" />
          <label class="control-label" for="geodesic-radial"><span>{{ tx('Initial radial velocity') }}</span><strong>dr/dτ = {{ fixed(radial, 3) }}</strong></label>
          <input id="geodesic-radial" v-model.number="radial" type="range" v-bind="RADIAL" />
          <button class="btn btn-primary" type="button" @click="runExperiment">{{ tx('Run the experiment') }}</button>
          <p class="small muted">{{ tx('Schwarzschild radii') }}: rₛ = 2GM/c²</p>
        </aside>
      </div>
      <div v-if="orbitRuns.length && intermediate" class="card runs">
        <div class="runs-heading"><h3>{{ tx('Recorded orbits') }}</h3><button class="btn btn-small" type="button" @click="clearOrbits">{{ tx('Clear orbits') }}</button></div>
        <div class="table-scroll">
          <table>
            <thead><tr><th>#</th><th>{{ tx('Initial orbital radius') }}</th><th>{{ tx('Angular momentum') }}</th><th>{{ tx('Initial radial velocity') }}</th><th>{{ tx('Periapsis shift per orbit') }}</th></tr></thead>
            <tbody>
              <tr v-for="(run, i) in orbitRuns" :key="i">
                <td>{{ i + 1 }}</td><td>{{ fixed(run.radius, 1) }} rₛ</td><td>{{ fixed(run.angular, 3) }}</td><td>{{ fixed(run.radialVelocity, 3) }}</td>
                <td>{{ run.captured ? tx('Captured') : run.shiftPerOrbit === null ? '—' : deg(run.shiftPerOrbit) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div v-if="intermediate" class="card spin-card">
        <h3>{{ tx('A spinning black hole') }}</h3>
        <p class="small muted">{{ tx('Real black holes spin. Give the same mass a spin, measure the hole, and compare its horizon and innermost stable circular orbits with those of a black hole without spin.') }}</p>
        <div class="spin-grid">
          <div>
            <svg viewBox="0 0 400 400" role="img" :aria-label="tx('A spinning black hole')">
              <g class="orbit-grid">
                <circle v-for="r in [1, 2, 3, 4, 5]" :key="r" cx="200" cy="200" :r="kx(r)" />
              </g>
              <template v-if="spinShown">
                <circle class="kerr-ergo" cx="200" cy="200" :r="kx(kerr.ergosphere)" />
                <circle class="kerr-horizon" cx="200" cy="200" :r="kx(kerr.horizon)" />
                <circle class="kerr-pro" cx="200" cy="200" :r="kx(kerr.prograde)" />
                <circle class="kerr-retro" cx="200" cy="200" :r="kx(kerr.retrograde)" />
                <circle class="kerr-reference" cx="200" cy="200" :r="kx(3)" />
              </template>
              <text v-else class="pending-text" x="200" y="40" text-anchor="middle">{{ tx('Measure the hole to draw its radii.') }}</text>
            </svg>
            <div v-if="spinShown" class="orbit-legend">
              <span><i class="legend-kerr-horizon"></i>{{ tx('Horizon') }}</span>
              <span><i class="legend-kerr-ergo"></i>{{ tx('Ergosphere (equator)') }}</span>
              <span><i class="legend-kerr-pro"></i>{{ tx('Innermost stable orbit, with the spin') }}</span>
              <span><i class="legend-kerr-retro"></i>{{ tx('Innermost stable orbit, against the spin') }}</span>
              <span><i class="legend-kerr-reference"></i>{{ tx('Innermost stable orbit without spin (3 rₛ)') }}</span>
            </div>
          </div>
          <div class="controls">
            <label class="control-label" for="geodesic-spin"><span>{{ tx('Spin χ') }}</span><strong>{{ fixed(spin, 2) }}</strong></label>
            <input id="geodesic-spin" v-model.number="spin" type="range" v-bind="SPIN" />
            <button class="btn btn-primary" type="button" @click="measureSpin">{{ tx('Measure the hole') }}</button>
            <div v-if="spinShown" class="readouts spin-readouts" aria-live="polite">
              <div><span>{{ tx('Horizon') }}</span><strong>{{ fixed(kerr.horizon, 2) }} rₛ</strong><small>{{ tx('Without spin') }}: {{ fixed(1, 2) }} rₛ</small></div>
              <div><span>{{ tx('Innermost stable orbit, with the spin') }}</span><strong>{{ fixed(kerr.prograde, 2) }} rₛ</strong><small>{{ tx('Without spin') }}: {{ fixed(3, 2) }} rₛ</small></div>
              <div><span>{{ tx('Innermost stable orbit, against the spin') }}</span><strong>{{ fixed(kerr.retrograde, 2) }} rₛ</strong><small>{{ tx('Without spin') }}: {{ fixed(3, 2) }} rₛ</small></div>
            </div>
            <p v-else class="pending">{{ tx('Measure the hole to see its radii at this spin.') }}</p>
            <p class="small muted">{{ tx('χ = cJ/(GM²) runs from 0 (no spin) to 1, the most a black hole can spin. Radii are in Schwarzschild radii of the same mass, in the equatorial plane.') }}</p>
          </div>
        </div>
      </div>
      <InspiralPanel v-if="intermediate" :advanced="advanced" @run="record" />
      <CollapsePanel v-if="intermediate" :advanced="advanced" @run="record" />
    </section>

    <details class="lesson-disclosure">
      <summary>{{ experimentSectionLabel('mathematicsDisclosure', locale) }}</summary>
      <section aria-labelledby="maths-title" class="card prose">
        <h2 id="maths-title"><span class="step-no">3</span> {{ experimentSectionLabel('mathematics', locale) }}</h2>
        <h3>{{ tx('What is a geodesic?') }}</h3>
        <p>{{ tx('A geodesic is the locally straightest possible path through spacetime. A freely falling object follows one when no non-gravitational force acts on it.') }}</p>
        <p>{{ tx('Newtonian gravity predicts a closed ellipse for an ideal two-body orbit. In Schwarzschild spacetime, the orbit generally precesses; the perihelion advances after each revolution.') }}</p>
        <template v-if="intermediate">
          <h3>{{ tx('The Schwarzschild geodesic equation') }}</h3>
          <MathFormula display tex="\begin{gathered} \frac{d^2 r}{d\tau^2}=-\frac{1}{2r^2}+\frac{L^2}{r^3}-\frac{3L^2}{2r^4} \\ \frac{d\phi}{d\tau}=\frac{L}{r^2} \end{gathered}" />
          <p>{{ tx('For a circular orbit the angular momentum is fixed by the radius. A small change from that value produces a bound orbit whose closest-approach direction slowly rotates in general relativity.') }}</p>
          <MathFormula display tex="L=\frac{r}{\sqrt{2r-3}}" />
          <p>{{ tx('For nearly circular orbits, the periapsis advances per orbit by') }}</p>
          <MathFormula display tex="\Delta\phi \approx 2\pi\left(\frac{1}{\sqrt{1-3r_s/r}}-1\right)" />
          <h3>{{ tx('Falling versus hovering') }}</h3>
          <p>{{ tx('An accelerometer measures every push except gravity. On a freely falling spacecraft it reads zero. A spacecraft hovering at fixed r must be pushed by its engines; its accelerometer reads') }}</p>
          <MathFormula display tex="a=\frac{GM}{r^2\sqrt{1-r_s/r}}" />
        </template>
        <template v-if="advanced">
          <h3>{{ tx('Newtonian limit') }}</h3>
          <p>{{ tx('The Newtonian limit is recovered far from the mass, where the relativistic correction becomes small. The subscript N marks the Newtonian acceleration, GR that of general relativity:') }}</p>
          <MathFormula display tex="\ddot r_{\rm GR}=\ddot r_{\rm N}-\frac{3L^2}{2r^4}, \qquad \Delta\phi \approx \frac{3\pi r_s}{r} \;\; (r \gg r_s)" />
          <h3>{{ tx('A spinning black hole: the Kerr solution') }}</h3>
          <p>{{ tx('In 1963 Roy Kerr found the exact solution of the field equations for a spinning black hole. With the spin χ = cJ/(GM²) and lengths in units of GM/c², its horizon and its innermost stable circular orbits in the equatorial plane are') }}</p>
          <MathFormula display tex="r_+ = 1+\sqrt{1-\chi^2}, \qquad r_{\rm isco} = 3+Z_2 \mp \sqrt{(3-Z_1)(3+Z_1+2Z_2)}" />
          <MathFormula display tex="Z_1 = 1+(1-\chi^2)^{1/3}\left[(1+\chi)^{1/3}+(1-\chi)^{1/3}\right], \qquad Z_2=\sqrt{3\chi^2+Z_1^2}" />
          <p>{{ tx('The upper sign is for an orbit with the spin, the lower for one against it. With χ = 0 both give the Schwarzschild values, a horizon at 2 and a stable orbit at 6, that is 1 rₛ and 3 rₛ.') }}</p>
          <h3>{{ tx('Gravitational waves from a binary') }}</h3>
          <p>{{ tx('At leading order, two masses m₁ and m₂ on a circular orbit radiate waves at twice the orbital frequency, and the time left before they coalesce depends on the frequency f and the chirp mass 𝓜 alone:') }}</p>
          <MathFormula display tex="\mathcal{M}=\frac{(m_1m_2)^{3/5}}{(m_1+m_2)^{1/5}}, \qquad \tau=\frac{5}{256}\left(\frac{G\mathcal{M}}{c^3}\right)^{-5/3}(\pi f)^{-8/3}" />
          <h3>{{ tx('Collapse from two viewpoints') }}</h3>
          <p>{{ tx('The surface of a ball of dust that starts at rest at radius R follows a radial geodesic. With a parameter η running from 0 to π, its radius and the time on a surface clock are') }}</p>
          <MathFormula display tex="r=\frac{R}{2}(1+\cos\eta), \qquad \tau=\sqrt{\frac{R^3}{8GM}}\,(\eta+\sin\eta)" />
          <p>{{ tx('Light it sends outward reaches a distant telescope stretched by a factor that grows without limit at the horizon, with E = √(1 − rₛ/R):') }}</p>
          <MathFormula display tex="1+z=\frac{E+\sqrt{E^2-1+r_s/r}}{1-r_s/r}" />
        </template>
      </section>
    </details>

    <details class="lesson-disclosure">
      <summary>{{ experimentSectionLabel('meaningDisclosure', locale) }}</summary>
      <section aria-labelledby="meaning-title" class="card prose">
        <h2 id="meaning-title"><span class="step-no">4</span> {{ experimentSectionLabel('meaning', locale) }}</h2>
        <ConceptBridge experiment-id="geodesic-motion" :level="level" />
        <div class="meaning">
          <InfoCallout kind="physics" :title="experimentSectionLabel('establishedPhysics', locale)">
            <ul>
              <li>{{ tx('The Newtonian limit is recovered far from the mass, where the relativistic correction becomes small.') }}</li>
              <li>{{ tx('All bodies fall with the same acceleration, whatever they are made of: the MICROSCOPE satellite confirmed this to about one part in 10¹⁵. That is why a freely falling laboratory can cancel gravity locally, the equivalence principle on which general relativity is built.') }}</li>
              <li v-if="intermediate">{{ tx('Gravitational waves were first detected in 2015, from two black holes of about 36 and 29 solar masses merging about 1.3 billion light-years away. In 2017 two merging neutron stars were heard for about 100 seconds and also seen in light.') }}</li>
              <li>{{ tx('Mercury’s periapsis advances by 43 arcseconds per century more than Newtonian gravity predicts; general relativity accounts for it. Much larger shifts are measured in binary pulsars, and stars orbiting the black hole at the centre of our galaxy show the same effect.') }}</li>
            </ul>
          </InfoCallout>
          <InfoCallout kind="interpretation" :title="experimentSectionLabel('interpretation', locale)">
            <ul>
              <li>
                <strong>{{ tx('Is gravity a force?') }}</strong>
                {{ tx('In general relativity a freely falling object feels no force: it follows the straightest path the geometry allows. Some physicists describe gravity as curvature rather than a force; others treat the geometric picture as one useful formulation among several. All of them make the same predictions for orbits.') }}
              </li>
            </ul>
          </InfoCallout>
        </div>
        <h3>{{ tx('What this model assumes') }}</h3>
        <p>{{ tx('The model describes a test particle in the vacuum exterior of a static, spherical, non-rotating mass (Schwarzschild geometry). It uses an equatorial timelike geodesic and ignores the particle’s back-reaction, radiation, other bodies, spin, and the interior of the mass.') }}</p>
        <p v-if="intermediate">{{ tx('The binary panel uses the leading-order inspiral of two equal, non-spinning black holes; the merger and ringdown need numerical relativity and are not modelled. The collapse panel uses the exact Oppenheimer–Snyder solution for pressureless dust, which real stars are not.') }}</p>
        <p v-if="intermediate">{{ tx('The spinning-hole panel uses closed-form results of the Kerr solution for circular orbits in the equatorial plane; it does not integrate orbits around a spinning hole, or out of that plane.') }}</p>
        <p>{{ tx('The plotted Newtonian curve is a comparison model with the same initial radius, radial velocity and angular momentum; it is not a second relativistic observer.') }}</p>
        <p>{{ tx('The Schwarzschild radius is a horizon, not a solid surface. The exterior-coordinate model is not continued through it.') }}</p>
      </section>
    </details>

    <nav class="next card" :aria-label="experimentSectionLabel('nextSteps', locale)">
      <p>{{ tx('Next: “Evolving space” scales up from one mass to the whole universe, where space itself evolves.') }}</p>
      <span class="nav-links">
        <RouterLink to="/gravity/clock-rates">{{ tx('Gravity and clock rates') }}</RouterLink>
        <RouterLink to="/cosmology/evolving-space">{{ tx('Evolving space') }}</RouterLink>
        <RouterLink to="/">{{ tx('All modules') }}</RouterLink>
      </span>
    </nav>
  </article>
</template>

<style scoped>
.experiment-grid { display:grid; grid-template-columns:minmax(0,1.65fr) minmax(230px,.75fr); gap:16px; align-items:start; }
.orbit-card svg { display:block; width:100%; max-height:460px; margin-top:12px; }
.orbit-grid circle,.orbit-grid line { fill:none; stroke:var(--border); stroke-width:1; }
.central-mass { fill:var(--text); }
.horizon { fill:var(--bg); stroke:var(--text-muted); stroke-dasharray:4 4; stroke-width:1.5; }
.orbit-newton,.orbit-gr { fill:none; stroke-width:2.4; stroke-linecap:round; stroke-linejoin:round; }
.orbit-newton { stroke:var(--text-muted); stroke-dasharray:5 4; }
.orbit-gr { stroke:var(--accent); }
.start-marker { fill:var(--accent); stroke:var(--bg); stroke-width:2; }
.pending-text { fill:var(--text-muted); font-size:14px; }
.pending { margin:14px 0; padding:12px 14px; border-left:3px solid var(--accent); border-radius:var(--radius-sm); background:var(--surface-2); }
.orbit-legend { display:flex; flex-wrap:wrap; gap:12px; font-size:.78rem; color:var(--text-muted); }
.orbit-legend span { display:flex; align-items:center; gap:6px; }
.orbit-legend i { display:inline-block; width:20px; border-top:2px solid var(--accent); }
.orbit-legend .legend-newton { border-color:var(--text-muted); border-top-style:dashed; }
.orbit-legend .legend-horizon { border-color:var(--text-muted); border-top-style:dotted; }
.readouts { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; margin:14px 0; }
.readouts div { padding:10px; border-radius:8px; background:var(--surface-2); }
.readouts .wide { grid-column:1/-1; }
.readouts .accelerometer { border-left:3px solid var(--accent); }
.readouts span,.readouts strong { display:block; }
.readouts span { color:var(--text-muted); font-size:.78rem; }
.readouts strong { margin-top:4px; font-variant-numeric:tabular-nums; }
.controls { display:grid; gap:10px; }
.control-label { display:flex; justify-content:space-between; gap:8px; font-size:.86rem; }
.control-label strong { font-variant-numeric:tabular-nums; }
.controls input[type=range] { width:100%; accent-color:var(--accent); }
.controls button { margin-top:8px; }
.runs { margin-top:16px; }
.spin-card { margin-top:16px; }
.spin-card h3 { margin:0 0 4px; }
.spin-grid { display:grid; grid-template-columns:minmax(0,1.2fr) minmax(230px,1fr); gap:16px; align-items:start; margin-top:12px; }
.spin-grid svg { display:block; width:100%; max-width:400px; margin:0 auto; }
.spin-readouts { grid-template-columns:1fr; }
.spin-readouts small { display:block; margin-top:2px; color:var(--text-muted); font-size:.75rem; }
.kerr-ergo { fill:var(--surface-2); stroke:var(--text-muted); stroke-dasharray:2 3; }
.kerr-horizon { fill:var(--text); }
.kerr-pro,.kerr-retro,.kerr-reference { fill:none; stroke-width:2.4; }
.kerr-pro { stroke:var(--accent); }
.kerr-retro { stroke:var(--accent); stroke-dasharray:8 4; }
.kerr-reference { stroke:var(--text-muted); stroke-dasharray:3 4; stroke-width:1.5; }
.orbit-legend .legend-kerr-horizon { border-top:6px solid var(--text); }
.orbit-legend .legend-kerr-ergo { border-color:var(--text-muted); border-top-style:dotted; }
.orbit-legend .legend-kerr-retro { border-top-style:dashed; }
.orbit-legend .legend-kerr-reference { border-color:var(--text-muted); border-top-style:dotted; }
.runs-heading { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.runs-heading h3 { margin:0; }
.table-scroll { overflow-x:auto; }
table { width:100%; border-collapse:collapse; font-variant-numeric:tabular-nums; }
th, td { white-space:nowrap; }
.btn-small { min-height:32px; padding:0 10px; font-size:.85rem; }
.small { font-size:.85rem; margin:0; }
.nav-links { display:inline-flex; flex-wrap:wrap; gap:16px; }
@media(max-width:760px) { .experiment-grid,.spin-grid { grid-template-columns:1fr; } }
</style>
