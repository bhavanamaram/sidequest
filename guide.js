const districts = [
  ["Waterfront", 4, 5],
  ["West Berkeley", 7],
  ["North Berkeley", 1, 3],
  ["Downtown", 6],
  ["Campus & Southside", 0, 2],
];
const positions = [
  [81, 76],
  [64, 14],
  [88, 46],
  [53, 30],
  [9, 28],
  [21, 78],
  [61, 56],
  [32, 47],
];
const seasons = ["Winter", "Spring", "Summer", "Autumn"];
const seasonFor = (day) => Math.floor((Number(day.slice(5, 7)) % 12) / 3);
const companion = () => esc(state.buddy || "Pip");
const visited = (i) =>
  state.log.some((e) => stampCity(e) === cityName() && e.i === i);
let forecast = null,
  weatherStatus = "Checking Berkeley weather…",
  monthChoice = "";
function calendarProgress() {
  const offset = (new Date(today() + "T12:00").getDay() + 6) % 7;
  const dates = new Set(state.log.map((e) => e.day));
  let streak = 0,
    longest = 0,
    run = 0,
    prev;
  for (const date of [...dates].sort()) {
    const t = Date.parse(date);
    run = t - prev === 86400000 ? run + 1 : 1;
    longest = Math.max(run, longest);
    prev = t;
  }
  const start = dates.has(today()) ? 0 : 1;
  while (dates.has(today(-start - streak))) streak++;
  const week = state.log.filter(
    (e) => e.day >= today(-offset) && e.day <= today(),
  );
  const areas = new Set(week.map((e) => areaOf(e)));
  const weeks = new Map();
  for (const e of state.log) {
    const n = (new Date(e.day + "T12:00").getDay() + 6) % 7;
    const monday = Date.parse(e.day) - n * 86400000;
    if (!weeks.has(monday)) weeks.set(monday, new Set());
    weeks.get(monday).add(areaOf(e));
  }
  const win = [...weeks.values()].some((set) => set.size >= 2);
  return { streak, longest, win, count: areas.size };
}
function extras() {
  const p = calendarProgress(),
    s = seasonFor(today());
  return [p.win, p.longest >= 3, state.log.some((e) => seasonFor(e.day) === s)];
}
function weatherLine() {
  return (
    '<span id="forecast" role="status">' +
    esc(weatherStatus) +
    '</span> · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo ↗</a>'
  );
}
async function loadForecast() {
  const here = originPoint();
  try {
    const r = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=" +
        here[0].toFixed(2) +
        "&longitude=" +
        here[1].toFixed(2) +
        "&current=temperature_2m,precipitation,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph",
      { signal: AbortSignal.timeout(7000) },
    );
    if (!r.ok) throw Error();
    const c = (await r.json()).current;
    if (
      ![c.temperature_2m, c.wind_speed_10m, c.precipitation].every(
        Number.isFinite,
      )
    )
      throw Error();
    if (here.join() !== originPoint().join()) return;
    forecast = c;
    weatherStatus =
      Math.round(c.temperature_2m) +
      "°F · " +
      (c.precipitation > 0
        ? "Rain"
        : Math.round(c.wind_speed_10m) + " mph wind") +
      (roughWeather() ? " · Short stops first" : "");
  } catch {
    if (here.join() !== originPoint().join()) return;
    forecast = null;
    weatherStatus = "Weather unavailable · using your preferences";
  }
  const box = $("#forecast");
  if (box) box.textContent = weatherStatus;
}
function roughWeather() {
  return (
    forecast &&
    (forecast.precipitation > 0 ||
      forecast.temperature_2m > 85 ||
      forecast.wind_speed_10m > 18)
  );
}
function miles(i) {
  return places[i].length < 7
    ? 0
    : distanceMi(
        near ? [near.latitude, near.longitude] : originPoint(),
        places[i].slice(6),
      );
}
function recommended(pool) {
  let options = pool.filter((i) => miles(i) <= (state.radius || Infinity));
  if (!options.length) return null;
  if (roughWeather()) {
    const short = options.filter(
      (i) => places[i][4] <= 20 && ![4, 5].includes(i),
    );
    if (short.length) options = short;
  }
  const favorites = options.filter((i) => state.likes?.includes(places[i][0]));
  return dailyPick(favorites.length ? favorites : options);
}
function suggest(pool) {
  const i = recommended(pool);
  if (i === null)
    return show(
      "<h2>Nothing that close yet</h2><p>Try a wider radius, a different mood or a longer time limit.</p>" +
        btn("Change preferences", "setup") +
        btn("Browse the map", "explore", "quiet"),
    );
  preview(i);
}
function setup() {
  show(
    '<div class="hello"><img src="pip.svg" alt=""><h2>Let’s go outside.</h2></div><form id="guideForm"><label>Name your companion<input name="buddy" maxlength="16" value="' +
      companion() +
      '"></label><fieldset><legend>What sounds fun?</legend>' +
      moods
        .map(
          (m, i) =>
            '<label style="background:' +
            colors[i] +
            '"><input type="checkbox" name="like" value="' +
            i +
            '" ' +
            (!state.likes || state.likes.includes(i) ? "checked" : "") +
            ">" +
            m +
            "</label>",
        )
        .join("") +
      '</fieldset><div class="split"><label>Time<select name="mins">' +
      options([15, 20, 30, 45], state.time, " min") +
      '</select></label><label>Budget<select name="cash">' +
      [0, 5, 10, 20]
        .map(
          (v) =>
            '<option value="' +
            v +
            '" ' +
            (state.budget === v ? "selected" : "") +
            ">$" +
            v +
            "</option>",
        )
        .join("") +
      '</select></label></div><label>Daily pick radius<select name="radius">' +
      options([1, 2, 3, 5], state.radius || 3, " mi") +
      '</select></label><p id="origin">Straight-line distance from ' +
      (near ? "your location" : "the selected area") +
      '.</p><button type="button" id="originBtn" class="quiet">' +
      (near ? "Use selected area" : "Use my location") +
      '</button><button class="primary">' +
      (finished() ? "Save preferences" : "Find my quest →") +
      "</button><output></output></form>",
  );
  const owner = key,
    form = $("#guideForm"),
    loc = $("#originBtn"),
    hint = $("#origin");
  loc.onclick = () => {
    if (near) {
      near = null;
      hint.textContent = "From the selected area.";
      loc.textContent = "Use my location";
      return;
    }
    if (!navigator.geolocation) {
      hint.textContent = "Location unavailable. Using downtown.";
      return;
    }
    loc.disabled = true;
    hint.textContent = "Finding your starting point…";
    navigator.geolocation.getCurrentPosition(
      (p) => {
        if (owner !== key || !form.isConnected) return;
        near = p.coords;
        hint.textContent = "From your location for this session.";
        loc.textContent = "Use selected area";
        loc.disabled = false;
      },
      () => {
        hint.textContent = "Location unavailable. Using downtown.";
        loc.disabled = false;
      },
      { timeout: 8000 },
    );
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (owner !== key || loc.disabled) return;
    const f = new FormData(form);
    const likes = f.getAll("like").map(Number);
    if (!likes.length) {
      form.querySelector("output").textContent = "Pick at least one interest.";
      return;
    }
    save({
      buddy: f.get("buddy").trim() || "Pip",
      likes,
      time: +f.get("mins"),
      budget: +f.get("cash"),
      radius: +f.get("radius"),
      welcomed: true,
    });
    render();
    if (finished()) modal.close();
    else suggest(places.map((_, i) => i).filter(eligible));
  };
}
function fieldGuide(content) {
  const p = calendarProgress(),
    weekend = [0, 6].includes(new Date(today() + "T12:00").getDay());
  const intro =
    !state.welcomed && !state.log.length
      ? '<div class="welcome"><strong>Hi, I’m Pip!</strong><span>Tell me what you like. I’ll pick our first stop.</span>' +
        btn("Choose city", "cities", "pill") +
        btn("Meet Pip", "setup", "pill") +
        btn("Skip", "skipIntro", "quiet") +
        "</div>"
      : "";
  return (
    intro +
    content +
    '<div class="weekly"><div><small>Monday – Sunday</small><h3>' +
    (p.count >= 2 ? "Two places explored!" : "Visit two places") +
    "</h3><p>" +
    Math.min(2, p.count) +
    " / 2 · " +
    (p.win ? "Pennant collected" : "Earn a pennant for your room") +
    " · " +
    p.streak +
    " day streak</p></div>" +
    btn("Open map", "explore", "pill") +
    (weekend ? btn("Weekend mystery", "weekend", "pill") : "") +
    btn("Personalize", "setup", "quiet") +
    '</div><p class="forecast">' +
    weatherLine() +
    "</p>"
  );
}
function mapPage() {
  if (cityName() !== homeCity) return usMap();
  return (
    '<div class="atlas"><div class="paperMap" role="group" aria-label="Illustrated Berkeley map">' +
    positions
      .map(
        ([x, y], i) =>
          '<button style="left:' +
          x +
          "%;top:" +
          y +
          "%;background:" +
          colors[places[i][0]] +
          '" class="pin ' +
          (visited(i) ? "ink" : "") +
          '" data-do="pin' +
          i +
          '" aria-label="' +
          esc(places[i][1]) +
          (visited(i) ? " stamped" : "") +
          '">' +
          (visited(i) ? "✓" : i + 1) +
          "</button>",
      )
      .join("") +
    '<button class="secret" data-do="secret" aria-label="Open the hidden envelope">✉</button></div><div class="mapkey"><small>Berkeley · illustrated guide</small><h2>' +
    places.filter((_, i) => visited(i)).length +
    " / 8 stamps</h2>" +
    districts
      .map(
        ([area, ...ids]) =>
          "<div><strong>" +
          area +
          " · " +
          Math.round((100 * ids.filter(visited).length) / ids.length) +
          "%</strong>" +
          ids
            .map(
              (i) =>
                '<button data-do="pin' +
                i +
                '">' +
                (i + 1) +
                " · " +
                places[i][1] +
                (visited(i) ? " ✓" : "") +
                "</button>",
            )
            .join("") +
          "</div>",
      )
      .join("") +
    '</div></div><p class="forecast">Illustration only · ' +
    weatherLine() +
    "</p>"
  );
}
function special(weekend) {
  const pool = places.map((_, i) => i).filter(eligible),
    i = recommended(pool);
  if (i === null) return suggest(pool);
  const rotation = Math.floor(Date.parse(today()) / 86400000);
  const poolOfTasks = weekend
    ? [
        [
          "Weekend time capsule",
          "Photograph a detail that might disappear by Monday. Give it a six-word caption.",
        ],
        [
          "A city in miniature",
          "Find a tiny detail that could pass for a building. Photograph it from below.",
        ],
        [
          "Two minutes apart",
          "Frame a public view. Return to the same angle two minutes later. What moved?",
        ],
        [
          "Weekend in stereo",
          "Pick a nearby sound and a distant one. Draw each as a line in your notes.",
        ],
      ]
    : [
        [
          "A letter to tomorrow",
          "Find a shape that looks like a letter. Write a postcard to your future self starting with it.",
        ],
        [
          "A secret alphabet",
          "Find three letters hidden in branches, shadows or railings. Invent a name for this block.",
        ],
        [
          "Lost and found",
          "Spot something easily overlooked. Write a one-line museum label for it.",
        ],
      ];
  const [title, task] = poolOfTasks[rotation % poolOfTasks.length];
  preview(i, { name: places[i][1], title, task });
}
function scrapbook() {
  const months = [...new Set(state.log.map((e) => e.day.slice(0, 7)))]
    .sort()
    .reverse();
  if (!months.includes(monthChoice)) monthChoice = months[0];
  const entries = state.log.filter((e) => e.day.startsWith(monthChoice));
  return (
    '<div class="weekly"><div><small>Monthly scrapbook</small><h3>' +
    entries.length +
    " outings · " +
    new Set(entries.map((e) => e.i)).size +
    ' stops</h3></div><select aria-label="Scrapbook month" id="scrapMonth">' +
    months
      .map(
        (m) =>
          "<option " +
          (m === monthChoice ? "selected" : "") +
          ' value="' +
          m +
          '">' +
          monthLabel(m) +
          "</option>",
      )
      .join("") +
    "</select>" +
    btn("Download collage", "collage", "pill") +
    '</div><div class="grid">' +
    entries.map((e) => logItem(e)).join("") +
    "</div>"
  );
}
const monthLabel = (m) =>
  new Date(m + "-01T12:00").toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });
async function collage(b) {
  const id = key,
    m = monthChoice,
    entries = state.log.filter((e) => e.day.startsWith(m));
  const c = document.createElement("canvas"),
    g = c.getContext("2d");
  c.width = 1080;
  c.height = 220 + Math.ceil(entries.length / 3) * 352;
  b.disabled = true;
  b.textContent = "Making collage…";
  try {
    g.fillStyle = "#fffaf0";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#282323";
    g.font = "bold 60px DM, sans-serif";
    g.fillText(monthLabel(m), 40, 90);
    g.font = "28px DM, sans-serif";
    g.fillText(
      "SIDEQUEST   /   BERKELEY     ·     " + entries.length + " OUTINGS",
      42,
      148,
    );
    for (const [j, e] of entries.entries()) {
      const x = 38 + (j % 3) * 340,
        y = 190 + Math.floor(j / 3) * 352,
        q = berkeleyPlaces[e.i];
      g.fillStyle = colors[q[0]];
      g.fillRect(x, y, 320, 330);
      let img = new Image();
      img.src = e.photo || "pip.svg";
      try {
        await img.decode();
        const s = Math.min(img.width, img.height);
        g.drawImage(
          img,
          (img.width - s) / 2,
          (img.height - s) / 2,
          s,
          s,
          x + 36,
          y + 14,
          248,
          248,
        );
      } catch {}
      g.fillStyle = "#282323";
      g.font = "bold 21px DM, sans-serif";
      g.fillText(
        e.day.slice(-2) + " · " + (stampText(e).split(" · ")[0] || q[1]),
        x + 14,
        y + 301,
        291,
      );
    }
    const blob = await new Promise((resolve) =>
      c.toBlob(resolve, "image/jpeg", 0.92),
    );
    if (id !== key) return;
    if (!blob) throw Error();
    const url = URL.createObjectURL(blob);
    show(
      "<h2>" +
        monthLabel(m) +
        '</h2><img alt="Monthly collage preview" style="width:100%" src="' +
        url +
        '"><a class="primary" href="' +
        url +
        '" download="sidequest-' +
        m +
        '.jpg">Save JPEG ↓</a>',
    );
    modal.addEventListener("close", () => URL.revokeObjectURL(url), {
      once: true,
    });
  } catch {
    show(
      "<h2>Couldn’t export this month</h2><p>Try another browser or free up memory.</p>",
    );
  } finally {
    b.disabled = false;
    b.textContent = "Download collage";
  }
}
document.addEventListener("change", (e) => {
  if (e.target.id === "scrapMonth") {
    monthChoice = e.target.value;
    render();
    $("#scrapMonth").focus();
  }
});
