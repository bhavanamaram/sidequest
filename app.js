const $ = (s) => document.querySelector(s);
const moods = ["Curious", "Slow", "Creative", "Hungry"],
  colors = ["#ffbfd4", "#c4d89c", "#bcd4fa", "#ffda70"],
  faces = ["( o . O )", "( – . – )", "( ^ . ^ )", "( • u • )"];
const places = [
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
    ...JSON.parse(localStorage.getItem(key) || "{}"),
  },
  filter = "All",
  near = null;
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
function scene() {
  const spots = [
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
    '<button class="pip" data-do="closet"><span>' +
    (finished() ? "We did it!" : "Hi, I’m Pip!") +
    '</span><img src="pip.svg" alt="Open Pip’s closet"><b>' +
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
      ? extra.ai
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
    (c ? "Check menu · $" + state.budget + " cap" : "Free") +
    "</strong>"
  );
}
function ticket() {
  const e = finished();
  if (e)
    return (
      '<div class="ticket" style="background:' +
      colors[places[e.i][0]] +
      '"><small>Today’s souvenir</small><img class="mini" src="pip.svg" alt="Pip"><h2>' +
      esc(e.mission || places[e.i][2]) +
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
      btn("Open directions ↗", "directions" + state.active, "quiet") +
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
    btn("Pip’s daily pick ↗", "random") +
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
    places[e.i][1] +
    "</small><h3>" +
    (e.mission ? esc(e.mission.split(" · ")[0]) : places[e.i][2]) +
    "</h3>" +
    (e.mission
      ? "<p>" + esc(e.mission.split(" · ").slice(1).join(" · ")) + "</p>"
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
    btn(
      e.mission ? "Share original idea" : "Share idea",
      "invite" + e.i,
      "pill",
    ) +
    "</article>"
  );
}
function render() {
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
        '" href="#' +
        k +
        '">' +
        t +
        "</a>",
    )
    .join("");
  let title = state.nickname ? esc(state.nickname) + "’s room" : "Pip’s room",
    sub = "Tap a + to look around, or pick a mood to find an outing.",
    content = '<div class="layout">' + scene() + ticket() + "</div>";
  if (page === "explore") {
    title = "Around Berkeley";
    sub = "Pick a place to make it today’s adventure.";
    let ids = places
      .map((_, i) => i)
      .filter((i) =>
        filter === "Saved"
          ? state.saved.includes(i)
          : filter === "All" || moods[places[i][0]] === filter,
      );
    if (near) {
      const distance = (i) =>
        Math.hypot(
          places[i][6] - near.latitude,
          (places[i][7] - near.longitude) * 0.79,
        );
      ids.sort((a, b) => distance(a) - distance(b));
    }
    content =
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
      ? '<div class="grid">' +
        state.log.map((e) => logItem(e)).join("") +
        "</div>"
      : '<div class="card wide"><img src="pip.svg" alt="Pip"><h2>One outing away</h2><p>Finish a quest to earn your first stamp and unlock a new look for Pip.</p>' +
        btn("Choose a mood", "home") +
        "</div>";
  }
  if (page === "friends") {
    title = "Friends";
    sub = "Trade postcards or plan a walk together.";
    content =
      (window.circleReady ? circle() : "") +
      "<h2>Invite someone out</h2>" +
      '<div class="grid">' +
      places
        .map(
          (q, i) =>
            '<article class="card" style="background:' +
            colors[q[0]] +
            '"><small>' +
            q[1] +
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
      btn("Directions ↗", "routeTo" + i, "quiet") +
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
    '<h2>My Berkeley day</h2><form id="prefs"><label>Time at destination<select name="time">' +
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
      if (file) {
        let bitmap = await createImageBitmap(file);
        let canvas = document.createElement("canvas"),
          ratio = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height));
        canvas.width = bitmap.width * ratio;
        canvas.height = bitmap.height * ratio;
        canvas
          .getContext("2d")
          .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        photo = canvas.toDataURL("image/jpeg", 0.65);
        bitmap.close();
      }
      if (ownerKey !== key || day !== today() || finished())
        throw Error("Day changed");
      save({
        log: [
          {
            day,
            i,
            mission: outing(i) ? outing(i).name + " · " + outing(i).task : null,
            note: f.querySelector("textarea").value,
            photo,
          },
          ...state.log,
        ],
      });
      if (window.signedIn) syncCircle();
      go("home");
      show(
        "<h2>Stamp collected!</h2><p>Pip has a new accessory from " +
          places[i][1] +
          ".</p>" +
          btn("Open Pip’s closet", "closet") +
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
  if (a === "account") return profile();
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
    navigator.geolocation.getCurrentPosition(
      (p) => {
        near = p.coords;
        render();
      },
      () =>
        show(
          "<h2>Location unavailable</h2><p>You can browse every Berkeley outing manually.</p>",
        ),
      { timeout: 8000 },
    );
  }
  if (a.startsWith("mood") || a === "random") {
    let pool = places
      .map((_, n) => n)
      .filter((n) => eligible(n) && (a === "random" || places[n][0] === i));
    if (!pool.length) return prefs();
    preview(dailyPick(pool));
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
  if (a === "map") go("explore");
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
  if (a === "closet") {
    show(
      '<h2>Pip’s closet</h2><img class="mini" src="pip.svg" alt="Pip"><p>Finish a mood’s quest to unlock its accessory.</p><div class="choices">' +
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
      places[i].slice(6).join(",");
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
