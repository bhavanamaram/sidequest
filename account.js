const config = window.sidequestConfig;
const authClient =
  config.url && config.publishableKey
    ? window.supabase.createClient(config.url, config.publishableKey)
    : null;
let member = null;
window.circleReady = true;
function switchProfile(user) {
  const nextKey = user ? guestKey + ":" + user.id : guestKey;
  member = user;
  window.signedIn = !!user;
  if (nextKey !== key) {
    key = nextKey;
    state = {
      log: [],
      saved: [],
      budget: 10,
      time: 30,
      hat: "",
      ...readJournal(key),
    };
    resetCircle();
    filter = "All";
    near = null;
    modal.close();
  }
  if (user) state.nickname = user.user_metadata?.display_name || "";
  $("#account").textContent = user ? "Account" : "Profile";
  render();
}
function profile() {
  show(
    "<h2>My profile</h2><p>" +
      (member ? esc(member.email) : "Guest · This browser") +
      '</p><form id="editName"><label>Display name<input name="nickname" maxlength="28" placeholder="Your name" value="' +
      esc(state.nickname || "") +
      '"></label><button class="primary">Save name</button><output></output></form><p>Signed-in stamps sync across devices. Bookmarks stay here. Guest stamps stay separate.</p>' +
      btn("Personalize my quests", "setup", "quiet") +
      (member
        ? '<button id="logout" class="pill">Sign out</button>'
        : authClient
          ? '<button id="login" class="pill">Sign in or create an account</button>'
          : ""),
  );
  $("#editName").onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target,
      nickname = form.elements.nickname.value.trim(),
      original = key;
    form.querySelector("button").disabled = true;
    try {
      if (member) {
        const { error } = await authClient.auth.updateUser({
          data: { display_name: nickname },
        });
        if (error) throw error;
      }
      if (key !== original) return;
      save({ nickname });
      render();
      modal.close();
    } catch (err) {
      form.querySelector("output").textContent = err.message;
    } finally {
      form.querySelector("button").disabled = false;
    }
  };
  if ($("#login")) $("#login").onclick = () => signIn();
  if ($("#logout"))
    $("#logout").onclick = async () => {
      const { error } = await authClient.auth.signOut({ scope: "local" });
      if (error) show("<p>" + esc(error.message) + "</p>");
    };
}
function signIn(email = "") {
  show(
    "<h2>" +
      (email ? "Check your inbox" : "Welcome to Sidequest") +
      '</h2><form id="authForm">' +
      (email
        ? "<p>Use the sign-in link or code sent to " +
          esc(email) +
          '.</p><label>Email code<input name="token" autocomplete="one-time-code" inputmode="numeric" required></label>'
        : '<label>Email address<input type="email" name="email" autocomplete="email" required></label><p>Continuing creates an account if you’re new.</p>') +
      '<button class="primary">' +
      (email ? "Verify code" : "Email me a sign-in link") +
      '</button><output role="status"></output></form>' +
      (email
        ? '<button class="quiet" id="again">Use a different email</button>'
        : ""),
  );
  if (email) $("#again").onclick = () => signIn();
  $("#authForm").onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target,
      submit = form.querySelector("button");
    submit.disabled = true;
    try {
      const address = email || form.elements.email.value.trim();
      const result = email
        ? await authClient.auth.verifyOtp({
            email,
            token: form.elements.token.value.trim(),
            type: "email",
          })
        : await authClient.auth.signInWithOtp({
            email: address,
            options: { emailRedirectTo: location.origin + location.pathname },
          });
      if (result.error) throw result.error;
      if (!email && form.isConnected && modal.open) signIn(address);
    } catch (err) {
      form.querySelector("output").textContent = err.message;
    } finally {
      submit.disabled = false;
    }
  };
}
render();
if (authClient)
  authClient.auth.onAuthStateChange((event, session) =>
    switchProfile(session?.user || null),
  );

if (typeof fetch === "function") {
  loadForecast();
  setInterval(loadForecast, 1800000);
}
