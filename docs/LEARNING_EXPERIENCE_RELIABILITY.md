# Learning experience reliability gates

These P0 checks complement scientific validation and localization; they do not replace expert review or assistive-technology testing.

## Automated browser coverage

- The experiment route manifest is checked against the canonical IMPLEMENTED_EXPERIMENTS catalogue. A new experiment cannot silently escape browser coverage.
- Chromium visits every experiment route (15) at 390 × 844 mobile and 1365 × 900 desktop viewports.
- Each route must render one primary heading, the four learning sections, a valid document language, no horizontal overflow, no uncaught page errors, and visible controls with accessible names.
- Each experiment is exercised by activating its primary run/launch/measure action and verifying that learner-visible output changes.
- Firefox and WebKit run representative 3D, mechanics, relativity, gravity and cosmology routes at the mobile viewport.

## Accessibility and screen-reader support

The browser gate runs axe-core against WCAG 2.1 A/AA rules on every experiment route. Serious and critical findings fail CI. Semantic smoke checks cover the main landmark, one primary heading, control names, document language and keyboard focus.

Automated accessibility is not a screen-reader certification. Before a release that changes shared experiment controls or page structure, manually test:
- NVDA with Firefox on Windows.
- VoiceOver with Safari on macOS or iOS.
- Keyboard-only operation, including sliders, disclosures, tables and prediction controls.
- Zoom/reflow at 200% and 400%, visible focus, contrast, and reduced-motion behavior.

Record browser, assistive-technology version, route, result and defects in the pull request. Do not claim screen-reader compatibility solely because axe passes.

## Low-powered device budget

The performance gate runs representative heavy routes in Chromium at a 390 × 844 mobile viewport, 4× CPU slowdown, reduced motion and a simulated data-saving connection hint (the browser's network throughput is not throttled). Initial guardrails:
- DOMContentLoaded no more than 20 seconds.
- Total transferred resource bytes no more than 12 MiB per route.
- No more than 10,000 DOM nodes.
- Main content must become visible.

These are regression ceilings, not a claim that all low-end phones meet a particular frame rate. Review real-device responsiveness, interaction latency, battery use and WebGL fallback separately. Update budgets only with recorded measurements and an explanation.

## Numerical and graph validation

Independent analytic checks cover:
- A circular orbit's plotted radius and specific orbital energy.
- Elliptical orbit points against the conic equation.
- Vacuum projectile positions and range against the closed-form trajectory.
- The slope and zero residual of an exact Hubble-law data set.

These checks complement the existing independent numerical benchmarks and physics-engine tests. Graph data must be derived from the same documented model as the learner-facing result, retain SI units internally, and be checked against an independent analytic value or invariant. When a graph changes, verify axis quantity, units, direction, domain, plotted samples, and the interpretation question that consumes it.

## CI commands

- npm test
- npm run build
- npm run test:browser
- npm run test:performance

Browser CI installs Playwright and axe-core ephemerally after npm ci; they are not runtime dependencies of the shipped application.
