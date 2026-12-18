const homeCity = "Berkeley, CA";
const cityName = () => state.town?.name || homeCity;
const originPoint = () => state.town?.center || [37.8715, -122.269];
const distanceMi = ([a, b], [x, y]) => {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((a - x) * rad) / 2) ** 2 +
    Math.cos(a * rad) * Math.cos(x * rad) * Math.sin(((b - y) * rad) / 2) ** 2;
  return 7918 * Math.asin(Math.min(1, Math.sqrt(h)));
};
const resources = new Map();
function indexData(name) {
  if (!resources.has(name))
    resources.set(
      name,
      fetch(name + "-us.json")
        .then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        })
        .catch((err) => {
          resources.delete(name);
          throw err;
        }),
    );
  return resources.get(name);
}
const normalizeCity = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "");
function matches(rows, value) {
  const q = normalizeCity(value);
  if (!q) return [];
  if (/^\d/.test(q)) {
    if (q.length !== 5) return [];
    for (const row of rows) {
      const zip = row[3].find((z) => z[0] === q);
      if (zip) return [[row, zip]];
    }
    return [];
  }
  const exact = [],
    other = [];
  for (const row of rows) {
    const name = normalizeCity(row[0]);
    if (name === q || name.slice(0, -2) === q) exact.push([row]);
    else if (name.startsWith(q) && other.length < 8) other.push([row]);
  }
  return exact.concat(other).slice(0, 10);
}
function closestCity(rows, point) {
  let best = Infinity,
    result = [];
  for (const row of rows)
    for (const zip of row[3]) {
      const d = distanceMi(point, zip.slice(1));
      if (d < best) {
        best = d;
        result = [[row, zip]];
      }
    }
  return best <= 35 ? result : [];
}
const prompts = [
  [
    "Find a secret alphabet",
    "Find a letter hiding in a railing, branch or shadow. Frame it like a book cover.",
  ],
  [
    "Ten seconds of quiet",
    "Listen for the faintest sound around you. Photograph a detail that hints at it.",
  ],
  [
    "Borrow a frame",
    "Use a gap between two objects to frame a third. Leave the edges in the shot.",
  ],
  [
    "Make a menu",
    "Find two colors nearby. Invent a name for a dessert that uses both.",
  ],
  [
    "Spot the repair",
    "Find a patch, a fresh coat of paint or a mismatched brick. Photograph where old meets new.",
  ],
  [
    "Follow a shadow",
    "Find a shadow longer than its owner. Take a picture that leaves the owner out.",
  ],
  [
    "A postcard in one color",
    "Pick one color and find it three times in a single photo.",
  ],
  [
    "Plate a skyline",
    "Arrange something from your kitchen like a tiny city. Shoot it from table height.",
  ],
];
const paired = prompts.map(([title, task], i) => [
  i % 4,
  "Two places, one prompt",
  title,
  task,
]);
function townFor([name, lat, lon, zips, point], zip, stops) {
  const center = zip ? zip.slice(1) : [lat, lon];
  const seen = new Set();
  const nearby = stops
    .map((s) => [s, distanceMi(center, s.slice(1, 3))])
    .filter(([, d]) => d <= 8)
    .sort((a, b) => a[1] - b[1])
    .filter(([[n]]) => !seen.has(n) && seen.add(n))
    .slice(0, 7)
    .map(([s]) => s);
  return { name, center, point, zip: zip?.[0], nearby };
}
function catalog(town) {
  if (!town || town.name === homeCity) return berkeleyPlaces;
  const spots = town.nearby.slice();
  return prompts.map(([title, task], i) => {
    const spot = i === 7 ? null : spots.shift();
    const details = {
      LIBR: "Start outside the library.",
      MUS: "Look at the museum’s exterior.",
      BCH: "Stay on the public shore path.",
      PRK: "Start at the park entrance.",
      GDN: "Look near the garden gate.",
      THTR: "Start near the marquee.",
    };
    if (spot && details[spot[3]]) task = details[spot[3]] + " " + task;
    return [
      i % 4,
      spot?.[0] || "Choose your own spot",
      title,
      task,
      [15, 10, 15, 10, 25, 20, 15, 10][i],
      0,
      ...(spot ? spot.slice(1, 3) : []),
    ];
  });
}
function switchTown(town) {
  const { saved, active, field, day } = state;
  const area = (t) => t?.zip || t?.name || homeCity;
  const trips = {
    ...state.trips,
    [area(state.town)]: { saved, active, field, day },
  };
  const prior = trips[area(town)];
  save({
    town,
    trips,
    saved: prior?.saved || [],
    active: prior?.active ?? null,
    field: prior?.field ?? null,
    day: prior?.day ?? null,
  });
  near = null;
  draft = null;
  filter = "All";
  modal.close();
  render();
}
function cityPicker() {
  show(
    '<h2>Where to?</h2><label>U.S. city or ZIP<input id="lookup" type="search" placeholder="Boston, MA or 02108" autocomplete="off"></label><div id="townResults" aria-live="polite"></div>' +
      btn("Find my area", "gpsCity", "pill") +
      "<p>Location is optional. We use it here to suggest a ZIP. Your selected area sets the weather and nearby stops.</p>" +
      credits(),
  );
  const input = $("#lookup"),
    box = $("#townResults");
  let seq = 0;
  async function search(gps = false) {
    const id = ++seq;
    box.textContent = "Finding places…";
    try {
      const rows = await indexData("cities");
      const results = gps
        ? closestCity(
            rows,
            await new Promise((ok, no) =>
              navigator.geolocation.getCurrentPosition(
                (p) => ok([p.coords.latitude, p.coords.longitude]),
                no,
                { timeout: 10000 },
              ),
            ),
          )
        : matches(rows, input.value.trim() || homeCity);
      if (id !== seq) return;
      box.innerHTML =
        results
          .map(
            ([row, zip], i) =>
              '<button class="townRow" data-choice="' +
              i +
              '">' +
              esc(row[0]) +
              (zip ? " · " + zip[0] : "") +
              " ↗</button>",
          )
          .join("") ||
        "Try a city with a state abbreviation or a five-digit ZIP.";
      box.onclick = async (e) => {
        const found = results[e.target.dataset.choice];
        if (!found) return;
        const token = ++seq;
        box.textContent = "Looking for stops…";
        const stops =
          found[0][0] === homeCity
            ? []
            : await indexData("stops").catch(() => null);
        if (!box.isConnected || token !== seq) return;
        if (!stops) {
          box.textContent =
            "Couldn’t download the guide. Check your connection and search again.";
          return;
        }
        switchTown(townFor(found[0], found[1], stops));
      };
    } catch {
      if (id === seq)
        box.textContent = gps
          ? "Location unavailable. Type a city instead."
          : "Guide unavailable. Try again when connected.";
    }
  }
  input.oninput = () => search();
  $("#lookup").focus();
  $('[data-do="gpsCity"]').onclick = () => search(true);
  search();
}
function credits() {
  return '<p class="forecast">Places adapted from <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>';
}
// Keep city metadata in the existing synced mission field for older clients.
function stampCity(e) {
  return /^\[([^\]]+, [A-Z]{2})\] /.exec(e.mission || "")?.[1] || homeCity;
}
function stampText(e) {
  return (e.mission || "").replace(/^\[[^\]]+, [A-Z]{2}\] /, "");
}
function missionFor(i) {
  const stop = outing(i);
  if (cityName() === homeCity)
    return stop ? stop.name + " · " + stop.task : null;
  return (
    "[" +
    cityName() +
    "] " +
    (stop?.name || places[i][1]) +
    " · " +
    (stop?.task || places[i][3])
  ).slice(0, 450);
}
function areaOf(e) {
  return stampCity(e) === homeCity
    ? districts.findIndex((d) => d.slice(1).includes(e.i))
    : stampCity(e) + ":" + stampText(e).split(" · ")[0];
}
function usMap() {
  const counts = new Map();
  for (const e of state.log)
    counts.set(stampCity(e), (counts.get(stampCity(e)) || 0) + 1);
  const names = [...new Set([cityName(), ...counts.keys()])];
  if (typeof fetch === "function")
    indexData("cities")
      .then((rows) => {
        const map = $("#usaMap");
        if (!map || map.dataset.city !== cityName()) return;
        const points = new Map(rows.map((r) => [r[0], r[4]]));
        map.innerHTML = names
          .map((n) => {
            const p = points.get(n);
            return p?.length
              ? '<span title="' +
                  esc(n) +
                  '" style="left:' +
                  p[0] / 9.75 +
                  "%;top:" +
                  p[1] / 6.1 +
                  "%;background:" +
                  (n === cityName() ? "#ff8cb7" : "#ffda70") +
                  '"></span>'
              : "";
          })
          .join("");
      })
      .catch(() => {});
  return (
    '<div class="atlas nationwide"><div id="usaMap" data-city="' +
    esc(cityName()) +
    '"></div><div><small>United States · ' +
    counts.size +
    " stamped</small><h2>" +
    esc(cityName()) +
    "</h2>" +
    btn("Change city", "cities", "pill") +
    '<div class="cityStamps">' +
    [...counts]
      .map(([n, c]) => "<strong>" + esc(n) + " · " + c + "</strong>")
      .join("") +
    "</div><p>Check access and hours before heading out. Stay in public areas. Distances are straight-line estimates.</p>" +
    credits() +
    "</div></div>"
  );
}
