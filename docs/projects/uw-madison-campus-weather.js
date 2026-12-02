"use strict";

const weatherBase = "https://api.weather.gov";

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
    .filter(period => Number.isFinite(Date.parse(period.startTime)) && Date.parse(period.endTime) > Date.now())
    .slice(0, 8) : [];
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
  const temperatures = upcoming.map(period => period.temperature).filter(Number.isFinite);
  const unit = upcoming[0].temperatureUnit;
  if (temperatures.length && unit && upcoming.every(period => period.temperatureUnit === unit)) {
    const low = Math.min(...temperatures);
    const high = Math.max(...temperatures);
    label.textContent += " Temperature range: " + (low === high
      ? low + "°" + unit : low + "–" + high + "°" + unit) + ".";
  }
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


byId("refresh-weather").addEventListener("click", refreshWeather);
refreshWeather();
setInterval(() => { if (!document.hidden) refreshWeather(); }, 5 * 60 * 1000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshWeather();
});
