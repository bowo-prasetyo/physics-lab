# Paper outline: design principles of the Physica, Quantica and Glass Qubit family

> Status: **draft outline**, December 2026. It plans a design paper about the three sister apps. It reports no learning outcomes and claims none (house rule: *claim nothing unmeasured*). Decided: one family paper, not a paper per app.

This is a design paper: it describes and justifies the apps and reports no learning outcomes. Decided venue: the *European Journal of Physics*, whose papers are typically no more than 4,000 words. The journal version, [EJP_MANUSCRIPT.md](EJP_MANUSCRIPT.md), focuses on Quantica's three rules (Sections 4.2 to 4.4); [the full draft](FAMILY_PAPER_DRAFT.md) stays as the extended account. [EJP_SUBMISSION.md](EJP_SUBMISSION.md) lists the journal's requirements and what is left for the author.

**Working title:** Predict before you see: design principles for a family of open, trilingual physics learning apps, from space and time to quantum measurement

**Draft abstract (about 180 words).** We describe three free, browser-based learning apps that share one set of design principles. Physica covers space, time and motion, from pendulum clocks to relativity and cosmology (15 experiments). Quantica covers the foundations of quantum physics, from the photoelectric effect to the Bell test (10 experiments built). Glass Qubit teaches how a quantum computer works with one to three qubits. In every experiment the learner is asked to commit to a prediction, and its explanation stays locked until a run has tested it. For random quantum outcomes, each prediction declares how many events decide it, so one lucky run cannot settle it. In Quantica, every result is labelled as a published measurement, an exact model, a numerical model or a simulated sample, and interpretive claims are marked as observation, prediction, postulate or interpretation. These rules are enforced by automated tests, alongside tests that validate the physics against exact solutions. All three apps run in English, Indonesian and Japanese, without accounts or tracking. We report the design and its verification, not learning gains, and outline the classroom study that would test them.

Counts in this outline (experiments, lessons, test files) are as they were in December 2026; the code is the source for today's numbers.

## 1 Introduction

The introduction argues that simulations make it easy to watch without predicting, and to mistake a model for a measurement. These apps are built so that neither happens by accident. Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#1-introduction); the notes below were its plan.

1. **The problem.** Interactive simulations are widely used in physics teaching. Learners can run them without first committing to an expectation, and many do not show whether a result is data or a model.
2. **Why it matters more in quantum physics.** Outcomes are random, so a single run can look like a confirmation or a refutation. Interpretations are contested, so a simulation's narration can teach an interpretation as fact.
3. **What we did.** We built three apps with one shared cycle (phenomenon, predict, experiment, mathematics, meaning) and wrote the cycle's rules as automated tests.
4. **Contributions.**
    - A predict-first cycle that the software enforces: explanations unlock only after the run that tests them.
    - Statistical decision rules for predictions about random outcomes.
    - Labels for the kind of each result and the kind of each interpretive statement.
    - Teaching rules written as automated tests, beside physics validated against exact solutions and published data.
    - Complete delivery in three languages (English, Indonesian, Japanese), with no accounts or tracking.
5. **What this paper does not claim.** It reports no learning gains; Section 7 sets out the study that would test them.

## 2 Related work

The closest neighbours each share one feature with this family, but none enforces prediction, labels result kinds and decides statistical predictions together. Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#2-related-work), with a reference list checked against Crossref; the table below was its plan. The detailed comparison with QuVis is drafted there too.

| Work | Overlaps with | How this family differs |
| --- | --- | --- |
| PhET Interactive Simulations (University of Colorado Boulder) | Physica: mechanics, orbits | PhET leaves predicting to the teacher; here the page requires it and gates the explanation |
| QuVis (University of St Andrews) | Quantica: same quantum topics | Closest overlap. Compare their guided questions with prediction gating, statistical rules and Meaning labels |
| Quirk; IBM Quantum Composer | Glass Qubit | Built for building circuits, not for a beginner's guided path with prediction before each run |
| Predict–observe–explain (White and Gunstone; computer-based tasks by Kearney and colleagues) | The cycle itself | Theoretical basis; this paper implements and enforces it in software |
| Interactive lecture demonstrations (Sokoloff and Thornton) | Prediction before a demonstration | Same idea delivered in class; here delivered by the page itself |
| Concept inventories: Force Concept Inventory, Relativity Concept Inventory, Quantum Mechanics Conceptual Survey | Evaluation | Not a competitor: the instruments proposed for the study in Section 7 |

Also to cite: research on quantum misconceptions (for example, uncertainty seen as instrument clumsiness, which Quantica's roadmap targets) and on simulations in physics teaching generally.

## 3 The three apps

The three apps share an audience and a method but follow separate subjects, each along one thread. They share no code. All are aimed at high-school and first-year university learners, self-learners and their teachers. See [the family document](../product/FAMILY.md). Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#3-the-three-apps), with Table 2 and the running example.

| | Physica | Quantica | Glass Qubit |
| --- | --- | --- | --- |
| Thread | Space, time and motion | From the failures of classical physics to the quantum description | How a quantum computer works |
| Content | 15 experiments in 6 modules: space, time, motion, special relativity, general relativity, cosmology | 10 of 11 planned experiments in 8 modules, from the photoelectric effect to the Bell test | 25 lessons with 1, 2 and 3 qubits, up to noise and three algorithms |
| Kind of evidence | Mostly deterministic runs, compared with published measurements | Mostly statistical: single events build distributions; seeded, replayable runs | Each lesson's result checked against the simulator |
| Depth | Beginner, Intermediate, Advanced add mathematics to the same experiment | As Physica | Advanced views appear later in the lessons |
| Around the experiments | Learning path with practice, teacher guide, assessment pilot | Not yet | Prediction tally |
| Built with | Vue 3, TypeScript, Vite | Vue 3, TypeScript, Vite | Plain JavaScript modules, no build step |

**Figure 1 (planned):** one screenshot per app of the same moment: a prediction card before the run, and the same card after the run, with the explanation unlocked.

Use one experiment as a running example through Sections 3 and 4. The Stern–Gerlach or Bell test page suits this best, because it shows all four design features at once.

## 4 Design principles

This is the core of the paper: four principles, each stated, justified from the literature and shown in code. Give each about 800 words, with one figure or listing.

### 4.1 Predict, then evidence

Every experiment page has the same five parts: phenomenon, predict, experiment, mathematics, meaning. The learner commits to a prediction on a shared prediction card. That prediction's explanation stays locked until a run has tested it. Each level (Beginner, Intermediate, Advanced) adds predictions; none removes a topic.

- **Justify with:** predict–observe–explain and interactive lecture demonstrations (Section 2).
- **Show:** the gating rule, and the layout test that checks every page has the same sections in the same order.
- Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#41-predict-then-evidence).

### 4.2 Statistical evidence decides statistical predictions

This is the most original contribution, so give it the most space. Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#42-statistical-evidence-decides-statistical-predictions). A prediction about random outcomes is judged only after enough events that the sample decides it correctly in at least 95% of samples, at that number and every larger one. Until then, the card says the sample is still too small. For two outcome probabilities, Quantica computes that number exactly from the binomial distribution (`eventsToDecide` in its `src/physics/statistics.ts`, from version 1.1.0); for whole distributions, from a proven bound on the chance that a sample is more likely under a wrong distribution (`eventsToDecideDistributions`). The interval rule and the χ² rule used until version 1.0.0 did not deliver the 95% they claimed; Section 4.2 records why.

- **Worked example for the paper:** telling 50% from 100% takes 13 events; telling 50% from 75% takes 49. The number of events depends on how close the wrong answers are.
- **Also discuss:** runs are seeded, so a learner can share and replay the exact sample. And why this rule matters for teaching: it shows learners that a single run decides nothing.

### 4.3 Saying what kind of result it is

Every Quantica view says which of four kinds its result is: published measurement, exact model, numerical model or simulated sample. A simulation is never presented as a measurement. Where real data exist, the page shows it with its source and uncertainty. Examples are Millikan's photoelectric measurements, and the Davisson–Germer and C₆₀ interference data on the double-slit page. Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#43-saying-what-kind-of-result-it-is).

### 4.4 Four kinds of Meaning

Every statement in a Quantica *Meaning* section is labelled observation, prediction, postulate or interpretation. A test checks that each section has at least one observation and one prediction. No interpretation may be written as settled fact. Physica's simpler form separates evidence, theory and interpretation. Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#44-four-kinds-of-meaning).

- **Justify with:** students' difficulty separating quantum formalism from interpretation.
- **Show:** the Bell test page's Meaning section (Figure 4, planned).

## 5 Verification

Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#5-verification); the notes below were its plan.

Two kinds of automated test run on every change. One checks the physics; the other checks that the teaching rules are followed. Physica has 96 test files, Quantica 86 and Glass Qubit 20. Report the number of test cases from a run at submission time.

| Layer | What a test checks | Example |
| --- | --- | --- |
| Input domain | A model rejects inputs outside its stated range instead of returning a plausible-looking number | Policy in both scientific validation documents |
| Exact limits | Special cases with known answers | Zero speed, weak field, circular orbit, matter-only expansion |
| Independent benchmarks | Agreement with textbook values or a separate numerical method | Numerical orbits against exact solutions |
| Conservation | Invariants hold across inputs | Momentum and energy; the spacetime interval |
| Published data | Each empirical value has a recorded source and uncertainty | Millikan's stopping voltages; work functions |
| Teaching rules | The design principles of Section 4 hold on every page | Page layout; coverage claims tied to predictions; Meaning labels |
| Language | No English is left in any page in Indonesian or Japanese, accessible labels included | Static and runtime localisation audits |

**Point to make:** most educational software tests its code. These apps also test their teaching claims. For example, a topic counts as covered only if an experiment lets learners predict and see evidence for it.

**Limit to state:** passing tests show agreement with specified equations and benchmarks. They are not expert review, as [the scientific validation policy](../product/SCIENTIFIC_VALIDATION.md) says. Expert review of the physics could be reported here if it is done before submission.

## 6 Languages, privacy and access

This is a short section, about 600 words. It covers the choices that make the apps usable in schools outside the English-speaking world. Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#6-languages-privacy-and-access); the notes below were its plan.

- **Three complete languages.** Every word a learner reads or hears is in English, Bahasa Indonesia and Japanese, including accessible labels. Every page has its own address in each language.
- **Formulas hold symbols, not words.** A formula reads the same in every language; the translated text beside it defines each symbol. This is a small, reusable rule worth stating for other multilingual projects.
- **Numbers follow the language, links and maths do not.** Text a learner reads uses the language's number format. Share links and TeX keep plain English digits, so a link works in any language.
- **Glossaries.** Indonesian and Japanese term glossaries fix the physics vocabulary.
- **Privacy.** No accounts, tracking or analytics; nothing about a learner leaves the browser. Progress is session-only unless the learner opts in, with a visible "Forget progress on this device" control. Why it matters: schools can use the apps without data-protection paperwork, which also limits what any study can collect.
- **Access.** Free, no installation, static pages. Usable by keyboard, with screen-reader text for visual results and WCAG AA contrast.

## 7 Limitations and planned evaluation

The main limitation is that no learner has yet been studied using any of the apps, so the paper makes no claim about learning. State this in the abstract, here and in the conclusion. Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#7-limitations-and-planned-evaluation); the notes below were its plan.

**Limitations to state**

- **No learner data.** Physica's in-app [assessment pilot](../product/ASSESSMENT_PILOT_PLAN.md) is ready but has not run.
- **The author is also the designer.** The design rationale is not independent review.
- **Tests check agreement, not truth.** They show agreement with specified models, not expert endorsement.
- **Uneven scope.** Only Quantica labels each result's kind; Physica and Glass Qubit do not yet. Glass Qubit also uses a different codebase and has no Meaning section. Quantica's hydrogen atom experiment is still planned.

**Planned study** (describe it, without results)

1. **Design.** Pre-test and post-test with a comparison class, for example the same lesson taught with PhET or a standard demonstration.
2. **Instruments.** Established instruments rather than new items: Force Concept Inventory items for Force Lab, the Relativity Concept Inventory for length contraction, the Quantum Mechanics Conceptual Survey for Quantica (its authors recommend it as a post-test only). Force Concept Inventory items are compared between groups, since its authors advise against weighting individual items. Physica's pilot uses five new items per session; keep them only as a secondary measure.
3. **Setting.** Indonesian and Japanese classrooms as well as English-speaking ones, which the three languages make possible.
4. **Specific question for 4.2.** Do learners who must wait for enough events judge random results differently? Could be tested with an item on what one run shows.
5. **Specific questions for 4.3 and 4.4.** Do learners notice the result labels? Can they sort statements from an unfamiliar experiment into the four kinds?
6. **Ethics and privacy.** School or ethics approval; only aggregate data, as the pilot already exports.

## 8 Conclusion, figures and open questions

The conclusion restates the four principles as rules other developers can adopt. It names the classroom study as the next step, and claims nothing about learning. Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#8-conclusion), with the planned figures.

## 9 Declarations

The statements journals ask for: software availability (repositories, licence, live sites, archived versions), data availability, ethics, use of AI tools, conflicts of interest and funding, and acknowledgements. Drafted in [the paper draft](FAMILY_PAPER_DRAFT.md#9-declarations), with bracketed items left for the author. All sections are now drafted.

**Figures and tables**

| Item | Content | Section |
| --- | --- | --- |
| Table 1 | The closest neighbours, and how this family differs | 2 |
| Table 2 | The three apps compared | 3 |
| Figure 1 | One prediction in each app, in three stages: predicting, waiting for the evidence, and after it | 3 |
| Figure 2 | The parts of an experiment page in order, with the point where the explanation unlocks marked | 4.1 |
| Figure 3 | Number of events needed against the gap between right and wrong probabilities, with the 13 and 49 examples marked | 4.2 |
| Figure 4 | The Bell test page's Meaning section with its four labels | 4.4 |
| Table 3 | Atoms that decide each Stern–Gerlach prediction | 4.2 |
| Table 4 | The four kinds of result and their labels | 4.3 |
| Table 5 | The four kinds of Meaning statement, with their numbers | 4.4 |
| Table 6 | Automated tests by app | 5 |
| Table 7 | Layers of physics testing | 5 |

**Open questions for the author**

- [x] One family paper, or a paper per app? Decided: one family paper. Sections 4.2 to 4.4 remain its main contribution.
- [x] Glass Qubit marked a prediction and showed the lesson's result as soon as the learner predicted, before the evidence. Decided: brought into line with principle 3 ([quantum-lab#47](https://github.com/bowo-prasetyo/quantum-lab/pull/47)); Section 4.1 describes the new order.
- [x] Which venue: *Physics Education*, *European Journal of Physics*, or a conference first? Decided: the *European Journal of Physics*, online submission with no presentation, as a focused paper of about 4,000 words on Quantica's three rules ([EJP_MANUSCRIPT.md](EJP_MANUSCRIPT.md)). *Physics Education* is the fallback.
- [ ] Who will do an independent expert review of the physics before submission?
- [x] Peer review of the EJP manuscript: the exact rule took only the correct option as true, the Bell scores still used a normal approximation, two statements on the Bell test page were wrong, and simulated and measured observations shared a heading. Fixed in Quantica 1.5.0 ([quantum-mechanics#46](https://github.com/bowo-prasetyo/quantum-mechanics/pull/46), archived on 22 December 2026, https://doi.org/10.5281/zenodo.25519977), which both papers now cite with 51 of its 99 commits made with the AI assistant and 714 tests.
- [ ] Archive a Physica version that holds the current family paper draft. The EJP manuscript cites the extended account from Physica 1.0.0, whose copy still makes the claims the review corrected.
- [x] The reviewer's fourth round: the prediction card compared the learner's choice with the model's answer but called it "the evidence", though up to 5% of samples of the declared size favour a wrong option; the card now compares with "the answer" and, after a random sample, says that samples of that size point to it at least 19 times in 20 ([quantum-mechanics#44](https://github.com/bowo-prasetyo/quantum-mechanics/pull/44), released and archived as Quantica 1.4.0 on 22 December 2026, https://doi.org/10.5281/zenodo.25516610, which the paper now cites, with 49 of its 95 commits made with the AI assistant and Figure 1's Quantica panel retaken from it). The paper says that the number of events alone governs the lock, why Hoeffding's limit needs no sum over options, that equation (2) rests on the union bound, that the double slit's floor of 100 overrides it, why the earlier checks missed the χ² failures, which model each Stern–Gerlach chance is under, where the multinomial checks are, and how the planned study handles students who skip predicting.
- [x] The reviewer's third round: the interpretation statements claimed agreement among all interpretations, though questioning the free choice of settings leads beyond quantum mechanics and "standard" was undefined; each claim now covers only the views it names ([quantum-mechanics#42](https://github.com/bowo-prasetyo/quantum-mechanics/pull/42), released and archived as Quantica 1.3.0 on 22 December 2026, https://doi.org/10.5281/zenodo.25512844, which the paper now cites with 47 of its 91 commits made with the AI assistant and the Bell test figure retaken from it). The abstract's missing full stop and long sentence are fixed, and Section 4.2 says that the bound is an upper limit valid at every N, not the exact chance of a wrong decision.
- [x] The reviewer's second round: the Bell bound now states its assumptions (locality and settings chosen independently of the hidden variables, citing Clauser et al. 1969 and Brunner et al. 2014, section I.A, checked against its arXiv full text), the Stern–Gerlach minimum defines its spot regions and smear (Table 1 now gives 99.87% for the first row), and the AI disclosure no longer speaks of a co-author line. The app's wording followed in [quantum-mechanics#40](https://github.com/bowo-prasetyo/quantum-mechanics/pull/40), released and archived as Quantica 1.2.0 on 22 December 2026 (https://doi.org/10.5281/zenodo.25509449), which the paper now cites, with its test counts (708, 204 on the engine), its commits made with the AI assistant (45 of 87) and the Bell test figure retaken from it.
- [x] Check Clauser et al. (1969) against its full text. Done with the text the author supplied: it states locality and a distribution of hidden variables independent of the settings, and derives the bound as inequality (1a) for results that are deterministic functions of the hidden variables. The paper now cites it for that, and Brunner et al. (2014) for random local results.
- [x] The decision rules did not support their stated 95% (found by the author while reviewing the paper). Decided: Quantica 1.1.0 decides two probabilities by the exact binomial distribution and whole distributions by a proven bound ([quantum-mechanics#39](https://github.com/bowo-prasetyo/quantum-mechanics/pull/39)); Section 4.2 and the EJP manuscript's Section 4 describe the new rules and record the old ones.
- [x] Release and archive Quantica 1.1.0, then put its DOI and its share of commits marked as made with the AI assistant into Section 9, the references and the manuscript. Done: released on GitHub and archived on Zenodo on 21 December 2026 (https://doi.org/10.5281/zenodo.25490777); 43 of its 83 commits are marked so.
- [x] Check the statistics sources added with the corrected rules against their full texts. Done with the texts the author supplied: Hoeffding (1963, theorem 1 and equation (1.4)) and Chernoff (1952, theorem 1) support the text, whose wording on Chernoff was made exact; Cochran (1954), not freely available, was replaced by Cochran (1952, section 7).
- [x] Archive each app's version with a DOI (for example on Zenodo), so the paper cites the exact version it describes. Done: Physica 1.0.0, Quantica 1.0.0 and Glass Qubit 1.1.0 were released on GitHub and archived on Zenodo on 21 December 2026; Section 9 gives their DOIs, and the paper's counts are those of these versions.
- [x] Authorship, conflicts of interest, funding and acknowledgements: fill in the bracketed items of Section 9. Done: single author, Bowo Prasetyo, independent researcher; no conflicts of interest; no funding; no other acknowledgements.
- [x] Confirm the AI-use statement in Section 9 and adjust it to the chosen venue's policy. Done: confirmed by the author, who added that ChatGPT (OpenAI) was used to brainstorm and design the first draft of the apps; the EJP manuscript gives it as IOP's AI disclosure statement.
- [x] Check each summary of another work's findings in Section 2 against the full text. Done (December 2026) against the published abstracts and then the full texts of twenty-one works, which corrected eight statements and added the usage limits of two instruments. Kohnle et al. (2010, 2012), whose full texts could not be found, were replaced by the open QuVis papers (Kohnle et al. 2014, 2015). White and Gunstone (1992) is cited only for what its preview confirms; the procedure is described from Kearney (2004), whose computer-based tasks also show that software asking for a prediction is not new.
- [x] Make the detailed comparison with QuVis in Section 2. Done from the full texts of three QuVis papers (2014, 2015, 2017), on guidance, random outcomes and interpretation; the current simulations were not examined.
- [x] Quantica's model values could answer a prediction before the evidence decided it (found in the QuVis comparison). Decided: a house rule, model values wait for the evidence ([quantum-mechanics#36](https://github.com/bowo-prasetyo/quantum-mechanics/pull/36)), applied on the four pages with a simulated sample ([quantum-mechanics#37](https://github.com/bowo-prasetyo/quantum-mechanics/pull/37)); *Mathematics* stays open as reference. Section 4.2 describes it.
- [x] Add software citations for Quirk and IBM Quantum Composer. Done: Quirk by its source repository and release, IBM Quantum Composer by its address and IBM's guide, with the date accessed; neither has a DOI.
- [x] Cite the family document by archived version, once the apps are archived. Done: cited from the archived Physica version (Prasetyo 2026d); the other two copies differ only in which app's vision is a local link.
- [x] Make Figures 1 to 4. Done in [`figures/`](figures/), from the apps' main branches in December 2026. Physica's and Glass Qubit's code is unchanged between those commits and the archived versions, apart from the version number and the citation file.
- [x] Remake Quantica's panel of Figure 1 and Figure 4 from Quantica 1.0.0. Its Stern–Gerlach and Bell test pages changed after the figures were made (model values now wait for the evidence). Done: retaken from a build of Quantica 1.0.0 with the same steps, all four screenshots are pixel-identical to the published ones, because the change is outside the prediction card and the Meaning section. The figures stand as they are.
