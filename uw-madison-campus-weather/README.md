# UW–Madison Campus Weather

**Question.** If you leave later for a walk across campus, which forecast conditions change? [Open the live tool and case study](https://adithyakeshava03-alt.github.io/Projects/projects/uw-madison-campus-weather.html).

## Finding from December 2, 2026

The National Weather Service forecast issued at 2:31 p.m. Central showed 51°F at 4 p.m. and 45°F at 8 p.m. Both hours had a reported 0% precipitation chance and a south wind at 10 mph. The 6°F temperature drop was the main difference between those departure times. For someone who could choose either, the earlier hour offered the warmer walk.

The [snapshot CSV](snapshot_2026-12-02.csv) records the eight periods from 4 to 11 p.m. Central. These values are what the forecast predicted at issue time.

## Method

1. Ask the [National Weather Service API](https://www.weather.gov/documentation/services-web-api) which forecast grid covers a central campus coordinate (43.075, −89.405).
2. Keep the current and next seven hourly periods. Convert their timestamps to Madison time and summarize the temperature range and highest precipitation chance.
3. Load the latest KMSN airport observation separately and show its own timestamp. That station reports observed conditions from a different location than the campus forecast grid.

Weather refreshes every five minutes while the tab is visible. The page labels any recent data retained after a failed refresh, suppresses observations older than two hours, and suppresses forecasts issued more than twelve hours ago.

## Run locally

From the repository root, run `python -m http.server 8000 --directory docs`. Open `http://localhost:8000/projects/uw-madison-campus-weather.html`. The page needs internet access for the feed. [HTML](../docs/projects/uw-madison-campus-weather.html) · [Weather logic](../docs/projects/uw-madison-campus-weather.js) · [Shared feed utilities](../docs/projects/campus-feeds.js).
