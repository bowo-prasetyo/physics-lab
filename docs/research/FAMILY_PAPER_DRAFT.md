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

That page also adds a floor. Some wrong options are ruled out by where the atoms land, not by how many go up: a continuous smear, the classical expectation, is refuted when atoms land in only two spots. For these, the rule alone could ask for a single atom. The page asks for at least 20, the smallest number it judges unmistakable: under a uniform smear, the chance that 20 atoms all land near the two spots is below 10⁻¹⁰. Table 2 shows the result.

**Table 2.** Atoms that decide each Stern–Gerlach prediction.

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

## 4.3 Saying what kind of result it is

A simulation can look exactly like a measurement. The dots that build up on Quantica's double-slit screen are drawn from a model by a random number generator. On the screen they are indistinguishable from the single-electron detections of a real experiment [ref: Tonomura et al. 1989; Bach et al. 2013]. A learner who is not told the difference may leave believing they have seen evidence, when they have seen what a model predicts the evidence would look like. Laboratory videos and photographs raise the opposite problem: the learner may not know what model, if any, the result is being compared with. In both cases the learner cannot judge how much the result shows. This matters most in a subject in which the agreement between model and measurement is the whole argument.

Quantica's response is a rule and a label: every result is said to be one of four kinds, and the page says which.

**Table 3.** The four kinds of result and the label each carries (wording from the English interface).

| Kind | Label's explanation | Example in Quantica |
| --- | --- | --- |
| Published measurement | A real laboratory result, with its source and uncertainty | Millikan's stopping voltages for sodium (photoelectric page) |
| Exact model | An exact prediction under ideal assumptions | Energies of a particle in a box |
| Numerical model | An approximate solution, with its method and limitations | Wave-packet evolution by the Crank–Nicolson method |
| Simulated sample | Random outcomes drawn from a model, not measurements | Detections on the double-slit screen |

### The label on every page

The label sits at the top of each page's *Experiment* section and reads, for example, "Kind of result: **Simulated sample**. Random outcomes drawn from a model, not measurements." It is translated like every other text, so a learner reading in Indonesian or Japanese sees the same distinction. Two tests keep it in place. One fails if any experiment page lacks a label of one of the four kinds. The other, the page-layout test, fails if the label is not inside the *Experiment* section, after the predictions.

Of the ten experiments built, four show an exact model (photoelectric effect, blackbody radiation, particle in a box, harmonic oscillator). Two show a numerical model (wave-packet evolution, tunnelling), and four a simulated sample (double slit, measurement and uncertainty, Stern–Gerlach, Bell test). Three pages place published measurements beside their model, each in a panel with its own label. The photoelectric page compares Millikan's 1916 measurements with Einstein's relation [ref: Millikan 1916]. The double-slit page carries two such panels: Davisson and Germer's electron beams [ref: Davisson and Germer 1927] and the C₆₀ interference of Arndt and colleagues [ref: Arndt et al. 1999]. The Bell test page shows the loophole-free test of Hensen and colleagues [ref: Hensen et al. 2015]. A learner therefore sees the label change within a page, from *simulated sample* to *published measurement*, at the point where the argument moves from what the model predicts to what a laboratory found.

### Published means checked against the original

A label is only as honest as what stands behind it, and *published measurement* is the label that is easiest to misuse. Quantica's scientific validation policy sets three rules for it.

1. **Every value names its source and page.** The policy keeps a table of verified values: what the value is, the page of the original it was read from, how it was checked, and the file that defines it. A value moves into that table only after it has been checked against the original publication.
2. **Each value is checked by a test that reproduces something the paper printed.** Millikan's nine slopes reproduce his printed mean. Every one of Davisson and Germer's sixteen tabulated beams reproduces its printed V^½ sin θ to within 0.01. Hensen and colleagues' standard deviation is reproduced from their S and number of trials, and their p = 0.019 from the Gaussian tail.
3. **The policy says how far each value can be trusted.** Millikan's six sodium points are printed only as a graph. The policy marks them "read from the graph, not printed as numbers" and records how they were read: from a 400 dpi scan, to about ±0.01 V. Where a figure is described rather than read, as for the measured C₆₀ pattern, the page gives the authors' description and no value. The counts in Hensen and colleagues' Fig. 4a, printed only in a figure, are not used at all.

The same policy limits what the comparison claims. Millikan's potentials include the contact potential between his sodium and the copper collector. The page therefore compares only the slope of his line, h/e, with the model, not its offset, which is not a work function. And because no measured work function has yet been checked against a source, the page's work function stays an adjustable model parameter. It is not labelled as any named metal.

### Why it matters for teaching

The labels are designed to keep one distinction in view: a model's output, however realistic, is not evidence for the model. They do this without a lecture on epistemology: the learner meets the distinction on every page, at the moment it applies. Where a page pairs a simulated sample with a published measurement, the label marks exactly where the evidence enters the argument. Whether learners notice the labels, and whether they change how learners judge what a result shows, is not yet known. Section 7 includes it in the planned study.

### Scope in the family

The rule is fully implemented only in Quantica. Physica's experiments are mostly deterministic runs compared with published measurements, but its pages do not yet carry the label. Glass Qubit shows only simulator results and needs it least, but does not carry it either. The paper should state this unevenness. It is also the most direct extension the design suggests: adding the same four labels to Physica would cost little and make the family consistent.

## 4.4 Four kinds of Meaning

Quantum mechanics is unusual among physical theories in that its predictions are among the best tested in science, while what it says about nature is still debated. Textbooks and popular accounts often blur the two. They state an interpretation ("the electron goes through both slits", "the measurement creates the result") in the same voice as an observation or a calculation. Learners then meet one interpretation as if it were the theory, or come to regard the whole theory as a matter of opinion [ref: research on students' views of quantum interpretation]. A learning app that narrates its experiments faces the same risk, with every sentence it writes.

Quantica's response is to make the kind of each statement explicit. Every experiment page ends with a *Meaning* section in which each statement is marked as one of four kinds (Table 4).

**Table 4.** The four kinds of statement in a Meaning section, with the explanation each group carries on the page, and their numbers across Quantica's ten built experiments.

| Kind | Explanation on the page | Statements |
| --- | --- | --- |
| Observation | What the experiment shows, or what was measured in a real laboratory | 22 |
| Prediction | What the mathematical model calculates | 13 |
| Postulate | An assumption of the theory, not derived from it | 16 |
| Interpretation | A view of what is really happening, which the experiment does not settle | 10 |

The page groups the statements by kind, always in the same order, under a heading that names the kind in words and explains it. A *What this model assumes* section follows the four groups. As with every other text, the statements are translated into Indonesian and Japanese.

### An example: the Bell test

The Bell test page shows how the four kinds divide one argument (Figure 4, planned). Its six statements are:

- **Two observations.** In this simulation, entangled pairs reach a score |S| near 2.8, while the hidden-direction model and every answer card stay at or below 2. In the real experiment of 2015, Hensen and colleagues measured S = 2.42 ± 0.20 from 245 trials with electron spins 1.3 km apart.
- **Two predictions.** For the singlet state, quantum mechanics predicts E(a, b) = −cos(a − b), and so |S| up to 2√2. Any model in which each particle carries answers fixed in advance, independent of the other side's setting, gives |S| ≤ 2.
- **One postulate.** Two particles can share one state that is not a pair of states, one for each particle, and the Born rule gives the probabilities of their joint outcomes.
- **One interpretation.** "What the violation tells us about nature is a question of interpretation." The statement then names three positions: giving up the idea that results exist before they are measured; pilot-wave theory's instant influence; and questioning the free choice of settings. It ends: "They all agree on every probability on this page, and none of them lets the correlations carry a message."

The observation about the simulation and the observation from a real laboratory are both called observations. Each says which it is, so the distinction drawn by the result labels (Section 4.3) carries into the Meaning section.

### A pattern in the interpretations

Every built experiment has exactly one interpretation statement, and they follow a common pattern. Each sets out at least two answers to an open question. Eight of the ten then say that the answers make the same predictions. On the double-slit page, "Whether each electron goes through both slits, follows one path guided by a wave, or has no path at all until it is detected is a question of interpretation. Every standard interpretation predicts the same pattern." On the measurement and uncertainty page, pilot-wave theory and the Copenhagen interpretation are set side by side, followed by "All of them predict the same spreads, and the same uncertainty relation." The other two point beyond the page: the photoelectric statement says that the effect alone does not settle whether photons travel as particles, and the tunnelling statement adds that even how long tunnelling takes has several competing definitions.

This pattern is designed to do two things at once. It shows that the open question is real, so the learner is not handed one interpretation as fact. And it shows that the open question does not touch the predictions the learner has just tested, so it gives no reason to doubt them. No test requires one interpretation per page or this wording; both are the authors' practice, and the paper should present them as such.

### What the tests check, and what they cannot

A test (`src/experiments/meaning.test.ts`) checks every experiment's Meaning section for four things:

1. every statement is marked with one of the four kinds;
2. there is at least one observation and at least one prediction, so the section always connects evidence with theory;
3. no interpretation contains words that present it as settled fact: "proves", "proven", "settled", "definitely", "certainly" or "really is";
4. every observation names its source: the simulation, a real experiment, a measurement or a laboratory.

The paper should be candid about the limits of checks 3 and 4. They are lists of words, and they catch only the most direct slips. An interpretation can present itself as fact without any of the banned words, and an observation passes check 4 if it contains the word "experiment". What the tests guarantee is structure: every statement has a kind, and every section has evidence and theory. Whether a statement is honest about its kind still depends on the author, and on review. The tests catch regressions in the obvious cases, which is the role they are designed for.

### Physica's simpler form

Physica's subject needs less of this structure, and has less. Its Meaning sections first list established physics and then, where there is one, a question of interpretation. On the circular orbits page, that question is "Is an orbiting satellite falling?", answered from Newton's picture and from general relativity's. A *What this model assumes* section follows. A test checks that the parts appear in order and that explanations sit only inside Meaning, after the evidence. It does not check the kind of each statement. Glass Qubit treats interpretation as outside its subject and has no Meaning section.

### Why it matters for teaching

The four labels are designed to let a learner see, on every page, which parts of what they have just read rest on the run they made, which on the mathematics, which on assumptions of the theory, and which on views that physicists still disagree about. They are designed to keep the teaching of interpretation from becoming either dogma or relativism. Whether learners use the labels in this way is not known. The planned study (Section 7) could test it with an item that asks learners to sort statements from an unfamiliar experiment into the four kinds.
