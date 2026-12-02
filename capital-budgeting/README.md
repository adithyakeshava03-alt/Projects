# Warehouse Equipment Investment

**Pilot the equipment before committing $85,000.** The illustrative base case generates $4,073 in net present value at a 10% discount rate, but the purchase needs at least 924 hours of actual paid overtime savings annually to break even. [Open the interactive model](https://adithyakeshava03-alt.github.io/Projects/projects/warehouse-equipment.html).

## Assumptions and cash flows

A retailer is considering equipment that would reduce paid warehouse overtime. The purchase is paid upfront. Each paid overtime hour eliminated saves $35, annual upkeep costs $5,500, and the equipment lasts four years. I held these assumptions constant and changed the number of overtime hours saved across three cases. The illustrative model uses pre-tax cash flows at year-end and assumes zero resale value.

In the base case, 960 hours at $35 saves $33,600 a year in payroll. After upkeep, the annual net cash benefit is $28,100. I discounted four years of that cash benefit back to the purchase date and subtracted the upfront cost. Simple payback divides the cost by the annual net cash benefit before discounting.

| Case | Annual paid overtime hours eliminated | Annual net cash benefit | NPV | Simple payback |
| --- | ---: | ---: | ---: | ---: |
| Downside | 780 | $21,800 | −$15,897 | 3.90 years |
| Base | 960 | $28,100 | $4,073 | 3.02 years |
| Upside | 1,140 | $34,400 | $24,043 | 2.47 years |

## What would change the decision?

The downside case pays back before year four on an undiscounted basis, but it fails the 10% return hurdle. The model breaks even at just over 923 annual hours, so the minimum whole-hour target is 924. That leaves a cushion of only 36 whole hours between break-even and the 960-hour base case.

Before committing, I would compare paid overtime at similar workload levels before and during a pilot. I would also check that staffing changes translate into actual payroll savings at the assumed hourly rate. Time saved can free capacity even if payroll remains the same.

## Reproduce or adjust the model

Open [the HTML source](../docs/projects/warehouse-equipment.html) in a browser. It runs locally without dependencies. Change the hours, hourly savings, or upkeep to see how the economics change. To verify the base result in Excel, enter the four $28,100 year-end cash flows in adjacent cells, apply `NPV` at 10%, and subtract the $85,000 time-zero cost outside the function.
