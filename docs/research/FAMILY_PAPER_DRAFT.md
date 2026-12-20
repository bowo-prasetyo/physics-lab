# Paper draft: design principles of the Physica, Quantica and Glass Qubit family

> Status: **working draft**, December 2026. Sections are drafted one at a time against [the outline](FAMILY_PAPER_OUTLINE.md); sections not yet drafted are listed there. The draft reports no learning outcomes and claims none (house rule: *claim nothing unmeasured*). Citations marked `[ref: …]` are placeholders still to be looked up and checked. Code paths refer to the [Quantica repository](https://github.com/bowo-prasetyo/quantum-mechanics); numbers are as they were in December 2026.

## 4.2 Statistical evidence decides statistical predictions

Quantum outcomes are random, and this creates a difficulty for any learning design built on prediction. In a deterministic experiment, one run settles a prediction: a cart either accelerates or it does not. In a quantum experiment, one run is a single random event, and a short run of events can easily look like support for a wrong prediction or evidence against a right one. A learner who predicts "about half the atoms go up" and sees seven of ten go up may conclude that the prediction failed. Another who predicts "all of them go up" and sees the first four go up may conclude that it succeeded. If the software then reveals the explanation, it has endorsed a conclusion that the evidence does not support. Predict–observe–explain sequences [ref: White and Gunstone] assume that the observation is informative; with random outcomes, that is true only for a large enough sample.

Quantica therefore treats the size of the sample as part of the prediction. Every prediction about frequencies or distributions declares how many events decide it. Until a run reaches that number, the prediction card neither reveals the explanation nor tells the learner whether they were right. Instead it says:

> Not decided yet. With this few events, the options cannot be told apart, so nothing is known yet about your prediction. Keep collecting.

The card also shows how many events have been collected and how many are needed. Once the number is reached, the explanation unlocks whatever the learner predicted, so they compare their prediction with what they saw.

### Deciding between two probabilities

Most predictions in Quantica offer options that each claim a probability for one outcome: "all the atoms go up" claims 1, "about half" claims 0.5. The number of events needed is the smallest sample for which the observed frequency can tell the correct probability from the nearest wrong one. After *n* independent events, a frequency with probability *p* scatters with standard deviation √(p(1 − p)/n). The two probabilities *p*₁ and *p*₂ can be told apart once their 95% intervals no longer overlap:

$$
n = \left\lceil \left( \frac{z\,\left(\sqrt{p_1(1-p_1)} + \sqrt{p_2(1-p_2)}\right)}{\lvert p_1 - p_2 \rvert} \right)^{2} \right\rceil, \qquad z \approx 1.96
$$

This is `eventsToDistinguish` in `src/physics/statistics.ts`. The required number depends mainly on the gap between the options and grows with its inverse square: halving the gap needs about four times as many events, which a test checks. Telling a probability of 0.5 from a certainty takes 4 events; telling 0.5 from 0.75 takes 54. A prediction compares the correct option with every wrong option that claims a probability, and takes the largest number.

This rule is the plainest one that gives the right result, and it is chosen to be explained at the level of the learner. It is not a formal hypothesis test with a stated error rate, and each experiment checks it by simulation (below).

### Deciding between distributions

Some predictions concern a whole distribution: whether electrons sent one at a time through two slits build an interference pattern or the sum of two single-slit patterns. For these, Quantica asks how many detections make a sample drawn from the correct distribution *p* reject the wrong distribution *q* in a χ² test at the 5% level, in about 95% of samples. With *k* + 1 outcomes, Pearson's statistic for such a sample has mean about *k* + λ and variance about 2(*k* + 2λ), where

$$
\lambda = n \sum_i \frac{(p_i - q_i)^2}{q_i}.
$$

The required *n* is the smallest for which the statistic, 1.645 standard deviations below its mean, still exceeds the critical value of χ² at the 5% level (`eventsToDistinguishDistributions`). The critical value comes from the Wilson–Hilferty approximation [ref: Wilson and Hilferty 1931], which a test compares with tabulated values.

### Each experiment checks its rule by simulation

Both rules rest on normal approximations, so each experiment tests its own decision numbers with seeded simulation rather than trusting them. On the Stern–Gerlach page, the test draws 1,000 seeded samples of the required size for each prediction. It requires that in at least 95% of them, the observed fraction is closer to the correct option than to every wrong one.

That page also adds a floor. Some wrong options are ruled out by where the atoms land, not by how many go up: a continuous smear, the classical expectation, is refuted when atoms land in only two spots. For these, the rule alone could ask for a single atom. The page asks for at least 20, the smallest number it judges unmistakable: under a uniform smear, the chance that 20 atoms all land near the two spots is below 10⁻¹⁰. Table 1 shows the result.

**Table 1.** Atoms that decide each Stern–Gerlach prediction.

| Prediction | Correct option | Nearest wrong option | Rule alone | Required |
| --- | --- | --- | --- | --- |
| One magnet: what builds up on the screen? | Two spots (0.5 up) | A smear or a middle spot (ruled out by position) | 1 | 20 |
| Two magnets along the same axis | All up (1) | Three quarters up (0.75) | 12 | 20 |
| Second magnet at 90° | Half up (0.5) | All up (1) | 4 | 20 |
| Three magnets: along z, then x, then z again | Half up (0.5) | Three quarters up (0.75) | 54 | 54 |
| Second magnet at 60° | Three quarters up (0.75) | Half up (0.5) | 54 | 54 |
| Second magnet at 180° | All down (0) | Half up (0.5) | 4 | 20 |

The double-slit page shows why the simulation check matters. The χ² rule assumes that most of the screen's 100 bins expect more than a few detections. When the test ran it at 800 eV and 420 nm slit separation, only 76% of 200 seeded samples of the rule's size rejected the wrong pattern, not the 95% the rule was designed for. The page now multiplies the rule's number by 1.25 and never accepts fewer than 100 detections. With that margin, at least 93% of samples rejected the wrong pattern at each of 16 setups across the page's range (50 to 800 eV, 150 to 600 nm), for both patterns. The comment beside the margin in `src/experiments/double-slit/predictions.ts` records this. The rule, its known weakness and its correction are all documented and tested, which is the standard the project sets for its physics.

### Seeded, replayable runs

Every random outcome in Quantica comes from a seeded generator (`createRandom` in `src/physics/random.ts`). The seed is part of the page's address, so a shared link replays the same sequence of events. This has two uses. A teacher can project the same run a learner saw, including a run that took a surprising course before it was decided. And each experiment's tests can draw thousands of reproducible samples, as above. `Math.random`, which cannot be seeded, is used only to pick a fresh seed; a test checks this.

### What the rule is designed to do, and what remains to be tested

The rule is designed to make one idea visible: a single run, or a short one, does not decide a statistical question, and the number needed depends on how close the alternatives are. A learner who predicts "three quarters" for the 60° magnet must collect 54 atoms. A learner who predicts "all down" for the 180° magnet needs only the floor of 20, because the wrong options are far apart. The rule is also designed to stop the software from telling a learner they were wrong on the strength of an unlucky sample.

Whether learners take this idea away is an empirical question that this paper does not answer. Research on students' reasoning about measurement and probability in quantum physics [ref: e.g. studies of students' understanding of quantum measurement] suggests that it is worth asking. Section 7 proposes an item for the planned study: after the experiment, what does one run of a few events show?

The rule also has costs. It makes some predictions slower to resolve: 54 atoms is a longer wait than 4. And a learner can still read a pattern into an undecided sample, because the card cannot stop them from looking at the screen. How learners experience the wait is a question for the same study.
