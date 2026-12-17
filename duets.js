let duets = [],
  duetError = false;
const duoButton = (text, op, id, style = "pill") =>
  '<button class="' +
  style +
  '" data-duo="' +
  op +
  '" data-id="' +
  esc(id) +
  '">' +
  text +
  "</button>";
function duoList() {
  const intro = "<h2>Double take</h2>";
  if (duetError)
    return (
      intro +
      "<p>Couldn’t load shared quests. " +
      action("Refresh", "refresh") +
      "</p>"
    );
  if (!duets.length)
    return (
      intro +
      "<p>Pick a friend and photograph the same prompt separately. Both photos unlock together. These bonus quests don’t change your daily streak.</p>"
    );
  return (
    intro +
    '<div class="grid">' +
    duets
      .map((d) => {
        const host = d.host === member.id,
          friend = aliasOf(host ? d.guest : d.host),
          q = places[d.quest];
        const controls = d.ready
          ? duoButton("Reveal both photos", "reveal", d.id, "primary")
          : d.accepted
            ? d.mine
              ? action("Check for their photo", "refresh")
              : duoButton("Add my photo", "photo", d.id, "primary")
            : host
              ? duoButton("Cancel invitation", "cancel", d.id)
              : duoButton("Join quest", "accept", d.id, "primary") +
                duoButton("Decline", "cancel", d.id, "quiet");
        return (
          '<article class="card duet" style="background:' +
          colors[q[0]] +
          '"><small>' +
          esc(friend) +
          " + you · " +
          (d.ready
            ? "Both in!"
            : !d.accepted
              ? host
                ? "Invite sent"
                : "Invited you"
              : d.mine
                ? "Yours is sealed"
                : "Your turn") +
          "</small><h3>" +
          q[2] +
          "</h3><strong>" +
          q[1] +
          "</strong><p>" +
          q[3] +
          "</p>" +
          controls +
          "</article>"
        );
      })
      .join("") +
    "</div>"
  );
}
function chooseDuo(friend) {
  const options = places
    .map((q, i) =>
      eligible(i) ? '<option value="' + i + '">' + q[1] + "</option>" : "",
    )
    .join("");
  show(
    "<h2>Double take</h2><p>Invite " +
      esc(aliasOf(friend)) +
      ' to take a photo of the same prompt. Only the two of you can reveal the pair, once both photos are in.</p><label>Pick a stop<select id="duoStop">' +
      options +
      '</select></label><div id="duoPrompt"></div>' +
      duoButton("Send quest invite", "send", friend, "primary"),
  );
  const select = $("#duoStop");
  select.onchange = () => {
    $("#duoPrompt").innerHTML = facts(+select.value);
  };
  select.onchange();
}
async function jpeg(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas"),
      ratio = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    canvas
      .getContext("2d")
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.7);
  } finally {
    bitmap.close();
  }
}
function photoForm(d) {
  show(
    "<h2>" +
      places[d.quest][2] +
      "</h2><p>" +
      places[d.quest][3] +
      '</p><label>Your photo<input id="duoFile" type="file" accept="image/*"></label><img id="duoPreview" alt="Your selection" hidden><p>Once sealed, this photo can’t be replaced. It will be visible to your partner when both of you submit.</p><output id="duoStatus" role="status"></output>' +
      duoButton("Seal my photo", "submit", d.id, "primary"),
  );
  const input = $("#duoFile"),
    image = $("#duoPreview"),
    send = $('[data-duo="submit"]'),
    out = $("#duoStatus");
  send.disabled = true;
  input.onchange = async () => {
    const file = input.files[0];
    send.disabled = true;
    image.hidden = true;
    out.textContent = "";
    if (!file) return;
    try {
      const url = await jpeg(file);
      if (file !== input.files[0]) return;
      image.src = url;
      image.hidden = false;
      send.disabled = false;
    } catch {
      out.textContent = "Choose a different photo or try a JPEG.";
    }
  };
}
async function duetClick(b) {
  const me = member?.id,
    op = b.dataset.duo,
    id = b.dataset.id,
    d = duets.find((x) => x.id === id);
  if (!me) return;
  if (op === "pick") return chooseDuo(id);
  if (op === "photo" && d) return photoForm(d);
  if (op === "cancel" && !confirm("Close this invitation for both of you?"))
    return;
  const root = $("section").firstElementChild;
  b.disabled = true;
  try {
    if (op === "send")
      await query(
        authClient
          .from("duets")
          .insert({ guest: id, quest: +$("#duoStop").value }),
      );
    else {
      const result = await query(
        authClient.rpc("duet_move", {
          target: id,
          op,
          pic: op === "submit" ? $("#duoPreview").src : null,
        }),
      );
      if (me !== member?.id) return;
      if (op === "reveal") {
        if (!b.isConnected) return;
        const host = d.host === me,
          friend = aliasOf(host ? d.guest : d.host);
        return show(
          "<small>Double take · " +
            places[d.quest][1] +
            "</small><h2>" +
            places[d.quest][2] +
            '</h2><div class="prints">' +
            [host ? 0 : 1, host ? 1 : 0]
              .map(
                (k, j) =>
                  '<figure><img alt="Quest submission" src="' +
                  esc(result[k]) +
                  '"><figcaption>' +
                  esc(j ? friend : "You") +
                  "</figcaption></figure>",
              )
              .join("") +
            "</div><p>What did you both notice?</p><p>Your twin lens camera is in Pip’s room.</p>" +
            btn("See room treasures", "decorate"),
        );
      }
    }
    if (member?.id !== me) return;
    if (root === $("section").firstElementChild) modal.close();
    await syncCircle();
    if (op === "send" && member?.id === me && !modal.open)
      show(
        "<h2>Invite sent</h2><p>Your friend can join from Friends → Double take. Tap Refresh to check for updates.</p>",
      );
  } catch {
    if (member?.id === me)
      show(
        "<h2>Couldn’t finish</h2><p>Refresh Friends to check the latest quest status before trying again.</p>",
      );
  } finally {
    b.disabled = false;
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-duo]");
  if (b) duetClick(b);
});
