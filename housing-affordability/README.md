# Housing Affordability and Income Inequality Across U.S. States

**Adithya Keshava · 2024 housing and household income data**

How expensive were typical homes relative to local incomes, and did states with greater income inequality tend to have higher price-to-income ratios? Using the Zillow Home Value Index (ZHVI) and U.S. Census Bureau American Community Survey data from the original Tableau project, this analysis finds clear regional differences and little cross-state association with income inequality.

## Findings

- **The West had the highest average ratio.** Typical home values averaged 5.85 times annual median household income across Western states, compared with 3.54 times across Midwestern states. Both figures give each state equal weight.
- **State ratios ranged from 2.86× to 8.44×.** West Virginia had the lowest ratio, Hawaii had the highest, and California was second at 7.93×.
- **Income inequality had little association with the ratio.** Across 50 states, Pearson’s r was 0.048 and Spearman’s ρ was 0.023. Adding Washington, D.C., increased Pearson’s r to 0.094. The original hypothesis of a positive relationship received little support from this cross-section.

## Data and methods

The unit of analysis is the state. The primary analysis covers all 50 states. Washington, D.C., appears in the data and in a separate sensitivity check. The script verifies 51 complete, unique records, the number of states per region, valid Gini values, and positive dollar values. When reading the original Excel workbook, it also checks that every stored ratio matches the recomputed ratio.

For each state, divide the Zillow typical home value by annual median household income. Higher values indicate that homes cost more relative to local income. Regional summaries use the arithmetic mean and median of the state ratios. Pearson correlation measures linear association, and Spearman correlation checks whether the rankings move together. The dashed line in the scatterplot is a simple least-squares fit.

This snapshot supports comparisons at the state level. It does not establish causation or show differences within states. The affordability measure omits mortgage rates, down payments, taxes, insurance, and household-level variation. Monthly rent is available for context and is excluded from the purchase-affordability measure and correlation calculations.

## Reproduce the analysis

From this directory, run the following with Python 3.12.

```sh
python -m pip install -r requirements.txt
python analyze.py --input "/path/to/Main.xlsm"
```

The repository contains the case study and analysis code. Run it with your own copy of the project workbook or a CSV with the columns `state`, `region`, `household_income_usd`, `zhvi_usd`, `gini`, and `monthly_rent_usd`. The input must contain all 50 states and Washington, D.C. The original Zillow series and data-use terms are pending verification for redistribution.

Use `--output` to change the output directory. Running the script produces the following files.

| File | Purpose |
| --- | --- |
| `outputs/state-rankings.csv` | The 50 states ranked by price-to-income ratio |
| `outputs/regional-summary.csv` | State counts and mean and median ratios by region |
| `outputs/metrics.json` | Correlations and simple regression R² with and without D.C. |
| `outputs/tableau-data.csv` | Clean Tableau input with the calculated ratio, including D.C. |
| `outputs/*.png` and `outputs/*.svg` | Charts for the README and portfolio site |

## Tableau

[Download the Tableau workbook](tableau/Housing_Affordability.twb). It contains eight worksheets, three dashboards, and a Tableau Story.

1. Download the `.twb` file and put your local copy of the Excel workbook beside it. The original source is `Main.xlsm`, and the data is on the `Main` sheet.
2. Open the `.twb` in Tableau Desktop (the original workbook was saved in 2026.1.1). If prompted for the Excel connection, browse to your copy of `Main.xlsm`.
3. Open **Housing Affordability Story** to view the dashboards.

The Tableau workbook uses the original project field names. The Python case study covers 50 states, and the original Tableau views may include Washington, D.C. The Excel source and Tableau extract are required separately.

## Sources

- U.S. Census Bureau American Community Survey. The original project attributes household income, Gini, and rent to the ACS. Relevant 2024 tables include [S1901 household income](https://data.census.gov/table/ACSST1Y2024.S1901), [B19083 Gini index](https://data.census.gov/table/ACSDT1Y2024.B19083), and [B25064 median gross rent](https://data.census.gov/table/ACSDT1Y2024.B25064).
- Zillow Research. ZHVI measures typical home value. The original workbook records the values but does not identify the source CSV’s exact vintage, series variant, or month or annual aggregation. This analysis reproduces the supplied snapshot. Verify the original Zillow series and applicable data-use terms before publicly distributing the data files. [Zillow Research housing data](https://www.zillow.com/research/data/)
- U.S. Census Bureau. Four-region definitions. [Census geographic levels](https://www.census.gov/programs-surveys/economic-census/guidance-geographies/levels.html)
