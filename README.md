# aria2-gtkGUI

A download manager for Linux and Windows built on [aria2](https://aria2.github.io/), written in Python with GTK4 and libadwaita. The whole app is a single file, `aria2gtk.py`.

![Aria2 GTK downloading four files](screenshots/main.png)

It starts its own private aria2c (JSON-RPC on a random localhost port, with a random secret) and controls it over RPC. Unfinished downloads are saved in a session file and resume the next time the app starts.

## Screenshots

| Seeding | Create a torrent |
|---|---|
| ![Seeding tab with four torrents, their speeds and share ratios](screenshots/seeding.png) | ![Create tab with the tracker and torrent options](screenshots/create.png) |
| **Peers** | **Browser downloads** |
| ![Peers window with countries, clients, progress and speeds](screenshots/peers.png) | ![The small Download File? window asking for a name and folder](screenshots/catch.png) |
| **Console** | **Preferences** |
| ![Console docked under the downloads, coloured by level](screenshots/console.png) | ![Preferences open on the Browser page](screenshots/preferences.png) |

**Choose Files**, before a torrent starts:

![Choose Files window with the Select All checkbox and a filter](screenshots/files.png)

The app follows the system's light or dark style, or you can set one in Preferences → Appearance:

![Aria2 GTK in the light style](screenshots/light.png)

## Features

- **Downloads:** HTTP(S), FTP, Metalink, `.torrent` files and magnet links, in tabs for Downloading, Queued and Finished.
- **File choice:** pick which files of a torrent or magnet to download before it starts. **Select All** ticks or clears every file at once (Ctrl+A / Ctrl+Shift+A), or only the ones that match the filter.
- **Seeding:** keep finished torrents seeding, seed existing folders, and create new torrents (with `mktorrent`, or a built-in maker when it isn't installed). Seeding rows show the file count, total sent and share ratio.
- **Broken magnet links:** links that can't work (a bad or missing info hash) are caught before they're added, with an explanation.
- **Per-torrent speed limits:** right-click a row. Speeds show in Mbit/s too.
- **Peers window:** clients, speeds, progress and country flags. Flags come from a local database (DB-IP Country Lite), so no peer IP addresses leave your PC.
- **Console panel:** a dockable live view of aria2's log, colour-coded by level.
- **Preferences:** the important aria2 options, plus a Storage page that shows large log files and empties them, and automatic updates for the country database.
- **Web UI:** watch and control the downloads from a phone or another PC (Preferences → Web UI), with a password. `aria2gtk-server.py` runs the same web UI on a home server without a desktop (Proxmox LXC, NAS). See [Web UI](#web-ui).
- **Windows 10/11:** the full app runs with MSYS2's GTK, with a tray icon, autostart, Start menu entry and magnet/torrent handler; the web UI also runs on plain Windows Python. See [Windows](#windows).
- **System check:** at startup it detects your distribution and shows the exact command for anything missing.
- **Browser downloads:** a browser extension hands downloads to the app, like other download managers do. A small window asks where to save each one, and the app starts if it isn't running. See [Browser downloads](#browser-downloads).
- **Desktop integration:** tray icon (StatusNotifierItem), handler for torrent files and magnet links, an animated header banner (it shows a small NEW BUILD marker with the date for 3 days after the app's files change), adjustable window transparency (blurred by KDE's Better Blur).

What changed in each version: [CHANGELOG.md](CHANGELOG.md).

## Requirements

| Distribution | Install |
|---|---|
| Arch, CachyOS, Manjaro, EndeavourOS | `pala -S --needed aria2 python-gobject python-cairo gtk4 libadwaita mktorrent` |
| Debian 13+, Ubuntu 24.04+, Mint | `sudo apt install aria2 python3-gi python3-gi-cairo gir1.2-gtk-4.0 gir1.2-adw-1 mktorrent` |
| Fedora, RHEL-likes | `sudo dnf install aria2 python3-gobject python3-cairo gtk4 libadwaita mktorrent` |
| openSUSE | `sudo zypper install aria2 python3-gobject python3-gobject-cairo typelib-1_0-Gtk-4_0 typelib-1_0-Adw-1 mktorrent` |

GTK 4.16+ and libadwaita 1.6+ are needed. `mktorrent` is only needed for creating torrents in the
window (the web UI makes torrents without it).

### System check

At every start the app checks:
- which distribution it runs on (`/etc/os-release`);
- what it needs: aria2, Python, PyGObject, pycairo, GTK 4.16+, libadwaita 1.6+, and mktorrent
  (optional).

If something is missing or too old, it says what and gives the command for your system, for
example `pala -S --needed mktorrent` on Arch or `sudo apt install aria2` on Debian.
Fedora, openSUSE, Alpine, Void and Gentoo are detected too, and `sudo` is left out when running
as root. On Windows, it gives MSYS2 `pacman` commands, or `winget` commands for Windows' own
Python.

Where it shows:
- **Window:** a dialog with a **Copy Command** button.
- **Terminal:** the same list and command.
- **No window possible:** when GTK pieces are missing, it lists them, then starts the web UI.

To see the full list, either run:

```bash
./aria2gtk.py --check
```

or open **About → Troubleshooting**.

## Running

```bash
./aria2gtk.py
```

`--hidden` starts it in the tray. Files or magnet links given on the command line are added.

To add it to your app menu and taskbar, and to open `.torrent` files and magnet links with it, install the
launcher and the icon for your user (run this in the folder with `aria2gtk.py`):

```bash
install -Dm644 icons/io.github.aria2gtk.svg ~/.local/share/icons/hicolor/scalable/apps/io.github.aria2gtk.svg
sed "s|^Exec=.*|Exec=$PWD/aria2gtk.py %U|" io.github.aria2gtk.desktop > ~/.local/share/applications/io.github.aria2gtk.desktop
update-desktop-database ~/.local/share/applications
```

The window uses the same icon even without installing it.

## Windows

The same files run on Windows 10 and 11. GTK 4 and libadwaita for Windows come from
[MSYS2](https://www.msys2.org/).

**The desktop app (window, tray icon, everything above):**

1. Install MSYS2, e.g. with `winget install MSYS2.MSYS2`.
2. In the **MSYS2 UCRT64** shell, install the pieces:

   ```bash
   pacman -S --needed mingw-w64-ucrt-x86_64-aria2 mingw-w64-ucrt-x86_64-python-gobject mingw-w64-ucrt-x86_64-python-cairo mingw-w64-ucrt-x86_64-gtk4 mingw-w64-ucrt-x86_64-libadwaita
   ```
3. Start it by double-clicking `aria2gtk.cmd`, or run `python aria2gtk.py` in that shell.
   The launcher looks for MSYS2 in `C:\msys64` (set `MSYS2_ROOT` if it is elsewhere).
4. In **Preferences → General → Windows**, turn on **Start Menu and Download Links**. That
   adds a Start menu entry and opens magnet links and `.torrent` / `.metalink` files with the
   app. It applies to your Windows user only, and turning it off removes it again.

How it differs on Windows:
- **Tray:** a notification-area icon. Left-click shows or hides the window; right-click has
  the menu.
- **Start With the Desktop:** uses your user's `Run` registry entry.
- **One window:** a magnet link or torrent opened while the app runs goes to the window you
  already have.
- **Create tab:** `mktorrent` doesn't exist for Windows, so the app's built-in torrent maker
  is used.

**Only the web UI (no MSYS2):** install Python and aria2 with
`winget install Python.Python.3.13 aria2.aria2`, then run:

```bat
py aria2gtk.py --headless --dir %USERPROFILE%\Downloads
```

Instead of installing aria2, you can also put `aria2c.exe` next to `aria2gtk.py`. Settings
are kept in `%LOCALAPPDATA%\aria2gtk` (app) and `%LOCALAPPDATA%\aria2gtk-server` (web UI only).

## Browser downloads

Downloads you start in the browser can go to Aria2 GTK instead. A small **Download File?** window shows the file name, size and site, and lets you change the name and folder. The folder comes from Preferences → Browser → Save To (empty means the normal download folder). If the app isn't running, the browser starts it: it stays in the tray, and only the small window opens. The browser's cookies, referrer and user agent go with each download, so downloads behind a login work too. Right-click a link or picture → **Download with Aria2 GTK** sends it even when catching is off.

It takes two steps:

1. In the app: **Preferences → Browser → Connect Browsers**. This adds a small file to each browser found in your home folder (Chrome, Chromium, Brave, Vivaldi, Edge, Firefox, Zen, LibreWolf, Floorp, Waterfox; on Windows, registry entries). It lets the extension start `aria2gtk-host.py`. Turning it off removes those files again. Restart the browser afterwards.
2. Add the extension from the `browser/` folder (the button next to it in Preferences opens it):
   - **Chrome, Chromium, Brave, Vivaldi, Edge:** open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and choose the `browser` folder.
   - **Firefox, Zen, LibreWolf:** open `about:debugging`, then **This Firefox** → **Load Temporary Add-on**, and choose `browser/manifest.json`. A temporary add-on is gone after the browser restarts, because Firefox only keeps signed add-ons.

The toolbar button turns catching on and off, shows whether the app is connected, and can skip small files. `blob:` and `data:` downloads, and private windows, stay in the browser.

Browsers installed as Flatpaks can't start programs outside their sandbox, so they can't reach the app.

## Web UI

**In the desktop app:** Preferences → **Web UI** → *Enable Web UI*. While the app runs, its
downloads can be watched and controlled from a browser on any PC, phone or tablet in your
network. The first time, it shows a generated password (you can set your own there). The page
is served from the app's own aria2c, so it is the same list as in the window.

## Web UI for a home server (Proxmox, NAS, …)

The same `aria2gtk.py` runs on a server without a desktop: when it finds no graphical display
(an LXC, SSH, a systemd service) or no GTK installed, it starts the web UI server instead of the
window, and says why. `--headless` forces this mode on a desktop too. It then needs only `aria2`
and `python3`, so a small Debian LXC is enough. (The server code lives in `aria2gtk-server.py`,
which must stay next to `aria2gtk.py`.)

![The web UI in a browser](screenshots/web.jpg)

The page has the same banner, tabs and rows as the desktop app. It can:
- add links, magnets, `.torrent` and `.metalink` files, by pasting, drag-and-drop or file picker;
- choose which files of a torrent to download;
- set speed limits per download (right-click, or long-press on a phone);
- show peers with country flags, and the free space on the server;
- **Seeding** tab: seed your own torrents (upload the `.torrent`, pick the folder that holds
  the data), each with its own upload limit; seeds start again after a restart;
- **Create** tab: make a `.torrent` from a folder or file on the server (with your tracker,
  or DHT only, public or private), download it or copy its magnet, and start seeding it.
  This is built in, so the server doesn't need `mktorrent`.

- **Settings:** the same options as the app's Preferences, on tabs:
  - Downloads, Network and BitTorrent options for aria2;
  - Sharing: per-seed upload limit and a public IP to announce;
  - Look: colour scheme, accent colour, banner and country flags;
  - Storage: log files, which you can empty;
  - Password;
  - System: the system check.

  Options that only apply after an aria2 restart are marked "restart", and the page offers
  the restart.

When the web UI runs inside the desktop app, the Seeding and Create tabs use the app's own
Seeding list, and Settings changes the app's own preferences.

**Security:**
- **Password sign-in:** passwords are stored as a PBKDF2 hash, and sign-ins last 30 days.
- **aria2 stays private:** it listens on localhost only, and the page never sees its secret.
- **Limited access:** only download actions are allowed, and folders must be inside the
  download folder.
- **Encryption:** plain http is fine on a home network. Use `--cert`/`--key` (or a reverse
  proxy) if it's reachable from the internet.

### Quick start in a Proxmox LXC (Debian 12/13 template)

```bash
apt install aria2 python3 git
git clone https://github.com/iceM0nger/aria2-gtkGUI /opt/aria2gtk
useradd --system --home-dir /var/lib/aria2gtk-server --shell /usr/sbin/nologin aria2
mkdir -p /srv/downloads && chown aria2:aria2 /srv/downloads
cp /opt/aria2gtk/aria2gtk-server.service /etc/systemd/system/
systemctl daemon-reload && systemctl enable --now aria2gtk-server
journalctl -u aria2gtk-server | grep password      # the first-start password
```

Then open `http://<container-ip>:6880/` and sign in. To change the password, use the page's
Settings, or run `aria2gtk.py --headless --set-password --data /var/lib/aria2gtk-server` as the
`aria2` user.

**Tips:**
- **Storage:** mount a disk or NAS share into the LXC (`pct set <id> -mp0 /tank/downloads,mp=/srv/downloads`)
  so downloads land on your storage.
- **Port forwarding:** for torrents, forward TCP and UDP port 51413 (`--bt-port`) to the container on your router.

Options: `--port` (6880), `--bind` (all interfaces), `--dir`, `--data`, `--bt-port`, `--cert`/`--key`.
Try it on any Linux PC: `./aria2gtk.py --headless --dir ~/Downloads`.

## Where things are kept

`~/.local/share/aria2gtk/` holds:
- `settings.json`
- `session`: unfinished downloads
- `aria2.log`: trimmed automatically above 100 MB
- `torrents/`: copies of added torrents
- `catch/`: downloads from the browser waiting for the app (readable only by you, since they may hold cookies; leftovers are removed after a day)
- the country database

Your own `~/.aria2/aria2.conf` is read too. Options you set in Preferences take priority over it.

## Credits

IP geolocation by [DB-IP](https://db-ip.com), licensed under CC BY 4.0.

## License

GPL-3.0. See [LICENSE](LICENSE).
