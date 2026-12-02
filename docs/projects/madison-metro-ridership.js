"use strict";

const transitQuery = new URLSearchParams({
  "$where": "ntd_id='50005' AND mode in ('MB','RB') AND tos='DO' AND date >= '2024-10-01T00:00:00'",
  "$order": "date DESC,mode ASC",
  "$limit": "1000"
});
const transitUrl = "https://data.transportation.gov/resource/8bui-9xvu.json?" + transitQuery;
const number = new Intl.NumberFormat("en-US");
const roundOne = new Intl.NumberFormat("en-US", {maximumFractionDigits: 1, minimumFractionDigits: 1});
const monthLabel = new Intl.DateTimeFormat("en-US", {month: "long", year: "numeric", timeZone: "UTC"});
let months = new Map();
let latestMonth = "";
let checkedAt;

function formatMonth(key) {
  return monthLabel.format(new Date(key + "-01T00:00:00Z"));
}

function collectMonths(rows) {
  const service = new Map();
  for (const row of rows) {
    const key = row.date?.slice(0, 7);
    if (!key || !["MB", "RB"].includes(row.mode)) continue;
    if (!service.has(key)) service.set(key, new Map());
    const byMode = service.get(key);
    if (byMode.has(row.mode)) throw new Error("Duplicate month and mode");
    const read = value => value !== null && value !== undefined && value !== "" ? Number(value) : NaN;
    byMode.set(row.mode, {boardings: read(row.upt), hours: read(row.vrh)});
  }
  const complete = new Map();
  for (const [key, byMode] of service) {
    const rows = [...byMode.values()];
    if (rows.length !== 2 || rows.some(row => !Number.isFinite(row.boardings) || row.boardings < 0 ||
      !Number.isFinite(row.hours) || row.hours <= 0)) continue;
    const boardings = rows.reduce((sum, row) => sum + row.boardings, 0);
    const hours = rows.reduce((sum, row) => sum + row.hours, 0);
    complete.set(key, {boardings, hours, rate: boardings / hours});
  }
  return complete;
}

function annualChange(value, prior) {
  if (!prior) return "—";
  const change = 100 * (value / prior - 1);
  return (change > 0 ? "+" : "") + roundOne.format(change) + "%";
}

function compareMonths() {
  const selection = byId("report-month").value;
  const key = selection === "latest" ? latestMonth : selection;
  const current = months.get(key);
  if (!current) return;
  const priorKey = (Number(key.slice(0, 4)) - 1) + key.slice(4);
  const prior = months.get(priorKey);
  const body = byId("transit-comparison");
  body.replaceChildren();
  addRow(body, ["Boardings", number.format(current.boardings),
    prior ? number.format(prior.boardings) : "—", annualChange(current.boardings, prior?.boardings)]);
  addRow(body, ["Service hours", number.format(current.hours),
    prior ? number.format(prior.hours) : "—", annualChange(current.hours, prior?.hours)]);
  addRow(body, ["Boardings per service hour", roundOne.format(current.rate),
    prior ? roundOne.format(prior.rate) : "—", annualChange(current.rate, prior?.rate)]);
  byId("selected-header").textContent = formatMonth(key);
  byId("prior-header").textContent = formatMonth(priorKey);
  byId("transit-table").hidden = false;
  byId("transit-interpretation").textContent = prior
    ? "Boardings were " + (current.boardings >= prior.boardings ? "at or above" : "below") +
      " the same month a year earlier, and boardings per service hour were " +
      (current.rate >= prior.rate ? "at or above" : "below") + " that comparison month."
    : "The prior-year comparison is unavailable for this month.";
  const history = byId("transit-history");
  history.replaceChildren();
  for (const [date, values] of [...months].filter(([date]) => date <= key)
    .sort(([a], [b]) => b.localeCompare(a)).slice(0, 12)) {
    addRow(history, [formatMonth(date), number.format(values.boardings), number.format(values.hours),
      roundOne.format(values.rate)]);
  }
  byId("transit-history-table").hidden = false;
}

async function refreshTransit() {
  const button = byId("refresh-transit");
  if (button.disabled) return;
  button.disabled = true;
  const status = byId("transit-status");
  status.textContent = "Checking the latest published FTA release…";
  try {
    const next = collectMonths(await getJSON(transitUrl));
    const keys = [...next.keys()].sort().reverse();
    if (!keys.length) throw new Error("No complete months");
    months = next;
    latestMonth = keys[0];
    checkedAt = Date.now();
    const selector = byId("report-month");
    const selected = selector.value;
    selector.replaceChildren(
      new Option("Latest reported month", "latest"),
      ...keys.map(key => new Option(formatMonth(key), key))
    );
    if (months.has(selected)) selector.value = selected;
    selector.disabled = false;
    status.textContent = "Latest complete service month: " + formatMonth(latestMonth) +
      ". Checked " + feedCheckTime.format(checkedAt) + " Madison time.";
    compareMonths();
  } catch {
    status.textContent = months.size
      ? "The FTA refresh failed. Showing the data last checked " + feedCheckTime.format(checkedAt) + " Madison time."
      : "FTA data are unavailable. Try refreshing the release.";
  } finally {
    button.disabled = false;
  }
}

byId("report-month").addEventListener("change", compareMonths);
scheduleFeedRefresh(byId("refresh-transit"), refreshTransit, 6 * hour);
