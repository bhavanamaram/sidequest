const $ = (s) => document.querySelector(s);
const moods = ["Curious", "Slow", "Creative", "Hungry"],
  colors = ["#ffbfd4", "#c4d89c", "#bcd4fa", "#ffda70"],
  faces = ["( o . O )", "( – . – )", "( ^ . ^ )", "( • u • )"];
let places;
const berkeleyPlaces = [
  [
    0,
    "Telegraph Avenue",
    "Hunt for hand lettering",
    "Walk one block and find the painted letter you’d put on a postcard.",
    15,
    0,
    37.866,
    -122.258,
  ],
  [
    1,
    "Live Oak Park",
    "Listen to the creek",
    "Pause near the water. Find three sounds you missed when you arrived.",
    15,
    0,
    37.882,
    -122.269,
  ],
  [
    2,
    "Campanile Esplanade",
    "Find the tower twice",
    "Catch the Campanile in a window reflection and frame both towers together.",
    15,
    0,
    37.8721,
    -122.2578,
  ],
  [
    3,
    "North Shattuck",
    "Order by the alphabet",
    "Look for a snack that starts with your initial. Check the price before ordering or save the idea for later.",
    15,
    0,
    37.88,
    -122.269,
  ],
  [
    0,
    "César Chávez Park",
    "Follow the skyline",
    "Walk along the shore until two distant landmarks line up. Sketch the view.",
    30,
    0,
    37.872,
    -122.319,
  ],
  [
    1,
    "Aquatic Park",
    "Wait for a ripple",
    "Watch the lagoon for a minute. Capture the moment a ripple breaks a reflection.",
    20,
    0,
    37.858,
    -122.299,
  ],
  [
    2,
    "Downtown Berkeley",
    "Collect a color",
    "Pick a color on Shattuck and find it in a sign, a doorway and a piece of clothing.",
    20,
    0,
    37.8715,
    -122.269,
  ],
  [
    3,
    "Fourth Street",
    "Split a sweet",
    "Find a treat to share with a friend. Check the menu against your cap and swap descriptions if you skip the purchase.",
    25,
    5,
    37.869,
    -122.301,
  ],
];
const today = (offset = 0) => {
  let d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
const guestKey = "pip.berkeley.1";
let key = guestKey;
let state = {
    log: [],
    saved: [],
    budget: 10,
    time: 30,
    hat: "",
    ...readJournal(key),
  },
  filter = "All",
  near = null;
function readJournal(id) {
  try {
    return JSON.parse(localStorage.getItem(id) || "{}");
  } catch {
    return {};
  }
}
function save(diff) {
  const next = { ...state, ...diff };
  localStorage.setItem(key, JSON.stringify(next));
  state = next;
}
const esc = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (t, act, c = "primary") =>
  '<button class="' + c + '" data-do="' + act + '">' + t + "</button>";
const route = () => location.hash.slice(1) || "home";
const finished = () => state.log.find((e) => e.day === today());
function week() {
  let n = 0,
    start = finished() ? 0 : 1;
  while (state.log.some((e) => e.day === today(-n - start))) n++;
  return (
    '<div class="weekbox"><strong>' +
    n +
    ' day streak</strong><div class="week">' +
    Array.from({ length: 7 }, (_, i) => {
      const d = today(i - 6),
        done = state.log.some((e) => e.day === d);
      return (
        '<span class="' +
        (done ? "done " : "") +
        (i === 6 ? "current" : "") +
        '" title="' +
        d +
        '">' +
        (done
          ? "✓"
          : new Date(d + "T12:00:00").toLocaleDateString("en", {
              weekday: "short",
            })[0]) +
        "</span>"
      );
    }).join("") +
    "</div></div>"
  );
}
const treasures = [
  [
    "Sun pillow",
    "Earn your first stamp",
    88,
    318,
    93,
    74,
    '<path fill="#ffd663" d="M46 3l9 12 16-7 1 17 18 5-13 13 7 15-19-1-8 14-13-12-17 10-3-15-20-4 10-14-8-14 19-2 4-15 14 9z"/><path d="M32 32v4m26-4v4m-20 6q7 9 14 0" fill="none"/>',
  ],
  [
    "Paper parade",
    "Try two different moods",
    0,
    0,
    760,
    51,
    '<path d="M0 0Q380 54 760 0" fill="none"/>' +
      Array.from(
        { length: 15 },
        (_, j) =>
          '<path transform="translate(' +
          (j * 50 + 30) +
          " " +
          (27 - 0.49 * (j - 7) ** 2) +
          ") rotate(" +
          (7 - j) +
          ')" fill="' +
          ["#f99eb9", "#ffdb66", "#a7cbef", "#aaca87"][j % 4] +
          '" d="M-14 0h28L0 22Z"/>',
      ).join(""),
  ],
  [
    "Miso the cat",
    "Collect three stamps",
    606,
    433,
    117,
    75,
    '<path fill="#ed9953" d="M34 67Q6 71 6 46q0-13 14-10Q12 56 32 53Q38 23 70 31Q106 31 106 63Q95 73 34 67Z"/><path fill="#ffbb76" d="M44 37L46 7l17 14 21-2 14-14 4 34Q99 61 73 60T44 37Z"/><path fill="none" d="M52 36q6 8 12 0m17 0q6 8 12 0m-25 8 5 3 5-3M66 22l1 6m9-6-1 6M44 45l-12-1m12 6-9 3"/>',
  ],
  [
    "Twin lens camera",
    "Complete a Double take together",
    629,
    41,
    102,
    80,
    '<path fill="none" d="M7 33L52 2L93 32"/><circle cx="52" cy="3" r="4" fill="#ffd663"/><path fill="#fff9e6" d="M20 29L15 5l48-3 3 27Z"/><path fill="#aaca87" d="M22 20l9-9 9 6 15-8 2 10Z"/><rect x="5" y="23" width="91" height="54" rx="9" fill="#f799b6"/><path d="M6 39h89" fill="none"/><circle cx="33" cy="51" r="17" fill="#fff6d4"/><circle cx="69" cy="51" r="17" fill="#fff6d4"/><circle cx="33" cy="51" r="10" fill="#759ec1"/><circle cx="69" cy="51" r="10" fill="#759ec1"/><path stroke="white" d="M29 47l3-1m33 1 3-1"/>',
  ],
];
treasures.push(
  [
    "City pennant",
    "Explore two neighborhoods in one week",
    334,
    189,
    74,
    50,
    '<path d="M5 45V4l64 11-64 18" fill="#ffda70"/><path d="M15 12l9 7-10 7" fill="none"/>',
  ],
  [
    "Streak star",
    "Stamp three days in a row",
    413,
    199,
    44,
    44,
    '<path fill="#f89ab3" d="M22 2l6 13 14 1-11 10 4 15-13-8-13 8 4-15L2 16l14-1Z"/>',
  ],
  [
    seasons[seasonFor(today())] + " garland",
    "Earn a stamp this season",
    70,
    200,
    184,
    46,
    '<path d="M2 4Q92 52 182 4" fill="none"/>' +
      Array.from(
        { length: 7 },
        (_, j) =>
          '<circle cx="' +
          (14 + j * 26) +
          '" cy="' +
          (30 - 2.1 * (j - 3) ** 2) +
          '" r="8" fill="' +
          ["#fffaf0", "#ffbfd4", "#ffda70", "#e89552"][seasonFor(today())] +
          '"/>',
      ).join(""),
  ],
);
function awards() {
  return [
    state.log.length > 0,
    new Set(state.log.map((e) => places[e.i][0])).size >= 2,
    state.log.length >= 3,
    !!state.twinLens,
    ...extras(),
  ];
}
function roomArt() {
  const earned = awards();
  return (
    '<svg class="roomArt" aria-hidden="true" viewBox="0 0 760 550" stroke="#392b27" stroke-linejoin="round" stroke-width="3" stroke-linecap="round">' +
    treasures
      .map(([, , x, y, , , art], i) =>
        earned[i] && !state.tucked?.includes(i)
          ? '<g transform="translate(' + x + " " + y + ')">' + art + "</g>"
          : "",
      )
      .join("") +
    "</svg>"
  );
}
function decorate() {
  const earned = awards();
  show(
    "<h2>Room treasures</h2><p>" +
      earned.filter(Boolean).length +
      " of " +
      treasures.length +
      " collected · Tap a treasure to put it out or tuck it away.</p>" +
      treasures
        .map(([label, hint, , , w, h, art], i) => {
          const visible = !state.tucked?.includes(i);
          return (
            '<button class="collectible" data-do="decor' +
            i +
            '" ' +
            (earned[i] ? 'aria-pressed="' + visible + '"' : "disabled") +
            '><svg aria-hidden="true" viewBox="-2 -2 ' +
            (w + 4) +
            " " +
            (h + 4) +
            '" stroke="#392b27" stroke-width="3" stroke-linejoin="round">' +
            art +
            "</svg><span><strong>" +
            label +
            "</strong><br>" +
            (earned[i] ? (visible ? "In the room ✓" : "Tucked away") : hint) +
            "</span></button>"
          );
        })
        .join("") +
      btn("Back to room", "home"),
  );
}
let pipTurn = 0;
function greetPip(b) {
  const lines = [
    ["hop", "Hey, neighbor!"],
    ["tilt", "Where to?"],
    ["dance", "Tiny happy dance!"],
  ];
  const [move, line] = lines[pipTurn++ % lines.length];
  b.className = "pip";
  void b.offsetWidth;
  b.classList.add(move);
  const bubble = b.querySelector("span");
  bubble.textContent = line;
  clearTimeout(b.rest);
  b.rest = setTimeout(() => {
    b.className = "pip";
    bubble.textContent = finished()
      ? "We did it!"
      : "Hi, I’m " + (state.buddy || "Pip") + "!";
  }, 1800);
}

function scene() {
  const spots = [
    ["Room treasures", 5, 55, 27, 24, "decorate"],
    ["Postcard", 45, 12, 15, 20, "memory0"],
    ["Plant", 62, 5, 18, 29, "memory1"],
    ["Mug", 82, 24, 8, 10, "memory3"],
    ["Closet", 74, 52, 21, 23, "closet"],
    ["Passport", 75, 42, 10, 8, "passport"],
    ["Adventure map", 7, 12, 31, 35, "map"],
  ];
  return (
    '<div class="scene ' +
    (new Date().getHours() >= 18 ? "evening" : "") +
    '">' +
    roomArt() +
    spots
      .map(
        ([name, x, y, w, h, a]) =>
          '<button class="spot" title="' +
          name +
          '" aria-label="' +
          name +
          '" data-do="' +
          a +
          '" style="left:' +
          x +
          "%;top:" +
          y +
          "%;width:" +
          w +
          "%;height:" +
          h +
          '%"></button>',
      )
      .join("") +
    '<button class="pip" data-do="greet" aria-label="Say hello to ' +
    companion() +
    '"><span aria-live="polite">' +
    (finished() ? "We did it!" : "Hi, I’m " + companion() + "!") +
    '</span><img src="pip.svg" alt=""><b>' +
    state.hat +
    "</b></button></div>"
  );
}
function eligible(i) {
  return places[i][4] <= state.time && places[i][5] <= state.budget;
}
function facts(i, extra = null) {
  let [m, p, t, d, min, c] = places[i];
  return (
    "<small>" +
    esc(extra?.name || p) +
    "</small><h2>" +
    (extra
      ? extra.title
        ? esc(extra.title)
        : extra.ai
          ? esc(extra.title || "Through the lens")
          : [
              "Spot the difference",
              "Listen closely",
              "Frame the sky",
              "Invent a flavor",
            ][m]
      : t) +
    "</h2><p>" +
    esc(extra?.task || d) +
    "</p><strong>" +
    min +
    " min on site · " +
    (c
      ? "Check menu · $" + state.budget + " cap"
      : cityName() === homeCity
        ? "Free"
        : "No purchase needed") +
    "</strong>" +
    (cityName() !== homeCity && places[i].length > 6
      ? "<p>" + miles(i).toFixed(1) + " mi · exterior only · check access</p>"
      : "")
  );
}
function ticket() {
  const e = finished();
  if (e)
    return (
      '<div class="ticket" style="background:' +
      colors[places[e.i][0]] +
      '"><small>Today’s souvenir</small><img class="mini" src="pip.svg" alt="Pip"><h2>' +
      esc(stampText(e).split(" · ")[0] || berkeleyPlaces[e.i][2]) +
      "</h2><p>Stamped in your passport. See you tomorrow!</p>" +
      btn("Open passport ↗", "passport") +
      "</div>"
    );
  if (state.day === today() && eligibleIndex(state.active))
    return (
      '<div class="ticket" style="background:' +
      colors[places[state.active][0]] +
      '">' +
      facts(state.active, outing(state.active)) +
      (destination(state.active)
        ? btn("Open directions ↗", "directions" + state.active, "quiet")
        : "") +
      btn("Finish outing", "finish") +
      btn("Change the vibe", "reset", "quiet") +
      "</div>"
    );
  return (
    '<div class="ticket"><h2>What are we <br><i>feeling today?</i></h2><div class="moods">' +
    moods
      .map(
        (m, i) =>
          '<button class="mood" style="background:' +
          colors[i] +
          '" data-do="mood' +
          i +
          '"><b>' +
          faces[i] +
          "</b>" +
          m +
          "</button>",
      )
      .join("") +
    '</div><div class="row"><button class="quiet" data-do="settings">' +
    state.time +
    " min · $" +
    state.budget +
    " cap</button><span>On foot</span></div>" +
    btn(companion() + "’s daily pick ↗", "random") +
    "</div>"
  );
}
function eligibleIndex(i) {
  return !!places[i] && eligible(i);
}
const card = (i) =>
  '<article class="card" style="background:' +
  colors[places[i][0]] +
  '">' +
  facts(i) +
  '<div class="row">' +
  btn("View quest", "view" + i, "pill") +
  btn(state.saved.includes(i) ? "Saved ✓" : "Save", "save" + i, "quiet") +
  "</div></article>";
function logItem(e, feed = false) {
  return (
    '<article class="card" style="background:' +
    colors[places[e.i][0]] +
    '"><small>' +
    (feed ? esc(aliasOf(e.owner)) + " · " : "") +
    esc(e.day) +
    " · " +
    esc(e.mission ? stampCity(e) : berkeleyPlaces[e.i][1]) +
    "</small><h3>" +
    (e.mission ? esc(stampText(e).split(" · ")[0]) : berkeleyPlaces[e.i][2]) +
    "</h3>" +
    (e.mission
      ? "<p>" + esc(stampText(e).split(" · ").slice(1).join(" · ")) + "</p>"
      : "") +
    (e.photo ? '<img src="' + esc(e.photo) + '" alt="Outing photo">' : "") +
    "<p>" +
    esc(e.note) +
    "</p>" +
    (!feed && window.signedIn && e.owner
      ? action(
          e.shared ? "Make private" : "Share with friends",
          e.shared ? "hide" : "share",
          e.day,
        )
      : "") +
    (stampCity(e) !== cityName()
      ? ""
      : btn(
          e.mission ? "Share original idea" : "Share idea",
          "invite" + e.i,
          "pill",
        )) +
    "</article>"
  );
}
let weatherKey;
function render() {
  places = catalog(state.town);
  $("#settings").textContent =
    cityName() + (state.town?.zip ? " " + state.town.zip : "") + " ⌄";
  const here = originPoint().join(",");
  if (weatherKey !== here) {
    near = null;
    forecast = null;
    weatherStatus = "Checking local weather…";
    const refresh = weatherKey !== undefined;
    weatherKey = here;
    if (refresh && typeof fetch === "function") loadForecast();
  }
  const page = route(),
    pages = {
      home: "Room",
      explore: "Explore",
      passport: "Passport",
      friends: "Friends",
    };
  $("nav").innerHTML = Object.entries(pages)
    .map(
      ([k, t]) =>
        '<a class="' +
        (page === k ? "active" : "") +
        (page === k ? '" aria-current="page' : "") +
        '" href="#' +
        k +
        '">' +
        t +
        "</a>",
    )
    .join("");
  let title = state.nickname
      ? esc(state.nickname) + "’s room"
      : companion() + "’s room",
    sub = "Tap a + to look around, or pick a mood to find an outing.",
    content = '<div class="layout">' + scene() + ticket() + "</div>";
  if (page === "home") content = fieldGuide(content);
  if (page === "explore") {
    title = "Around " + esc(cityName());
    sub = "Pick a place to make it today’s adventure.";
    let ids = places
      .map((_, i) => i)
      .filter((i) =>
        filter === "Saved"
          ? state.saved.includes(i)
          : filter === "All" || moods[places[i][0]] === filter,
      );
    if (near) {
      const distance = (i) => (places[i].length > 6 ? miles(i) : Infinity);
      ids.sort((a, b) => distance(a) - distance(b));
    }
    content =
      mapPage() +
      '<div class="choices">' +
      ["All", ...moods, "Saved"]
        .map((f) => btn(f, "filter" + f, f === filter ? "on" : ""))
        .join("") +
      btn(near ? "Nearest first ✓" : "Near me", "near", "") +
      '</div><div class="grid below">' +
      (ids.map(card).join("") ||
        "<p>Save an outing in Explore to find it here.</p>") +
      "</div>";
  }
  if (page === "passport") {
    title = "My passport";
    sub =
      state.log.length +
      " outings · " +
      (window.signedIn
        ? esc(syncLabel) + action("Refresh", "refresh")
        : "Private on this device");
    content = state.log.length
      ? scrapbook()
      : '<div class="card wide"><img src="pip.svg" alt="Pip"><h2>One outing away</h2><p>Finish a quest to earn your first stamp and unlock a new look for ' +
        companion() +
        ".</p>" +
        btn("Choose a mood", "home") +
        "</div>";
  }
  if (page === "passport") content = usMap() + content;
  if (page === "friends") {
    title = "Friends";
    sub = "Trade postcards or plan a walk together.";
    content =
      (window.circleReady ? circle() : "") +
      '<h2 class="inviteTitle">Invite someone out</h2>' +
      '<div class="grid">' +
      places
        .map(
          (q, i) =>
            '<article class="card" style="background:' +
            colors[q[0]] +
            '"><small>' +
            esc(q[1]) +
            "</small><h3>" +
            q[2] +
            "</h3>" +
            btn("Send an invitation ↗", "invite" + i, "pill") +
            "</article>",
        )
        .join("") +
      "</div>";
  }
  $("main").innerHTML =
    '<div class="row heading"><div><h1>' +
    title +
    "</h1><p>" +
    sub +
    "</p></div>" +
    week() +
    "</div>" +
    content;
}
const modal = $("dialog");
function show(html) {
  $("section").innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  modal.setAttribute("aria-label", $("section h2")?.textContent || "Sidequest");
  if (document.activeElement && !modal.contains(document.activeElement))
    $(".close").focus();
}
function preview(i, extra = null) {
  draft = extra;
  show(
    '<div class="questSlip" style="--paper:' +
      colors[places[i][0]] +
      '"><div class="questStory"><img src="pip.svg" alt="">' +
      facts(i, draft) +
      "</div>" +
      (!finished() && eligible(i) ? fieldActions(i) : "") +
      (finished()
        ? "<p>Today is complete. Save this one for later.</p>"
        : eligible(i)
          ? btn("Start quest →", "choose" + i)
          : btn("Edit time or budget", "settings")) +
      '<div class="questLinks">' +
      (draft?.address || places[i].length > 6
        ? btn("Directions ↗", "routeTo" + i, "quiet")
        : "") +
      btn(
        state.saved.includes(i) ? "Unsave" : "Save for later",
        "mark" + i,
        "quiet",
      ) +
      "</div></div>",
  );
}
function go(page) {
  modal.close();
  location.hash = page;
  render();
}
function options(list, v, suffix) {
  return list
    .map(
      (n) =>
        '<option value="' +
        n +
        '" ' +
        (n === v ? "selected" : "") +
        ">" +
        n +
        suffix +
        "</option>",
    )
    .join("");
}
function prefs() {
  show(
    '<h2>My day</h2><form id="prefs"><label>Time at destination<select name="time">' +
      options([15, 20, 30, 45], state.time, " min") +
      '</select></label><label>Spending cap in dollars<select name="budget">' +
      options([0, 5, 10, 20], state.budget, "") +
      '</select></label><button class="primary">Save preferences</button></form>',
  );
  $("#prefs").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    save({ time: +f.get("time"), budget: +f.get("budget") });
    modal.close();
    render();
  };
}
function recap() {
  const ownerKey = key,
    i = state.active,
    day = today();
  show(
    "<h2>Keep this memory</h2><p>" +
      esc(outing(i)?.task || places[i][2]) +
      '</p><form id="entry"><textarea maxlength="400" aria-label="Optional note" placeholder="What did you notice?"></textarea><label>Optional photo<input type="file" accept="image/*"></label><button class="primary">Stamp my passport</button><output></output></form>',
  );
  $("#entry").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target,
      b = f.querySelector("button");
    b.disabled = true;
    try {
      let photo = "",
        file = f.querySelector("input").files[0];
      if (file) photo = await jpeg(file);
      if (ownerKey !== key || day !== today() || finished())
        throw Error("Day changed");
      const before = awards();
      save({
        log: [
          {
            day,
            i,
            mission: missionFor(i),
            note: f.querySelector("textarea").value,
            photo,
          },
          ...state.log,
        ],
      });
      if (window.signedIn) syncCircle();
      go("home");
      const prize = treasures.find((_, j) => !before[j] && awards()[j]);
      show(
        "<h2>Stamp collected!</h2><p>" +
          (prize
            ? "New in your room · " + prize[0]
            : "A new memory from " + places[i][1] + ".") +
          "</p>" +
          (prize ? btn("See room treasures", "decorate") : "") +
          btn("Open " + companion() + "’s closet", "closet") +
          btn("See passport", "passport", "quiet"),
      );
    } catch {
      f.querySelector("output").textContent =
        "Couldn’t save. Check storage or try a smaller photo.";
      b.disabled = false;
    }
  };
}
document.onclick = async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.classList.contains("close")) return modal.close();
  const a = b.dataset.do || b.id,
    i = Number(a.slice(-1));
  if (["passport", "home", "explore"].includes(a)) return go(a);
  if (a.startsWith("stops")) return stops(i);
  if (a.startsWith("remix")) return remix(i);
  if (a.startsWith("original")) return preview(i);
  if (a === "skipContent") return $("main").focus();
  if (a === "setup") return setup();
  if (a === "skipIntro") {
    save({ welcomed: true });
    return render();
  }
  if (a === "weekend" || a === "secret") return special(a === "weekend");
  if (a === "collage") return collage(b);
  if (a.startsWith("pin")) return preview(i);
  if (a === "account") return profile();
  if (a === "cities") return cityPicker();
  if (a === "settings") return prefs();
  if (a === "reset") {
    save({ active: null });
    render();
  }
  if (a.startsWith("filter")) {
    filter = a.slice(6);
    render();
  }
  if (a === "near") {
    if (near) {
      near = null;
      return render();
    }
    if (!navigator.geolocation)
      return show("<p>Location unavailable. Browse the map instead.</p>");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        near = p.coords;
        render();
      },
      () =>
        show(
          "<h2>Location unavailable</h2><p>You can browse every outing manually.</p>",
        ),
      { timeout: 8000 },
    );
  }
  if (a.startsWith("mood") || a === "random") {
    let pool = places
      .map((_, n) => n)
      .filter((n) => eligible(n) && (a === "random" || places[n][0] === i));
    if (!pool.length) return prefs();
    suggest(pool);
  }
  if (a.startsWith("view")) preview(i);
  if (a.startsWith("choose")) {
    save({ active: i, day: today(), field: draft });
    go("home");
  }
  if (a.startsWith("save") || a.startsWith("mark")) {
    save({
      saved: state.saved.includes(i)
        ? state.saved.filter((n) => n !== i)
        : [...state.saved, i],
    });
    render();
    if (a.startsWith("mark")) preview(i, draft);
  }
  if (a.startsWith("directions") || a.startsWith("routeTo"))
    window.open(
      "https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=" +
        encodeURIComponent(
          a.startsWith("routeTo")
            ? draft?.address || places[i].slice(6).join(",")
            : destination(i),
        ),
      "_blank",
      "noopener",
    );
  if (a === "map") return go("explore");
  if (a === "finish") recap();
  if (a.startsWith("memory")) {
    const events = state.log.filter((e) => places[e.i][0] === i);
    show(
      "<h2>" +
        ["Postcards", "Creek walks", "", "Café stops"][i] +
        "</h2>" +
        (events.map((e) => logItem(e)).join("") ||
          "<p>Finish a " +
            moods[i].toLowerCase() +
            " outing to keep a memory here.</p>" +
            btn("Find an outing", "mood" + i)),
    );
  }
  if (a === "greet") return greetPip(b);
  if (a === "decorate") return decorate();
  if (/^decor[0-6]$/.test(a) && awards()[i]) {
    const tucked = new Set(state.tucked || []);
    if (tucked.has(i)) tucked.delete(i);
    else tucked.add(i);
    save({ tucked: [...tucked] });
    render();
    return decorate();
  }
  if (a === "closet") {
    show(
      "<h2>" +
        companion() +
        '’s closet</h2><img class="mini" src="pip.svg" alt="Pip"><p>Finish a mood’s quest to unlock its accessory.</p><div class="choices">' +
        btn("Room treasures", "decorate", "") +
        btn("No hat", "hat4", "") +
        moods
          .map((m, j) =>
            state.log.some((e) => places[e.i][0] === j)
              ? btn(["🧢", "🌿", "🎨", "🥐"][j] + " " + m, "hat" + j, "")
              : '<span class="pill">' + m + " · locked</span>",
          )
          .join("") +
        "</div>",
    );
  }
  if (a.startsWith("hat")) {
    save({ hat: ["🧢", "🌿", "🎨", "🥐", ""][i] });
    go("home");
  }
  if (a.startsWith("invite")) {
    let url =
      "https://www.google.com/maps/search/?api=1&query=" +
      (places[i].slice(6).join(",") || encodeURIComponent(cityName()));
    let text = "Come explore " + places[i][1] + " with me! " + places[i][2];
    try {
      if (navigator.share)
        return await navigator.share({ title: "Sidequest", text, url });
      await navigator.clipboard.writeText(text + " " + url);
      show(
        "<h2>Invitation copied</h2><p>Paste it into a message to your friend.</p>",
      );
    } catch (err) {
      if (err.name !== "AbortError")
        show(
          '<h2>Share this outing</h2><input readonly value="' + esc(url) + '">',
        );
    }
  }
};
function openRoute() {
  modal.close();
  render();
  if (/^outing-[0-7]$/.test(route())) preview(+route().slice(-1));
  scrollTo(0, 0);
}
onhashchange = openRoute;
openRoute();
window.addEventListener("storage", (e) => {
  if (e.key === key && e.newValue) {
    state = JSON.parse(e.newValue);
    render();
  }
});
let currentDay = today();
setInterval(() => {
  if (today() !== currentDay) {
    currentDay = today();
    openRoute();
  }
}, 30000);
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
