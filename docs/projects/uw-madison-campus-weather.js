"use strict";

const observationUrl = "https://api.weather.gov/stations/KMSN/observations";
const localClock = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});
const dayLabel = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", weekday: "short", month: "short", day: "numeric"
});
let days = [];
let checkedAt;

function localFields(date) {
  const parts = Object.fromEntries(localClock.formatToParts(date).map(p => [p.type, p.value]));
  return {day: parts.year + "-" + parts.month + "-" + parts.day,
    minute: Number(parts.hour) * 60 + Number(parts.minute)};
}

function completedDays() {
  const today = new Date(localFields(Date.now()).day + "T00:00:00Z");
  return Array.from({length: 5}, (_, index) =>
    new Date(today.getTime() - (index + 1) * 24 * hour).toISOString().slice(0, 10));
}

async function readDay(date) {
  // This UTC window covers both target hours in Central Standard and Daylight Time.
  const query = new URLSearchParams({
    start: date + "T12:30:00Z", end: date + "T23:50:00Z", limit: "200"
  });
  const {features} = await getJSON(observationUrl + "?" + query);
  const observations = features.map(({properties}) => {
    const time = Date.parse(properties.timestamp);
    if (!Number.isFinite(time)) return null;
    const local = localFields(time);
    const celsius = properties.temperature?.value;
    if (local.day !== date || !Number.isFinite(celsius)) return null;
    return {time, minute: local.minute, fahrenheit: celsius * 9 / 5 + 32};
  }).filter(Boolean);

  function nearest(target) {
    return observations.map(item => ({...item, gap: Math.abs(item.minute - target)}))
      .filter(item => item.gap <= 30)
      .sort((a, b) => a.gap - b.gap || a.time - b.time)[0];
  }
  return {date, morning: nearest(8 * 60), evening: nearest(17 * 60)};
}

function renderWeather() {
  const body = byId("comparison-rows");
  body.replaceChildren();
  byId("commute-table").hidden = !days.length;
  const threshold = Number(byId("cold-threshold").value);
  const pairs = days.filter(day => day.morning && day.evening);
  const format = point => point ? point.fahrenheit.toFixed(1) + "°F" : "—";
  const signed = value => (value > 0 ? "+" : "") + value.toFixed(1) + "°F";
  if (!pairs.length) {
    byId("weather-interpretation").textContent = "No dates have both observations in the selected time windows.";
  } else {
    const morningCold = pairs.filter(row => row.morning.fahrenheit <= threshold).length;
    const eveningCold = pairs.filter(row => row.evening.fahrenheit <= threshold).length;
    const mean = pairs.reduce((total, day) => total + day.evening.fahrenheit - day.morning.fahrenheit, 0) / pairs.length;
    byId("weather-interpretation").textContent =
      "At or below " + threshold + "°F at 8 a.m. on " + morningCold + " of " + pairs.length +
      " matched days and at 5 p.m. on " + eveningCold + " of " + pairs.length +
      ". Average change from morning to evening: " + signed(mean) + ".";
  }
  for (const day of days) {
    const change = day.morning && day.evening
      ? signed(day.evening.fahrenheit - day.morning.fahrenheit) : "—";
    addRow(body, [dayLabel.format(new Date(day.date + "T00:00:00Z")),
      format(day.morning), format(day.evening), change]);
  }
}

async function refreshWeather() {
  const button = byId("refresh-weather");
  if (button.disabled) return;
  button.disabled = true;
  const status = byId("weather-status");
  status.textContent = "Checking airport observations for the last five completed days…";
  try {
    const dates = completedDays();
    const results = await Promise.allSettled(dates.map(readDay));
    const failed = results.filter(result => result.status === "rejected").length;
    if (failed === dates.length) {
      status.textContent = days.length
        ? "The refresh failed. Showing the data last checked " + feedCheckTime.format(checkedAt) + " Madison time."
        : "Airport observations are unavailable. Try refreshing.";
      return;
    }
    days = results.map((result, index) => result.status === "fulfilled"
      ? result.value : {date: dates[index]});
    checkedAt = Date.now();
    status.textContent = "Checked " + feedCheckTime.format(checkedAt) + " Madison time." +
      (failed ? " Data could not be retrieved for " + failed + " of 5 days." : "");
    renderWeather();
  } finally {
    button.disabled = false;
  }
}

byId("cold-threshold").addEventListener("change", renderWeather);
scheduleFeedRefresh(byId("refresh-weather"), refreshWeather, hour, () => localFields(Date.now()).day);
