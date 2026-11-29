# Design brief: comparing clocks

**Status: accepted and built.** This brief answers the roadmap's decision rules for the first-ranked gap, "Clocks beyond the pendulum, and how well a clock keeps time" (Module 2). The product owner accepted it on 29 November 2026 and settled the open questions (below); the experiment is *Comparing clocks* (`/time/comparing-clocks`). Where the build differs from this brief, the code and the outcome map are the source.

## Why this experiment

Physica's thread is space, time and motion, but "time" rests on one experiment, Pendulum clocks. Modules 4 and 5 then ask learners to accept that clocks which agree side by side can disagree once one moves or is raised, and that the disagreement is about time, not about faulty clocks. That only makes sense if learners already know what makes a clock good, how clocks built on different physics are compared, and how precisely a time can be measured at all. Nothing in the product teaches that yet.

## 1. Which learning outcomes it supports

- **2.6 (new):** Compare clocks built on different physical processes by how much their rates drift and why, and explain why the second is defined by an atomic transition rather than by a pendulum or a crystal.
- **2.7 (new):** Estimate the uncertainty of a time measurement from repeated readings, and explain why timing many periods at once gives a more precise period than timing one.
- **2.1 and 2.5 (existing):** a clock is a repeatable physical process, and its rate depends on that process's physics and its environment. Pendulum clocks covers them for one clock; this experiment generalises them.

## 2. Misconceptions and learner questions it addresses

- "A clock that disagrees with another has shown that time changed." In this experiment, each disagreement has a physical cause in the clock: a rod that expands, a crystal that changes with temperature.
- "A display with more digits is a more accurate clock." Resolution, stability and accuracy are different things.
- "Timing one swing carefully is as good as it gets." Reaction time limits a single timing; timing many swings at once shares that error among them.
- "Averaging many single timings is always best." Averaging N timings reduces random error by √N; timing N periods at once reduces the reading error by N.
- "Atomic clocks are perfect." They are the best we have and define the second, but they still have a stated uncertainty.

## 3. What the learner predicts, varies, observes and explains

**Setup.** Three clocks start together beside a reference: a pendulum clock with a steel rod, a quartz watch (a 32 768 Hz tuning-fork crystal) and an atomic clock. The learner varies the room temperature and the time elapsed, and times the pendulum with a stopwatch that they press themselves.

**Predictions** (each unlocks its explanation only after the run that tests it, as in every experiment):

| Level | Prediction | Decisive run |
|---|---|---|
| Beginner | You time one swing with a stopwatch, then time ten swings and divide by ten. Which period is closer to the true one? | Both timings, pressed by the learner; the page shows each result against the true period |
| Beginner | The room warms by 10 °C. Which clock drifts most over a week? (Wrong options: all the same; the atomic clock, because it is the most sensitive) | A week at the warmer temperature, with the three clocks' readings against the reference |
| Intermediate | The steel rod grows by about 0.012 % when 10 °C warmer. Does the pendulum clock gain or lose, and by roughly how much per day? | Same run, with the rod length and the clock's daily rate shown |
| Intermediate | A quartz watch is most stable near 25 °C. Does it run fast or slow in a cold room at 5 °C? | A run at 5 °C. Its error grows with the square of the distance from 25 °C, so it is slow either side |
| Advanced | Ten separate single-swing timings, averaged, against one timing of ten swings: which has the smaller uncertainty, and by what factor? | Repeated timings with their spread shown; the uncertainty falls as 1/√N for averaging and as 1/N for timing N periods |
| Advanced (bridge) | Two identical atomic clocks agree side by side. One is raised by 1 m. Which clock now gains, and is that a fault in the clock? | A pointer into "Gravity and clock rates", not a new model here; the explanation names the effect and links the experiment |

The last row is the bridge to Modules 4 and 5. It needs either a small prediction here with the gravitational rate from the existing engine (`src/physics/gravity.ts`), or only a Meaning-section link; this is the product owner's choice (see open questions).

**Explanation.** Every good clock counts a repeatable process. Its rate drifts if that process depends on things that change (length with temperature, a crystal's stiffness with temperature). The best clocks use a process that depends least on its surroundings, an atomic transition, which is why it defines the second. A time measurement always has an uncertainty, which can be estimated from the spread of repeated readings.

## 4. Assumptions and limits to state

- Each clock's drift uses one simple, stated model: thermal expansion for the pendulum rod, the parabolic temperature curve of a tuning-fork crystal, and a fixed, small fractional uncertainty for the atomic clock. Real clocks have further effects (ageing, air pressure, escapement errors), which the page names but does not model.
- The reference clock is treated as exact over the experiment's span. That is an idealisation, and the page says so.
- Simulated reading errors, if used, are random and seeded, like the Hubble diagram's illustrative galaxies, and labelled illustrative.
- No device's real specification is claimed without a source.

## 5. How we will tell whether learners understood it

- **Transfer question for the pilot:** time a heartbeat or a dripping tap. Which gives the more precise rate: timing one interval, or timing 20 and dividing? What sets the uncertainty?
- **Explanation rubric:** a score of 3 connects drift to a named physical cause, and precision to how the timing was made.
- The experiment ships with predictions at every level, practice at every level within the budget, a lesson outline, and pilot-ready items, as the roadmap's "Now" conditions require.

## 6. Does it improve the sequence?

Yes. It sits in Module 2 after Pendulum clocks and before Module 4. It turns "a pendulum is one clock" into "what any clock is, and how well it keeps time", and its last prediction hands learners to the first clock disagreement that is not a fault: "Gravity and clock rates", then "Different clocks". It is one experiment with three clocks, not a survey of clock technologies; the roadmap's scope note for Module 2 still applies.

## Engineering notes

- **Physics:** a framework-free model in `src/physics/clocks.ts`, following the [scientific validation policy](../SCIENTIFIC_VALIDATION.md). Each rate model has an exact form (a pendulum period ∝ √L with L = L₀(1 + αΔT); a crystal frequency offset of −k(T − T₀)²). Tests cover input domains, the zero-change limit at the reference temperature, and the 1/N and 1/√N uncertainty laws against a separate Monte Carlo estimate.
- **Page:** copy an existing experiment (for example `src/experiments/circular-orbits/`) for the shared layout, prediction cards, translations, share links and browser coverage.
- **Learner timing:** if learners press the stopwatch themselves, their timings stay in page memory and are never sent anywhere, as for all practice. The page also needs a keyboard-operable stopwatch and a simulated-timing option, for learners who cannot time by hand.

## Empirical values to source before implementation

The model needs these values, each with a source and uncertainty in the validation policy's table. They are now sourced there; the build uses no Invar value, because it models only a steel rod.

| Value | Working figure | Use |
|---|---|---|
| Linear expansion coefficient of steel | about 1.2 × 10⁻⁵ per K | Pendulum rod; about 5 s a day slow for 10 °C warmer |
| Linear expansion coefficient of Invar | about 1.2 × 10⁻⁶ per K | Optional comparison: why precision pendulums used Invar |
| Tuning-fork quartz temperature coefficient and turnover | about −0.034 ppm per K², turnover near 25 °C | Quartz drift; about 1.2 s a day slow at 5 °C |
| Typical human stopwatch reaction-time spread | about 0.1–0.2 s | Only if timing is simulated; otherwise measured from the learner |
| Fractional uncertainty of a caesium standard | a stated order of magnitude from a primary-standard publication | The atomic clock's stated (not modelled) uncertainty |

## Decisions (29 November 2026)

The product owner chose: learners time the swings with their own presses, with a simulated timer as the accessible fallback; the bridge is a prediction; the experiment is “Comparing clocks”, second in Module 2. The questions as first asked:

1. **Stopwatch:** use the learner's own presses (real data from their own reaction time, kept in page memory) with a simulated option, or simulated timing only? Recommended: the learner's own presses, with simulation as the accessible fallback.
2. **Bridge:** make the last row a prediction using the existing gravitational-rate engine, or only a Meaning-section link? Recommended: a prediction, so the bridge is tested like everything else.
3. **Name and place:** working title "Comparing clocks", second step in Module 2 after Pendulum clocks.
