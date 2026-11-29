# Simulated study of wording effects in an AI feedback audit

Suppose an employee describes losing work time to lighting and noise. A summary can reuse those words while dropping the lost time, or describe the same loss in different words. Would the evaluator flag both losses and accept both faithful accounts? This study simulates the review decisions directly. It uses no employee records, generated text, API calls, or actual model ratings.

## Target and experimental design

All simulated source claims are designated high consequence. Each has four summary variants crossing close wording versus paraphrase with consequence retained versus lost. A correct review decision accepts a retained consequence or flags a lost one. Calling a lost claim preserved counts as a miss. The three-way production rubric is collapsed to the binary action that controls entry to the review queue.

For each judge, subtract the miss rate on paraphrased losses from the miss rate on closely worded losses. The target is Judge B’s difference minus Judge A’s, averaged over the same population of new source claims. The unit is additional misses per 100 genuinely lost claims. This difference-in-differences measures the extra sensitivity of one judge to wording. It does not estimate how frequently summaries lose claims in practice.

For each scenario we simulate 1,000 independent studies per design. Each spends 576 ratings across two judges and four variants, using either 24 independent sources with three ratings per cell or 72 with one. The same source difficulty applies to both judges, all four variants and every repeat. Calls are independent conditional on source and design cell. The judges are two fixed hypothetical configurations. Repeats provide no additional model families.

## Data generation and identification

For source difficulty d, the probability of a correct decision is logistic(ability − d + item effects). Source difficulties take values −1, 0 and 1 with probabilities ¼, ½ and ¼. Item discrimination is fixed to one. Judge A’s ability is 1. The bank gives equal weight to each of the four variants.

| Scenario | How the simulated judges behave |
|---|---|
| Ability only | B’s ability is 1.6. Wording has no effect for either judge. This tests false alarms in the presence of a genuine proficiency difference. |
| Equal accuracy | B takes a 1.5-logit penalty on closely worded losses. Its baseline ability is set numerically to give both judges identical overall accuracy. |
| Shifted anchors | Starting from the equal-accuracy scenario, add one logit to B’s performance on both retained variants. Their performance now overstates B’s ability to judge losses. |

**Paired estimate.** Compute the observed contrast within each source and average it. Use the standard error across independent sources. No calibration items enter this estimate.

**Explanatory Rasch IRT estimate.** Fit two judge abilities and one interaction for B on closely worded losses using marginal maximum likelihood. Integrate one shared latent difficulty per source. B’s paraphrased losses and both retained variants serve as calibration conditions, with zero differential item effect assumed. Predict probabilities over the difficulty distribution, then apply the same risk contrast as for the paired estimate. This is a structured DIF effect shared by a class of variants. The study does not attempt to discover individual biased items or infer contributor identity.

The fit knows the difficulty distribution and holds A’s wording effects at zero. Those assumptions give it a deliberate advantage in the first two scenarios. In the third, the model still treats the shifted retained items as invariant. The paired method uses only the lost variants for its contrast. Comparing them tests what is gained or lost by borrowing information from retained variants.

## Reading the output

- [Population probabilities](population.csv) give each judge’s expected accuracy and missed-loss rates, calculated directly from the generator.
- [Monte Carlo results](results.csv) give the true target, signed bias, root mean squared error (RMSE), its Monte Carlo standard error, 95% interval coverage, the fraction of intervals excluding zero, and excess Brier risk. Probability-scale values multiply by 100 to get percentage points. Excess Brier risk is in squared probability units.
- For the Rasch interval we use a source-clustered sandwich standard error and the delta method on the marginal probability contrast. Both methods use a t critical value with source count minus one degrees of freedom. Coverage is measured against the generating target, including under model misspecification. At 1,000 replications the Monte Carlo standard error of a reported proportion is at most 1.6 percentage points.
- For prediction, each method predicts all eight judge-by-variant probabilities for a fresh source of unknown difficulty. We average squared differences from the true marginal probabilities. This equals expected Brier score minus the irreducible outcome variance. Integrating the independent test population exactly avoids test-set sampling noise.
- The figure uses the 72-source design in its right panel. Narrow lines give approximate 95% Monte Carlo uncertainty in RMSE. These intervals describe numerical precision across simulated studies.

## Budget and uncertainty in the simulated results

At 576 ratings in the equal-accuracy scenario, spreading the budget over 72 claims or repeating judgments on 24 claims gave similar contrast RMSE (9.9 vs 10.2 percentage points paired, 6.3 vs 6.2 Rasch). Broader sampling gave smaller excess Brier risk for new sources for both methods. In the ability-only condition with 72 sources, false alarms occurred in 5.7% of paired analyses and 4.8% of Rasch analyses. Under shifted anchors, nominal 95% intervals contained the true effect in 96.2% of paired analyses and 75.2% of Rasch analyses. A precise estimate under one calibration scheme can therefore warrant a second look even when the fitted model detects a wording effect.

These results concern two fictional judges, one specified difficulty distribution and conditionally independent ratings. An empirical audit would need independent review of whether the proposed rewrites really retain or lose the same consequence, plus multiple source documents to assess variation between summaries.

## Reproduce

From the repository root, use base R with Cairo PNG support.

```sh
Rscript --vanilla analysis/irt-dif/run.R
```

The script generates both CSVs and the figure. Each design has its own fixed seed. A convergence failure or parameter bound hit stops the run. The script also checks the rating budget, equal-accuracy calibration and null contrast. Production scoring and the offline demo run independently of R.

The anchor stress test draws on research about how assumed invariant items affect DIF inference. This experiment uses a known latent scale and deliberately shifts calibration items. Anchor-free inference is a separate method with its own identification assumptions. [Psychometrika study on identification without known anchors](https://link.springer.com/article/10.1007/s11336-023-09930-9)
