# Checkout A/B Test

Would a checkout redesign be ready to launch? This base R case study uses synthetic randomized experiment counts for 20,000 shoppers, with one eligible session per shopper and the same desktop/mobile mix in each group.

## Run the analysis

From this directory, run:

```sh
Rscript checkout_experiment.R
```

Keep `checkout_counts.csv` beside the script. No R packages are required.

## Results

| Metric | Control | Redesign | Change | Approximate 95% CI for change |
| --- | ---: | ---: | ---: | ---: |
| Overall purchase conversion | 6.00% | 7.26% | +1.26 pp | +0.57 to +1.95 pp |
| Overall payment-error rate | 1.00% | 2.40% | +1.40 pp | +1.04 to +1.76 pp |
| Mobile payment-error rate | 1.00% | 3.00% | +2.00 pp | +1.54 to +2.46 pp |

The launch rule requires the lower bound for conversion lift to exceed zero and the upper bound for the overall payment-error increase to stay within +0.50 percentage points. The redesign cleared the conversion rule but exceeded the payment-error tolerance. Hold the rollout, investigate mobile checkout, and rerun after a fix. The device breakdown identifies where to investigate. Aggregate counts alone cannot identify the specific payment failure.
