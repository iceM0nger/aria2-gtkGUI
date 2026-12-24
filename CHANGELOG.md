# Changelog

All notable changes to Aria2 GTK. Dates are in YYYY-MM-DD.

## [Unreleased]

### Added
- **Select All in Choose Files:** one checkbox selects or deselects every file, and shows a dash when only some are chosen. Ctrl+A and Ctrl+Shift+A do the same. With a filter typed, it changes only the files shown. The web UI has the checkbox too (without the shortcuts). It replaces the All and None buttons.
- More screenshots in the README.

## [0.2.1] - 2026-12-17

### Fixed
- **Lag while a torrent runs:** with the console's log level at Info, aria2 writes thousands of log lines a second, and the console added them one by one, even while hidden. The window then used most of a CPU core and stuttered, and the speeds could stay at 0 bytes/s. Lines now go in as one batch per half second, nothing is drawn while the console is hidden, and old lines are cut from the top instead of redrawing everything (about 49% → 7% of a core with the console hidden).
- **Banner animation:** it is now drawn by the GPU. The background, graph and text are kept as textures, and the waves glide instead of being repainted, so a wide window on a fast screen no longer costs a CPU core (35% → 9% on a 3440 px, 280 Hz screen). Frames are evenly spaced at about 60 fps on any refresh rate. GTK before 4.10 keeps the cairo banner.
- **"Could not remove download result" after every restart:** tidying away a magnet link's finished "fetch the torrent info" step no longer shows an error when aria2 already removed it (it goes to the console).
- The NEW BUILD glow fades out softly instead of ending in a faint box.

## [0.2.0] - 2026-12-15

### Added
- **Browser downloads**, like other download managers: a browser extension (`browser/`) for Chrome, Chromium, Brave, Vivaldi, Edge, Firefox, Zen and LibreWolf hands downloads to the app.
  - A small **Download File?** window shows the file name, size and site, and lets you change the name and the folder before the download starts.
  - If the app isn't running, the browser starts it; it stays in the tray and only the small window opens.
  - The browser's cookies, referrer and user agent go with each download, so downloads behind a login work.
  - Right-click a link, picture, video or audio → **Download with Aria2 GTK**, even when catching is off.
  - The toolbar button turns catching on and off, shows whether the app is connected, and can skip files below a size.
  - `aria2gtk-host.py`: the native messaging helper the browser runs (standard library only).
- **Preferences → Browser:** "Connect Browsers" registers the helper with every browser found (Linux: a file in each browser's folder; Windows: registry entries) and removes it again; "Ask Before Downloading"; a separate **Save To** folder for browser downloads (empty = the download folder).
- **NEW BUILD marker** in the banner: a small yellow "NEW BUILD" with the build date under it. It shows for 3 days after the app's files change (an update or `git pull`), then hides, and comes back with the next build.

### Changed
- Arch, CachyOS and related systems: install and update hints use `pala -S --needed` and `pala -Syu`.

### Security
- Browser downloads waiting for the app are stored readable only by you (they may hold cookies) and removed after a day if unused. The app only accepts them from its own folder, and only http, https and ftp links.

## [0.1.0] - 2026-12-03

First release.

### Added
- GTK4/libadwaita download manager on a private aria2c: HTTP(S), FTP, Metalink, torrents and magnet links, with a session that resumes unfinished downloads.
- Choose files of a torrent or magnet before it starts; seeding, seeding existing folders, and creating torrents.
- Peers window with country flags from a local database; console panel with aria2's log.
- Per-torrent speed limits (right-click a row); speeds in Mbit/s too.
- Animated header banner with upload line and peak marker.
- Web UI built into the app (Preferences → Web UI), and `aria2gtk-server.py` for home servers (Proxmox LXC, NAS); Seeding, Create and Settings tabs in the web UI.
- `aria2gtk.py` starts the web UI when no window is possible.
- System check at startup: detects the distribution and shows what's missing.
- Seeding rows show the file count, total sent and share ratio.
- Broken magnet links are caught before they are added; app icon.
- Windows 10/11: the full app with MSYS2's GTK (tray icon, autostart, Start menu entry, magnet/torrent handler, one running copy), and the web UI on plain Windows Python.

### Fixed
- SourceForge downloads failing with 403; failed downloads no longer come back after a restart.
- Crash on negative speeds reported by aria2.

[Unreleased]: https://github.com/iceM0nger/aria2-gtkGUI/compare/v0.2.1...HEAD
[0.2.1]: https://github.com/iceM0nger/aria2-gtkGUI/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/iceM0nger/aria2-gtkGUI/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/iceM0nger/aria2-gtkGUI/releases/tag/v0.1.0
