# Run from the checkout_experiment folder with Rscript checkout_experiment.R.
# These are synthetic randomized experiment counts, one eligible session per shopper.
counts <- read.csv("checkout_counts.csv")
key <- paste(counts$device, counts$variant)
stopifnot(
  !anyDuplicated(key),
  setequal(key, c("desktop control", "desktop redesign", "mobile control", "mobile redesign")),
  all(counts$shoppers > 0),
  all(counts$purchases >= 0 & counts$purchases <= counts$shoppers),
  all(counts$payment_errors >= 0 & counts$payment_errors <= counts$shoppers)
)

compare_rates <- function(rows, outcome) {
  control <- rows$variant == "control"
  n_control <- sum(rows$shoppers[control])
  n_redesign <- sum(rows$shoppers[!control])
  p_control <- sum(rows[[outcome]][control]) / n_control
  p_redesign <- sum(rows[[outcome]][!control]) / n_redesign
  lift <- p_redesign - p_control

  # Approximate 95% confidence interval for two independent proportions.
  se <- sqrt(p_control * (1 - p_control) / n_control +
             p_redesign * (1 - p_redesign) / n_redesign)
  100 * c(control_pct = p_control, redesign_pct = p_redesign,
          change_pp = lift, lower_pp = lift - 1.96 * se, upper_pp = lift + 1.96 * se)
}

groups <- list(Overall = counts, Desktop = subset(counts, device == "desktop"),
               Mobile = subset(counts, device == "mobile"))
conversion <- t(sapply(groups, compare_rates, outcome = "purchases"))
errors <- t(sapply(groups, compare_rates, outcome = "payment_errors"))

cat("Purchase conversion\n")
print(round(conversion, 2))
cat("\nPayment error rate\n")
print(round(errors, 2))

# Example launch rule for this practice case, set before comparing results.
# The conversion interval must be above zero, and the payment-error interval
# must rule out an increase above 0.5 percentage point overall.
max_error_increase_pp <- 0.5
conversion_passes <- conversion["Overall", "lower_pp"] > 0
errors_pass <- errors["Overall", "upper_pp"] <= max_error_increase_pp
launch <- conversion_passes && errors_pass

cat("\nConversion clears threshold:", conversion_passes, "\n")
cat("Payment errors clear threshold:", errors_pass, "\n")
cat("Decision:", if (launch) "Launch" else "Hold rollout", "\n")
