# Madison Metro Ridership and Service

A higher monthly boarding total can reflect more demand, more service, or both. The total alone leaves these explanations unresolved.

I built a tracker that compares boardings and vehicle revenue hours with the same month last year. It calculates boardings per service hour to show how much use the service gets. [Open the tracker and case study](https://adithyakeshava03-alt.github.io/Projects/projects/madison-metro-ridership.html).

## Why boarding totals need context

UW–Madison is part of a wider transit network. Systemwide data can support a recurring discussion of demand and service. They can also identify which months deserve a closer route-level look.

## What the monthly comparison measures

Make it possible to repeat the comparison after each new federal release. Use comparable bus modes, show both demand and service, and identify when a prior-year comparison is missing.

## How I combined ridership and service data

1. Query the [FTA Complete Monthly Ridership dataset](https://data.transportation.gov/Public-Transit/Complete-Monthly-Ridership-with-Adjustments-and-Es/8bui-9xvu) for City of Madison agency ID 50005. Filter to directly operated motor bus (MB) and bus rapid transit (RB).
2. Group rows by month from October 2024 onward. Require valid counts and positive hours for both modes, then sum boardings and hours across the modes.
3. Divide total boardings by total vehicle revenue hours. Calculate percentage changes against the same calendar month a year earlier. The ratio uses the combined totals, so a small mode does not get the same weight as a larger one.
4. Fetch the newest published data on open, every six hours while the tab is visible, or on manual refresh. The default “Latest reported month” view follows each new complete month. A manually chosen month stays selected. The FTA publishes service months on a monthly cycle. The dataset can incorporate revisions and estimates.

Vehicle revenue hours are the hours of service counted by the agency, including layovers and recovery time. Each boarding is counted separately, so a transfer can add another boarding. [FTA monthly data documentation](https://www.transit.dot.gov/ntd/monthly-ridership).

## October 2026 had more boardings and fewer service hours

| Metric | October 2025 | October 2026 | Change |
| --- | ---: | ---: | ---: |
| Boardings | 1,369,561 | 1,449,749 | +5.9% |
| Vehicle revenue hours | 39,539 | 37,979 | −3.9% |
| Boardings per service hour | 34.6 | 38.2 | +10.2% |

Higher boardings came alongside fewer service hours. That is a useful prompt to investigate demand by route and time of day. It does not establish onboard crowding, a campus-specific change, or which underlying change caused the higher ratio. The [October comparison CSV](comparison_2025-10_2026-10.csv) contains the four source rows used for this example.

## Run locally

Run `python -m http.server 8000 --directory docs` from the repository root and open `http://localhost:8000/projects/madison-metro-ridership.html`. Internet access is required to request the latest release. [HTML](../docs/projects/madison-metro-ridership.html) · [Analysis code](../docs/projects/madison-metro-ridership.js).
