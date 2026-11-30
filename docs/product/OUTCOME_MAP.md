# Outcome map: outcomes → experiments → assessment

**Status: outcomes ratified by the product owner on 29 November 2026; 6.7–6.11 and 5.10–5.13 on 30 November 2026.** Outcomes 1.6, 3.13–3.15, 4.7 and 5.7–5.9 were added to the vision then, for predictions that had no outcome. The statuses below are a first judgement against the rules in this document. They are not results from learners.

This map links each learning outcome in [the product vision](PRODUCT_VISION.md) to the experiment predictions that let learners test it, and to the [assessment pilot](ASSESSMENT_PILOT_PLAN.md) items that assess it. It answers a different question from the catalogue's coverage list in `src/modules.ts`, which records *topics*. An outcome is something a learner should be able to *do*, and a topic can be covered while an outcome that uses it is not.

`src/outcome-map.test.ts` reads this file. It checks that every outcome in the vision has a row with the same text, that every prediction and pilot item named here exists, and that the list of predictions not tied to any outcome (at the end) is complete and current.

## How to read the statuses

- **covered**: at least one prediction makes the learner commit to the outcome's key claim and then see the evidence in a run.
- **partial**: predictions test part of the outcome. *Gap* says which part is shown only in readouts, maths or Meaning text, or is not in the model.
- **planned**: no prediction tests the outcome yet.

A covered outcome is not a learned one. Only the pilot items can say anything about learning, and today they assess five outcomes in two modules (3.1–3.3, 4.2 and 4.3).

Predictions are written as `path#id`: the experiment's catalogue path and the prediction's id in its `predictions.ts`. Pilot items are written as `pilot:id`, from `src/assessment/pilot.ts`.

## Summary

- **Every outcome is covered by at least one prediction.** The outcomes that were partial or planned (1.5, 2.2, 2.4, 3.5, 3.7, 3.11, 3.12, 4.7, 5.3, 5.6, 6.2 and 6.4) each gained a prediction that asks the learner to commit to the missing part before the run that shows it, 2.6 and 2.7 are tested by *Comparing clocks*, 6.7 and 6.8 by the distances and horizons in *Evolving space*, 5.11–5.13 by the spinning black hole, the binary and the collapse in the *Geodesic Motion Lab*, and 6.9–6.11 by the supernovae, the early universe and the horizon problem in *Evolving space*. Where a model still leaves something out, *Gap* says so.
- **The pilot assesses only Modules 3 and 4.** Modules 1, 2, 5 and 6 have no assessment item. The pilot's Force Lab items on F = ma (3.1, 3.2) are tested by predictions in *Force, mass and acceleration*, not in Force Lab itself.
- **Every prediction serves an outcome.** Momentum and collisions, the Geodesic Motion Lab, friction, the equivalence principle and relativistic momentum were covered topics with no outcome; the vision now has outcomes for them (1.6, 3.13–3.15, 4.7, 5.7–5.9), so the list at the end is empty.

## Map

### Module 1 — Understanding space

| # | Outcome | Experiment predictions | Pilot items | Status | Gap |
|---|---|---|---|---|---|
| 1.1 | Describe an object's position relative to a stated origin and coordinate system. | `/space/space-vs-time#rest` `/space/displacement-3d#shift` | — | covered | — |
| 1.2 | Distinguish distance travelled (path length) from displacement (change in position). | `/space/displacement-3d#round-trip` `/space/displacement-3d#triangle` `/space/space-vs-time#reverse` | — | covered | — |
| 1.3 | Represent position and displacement using components in one, two, or three dimensions. | `/space/displacement-3d#diagonal` `/space/displacement-3d#rotation` `/space/displacement-3d#flat` `/space/displacement-3d#turned-components` | — | covered | No prediction is set in 1D components on their own; *Space versus time* uses 1D positions throughout. |
| 1.4 | Explain how a change of coordinate origin or orientation changes coordinate descriptions without changing the underlying geometric displacement. | `/space/displacement-3d#shift` `/space/displacement-3d#rotation` `/space/displacement-3d#turned-components` | — | covered | — |
| 1.5 | Use diagrams, vectors, and the Pythagorean relationship or dot product, at an appropriate level, to reason about spatial measurements. | `/space/displacement-3d#diagonal` `/space/displacement-3d#angle-z` | — | covered | — |
| 1.6 | Read velocity as the slope of a position–time graph. | `/space/space-vs-time#double` | — | covered | — |

### Module 2 — Understanding time

| # | Outcome | Experiment predictions | Pilot items | Status | Gap |
|---|---|---|---|---|---|
| 2.1 | Explain how a clock measures time through a repeatable physical process. | `/time/pendulum#time-itself` | — | covered | — |
| 2.2 | Define and measure the period and frequency of periodic motion, and relate them mathematically. | `/time/pendulum#length` `/time/pendulum#frequency` | — | covered | — |
| 2.3 | Describe how a pendulum's period depends on its length and release amplitude within the model's stated assumptions. | `/time/pendulum#length` `/time/pendulum#mass` `/time/pendulum#amplitude` | — | covered | — |
| 2.4 | Compare idealised and more realistic pendulum behaviour, identifying when the small-angle approximation is appropriate. | `/time/pendulum#amplitude` `/time/pendulum#small-angle-limit` | — | covered | Damping and a rod with mass are outside the model; the explanation says so. |
| 2.5 | Explain why a clock calibrated in one environment may not keep the same rate in another, and recognise that clock behaviour must be understood through the physical processes involved. | `/time/pendulum#moon` `/time/pendulum#time-itself` `/time/comparing-clocks#raised` | — | covered | — |
| 2.6 | Compare clocks built on different physical processes by how much their rates drift and why, and explain why the second is defined by an atomic transition rather than by a pendulum or a crystal. | `/time/comparing-clocks#warm-room` `/time/comparing-clocks#pendulum-rate` `/time/comparing-clocks#quartz-cold` | — | covered | Each clock has one modelled cause of drift; ageing, air pressure and wear are named but not modelled. |
| 2.7 | Estimate the uncertainty of a time measurement from repeated readings, and explain why timing many periods at once gives a more precise period than timing one. | `/time/comparing-clocks#one-or-ten` `/time/comparing-clocks#average-or-many` | — | covered | — |

### Module 3 — Understanding motion

| # | Outcome | Experiment predictions | Pilot items | Status | Gap |
|---|---|---|---|---|---|
| 3.1 | State Newton's second law and calculate acceleration from a specified net force and mass. | `/mechanics/newtonian#mass` `/mechanics/newtonian#force` `/mechanics/newtonian#ratio` | `pilot:force-pre-2` `pilot:force-post-2` | covered | — |
| 3.2 | Explain how acceleration changes when net force or mass changes while the other quantity is held fixed. | `/mechanics/newtonian#mass` `/mechanics/newtonian#force` | `pilot:force-pre-2` `pilot:force-post-2` `pilot:force-transfer` | covered | The pilot assesses this with Force Lab, but the predictions that test it are in Force, mass and acceleration. |
| 3.3 | Draw and interpret free-body diagrams for objects subject to multiple forces. | `/mechanics/force-lab#held` `/mechanics/force-lab#incline-normal` | `pilot:force-pre-1` `pilot:force-post-1` | covered | — |
| 3.4 | Resolve projectile motion into horizontal and vertical components and explain the independence of those components in the ideal no-drag model. | `/mechanics/projectile#drop` | — | covered | — |
| 3.5 | Explain how launch speed, launch angle, launch height, and gravitational acceleration affect a projectile's trajectory. | `/mechanics/projectile#best-angle` `/mechanics/projectile#moon` `/mechanics/projectile#double-speed` `/mechanics/projectile#cliff` | — | covered | — |
| 3.6 | Compare descriptions of the same motion from different Galilean reference frames. | `/mechanics/projectile#train` `/space/space-vs-time#moving-observer` | — | covered | — |
| 3.7 | Distinguish ideal projectile motion from motion with air resistance, and interpret the associated changes in energy and trajectory. | `/mechanics/projectile#drag-angle` `/mechanics/projectile#drag-energy` | — | covered | — |
| 3.8 | Explain why motion in a circle at constant speed needs a net force towards the centre, F = mv²/r, and identify gravity as that force for an orbit. | `/mechanics/circular-orbits#direction` | — | covered | — |
| 3.9 | Use the circular-orbit speed and T² ∝ r³ to compare orbits, and explain how the launch speed decides between circular, elliptical and escape paths. | `/mechanics/circular-orbits#kepler` `/mechanics/circular-orbits#faster` `/mechanics/circular-orbits#escape` | — | covered | — |
| 3.10 | Calculate work from a constant force and displacement, including negative work by friction. | `/mechanics/force-lab#friction-work` | — | covered | — |
| 3.11 | Apply the work–energy theorem to determine changes in kinetic energy, and distinguish energy transfer from energy conservation. | `/mechanics/force-lab#friction-work` `/mechanics/circular-orbits#energy` `/mechanics/force-lab#net-work` | — | covered | — |
| 3.12 | Calculate kinetic and gravitational potential energy in near-surface and Newtonian orbital settings, stating the chosen zero of potential energy. | `/mechanics/circular-orbits#energy` `/mechanics/force-lab#height-drop` | — | covered | — |
| 3.13 | Use Δx = ½at² to predict how far an object starting from rest moves under a constant net force. | `/mechanics/newtonian#time-squared` | — | covered | — |
| 3.14 | Distinguish static friction, which adjusts up to μsN, from kinetic friction μkN, and explain why the angle at which a block starts to slide on an incline does not depend on its mass. | `/mechanics/force-lab#breakaway` `/mechanics/force-lab#mass-independence` | — | covered | — |
| 3.15 | Use momentum conservation in one-dimensional collisions, and distinguish elastic from inelastic collisions by what happens to kinetic energy. | `/mechanics/momentum-collisions#swap` `/mechanics/momentum-collisions#stick` `/mechanics/momentum-collisions#conserved` `/mechanics/momentum-collisions#heavy-light` | — | covered | — |

### Module 4 — Special relativity

| # | Outcome | Experiment predictions | Pilot items | Status | Gap |
|---|---|---|---|---|---|
| 4.1 | Explain why Galilean transformations do not preserve the measured speed of light and why a relativistic description is required. | `/relativity/two-perspectives#headlight` `/relativity/two-perspectives#everyday` | — | covered | — |
| 4.2 | Apply the Lorentz factor and Lorentz transformations to simple comparisons between inertial observers. | `/relativity/moving-clocks#dilation` `/relativity/length-contraction#moving` `/relativity/length-contraction#rest` `/relativity/length-contraction#doubling` `/relativity/two-perspectives#probe` | `pilot:length-pre-1` `pilot:length-post-1` `pilot:length-transfer` | covered | — |
| 4.3 | Explain time dilation and relativity of simultaneity, including why reciprocal time-dilation descriptions do not by themselves create a contradiction. | `/relativity/moving-clocks#own-clock` `/relativity/moving-clocks#reciprocal` `/relativity/two-perspectives#simultaneity` `/relativity/length-contraction#simultaneity` | `pilot:length-pre-2` `pilot:length-post-2` | covered | — |
| 4.4 | Interpret events, worldlines, and simultaneity lines on a spacetime diagram. | `/relativity/moving-clocks#dilation` `/relativity/moving-clocks#reciprocal` | — | covered | — |
| 4.5 | Use the invariant spacetime interval to distinguish observer-dependent coordinate descriptions from invariant relationships. | `/relativity/moving-clocks#invariant` | — | covered | — |
| 4.6 | Compare Galilean, Lorentzian space-and-time, and spacetime descriptions, and identify which predictions agree with experiment. | `/relativity/two-perspectives#equivalence` `/relativity/two-perspectives#everyday` `/relativity/two-perspectives#muon-data` | — | covered | — |
| 4.7 | Explain why relativistic momentum, p = γmv, grows faster than speed and without limit as the speed approaches c. | `/relativity/two-perspectives#momentum` `/relativity/two-perspectives#momentum-near-c` | — | covered | — |

### Module 5 — General relativity

| # | Outcome | Experiment predictions | Pilot items | Status | Gap |
|---|---|---|---|---|---|
| 5.1 | Explain, within the stated static and spherically symmetric setting, how gravitational potential affects the rate of clocks at different heights. | `/gravity/clock-rates#mountain` `/time/comparing-clocks#raised` | — | covered | — |
| 5.2 | Compare gravitational and kinematic contributions to clock-rate differences in a practical system such as GPS. | `/gravity/clock-rates#gps` `/gravity/clock-rates#uncorrected` | — | covered | — |
| 5.3 | Interpret the Schwarzschild exterior solution and identify the assumptions under which it applies. | `/gravity/clock-rates#horizon` `/gravity/clock-rates#compact` | — | covered | Rotation, flattening and the inside of a body are outside the model; the prediction tests that outside a spherical mass only its mass and the distance from its centre matter. |
| 5.4 | Distinguish coordinate radial separation from proper ruler distance in curved spatial geometry. | `/gravity/clock-rates#ruler` | — | covered | — |
| 5.5 | Explain what a gravitational time-dilation model predicts near a Schwarzschild horizon, while recognising the limits of the chosen coordinates and idealisations. | `/gravity/clock-rates#horizon` `/gravity/clock-rates#agree` | — | covered | — |
| 5.6 | Identify the difference between a demonstrated clock-rate effect and a broader claim about the nature of gravity or spacetime. | `/gravity/clock-rates#established` | — | covered | — |
| 5.7 | Describe free fall in Schwarzschild spacetime as motion along a timelike geodesic, and compare its orbits with Newtonian ones. | `/gravity/geodesic-motion#perturbed` `/gravity/geodesic-motion#circular` | — | covered | — |
| 5.8 | Explain periapsis precession and how it falls off with distance, recovering the Newtonian limit far from the mass. | `/gravity/geodesic-motion#distance` `/gravity/geodesic-motion#mercury` | — | covered | — |
| 5.9 | State the equivalence principle: an accelerometer in free fall reads zero, while one held at rest in a gravitational field does not. | `/gravity/geodesic-motion#accelerometer` | — | covered | Tidal effects, which limit the principle to a small region, are outside the model. |
| 5.10 | Explain that in general relativity matter and energy are the source of spacetime curvature, so that outside a spherical body only its total mass matters, while a clock's rate depends on the potential set by all the matter around it, not on the local pull of gravity. | `/gravity/clock-rates#squeeze` `/gravity/clock-rates#centre` | — | covered | Shown only through the static, spherical solutions (exterior and uniform interior); the field equations are not solved in general. |
| 5.11 | Describe how a black hole's spin changes the spacetime around it: for the same mass, a spinning black hole has a smaller horizon, and its innermost stable circular orbit lies closer for an orbit going with the spin and farther out for one going against it. | `/gravity/geodesic-motion#spin-horizon` `/gravity/geodesic-motion#spin-prograde` `/gravity/geodesic-motion#spin-retrograde` | — | covered | Uses closed-form results for circular orbits in the equatorial plane; orbits around a spinning hole are not integrated, and frame dragging inside the ergosphere is explained but not tested by a prediction. |
| 5.12 | Explain that orbiting masses send out gravitational waves that carry energy away, so that a binary's orbit shrinks and the waves' frequency rises ever faster until the bodies merge, and estimate a binary's masses from how fast a measured signal's frequency rises. | `/gravity/geodesic-motion#chirp` `/gravity/geodesic-motion#gw150914` `/gravity/geodesic-motion#heavier` | — | covered | Leading-order inspiral of equal, non-spinning masses; the merger and ringdown are not modelled, and GW150914 is compared through its reported rise time and cycles, not its data. |
| 5.13 | Describe gravitational collapse from two viewpoints: a clock on a collapsing star's surface reaches the centre in a finite time, while a distant observer sees it slow, redden and appear to freeze just outside the horizon. | `/gravity/geodesic-motion#frozen` `/gravity/geodesic-motion#collapse-time` | — | covered | Pressureless dust (Oppenheimer–Snyder); real stars have pressure, spin and radiation, and the dimming of the image is described, not drawn. |

### Module 6 — Cosmology

| # | Outcome | Experiment predictions | Pilot items | Status | Gap |
|---|---|---|---|---|---|
| 6.1 | Explain the cosmological scale factor as a description of how distances between comoving locations evolve in a homogeneous expanding-universe model. | `/cosmology/evolving-space#centre` `/cosmology/evolving-space#bound` | — | covered | — |
| 6.2 | Relate the scale factor to redshift and describe the observational meaning of cosmological redshift. | `/cosmology/evolving-space#faster` `/cosmology/evolving-space#redshift` | — | covered | — |
| 6.3 | Interpret the Hubble rate and distinguish expansion of space from ordinary motion through static space. | `/cosmology/evolving-space#centre` `/cosmology/evolving-space#faster` `/cosmology/evolving-space#hubble-diagram` `/cosmology/evolving-space#estimate` | — | covered | — |
| 6.4 | Compare the qualitative evolution of simple matter-, radiation-, and dark-energy-dominated cosmological models. | `/cosmology/evolving-space#age` `/cosmology/evolving-space#three-histories` | — | covered | — |
| 6.5 | Explain how the contents of a model universe affect whether expansion accelerates or decelerates. | `/cosmology/evolving-space#acceleration` | — | covered | — |
| 6.6 | Identify where a classical cosmological model ceases to provide a reliable description, and avoid treating a mathematical boundary as a complete physical account of the earliest universe. | `/cosmology/evolving-space#breakdown` | — | covered | — |
| 6.7 | Distinguish a distant galaxy's distance today, its distance when its light left and the distance the light travelled, and explain why the observable universe is larger than its age times the speed of light. | `/cosmology/evolving-space#observable` `/cosmology/evolving-space#three-distances` | — | covered | — |
| 6.8 | Explain why, in an accelerating universe, light sent today can never reach galaxies beyond a certain distance (the event horizon), and recognise that this rests on the model's assumption about dark energy. | `/cosmology/evolving-space#event-horizon` | — | covered | The horizon depends on dark energy staying constant; the explanation says so, but no prediction varies that assumption. |
| 6.9 | Infer a cosmological parameter by fitting a model to real measurements, and state what the inference assumes: from the brightness of distant supernovae, that the expansion has sped up and that matter is about a third of a flat universe's content. | `/cosmology/evolving-space#supernovae` `/cosmology/evolving-space#matter-fraction` | — | covered | Binned data with diagonal uncertainties and a flat model; the full covariance and curvature are left out, and the page says so. |
| 6.10 | Distinguish what tests each era of the early universe (light seen directly from about 380 000 years, light elements made in the first minutes, laboratory physics at higher temperatures, and no tested physics near the Planck temperature), and so judge how far back the classical model can be trusted. | `/cosmology/evolving-space#first-minutes` `/cosmology/evolving-space#breakdown` | — | covered | The model keeps today's particle content, so its times before about a second are indicative. |
| 6.11 | Explain the horizon problem and why inflation is proposed to solve it, recognising inflation as the leading proposal rather than established physics. | `/cosmology/evolving-space#horizon-problem` | — | covered | Inflation itself is described, not modelled. |
## Predictions not tied to any outcome

None at present. When a new prediction tests something no outcome asks for, list it here with a suggested outcome, in a table with the columns *Prediction*, *What it tests* and *Suggested outcome*. Adding the outcome to the vision is a product decision.

## Keeping the map current

- When you add or remove a prediction, either name it in a row or add it to the list above. The test fails until you do one or the other.
- When an outcome changes in the vision, change its row here in the same pull request.
- When pilot items are added, name them against the outcome they assess.
- After a pilot cohort, record the decision in the pilot plan's results template, not here. This map says what the product offers, not what learners learned.
