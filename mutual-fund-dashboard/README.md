# Mutual Fund Portfolio Performance Dashboard

**[Open the live Streamlit demo](https://mutual-fund-dashboard-kpbu2ynlrqzkr2hlwcnaru.streamlit.app/)**

> **Public demo data.** The included allocation workbook and sample NAV CSV are synthetic. Real fund NAVs mode combines those fictional allocations with published mutual fund prices. Confidential MIRA Money and client data were excluded.

During my MIRA Money internship, I co-developed a Python and Streamlit workflow that combined Excel allocation files with historical mutual fund net asset values (NAVs) to automate return reporting and benchmark comparisons.

This standalone demo uses invented portfolio allocations and fetches actual historical Indian mutual fund NAVs from [MFapi.in](https://www.mfapi.in/docs/). The Streamlit entry point is [`app.py`](app.py).

## Run locally

Use Python 3.12. From this folder, install the dependencies and start Streamlit.

```bash
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

The app opens in **Real fund NAVs** mode with no uploads or API keys. It values the fictional portfolios using published NAV histories for three direct growth plans. The benchmark by default is the UTI Nifty 50 Index Fund's NAV, used as an investable proxy for the index. The app uses only valuation dates common to all four funds and shows the latest common date. The provider response is cached for one hour. The **Synthetic demo** mode uses local sample data and works offline.

### Sample portfolios

The [sample allocation workbook](data/sample_allocations.xlsx) contains five fictional portfolios. Each worksheet uses the same three funds and allocation dates, so you can see how different weights change the results side by side.

| Portfolio | Allocation example |
| --- | --- |
| Balanced | Spreads the allocation across all three funds. |
| Growth | Assigns 60% to 70% to the first fund in the sample. |
| Index Tilt | Assigns 65% to 70% to the Nifty Next 50 index fund in real-NAV mode. |
| Flexi Cap Tilt | Assigns 65% to 75% to the flexi-cap fund in real-NAV mode. |
| Small Cap Tilt | Assigns 45% to 55% to the small-cap fund in real-NAV mode. |

These are all equity examples. The same workbook works in both built-in modes. To try **Upload files**, pair it with the [sample NAV CSV](data/sample_navs.csv).

All portfolios appear together in the growth chart and return tables. Choose a benchmark and chart date range in the sidebar. To run your own data, select **Upload files** and provide both files.

- Allocation workbook (.xlsx). One worksheet per portfolio. The first column is `Scheme Code`, followed by ISO-date headers (YYYY-MM-DD) and the weights assigned on each date. Each date’s weights should sum to 1 or 100.
- NAV file (.csv). The first row contains `Date` and one column per scheme code. Prefix optional benchmark series with `Benchmark:`. Provide one row per valuation date and a positive price for each active holding during its holding period. Include data from on or before the first allocation date.

## How performance is calculated

The app rebalances at the first observed close on or after each allocation date. Weights drift between rebalances as fund prices change. The growth chart, period returns, and calendar-year returns all derive from the same portfolio value series. The comparison uses dates shared by the portfolios. The growth chart rebases each portfolio and the selected benchmark to 100 on the first displayed date. Rebalance returns are grouped by exact start and end dates, with N/A where a portfolio has no matching period.

Trailing returns use the available history through the selected end date. Month-to-date and year-to-date calculations use the last available valuation at or before the previous month-end or year-end. One-, three-, and five-year returns are annualized. Unavailable lookbacks display as N/A. Missing active NAVs produce a validation error. The model assumes no fees, taxes, external cash flows, or trading costs.

## Verify

```bash
python -m unittest discover -s tests -v
```
