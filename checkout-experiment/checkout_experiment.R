# Run from the checkout-experiment folder with Rscript checkout_experiment.R.
# These are synthetic randomized experiment counts, one eligible session per shopper.
counts <- read.csv("checkout_counts.csv")
key <- paste(counts$device, counts$variant)
stopifnot(
  !anyDuplicated(key),
  setequal(key, c("desktop control", "desktop redesign", "mobile control", "mobile redesign")),
  all(counts$shoppers > 0),
  all(counts$payment_reached > 0 & counts$payment_reached <= counts$shoppers),
  all(counts$purchases >= 0 & counts$purchases <= counts$payment_reached),
  all(counts$payment_errors >= 0 & counts$payment_errors <= counts$payment_reached)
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


# The launch metrics above use all assigned shoppers. The funnel rates below
# diagnose the payment step using only shoppers who reached it.
funnel <- aggregate(
  cbind(shoppers, payment_reached, purchases, payment_errors) ~ variant,
  data = counts, FUN = sum
)
reach <- setNames(funnel$payment_reached / funnel$shoppers, funnel$variant)
completion <- setNames(funnel$purchases / funnel$payment_reached, funnel$variant)
error_at_payment <- funnel$payment_errors / funnel$payment_reached

cat("\nCheckout funnel by version (%)\n")
print(data.frame(
  variant = funnel$variant,
  reached_payment = round(100 * reach, 2),
  purchased_given_payment = round(100 * completion, 2),
  error_given_payment = round(100 * error_at_payment, 2),
  row.names = NULL
))

# Start at control conversion. Change payment reach first, then completion.
reach_effect_pp <- 100 * (reach[["redesign"]] - reach[["control"]]) * completion[["control"]]
completion_effect_pp <- 100 * reach[["redesign"]] *
  (completion[["redesign"]] - completion[["control"]])
stopifnot(isTRUE(all.equal(
  reach_effect_pp + completion_effect_pp, conversion["Overall", "change_pp"]
)))
cat(sprintf("\nConversion bridge: payment reach %+.3f pp, completion %+.3f pp.\n",
            reach_effect_pp, completion_effect_pp))

cat("\nMobile payment errors among shoppers who reached payment (%)\n")
mobile <- groups$Mobile
print(setNames(round(100 * mobile$payment_errors / mobile$payment_reached, 2), mobile$variant))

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
