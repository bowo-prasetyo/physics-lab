# Curriculum coverage and prioritized roadmap

## Purpose

This document connects the six-module curriculum to the experiments that exist today, makes the gaps explicit, and sets a priority order for future work. It is a direction-setting roadmap, not a release-date commitment.

The product vision and module learning outcomes live in [Product vision, principles, audiences and learning outcomes](PRODUCT_VISION.md). The learner-facing catalogue in `src/modules.ts` is the source for the home-page distinction between current and planned coverage. Classroom lesson outlines are available in the in-app [teacher guide](https://bowo-prasetyo.github.io/physics-lab/#/teachers).

## Coverage principles

- A topic is **currently explored** only when an implemented experiment provides a meaningful opportunity to investigate it.
- A topic is **partially explored** when an experiment establishes a foundation but does not teach the broader subject.
- A topic is **planned** when it needs a dedicated learning experience, not merely a mention in a topic list.
- One experiment may support several outcomes, but the presence of a label is not evidence that an outcome is mastered.
- Keep the three mathematical levels focused on the same phenomenon; do not use levels as a substitute for missing curriculum topics.

## Module-by-module coverage

| Module | Current experiments | Meaningful current coverage | Important gaps |
|---|---|---|---|
| 1. Understanding space | Space versus time; Displacement in 3D | Position, reference points, path length versus displacement, 3D vectors, coordinate-system changes, Euclidean spatial measurements, 2D components and rotated axes | Spatial measurement beyond the current examples |
| 2. Understanding time | Pendulum clocks | Periodic motion, period and frequency, pendulum dynamics, small-angle versus exact period, clocks as physical processes | Other clock mechanisms, measurement uncertainty, and a broader treatment of time standards |
| 3. Understanding motion | Force, mass and acceleration; Force Lab; Momentum and collisions; Projectile launcher; Circular motion and orbits | Newton’s second law; free-body diagrams and vector addition of multiple forces; normal forces and weight components; static-friction limits and kinetic friction on horizontal/inclined surfaces; one-dimensional momentum and impulse; elastic and inelastic collisions; momentum conservation and kinetic-energy change; ideal projectile motion, initial-condition dependence, gravitational acceleration, Galilean observers, optional quadratic drag and energy loss; work by constant forces, signed work by friction, the work–energy theorem, kinetic and near-surface gravitational potential energy, mechanical-energy conservation, and the negative total energy of a bound circular orbit; uniform circular motion and centripetal force; Newtonian gravitation and circular, elliptical and escape orbits; Kepler’s third law | — |
| 4. Special relativity | Different clocks, different elapsed times; Space and time versus spacetime; Length contraction | Lorentz transformations, time dilation, proper time, proper length and length contraction, frame-dependent simultaneity, spacetime diagrams, interval invariance, comparison of equivalent relativistic descriptions, relativistic velocity addition, relativistic momentum p = γmv | — |
| 5. General relativity | Gravity and clock rates; Geodesic Motion Lab | Schwarzschild exterior clock rates, GPS clock corrections, static spherical geometry, timelike geodesics, free-fall orbits, periapsis precession and the Newtonian limit, the equivalence principle (free fall cancels gravity locally; hovering does not), matter as the source of curvature (exterior and uniform-interior solutions), a spinning (Kerr) black hole's horizon and innermost stable orbits, a binary's gravitational-wave chirp compared with GW150914, and collapse to a black hole seen from the surface and from far away | The merger and ringdown (numerical relativity); orbits integrated around a spinning hole |
| 6. Cosmology | Evolving space | Homogeneous/isotropic FLRW models, scale factor, redshift, Hubble expansion, simple matter/radiation/dark-energy histories, acceleration and classical-model limits, the Hubble diagram and estimating H₀ from scattered (illustrative) data, distances to light received today (at emission, travelled, now) and the particle and event horizons, inferring Ωₘ from measured supernovae (Pantheon+), what tests each early-universe era, the horizon problem | Inflation's own dynamics (described, not modelled); the quantum-gravity regime is outside the thread |

### Scope clarifications

- **Module 1:** The current 3D displacement experiment provides a strong vector and coordinate foundation; it is not a complete course in Euclidean geometry.
- **Module 2:** The pendulum is a useful example of a physical clock, not a survey of clock technologies or precision timekeeping.
- **Module 3:** Force Lab now provides free-body diagrams, multiple force components, static friction up to \(\mu_sN\), and kinetic friction \(\mu_kN\) after breakaway. It remains a translational model from rest with a force parallel to the surface; rotation, ropes/pulleys, air resistance and changing contact are outside its scope. Circular motion and orbits launches from a fixed, uniform, spherical Earth with no air, Moon or rotation; the launch is always horizontal and the path is the exact Newtonian conic. The projectile launcher remains a focused kinematics and force-of-gravity application.
- **Module 4:** Length Contraction Lab complements the moving-clocks lesson by making the operational definition of length explicit: record both endpoint positions simultaneously in the measuring frame. It distinguishes proper length from the contracted measured length and from optical appearance. The model is one-dimensional, inertial and idealized; it does not simulate acceleration or light propagation to a camera.
- **Module 5:** The clock-rate and geodesic lessons use the Schwarzschild exterior of a static, spherical, non-rotating mass. The geodesic lab is a test-particle, equatorial, timelike-orbit model; it does not solve the Einstein field equations in general or include radiation reaction. Its spinning-black-hole panel uses closed-form Kerr results for circular equatorial orbits; it does not integrate orbits around a spinning hole. Its binary panel is a leading-order inspiral that stops short of the merger, and its collapse panel is pressureless dust (Oppenheimer–Snyder).
- **Module 6:** The evolving-space lesson is a controlled FLRW/Friedmann model laboratory. It does not constitute a complete observational or early-universe cosmology course: its supernova fit uses binned data with diagonal uncertainties in a flat model, and inflation is described, not modelled. The behaviour as the scale factor approaches zero is a model boundary, not a complete explanation of the beginning of the universe.

## Prioritized roadmap

Priorities are based on educational value, curriculum coherence, scientific prerequisites, and how much each item improves the existing learning journey. Horizons describe sequence, not calendar dates. Physica's thread is space, time and motion (see the [product vision](PRODUCT_VISION.md)); work that strengthens that thread comes before new threads.

### Delivered

What has been built, and what had to be reworked on the way, is recorded in the [changelog](../../CHANGELOG.md). This roadmap lists only what comes next; the [outcome map](OUTCOME_MAP.md) shows which learning outcomes the current experiments cover.

### How we will know the learning path works

The path collects no data, so evidence comes from facilitated sessions, alongside the assessment pilot:

1. **Navigation.** In a session, learners who start from the path can say which experiment comes next and why, without help. Record how many needed help.
2. **Unlocking.** Facilitators note whether learners reach the explanation of at least one prediction per step before attempting practice. If many get stuck, the step's prerequisite text or the experiment's first prediction needs work.
3. **Transfer.** Compare pilot transfer scores for groups that used the path before the post-check with groups that did not. Treat the comparison as descriptive: groups differ in more than the path.

Once cohorts exist, revisit the path's design after the first two. Until then, path changes follow the build-first approach below.

### Now — build first, measure later

We are deliberately building ahead of evidence. Earlier versions of this roadmap said to run the assessment pilot before adding anything; in practice we kept building, and the roadmap should say what actually guides the work. Physica is young, no classroom is available yet, and a complete, coherent thread is easier to evaluate than a partial one.

This choice has a cost. Until a pilot runs, nothing here is known to improve understanding, and anything built now may have to change or go once results arrive. So building first comes with conditions:

1. **Build only on the thread.** New work closes a gap in space, time and motion, taken from the top of the ranked list under *Next*, and passes the decision rules below. Nothing from "Later" until the thread has been measured.
2. **Keep everything measurable.** Every new experiment ships with predictions that unlock only after the decisive run, practice at every level, and a lesson outline, so it can enter a pilot without rework.
3. **Keep the pilot ready, not running.** The [assessment pilot](ASSESSMENT_PILOT_PLAN.md) (Force Lab and length contraction) stays maintained, so the first cohort can run as soon as a teacher can host a session.
4. **Claim nothing we have not measured.** Product documents describe what exists and what it is designed to do, never that it works. Practice results are not evidence of learning.

**When measuring starts:** at the first chance to run one session with real learners, and in any case before starting a new thread. Then follow the pilot plan and the section above on knowing whether the path works, and let the results reorder "Next".

### Next — close gaps on the thread

The gaps below are the ones the coverage table and `src/modules.ts` (*planned topics*) name, ranked. The ranking is a product judgement made without learner evidence: once the pilot or a facilitated session has run, its results reorder this list. Work from the top. An item enters development only after it passes the decision rules below, and if it needs an outcome the vision does not yet have, that outcome is ratified first, in a pull request of its own.

How the list is ranked, in order of weight:

1. **The thread's structure.** A gap that a later module builds on comes before one at the end of the thread.
2. **A learner question or misconception the product cannot yet address.** A gap with a well-known misconception, which a prediction can confront, comes before one that would only add content.
3. **Improve before adding.** A gap that an existing experiment can close comes before one that needs a new experiment.
4. **Validation cost.** A model with exact solutions and well-sourced values comes before one that needs approximations, real data sets or contested physics.

| Rank | Gap | Module | Why here | Likely form | Outcome |
|---|---|---|---|---|---|
| 1 | Clocks beyond the pendulum, and how well a clock keeps time (**built**: *Comparing clocks*) | 2 · Understanding time | Time is half the thread's name and rests on one experiment. Modules 4 and 5 assume learners accept that good clocks agree and that a clock's rate is limited by its physics; only the pendulum teaches it now. Common misconception: a clock that disagrees has found that "time" changed. | A new experiment comparing clocks built on different physics (a pendulum, a quartz crystal, an atomic transition) by their drift and stability, with measurement uncertainty. It ends where Modules 4 and 5 begin: clocks that disagree because they move or sit at different heights 2.1 and 2.5; 2.6 and 2.7 ratified for it. Design brief: [clock comparison](briefs/CLOCK_COMPARISON.md) |
| 2 | Cosmic distance measures and horizons (**built**: “Light from a distant galaxy” in *Evolving space*) | 6 · Cosmology | The largest scale of "space" in the thread. Common misconceptions: a universe 13.8 billion years old has a 13.8-billion-light-year radius; nothing recedes faster than light; light from a galaxy receding faster than light can never reach us (some does). Evolving space already shows recession speeds above c, so it is the natural place. | An extension of Evolving space: a light ray drawn through the expanding model, comparing the distance now, the distance at emission and the light-travel distance, and showing which galaxies' light can ever reach us | 6.7 and 6.8, ratified for it |
| 3 | 2D components and transformations in their own right (**built**: two predictions in *Displacement in 3D*), and spatial measurement beyond the vector examples (still open) | 1 · Understanding space | Outcome 1.3's own gap: components are only practised in 3D. A plane is where learners first meet rotations, and Module 4's Lorentz transformation is a hyperbolic relative of a rotation on a 2D spacetime diagram. Cheap: the engine and Displacement in 3D already do it. | Predictions in Displacement in 3D restricted to a plane (a 2D view, rotating the axes, components by sine and cosine), not a new experiment | 1.3, 1.4 |
| 4 | Measured evidence that learners compare with a model themselves (**built**: “Measured: fast muons” in *Space and time versus spacetime*) | 4 · Special relativity | The experiments already cite the measurements (muons, Bucherer, Alväger, GPS), so this is narrower than its catalogue entry. What is missing is a prediction where the learner reads real data against the model. Low cost, but needs published values with sources. | A prediction in an existing experiment that plots published measurements (for example particle lifetimes measured at different speeds) against the model's curve | 4.6 |
| 5 | Where curvature comes from: the field equations and stress-energy (**built**, for static, spherical solutions: “Inside a planet” in *Gravity and clock rates*) | 5 · General relativity | Closes the question the geodesic and clock labs leave open, but needs the most prerequisites and the most careful validation, and only a qualitative treatment fits the thread's levels. | Probably Meaning and Advanced maths in the existing labs before any new experiment; a new experiment only if a prediction can be tested in a run | New outcome needed |
| 6 | Beyond Schwarzschild; observational inference; the early universe and inflation; how far classical cosmology can be extrapolated towards the singularity (**built**: a spinning black hole, a binary's gravitational waves and a collapsing star in the *Geodesic Motion Lab*; measured supernovae, the early universe's eras and the horizon problem in *Evolving space*) | 5 and 6 | Each is valuable, but each costs a great deal to validate (rotating spacetimes, real data sets with their uncertainties, contested early-universe physics) and adds less to the thread than the items above. Kept visible so they are not forgotten, not planned. | Not yet designed | New outcomes needed |

Not on the list: **Module 3** has no open gaps and should not grow; the vision's "mechanics serves the thread" rule applies. **Waves, optics and other new threads** stay under *Later*.

### Later — new threads, selectively

Potential directions, only after the space, time and motion thread has demonstrated learning value: waves and oscillations beyond the pendulum, optics, electromagnetism, thermodynamics and statistical physics. These are options, not commitments. Each would be a new thread and should be evaluated against learner needs, prerequisite structure, scientific validation cost and the phenomenon-first method. Quantum physics is not on this list: it is taught by the sister app Quantum Mechanics (see [the family document](FAMILY.md)).

## Roadmap decision rules

Before approving a new experiment, answer:

1. Which specific learning outcome does it support?
2. What misconception or unanswered learner question does it address?
3. What will the learner predict, vary, observe, and explain?
4. What assumptions and limits must be made explicit?
5. How will we tell whether learners understood it, including on a new example?
6. Does it improve the sequence, or merely add another simulation?

Prefer improving an existing experiment or filling a prerequisite gap over adding a visually impressive but disconnected topic. Do not set delivery dates or numeric adoption targets until usage and learning baselines exist.
