# UW–Madison Campus Live

Find a bike or dock near campus and check the latest weather before leaving. [Open the live app](https://adithyakeshava03-alt.github.io/Projects/projects/uw-campus-live.html).

## Bike and dock finder

Choose a starting area and whether you need a bike or a place to return one. The app discovers the Madison BCycle station information and status endpoints from the [public GBFS catalog](https://gbfs.bcycle.com/bcycle_madison/gbfs.json), then joins the two responses by station ID. The first feed supplies names and coordinates. The second reports whether a station is installed and accepting pickups or returns, how many bikes and docks it has, and when it last reported.

The app calculates straight-line distances using the Haversine formula and displays the five nearest matches within two miles. A station needs a recent report and at least one available bike or dock for the requested action. The app suppresses status older than 15 minutes. It checks the feed every minute while the tab is visible and shows the report’s timestamp. The operator runs seasonally. [Madison BCycle system map](https://madison.bcycle.com/map/).

## Campus weather

The app asks the [National Weather Service API](https://www.weather.gov/documentation/services-web-api) which forecast grid covers an approximate central campus point (43.075, −89.405). It takes the next eight hourly forecast periods, formats them in Madison time, and highlights the highest precipitation probability within that window. It also fetches the latest reported observation from Madison’s airport station KMSN and labels it separately from the campus forecast.

Forecasts and observations load independently. Weather refreshes every five minutes while the tab is visible. A failed refresh can retain recent data with a visible label. The display suppresses observations over two hours old and forecasts issued over twelve hours ago.

## Run locally

From the repository root, run `python -m http.server 8000 --directory docs` and open `http://localhost:8000/projects/uw-campus-live.html`. Use [the HTML](../docs/projects/uw-campus-live.html) and [the JavaScript](../docs/projects/uw-campus-live.js) to follow the flow from fetching the responses to rendering each result. The app requires internet access to read the feeds.
