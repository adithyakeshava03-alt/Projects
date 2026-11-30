# Housing Affordability and Income Inequality Across U.S. States

**Adithya Keshava · Tableau and Python · 2024 state-level data**

**[Read the case study (PDF)](case-study/Housing_Affordability_Case_Study.pdf)**

The three-page case study explains the affordability measure, compares the four Census regions, and examines inequality using both Pearson and Spearman correlations. It includes a state comparison, a walkthrough of all three dashboards, and notes on data validation and limitations. The analysis uses the same 50-state Census extract as the packaged Tableau workbook.

This project asks how expensive homes are relative to local incomes and whether states with greater income inequality tend to have higher home-value-to-income ratios. I organized the Tableau analysis into three dashboards that move from geography to housing costs and income, then to the relationship with inequality.

[Download the packaged Tableau workbook (.twbx)](tableau/Housing_Affordability_2024_ACS.twbx) and open it in Tableau Desktop or Tableau Reader 2026.1 or newer. Start on **Housing Affordability Story**. The file includes the data extract for all 50 states.

## What the Tableau workbook shows

In the 2024 Census edition, the West had the highest average state ratio at **5.71×** annual median household income, followed by the Northeast at **4.70×**, the South at **3.93×**, and the Midwest at **3.48×**. Ratios ranged from **2.81× in West Virginia** to **8.69× in Hawaii**. The Pearson correlation between the Gini index and the ratio was **0.040**, indicating very little linear association across the 50 states.

![Horizontal bar chart showing mean state ratios of 5.71 in the West, 4.70 in the Northeast, 3.93 in the South, and 3.48 in the Midwest](tableau/regional-preview.png)

## Dashboard walkthrough

### 1. Geographic Affordability

| Worksheet | How to read it |
| --- | --- |
| **Affordability Map** | The filled state map encodes the home-value-to-income ratio in color. Use the legend to compare states. A higher ratio means the median home value represents more years of median household income. |
| **Affordability by Region** | The bars show the arithmetic mean of the state ratios within each Census region. Each state contributes equally, regardless of population. |

Select a state on the map to filter the regional view to the selection. Clear the selection to compare all four regions again.

### 2. Housing Costs and Income

| Worksheet | How to read it |
| --- | --- |
| **Home Value vs Income** | Each point is a state. The horizontal axis shows median household income, the vertical axis shows median home value, and color identifies the region. The linear trend lines help you see how home values vary with income within the displayed groups. |
| **Home Value by State** | The bars compare median home values for the 20 states with the highest median home values. |
| **Income by State** | The bars show median household incomes for the same 20 states selected by home value. The worksheet title refers to the top 20 by income, but the workbook's filter is set to home value. |

Use the **Region** filter next to the scatterplot to focus on a subset of states. Hover over a mark to see its state, income, and home value. The two bar charts let you compare the price and income behind a state's affordability ratio.

### 3. Inequality and Affordability

| Worksheet | How to read it |
| --- | --- |
| **Gini vs Affordability** | The horizontal axis is the Gini index, where higher values indicate greater income inequality. The vertical axis is the home-value-to-income ratio. The points represent states and are colored by region. |
| **Gini by Region** | The bars average the state Gini indexes within each region. They summarize the state estimates, which differ from a Gini index calculated from all households in a region. |
| **Rent by Region** | The bars average state median monthly gross rent within each region. This adds rental-market context to the analysis of home values. |

Use the **Region** filter to focus the scatterplot. The trend lines show patterns in the displayed groups. The reported **0.040** correlation summarizes all 50 states together. Since the data cover one year at the state level, the analysis describes an association and cannot establish causation.

### Tableau Story

The story has five points. The introduction defines the research question and the price-to-income measure. The next three points present **Geographic Affordability**, **Housing Costs and Income**, and **Inequality and Affordability** in that order. The conclusion summarizes the regional gap and the weak association with income inequality.

## Data and measurement

The packaged workbook uses the U.S. Census Bureau's **2024 American Community Survey 1-year estimates**, with one record per state. [Census ACS summary files](https://www.census.gov/programs-surveys/acs/data/summary-file.2024.html)

| Input | Role in the workbook |
| --- | --- |
| **Median owner-occupied home value (B25077)** | Numerator in the price-to-income ratio. |
| **Median household income (B19013)** | Annual income in the ratio's denominator. |
| **Gini index (B19083)** | Measure of household income inequality on a 0–1 scale. |
| **Median gross rent (B25064)** | Monthly rental-cost context alongside the purchase-affordability analysis. |

The price-to-income ratio divides a state's median home value by its annual median household income. For example, a **4×** ratio means the median home value is four times the median annual income. The ratio omits financing costs, taxes, insurance, and variation within states.

## Project files

| File | Data and setup |
| --- | --- |
| [Case study (PDF)](case-study/Housing_Affordability_Case_Study.pdf) | The main project file. Includes the research question, findings, and two charts. |
| [Packaged Census workbook (.twbx)](tableau/Housing_Affordability_2024_ACS.twbx) | Interactive Tableau workbook with a 50-state Census extract. |
| [Original workbook definition (.twb)](tableau/Housing_Affordability.twb) | The original dashboard design for the Zillow and Census analysis. It requires the original local `Main.xlsm` as its Excel data source. |

## Original Zillow and Census analysis

- **The West had the highest average ratio.** Typical home values averaged 5.85 times annual median household income across Western states, compared with 3.54 times across Midwestern states. Both figures give each state equal weight.
- **State ratios ranged from 2.86× to 8.44×.** West Virginia had the lowest ratio, Hawaii had the highest, and California was second at 7.93×.
- **Income inequality had little association with the ratio.** Across 50 states, Pearson’s r was 0.048 and Spearman’s ρ was 0.023. Adding Washington, D.C., increased Pearson’s r to 0.094. The original hypothesis of a positive relationship received little support from this cross-section.

### Original analysis methods

The unit of analysis is the state. The primary analysis covers all 50 states. Washington, D.C., appears in the data and in a separate sensitivity check. The script verifies 51 complete, unique records, the number of states per region, valid Gini values, and positive dollar values. When reading the original Excel workbook, it also checks that every stored ratio matches the recomputed ratio.

For each state, divide the Zillow typical home value by annual median household income. Higher values indicate that homes cost more relative to local income. Regional summaries use the arithmetic mean and median of the state ratios. Pearson correlation measures linear association, and Spearman correlation checks whether the rankings move together. The Python scatterplot also shows a simple least-squares fit.

This snapshot supports comparisons at the state level. It does not establish causation or show differences within states. The affordability measure omits mortgage rates, down payments, taxes, insurance, and household-level variation. Monthly rent is available for context and is excluded from the purchase-affordability measure and correlation calculations.

### Reproduce the original analysis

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

## Sources

- U.S. Census Bureau American Community Survey. The original project attributes household income, Gini, and rent to the ACS. Relevant 2024 tables include [S1901 household income](https://data.census.gov/table/ACSST1Y2024.S1901), [B19083 Gini index](https://data.census.gov/table/ACSDT1Y2024.B19083), and [B25064 median gross rent](https://data.census.gov/table/ACSDT1Y2024.B25064).
- Zillow Research. ZHVI measures typical home value. The original workbook records the values but does not identify the source CSV’s exact vintage, series variant, or month or annual aggregation. This analysis reproduces the supplied snapshot. Verify the original Zillow series and applicable data-use terms before publicly distributing the data files. [Zillow Research housing data](https://www.zillow.com/research/data/)
- U.S. Census Bureau. Four-region definitions. [Census geographic levels](https://www.census.gov/programs-surveys/economic-census/guidance-geographies/levels.html)
