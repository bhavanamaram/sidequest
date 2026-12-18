// A venue or remix belongs to one outing, never to the global place list.
let generating = false;
let draft = null,
  modelWorker;
const directory = "https://data.cityofberkeley.info/resource/";
function outing(i) {
  return state.day === today() && state.active === i ? state.field : null;
}
function destination(i) {
  return outing(i)?.address || places[i].slice(6).join(",");
}
function fieldActions(i) {
  return (
    '<div class="field">' +
    (cityName() === homeCity ? btn("Change spot", "stops" + i, "pill") : "") +
    btn("Try a twist", "remix" + i, "pill") +
    (draft ? btn("Reset", "original" + i, "quiet") : "") +
    '<div id="fieldPanel" aria-live="polite"></div></div>'
  );
}
async function stops(i) {
  const panel = $("#fieldPanel"),
    food = places[i][0] === 3;
  panel.textContent = "Checking Berkeley’s listings…";
  const url =
    directory +
    (food
      ? "izax-e46a.json?%24select=doing_business_as,restaurant_address,inspection_date&%24order=inspection_date%20DESC&%24limit=2000"
      : "ixpz-824i.json");
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(14000),
      credentials: "omit",
    });
    if (!res.ok) throw Error();
    let data = await res.json(),
      seen = new Set(),
      list = [];
    for (const r of data) {
      let name = food ? r.doing_business_as : r.name,
        address = food ? r.restaurant_address : r.address;
      if (
        !name ||
        !address ||
        seen.has(name) ||
        name.length > 90 ||
        address.length > 140
      )
        continue;
      if (food) {
        if (
          !(
            i === 7 ? /^1[5-9]\d\d (4TH|FOURTH) /i : /^1[2-6]\d\d SHATTUCK /i
          ).test(address)
        )
          continue;
        if (
          !/CAFE|COFFEE|BAK|TEA|GELATO|ICE CREAM|PIZZA|CHOCOLATE|DONUT|JUICE|PEET|BREAD|CHEESE|SWEET|PASTRY|YOGURT/i.test(
            name,
          )
        )
          continue;
      } else {
        if (!/park$/i.test(name) || /school|dog/i.test(name)) continue;
        const [lon, lat] = r.the_geom?.coordinates?.[0]?.[0]?.[0] || [];
        if (!Number.isFinite(lat)) continue;
        r.distance = Math.hypot(
          (lat - places[i][6]) * 111,
          (lon - places[i][7]) * 88,
        );
        address = name + ", Berkeley, CA";
      }
      seen.add(name);
      list.push({
        name,
        address,
        detail: food
          ? address + " · Inspected " + r.inspection_date.slice(0, 10)
          : r.address,
        distance: r.distance,
      });
    }
    if (!food) list.sort((a, b) => a.distance - b.distance);
    if (!list.length) throw Error();
    panel.innerHTML =
      "<p>" +
      (food
        ? "Food listings near this street. Check hours and prices first. No purchase needed."
        : "Nearby parks, sorted by approximate distance from this quest. Check access before going.") +
      "</p>" +
      list
        .slice(0, 4)
        .map(
          (r, j) =>
            '<button class="stop" data-stop="' +
            j +
            '"><strong>' +
            esc(r.name) +
            "</strong><br>" +
            esc(r.detail) +
            "</button>",
        )
        .join("") +
      '<small><a target="_blank" rel="noopener" href="' +
      url.split("?")[0] +
      '">City of Berkeley records ↗</a> · Checked ' +
      new Date().toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      }) +
      "</small>";
    panel.onclick = (e) => {
      const el = e.target.closest("[data-stop]");
      if (!el) return;
      const { name, address } = list[+el.dataset.stop];
      preview(i, {
        name,
        address,
        task: food
          ? "Read the menu from outside. Pick a pair of flavors you’ve never tried together and give them a name."
          : [
              "Find two signs of a different decade. Which detail gave each one away?",
              "Stay on the path. Listen for a sound that repeats, then tap its rhythm.",
              "Frame the same patch of sky twice using two different branches.",
            ][places[i][0]],
      });
    };
  } catch {
    panel.textContent =
      "No city listings available right now. The original quest still works.";
  }
}
function remix(i) {
  const panel = $("#fieldPanel");
  panel.innerHTML =
    '<p>Turn this stop into a photo hunt. The first time, your device may download about 100 MB. Your photos and notes stay private.</p><button class="pill" id="generate">Deal me a photo hunt</button>';
  $("#generate").onclick = async () => {
    if (generating) {
      panel.textContent =
        "A challenge is already loading. Try again in a moment.";
      return;
    }
    generating = true;
    const mood = moods[places[i][0]],
      name = draft?.name || places[i][1],
      base = draft;
    panel.textContent = "Picking a twist…";
    let session;
    try {
      let task,
        title = "Through the lens";
      if (
        window.LanguageModel &&
        (await LanguageModel.availability()) === "available"
      ) {
        session = await LanguageModel.create();
        task = (
          await session.prompt(
            "Write one free " +
              mood +
              " photo challenge for a visitor to " +
              name +
              " locally. Only photograph objects from a public path, no people or purchases. Max 22 words. Return only the instruction.",
          )
        ).trim();
        if (task.length < 12 || task.length > 210) throw Error();
      } else {
        const concept = await new Promise((resolve, reject) => {
          const w = (modelWorker ??= new Worker("./prompt.js?v=4", {
            type: "module",
          }));
          let timer = setTimeout(() => {
            w.terminate();
            modelWorker = null;
            reject();
          }, 150000);
          w.onmessage = ({ data }) => {
            if (data.progress) {
              panel.textContent = data.progress;
              return;
            }
            clearTimeout(timer);
            if (data.result) resolve(data.result);
            else reject();
          };
          w.onerror = () => {
            clearTimeout(timer);
            w.terminate();
            modelWorker = null;
            reject();
          };
          w.postMessage({ name, mood });
        });
        title =
          {
            contrast: "Light meets dark",
            scale: "Big, then tiny",
            framing: "Frame within a frame",
            symmetry: "Mirror hunt",
          }[concept.technique] || "Two angles";
        const ending = {
          contrast:
            "Put the brightest and darkest parts side by side in one shot.",
          scale:
            "Take a close-up, then step back until the same detail is tiny.",
          framing: "Use an opening between two objects as the frame.",
          symmetry:
            "Line up a shot where the two halves look like mirror images.",
        };
        task =
          "Look for " +
          concept.subject +
          ". " +
          (ending[concept.technique] ||
            "Photograph the same detail from two different angles.");
      }
      if (!panel.isConnected || !modal.open) return;
      preview(i, { ...base, name, task, title, ai: true });
    } catch {
      panel.textContent =
        "The model couldn’t generate a challenge here. Try again on Wi-Fi or keep the original quest.";
    } finally {
      generating = false;
      session?.destroy();
    }
  };
}
