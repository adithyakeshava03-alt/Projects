# UW–Madison Commute Temperature Patterns

A daily high does not show how cold the morning and evening campus commutes usually felt during the past several days.

I built a tracker that pairs observations near 8 a.m. and 5 p.m. on the same date and compares both against a temperature you choose. [Open the tracker and case study](https://adithyakeshava03-alt.github.io/Projects/projects/uw-madison-campus-weather.html).

## Why a daily high misses the commute

A student who leaves in the morning may need to dress for a return trip several hours later. One day’s weather can be unusual. A short rolling comparison can show whether temperatures have differed consistently at two regular departure times.

## What makes the two trips comparable

Create a table that moves forward as new days finish. Show how many matched days fall at or below a user-selected threshold in each commute window, and use the same dates for both counts.

## How I paired morning and evening readings

1. Fetch historical observations from [National Weather Service station KMSN](https://api.weather.gov/stations/KMSN/observations) for the five most recent finished dates in Madison time. KMSN is a nearby airport station and serves as a campus-area proxy.
2. Convert each timestamp to Central time and keep the closest valid temperature within 30 minutes of each target. Convert temperatures from Celsius to Fahrenheit.
3. Display missing values as gaps. Restrict threshold counts and average evening-minus-morning differences to days with both readings.
4. Request the current five-day window when the page opens, hourly while the tab is visible, at the Madison date rollover, or on manual refresh. The API makes recent observations available as they are reported. [NWS API documentation](https://www.weather.gov/documentation/services-web-api).

## Warmer evenings rarely changed the decision to bring a layer

From November 27 to December 1, 2026, five of five mornings and four of five evenings were at or below 40°F. The evening was about 3°F warmer on average. At the example 40°F cutoff, bringing a layer would have made sense for both trips on four of the five days. The [paired observations CSV](paired_observations_2026-11-27_to_12-01.csv) records the actual selected timestamps and values.

This sample describes those five dates at KMSN. It does not represent a whole season or a specific campus sidewalk. Use the rolling data to revisit the pattern and a forecast for an upcoming trip.

## Run locally

Run `python -m http.server 8000 --directory docs` from the repository root and open `http://localhost:8000/projects/uw-madison-campus-weather.html`. Internet access is required to fetch observations. [HTML](../docs/projects/uw-madison-campus-weather.html) · [Analysis code](../docs/projects/uw-madison-campus-weather.js).
