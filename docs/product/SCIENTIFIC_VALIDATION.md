# Scientific validation policy

This document describes what the physics-engine tests establish and what they do
not establish. A passing test suite is evidence that an implementation agrees
with specified equations, limits and independent benchmarks; it is not a
substitute for expert review or experimental validation.

## Validation layers

1. **Domain and units.** Reject inputs outside a model's stated domain rather
   than silently returning NaN, infinity or a plausible-looking number.
   Keep units and sign conventions in public function documentation.
2. **Analytical limits.** Test exact special cases (zero speed, weak field,
   circular orbit, zero scatter, matter-only and radiation-only expansion).
3. **Independent benchmarks.** Compare against textbook values or a separate
   numerical method, not only another function that shares the same formula.
4. **Conservation and invariants.** Check momentum/energy conservation,
   spacetime interval invariance, the work–energy theorem and other applicable
   invariants across representative inputs.
5. **Pedagogical claims.** A topic is not marked as covered merely because a
   formula or practice question mentions it; the experiment must let learners
   make a prediction and observe evidence.

## Input-domain safeguards

The cosmology engine requires finite, positive scale factors and a finite, positive Hubble constant. Radiation, matter and cosmological-constant density parameters must be finite and non-negative; the derived curvature parameter may still be positive, zero or negative. Synthetic Hubble samples require a valid positive distance interval and finite noise parameters. A fit requires at least two galaxies with finite positive measured distances and finite observed speeds; negative observed speeds remain valid because nearby peculiar motion can overcome the Hubble recession component.

## Existing benchmark coverage

The physics-engine tests include independent or limiting checks for:

- Newtonian kinematics, vector algebra and Galilean transformations.
- Relativistic Lorentz factors, velocity addition, momentum and collision
  limits; length contraction and spacetime invariants.
- Pendulum small-angle and finite-amplitude periods, plus numerical integration
  behaviour and energy error.
- Newtonian orbital speeds and periods, Kepler scaling, escape speed, and
  comparison of predicted orbits with a separate RK4 integration.
- Schwarzschild radius, clock rates, gravitational redshift, GPS corrections,
  proper radial distance and the weak-field limit.
- FLRW expansion against exact radiation-only, matter-only, de Sitter and
  flat matter-plus-cosmological-constant solutions.
- Comoving distances, particle horizons and event horizons against the exact
  matter-only, radiation-only and de Sitter results.
- Clock rates inside a uniform body (interior Schwarzschild solution) against
  the exterior solution at the surface and the Newtonian potential in the weak
  field.
- Kerr black holes: the horizon and the innermost stable circular orbits
  (Bardeen–Press–Teukolsky) against the Schwarzschild values at zero spin and the
  extreme-Kerr values at maximum spin (½ rₛ with the spin, 4.5 rₛ against it).
- Gravitational-wave inspiral against Peters' orbital-decay time, the cycle count
  against a numerical integral of f dt, and GW150914's reported rise time and
  cycles from its measured chirp mass.
- Oppenheimer–Snyder collapse against the radial-geodesic equations, Newton's
  free-fall time, and a static clock's redshift at the start.
- Supernova luminosity distances against the matter-only and de Sitter closed
  forms, and the binned Pantheon+ fit against the published flat-ΛCDM Ωₘ.
- Cosmic time against the radiation-only closed form and the expansion
  solver's age, and the horizon at recombination against its definition.
- Hubble-diagram synthetic data, exact zero-scatter recovery, seeded
  reproducibility, finite-sample behaviour and the documented distance-error
  bias.

These tests validate the mathematical models under their declared assumptions.
They do not establish that a simplified model describes every real system.

## Hubble-diagram interpretation

The current Hubble fit is ordinary least squares through the origin,

\[
\hat H_0 = \frac{\sum_i v_i d_i}{\sum_i d_i^2}.
\]

Its reported standard error treats measured distances as fixed and speed
residuals as independent with a common variance. It does **not** include
distance-measurement uncertainty, correlated peculiar velocities, selection
effects, calibration uncertainty or a full cosmological distance-redshift
model. The plotted sample is synthetic and illustrative, not observational
data. Real-data inference remains outside the current experiment's scope.

## Model boundaries to keep visible

- Newtonian mechanics assumes the stated inertial-frame, point-particle,
  constant-force or ideal-orbit conditions.
- Special-relativistic experiments use ideal inertial frames and one-dimensional
  or otherwise explicitly stated setups.
- General-relativistic clock and orbit models use the Schwarzschild exterior
  of a static, spherical, non-rotating mass; the geodesic lab does not solve
  Einstein's field equations. Its spinning-black-hole panel quotes closed-form
  Kerr radii for circular equatorial orbits and integrates no orbit around a
  spinning hole. The binary panel is a leading-order (quadrupole) inspiral and
  stops short of the merger; the collapse panel is pressureless dust.
- The cosmology lab uses homogeneous and isotropic FLRW/Friedmann models. Its
  early-time boundary is not a complete account of the origin of the universe.
  Its supernova panel fits binned Pantheon+ data with diagonal uncertainties
  (scripts/bin-pantheon-plus.py), and its early-universe times keep today's
  particle content; inflation is described, not modelled.
- Simulations are models, not measurements. Distinguish exact definitions,
  empirical inputs, approximations, synthetic data and numerical estimates in
  learner-facing explanations.

## Sources of empirical values

Values that come from measurement, with their source and uncertainty. The same note sits next to each constant in the code.

| Value | Used | Source and uncertainty |
|---|---|---|
| Speed of light | 299 792 458 m/s | Exact by definition of the metre (SI, 1983) |
| Gravitational constant G | 6.6743 × 10⁻¹¹ m³ kg⁻¹ s⁻² | CODATA 2018: 6.67430(15) × 10⁻¹¹ |
| Solar mass | 1.98847 × 10³⁰ kg | IAU 2015 nominal GM☉ with CODATA 2018 G; ± 0.00007 × 10³⁰ |
| Earth mass | 5.9722 × 10²⁴ kg | IAU 2009 system of astronomical constants; ± 0.0006 × 10²⁴ |
| Earth GM | 3.986004418 × 10¹⁴ m³/s² | WGS 84 / IERS Conventions 2010; ± 8 × 10⁵ |
| Earth mean radius | 6371 km | IUGG mean radius (6371.0088 km) |
| Surface gravity in near-surface models | 9.81 m/s² | A rounded teaching value; standard gravity is 9.80665 m/s² exactly, and local g varies by about 0.5 % |
| Sun radius | 6.957 × 10⁸ m | IAU 2015 Resolution B3 nominal value |
| Sirius B | 1.018 M☉, 0.0084 R☉ | Bond et al. 2017, ApJ 840, 70; mass ± 0.011 M☉ |
| GPS orbital radius | 26 560 km | GPS interface specification IS-GPS-200 (semi-major axis) |
| Linear expansion of a steel pendulum rod | 1.2 × 10⁻⁵ per K | A rounded teaching value: carbon and low-alloy steels range from about 10 to 13.6 × 10⁻⁶ per K near room temperature, depending on grade (engineering tables, e.g. AmesWeb, Linear Thermal Expansion Coefficient of Steel; Wikipedia gives 10.8 × 10⁻⁶ for carbon steel at 20 °C) |
| Temperature curve of a 32 768 Hz tuning-fork quartz crystal | Δf/f = −0.034 ppm/K² × (T − 25 °C)² | Manufacturers' datasheets: parabolic coefficient −0.028 to −0.040 ppm/K², typically about −0.034 to −0.036, with turnover at 25 ± 5 °C (e.g. Epson ECX-306, Kyocera KX-327RT, ECS-.327-12.5-8X) |
| Reaction-time error of a hand-timed start-and-stop measurement | random, standard deviation 0.10 s | Faux and Godolphin 2019, American Journal of Physics 87, 110: start-and-stop error modelled as N(0, 0.10²) s from 4 304 timekeepers' reaction times |
| Systematic uncertainty of a caesium primary standard | about 1 × 10⁻¹⁶ | NIST-F2: Heavner et al. 2014, Metrologia 51, 174 (Type B 0.11 × 10⁻¹⁵); Gibble 2015 (arXiv:1505.00649) argues for about 1.1 × 10⁻¹⁶ including microwave lensing |
| Hubble constant (model) | 67.66 km/s/Mpc | Planck 2018 VI, TT,TE,EE+lowE+lensing+BAO; ± 0.42 |
| Matter density Ωₘ (model) | 0.3111 | Planck 2018 VI, same combination; ± 0.0056 |
| Radiation density Ωᵣ (model) | 9.2 × 10⁻⁵ | Derived from T_CMB with three massless neutrino species (about 9 × 10⁻⁵ for h = 0.6766) |
| CMB temperature today | 2.7255 K | Fixsen 2009, ApJ 707, 916; ± 0.0006 K |

Values quoted in learner-facing evidence and explanations:

| Claim | Source |
|---|---|
| Light from sources at 0.99975c travels at c, to about 1 part in 10⁴ | Alväger et al. 1964, Physics Letters 12, 260 (CERN) |
| Muons at γ ≈ 29.3 live 29.3 times longer, to about 0.1 % | Bailey et al. 1977, Nature 268, 301 (CERN muon storage ring) |
| μ⁺ lifetime 64.419 ± 0.058 μs at γ = 29.33, plotted as a measured factor of 29.32 ± 0.03 | Bailey et al. 1977, Nature 268, 301 (abstract), divided by the rest lifetime below |
| Muon lifetime at rest 2.1969811 ± 0.0000022 μs | Particle Data Group, Review of Particle Physics (muon summary table) |
| Mount Washington muons: measured time-dilation factor 8.8 ± 0.8, against 8.4 ± 2 predicted for their speeds and geometry | Frisch and Smith 1963, American Journal of Physics 31, 342 |
| Light in flowing water is dragged by v(1 − 1/n²) | Fizeau 1851; the relativistic velocity addition to first order in v |
| Fast electrons follow p = γmv, not mv | Bucherer 1908 |
| LHC protons: about 7 000 mc at 0.999999991c | 6.8 TeV per proton (LHC Run 3, from 2022) and m_pc² = 0.938 GeV give γ ≈ 7 250 |
| Optical clocks 33 cm apart in height tick at rates differing by (4.1 ± 1.6) × 10⁻¹⁷ | Chou, Hume, Rosenband and Wineland 2010, Science 329, 1630 |
| Gravitational waves from merging black holes, first detected in 2015 | Abbott et al. (LIGO Scientific and Virgo Collaborations) 2016, Physical Review Letters 116, 061102 |
| GW150914 rose from 35 Hz to 150 Hz in about 0.2 s and about 8 cycles; chirp mass about 30 M☉; masses 36 and 29 M☉, final 62 M☉, about 410 Mpc (1.3 billion light-years) away | Abbott et al. (LIGO Scientific and Virgo Collaborations) 2016, Physical Review Letters 116, 061102 |
| Merging neutron stars GW170817 were in the detectors' band for about 100 s and were also seen in light | Abbott et al. 2017, Physical Review Letters 119, 161101 |
| 1 580 Type Ia supernovae with distance moduli (Pantheon+ data release, file Pantheon+SH0ES.dat; z ≥ 0.01, not calibrators) | Scolnic et al. 2022, ApJ 938, 113; Brout et al. 2022, ApJ 938, 110 (flat ΛCDM Ωₘ = 0.334 ± 0.018) |
| Accelerating expansion discovered from distant supernovae | Riess et al. 1998, AJ 116, 1009; Perlmutter et al. 1999, ApJ 517, 565 |
| Ωₘ = 0.315 ± 0.007, nₛ = 0.965 ± 0.004, last scattering at z ≈ 1090 | Planck 2018 results VI, A&A 641, A6 (2020) |
| Primordial helium about a quarter of the mass, deuterium a few per 100 000 hydrogen | Particle Data Group, Review of Particle Physics, “Big-Bang nucleosynthesis” |
| Primordial gravitational waves not yet detected (tensor-to-scalar ratio r < 0.036) | BICEP/Keck Collaboration 2021, PRL 127, 151301 |
| Planck temperature 1.416784 × 10³² K | CODATA 2018 |
| The CMB is uniform to about 1 part in 100 000 | Smoot et al. 1992, ApJ 396, L1 (COBE) |
| Binary pulsars test the field equations' predicted orbital decay | Weisberg and Huang 2016, Astrophysical Journal 829, 55 (PSR B1913+16) |
| Many black holes spin fast, estimated from the light of gas swirling into them | Reynolds 2021, Annual Review of Astronomy and Astrophysics 59, 117 (review of spin measurements) |
| All bodies fall alike to about one part in 10¹⁵ | MICROSCOPE final results, Touboul et al. 2022, PRL 129, 121102 |
| Hubble’s 1929 diagram had 24 galaxies | Hubble 1929, PNAS 15, 168 |
| H₀ from nearby supernovae is about 73 km/s/Mpc | Riess et al. 2022, ApJL 934, L7: 73.04 ± 1.04 |

## Change checklist

When changing a physics model, add or update tests for:

- valid and invalid input domains, including boundary values;
- dimensions, units and sign conventions;
- at least one analytical limit or independent benchmark;
- relevant conservation laws or invariants;
- numerical convergence or error bounds when an integrator or fit is involved;
- the assumptions and limitations shown to learners.

When a claim depends on external empirical constants or a published data set,
record the source, version/date and uncertainty near the constant or in this
document. Do not label illustrative or synthetic values as observations.
