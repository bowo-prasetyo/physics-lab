# Waiting for the evidence: design rules for predictions, results and interpretation in an interactive quantum physics simulation

Bowo Prasetyo

Independent researcher

[Corresponding author's email: added in the submitted PDF, not kept in this public repository.]

**Keywords:** quantum mechanics education, interactive simulation, predict–observe–explain, Stern–Gerlach experiment, statistical evidence, interpretation of quantum mechanics

## Abstract

Interactive simulations of quantum experiments let students predict an outcome, run the experiment and read an explanation. Random outcomes make this cycle fragile: a short run of events can seem to confirm a wrong prediction or refute a right one, and a simulation that then reveals its explanation endorses a conclusion the evidence does not support. Simulated data can also be mistaken for measurements, and narration can present one interpretation of quantum mechanics as established fact. We describe three design rules, implemented in Quantica, a free, open-source browser application for first-year undergraduate courses on the foundations of quantum physics. First, every prediction about frequencies or distributions declares how many events decide it, computed from the options it must tell apart; until then, the explanation stays locked and the student is told that the sample is still too small. Second, every result is labelled as a published measurement, an exact model, a numerical model or a simulated sample. Third, every statement in the section that discusses an experiment's meaning is marked as an observation, a prediction, a postulate or an interpretation. Each rule is enforced by automated tests, which run beside tests of the physics. The number of events comes from the exact binomial distribution or, for whole distributions, from a proven bound, and each experiment checks it by seeded simulation. The rules are illustrated with the Stern–Gerlach experiment, in which the number of atoms needed ranges from 20 to 49. The application has not yet been evaluated with students, and we report no learning gains. We set out the study that would test whether the rules help students, and argue that they can be adopted by other developers of simulations at little cost.

## 1 Introduction

Interactive simulations are now a common part of physics teaching (Wieman, Adams and Perkins 2008). In quantum physics they show what no laboratory course can easily show: single atoms, electrons or photons arriving one at a time and building up a distribution. The same strength brings three risks.

First, outcomes are random, so a short run can mislead. A student who predicts that half the atoms in a Stern–Gerlach experiment are deflected up, and sees seven of the first ten go up, may conclude that the prediction failed. A student who predicts that all of them go up, and sees the first four go up, may conclude that it succeeded. If the simulation then reveals its explanation, it has endorsed a conclusion that the evidence does not support, and it has taught the wrong lesson about evidence. Second, a simulated sample can look exactly like a measurement. The dots that build up on a simulated double-slit screen are indistinguishable from the single-electron detections of a real experiment (Tonomura et al. 1989; Bach et al. 2013). Third, quantum mechanics has interpretations that physicists still debate, and a simulation's narration can state one of them, for example that measurement "collapses" a real wave, in the same voice as a measured probability. Research reports widespread difficulties with the fundamental concepts of quantum mechanics (Singh and Marshman 2015; Krijtenburg-Lewerissa et al. 2017), and students' views of interpretation depend on how explicitly it is taught (Baily and Finkelstein 2010).

This paper describes three design rules that address these risks, as implemented in Quantica, a free, browser-based application on the foundations of quantum physics:

1. **Statistical evidence decides statistical predictions** (section 4). A prediction about random outcomes declares how many events decide it. Until then the explanation stays locked, and the student is told that the sample is still too small.
2. **Every result says what kind it is** (section 5): a published measurement, an exact model, a numerical model or a simulated sample.
3. **Every statement about meaning says what kind it is** (section 6): an observation, a prediction, a postulate or an interpretation.

Each rule is written as an automated test that runs on every change to the software (section 7).

Quantica is intended for first-year undergraduate courses in modern physics or introductory quantum mechanics, and for students learning these topics on their own; it is also usable in the final year of secondary school. Its Beginner level needs only algebra and probability; its higher levels add the formalism (state vectors, the Born rule, the Schrödinger equation) to the same experiments. It is complete in English, Indonesian and Japanese, has no accounts or tracking, and is released under the MIT licence (Prasetyo 2026b). Two sister applications share its principles, Physica on space, time and motion (Prasetyo 2026a) and Glass Qubit on quantum computing (Prasetyo 2026c); a design document (Prasetyo 2026d) and an extended account of all three (Prasetyo 2026a) are kept with the software.

This is a design paper. No student has yet been studied using the application, so we report no learning gains and claim none. Section 8 sets out the study that would test the design.

## 2 Related work

The predict–observe–explain sequence asks students to predict the result of a demonstration and give their reasons, observe it, and explain any discrepancy (White and Gunstone 1992; Kearney 2004). Interactive lecture demonstrations brought it into physics lectures (Sokoloff and Thornton 1997). In one introductory course, students who predicted a demonstration's outcome before seeing it explained it better on a later test than students who only watched it, at a cost of about two minutes per demonstration (Crouch et al. 2004). Software has asked for predictions before: Kearney and colleagues built computer-based predict–observe–explain tasks with video demonstrations, in which the program recorded each student's prediction and reasons (Kearney et al. 2001; Kearney 2004). In these designs the explanation comes from the students or the teacher. In Quantica the page asks for the prediction and withholds its own explanation until a run has tested it.

The PhET project's simulations, including those on quantum mechanics, are designed as open environments for exploration, refined through student interviews; predictions come from the student's own questions or from activities and clicker questions around the simulation (McKagan et al. 2008; Wieman, Perkins and Adams 2008). QuVis, from the University of St Andrews, is the closest neighbour. Its simulations guide students through the design of the controls, a step-by-step exploration and an accompanying activity, and show the experimentally determined and theoretical probabilities side by side as outcomes accumulate (Kohnle et al. 2014). They were refined through observation sessions and class trials, with gains from pre-test to post-test reported in one class (Kohnle et al. 2015). How many outcomes are enough is left to the student and the activity; one simulation, on quantum key distribution, asks students to compare 20 bits when testing for an eavesdropper (Kohnle and Rizzoli 2017). Two QuVis simulations compare entangled pairs with local hidden-variable models (Kohnle et al. 2014). In the published descriptions we read, neither PhET nor QuVis states a rule for how many outcomes decide a prediction, labels the kind of each result, or labels the kind of each interpretive statement; these are what Quantica adds. QuVis and PhET, unlike Quantica, have been evaluated with students.

Two strands of research motivate the rules. Students often treat quantum uncertainty as measurement error or disturbance (Styer 1996; Ayene, Kriek and Damtie 2011), which a single short run can seem to support. And students' preferred interpretations vary with how explicitly instructors address interpretation; left unattended, students often develop their own (Baily and Finkelstein 2010, 2015).

## 3 Quantica and its prediction cycle

Quantica's ten experiments, in seven modules, run from the photoelectric effect and blackbody radiation through the double slit, the particle in a box, tunnelling and the uncertainty relations to the Stern–Gerlach experiment and a Bell test. Every experiment page has the same sections in the same order: the phenomenon, *Predict*, *Experiment*, *Mathematics* and *Meaning*. *Mathematics* and *Meaning* start collapsed, so the page leads with the question; a test fails if any page breaks the order.

Predictions are made on a card that every experiment shares (figure 1). The student chooses one option and locks it in. The card then says what to do to test the prediction and, if the student is running the experiment in a way that does not test it, gives a hint such as "Choose one magnet to test this prediction". Each prediction carries a function of the student's runs that decides when its evidence is in. The explanation appears only when the student has committed a prediction and that function is satisfied. The card then says whether the prediction matches the answer, what the answer is, and why.

The software enforces one order strictly: evidence before explanation. It asks for, but does not enforce, prediction before running. A student who runs the experiment first and predicts afterwards sees the explanation as soon as they commit. Enforcing it would lock the experiment until every prediction was made, blocking the open exploration the page invites.

Each wrong option is written to be a view a student might really hold. In the first Stern–Gerlach prediction the options are two separate spots, one long smear, and a single spot in the middle. The smear is what a classical magnetic moment would produce, and what Gerlach and Stern set out to test, so a student who predicts it is wrong in a historically meaningful way. The three levels add predictions as well as mathematics: of Quantica's 53 predictions, 28 appear at Beginner, 17 more at Intermediate and 8 more at Advanced, and no topic is hidden at a lower level.

[Figure 1 about here.]

**Figure 1.** One prediction in each of three sister applications, at three stages: (left) predicting; (middle) waiting for the evidence; (right) after the evidence, when the explanation unlocks. Top row: the Physica application's circular-orbit experiment, a deterministic run. Middle row: Quantica's Stern–Gerlach experiment with one magnet; after 10 of the 20 atoms needed, the card says that nothing is yet known about the prediction. Bottom row: Glass Qubit's lesson on superposition. Screenshots of the archived versions (Prasetyo 2026a, 2026b, 2026c), English interface, Beginner level.

## 4 Statistical evidence decides statistical predictions

Every prediction about frequencies or distributions declares how many events decide it. Until a run reaches that number, the card neither reveals the explanation nor tells the student whether they were right. It shows how many events have been collected and how many are needed, and says:

> Not decided yet. With this few events, the options cannot be told apart, so nothing is known yet about your prediction. Keep collecting.

Once the number is reached, the explanation unlocks whatever the student predicted and whatever the sample shows: the number alone governs the lock, so no small sample confirms or refutes a prediction early. Because up to 5% of such samples still favour a wrong option, the card compares the prediction with the model's answer, not with the sample, and says that samples of this size point to the answer at least 19 times in 20.

### 4.1 Deciding between two probabilities

Most predictions offer options that each claim a probability for one outcome: "all the atoms go up" claims 1, "about half" claims 0.5. A sample of *N* independent events decides such a prediction correctly when the observed frequency *k*/*N* lands strictly nearer the correct probability *p* than every wrong option *q*; a frequency exactly half way decides nothing. The binomial distribution gives the chance of that exactly:

$$
A(N) = \sum_{k \,:\, |k/N - p| \,<\, |k/N - q| \ \text{for every wrong } q} \binom{N}{k}\, p^{k} (1-p)^{N-k} .
\tag{1}
$$

The application asks for the smallest *N* from which *A* is at least 0.95, at *N* and at every larger number. The second condition matters because frequencies come in steps of 1/*N*, so *A* does not rise smoothly: for 0.5 against 0.75 and 1 it is 95.2% at 44 events but 94.4% at 48, and the number declared is 49. Only numbers up to ⌈ln 40/(2*t*²)⌉ need checking, where *t* is half the gap to the nearest wrong option, because beyond it Hoeffding's inequality, applied to each side, bounds the error by 2 exp(−2*Nt*²), below 5%; no sum over wrong options is needed, since reaching any wrong option's half-way point means passing the nearest one on that side (Hoeffding 1963, theorem 1 and equation (1.4)). The number grows roughly with the inverse square of the gap (figure 2): telling 0.5 from a certainty takes 13 events, telling 0.5 from 0.75 takes 49. The only assumptions are that events are independent and that each has the probability the model gives; no approximation is involved, and the stated 95% is a guaranteed minimum for the decision the card describes.

[Figure 2 about here.]

**Figure 2.** Events needed by the exact rule of equation (1) to tell a predicted probability of 0.5 from an alternative, against the gap between them, with the examples of 13 and 49 events and the Stern–Gerlach page's minimum of 20 atoms marked. The steps come from the whole-number counts. Computed with the application's own function (Prasetyo 2026b).

### 4.2 Deciding between distributions

Some predictions concern a whole distribution: whether electrons sent one at a time through two slits build an interference pattern or the sum of two single-slit patterns. Here a sample with counts *N*_b in the screen's bins decides correctly when it is more likely under the correct distribution *p* than under every wrong distribution *q*, that is, when Σ_b *N*_b ln(*p*_b/*q*_b) > 0 for each *q*. A sample of *N* events is at least as likely under *q* as under *p* with probability at most BC(*p*, *q*)^*N*, where BC = Σ_b √(*p*_b *q*_b) is the Bhattacharyya coefficient. This is Chernoff's bound for the sum of log-likelihood ratios (Chernoff 1952, theorem 1), taken at *t* = ½ rather than at its minimum over *t*, so it is slightly looser than the best bound of its kind. By the union bound over the wrong distributions, the application asks for the smallest *N* with

$$
\sum_{q} \Big( \sum_b \sqrt{p_b\, q_b} \Big)^{N} \le 0.05 .
\tag{2}
$$

The bound is valid at every *N*, with no large-sample approximation, but it is an upper limit on the chance of a wrong decision, not that chance itself. It assumes only that detections are independent, that the model's bin probabilities are exact, and that each wrong option is a complete distribution; it needs no minimum number of events per bin. Because the left-hand side falls as *N* grows, the 95% holds at every larger number too. The price is that the bound is conservative: across the double-slit page's settings it asks for 28 to 74 detections, where fewer would usually do. Tests compare it with exact multinomial sums (section 7).

### 4.3 Each experiment checks its numbers by simulation

Every random outcome in Quantica comes from a seeded generator, and the seed is part of the page's address, so a shared link replays the same run and a test can draw thousands of reproducible samples. Each experiment uses this to check its decision numbers. On the Stern–Gerlach page, the tests require the exact chance of equation (1) to be at least 95% at each required number and at every number up to three times it, and require 1000 seeded samples to agree with that chance to within four standard errors.

That page also sets a minimum. Some wrong options are ruled out by where the atoms land, not by how many go up: a continuous smear, the classical expectation, is refuted when atoms arrive in only two spots, and equation (1) alone could then ask for a single atom. The page asks for at least 20: under a classical smear, the chance that 20 atoms all land in the two spot regions is 0.28²⁰ ≈ 9 × 10⁻¹² (the caption of table 1 defines both). Table 1 gives the result.

**Table 1.** Atoms that decide each Stern–Gerlach prediction. "Rule" is the number from equation (1), or 1 where the wrong options are ruled out by position or the correct option is a certainty. The last column is the exact chance, under the quantum model, that the required number of atoms decides correctly: from equation (1), or, in the first row, the chance that all 20 land in the two spot regions with both occupied. Where the correct option is a certainty, the model never produces a misleading sample, so the chance is 100%. Spot regions: on the simulated screen, positions along the field are measured in units of the full deflection; the spots are centred at ±1 with a standard deviation of 0.07, the beam's width, and the regions, within 0.28 (four standard deviations) of the centres, are fixed in advance from the model. Smear: a classical moment pointing in a random direction has a component along the field that is uniform between −1 and 1, so the smear is uniform on [−1, 1], blurred by the same spread; each of its atoms lands in the regions with probability 0.28. So 0.28²⁰ is the chance that a smear imitates two spots.

| Prediction | Correct option | Wrong options with a probability | Rule | Required | Correct |
| --- | --- | --- | --- | --- | --- |
| One magnet: what builds up? | Two spots (half up) | None (a smear or a middle spot) | 1 | 20 | 99.87% |
| Two magnets along the same axis | All up | Half up, three quarters up | 1 | 20 | 100% |
| Second magnet at 90° | Half up | All up | 13 | 20 | 97.9% |
| Magnets along *z*, then *x*, then *z* | Half up | All up, three quarters up | 49 | 49 | 95.7% |
| Second magnet at 60° | Three quarters up | Half up | 41 | 41 | 96.7% |
| Second magnet at 180° | All down | All up, half up | 1 | 20 | 100% |

On the double-slit page, every pattern prediction waits for at least 100 detections, so that the stripes, or their absence, are plain to see in a histogram of 100 bins; equation (2) asks for fewer at every setting, so the page takes the larger number, 100. At 100 detections, the worst of all 512 settings of the page's sliders (50 to 800 eV, 150 to 600 nm, both patterns) decided correctly in 99.7% of 1000 seeded samples, and the tests require at least 95% both at the page's number and at the bound's own.

Both rules replaced earlier ones, and the history shows why the exact statement of each rule's conditions matters. Until version 1.1.0, equation (1) was a normal approximation, the *N* at which two 95% intervals stop overlapping. Near a probability of 0 or 1 it overstated its power: for 0.5 against a certainty it asked for 4 events, which decide correctly only 11 times in 16 (69%); the 20-atom minimum hid this on the page. The double slit used a χ² test, whose approximations assume large expected counts: Cochran (1952, section 7) found that when all expectations are small and the degrees of freedom many (more than about 60), the statistic's variance departs from that of χ², and the normal approximation based on χ² fails. With 99 degrees of freedom, the double slit was in that case: at the numbers the rule named, 92 to 100 of the 100 bins expected fewer than 5 detections, and 50 to 68 fewer than 1, at the two settings we examined. Its seeded checks had already shown a shortfall, patched with a margin, but with 1000 samples per setting, even with the margin, as few as 91.6% of samples rejected the wrong pattern (at 800 eV and 240 nm), and at five settings examined the test rejected the true pattern in 10 to 19% of samples instead of 5%. Simulation checks catch such failures only if they are run with enough samples to resolve the target. The earlier checks used 40 to 200, giving a standard error of 3.4 to 1.5 percentage points near 95%, too coarse to separate 91.6% from 95%; 1000 samples give 0.7.

### 4.4 Model values wait for the evidence

A model value shown beside the sample can answer a prediction as surely as the explanation can: the model probability of 0.75 for a magnet at 60°, an expected interference curve, or a model Bell score. On the four pages that show a simulated sample, such a value stays hidden while a prediction it bears on is open at the student's level, and a note says that it will appear once the evidence decides. Each page's tests check that the value is hidden before and shown after. The *Mathematics* section is treated as reference and stays open; its heading asks students to read it after the run.

### 4.5 What the rule is designed to do

The rule is designed to make one idea visible: a short run does not decide a statistical question, and how many events are needed depends on how close the alternatives are. The 60° magnet needs 41 atoms and the 180° magnet only the minimum of 20, whatever the student predicts. The rule also stops the software from judging a prediction on an unlucky short run. It has costs: some predictions take longer to resolve, and the card cannot stop a student from reading a pattern into an undecided sample on the screen.

Teachers can use the same reasoning without the software. Equation (1) can be summed in a spreadsheet to answer a question that arises whenever students count random binary outcomes, as with single photons passing a polariser: how many are enough to tell my prediction from the alternative? The familiar estimate from non-overlapping 95% intervals is a useful first guess, but it falls short when either probability is near 0 or 1.

## 5 Every result says what kind it is

Quantica labels every result as one of four kinds (table 2). The label sits at the top of the *Experiment* section, for example "Kind of result: **Simulated sample**. Random outcomes drawn from a model, not measurements", and is translated like every other text. One test fails if any page lacks a label; another fails if the label is not inside the *Experiment* section.

**Table 2.** The four kinds of result, with the explanation each label carries and an example.

| Kind | Explanation on the label | Example |
| --- | --- | --- |
| Published measurement | A real laboratory result, with its source and uncertainty | Millikan's stopping voltages for sodium |
| Exact model | An exact prediction under ideal assumptions | Energies of a particle in a box |
| Numerical model | An approximate solution, with its method and limitations | Wave-packet evolution by the Crank–Nicolson method |
| Simulated sample | Random outcomes drawn from a model, not measurements | Detections on the double-slit screen |

Four experiments show an exact model, two a numerical model and four a simulated sample. Three pages place published measurements beside their model, each in a panel with its own label: Millikan's photoelectric measurements (Millikan 1916), Davisson and Germer's electron diffraction (Davisson and Germer 1927) and the C₆₀ interference of Arndt and colleagues (Arndt et al. 1999), and the loophole-free Bell test of Hensen and colleagues (Hensen et al. 2015). A student therefore sees the label change within a page, from *simulated sample* to *published measurement*, at the point where the argument moves from what the model predicts to what a laboratory found.

The *published measurement* label is the easiest to misuse, so the project's validation policy sets three conditions for it. Every value names the page of the original it was read from. Every value is checked by a test that reproduces something the paper printed: Millikan's nine slopes reproduce his printed mean, and each of Davisson and Germer's sixteen tabulated beams reproduces its printed *V*^½ sin θ to within 0.01. And the policy says how far each value can be trusted: Millikan's sodium points, printed only as a graph, are marked as read from a scan to about ±0.01 V. The same care limits the comparison itself. Millikan's potentials include the contact potential with his collector, so the page compares only the slope of his line, *h*/*e*, with the model, not its offset.

The labels are designed to keep in view that a model's output, however realistic, is not evidence for the model, at the moment the student meets each result rather than in a separate lesson.

## 6 Every statement about meaning says what kind it is

Each experiment page ends with a *Meaning* section in which every statement is marked as one of four kinds, grouped under headings that name and explain the kind (table 3). A section on what the model assumes follows.

**Table 3.** The four kinds of statement, with the explanation on the page, and their numbers across the ten experiments.

| Kind | Explanation on the page | Statements |
| --- | --- | --- |
| Observation | What the experiment shows, or what was measured in a real laboratory | 22 |
| Prediction | What the mathematical model calculates | 13 |
| Postulate | An assumption of the theory, not derived from it | 16 |
| Interpretation | A view of what is really happening, which the experiment does not settle | 10 |

The Bell test page (figure 3) shows how the kinds divide one argument. Two observations: in the simulation, entangled pairs reach a score |*S*| near 2.8 while the hidden-variable model stays at or below 2; and Hensen and colleagues measured *S* = 2.42 ± 0.20 from 245 trials with electron spins 1.3 km apart. Two predictions: quantum mechanics gives *E*(*a*, *b*) = −cos(*a* − *b*) for the singlet state, so |*S*| up to 2√2, while any local model gives |*S*| ≤ 2. In a local model, each side's result depends only on its own setting and on variables shared at the source, and the settings are chosen independently of those variables. Clauser *et al* (1969, inequality (1a)) derived the bound, in an equivalent form, for results determined by those variables; random local results obey it too (Brunner *et al* 2014, section I.A). One postulate: two particles can share a state that is not a pair of single-particle states, and the Born rule gives the probabilities of their joint outcomes. And one interpretation, which names three positions (giving up the idea that results exist before they are measured, pilot-wave theory's instantaneous influence, and questioning the free choice of settings). It says that the first two keep the predictions of quantum mechanics, so they agree on every probability on the page and neither lets the correlations carry a message; models that question free choice go beyond quantum mechanics and need not agree.

[Figure 3 about here.]

**Figure 3.** The Meaning section of Quantica's Bell test page, with its statements grouped as observations, predictions, a postulate and an interpretation. Screenshot of the archived version (Prasetyo 2026b), English interface.

Every experiment has exactly one interpretation statement, and each sets out at least two answers to an open question. Eight of the ten then say that the views they name make the same predictions, as on the double-slit page: "Whether each electron goes through both slits, follows one path guided by a wave, or has no path at all until it is detected is a question of interpretation. Interpretations that reproduce the predictions of quantum mechanics, as these three do, predict the same pattern." Each such claim covers only the views its statement names. This pattern is designed to show that the open question is real, so that no interpretation is taught as fact, and that it does not touch the predictions the student has just tested. It is the author's practice, not a rule the tests enforce.

A test checks every Meaning section for four things: every statement has one of the four kinds; there is at least one observation and one prediction; no interpretation contains words that present it as settled fact ("proves", "proven", "settled", "definitely", "certainly", "really is"); and every observation names its source, the simulation or a real experiment. The last two checks are word lists and catch only direct slips. What the tests guarantee is the structure; whether each statement is honest about its kind still depends on the author and on review.

## 7 How the rules are tested

The application's physics lives in a framework-free engine, which a test keeps separate from the interface. Its tests check exact limits, numerical methods against exact solutions (the Crank–Nicolson solver reproduces the spreading free Gaussian and converges at second order), conservation of the norm to 10⁻¹⁰, Born-rule frequencies with fixed seeds, the decision rules of section 4 against exact binomial and multinomial sums, and each published value against its source. Beside them, tests check the teaching rules: the page layout, each statistical decision number by simulation, the result labels, the Meaning sections, and that a topic is listed as covered only if a prediction lets students test it. In the archived version, 708 tests run on every proposed change, 204 of them on the engine, together with browser tests that include automated accessibility checks and an audit of every page in Indonesian and Japanese.

Passing tests show that the code agrees with the specified equations, limits and published values. They do not show that the models are the right ones, and they are not expert review: they were written with the code, by its author.

## 8 Limitations and planned evaluation

The main limitation is that no student has yet been studied using the application, so nothing here is evidence of learning. The rationale for each rule is the designer's own. Prediction before running is asked for but not enforced. The Meaning checks cannot judge whether a statement is honest about its kind. And the sister applications apply the rules unevenly: Physica, whose experiments are mostly deterministic, has the prediction cycle but neither result labels nor the four kinds of Meaning statement.

The planned study is a comparison between classes that use Quantica and classes that meet the same experiments through another simulation without the enforced cycle, or through a teacher's demonstration, with classes rather than students assigned to each condition. The Quantum Mechanics Conceptual Survey would compare groups after the experiments; its authors validated it mainly in sophomore modern physics courses and recommend it as a post-test only, so its fit to first-year students would be checked first (McKagan, Perkins and Wieman 2010). Items aimed at each rule would ask: after a statistical experiment, what does one short run of a few events show? Is a simulated pattern evidence for the model that produced it? Can students sort statements from an unfamiliar experiment into the four kinds? And how often do students run an experiment before predicting, which would be observed, since the application records nothing? Analysis would be by assigned class, including students who skip predicting, with predictions written on paper before each run. The three languages allow the study to run in Indonesian and Japanese classrooms as well as English-speaking ones. Each setting would need its own ethical approval, and all data would be gathered outside the application.

## 9 Conclusion

Three rules, none tied to quantum physics alone, can be adopted by any developer of simulations. Let a prediction about random outcomes declare how many events decide it, and say until then that the sample is too small. Label every result as a measurement, an exact model, a numerical model or a simulated sample. And mark every statement about meaning as an observation, a prediction, a postulate or an interpretation. Each rule costs little to state but is easily lost as software grows; written as automated tests beside the tests of the physics, each is checked on every change. Whether the rules help students is not yet known, and the classroom study in section 8 is the next step.

## Acknowledgements

The author declares no conflicts of interest. This work received no funding.

**AI disclosure.** During the development of the application and the preparation of this manuscript, the author used ChatGPT (OpenAI) to brainstorm and design the first draft of the applications, and Claude Code (Anthropic), an AI coding assistant, to support writing and testing the application's code, drafting the text, making the figures, and locating and checking the cited literature. Commits made with its help are marked as such in the version history: 47 of the 91 commits in the archived version of Quantica. Neither tool is an author. The author reviewed, validated and critically assessed all AI-assisted outputs, verified every cited source against the original, and take full responsibility for the content of the manuscript.

## Data availability statement

No data about students were collected. The software, with its tests and the scripts that made the figures, is openly available under the MIT licence in the archived versions cited (Prasetyo 2026a, 2026b, 2026c).

## Ethical statement

This work reports no research with human participants, so no ethical approval was required.

## References

- Arndt M, Nairz O, Vos-Andreae J, Keller C, van der Zouw G and Zeilinger A 1999 Wave–particle duality of C60 molecules *Nature* **401** 680–2 https://doi.org/10.1038/44348
- Ayene M, Kriek J and Damtie B 2011 Wave-particle duality and uncertainty principle: phenomenographic categories of description of tertiary physics students' depictions *Phys. Rev. ST Phys. Educ. Res.* **7** 020113 https://doi.org/10.1103/PhysRevSTPER.7.020113
- Bach R, Pope D, Liou S-H and Batelaan H 2013 Controlled double-slit electron diffraction *New J. Phys.* **15** 033018 https://doi.org/10.1088/1367-2630/15/3/033018
- Baily C and Finkelstein N D 2010 Teaching and understanding of quantum interpretations in modern physics courses *Phys. Rev. ST Phys. Educ. Res.* **6** 010101 https://doi.org/10.1103/PhysRevSTPER.6.010101
- Baily C and Finkelstein N D 2015 Teaching quantum interpretations: revisiting the goals and practices of introductory quantum physics courses *Phys. Rev. ST Phys. Educ. Res.* **11** 020124 https://doi.org/10.1103/PhysRevSTPER.11.020124
- Brunner N, Cavalcanti D, Pironio S, Scarani V and Wehner S 2014 Bell nonlocality *Rev. Mod. Phys.* **86** 419–78 https://doi.org/10.1103/RevModPhys.86.419
- Chernoff H 1952 A measure of asymptotic efficiency for tests of a hypothesis based on the sum of observations *Ann. Math. Stat.* **23** 493–507 https://doi.org/10.1214/aoms/1177729330
- Clauser J F, Horne M A, Shimony A and Holt R A 1969 Proposed experiment to test local hidden-variable theories *Phys. Rev. Lett.* **23** 880–4 https://doi.org/10.1103/PhysRevLett.23.880
- Cochran W G 1952 The χ² test of goodness of fit *Ann. Math. Stat.* **23** 315–45 https://doi.org/10.1214/aoms/1177729380
- Crouch C H, Fagen A P, Callan J P and Mazur E 2004 Classroom demonstrations: learning tools or entertainment? *Am. J. Phys.* **72** 835–8 https://doi.org/10.1119/1.1707018
- Davisson C and Germer L H 1927 Diffraction of electrons by a crystal of nickel *Phys. Rev.* **30** 705–40 https://doi.org/10.1103/PhysRev.30.705
- Hensen B *et al* 2015 Loophole-free Bell inequality violation using electron spins separated by 1.3 kilometres *Nature* **526** 682–6 https://doi.org/10.1038/nature15759
- Hoeffding W 1963 Probability inequalities for sums of bounded random variables *J. Am. Stat. Assoc.* **58** 13–30 https://doi.org/10.1080/01621459.1963.10500830
- Kearney M 2004 Classroom use of multimedia-supported predict–observe–explain tasks in a social constructivist learning environment *Res. Sci. Educ.* **34** 427–53 https://doi.org/10.1007/s11165-004-8795-y
- Kearney M, Treagust D F, Yeo S and Zadnik M G 2001 Student and teacher perceptions of the use of multimedia supported predict–observe–explain tasks to probe understanding *Res. Sci. Educ.* **31** 589–615 https://doi.org/10.1023/A:1013106209449
- Kohnle A, Bozhinova I, Browne D, Everitt M, Fomins A, Kok P, Kulaitis G, Prokopas M, Raine D and Swinbank E 2014 A new introductory quantum mechanics curriculum *Eur. J. Phys.* **35** 015001 https://doi.org/10.1088/0143-0807/35/1/015001
- Kohnle A, Baily C, Campbell A, Korolkova N and Paetkau M J 2015 Enhancing student learning of two-level quantum systems with interactive simulations *Am. J. Phys.* **83** 560–6 https://doi.org/10.1119/1.4913786
- Kohnle A and Rizzoli A 2017 Interactive simulations for quantum key distribution *Eur. J. Phys.* **38** 035403 https://doi.org/10.1088/1361-6404/aa62c8
- Krijtenburg-Lewerissa K, Pol H J, Brinkman A and van Joolingen W R 2017 Insights into teaching quantum mechanics in secondary and lower undergraduate education *Phys. Rev. Phys. Educ. Res.* **13** 010109 https://doi.org/10.1103/PhysRevPhysEducRes.13.010109
- McKagan S B, Perkins K K, Dubson M, Malley C, Reid S, LeMaster R and Wieman C E 2008 Developing and researching PhET simulations for teaching quantum mechanics *Am. J. Phys.* **76** 406–17 https://doi.org/10.1119/1.2885199
- McKagan S B, Perkins K K and Wieman C E 2010 Design and validation of the Quantum Mechanics Conceptual Survey *Phys. Rev. ST Phys. Educ. Res.* **6** 020121 https://doi.org/10.1103/PhysRevSTPER.6.020121
- Millikan R A 1916 A direct photoelectric determination of Planck's "h" *Phys. Rev.* **7** 355–88 https://doi.org/10.1103/PhysRev.7.355
- Prasetyo B 2026a *Physica: interactive experiments on space, time and motion* version 1.0.0, software (MIT licence), Zenodo https://doi.org/10.5281/zenodo.25476280 (the extended account of the three applications is the file `docs/research/FAMILY_PAPER_DRAFT.md`)
- Prasetyo B 2026b *Quantica: interactive experiments on the foundations of quantum physics* version 1.3.0, software (MIT licence), Zenodo https://doi.org/10.5281/zenodo.25512844
- Prasetyo B 2026c *Glass Qubit: a 1-, 2- and 3-qubit quantum computing lab* version 1.1.0, software (MIT licence), Zenodo https://doi.org/10.5281/zenodo.25476327
- Prasetyo B 2026d Sister apps: Physica, Quantica and Glass Qubit, design document `docs/product/FAMILY.md` in Prasetyo (2026a) https://doi.org/10.5281/zenodo.25476280
- Singh C and Marshman E 2015 Review of student difficulties in upper-level quantum mechanics *Phys. Rev. ST Phys. Educ. Res.* **11** 020117 https://doi.org/10.1103/PhysRevSTPER.11.020117
- Sokoloff D R and Thornton R K 1997 Using interactive lecture demonstrations to create an active learning environment *Phys. Teach.* **35** 340–7 https://doi.org/10.1119/1.2344715
- Styer D F 1996 Common misconceptions regarding quantum mechanics *Am. J. Phys.* **64** 31–4 https://doi.org/10.1119/1.18288
- Tonomura A, Endo J, Matsuda T, Kawasaki T and Ezawa H 1989 Demonstration of single-electron buildup of an interference pattern *Am. J. Phys.* **57** 117–20 https://doi.org/10.1119/1.16104
- White R and Gunstone R 1992 *Probing Understanding* (first published 1992; Routledge edition 2014) https://doi.org/10.4324/9780203761342
- Wieman C E, Adams W K and Perkins K K 2008 PhET: simulations that enhance learning *Science* **322** 682–3 https://doi.org/10.1126/science.1161948
- Wieman C E, Perkins K K and Adams W K 2008 Oersted Medal Lecture 2007: interactive simulations for teaching physics: what works, what doesn't, and why *Am. J. Phys.* **76** 393–9 https://doi.org/10.1119/1.2815365
