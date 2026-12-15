// Aria2 GTK browser extension: catches downloads and hands them to the app through its
// native messaging host (aria2gtk-host.py), which starts the app when it isn't running.
// The same file runs in Chrome-family browsers (service worker) and Firefox/Zen (event page).

const api = globalThis.browser ?? globalThis.chrome;
const HOST = "io.github.aria2gtk";
const DEFAULTS = { enabled: true, minSize: 0 };     // minSize in MB, 0 = catch every size

async function settings() {
  return { ...DEFAULTS, ...(await api.storage.local.get(DEFAULTS)) };
}

async function cookiesFor(url) {
  try {
    const list = await api.cookies.getAll({ url });
    return list.map(c => `${c.name}=${c.value}`).join("; ");
  } catch (_) {
    return "";     // no permission for this site: the download goes without cookies
  }
}

function baseName(path) {
  return (path || "").split(/[\\/]/).pop();
}

// Send one download to the app. Resolves to true when the app took it.
async function handOver({ url, filename = "", referrer = "", size = 0, mime = "" }) {
  const msg = {
    type: "download", url, filename: baseName(filename), referrer, size, mime,
    cookies: await cookiesFor(url), userAgent: navigator.userAgent,
  };
  try {
    const reply = await api.runtime.sendNativeMessage(HOST, msg);
    if (reply && reply.ok) {
      await setError("");
      return true;
    }
    await setError(reply?.error || "Aria2 GTK did not answer");
  } catch (e) {
    await setError(String(e?.message || e));
  }
  return false;
}

async function setError(text) {
  await api.storage.local.set({ lastError: text });
  await badge();
}

async function badge() {
  const s = await settings();
  const { lastError } = await api.storage.local.get({ lastError: "" });
  const text = !s.enabled ? "off" : lastError ? "!" : "";
  await api.action.setBadgeText({ text });
  await api.action.setBadgeBackgroundColor({ color: lastError && s.enabled ? "#c01c28" : "#77767b" });
}

function wanted(url) {
  return /^(https?|ftp):/i.test(url || "");        // blob:, data:, file: stay in the browser
}

// Decide for one browser download: true = the app took it.
async function catchDownload(item) {
  const s = await settings();
  const url = item.finalUrl || item.url;
  if (!s.enabled || !wanted(url) || item.incognito) return false;
  const size = item.totalBytes > 0 ? item.totalBytes : (item.fileSize > 0 ? item.fileSize : 0);
  if (s.minSize > 0 && size > 0 && size < s.minSize * 1048576) return false;
  return handOver({ url, filename: item.filename, referrer: item.referrer || "", size,
                    mime: item.mime || "" });
}

async function dropBrowserCopy(id) {
  try { await api.downloads.cancel(id); } catch (_) {}
  try { await api.downloads.erase({ id }); } catch (_) {}
}

if (api.downloads.onDeterminingFilename) {
  // Chrome family: here the file name is known, and the download waits for suggest()
  api.downloads.onDeterminingFilename.addListener((item, suggest) => {
    catchDownload(item).then(async taken => {
      if (taken) await dropBrowserCopy(item.id);
      try { suggest(); } catch (_) {}
    });
    return true;
  });
} else {
  // Firefox / Zen: pause the browser's copy while the app is asked
  api.downloads.onCreated.addListener(async item => {
    if (!(await settings()).enabled || !wanted(item.url)) return;
    try { await api.downloads.pause(item.id); } catch (_) {}
    if (await catchDownload(item)) await dropBrowserCopy(item.id);
    else try { await api.downloads.resume(item.id); } catch (_) {}
  });
}

// Right-click: "Download with Aria2 GTK" on links, images, video and audio
function menus() {
  api.contextMenus.removeAll(() => {
    api.contextMenus.create({ id: "a2g-link", title: "Download with Aria2 GTK",
                              contexts: ["link"] });
    api.contextMenus.create({ id: "a2g-media", title: "Download with Aria2 GTK",
                              contexts: ["image", "video", "audio"] });
  });
}
api.runtime.onInstalled.addListener(() => { menus(); badge(); });
api.runtime.onStartup?.addListener(() => { menus(); badge(); });

api.contextMenus.onClicked.addListener(info => {
  const url = info.menuItemId === "a2g-link" ? info.linkUrl : info.srcUrl;
  if (wanted(url)) handOver({ url, referrer: info.pageUrl || "" });
});

// The popup asks for these
api.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg?.type === "ping") {
    api.runtime.sendNativeMessage(HOST, { type: "ping" })
      .then(r => reply({ ok: !!r?.ok, version: r?.version || "" }))
      .catch(e => reply({ ok: false, error: String(e?.message || e) }));
    return true;
  }
  if (msg?.type === "badge") badge();
  return false;
});
