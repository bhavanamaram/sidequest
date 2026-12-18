let pals = [],
  posts = [],
  syncLabel = "",
  revision = 0;
const action = (label, cmd, id = "") =>
  '<button class="pill" data-circle="' +
  cmd +
  '" data-ref="' +
  esc(id) +
  '">' +
  label +
  "</button>";
const aliasOf = (id) => pals.find((p) => p.sender === id)?.alias || "Explorer";
function circle() {
  if (!member)
    return (
      '<article class="card exchange"><h2>Start a circle</h2><p>Trade friend codes to share stamps or play Double take. Same prompt, two photos. Neither of you sees the other shot until both are in.</p>' +
      btn("Open profile", "account") +
      "</article>"
    );
  const me = member.id;
  let ids = [
    ...new Set(pals.map((p) => (p.sender === me ? p.recipient : p.sender))),
  ];
  return (
    '<article class="card exchange"><h2>Your friend code</h2><p>Send this code to a friend. When you connect, you’ll both see each other’s shared stamps, including earlier ones.</p><input readonly aria-label="My friend code" value="' +
    me +
    '">' +
    action("Copy code", "copy") +
    action("Refresh", "refresh") +
    '<form id="addPal"><label>Friend’s code<input name="code" required autocomplete="off"></label><button class="primary">Send request</button></form><p role="status">' +
    esc(syncLabel) +
    "</p></article>" +
    ids
      .map((id) => {
        let incoming = pals.some((p) => p.sender === id),
          outgoing = pals.some((p) => p.recipient === id);
        return (
          '<article class="card pal"><strong>' +
          esc(incoming ? aliasOf(id) : "Request sent") +
          "</strong> · " +
          esc(id.slice(0, 8)) +
          " " +
          (incoming && outgoing
            ? duoButton("Play Double take", "pick", id, "primary")
            : "") +
          (incoming && !outgoing ? action("Accept", "accept", id) : "") +
          action(
            incoming && outgoing
              ? "Remove friend"
              : incoming
                ? "Decline"
                : "Cancel request",
            "remove",
            id,
          ) +
          "</article>"
        );
      })
      .join("") +
    duoList() +
    '<h2>Postcards from friends</h2><div class="grid">' +
    (posts.map((e) => logItem(e, true)).join("") ||
      "<p>Shared outings will appear here. Share yours from Passport.</p>") +
    "</div>"
  );
}
async function query(q) {
  const { data, error } = await q;
  if (error) throw error;
  return data;
}
function resetCircle() {
  revision++;
  duets = [];
  duetError = false;
  pals = [];
  posts = [];
  syncLabel = member ? "Syncing…" : "";
  if (member) setTimeout(syncCircle, 0);
}
async function syncCircle() {
  if (!member || !navigator.onLine) {
    syncLabel = "Offline · saved on this device";
    render();
    return;
  }
  const id = member.id,
    rev = ++revision,
    table = () => authClient.from("stamps");
  try {
    let remote = await query(
      table().select("*").eq("owner", id).order("day", { ascending: false }),
    );
    if (rev !== revision) return;
    const missing = state.log.filter(
      (e) => !remote.some((r) => r.day === e.day),
    );
    for (const e of missing) {
      if (rev !== revision) return;
      const { day, i, note, photo } = e;
      const row = await query(
        table()
          .insert({
            owner: id,
            day,
            i,
            note,
            photo,
            mission: e.mission || null,
          })
          .select()
          .single(),
      );
      remote.push(row);
    }
    if (rev !== revision) return;
    const log = remote.sort((a, b) => b.day.localeCompare(a.day));
    try {
      save({ log });
    } catch {
      state.log = log;
    }
    let links = await query(authClient.from("pals").select("*"));
    if (rev !== revision) return;
    let feed = await query(
      table()
        .select("*")
        .neq("owner", id)
        .eq("shared", true)
        .order("day", { ascending: false })
        .limit(24),
    );
    if (rev !== revision) return;
    let pairs;
    try {
      pairs = await query(authClient.rpc("duet_list"));
    } catch {
      pairs = null;
    }
    if (rev !== revision) return;
    duetError = !pairs;
    duets = pairs || [];
    if (!state.twinLens && duets.some((d) => d.ready)) {
      try {
        save({ twinLens: true });
      } catch {
        state.twinLens = true;
      }
    }
    pals = links;
    posts = feed;
    syncLabel = "Synced · private unless shared";
  } catch (err) {
    if (rev !== revision) return;
    posts = [];
    duets = [];
    duetError = true;
    syncLabel = "Sync incomplete · tap Refresh to retry";
  }
  render();
}
async function social(cmd, ref, b) {
  const me = member?.id;
  if (!me) return;
  b.disabled = true;
  try {
    if (cmd === "copy") {
      await navigator.clipboard.writeText(me);
      b.textContent = "Copied";
      return;
    }
    if (cmd === "accept" || cmd === "send") {
      if (
        !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(ref) ||
        ref.toLowerCase() === me
      )
        throw Error();
      await query(
        authClient.from("pals").insert({
          sender: me,
          recipient: ref,
          alias: state.nickname || "Explorer",
        }),
      );
    }
    if (cmd === "remove") {
      if (
        !confirm(
          "End this connection? Your Double take quests and paired photos together will be permanently deleted. Personal stamps stay in your passport.",
        )
      )
        return;
      await query(
        authClient
          .from("pals")
          .delete()
          .or("sender.eq." + ref + ",recipient.eq." + ref),
      );
    }
    if (cmd === "share" || cmd === "hide") {
      if (
        cmd === "share" &&
        !confirm(
          "Share this outing, city, date, note and any photo with all current and future friends?",
        )
      )
        return;
      await query(
        authClient
          .from("stamps")
          .update({ shared: cmd === "share" })
          .eq("owner", me)
          .eq("day", ref)
          .select("day")
          .single(),
      );
      modal.close();
    }
    if (me === member?.id) await syncCircle();
  } catch {
    show(
      "<h2>Couldn’t finish</h2><p>" +
        (cmd === "send"
          ? "Check the friend code and whether you already sent a request."
          : "Refresh and try again.") +
        "</p>",
    );
  } finally {
    b.disabled = false;
  }
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("[data-circle]");
  if (b) social(b.dataset.circle, b.dataset.ref, b);
});
document.addEventListener("submit", (e) => {
  if (e.target.id === "addPal") {
    e.preventDefault();
    social(
      "send",
      e.target.elements.code.value.trim(),
      e.target.querySelector("button"),
    );
  }
});
window.addEventListener("online", () => {
  if (member) syncCircle();
});
function dailyPick(pool) {
  const rank = (n) => [
    state.saved.includes(n) ? -1 : 0,
    state.log.filter((e) => stampCity(e) === cityName() && e.i === n).length,
  ];
  const seed = [today(), state.nickname || "", state.budget, state.time]
    .join("")
    .split("")
    .reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return pool.sort(
    (a, b) =>
      rank(a)[1] - rank(b)[1] ||
      rank(a)[0] - rank(b)[0] ||
      ((a + seed) % places.length) - ((b + seed) % places.length),
  )[0];
}
