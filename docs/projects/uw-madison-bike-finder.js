"use strict";

const bikesFeed = "https://gbfs.bcycle.com/bcycle_madison/gbfs.json";

function distanceMiles(a, b) {
  const radians = degrees => degrees * Math.PI / 180;
  const dLat = radians(b.lat - a.lat);
  const dLon = radians(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 3959 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

const flagOn = value => value === 1 || value === true;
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


byId("refresh-bikes").addEventListener("click", refreshBikes);
byId("anchor").addEventListener("change", renderBikes);
byId("mode").addEventListener("change", renderBikes);
refreshBikes();
setInterval(() => { if (!document.hidden) refreshBikes(); }, 60 * 1000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshBikes();
});
