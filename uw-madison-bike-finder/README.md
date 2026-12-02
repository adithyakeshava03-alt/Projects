# UW–Madison Bike and Dock Finder

**Question.** Where should a rider near campus go to pick up a bike or find an empty return dock? [Open the live tool and case study](https://adithyakeshava03-alt.github.io/Projects/projects/uw-madison-bike-finder.html).

## Finding from December 2, 2026

At 4:45 p.m. Central, Memorial Union had zero bikes and 17 return docks. A rider starting there would need to go about 0.16 straight-line miles to Library Mall, the nearest station reporting a bike. Returning a bike led to the opposite recommendation because Memorial Union had space. Near Dejope, the station had 14 bikes and no empty docks, so the closest eligible return was The Bakke Center, about 0.14 miles away with 11 empty docks.

These observations show why distance alone cannot answer the question. The finder ranks only recently reported stations that can handle the selected pickup or return. The [snapshot CSV](snapshot_2026-12-02.csv) contains the raw availability fields and computed distances for the four stations discussed.

## Method

1. Discover station information and station status from the [BCycle GBFS catalog](https://gbfs.bcycle.com/bcycle_madison/gbfs.json).
2. Join both feeds on station ID. Check the relevant service flag and available count. Require the operator feed and station report to be no older than 15 minutes.
3. Calculate straight-line distances from the selected starting point with the Haversine formula. Return up to five eligible stations within two miles.

The app requests updates every minute while the tab is visible. If a request fails, it labels the last report and suppresses stale results. Availability can change before a rider arrives, straight-line distance is an approximation, and BCycle operates seasonally. [Operator map](https://madison.bcycle.com/map/).

## Run locally

From the repository root, run `python -m http.server 8000 --directory docs`. Open `http://localhost:8000/projects/uw-madison-bike-finder.html`. The page needs internet access for the feed. [HTML](../docs/projects/uw-madison-bike-finder.html) · [Bike logic](../docs/projects/uw-madison-bike-finder.js) · [Shared feed utilities](../docs/projects/campus-feeds.js).
