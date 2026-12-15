const api = globalThis.browser ?? globalThis.chrome;
const $ = id => document.getElementById(id);

async function load() {
  const s = await api.storage.local.get({ enabled: true, minSize: 0, lastError: "" });
  $("enabled").checked = s.enabled;
  $("minSize").value = s.minSize;
  const r = await api.runtime.sendMessage({ type: "ping" });
  const st = $("status");
  if (r?.ok) {
    st.textContent = `Connected to Aria2 GTK ${r.version}` +
      (s.lastError ? `. Last problem: ${s.lastError}` : "");
    st.className = s.lastError ? "bad" : "";
    if (!s.lastError) api.storage.local.set({ lastError: "" });
  } else {
    st.textContent = "Aria2 GTK is not connected. In the app: Preferences → Browser → " +
      "Connect Browsers, then restart the browser.";
    st.className = "bad";
  }
  api.runtime.sendMessage({ type: "badge" });
  // Firefox asks for site access separately: cookies need it
  const all = { origins: ["<all_urls>"] };
  if (api.permissions?.contains && !(await api.permissions.contains(all))) {
    $("grant").style.display = "block";
    $("grant").onclick = async () => {
      if (await api.permissions.request(all)) $("grant").style.display = "none";
    };
  }
}

$("enabled").onchange = async e => {
  await api.storage.local.set({ enabled: e.target.checked });
  api.runtime.sendMessage({ type: "badge" });
};
$("minSize").onchange = e =>
  api.storage.local.set({ minSize: Math.max(0, parseInt(e.target.value, 10) || 0) });

load();
