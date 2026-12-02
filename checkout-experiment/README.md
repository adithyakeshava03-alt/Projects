# Checkout A/B Test

**Hold the rollout and investigate mobile checkout.** In a simulated test of 20,000 shoppers, the redesign lifted conversion from 6.00% to 7.26%, but the increase in payment errors exceeded the launch tolerance. [Read the portfolio case study](https://adithyakeshava03-alt.github.io/Projects/projects/checkout-experiment.html).

## Experiment design

The fictional experiment assigns 10,000 shoppers to each checkout version. Both groups include 3,000 desktop shoppers and 7,000 mobile shoppers. Each shopper contributes one eligible session. The input file contains one row per device and version, with counts of assigned shoppers, shoppers who purchased, and shoppers who encountered a payment error. A shopper can encounter an error and still purchase.

I used purchase conversion as the primary metric and the payment-error rate as a launch safeguard. Both rates use all assigned shoppers as the denominator, so shoppers who encountered a payment error and dropped out remain in the comparison.

## Analysis in R

The script checks device and version combinations for duplicates and validates the outcome counts against each group’s size. It sums counts and divides by the total number of shoppers to calculate overall rates. That gives each shopper equal weight, including when the two device groups have different sizes. For each metric, the script subtracts the control rate from the redesign rate and estimates an approximate 95% confidence interval for the difference between two independent proportions.

The case sets the launch rule before comparing results. The lower confidence bound for conversion lift must be above zero, and the upper bound for the payment-error increase must be at or below +0.50 percentage points. The device results help identify where to investigate.

| Metric | Control | Redesign | Change | Approximate 95% CI for change |
| --- | ---: | ---: | ---: | ---: |
| Overall purchase conversion | 6.00% | 7.26% | +1.26 pp | +0.57 to +1.95 pp |
| Overall payment-error rate | 1.00% | 2.40% | +1.40 pp | +1.04 to +1.76 pp |
| Mobile payment-error rate | 1.00% | 3.00% | +2.00 pp | +1.54 to +2.46 pp |

## Recommendation

Conversion cleared its launch criterion. The entire overall payment-error interval exceeded the tolerance, and most of the observed increase showed up on mobile. For a real rollout, I would inspect mobile payment logs, reproduce the failure, and rerun the test after a fix with the same decision criteria. The aggregate counts do not tell us which part of the payment flow failed.

## Reproduce the result

Keep [checkout_counts.csv](checkout_counts.csv) beside [checkout_experiment.R](checkout_experiment.R). Run the following command from the project directory with base R.

```sh
Rscript checkout_experiment.R
```

The script prints the overall and device-level comparisons and the launch decision. As a sensitivity check, reduce the redesign’s mobile payment-error count from 210 to 90 in a copy of the CSV. The conversion result stays the same and the payment-error comparison clears the safeguard.
