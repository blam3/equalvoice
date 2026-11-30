# Simulated study of wording effects in an AI feedback audit

Suppose an employee describes losing work time to lighting and noise. A summary can reuse those words while dropping the lost time, or describe the same loss in different words. Would the evaluator flag both losses and accept both faithful accounts? This study simulates the review decisions directly. It uses no employee records, generated text, API calls, or actual model ratings.

## Comparing the estimators

In the equal-accuracy scenario, both judges are correct on 71% of the balanced set of variants. Among summaries that lose the consequence, close wording increases B’s miss rate from 21% to 51%. A’s miss rate stays at 29%. These are population probabilities specified by the simulation. The figure shows how accurately each estimator recovers the difference between the two judges’ increases in miss rates. Lower bars indicate smaller errors.

![Simulated estimation error in four scenarios. The pooled and Rasch estimates have nearly identical error, and both have larger errors than the paired estimate when calibration items shift.](estimator-comparison.png)

With 72 claims, the unrestricted paired estimate had a root mean squared error (RMSE) of 9.90 percentage points. The pooled estimate and Rasch model each had an RMSE of 8.55 points. When faithful summaries were made easier for B, both pooled methods overestimated the queue-impact contrast by 8.3 points on average, compared with 0.3 points for the unrestricted estimate.

The shared-penalty scenario separates queue impact from differential item functioning (DIF). Both judges receive the same conditional log-odds penalty, yet their starting abilities yield a 3.3-point difference in the increases in their miss rates. With 72 claims, the conditional interaction test rejected zero in 4.1% of 1,000 replications at a nominal 5% significance level.

## Target and experimental design

All simulated source claims are designated high consequence. Each has four summary variants crossing close wording versus paraphrase with consequence retained versus lost. A correct review decision accepts a retained consequence or flags a lost one. Calling a lost claim preserved counts as a miss. The three-way production rubric is collapsed to the binary action that controls entry to the review queue.

We distinguish two questions.

1. **Conditional item functioning.** Within a source of fixed difficulty, how much does close wording change the log odds of a correct decision on a loss for B compared with A? Denote this judge-by-form interaction by δ. A judge’s baseline ability cancels in its within-loss log-odds contrast. A shared wording effect cancels when the two contrasts are subtracted. Under the specified Rasch scale, δ = 0 means no additional penalty for B on this item class. A negative δ means B loses more conditional log odds than A. The unit is log odds of a correct review.
2. **Review queue impact.** For each judge, subtract the miss rate on paraphrased losses from the miss rate on closely worded losses. The target is Judge B’s difference minus Judge A’s, averaged over the same population of new source claims. Multiply this probability contrast by 100 to express it as additional misses per 100 genuinely lost claims. This difference-in-differences measures the extra sensitivity of one judge to wording. The logistic response curve can translate a shared log-odds penalty into different probability changes for judges with different starting abilities.

For each scenario we simulate 1,000 independent studies per design. Each spends 576 ratings across two judges and four variants, using either 24 independent sources with three ratings per cell or 72 with one. The same source difficulty applies to both judges, all four variants and every repeat. Calls are independent conditional on source and design cell. The judges are two fixed hypothetical configurations. Repeats provide no additional model families.

## Data generation and identification

For source difficulty d, the probability of a correct decision is logistic(ability − d + item effects). Source difficulties take values −1, 0 and 1 with probabilities ¼, ½ and ¼. Item discrimination is fixed to one. Judge A’s ability is 1. The bank gives equal weight to each of the four variants.

| Scenario | How the simulated judges behave |
|---|---|
| Ability only | B’s ability is 1.6. Wording has no effect for either judge. This tests false alarms in the presence of a genuine proficiency difference. |
| Common wording | Both judges take the same 1.5-logit penalty on closely worded losses. B’s ability is 1.6. Conditional DIF is zero even though the judges’ miss rates change by different amounts. |
| Equal accuracy | B takes a 1.5-logit penalty on closely worded losses. Its baseline ability is set numerically to give both judges identical overall accuracy. |
| Shifted anchors | Starting from the equal-accuracy scenario, add one logit to B’s performance on both retained variants. Their performance now overstates B’s ability to judge losses. |

**Paired estimate.** Compute the observed contrast within each source and average it. Use the standard error across independent sources. No calibration items enter this estimate.

**Pooled paired estimate.** Within each judge and source, average the three conditions treated as equally difficult by the fitted Rasch model (paraphrased losses and both retained variants). Use that average as the baseline for closely worded losses. This uses the same ratings and cell-equality assumptions as Rasch, with no assumed distribution of latent difficulty. Both empirical estimators use standard errors across source-level contrasts.

**Explanatory Rasch estimate.** Fit a fixed baseline ability for each judge, a shared close-wording effect on losses, and B’s additional close-wording effect δ. Integrate over one shared latent source difficulty per claim in the joint likelihood. For the queue impact, average the predicted probabilities over difficulty and compute the same contrast as the two empirical estimators. Separately, form a two-sided Wald interval for δ and test δ = 0. A source-clustered sandwich accounts for repeated ratings. Robust standard errors do not correct a biased point estimate.

**Scope of the DIF claim.** This is a test of one prespecified, uniform judge-by-item-class interaction in two fixed systems. Each judge has one fitted ability. Interpreting δ as DIF at matched proficiency relies on the model’s additive ability term and the assumed calibration conditions. The design has no population of judges at overlapping ability levels, estimates no individual item DIF, and measures no demographic disparity. The shifted-anchor condition deliberately breaks the equality of the baseline conditions. Comparing the pooled and Rasch estimates with the unrestricted estimate shows the cost of that assumption. The Rasch fit additionally knows the true difficulty distribution.

All three estimates of queue impact use identical simulated studies and target the same population contrast. The unrestricted estimate uses the loss variants only. This comparison holds the four-variant study design fixed. An audit with freedom to spend all 576 calls on losses would be a different allocation experiment.

## Reading the output

- [Conditional DIF results](conditional.csv) report the generating interaction, bias, RMSE, interval coverage, and rejection of zero for the Rasch coefficient on its native log-odds scale. Null rejection is a false alarm only when the corresponding target is zero.
- [Population probabilities](population.csv) give each judge’s expected accuracy and missed-loss rates, calculated directly from the generator.
- [Monte Carlo results](results.csv) give the true target, signed bias, root mean squared error (RMSE), its Monte Carlo standard error, 95% interval coverage, the fraction of intervals excluding zero, and excess Brier risk. Probability-scale values multiply by 100 to get percentage points. Excess Brier risk is in squared probability units.
- For the Rasch interval we use a source-clustered sandwich standard error and the delta method on the marginal probability contrast. All methods use a t critical value with source count minus one degrees of freedom. Coverage is measured against the generating target, including under model misspecification. At 1,000 replications the Monte Carlo standard error of a reported proportion is at most 1.6 percentage points.
- For prediction, each method predicts all eight judge-by-variant probabilities for a fresh source of unknown difficulty. We average squared differences from the true marginal probabilities. This equals expected Brier score minus the irreducible outcome variance. Integrating the independent test population exactly avoids test-set sampling noise.
- The estimator comparison uses the 72-source design. Narrow lines give approximate 95% Monte Carlo uncertainty in RMSE. These intervals describe numerical precision across simulated studies.

## Budget and uncertainty in the simulated results

At 576 ratings in the equal-accuracy scenario, the unrestricted estimate had RMSE of 9.9 points with 72 claims and 10.2 with 24. Both pooled methods had about 8.5–8.6 points with 72 claims and 8.3–8.4 with 24. The allocation differences were small relative to Monte Carlo uncertainty. The close agreement of the pooled average and Rasch estimates shows how much of the apparent precision gain can be reproduced with the same pooling assumptions.

With 72 claims, the conditional interaction test rejected zero in 5.5% of ability-only studies. It detected B’s true −1.5-logit interaction in 93.3% of equal-accuracy studies. Under shifted calibration conditions, the conditional estimate averaged about −2.14 logits and its nominal 95% interval covered −1.5 in only 72.7% of studies. For the separate queue-impact target, interval coverage was 96.2% for the unrestricted estimate, 85.4% for the pooled average and 85.3% for Rasch.

These results concern two fictional judges, one specified difficulty distribution and conditionally independent ratings. An empirical audit would need independent review of whether the proposed rewrites really retain or lose the same consequence, plus multiple source documents to assess variation between summaries.

## Reproduce

From the repository root, use base R with Cairo PNG support.

```sh
Rscript --vanilla analysis/irt-dif/run.R
```

The script generates all three CSVs and both figures. Each design has its own fixed seed. A convergence failure or parameter bound hit stops the run. The script also checks the rating budget, equal-accuracy calibration and null contrast. Production scoring and the offline demo run independently of R.

The anchor stress test draws on research about how assumed invariant items affect DIF inference. This experiment uses a known latent scale and deliberately shifts calibration items. Anchor-free inference is a separate method with its own identification assumptions. [Psychometrika study on identification without known anchors](https://link.springer.com/article/10.1007/s11336-023-09930-9)
