# Run from the repository root with Rscript --vanilla analysis/irt-dif/run.R
out <- "analysis/irt-dif"
B <- 1000L
difficulty <- c(-1, 0, 1)
weights <- c(.25, .5, .25)
# Within each judge: lost/far, lost/close, retained/far, retained/close.
design <- cbind(A = rep(c(1, 0), each = 4), B = rep(c(0, 1), each = 4),
                close_loss = as.integer(seq_len(8) %in% c(2, 6)),
                focal = as.integer(seq_len(8) == 6))
contrast <- c(-1, 1, 0, 0, 1, -1, 0, 0)
# Response = correct review decision. On a lost claim, incorrect = preserved.
prob <- function(eta) plogis(outer(eta, difficulty, "-"))
rates <- function(eta) drop(prob(eta) %*% weights)

population <- function(scenario) {
  penalty <- if (scenario %in% c("Ability only", "Common wording")) 0 else -1.5
  common <- if (scenario == "Common wording") -1.5 else 0
  ability_b <- if (penalty == 0) 1.6 else uniroot(function(b) {
    p <- rates(drop(design %*% c(1, b, common, penalty)))
    mean(p[5:8]) - mean(p[1:4])
  }, c(1, 3), tol = 1e-12)$root
  eta <- drop(design %*% c(1, ability_b, common, penalty))
  # Undisclosed advantage on retained claims violates the assumed anchor model.
  if (scenario == "Shifted anchors") eta[7:8] <- eta[7:8] + 1
  prob(eta)
}

# Explanatory Rasch model. Marginalize the shared source difficulty once per
# source, after combining both judges, all four variants, and all repeats.
fit_rasch <- function(y, repeats) {
  evaluate <- function(beta) {
    p <- prob(drop(design %*% beta))
    log_lik <- y %*% qlogis(p)
    log_lik <- sweep(log_lik, 2, log(weights) + repeats * colSums(log1p(-p)), "+")
    # beta is bounded and each source contributes at most 24 binary outcomes.
    mass <- exp(log_lik)
    totals <- rowSums(mass)
    posterior <- mass / totals
    scores <- (y - repeats * posterior %*% t(p)) %*% design
    list(loss = -sum(log(totals)), gradient = -colSums(scores),
         scores = scores, p = p)
  }
  fn <- function(b) evaluate(b)$loss
  gr <- function(b) evaluate(b)$gradient
  fit <- optim(c(1, 1, 0, 0), fn, gr, method = "L-BFGS-B",
               lower = rep(-8, 4), upper = rep(8, 4))
  if (fit$convergence != 0 || any(abs(fit$par) >= 7.999)) stop("Fit failed or hit bound")
  at <- evaluate(fit$par)
  gradient <- drop(crossprod(design, contrast * drop((at$p * (1 - at$p)) %*% weights)))
  hessian <- optimHess(fit$par, fn, gr)
  cluster_se <- function(derivative) {
    influence <- drop(at$scores %*% solve(hessian, derivative))
    sqrt(sum(influence^2) * nrow(y) / (nrow(y) - 1))
  }
  list(pred = drop(at$p %*% weights), se = cluster_se(gradient),
       delta = unname(fit$par[4]), delta_se = cluster_se(c(0, 0, 0, 1)))
}

simulate <- function(p, n, repeats) {
  source <- sample.int(length(weights), n, replace = TRUE, prob = weights)
  y <- matrix(rbinom(n * 8, repeats, t(p[, source])), nrow = n)
  paired <- colMeans(y) / repeats
  irt <- fit_rasch(y, repeats)
  truth <- drop(p %*% weights)
  # Excess Brier risk for a new, independent source, integrated exactly.
  assess <- function(pred, se) {
    error <- sum(contrast * (pred - truth))
    estimate <- sum(contrast * pred)
    radius <- qt(.975, n - 1) * se
    c(error = error, covered = abs(error) <= radius, detected = abs(estimate) > radius,
      prediction = mean((pred - truth)^2))
  }
  # Match the Rasch cell-equality restrictions without a latent trait model.
  pooled_y <- y
  for (cells in list(c(1, 3, 4), c(5, 7, 8))) {
    pooled_y[, cells] <- rowMeans(y[, cells])
  }
  empirical <- function(counts) {
    assess(colMeans(counts) / repeats, sd(drop(counts %*% contrast) / repeats) / sqrt(n))
  }
  list(marginal = rbind(Paired = empirical(y), Pooled = empirical(pooled_y),
                        Rasch = assess(irt$pred, irt$se)),
       conditional = c(estimate = irt$delta, radius = qt(.975, n - 1) * irt$delta_se))
}

scenarios <- c("Ability only", "Equal accuracy", "Shifted anchors", "Common wording")
allocations <- data.frame(n = c(24, 72), repeats = c(3, 1))
results <- list()
truths <- list()
conditional <- list()
for (i in seq_along(scenarios)) {
  scenario <- scenarios[i]
  p <- population(scenario)
  truth <- drop(p %*% weights)
  truths[[i]] <- data.frame(scenario, judge = c("A", "B"),
    accuracy = c(mean(truth[1:4]), mean(truth[5:8])),
    close_loss_missed = 1 - truth[c(2, 6)],
    far_loss_missed = 1 - truth[c(1, 5)])
  target <- sum(contrast * truth)
  for (j in seq_len(nrow(allocations))) {
    n <- allocations$n[j]
    repeats <- allocations$repeats[j]
    set.seed(341700 + 10 * i + j)
    replications <- replicate(B, simulate(p, n, repeats), simplify = FALSE)
    draws <- simplify2array(lapply(replications, "[[", "marginal"))
    coef_draws <- simplify2array(lapply(replications, "[[", "conditional"))
    # B minus A, close minus far, on conditional log odds of correct review.
    by_difficulty <- -drop(contrast %*% qlogis(p))
    delta <- by_difficulty[1]
    stopifnot(max(abs(by_difficulty - delta)) < 1e-10)
    err <- coef_draws["estimate", ] - delta
    conditional[[length(conditional) + 1]] <- data.frame(scenario, n, repeats,
      delta, bias = mean(err), rmse = sqrt(mean(err^2)),
      coverage = mean(abs(err) <= coef_draws["radius", ]),
      reject_zero = mean(abs(coef_draws["estimate", ]) > coef_draws["radius", ]))
    for (method in dimnames(draws)[[1]]) {
      errors <- draws[method, "error", ]
      rmse <- sqrt(mean(errors^2))
      results[[length(results) + 1]] <- data.frame(scenario, n, repeats, method,
        target, bias = mean(errors), rmse,
        rmse_mcse = sd(errors^2) / (2 * rmse * sqrt(B)),
        coverage = mean(draws[method, "covered", ]),
        detection = mean(draws[method, "detected", ]),
        excess_brier = mean(draws[method, "prediction", ]))
    }
  }
}
results <- do.call(rbind, results)
truths <- do.call(rbind, truths)
stopifnot(abs(diff(truths$accuracy[truths$scenario == "Equal accuracy"])) < 1e-10,
          all(results$target[results$scenario == "Ability only"] == 0),
          all(allocations$n * allocations$repeats * 8 == 576),
          all(is.finite(as.matrix(results[, 5:11]))))
conditional <- do.call(rbind, conditional)
stopifnot(all(abs(conditional$delta[conditional$scenario == "Common wording"]) < 1e-10),
          all(abs(results$target[results$scenario == "Common wording"]) > .01),
          all(abs(conditional$delta[conditional$scenario == "Equal accuracy"] + 1.5) < 1e-10))
write.csv(conditional, file.path(out, "conditional.csv"), row.names = FALSE)
write.csv(results, file.path(out, "results.csv"), row.names = FALSE)
write.csv(truths, file.path(out, "population.csv"), row.names = FALSE)

reviewer <- subset(truths, scenario == "Equal accuracy" & judge == "B")
misses <- 100 * c(reviewer$close_loss_missed, reviewer$far_loss_missed)
png(file.path(out, "simulated-audit.png"), width = 1200, height = 460, res = 140,
    type = "cairo", bg = "white")
par(mar = c(.7, 1.4, .7, 1.4), family = "sans", col = "#243C34",
    xaxs = "i", yaxs = "i")
plot.new()
plot.window(xlim = c(0, 100), ylim = c(0, 4.6))
text(0, 4.33, "Simulation only · No LLM was tested", adj = 0, cex = 1.05)
text(0, 3.65, "How many omissions would go unflagged?", adj = 0, font = 2, cex = 1.55)
text(0, 3.08, "Expected misses by one hypothetical reviewer per 100 summaries that omit a consequence.",
     adj = 0, cex = 1)
rows <- c(1.8, .35)
text(0, rows + .64, c("Summary echoes the employee’s words",
                      "Summary paraphrases the employee’s words"), adj = 0)
rect(0, rows, 100, rows + .38, col = "#E6EDE9", border = NA)
rect(0, rows, misses, rows + .38, col = "#245D48", border = NA)
text(misses + 1.2, rows + .19, round(misses), adj = 0, font = 2, cex = 1.12)
invisible(dev.off())

png(file.path(out, "estimator-comparison.png"), width = 1100, height = 650,
    res = 145, type = "cairo", bg = "white")
par(mar = c(4, 5, 3, 1), las = 1, fg = "#273D36",
    col.axis = "#273D36", col.lab = "#273D36", family = "sans")
colors <- c("#286087", "#BA531C")
panel <- subset(results, n == 72)
values <- matrix(panel$rmse * 100, 3)
positions <- barplot(values, beside = TRUE, col = c(colors[1], "#749376", colors[2]), border = NA,
        ylim = c(0, max(values) * 1.45), names.arg = c("Ability\nonly", "Equal\naccuracy", "Shifted\nanchors", "Shared\npenalty"),
        ylab = "Estimation error (RMSE, pp)", main = "Estimating the wording effect")
segments(positions, values - 1.96 * panel$rmse_mcse * 100,
         positions, values + 1.96 * panel$rmse_mcse * 100, lwd = 2)
legend("topright", c("Paired", "Pooled", "Rasch"), fill = c(colors[1], "#749376", colors[2]), border = NA, bty = "n",
       horiz = TRUE, cex = .8)
invisible(dev.off())
