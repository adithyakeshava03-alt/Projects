"use strict";

const campus = {lat: 43.075, lon: -89.405};
const bikesFeed = "https://gbfs.bcycle.com/bcycle_madison/gbfs.json";
const weatherBase = "https://api.weather.gov";
const hour = 60 * 60 * 1000;
const madisonTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "2-digit"
});

const byId = id => document.getElementById(id);

async function getJSON(url) {
  const response = await fetch(url, {signal: AbortSignal.timeout(14000)});
  if (!response.ok) throw new Error("Feed returned HTTP " + response.status);
  return response.json();
}

function addRow(body, values) {
  const row = body.insertRow();
  for (const value of values) row.insertCell().textContent = value;
}

function distanceMiles(a, b) {
  const radians = degrees => degrees * Math.PI / 180;
  const dLat = radians(b.lat - a.lat);
  const dLon = radians(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 3959 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

const flagOn = value => value === 1 || value === true;
const isFresh = (stamp, maxAge) => Number.isFinite(stamp) &&
  stamp <= Date.now() + 5 * 60 * 1000 && Date.now() - stamp <= maxAge;

let bikeSnapshot = null;
let bikeError = false;

async function loadBikeFeeds() {
  const catalog = await getJSON(bikesFeed);
  const feeds = new Map(catalog.data.en.feeds.map(feed => [feed.name, feed.url]));
  const [details, status] = await Promise.all([
    getJSON(feeds.get("station_information")), getJSON(feeds.get("station_status"))
  ]);
  const availability = new Map(status.data.stations.map(station => [station.station_id, station]));
  return {
    updated: Number(status.last_updated) * 1000,
    stations: details.data.stations
      .filter(station => Number.isFinite(station.lat) && Number.isFinite(station.lon))
      .map(station => ({...station, availability: availability.get(station.station_id)}))
  };
}

function updateAnchors() {
  const select = byId("anchor");
  const current = select.value;
  const nearby = bikeSnapshot.stations
    .filter(station => distanceMiles(campus, station) <= 2)
    .sort((a, b) => a.name.localeCompare(b.name));
  select.replaceChildren(new Option("Central campus", ""));
  for (const station of nearby) select.add(new Option(station.name, station.station_id));
  if ([...select.options].some(option => option.value === current)) select.value = current;
}

function renderBikes() {
  const table = byId("bike-table");
  const body = byId("bike-rows");
  const label = byId("bike-status");
  table.hidden = true;
  body.replaceChildren();
  if (!bikeSnapshot) {
    label.textContent = "BCycle availability is unavailable. Try refreshing or check the operator’s map.";
    return;
  }
  if (!isFresh(bikeSnapshot.updated, hour / 4)) {
    label.textContent = "BCycle’s last report (" +
      (Number.isFinite(bikeSnapshot.updated) ? madisonTime.format(bikeSnapshot.updated) : "time unknown") +
      ") is too old to recommend stations.";
    return;
  }

  const returning = byId("mode").value === "return";
  const reference = bikeSnapshot.stations.find(station => station.station_id === byId("anchor").value) || campus;
  const options = [];
  for (const station of bikeSnapshot.stations) {
    const live = station.availability;
    if (!live || !flagOn(live.is_installed) || !isFresh(Number(live.last_reported) * 1000, hour / 4)) continue;
    const count = returning ? live.num_docks_available : live.num_bikes_available;
    const open = returning ? live.is_returning : live.is_renting;
    const distance = distanceMiles(reference, station);
    if (flagOn(open) && Number.isFinite(count) && count > 0 && distance <= 2) {
      options.push({station, live, distance});
    }
  }
  options.sort((a, b) => a.distance - b.distance || a.station.name.localeCompare(b.station.name));

  const report = (bikeError ? "Refresh failed. Last report " : "BCycle report ") +
    madisonTime.format(bikeSnapshot.updated) + " Madison time. ";
  label.textContent = report + (options.length
    ? "Showing up to five available stations within 2 miles."
    : "No station with recent reported availability within 2 miles.");
  for (const {station, live, distance} of options.slice(0, 5)) {
    addRow(body, [station.name, distance.toFixed(2) + " mi",
      flagOn(live.is_renting) && Number.isFinite(live.num_bikes_available) ? live.num_bikes_available : "—",
      flagOn(live.is_returning) && Number.isFinite(live.num_docks_available) ? live.num_docks_available : "—"]);
  }
  table.hidden = !options.length;
}

async function refreshBikes() {
  const button = byId("refresh-bikes");
  if (button.disabled) return;
  button.disabled = true;
  try {
    bikeSnapshot = await loadBikeFeeds();
    bikeError = false;
    updateAnchors();
  } catch {
    bikeError = true;
  } finally {
    renderBikes();
    button.disabled = false;
  }
}

let forecast = null;
let observation = null;

async function loadForecast() {
  const point = await getJSON(weatherBase + "/points/" + campus.lat + "," + campus.lon);
  return (await getJSON(point.properties.forecastHourly)).properties;
}

function renderForecast(failed) {
  const label = byId("weather-status");
  const table = byId("weather-table");
  const body = byId("weather-rows");
  body.replaceChildren();
  const upcoming = Array.isArray(forecast?.periods) ? forecast.periods
    .filter(period => Date.parse(period.endTime) > Date.now()).slice(0, 8) : [];
  const updated = Date.parse(forecast?.updateTime);
  if (!upcoming.length || !isFresh(updated, 12 * hour)) {
    label.textContent = "A recent hourly forecast is unavailable. Try the National Weather Service.";
    table.hidden = true;
    return;
  }

  const chances = upcoming.map(p => p.probabilityOfPrecipitation?.value).filter(Number.isFinite);
  label.textContent = (failed ? "Refresh failed. Last forecast issued " : "Forecast issued ") +
    madisonTime.format(updated) + " Madison time." +
    (chances.length ? " Highest precipitation chance shown: " + Math.max(...chances) + "%." : "");
  for (const period of upcoming) {
    const chance = period.probabilityOfPrecipitation?.value;
    addRow(body, [
      madisonTime.format(new Date(period.startTime)),
      Number.isFinite(period.temperature) ? period.temperature + "°" + period.temperatureUnit : "—",
      Number.isFinite(chance) ? chance + "%" : "—",
      [period.windDirection, period.windSpeed].filter(Boolean).join(" ") || "—",
      period.shortForecast || "—"
    ]);
  }
  table.hidden = false;
}

function renderObservation(failed) {
  const label = byId("weather-now");
  const observedAt = Date.parse(observation?.timestamp);
  if (!isFresh(observedAt, 2 * hour)) {
    label.textContent = "A recent airport observation is unavailable.";
    return;
  }
  const celsius = observation.temperature?.value;
  const temperature = Number.isFinite(celsius) ? Math.round(celsius * 9 / 5 + 32) + "°F" : "";
  const values = [temperature, observation.textDescription].filter(Boolean).join(" · ");
  label.textContent = (failed ? "Last KMSN observation" : "KMSN observation") + " · " +
    madisonTime.format(observedAt) + (values ? " · " + values : "");
}

async function refreshWeather() {
  const button = byId("refresh-weather");
  if (button.disabled) return;
  button.disabled = true;
  try {
    const [forecastResult, observedResult] = await Promise.allSettled([
      loadForecast(), getJSON(weatherBase + "/stations/KMSN/observations/latest")
    ]);
    if (forecastResult.status === "fulfilled") forecast = forecastResult.value;
    if (observedResult.status === "fulfilled") observation = observedResult.value.properties;
    renderForecast(forecastResult.status === "rejected");
    renderObservation(observedResult.status === "rejected");
  } finally {
    button.disabled = false;
  }
}

byId("refresh-bikes").addEventListener("click", refreshBikes);
byId("refresh-weather").addEventListener("click", refreshWeather);
byId("anchor").addEventListener("change", renderBikes);
byId("mode").addEventListener("change", renderBikes);

refreshBikes();
refreshWeather();
setInterval(() => { if (!document.hidden) refreshBikes(); }, 60 * 1000);
setInterval(() => { if (!document.hidden) refreshWeather(); }, 5 * 60 * 1000);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  refreshBikes();
  refreshWeather();
});
