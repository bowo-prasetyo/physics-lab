# Paper draft: design principles of the Physica, Quantica and Glass Qubit family

> Status: **working draft**, December 2026. Sections are drafted one at a time against [the outline](FAMILY_PAPER_OUTLINE.md); sections not yet drafted are listed there. The draft reports no learning outcomes and claims none (house rule: *claim nothing unmeasured*). Citations are author–year, listed under References at the end; the few still marked `[ref: …]` are placeholders. Code paths refer to the [Quantica repository](https://github.com/bowo-prasetyo/quantum-mechanics); numbers are as they were in December 2026.

## 1 Introduction

Interactive simulations are now a common part of physics teaching (Wieman, Adams and Perkins 2008). They let a learner change a parameter and see its effect at once, which a textbook cannot do. The same ease has two risks. A learner can run a simulation without first expecting anything, so the result never confirms or contradicts a view they hold. And a simulation's output can look like data. Unless the page says so, a learner may not know whether a curve comes from a measurement, from an exact solution, or from a numerical model with assumptions of its own.

### Why quantum physics raises the stakes

In quantum physics both risks are larger. Outcomes are random, so a single short run can look like a confirmation or a refutation when it is neither: four atoms through a Stern–Gerlach magnet can all land in one spot by chance. A simulation that declares the learner right or wrong after such a run teaches the wrong lesson about evidence. Quantum mechanics also has interpretations that physicists still disagree about. A simulation's narration can present one of them, for example that a measurement "collapses" a real wave, as if it were established in the same way as the measured probabilities. Reviews of research report widespread difficulties with the fundamental concepts of quantum mechanics (Singh and Marshman 2015; Krijtenburg-Lewerissa et al. 2017), and students' views of interpretation depend on how explicitly it is taught (Baily and Finkelstein 2010).

### What we built

We describe three free, browser-based apps that share one set of design principles. Physica covers space, time and motion, from pendulum clocks to relativity and cosmology. Quantica covers the foundations of quantum physics, from the photoelectric effect to the Bell test. Glass Qubit teaches how a quantum computer works, with one to three qubits. Section 3 describes them. Physica's and Quantica's experiment pages share one structure: the phenomenon, a prediction, the experiment, its mathematics, and its meaning. Glass Qubit's lessons follow the same order in a shorter form. The rules that hold this order in place are written as automated tests, which run on every proposed change.

### Contributions

The paper describes four design principles and how they are checked:

1. **Predict, then evidence (Section 4.1).** The learner commits to a prediction on a shared card, and its explanation stays locked until a run has tested it. The software enforces evidence before explanation. It asks for, but does not enforce, prediction before running.
2. **Statistical evidence decides statistical predictions (Section 4.2).** A prediction about random outcomes declares how many events decide it, worked out so that the options can be told apart whichever of them is true. Until then, the card says the sample is still too small. This is the most original part of the design.
3. **Saying what kind of result it is (Section 4.3).** Every Quantica view is labelled as a published measurement, an exact model, a numerical model or a simulated sample. A simulation is never presented as a measurement.
4. **Four kinds of Meaning (Section 4.4).** Every statement in a Quantica *Meaning* section is marked as an observation (in the model or in a laboratory), a prediction, a postulate or an interpretation, and no interpretation is written as settled fact.

These rules are enforced by automated tests that sit beside tests of the physics against exact solutions, limits and published values (Section 5). All three apps are complete in English, Bahasa Indonesia and Japanese, and have no accounts or tracking (Section 6).

The principles are not applied evenly across the family. Only Quantica labels its results and marks four kinds of Meaning statement, and Glass Qubit adopted the predict-then-evidence order in its lessons only in December 2026. The paper reports each principle where it applies and says where it does not.

### What this paper does not claim

This is a design paper. No learner has yet been studied using any of the apps, so it reports no learning gains and claims none. It describes what the apps are designed to do and how the design is verified. Section 7 states the limitations and sets out the study that would test whether the design helps learners.

## 2 Related work

Each part of this design has a precedent. What is new is the combination: an explanation the software withholds until a run has tested the learner's prediction, a statistical rule for deciding predictions about random outcomes, and labels for the kind of each result and each interpretive statement, all held in place by tests. This section sets the apps beside their closest neighbours. Table 1 summarises the comparison.

### Prediction before observation

Predict–observe–explain is one of nine probes of understanding that White and Gunstone (1992) collected for teachers. Students predict the result of a demonstration and discuss their reasons, observe it, and finally explain any discrepancies between their predictions and observations (Kearney 2004). Interactive lecture demonstrations brought the sequence into physics lectures. Each student records a prediction of a real experiment's result on a sheet that is collected but not graded, discusses it with neighbours and records a final prediction. The class then watches the experiment with its measurements displayed in real time, discusses the result, and meets analogous situations. At the University of Oregon, replacing about 80 minutes of lectures on kinematics and dynamics with these demonstrations was followed by much higher scores on items of the Force and Motion Conceptual Evaluation than earlier years' traditional course, in which the gain was 7–10%. Final examinations six and seven weeks later, at Oregon and at Tufts University, showed no decrease (Sokoloff and Thornton 1997). These comparisons are with earlier cohorts, not with a concurrent control group. Crouch et al. (2004) compared ways of presenting classroom demonstrations in one introductory course, with a free-response test at the end of the semester. Students who only watched a demonstration recalled its outcome somewhat more often than students who did not see it, but explained it no better. Students who first predicted its outcome did significantly better on both, and the prediction added about two minutes per demonstration. Even then, fewer than a third gave a fully correct explanation. These studies are the basis for the cycle in Section 4.1. In them, the prediction is asked for by a teacher or a worksheet. Software has asked for it too. Kearney and colleagues built computer-based predict–observe–explain tasks in physics, with demonstrations shown as digital video clips: the program asked for each prediction, as a choice or a drawing, and recorded students' typed reasons, observations and explanations, while students controlled the pace (Kearney et al. 2001; Kearney 2004). The explanation there was the students' own, and the papers do not say whether the program held back the demonstration until a prediction was entered. In this family, the page asks for the prediction and withholds its own explanation until a run has tested it.

### Interactive simulations

The PhET project at the University of Colorado Boulder develops free interactive simulations, designed and refined through student interviews and classroom testing (Wieman, Perkins and Adams 2008; Wieman, Adams and Perkins 2008). In one study, in a direct current circuits laboratory of an algebra-based introductory course, 99 students used a circuit simulation in place of real equipment and 132 used the equipment. Those who used the simulation did better on three circuit questions in the final examination, set 12 weeks later, and in building and explaining a real circuit (Finkelstein et al. 2005). In both groups the laboratory itself asked students to predict, observe and reconcile a circuit's behaviour, and the authors do not suggest that simulations necessarily promote conceptual learning. PhET's collection includes simulations on quantum mechanics, which couple the learner's actions directly to animations of processes that cannot be directly observed (McKagan et al. 2008). Those authors describe the simulations used in lecture demonstrations, where students predicted the simulation's behaviour with clickers, and in homework that guided their exploration (McKagan et al. 2008). The project's own accounts describe each simulation as an open play area for self-driven exploration, guided by the questions students ask themselves, such as whether the simulation "responded as I predicted"; the activities written for lectures, laboratories or homework guide that exploration but are meant not to constrain it excessively (Wieman, Perkins and Adams 2008; Wieman, Adams and Perkins 2008). In that design, a prediction is the learner's own question or comes from the activity or the teacher around the simulation. Physica's mechanics and orbit experiments overlap with PhET's in subject. They differ in that the prediction, its evidence and its explanation are part of the page.

QuVis, from the University of St Andrews, is the closest neighbour to Quantica. Each of its simulations includes a step-by-step exploration that explains the key points, and comes with an accompanying activity (Kohnle et al. 2014). The simulations are research-based and were revised to address difficulties students showed; in one class, the share of students answering a question on superposition and mixed states correctly increased substantially from a pre-test to a post-test given after a homework assignment with a simulation, with 20 students completing both (Kohnle et al. 2015). QuVis simulations on two-level systems are part of the Institute of Physics New Quantum Curriculum, which starts a first university course from two-level systems (Kohnle et al. 2014), and were refined through student observation sessions and in-class trials (Kohnle et al. 2015). The first simulations were written in Adobe Flash (Kohnle et al. 2014); the later quantum key distribution simulations were written in HTML5 and JavaScript, to run on tablets as well as PCs (Kohnle and Rizzoli 2017).

We compared QuVis with Quantica on three points: how each guides the learner, how each handles random outcomes, and how each treats interpretation. For QuVis we used the full texts of three papers that describe the simulations' design (Kohnle et al. 2014; Kohnle et al. 2015; Kohnle and Rizzoli 2017), not the simulations as they are today; for Quantica, its code at the version this paper describes.

*Guidance.* QuVis guides mainly through the design of each simulation and the activity that comes with it. The controls and their ranges are chosen to guide exploration implicitly, "guiding students without them feeling guided" (Kohnle et al. 2015). A "Step-by-step exploration" view explains the key points with text and animated highlighting. Each simulation has an accompanying activity that starts by asking students to explore freely, then moves from simpler to more complex situations; solutions are available to instructors (Kohnle et al. 2014). Some simulations add challenges, such as identifying an unknown input state from the data, with a hint button or a score counter (Kohnle et al. 2015; Kohnle and Rizzoli 2017). Students observed thinking aloud made predictions of their own and tested them (Kohnle et al. 2015). In the published descriptions, however, the simulation does not itself ask for a prediction, and its explanations can be read at any time. Quantica puts the prediction on the page and keeps the explanation locked until the evidence is in. The difference is where the prediction is asked and when the explanation appears, not whether learners predict.

*Random outcomes.* Both show single random outcomes building up into frequencies. QuVis simulations show the experimentally determined and the theoretical probabilities side by side. Single, continuous and fast-forward controls let users gather statistics at their own pace (Kohnle et al. 2014). How many outcomes are enough is left to the learner and the activity, with one exception we found: the quantum key distribution simulations let students test for an eavesdropper by comparing 20 bits, and give feedback on the result (Kohnle and Rizzoli 2017). The paper gives no reason for that number. By our calculation, an eavesdropper who causes errors in a quarter of the bits goes unnoticed in 20 compared bits with probability 0.75²⁰ ≈ 0.003. Quantica instead gives each statistical prediction a number of events, computed from the options it has to tell apart, and its card says the sample is too small until that number is reached (Section 4.2). The QuVis papers we read describe neither such a rule nor replayable, seeded runs. Both apps also let the learner show the model's expectation beside the sample. QuVis offers this at any time. Quantica now shows it only once the evidence has decided the prediction it bears on (Section 4.2). This comparison is what found the gap: on two of Quantica's pages the expected pattern could be shown from the first event, and an audit found model readouts on two more.

*Interpretation.* QuVis treats interpretation through experiment. Two simulations let students compare the outcomes for entangled spin-½ pairs with those of local hidden-variable models, with the aim of enhancing students' interpretive understanding (Kohnle et al. 2014). Quantica's Bell test page makes the same kind of comparison. What Quantica adds is a label on each statement in its Meaning section, marking it as an observation, a prediction, a postulate or an interpretation (Section 4.4). The QuVis papers we read do not describe such labels.

The two also differ in audience and evidence. QuVis is designed for university courses, at introductory and advanced level, and is used in class and as homework. Its simulations were refined through observation sessions with students, and its authors report pre- and post-test gains and students' views (Kohnle et al. 2015; Kohnle and Rizzoli 2017). Quantica is designed for beginners learning without a teacher and has not been evaluated with learners (Section 7). Quantica therefore differs from QuVis in the structure of the page, not in its topics or its interactivity. Whether that structure helps learners is the kind of question QuVis's evaluations show how to test.

For quantum computing, circuit simulators let users build circuits and see the resulting state. Quirk runs in the browser and is intended to help people learn about quantum computing; its README says it assumes users already know background facts such as that each wire of a circuit represents a qubit (Gidney 2019). IBM Quantum Composer lets users drag operations into a circuit, view the qubits' states and run the circuit on IBM's quantum hardware (IBM Quantum 2025). Both are built for building and exploring circuits, not for a beginner's guided path. Glass Qubit's open lab overlaps with them; its lessons, each with a prediction checked against the simulator, do not.

### Learners' difficulties with quantum physics

Reviews of research on learning quantum mechanics report widespread difficulties. Many students in upper-level courses have not acquired a functional understanding of the fundamental concepts (Singh and Marshman 2015). At secondary and lower undergraduate level, students have difficulty relating quantum physics to physical reality, and the teaching of time dependence, superposition and the measurement problem has barely been investigated at that level (Krijtenburg-Lewerissa et al. 2017). Styer (1996) lists fifteen commonly held misconceptions, with suggestions for teaching; he drew the list from his own observations of students, colleagues and writings, not from interviews or examinations. One of them, that measurement disturbs the system, so that the uncertainty principle reflects the clumsiness of measurement, is an idea Quantica's roadmap targets. In interviews with 25 undergraduate physics students at a university in Ethiopia, Ayene, Kriek and Damtie (2011) sorted the students' descriptions of uncertainty into four categories. Three treat it as a matter of measurement: an effect from outside, measurement error, or measurement disturbance; only the fourth is the quantum uncertainty principle. The statistical rule of Section 4.2 and the result labels of Section 4.3 are designed for this area: they keep a single run, or a simulation, from being taken for more than it shows.

How interpretation is taught matters too. Comparing two modern physics courses, Baily and Finkelstein (2010) found that students were more likely to prefer realist interpretations when instructors were less explicit about interpretation. In a synthesis and extension of that work, they report that students whose interpretations go unattended often develop their own, sometimes scientifically undesirable, views, and introduce a curriculum that attends to them explicitly (Baily and Finkelstein 2015). The four kinds of Meaning statement (Section 4.4) are one way of giving it that attention, by marking which statements are interpretations rather than leaving them implicit.

### Instruments for evaluation

Several research-based instruments could measure what learners take from these apps: the Force Concept Inventory (Hestenes, Wells and Swackhamer 1992), the Relativity Concept Inventory (Aslanides and Savage 2013) and the Quantum Mechanics Conceptual Survey (McKagan, Perkins and Wieman 2010). They are not competitors but the instruments proposed for the study in Section 7. Their authors' guidance limits how they can be used. The authors of the Force Concept Inventory advise against giving great weight to individual items: the inventory as a whole is what detects Newtonian thinking (Hestenes, Wells and Swackhamer 1992). The Quantum Mechanics Conceptual Survey was validated mainly in sophomore-level modern physics courses, and its authors recommend it there as a post-test only, not as a pre-test (McKagan, Perkins and Wieman 2010). Hake (1998) used the Force Concept Inventory and its predecessor to compare 62 introductory courses with 6542 students: the 48 that made substantial use of interactive engagement had an average normalised gain of 0.48, about twice the 0.23 of the 14 traditional courses. The data were volunteered by instructors, which, the author notes, tends to favour courses with high gains. That study shows the kind of comparison such an instrument makes possible.

**Table 1.** The closest neighbours, and how this family differs.

| Work | Overlaps with | How this family differs |
| --- | --- | --- |
| Predict–observe–explain (White and Gunstone 1992; Kearney 2004); interactive lecture demonstrations (Sokoloff and Thornton 1997) | The cycle itself | Same sequence; computer-based tasks already asked for predictions (Kearney et al. 2001); here the page also withholds its explanation until a run has tested the prediction |
| PhET (Wieman, Adams and Perkins 2008; McKagan et al. 2008) | Physica's mechanics and orbits; some quantum topics | Open simulations, with prediction left to the activity around them |
| QuVis (Kohnle et al. 2014, 2015; Kohnle and Rizzoli 2017) | Quantica's topics, including spin measurements and tests of local hidden variables | Guided by the simulation's design and an accompanying activity, with explanations available at any time; the papers describe no rule for how many outcomes decide; interpretation explored by experiment, without labels on statements |
| Quirk (Gidney 2019); IBM Quantum Composer (IBM Quantum 2025) | Glass Qubit's open lab | Built for building circuits, not for a guided path with a prediction before each lesson |
| Research on quantum difficulties (Styer 1996; Singh and Marshman 2015; Krijtenburg-Lewerissa et al. 2017) | Sections 4.2 to 4.4 | Not a competitor: the difficulties the design addresses |
| FCI, RCI, QMCS | Evaluation | Not competitors: the instruments for Section 7 |

Each summary of another work's findings in this section was checked in December 2026 against that work's published abstract. The summaries of twenty-one works were also checked against their full texts, in open-access versions on arXiv, the publisher's site, the PhET project's site or the repositories of Swarthmore College and the University of Technology Sydney, or in copies supplied by the author of this paper: Kearney et al. (2001), Kearney (2004), Hake (1998), Styer (1996), Hestenes, Wells and Swackhamer (1992), Sokoloff and Thornton (1997), Wieman, Perkins and Adams (2008), Crouch et al. (2004), Ayene, Kriek and Damtie (2011), Finkelstein et al. (2005), Wieman, Adams and Perkins (2008), Kohnle et al. (2014, 2015), Kohnle and Rizzoli (2017), McKagan et al. (2008), Singh and Marshman (2015), Krijtenburg-Lewerissa et al. (2017), Baily and Finkelstein (2010, 2015), Aslanides and Savage (2013) and McKagan, Perkins and Wieman (2010). That check corrected eight statements and added the usage limits of the Quantum Mechanics Conceptual Survey. For White and Gunstone (1992), only the publisher's preview was available: its contents and preface confirm that the book presents prediction–observation–explanation as one of nine probes of understanding for teachers, and the paper cites the book for that alone; the procedure is described from Kearney (2004), whose full text was checked.

## 3 The three apps

The three apps share an audience, a method and a set of principles, but each follows its own subject along one thread. All three are aimed at curious beginners: high-school and first-year university learners, self-learners, and the teachers who work with them. All are free, run in the browser as static files with no accounts or back end, and are released under the MIT licence. A family document, kept identical in the three repositories, records the eight principles they share and where they differ on purpose (Prasetyo 2026d). They share no code. Quantica's skeleton was copied once from Physica and has been independent since; Glass Qubit is built differently.

**Table 2.** The three apps in their archived versions (December 2026).

| | Physica | Quantica | Glass Qubit |
| --- | --- | --- | --- |
| Thread | Space, time and motion | From the failures of classical physics to the quantum description | How a quantum computer works |
| Content | 15 experiments in 6 modules: space, time, motion, special relativity, general relativity, cosmology | 10 experiments in 7 modules, from the photoelectric effect to the Bell test; an eighth module (the hydrogen atom) is planned | 25 lessons in 4 parts: one qubit (8), two qubits (6), three qubits (8), and Deutsch–Jozsa, Grover's search and teleportation (3); an open lab with 1 to 3 qubits |
| Kind of evidence | Mostly deterministic runs, compared with published measurements | Mostly statistical: single events build distributions, in seeded runs that can be replayed | Each lesson's result checked against the simulator |
| Depth | Beginner, Intermediate and Advanced add mathematics to the same experiment | As Physica | Advanced views (density matrix, unitary, noise) appear from Part 3 of the lessons, or with one switch |
| Around the experiments | A learning path with unscored practice, a teacher guide and an anonymous assessment pilot | Not yet | A tally of first predictions |
| Release | Live, version 1.0.1 | Live, version 1.5.0 | Live, version 1.1.0 |
| Built with | Vue 3, TypeScript and Vite | Vue 3, TypeScript and Vite | Plain JavaScript modules and Vue from a CDN, with no build step |

### Physica

Physica follows one thread: space, time and motion. It starts with where things are and how clocks keep time, moves through Newtonian motion, and ends with relativity and an expanding universe. Its six modules hold 15 experiments, from *Pendulum clocks* and *Projectile launcher* to *Gravity and clock rates* and *Evolving space*. Most runs are deterministic, so one run of the right kind tests a prediction. Where real data exist, the model is compared with them: published time-dilation measurements, the gravitational-wave signal GW150914, and the Pantheon+ supernovae, which the learner fits to estimate the Hubble constant. A learning path follows the catalogue of experiments. Each of its steps unlocks concept, graph and numerical practice once the learner has tested a prediction in that step's experiment (Section 4.1). A teacher guide and an anonymous assessment pilot, which exports only aggregate results, are for teachers.

### Quantica

Quantica follows the foundations of quantum physics: why classical predictions fail, how states give probabilities, what measurement does, and what spin and entanglement show. Ten experiments are built in seven modules, from the photoelectric effect and blackbody radiation to the Stern–Gerlach experiment and the Bell test; a module on the hydrogen atom is planned. Its evidence is mostly statistical. Single events arrive one at a time and build up a distribution, and every random outcome comes from a seeded generator, so a run can be replayed and shared. These are the conditions that the rules of Sections 4.2 to 4.4 were written for. Its first version, 1.0.0, was released in December 2026.

### Glass Qubit

Glass Qubit teaches how a quantum computer works, with one, two and three qubits. It has an open lab, where the learner builds circuits and sees the state as a table of amplitudes, as probabilities, as measurement shots and on Bloch spheres. Its 25 lessons run in four parts: one qubit, two qubits, three qubits, and algorithms. The last part holds Deutsch–Jozsa, Grover's search and teleportation. Each lesson starts with a prediction and ends with a check of the lab's state against the lesson's expected result (Sections 4.1 and 5). It has no levels; instead, its advanced views appear once the learner reaches Part 3, or with one switch. It treats the interpretation of quantum mechanics as outside its subject. Glass Qubit is a single page built from plain JavaScript modules, with no build step.

### Where the subjects meet

Quantica and Glass Qubit share their mathematics: spin-½ systems, superposition, complex amplitudes, measurement and entanglement. They are separated by the question they ask, not by the mathematics they use. Quantica asks how nature behaves at the quantum level; Glass Qubit asks how to compute with quantum states. Where an idea continues from one app to another, a page links to the other once and says what carries over. For example, Quantica's *Stern–Gerlach experiment* and Glass Qubit's *Reading the Bloch sphere* link to each other: a spin ½ is a two-level system, and its probability of "up" along an axis at angle θ is cos²(θ/2), as is a qubit's probability of 0 when its Bloch vector is at θ from the north pole. Each app's tests check that the pages it links to still exist. No app counts another's content towards its own coverage.

### A running example

Quantica's Stern–Gerlach page serves as the running example in Section 4, because it shows every principle at once. Atoms with magnetic moments pointing in every direction pass one at a time through a magnet. The learner first predicts what forms on the screen: two separate spots, one long smear, or one spot in the middle. The smear is what a classical magnetic moment would give, and what Gerlach and Stern set out to test. Later predictions add a second and a third magnet at other angles. The two spots build up atom by atom, so the prediction is decided only after enough atoms (Section 4.2). The view is labelled a simulated sample (Section 4.3). Its *Meaning* section marks each statement as an observation, a prediction, a postulate or an interpretation (Section 4.4).

## 4.1 Predict, then evidence

The oldest of the four principles is also the simplest: a learner commits to a prediction before seeing the result, and the explanation comes only after the evidence. This is the predict–observe–explain sequence (White and Gunstone 1992; Kearney 2004) that interactive lecture demonstrations brought into physics classrooms (Sokoloff and Thornton 1997). A simulation makes it easy to skip the first step. The learner can move a slider, watch what happens and read the explanation without ever having expected anything, so the surprise that makes the observation informative never happens. In all three apps the software itself holds the order.

### The cycle on every page

Every experiment page in Physica and Quantica has the same parts in the same order: the phenomenon, *Predict*, *Experiment*, *Mathematics* and *Meaning*. *Mathematics* and *Meaning* start collapsed, so the page leads with the question. A layout test fails if any page breaks this order. In Physica it also fails if any explanation, such as a background note, sits anywhere but inside *Meaning*, after the evidence.

### The prediction card

Predictions are made on a prediction card that every experiment shares. Each card moves through three stages, which it shows at its top: predict, observe and explain.

1. **Predict.** The learner chooses one option and presses "Lock in my prediction".
2. **Observe.** The card repeats the prediction and says what to do to test it, under the label "Now test it". If the learner is running the experiment but not yet in the way that tests this prediction, the card can add a hint, for example "Choose one magnet to test this prediction."
3. **Explain.** Once the evidence is in, the card says whether the prediction matches the answer, states the answer, and gives the explanation. In Physica, whose runs are deterministic, the answer is what the run showed. Where a random sample decided the prediction, Quantica's card adds that samples of that size point to the answer at least 19 times in 20 (Section 4.2). The learner may then predict again.

Each prediction carries a test that decides when its evidence is in: a function of the runs the learner has made. For a deterministic experiment, one run of the right kind is enough. For a statistical one, the test also counts events, as Section 4.2 describes. The explanation is shown only when the learner has committed a prediction *and* the test is satisfied.

This enforces one order strictly: evidence before explanation. It asks for, but does not enforce, prediction before running. A learner who runs the experiment first and commits afterwards sees the explanation as soon as they commit. The paper should state this plainly. Forcing the other order would mean locking the experiment until every prediction on the page was made, which would also block the open exploration that the *Experiment* section invites.

### Wrong options are real misconceptions

The options are written so that each wrong option is a view a learner might really hold. Physica's house rules say so directly: "Three credible options beat four with fillers." In Quantica's first Stern–Gerlach prediction, the options are two spots, one long smear, and a single spot in the middle. The smear is what a classical magnetic moment would produce, and what Gerlach and Stern set out to test. A learner who predicts the smear is therefore wrong in a historically meaningful way, and the explanation can say why.

### Levels add predictions

Each app has three levels: Beginner, Intermediate and Advanced. They differ in mathematical depth, not in topic. A higher level shows the predictions of the lower levels and adds its own; no topic is hidden at a lower level.

| App | Experiments | First shown at Beginner | At Intermediate | At Advanced | Total |
| --- | --- | --- | --- | --- | --- |
| Physica | 15 | 39 | 38 | 32 | 109 |
| Quantica | 10 | 28 | 17 | 8 | 53 |

In Physica a test requires every experiment to have at least one prediction that first appears at each level. It was added after one experiment, *Force, mass and acceleration*, was found to have only Beginner predictions, so that its higher levels added mathematics but nothing to test. Quantica has no such test yet, and three of its ten experiments (photoelectric effect, double slit, wave-packet evolution) add no Advanced prediction.

### What the prediction unlocks

In Physica the prediction cycle also gates practice. A step of the learning path unlocks its concept questions, graph questions and numerical problems only after the learner has tested a prediction in that step's experiment. The practice gives feedback but is never scored, and the chapter review at the end of each chapter keeps no score either. The record that a prediction was tested stays in page memory unless the learner opts in to remembering it on their own device.

### Glass Qubit's lessons

Glass Qubit's 25 lessons each begin with a prediction, and the learner's first prediction for each lesson is recorded in a tally. It does not use the shared prediction card, but its lesson page holds the same order in its own way. Before the learner predicts, the two buttons that produce the lesson's evidence stay disabled: "Show me", which runs the lesson's steps, and "Check my result", which tests the circuit the learner has built. Once the learner picks an option, the page says only that the prediction is locked in. No option is marked right or wrong, and the lesson's result card ("What happened") stays hidden. Both appear once the lesson's check passes, and only then does the prediction enter the tally. The checks are run against the simulator (Section 5).

The lesson page is in one respect stricter than the card: the evidence buttons need a prediction first, so a learner cannot run a lesson's check before predicting. The learner can still build gates on the circuit freely before predicting. Glass Qubit's lessons worked differently until December 2026, when this order was introduced: the option was marked and "What happened" shown as soon as the learner picked it, before the evidence. The paper describes the current version.

### What the cycle is designed to do

The cycle is designed to make every observation answer a question the learner has already committed to, and to make every explanation follow evidence the learner has seen. Whether this produces the learning gains reported for predict–observe–explain in classrooms (Crouch et al. 2004) is not established for these apps. The planned study (Section 7) is designed to start answering that.

## 4.2 Statistical evidence decides statistical predictions

Quantum outcomes are random, and this creates a difficulty for any learning design built on prediction. In a deterministic experiment, one run settles a prediction: a cart either accelerates or it does not. In a quantum experiment, one run is a single random event, and a short run of events can easily look like support for a wrong prediction or evidence against a right one. A learner who predicts "about half the atoms go up" and sees seven of ten go up may conclude that the prediction failed. Another who predicts "all of them go up" and sees the first four go up may conclude that it succeeded. If the software then reveals the explanation, it has endorsed a conclusion that the evidence does not support. People tend to expect small samples to resemble the population they come from (Tversky and Kahneman 1971). Predict–observe–explain sequences (White and Gunstone 1992) assume that the observation is informative; with random outcomes, that is true only for a large enough sample.

In this section the evidence is a simulated sample, and what it tests is a prediction about the model. Whether nature agrees is a separate question, which only measurements can answer (Section 4.3).

Quantica therefore treats the size of the sample as part of the prediction. Every prediction about frequencies or distributions declares how many events decide it. Until a run reaches that number, the prediction card neither reveals the explanation nor tells the learner whether they were right. Instead it says:

> Not decided yet. With this few events, the options cannot be told apart, so nothing is known yet about your prediction. Keep collecting.

The card also shows how many events have been collected and how many are needed. Once the number is reached, the explanation unlocks whatever the learner predicted and whatever the sample shows. The number of events alone governs the lock, so that no small sample confirms or refutes a prediction early. A sample of that size can still favour a wrong option, in at most 5% of samples. The card therefore compares the prediction with the model's answer, not with the sample, and says so: "A random sample decided this. Samples of this size point to the answer at least 19 times in 20, so if yours pointed elsewhere, collect another sample." Before Quantica 1.4.0, it said "The evidence matches your prediction" and "The evidence shows:", which in such a sample told the learner that their evidence showed what it did not; the product owner found this while reviewing this paper.

### Deciding between two probabilities

Most predictions in Quantica offer options that each claim a probability for one outcome: "all the atoms go up" claims 1, "about half" claims 0.5. Suppose that the option claiming *p* is true. A sample of *N* independent events decides correctly when the observed frequency *k*/*N* lands strictly nearer *p* than every other claimed probability *q*; a frequency exactly half way decides nothing. The binomial distribution gives the chance of that exactly:

$$
A_p(N) = \sum_{k \,:\, |k/N - p| \,<\, |k/N - q| \ \text{for every other } q} \binom{N}{k}\, p^{k} (1-p)^{N-k}
$$

Each option is taken in turn as the true one, and the required number is the smallest *N* from which every *A*_*p* is at least 0.95, at *N* and at every larger number (`decisionAccuracy` and `eventsToTellApart` in `src/physics/statistics.ts`). The second condition matters because frequencies come in steps of 1/*N*, so *A*_*p* does not rise smoothly: for 0.5 against 0.75 and 1 it is 95.2% at 44 events but 94.4% at 48, and the number declared is 49. Only numbers up to ⌈ln 40/(2*t*²)⌉ need checking, where *t* is half the smallest gap between options, because beyond it Hoeffding's inequality, applied to each side, bounds the error by 2 exp(−2*Nt*²), below 5%. No sum over the other options is needed: to reach the half-way point to any of them, the frequency must pass the nearest one on that side, at least *t* from *p* (Hoeffding 1963, theorem 1 and equation (1.4)). The required number grows roughly with the inverse square of the gap: halving the gap needs about four times as many events, which a test checks. Telling a probability of 0.5 from a certainty takes 13 events; telling 0.5 from 0.75 takes 49 (Figure 3).

The number does not depend on which option is correct. That matters: if only the correct option were taken as true, and it were a certainty, a single event would do, although a coin toss imitates it half the time.

The only assumptions are that events are independent, that one of the options is true, and that the number of events does not depend on their results. No approximation is involved, so under them the 95% is a guaranteed minimum for a prediction about one probability. The Bell scores, below, need a further argument, and show what happens when the last assumption fails. Tests check `decisionAccuracy` against the binomial formula (11/16 for 0.5 against a certainty after 4 events) and against seeded samples.

### Deciding between distributions

Some predictions concern a whole distribution: whether electrons sent one at a time through two slits build an interference pattern or the sum of two single-slit patterns. Here a sample with counts *N*_b in the screen's bins decides correctly when it is more likely under the true distribution *p* than under every other option's distribution *q*, that is, when Σ_b *N*_b ln(*p*_b/*q*_b) > 0 for each *q*. A sample of *N* events is at least as likely under *q* as under *p* with probability at most BC(*p*, *q*)^*N*, where BC = Σ_b √(*p*_b *q*_b) is the Bhattacharyya coefficient. This is Chernoff's bound for the sum of log-likelihood ratios (Chernoff 1952, theorem 1), taken at *t* = ½ rather than at its minimum over *t*, so it is slightly looser than the best bound of its kind. A wrong decision means that the sample is at least as likely under some *q*, so by the union bound its chance is at most the sum of these bounds. The required number is the smallest *N* that, for each option *p* in turn, satisfies

$$
\sum_{q} \Big( \sum_b \sqrt{p_b\, q_b} \Big)^{N} \le 0.05
$$

(`eventsToTellDistributionsApart`). The bound is valid at every *N*, with no large-sample approximation; it is an upper limit on the chance of a wrong decision, not that chance itself, which is usually much smaller. It assumes only that detections are independent, that the model's bin probabilities are exact, and that each option is a complete distribution; it needs no minimum number of events per bin. Because the left-hand side falls as *N* grows, the 95% holds at every larger number too. The price is that the bound is conservative. A test checks it against the exact multinomial sum for three outcomes.

### Each experiment checks its numbers by simulation

Every page also checks its own numbers with seeded samples. On the Stern–Gerlach page, the tests require the exact chance, with each option in turn as the truth, to be at least 95% at each required number and at every number up to three times it, and require 1,000 seeded samples to agree with that chance to within four standard errors.

That page also adds a floor. Some wrong options are ruled out by where the atoms land, not by how many go up: a continuous smear, the classical expectation, is refuted when atoms land in only two spots. For these, the rule does not apply. The page asks for at least 20, the smallest number it judges unmistakable. On the simulated screen, positions along the field are measured in units of the full deflection: the spots are centred at ±1 with a standard deviation of 0.07, the beam's width, and two regions within 0.28 (four standard deviations) of the centres are fixed in advance from the model. A classical moment pointing in a random direction has a component along the field that is uniform between −1 and 1, so the smear is uniform on [−1, 1], blurred by the same spread. Each of its atoms lands in the regions with probability 0.28, and all 20 with probability 0.28²⁰ ≈ 9 × 10⁻¹². Under the model, all 20 land in the regions, with both spots occupied, in 99.87% of runs. The code defines the regions (`SPOT_REGION`) and its tests compute both chances. Table 3 shows the result.

**Table 3.** Atoms that decide each Stern–Gerlach prediction. "Rule alone" is `eventsToTellApart`, and "Required" the larger of that and 20. The last two columns are exact chances that the required number of atoms decides correctly: under the quantum model, and under whichever option gives the smallest chance. In the first row, the chance is that all 20 atoms land in the two regions defined in the text with both occupied. Where the model makes an outcome certain, it never produces a misleading sample, so the chance is 100%. The 99.87% is a chance under the quantum model; the 0.28²⁰ ≈ 9 × 10⁻¹² of the text is the chance that a classical smear imitates its result.

| Prediction | Correct option | Other options with a probability | Rule alone | Required | Correct, model | Correct, least |
| --- | --- | --- | --- | --- | --- | --- |
| One magnet: what builds up on the screen? | Two spots (0.5 up) | None (a smear or a middle spot, ruled out by position) | – | 20 | 99.87% | – |
| Two magnets along the same axis | All up (1) | Half up (0.5), three quarters up (0.75) | 49 | 49 | 100% | 95.4% |
| Second magnet at 90° | Half up (0.5) | All up (1) | 13 | 20 | 97.9% | 97.9% |
| Three magnets: along z, then x, then z again | Half up (0.5) | All up (1), three quarters up (0.75) | 49 | 49 | 95.7% | 95.4% |
| Second magnet at 60° | Three quarters up (0.75) | Half up (0.5) | 49 | 49 | 97.7% | 95.7% |
| Second magnet at 180° | All down (0) | All up (1), half up (0.5) | 17 | 20 | 100% | 95.9% |

On the double-slit page, the bound asks for 28 to 74 detections across all 512 settings of the sliders (50 to 800 eV, 150 to 600 nm, both patterns). Every pattern prediction waits for at least 100 detections, so that the stripes, or their absence, are plain to see in a histogram of 100 bins; the page takes the larger of the two numbers, which is always 100. At 100 detections, the worst setting decided correctly in 99.7% of 1,000 seeded samples; the tests require at least 95% at twelve settings, both at the page's number and at the bound's own. The measurement-uncertainty page uses the same bound for its prediction about bands in momentum, which needs 57 results (99.1% of 1,000 seeded samples decided correctly).

The Bell test decides a score *S*, a sum of four correlations. *S* is a fixed number for each model; the sample gives an estimate *Ŝ*, the same sum of four measured correlations, which scatters about it. Each pair is drawn independently, so, given the numbers of pairs in the four combinations of settings, the four counts of equal results are independent binomials. At the page's angles the four correlations are equal in size for both of the sources compared (and we take them as equal for the options that no source produces), so every pair counts towards the size of the score with the same probability, (1 + |*S*|/4)/2, and against it otherwise. If each combination has exactly *N* pairs, *Ŝ* depends only on a single binomial count of 4*N* pairs, and the chance that |*Ŝ*| lands nearest the true option is again an exact sum (`pairsToTellScoresApart` in `src/physics/bell.ts`). It gives *N* = 49, both for entangled pairs (2√2, against 2 and 4) and for the hidden-direction model (2, against 2√2 and 0).

The application draws both settings at random for every pair and waits until each combination has at least 49, so the four numbers of pairs almost always differ, and *Ŝ* then depends on the four counts separately. The script `docs/research/check-decision-numbers.mjs` therefore bounds the error for every set of numbers at once: the numbers from 49 upwards are cut into blocks, the last without an upper end; each block is replaced by a distribution at least as unfavourable as every number in it (for the last, by Chernoff's bound); and sets of blocks are divided until the error is below 4.91% or, for single numbers, summed exactly over four separate binomials. The arithmetic is ordinary floating point, whose errors are far smaller than the margins. The least chance of a correct decision, over every set of numbers from 49 upwards, is 95.08%, at 49, 49, 49 and 50 pairs, against 96.1% at 49 each. Very unequal numbers do no harm, because further pairs in any combination reduce the scatter of *Ŝ*.

This guarantee, like that of the exact rule above, holds for numbers of events that do not depend on the results. That is so for a student who sends pairs, in batches of one size, until the card unlocks, but the page shows results as they arrive, and a student could stop, or go on, because of what *Ŝ* shows. In 100,000 simulated runs of 1,500 pairs from the hidden-direction model, *Ŝ* favoured a wrong option in 3.5% when the card unlocked, but at some moment from then on in 6.5%, the most that any choice of when to stop could reach; for entangled pairs the figures are 1.8% and 3.3%. The card compares the prediction with the model's answer, not with the sample, so stopping early cannot change what it says.

Across the four pages that show simulated samples, 18 predictions wait for a random sample. Exact sums or the bound set the number for seven of them (33, 49 or 57 events), and a minimum of 20, 30 or 100 events, chosen for teaching, for the other 11. For two of those 11, which compare the spreads of two samples, neither rule applies, and the minimum of 30 is checked by simulation alone, with the model's answer as true.

### How the rules were corrected

Both rules replaced earlier ones in Quantica 1.1.0, after the product owner, reviewing this paper, found that the stated 95% was not supported. The history shows why a decision rule needs its conditions stated and its claim checked with enough samples.

The first rule was a normal approximation: the *n* at which two 95% intervals stop overlapping, n = ⌈(1.96(√(p₁(1 − p₁)) + √(p₂(1 − p₂)))/|p₁ − p₂|)²⌉. Near a probability of 0 or 1 it overstates its power: for 0.5 against a certainty it asked for 4 events, which decide correctly only 11 times in 16 (69%). On the Stern–Gerlach page the floor of 20 hid this, but elsewhere it asked for more than needed (54 instead of 49). It remains a useful first estimate for a teacher, provided neither probability is near 0 or 1.

The second rule asked how many detections make a sample from *p* reject *q* in a χ² test at the 5% level in about 95% of samples, using the mean and variance of Pearson's statistic, about *k* + λ and 2(*k* + 2λ) with λ = n Σ(pᵢ − qᵢ)²/qᵢ, and the Wilson–Hilferty critical value (Wilson and Hilferty 1931). Those approximations assume large expected counts. Cochran (1952, section 7) found that they tolerate one or two small expectations, or all expectations of at least 2, but that when all expectations are small and the degrees of freedom many (more than about 60), the exact distribution of the statistic has a different variance from χ², so the normal approximation based on χ² fails. The double slit, with 99 degrees of freedom, was in that case: at the numbers the rule named, 92 to 100 of the 100 bins expected fewer than 5 detections, and 50 to 68 fewer than 1, at the two settings we examined. A simulation check with 200 samples had shown 76% at one setting, and the page added a margin of 1.25. With 1,000 samples per setting, as few as 91.6% of samples rejected the wrong pattern even with the margin (800 eV, 240 nm), and at five settings examined the test rejected the true pattern in 10 to 19% of samples instead of 5%. The earlier checks, with 40 to 200 samples, could not resolve a shortfall of a few per cent: near 95%, an estimated rate then has a standard error of 3.4 to 1.5 percentage points, too coarse to separate 91.6% from 95% reliably. With 1,000 samples it is 0.7.

Quantica 1.5.0 corrected two more faults, found when the journal version of this paper was reviewed. The exact rule had been applied only with the correct option as true, so its number depended on the answer. Two magnets along the same axis were decided by the floor of 20 atoms, at which three quarters up would have passed for "all up" in 9% of samples. No test failed, because the tests asked the same one-sided question. And the two Bell scores still used the normal approximation, with a margin of 1.25. Exact sums show that its numbers, 40 and 60 pairs, met the 95% for the correct option (95.8% and 97.1%), but until then only 400 seeded samples had checked them.

### Model values wait for the evidence

A model value shown beside the sample can answer a prediction as surely as the explanation can. Before this rule, the Stern–Gerlach page showed the model probability of up at Intermediate level, 0.75 for the magnet at 60°, before the first atom arrived. The Bell test page showed the model score, and the double-slit and measurement-uncertainty pages could draw the expected pattern from the first event. We added the rule while writing this paper, after the comparison with QuVis in Section 2. A model value that bears on a prediction (an expected curve or distribution, a model probability, spread or score) now stays hidden while that prediction is open at the learner's level. It shows a dash and a note that it will appear once the evidence decides. Where no open prediction tests the current setup, the value shows at once, so a higher level still adds.

The rule covers the four pages that show a simulated sample: Stern–Gerlach, Bell test, double slit and measurement uncertainty. Each page's tests check that a value is hidden before the evidence decides and shown after. The *Mathematics* section is treated as reference. It explains the results and may state them, and its heading asks learners to open it after the run. So a learner can still read an answer there before running. We chose not to lock it, so that learners who explore first can still read the mathematics.

### Seeded, replayable runs

Every random outcome in Quantica comes from a seeded generator (`createRandom` in `src/physics/random.ts`). The seed is part of the page's address, so a shared link replays the same sequence of events. This has two uses. A teacher can project the same run a learner saw, including a run that took a surprising course before it was decided. And each experiment's tests can draw thousands of reproducible samples, as above. `Math.random`, which cannot be seeded, is used only to pick a fresh seed; a test checks this.

### What the rule is designed to do, and what remains to be tested

The rule is designed to make one idea visible: a single run, or a short one, does not decide a statistical question, and the number needed depends on how close the alternatives are. Predictions whose closest options lie a quarter apart need 49 atoms. Those whose closest options lie a half apart need the floor of 20, slightly more than the rule's 13 or 17. The number belongs to the prediction: it is the same whichever option the learner picks, and whichever is correct. The rule is also designed to stop the software from judging a prediction on an unlucky short run.

Whether learners take this idea away is an empirical question that this paper does not answer. Research on students' difficulties with quantum concepts (Singh and Marshman 2015), including descriptions of uncertainty as measurement error (Ayene, Kriek and Damtie 2011), suggests that it is worth asking, and a review notes that the teaching of the measurement problem has barely been investigated at secondary and lower undergraduate level (Krijtenburg-Lewerissa et al. 2017). Section 7 proposes an item for the planned study: after the experiment, what does one run of a few events show?

The rule also has costs. It makes some predictions slower to resolve: 49 atoms is a longer wait than 20. And a learner can still read a pattern into an undecided sample, because the card cannot stop them from looking at the screen. How learners experience the wait is a question for the same study.

## 4.3 Saying what kind of result it is

A simulation can look exactly like a measurement. The dots that build up on Quantica's double-slit screen are drawn from a model by a random number generator. On the screen they are indistinguishable from the single-electron detections of a real experiment (Tonomura et al. 1989; Bach et al. 2013). A learner who is not told the difference may leave believing they have seen evidence, when they have seen what a model predicts the evidence would look like. Laboratory videos and photographs raise the opposite problem: the learner may not know what model, if any, the result is being compared with. In both cases the learner cannot judge how much the result shows. This matters most in a subject in which the agreement between model and measurement is the whole argument.

Quantica's response is a rule and a label: every result is said to be one of four kinds, and the page says which.

**Table 4.** The four kinds of result and the label each carries (wording from the English interface).

| Kind | Label's explanation | Example in Quantica |
| --- | --- | --- |
| Published measurement | A real laboratory result, with its source and uncertainty | Millikan's stopping voltages for sodium (photoelectric page) |
| Exact model | An exact prediction under ideal assumptions | Energies of a particle in a box |
| Numerical model | An approximate solution, with its method and limitations | Wave-packet evolution by the Crank–Nicolson method |
| Simulated sample | Random outcomes drawn from a model, not measurements | Detections on the double-slit screen |

### The label on every page

The label sits at the top of each page's *Experiment* section and reads, for example, "Kind of result: **Simulated sample**. Random outcomes drawn from a model, not measurements." It is translated like every other text, so a learner reading in Indonesian or Japanese sees the same distinction. Two tests keep it in place. One fails if any experiment page lacks a label of one of the four kinds. The other, the page-layout test, fails if the label is not inside the *Experiment* section, after the predictions.

Of the ten experiments built, four show an exact model (photoelectric effect, blackbody radiation, particle in a box, harmonic oscillator). Two show a numerical model (wave-packet evolution, tunnelling), and four a simulated sample (double slit, measurement and uncertainty, Stern–Gerlach, Bell test). Three pages place published measurements beside their model, each in a panel with its own label. The photoelectric page compares Millikan's 1916 measurements with Einstein's relation (Millikan 1916). The double-slit page carries two such panels: Davisson and Germer's electron beams (Davisson and Germer 1927) and the C₆₀ interference of Arndt and colleagues (Arndt et al. 1999). The Bell test page shows the loophole-free test of Hensen and colleagues (Hensen et al. 2015). A learner therefore sees the label change within a page, from *simulated sample* to *published measurement*, at the point where the argument moves from what the model predicts to what a laboratory found.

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

Quantum mechanics is unusual among physical theories in that its predictions are among the best tested in science, while what it says about nature is still debated. Textbooks and popular accounts often blur the two. They state an interpretation ("the electron goes through both slits", "the measurement creates the result") in the same voice as an observation or a calculation. Learners can then meet one interpretation as if it were the theory. Students' preferred interpretations vary with how explicitly instructors address interpretation, and when left unattended students often develop their own (Baily and Finkelstein 2010, 2015). A learning app that narrates its experiments faces the same risk, with every sentence it writes.

Quantica's response is to make the kind of each statement explicit. Every experiment page ends with a *Meaning* section in which each statement is marked as one of four kinds (Table 5).

**Table 5.** The four kinds of statement in a Meaning section, with the explanation each group carries on the page, and their numbers across Quantica's ten built experiments.

| Kind | Explanation on the page | Statements |
| --- | --- | --- |
| Observation in the model | What the model on this page shows. It is not a measurement | 10 |
| Observation in the laboratory | What was measured or seen in real experiments | 12 |
| Prediction | What the mathematical model calculates | 13 |
| Postulate | An assumption of the theory, not derived from it | 16 |
| Interpretation | A view of what is really happening, which the experiment does not settle | 10 |

The page groups the statements by kind, always in the same order, under a heading that names the kind in words and explains it. Observations have two headings, so that a simulated result never shares one with a measurement. A *What this model assumes* section follows the four groups. As with every other text, the statements are translated into Indonesian and Japanese.

### An example: the Bell test

The Bell test page shows how the four kinds divide one argument (Figure 4). Its six statements are:

- **Two observations.** In the model, entangled pairs reach a score |S| near 2.8, the hidden-direction model scores about 2, above it only by chance, and every answer card scores exactly 2. In the laboratory, in the real experiment of 2015, Hensen and colleagues measured S = 2.42 ± 0.20 from 245 trials with electron spins 1.3 km apart.
- **Two predictions.** For the singlet state, quantum mechanics predicts E(a, b) = −cos(a − b), and so |S| up to 2√2. Any local model gives an expected |S| ≤ 2. In a local model, each side's result depends only on its own setting and on variables shared at the source, and the settings are chosen independently of those variables. Clauser et al. (1969, inequality (1a)) derived the bound, in an equivalent form, for results that are deterministic functions of those variables, stating both assumptions. Determinism is not needed: random local results obey the same bound, because they can be written as a mixture of determined ones (Brunner et al. 2014, section I.A).
- **One postulate.** Two particles can share one state that is not a pair of states, one for each particle, and the Born rule gives the probabilities of their joint outcomes.
- **One interpretation.** "What the violation tells us about nature is a question of interpretation." The statement says that giving up the idea that results exist before they are measured is not enough, because random local results obey the bound too. If settings are chosen freely and each measurement has one result, the same for everyone, then a result on one side must depend on the setting or the result on the other in a way that nothing shared at the source explains. Pilot-wave theory accepts such an influence; the many-worlds view denies that a measurement has only one result. Both keep the predictions of quantum mechanics, so they agree on every probability on the page and in neither can the correlations carry a message, while models built on questioning the free choice of settings go beyond quantum mechanics as usually stated, and need not make the same predictions.

The two observations stand under separate headings, so the distinction drawn by the result labels (Section 4.3) carries into the Meaning section. Until Quantica 1.5.0 they shared one, although each said where it was made.

Two of these statements were also wrong until that version. The page said that the hidden-direction model stays at or below 2. The bound holds for a local model's expected score, not for every sample: at the page's angles that expected score is exactly 2, so the estimate from a sample exceeds 2 in about half of runs (47% with exactly 49 pairs per combination). This is the confusion of sample and probability that the rule of Section 4.2 addresses. The page also presented giving up predetermined results as sufficient. Both statements carried the right label and passed every test; review of the journal version found them.

### An example: the state after a measurement

The change of state on measurement shows where the boundary between the kinds needs most care. The Stern–Gerlach page states as a postulate that "after a measurement, the atom is described by the state of the outcome found". As a rule for calculating the next probabilities, that is a postulate, and sequential magnets test it. Whether a real wave collapsed, or only our description changed, is an interpretation. The page's interpretation statement says that this is open, and that the postulate "does not say".

### A pattern in the interpretations

Every built experiment has exactly one interpretation statement, and they follow a common pattern. Each sets out at least two answers to an open question. Eight of the ten then say that the views they name make the same predictions; each claim covers only those views, not every interpretation. On the double-slit page, "Whether each electron goes through both slits, follows one path guided by a wave, or has no path at all until it is detected is a question of interpretation. Interpretations that reproduce the predictions of quantum mechanics, as these three do, predict the same pattern." On the measurement and uncertainty page, pilot-wave theory and the Copenhagen interpretation are set side by side, followed by "Both predict the same spreads, and the same uncertainty relation." The other two point beyond the page: the photoelectric statement says that the effect alone does not settle whether photons travel as particles, and the tunnelling statement adds that even how long tunnelling takes has several competing definitions.

This pattern is designed to do two things at once. It shows that the open question is real, so the learner is not handed one interpretation as fact. And it shows that the open question does not touch the predictions the learner has just tested, so it gives no reason to doubt them. No test requires one interpretation per page or this wording; both are the author's practice, and the paper should present them as such.

### What the tests check, and what they cannot

A test (`src/experiments/meaning.test.ts`) checks every experiment's Meaning section for four things:

1. every statement is marked with one of the four kinds;
2. there is at least one observation and at least one prediction, so the section always connects evidence with theory;
3. no interpretation contains words that present it as settled fact: "proves", "proven", "settled", "definitely", "certainly" or "really is";
4. every observation declares its source, the model or a laboratory, in words that agree with it.

The paper should be candid about the limits of checks 3 and 4. They are lists of words, and they catch only the most direct slips. An interpretation can present itself as fact without any of the banned words, and an observation passes check 4 if it opens with "In this simulation", whatever follows. What the tests guarantee is structure: every statement has a kind, and every section has evidence and theory. Whether a statement is honest about its kind still depends on the author, and on review. The tests catch regressions in the obvious cases, which is the role they are designed for.

### Physica's simpler form

Physica's subject needs less of this structure, and has less. Its Meaning sections first list established physics and then, where there is one, a question of interpretation. On the circular orbits page, that question is "Is an orbiting satellite falling?", answered from Newton's picture and from general relativity's. A *What this model assumes* section follows. A test checks that the parts appear in order and that explanations sit only inside Meaning, after the evidence. It does not check the kind of each statement. Glass Qubit treats interpretation as outside its subject and has no Meaning section.

### Why it matters for teaching

The four labels are designed to let a learner see, on every page, which parts of what they have just read rest on the run they made, which on the mathematics, which on assumptions of the theory, and which on views that physicists still disagree about. They are designed to keep the teaching of interpretation from becoming either dogma or relativism. Whether learners use the labels in this way is not known. The planned study (Section 7) could test it with an item that asks learners to sort statements from an unfamiliar experiment into the four kinds.

## 5 Verification

The three apps are checked by automated tests that run on every proposed change, in continuous integration. Two things are tested: that the physics is right, and that the teaching rules of Section 4 hold. Physics tests make up about a third of Physica's and Quantica's suites; most of the rest check teaching rules, languages and the build.

**Table 6.** Automated tests in the archived versions, from a run of each suite.

| App | Tests | Of which physics engine | Test runner |
| --- | --- | --- | --- |
| Physica | 795 in 96 files | 271 in 28 files | Vitest |
| Quantica | 714 in 87 files | 208 in 20 files | Vitest |
| Glass Qubit | 267 in 19 files | Simulator and lessons; not split the same way | Node's built-in test runner |

Each app also runs tests in a real browser in continuous integration. In Physica and Quantica these include automated accessibility checks and an audit of each rendered page in Indonesian and Japanese; Glass Qubit runs its lessons in a browser.

### The physics

The physics of each app lives in an engine of plain TypeScript or JavaScript with no dependence on the interface. In Physica and Quantica a test enforces this separation: it fails if an engine file imports anything from outside the engine. The engine can therefore be tested on its own. The same functions drive the experiments and decide the predictions, and in Physica they also draw the practice graphs and mark the numerical problems. Each app's scientific validation policy sets the layers of testing (Table 7).

**Table 7.** Layers of physics testing, with examples from the suites.

| Layer | What a test checks | Example |
| --- | --- | --- |
| Input domain | A model rejects inputs outside its stated range instead of returning a plausible-looking number | `eventsToTellApart` refuses identical options, which no sample can separate |
| Exact limits | Special cases with known answers | Physica's cosmology matches the closed form t = a²/(2H₀) for a radiation-only universe |
| Numerical against exact | A numerical method agrees with an exact solution, and converges at its expected order | Quantica's Crank–Nicolson solver reproduces the exact spreading free Gaussian, and converges at second order when the grid and time step are halved together |
| Independent benchmarks | Agreement with a separate method or with textbook values | Physica's orbits agree with a direct numerical integration of Newton's law |
| Conservation and invariants | Quantities that must not change, do not | Physica: the work–energy theorem, with negative friction work. Quantica: the norm is preserved to 10⁻¹⁰ over a full run |
| Statistics | Sampled frequencies converge to the model's probabilities, with fixed seeds; decision rules match exact sums | Quantica's Born-rule tests; `decisionAccuracy` against the binomial formula |
| Published data | Each empirical value reproduces something its source printed | Millikan's nine slopes reproduce his printed mean (Section 4.3) |

Quantica adds eight quantum safeguards that every model must meet: probability and state normalisation, Hermitian observables, Born-rule consistency, unitary evolution, numerical accuracy, boundary conditions and reproducibility. Each has a stated tolerance, for example 10⁻¹² for normalisation of closed-form states. A test that needs a looser tolerance must say why, next to the test.

Glass Qubit's simulator is tested in the same spirit: every gate matrix is unitary, and identities such as H·Z·H = X hold on random states.

### The teaching rules

What is less common is that the apps also test their teaching claims. Examples, all from Physica and Quantica unless stated:

- **Honest coverage.** A module may list a topic as covered only if a test names the experiment predictions in which learners test it. A new claim without one fails, and so does removing a prediction that backs a claim.
- **One page layout.** Every experiment page has the same sections in the same order. Explanations appear only inside *Meaning*, after the evidence, never above the predictions.
- **Statistical decisions.** Each statistical prediction's decision number is checked by seeded simulation and, where an exact sum exists, by that sum with each option in turn as the truth (Section 4.2).
- **Result kinds and Meaning.** Every page shows a result label; every Meaning section is checked as described in Sections 4.3 and 4.4.
- **Practice is checked by the engine.** Every answer to a Physica numerical problem is recomputed by the physics engine and must agree to within half the tolerance used to mark learners' answers.
- **Lessons give the results they promise.** Each Glass Qubit lesson's checks are run against the simulator with the lesson's intended steps; a lesson that measures is run with 16 seeds, so a check that holds only for lucky outcomes fails. A second test confirms that the checks fail when the steps are skipped, except in lessons designed to end where they start, so no check is trivially true.
- **Languages.** Every interface text exists in all three languages. A static audit and a rendered audit fail on any English left in an Indonesian or Japanese page, accessible labels included. Share links and formulas keep English digits in every language, and a test checks this.

### A test that found a gap

The coverage rule shows what testing teaching claims can catch. It was first written for one module's work-and-energy topics. When the relativity and cosmology modules were added, those modules listed topics as covered that only practice questions supported; no experiment let learners predict and see evidence for them. The rule was then widened to every module, so that a claim of coverage now needs a named prediction behind it. This is the teaching counterpart of the double-slit margin in Section 4.2: in both cases the project's own checks found that a claim went further than the evidence, and the claim was brought back into line.

### Honest testing records

The rule that claims must match evidence also covers the project's own process. Every pull request lists the checks run before review, and a workflow checks that list. A box may be ticked only if the check was done. A check that could not be done stays unticked with the reason on the same line, and a ticked box that says it was not done fails the workflow.

### What the tests do not establish

Passing tests show that the code agrees with specified equations, limits, benchmarks and published values. They do not show that the chosen model describes the real system, and they are not expert review. Physica's validation policy says so in its first paragraph. The tests were also written by the person who wrote the apps, so they share the author's understanding, including any misunderstanding. An independent review of the physics by a physicist outside the project would address this, and could be reported here if it is done before submission. No such review has been done yet.

## 6 Languages, privacy and access

The apps are meant for schools and self-learners well beyond the English-speaking world. This section describes the choices that make that possible. Each is a principle in the family document, and most are checked by tests.

### Three complete languages

All three apps run in English, Bahasa Indonesia and Japanese. Every word a learner reads or hears is translated, including the labels that screen readers announce. Accessible labels are built from translated templates with slots, never by joining translated words with English ones such as "versus". Physica and Quantica check this twice: an audit of the source fails on English left in a template, and an audit of every rendered page in Indonesian and Japanese fails on English that reaches the learner. Glass Qubit's tests check that each translation has the same keys and markup as the English text, and render the app in a generated pseudo-language, in which any text that bypasses translation stands out.

Every page has an address in each language. Physica and Quantica write each page in each language as a separate file when they build, so a search engine finds every page in every language; Glass Qubit, a single page, names the language with `?lang=ja`. All three apps read `?lang=`, so a link between them carries the learner's language.

For Quantica and Glass Qubit, Indonesian and Japanese glossaries fix how each physics term is translated. Quantica's tests read its glossaries and fail when a translation renders a listed term differently. Physica has no glossary yet.

### Formulas hold symbols, not words

A formula reads the same in every language. It holds symbols, numbers with English digits and international unit symbols, and the translated sentence beside it defines each symbol ("where *f*ₑ is the emitted frequency"). A word inside a formula either becomes a symbol or moves into the sentence. Standard abbreviations that Indonesian and Japanese texts also write unchanged, such as GR, may stay. Physica and Quantica each keep a short list of the unit symbols, abbreviations and operator names they use, and a test reads every TeX formula in the source and fails on any other word. The rule costs little and suits any multilingual project that writes mathematics.

### Numbers come in three kinds

Text a learner reads uses the language's number format. A link's parameters are data and keep plain digits (8848, not 8,848), so a shared link works whatever the language of the person who opens it. TeX also keeps English digits. Physica and Quantica each have a test that checks share links and mathematics in every language.

### Privacy

None of the apps has accounts, tracking or analytics, and nothing about a learner is ever sent anywhere. Each app keeps what it needs in the browser, and no more:

- **Physica** keeps the learner's progress, the experiments they have explored, for the session only. The learner may opt in to remembering it on their device.
- **Glass Qubit** does the same with its tally of first predictions.
- **Quantica** stores only the chosen language, theme and level. Predictions and runs are gone when the page closes.

Whenever remembering is on, the app shows a visible "Forget progress on this device" control and a note that on a shared or school device the next person will see the progress. Practice answers stay in page memory, and Physica's practice is never scored.

This choice also limits research. The apps collect nothing that a study could analyse. Physica's anonymous assessment pilot is the one exception, and it exports only aggregate results. The study in Section 7 therefore has to gather its data outside the apps, with the consent that requires.

### Access

The apps are free, need no installation, and are static pages that any modern browser can open. They work from the keyboard, give text descriptions for visual results, and never use colour alone to carry meaning. Physica's and Quantica's browser tests run automated accessibility checks (axe, with the WCAG 2.1 A and AA rules) on every experiment page. Glass Qubit's browser tests check that text contrast meets WCAG AA (at least 4.5:1) and that every action is announced to screen readers together with the outcome it leaves. Automated checks catch only some barriers. The repositories record no testing with learners who use assistive technology, and the paper should say so.

## 7 Limitations and planned evaluation

The main limitation is simple: no learner has yet been studied using any of the three apps. This paper therefore makes no claim that they improve learning. It describes what the apps are designed to do and how the design is checked, and this section sets out the study that would test the design.

### Limitations

**No learner data.** Physica has an in-app assessment pilot, with items, a scoring rubric and an export of aggregate results, but it has not yet been run with a class. Quantica and Glass Qubit have no assessment of their own. Nothing in Sections 3 to 6 is evidence of learning.

**The designer describes the design.** The author built the apps and wrote this paper, so the rationale in Section 4 is the designer's account, not an independent evaluation. The same holds for the tests (Section 5): they were written by the person who wrote the code, and agree with the models the author specified. They are not expert review of the physics. No independent review has been done yet.

**Some rules are enforced only in part.** The prediction card enforces evidence before explanation, but only asks for prediction before running: a learner who runs an experiment first and predicts afterwards sees the explanation as soon as they commit (Section 4.1). Glass Qubit's lessons hold the order more strictly, but only since December 2026. The Meaning test checks that every statement has a kind, and searches interpretations for a short list of words that present them as settled fact. It cannot judge whether a statement is honest about its kind (Section 4.4). The decision numbers assume that one of the options offered is true, and most are set by a chosen minimum (Section 4.2).

**The family is uneven.** Only Quantica labels the kind of each result (Section 4.3). Only Quantica marks four kinds of Meaning statement; Physica uses a simpler form, and Glass Qubit has no Meaning section. Physica has a test that every experiment adds predictions at each level; Quantica does not, and three of its experiments add no Advanced prediction (Section 4.1). Glass Qubit is built differently from the other two and shares no code with them.

**The apps are at different stages.** Physica and Glass Qubit have been live the longest. Quantica is the newest, and one of its planned experiments, the hydrogen atom, is not yet built. Counts in this paper are those of the archived versions (Section 9).

### Planned evaluation

The study below is a plan. It has not been run, and no results are reported.

**Design.** A pre-test and post-test with a comparison group: classes that meet the same topic through another simulation without the enforced cycle, such as a PhET simulation (Wieman, Adams and Perkins 2008), or through a standard teacher demonstration. Classes, not individual learners, would be assigned to each condition, and the analysis would take that clustering into account. A comparison with a different simulation cannot say which rule made a difference, so for Quantica's statistical rule the conditions would instead be two versions of Quantica, one of which unlocks its explanation after any run. A small think-aloud study would come first, to show how learners read "not decided yet". A delayed post-test, two to four weeks later, would show whether any difference lasts.

**Instruments.** Established instruments rather than new items: selected items of the Force Concept Inventory (Hestenes, Wells and Swackhamer 1992) for Physica's *Force, mass and acceleration* and *Force Lab*, compared between groups rather than read as a measure of each learner, since its authors advise against giving great weight to individual items; the Relativity Concept Inventory (Aslanides and Savage 2013) for *Length contraction*; and the Quantum Mechanics Conceptual Survey (McKagan, Perkins and Wieman 2010) for Quantica. Its authors recommend that survey as a post-test only and validated it mainly with sophomore-level university students, so for Quantica it would compare groups after the experiment rather than measure a gain, and its fit to Quantica's beginners would have to be checked first. Physica's pilot uses five new items per session: two before the experiment, two parallel items after it and one in a changed context, with a facilitator-scored written explanation. These have not been validated and would be kept only as a secondary measure.

**Setting.** Indonesian and Japanese classrooms as well as English-speaking ones. The three complete languages (Section 6) make this possible. They also make it a test of the translations: results that differ sharply between languages would point to the translation before the physics.

**Questions for the design principles.** Beyond overall gains, the study would include items aimed at each principle:

- **Statistical evidence (Section 4.2).** After a statistical experiment, learners are shown the result of one short run and asked what it shows. Do learners who had to wait for enough events judge it differently from those who did not? Classroom observation or short interviews would show how learners experience the wait.
- **Result labels (Section 4.3).** Do learners notice the labels? Asked whether a simulated pattern is evidence for the model that produced it, do they answer differently from the comparison group?
- **Kinds of Meaning statement (Section 4.4).** Can learners sort statements from an experiment they have not used into observation, prediction, postulate and interpretation?
- **Predict, then evidence (Section 4.1).** How often do learners run an experiment before predicting, which the card permits? Since the apps record nothing, this would be observed, not logged. Results would be analysed by the class each learner was assigned to, including learners who skip predicting, and predictions would be written on paper before each run, so the share made before running can be reported. Running a fresh sample cannot unlock an explanation sooner, but it can show a learner another sample; observers would note how often they resample.

**Ethics and privacy.** Each setting would need the approval it requires: from the school, from guardians, or from a research ethics committee. Participation would be voluntary and anonymous. The apps send nothing about a learner (Section 6), so all data would be collected on paper or in the pilot's aggregate export, with the consent the setting requires. The pilot's own acknowledgement screen does not replace that approval.

## 8 Conclusion

We have described three learning apps built on one set of design principles, and the tests that hold those principles in place. None of the principles is tied to these apps' subjects. Each can be stated as a rule that other developers of simulations could adopt:

1. **Ask for a prediction, and withhold the explanation until a run has tested it.** The rule needs only a test, for each prediction, that says when its evidence is in. Software can enforce the second half, evidence before explanation, without locking exploration (Section 4.1).
2. **Let a prediction about random outcomes declare how many events decide it.** Choose the number so that the options can be told apart whichever is true, say where a minimum is chosen by judgement, and say that the sample is too small until then. A single lucky run then cannot decide a prediction, and the software never tells a learner they were wrong on the strength of an unlucky one (Section 4.2).
3. **Label the kind of every result.** A published measurement, an exact model, a numerical model and a simulated sample look alike on a screen. A label at the moment the learner sees the result keeps a simulation from being taken for evidence (Section 4.3).
4. **Mark the kind of every interpretive statement.** Separating observation, prediction, postulate and interpretation lets a page discuss contested questions without teaching one answer as fact. Keep what a model shows apart from what a laboratory measured (Section 4.4).

These rules cost little to state, but they are easily lost as an app grows. Written as automated tests, beside tests of the physics, they are checked on every change (Section 5). The same holds for the family's languages and privacy (Section 6). The family applies the rules unevenly. Only Quantica applies all four, and extending the result labels to Physica is the most direct next step for the software.

Whether the design helps learners is not known. No learner has yet been studied using any of the apps, and this paper claims no learning gains. The next step is the classroom study in Section 7: a comparison with an established simulation or demonstration, measured with established instruments, in Indonesian and Japanese classrooms as well as English-speaking ones, with items aimed at each of the four rules.

### Figures

The figures are in [`figures/`](figures/), with a note on how each was made and from which version of each app.

- **Figure 1** ([`figure-1-prediction-stages.png`](figures/figure-1-prediction-stages.png)). One prediction in each app, in three stages: predicting, waiting for the evidence, and after it. Physica's *Circular motion and orbits* card; Quantica's Stern–Gerlach card, which says after 10 of 20 atoms that nothing is yet known about the prediction; and Glass Qubit's *Superposition* lesson, whose verdict appears only after "Show me" (Sections 3, 4.1 and 4.2).
- **Figure 2** ([`figure-2-page-parts.svg`](figures/figure-2-page-parts.svg)). The parts of an experiment page in order, with the point where the explanation unlocks, and the shorter order of a Glass Qubit lesson (Section 4.1).
- **Figure 3** ([`figure-3-events-needed.svg`](figures/figure-3-events-needed.svg)). The number of events needed to tell a predicted probability of 0.5 from an alternative, against the gap between them, computed with Quantica's own exact rule, with the 13 and 49 examples and the Stern–Gerlach page's floor of 20 atoms marked; the steps come from whole-number counts (Section 4.2).
- **Figure 4** ([`figure-4-bell-meaning.png`](figures/figure-4-bell-meaning.png)). The Meaning section of Quantica's Bell test page, with its four kinds of statement (Section 4.4).

## 9 Declarations

This section collects the statements journals ask for, as confirmed by the author.

### Software availability

All three apps are free to use in a web browser, and their source code is public under the MIT licence:

| App | Source | Live site | Archived version |
| --- | --- | --- | --- |
| Physica | https://github.com/bowo-prasetyo/physics-lab | https://bowo-prasetyo.github.io/physics-lab/ | 1.0.1, https://doi.org/10.5281/zenodo.25528790 |
| Quantica | https://github.com/bowo-prasetyo/quantum-mechanics | https://bowo-prasetyo.github.io/quantum-mechanics/ | 1.5.0, https://doi.org/10.5281/zenodo.25519977 |
| Glass Qubit | https://github.com/bowo-prasetyo/quantum-lab | https://bowo-prasetyo.github.io/quantum-lab/ | 1.1.0, https://doi.org/10.5281/zenodo.25476327 |

The paper describes these versions, released on GitHub and archived on Zenodo in December 2026, Glass Qubit on the 21st and Physica and Quantica on the 22nd (Prasetyo 2026a, 2026b, 2026c). The live sites change as the apps are developed; the archived versions do not. The figures record the exact commits they were made from (see *Figures*). The automated tests that Section 5 reports are part of each repository and run on every change.

### Data availability

No data about learners were collected for this paper, and the apps collect none (Section 6). The numbers the paper reports about the apps (counts of experiments, predictions and tests, the events that decide each prediction, and Figure 3) come from the apps' own code and tests, and can be regenerated from the archived versions; the figures' note gives the steps for the figures. The empirical values the apps use are listed with their sources in Physica's and Quantica's scientific validation policies, which are part of the repositories (Section 4.3).

### Ethics

This paper reports no study with human participants, so no ethics approval was needed for it. The study planned in Section 7 would need the approval each setting requires, from the school, from guardians or from a research ethics committee, before any data are collected.

### Use of AI tools

The apps were developed with the help of AI tools. ChatGPT (OpenAI) was used to brainstorm and design the first draft of the apps, and the apps were built with the help of an AI coding assistant, Claude Code (Anthropic). Commits it helped to write are marked as such in the version history; in the archived versions these are 119 of 1,134 commits in Physica, 51 of 99 in Quantica and 59 of 202 in Glass Qubit. Unmarked commits may also have involved it. The same assistant helped to draft this paper, review drafts of it and of the journal version, make its figures, and check its summaries of other works against their sources (Section 2). Neither tool is an author. The author reviewed, validated and critically assessed all AI-assisted outputs, and takes full responsibility for the content. The cited sources were checked against their full texts or published abstracts (Section 2), with these exceptions: White and Gunstone (1992) was seen only in the publisher's preview, and Tversky and Kahneman (1971) has so far been confirmed only from search records. The journal version gives its own statement, in the form IOP Publishing asks for ([EJP_MANUSCRIPT.md](EJP_MANUSCRIPT.md), Acknowledgements).

### Conflicts of interest and funding

The author declares no conflicts of interest. This work received no funding. The apps are free and open source, and have no accounts or tracking (Section 6).

## References

Articles and books were checked against Crossref in December 2026; each DOI resolves to the work cited. Tversky and Kahneman (1971), added later, has so far been confirmed only from search records and is still to be read. The three apps are cited by their versions archived on Zenodo, and the family document from the archived Physica version; the same text is in the other two. Neither Quirk nor IBM Quantum Composer has a DOI: Quirk is cited by its source repository and release, and IBM Quantum Composer, a hosted service without public versions, by its address and IBM's documentation, with the date accessed.

- Arndt M, Nairz O, Vos-Andreae J, Keller C, van der Zouw G and Zeilinger A 1999 Wave–particle duality of C60 molecules *Nature* **401** 680–2 https://doi.org/10.1038/44348
- Aslanides J S and Savage C M 2013 Relativity concept inventory: development, analysis, and results *Phys. Rev. ST Phys. Educ. Res.* **9** 010118 https://doi.org/10.1103/PhysRevSTPER.9.010118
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
- Finkelstein N D, Adams W K, Keller C J, Kohl P B, Perkins K K, Podolefsky N S, Reid S and LeMaster R 2005 When learning about the real world is better done virtually: a study of substituting computer simulations for laboratory equipment *Phys. Rev. ST Phys. Educ. Res.* **1** 010103 https://doi.org/10.1103/PhysRevSTPER.1.010103
- Gidney C 2019 *Quirk: a drag-and-drop toy for exploring and understanding small quantum circuits* version 2.3, software (Apache-2.0 licence; source repository last changed January 2022) https://github.com/Strilanc/Quirk; online at https://algassert.com/quirk
- Hake R R 1998 Interactive-engagement versus traditional methods: a six-thousand-student survey of mechanics test data for introductory physics courses *Am. J. Phys.* **66** 64–74 https://doi.org/10.1119/1.18809
- Hensen B *et al* 2015 Loophole-free Bell inequality violation using electron spins separated by 1.3 kilometres *Nature* **526** 682–6 https://doi.org/10.1038/nature15759
- Hestenes D, Wells M and Swackhamer G 1992 Force concept inventory *Phys. Teach.* **30** 141–58 https://doi.org/10.1119/1.2343497
- Hoeffding W 1963 Probability inequalities for sums of bounded random variables *J. Am. Stat. Assoc.* **58** 13–30 https://doi.org/10.1080/01621459.1963.10500830
- IBM Quantum 2025 *IBM Quantum Composer* hosted software, https://quantum.cloud.ibm.com/composer; documentation: IBM Quantum Composer guide, https://quantum.cloud.ibm.com/docs/en/guides/composer (both accessed December 2026)
- Kearney M 2004 Classroom use of multimedia-supported predict–observe–explain tasks in a social constructivist learning environment *Res. Sci. Educ.* **34** 427–53 https://doi.org/10.1007/s11165-004-8795-y
- Kearney M, Treagust D F, Yeo S and Zadnik M G 2001 Student and teacher perceptions of the use of multimedia supported predict–observe–explain tasks to probe understanding *Res. Sci. Educ.* **31** 589–615 https://doi.org/10.1023/A:1013106209449
- Kohnle A, Bozhinova I, Browne D, Everitt M, Fomins A, Kok P, Kulaitis G, Prokopas M, Raine D and Swinbank E 2014 A new introductory quantum mechanics curriculum *Eur. J. Phys.* **35** 015001 https://doi.org/10.1088/0143-0807/35/1/015001
- Kohnle A, Baily C, Campbell A, Korolkova N and Paetkau M J 2015 Enhancing student learning of two-level quantum systems with interactive simulations *Am. J. Phys.* **83** 560–6 https://doi.org/10.1119/1.4913786
- Kohnle A and Rizzoli A 2017 Interactive simulations for quantum key distribution *Eur. J. Phys.* **38** 035403 https://doi.org/10.1088/1361-6404/aa62c8
- Krijtenburg-Lewerissa K, Pol H J, Brinkman A and van Joolingen W R 2017 Insights into teaching quantum mechanics in secondary and lower undergraduate education *Phys. Rev. Phys. Educ. Res.* **13** 010109 https://doi.org/10.1103/PhysRevPhysEducRes.13.010109
- McKagan S B, Perkins K K, Dubson M, Malley C, Reid S, LeMaster R and Wieman C E 2008 Developing and researching PhET simulations for teaching quantum mechanics *Am. J. Phys.* **76** 406–17 https://doi.org/10.1119/1.2885199
- McKagan S B, Perkins K K and Wieman C E 2010 Design and validation of the Quantum Mechanics Conceptual Survey *Phys. Rev. ST Phys. Educ. Res.* **6** 020121 https://doi.org/10.1103/PhysRevSTPER.6.020121
- Millikan R A 1916 A direct photoelectric determination of Planck's "h" *Phys. Rev.* **7** 355–88 https://doi.org/10.1103/PhysRev.7.355
- Prasetyo B 2026a *Physica: interactive experiments on space, time and motion* version 1.0.1, software (MIT licence), Zenodo https://doi.org/10.5281/zenodo.25528790
- Prasetyo B 2026b *Quantica: interactive experiments on the foundations of quantum physics* version 1.5.0, software (MIT licence), Zenodo https://doi.org/10.5281/zenodo.25519977
- Prasetyo B 2026c *Glass Qubit: a 1-, 2- and 3-qubit quantum computing lab* version 1.1.0, software (MIT licence), Zenodo https://doi.org/10.5281/zenodo.25476327
- Prasetyo B 2026d Sister apps: Physica, Quantica and Glass Qubit, family document `docs/product/FAMILY.md` in Prasetyo (2026a) https://doi.org/10.5281/zenodo.25528790
- Singh C and Marshman E 2015 Review of student difficulties in upper-level quantum mechanics *Phys. Rev. ST Phys. Educ. Res.* **11** 020117 https://doi.org/10.1103/PhysRevSTPER.11.020117
- Sokoloff D R and Thornton R K 1997 Using interactive lecture demonstrations to create an active learning environment *Phys. Teach.* **35** 340–7 https://doi.org/10.1119/1.2344715
- Styer D F 1996 Common misconceptions regarding quantum mechanics *Am. J. Phys.* **64** 31–4 https://doi.org/10.1119/1.18288
- Tonomura A, Endo J, Matsuda T, Kawasaki T and Ezawa H 1989 Demonstration of single-electron buildup of an interference pattern *Am. J. Phys.* **57** 117–20 https://doi.org/10.1119/1.16104
- Tversky A and Kahneman D 1971 Belief in the law of small numbers *Psychol. Bull.* **76** 105–10 https://doi.org/10.1037/h0031322
- White R and Gunstone R 1992 *Probing Understanding* (first published 1992; Routledge edition 2014) https://doi.org/10.4324/9780203761342
- Wieman C E, Adams W K and Perkins K K 2008 PhET: simulations that enhance learning *Science* **322** 682–3 https://doi.org/10.1126/science.1161948
- Wieman C E, Perkins K K and Adams W K 2008 Oersted Medal Lecture 2007: interactive simulations for teaching physics: what works, what doesn't, and why *Am. J. Phys.* **76** 393–9 https://doi.org/10.1119/1.2815365
- Wilson E B and Hilferty M M 1931 The distribution of chi-square *Proc. Natl Acad. Sci.* **17** 684–8 https://doi.org/10.1073/pnas.17.12.684
