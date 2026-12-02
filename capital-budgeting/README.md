# Warehouse Equipment Investment

**Pilot the equipment before committing $85,000.** The illustrative base case falls $2,036 short at a 10% discount rate when only 80% of full savings materialize in year one. [Open the interactive model](https://adithyakeshava03-alt.github.io/Projects/projects/warehouse-equipment.html).

## Assumptions and year-by-year cash flows

The purchase is paid upfront. Each paid overtime hour eliminated saves $35, annual upkeep costs $5,500, and the equipment lasts four years. I held those inputs constant across three overtime-saving scenarios. Year one delivers 80% of full savings during installation and adoption, with annual upkeep applied in full. The model uses pre-tax cash flows at year-end and assumes zero resale value.

In the base case, 960 hours at $35 saves $33,600 in payroll at full operation. After upkeep, that leaves $28,100 a year. In year one, 80% of the payroll savings less full upkeep yields $21,380. The interactive model shows each year’s cash flow, present value, and cumulative cash recovered after cost.

| Case | Annual hours saved at full operation | Year-one net cash | Annual net cash, years 2–4 | NPV | Simple payback |
| --- | ---: | ---: | ---: | ---: | ---: |
| Downside | 780 | $16,340 | $21,800 | −$20,861 | Beyond year 4 |
| Base | 960 | $21,380 | $28,100 | −$2,036 | 3.26 years |
| Upside | 1,140 | $26,420 | $34,400 | $16,789 | 2.70 years |

NPV discounts each of the four future cash flows back to the purchase date and subtracts the upfront cost. Simple payback tracks cumulative undiscounted cash flow and estimates the portion of the final recovery year by assuming benefits accrue evenly during that year.

## What changes the recommendation?

At 100% first-year savings, the base case has an NPV of $4,073. At 80%, it falls to −$2,036, even though the cost is recovered before year four on an undiscounted basis. Break-even rises from **924 to 980 annual overtime hours** at full operation. The base case assumes 960 hours.

Before committing, I’d compare paid overtime at similar workload levels before and during a pilot. I’d also track how quickly the equipment goes into full use and confirm actual payroll savings. Time freed for other work can improve capacity while leaving payroll unchanged.

## Reproduce the model

Open [the HTML source](../docs/projects/warehouse-equipment.html) in a browser. Change first-year savings from 80% to 100% and watch the base-case NPV and break-even hours update. To check the default result in Excel, enter $21,380 in year one and $28,100 in years two through four. Apply `NPV` at 10% to those four cells and subtract the $85,000 time-zero cost outside the function.
