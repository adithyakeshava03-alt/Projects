"use strict";

const campus = {lat: 43.075, lon: -89.405};
const hour = 60 * 60 * 1000;
const madisonTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", weekday: "short", hour: "numeric", minute: "2-digit"
});

const byId = id => document.getElementById(id);

async function getJSON(url) {
  const response = await fetch(url, {cache: "no-cache", signal: AbortSignal.timeout(14000)});
  if (!response.ok) throw new Error("Feed returned HTTP " + response.status);
  return response.json();
}

function addRow(body, values) {
  const row = body.insertRow();
  for (const value of values) row.insertCell().textContent = value;
}

const isFresh = (stamp, maxAge) => Number.isFinite(stamp) &&
  stamp <= Date.now() + 5 * 60 * 1000 && Date.now() - stamp <= maxAge;

const feedCheckTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", dateStyle: "medium", timeStyle: "short"
});

function scheduleFeedRefresh(button, refresh, interval, periodKey = () => "") {
  let lastAttempt;
  let lastPeriod;

  function run() {
    if (button.disabled) return;
    lastAttempt = Date.now();
    lastPeriod = periodKey();
    refresh();
  }

  function check() {
    if (document.hidden) return;
    if (lastAttempt === undefined || Date.now() - lastAttempt >= interval || periodKey() !== lastPeriod) {
      run();
    }
  }

  button.addEventListener("click", run);
  document.addEventListener("visibilitychange", check);
  setInterval(check, 60 * 1000);
  check();
}
