# Submitting to the European Journal of Physics

The paper is prepared for the *European Journal of Physics* (EJP), published by IOP Publishing for the European Physical Society. The manuscript is [EJP_MANUSCRIPT.md](EJP_MANUSCRIPT.md). It is a focused version of [the family paper draft](FAMILY_PAPER_DRAFT.md), which stays as the extended account and is cited from the archived Physica version.

The requirements below were read from IOP's author guidelines for EJP, the journal's *About* page and IOP's ethical policy, in December 2026. Check them again before submitting, since journals change them.

## What the journal asks, and where the manuscript stands

| Requirement | What EJP says | In the manuscript |
| --- | --- | --- |
| Scope | Articles must say how the material is situated in higher education, how it advances physics in higher education, how it is useful to physics education, and the intended level (undergraduate or graduate). Physics education research reports "explicitly exclude pre-university levels". | Section 1 states the level: first-year undergraduate courses in modern physics or introductory quantum mechanics, and students learning on their own. Secondary school is mentioned once, as also possible. Fits "reports of new developments in physics curricula and the techniques for teaching physics". |
| Article type and length | Papers: "typically no more than 4000 words". Longer papers may be considered if the length is clearly justified. | About 4,700 words of text, plus three tables, three figures and the references: over the typical length. Justify the length in the cover letter or cut further. Focused on Quantica's three rules; Physica and Glass Qubit appear only as context. |
| Abstract | Not normally more than 300 words; no references, figure or table numbers, equations or undefined abbreviations. | Under 300 words; none of those. |
| Structure | Introduction, methods, results and discussion, with acknowledgements before the references. | Introduction, related work, the application, the three rules, testing, limitations and planned evaluation, conclusion. A design paper has no results from students; section 8 says so. |
| Tables | Numbered, referred to as "table 1"; no colour in tables. | Three tables, plain. |
| Figures | Numbered in order of mention; captions in the text and self-contained; preferred formats EPS or PDF, also PNG; standard fonts; text 8–12 pt at final size (8.5 cm or 15 cm wide); colour not the only carrier of meaning. | Figures 1 and 3 are PNG screenshots, Figure 2 is SVG. Before submission: convert Figure 2 to PDF and check its text size at 8.5 cm. |
| Format | Any format; one PDF for review, with figures and tables embedded at their place, font at least 12 pt. LaTeX and Word templates are optional. | Markdown here; to be converted to a PDF (or the IOP template) at submission. |
| Language | English; no Chinese, Japanese or Korean characters in the body or references. | None. Indonesian and Japanese are named, not quoted. |
| Peer review | Single-anonymous: the PDF names the authors and their institutions. | Bowo Prasetyo, independent researcher. The email is added only in the submitted PDF, so that it stays out of this public repository. |
| Conflicts of interest and funding | Must be disclosed in the acknowledgements, with funder and grant number. | None, declared in the acknowledgements. |
| Use of AI tools | Allowed for research, code, drafting text and literature search, with a separate AI disclosure statement in the acknowledgements naming the tool, how it was used and how the authors verified it. Authors must verify every cited source against the original, and the literature review must reflect their own assessment. References to non-existent work usually lead to rejection. | An AI disclosure statement close to IOP's template is in the acknowledgements, confirmed by the author before the sentences on draft review and on source checks were revised: it names ChatGPT (OpenAI), used to brainstorm and design the first draft of the applications, and Claude Code (Anthropic). IOP's template also asks for each tool's version; add it if known. Every reference has a DOI that resolves; twenty-one works were checked against their full texts (see the family paper draft). |
| Ethics | An ethical statement where research involves people. | States that no research with human participants is reported. |
| Preprints | A preprint may be posted anywhere, provided copyright is not transferred and no exclusive licence is granted. | The draft in this public repository is compatible with that policy. |
| Charges | Publication on a subscription basis is free. Gold open access costs £2655, €3050 or $3665 (excluding VAT); authors from many lower and middle income countries may get a discount. No submission charge. | The author's choice. |
| Keywords and ORCID | Keywords are asked for at submission; ORCID iDs are recommended. | Six keywords are given under the title. |
| Video abstract | Optional, within three weeks of acceptance. | Not planned. |

## For the author to do before submitting

1. Add the corresponding author's email to the author line in the submitted PDF, and an ORCID iD if wanted. (Name and affiliation are done.)
2. Done: no conflicts of interest, no funding and no other acknowledgements; the acknowledgements section holds those declarations and the AI disclosure statement.
3. The AI disclosure statement is confirmed. Add the tools' versions if known.
4. Read the cited works the related-work section relies on, so that its assessment is the author's own, as IOP's policy requires. Four were added after the full-text checks and have been confirmed only from search records, not read: Gerlach and Stern (1922), Tversky and Kahneman (1971), Zhu and Singh (2011) and Miller et al. (2013). White and Gunstone (1992) was seen only in preview. The AI disclosure names these five as exceptions. IOP requires every cited source to be verified against the original, so read them, and any other source seen only as an abstract, then replace that sentence with "verified every cited source against the original" before submitting; or remove a source that cannot be read.
5. Release and archive a new Physica version, and cite it. The manuscript points to the family paper draft as archived in Physica 1.0.0, whose copy still describes the earlier decision rule and makes the claims the review corrected; the script for the exact sums is not in that version either.
6. Decide whether to arrange an independent review of the physics before submission (an open question in the outline).
7. Convert the manuscript to a PDF with the figures embedded, and Figure 2 to PDF; check figure text sizes.
8. Choose subscription or open access publication.
9. Submit through the journal's online system, choosing the article type *Paper* and the subject section *Quantum physics and quantum mechanics* (or *Physics education research*).

## Draft cover letter

> Dear Editor,
>
> Please consider our manuscript "Waiting for the evidence: design rules for predictions, results and interpretation in an interactive quantum physics simulation" for publication as a Paper in the *European Journal of Physics*.
>
> The manuscript describes three design rules for interactive simulations of quantum experiments, as implemented in Quantica, a free, open-source browser application intended for first-year undergraduate courses in modern physics and introductory quantum mechanics. The first rule lets a prediction about random outcomes declare how many events decide it, computed from the options it must tell apart, so that no student is told they are right or wrong on the strength of a short run. The second labels every result as a published measurement, an exact model, a numerical model or a simulated sample. The third marks every statement about an experiment's meaning as an observation, a prediction, a postulate or an interpretation. Each rule is enforced by automated tests, and the paper reports where they fell short: an earlier statistical rule whose checks used too few samples to expose its failure, and faults in the text that only review found.
>
> We believe the paper is useful to university teachers of quantum physics and to developers of simulations, who can adopt the rules at little cost, and that it complements the QuVis and PhET work published in this journal and elsewhere. It is a design paper: the application has not yet been evaluated with students, the manuscript claims no learning gains, and it sets out the study that would test the design. The software is archived with DOIs.
>
> The manuscript has not been published elsewhere and is not under consideration by another journal. An extended account of the design is publicly available in the software's repository. The use of an AI assistant is disclosed in the acknowledgements.
>
> Yours sincerely,
>
> Bowo Prasetyo
