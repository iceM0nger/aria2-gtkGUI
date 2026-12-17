#!/usr/bin/env python3
"""aria2gtk-host: the browser extension's way into Aria2 GTK (native messaging).

The browser starts this for each message: 4 bytes of length, then JSON, on stdin; the reply
goes back the same way on stdout. A caught download is written to a small file in the app's
data folder (only this user can read it: it may hold cookies) and the app is started with
it. A running app takes it over through its single-instance handoff, a new one starts.
Standard library only, so it starts fast. Set up from Preferences → Browser.
"""
import json
import os
import secrets
import struct
import subprocess
import sys
import time
from pathlib import Path

VERSION = "0.2.1"
IS_WINDOWS = sys.platform == "win32"
HERE = Path(os.path.realpath(__file__)).parent
APP = HERE / "aria2gtk.py"
SCHEMES = ("http://", "https://", "ftp://")
MAX_MESSAGE = 1 << 20


def data_dir():
    """The app's data folder (the same as GLib.get_user_data_dir() / "aria2gtk")."""
    if IS_WINDOWS:
        base = os.environ.get("LOCALAPPDATA") or str(Path.home() / "AppData" / "Local")
    else:
        base = os.environ.get("XDG_DATA_HOME") or str(Path.home() / ".local" / "share")
    return Path(base) / "aria2gtk"


def read_message():
    head = sys.stdin.buffer.read(4)
    if len(head) < 4:
        return None
    size = struct.unpack("=I", head)[0]
    if size > MAX_MESSAGE:
        raise ValueError("message too large")
    return json.loads(sys.stdin.buffer.read(size).decode("utf-8"))


def send_message(obj):
    data = json.dumps(obj).encode("utf-8")
    sys.stdout.buffer.write(struct.pack("=I", len(data)) + data)
    sys.stdout.buffer.flush()


def clean(msg):
    """Only the fields the app uses, as short strings."""
    url = str(msg.get("url") or "").strip()
    if not url.lower().startswith(SCHEMES) or len(url) > 8192:
        raise ValueError("not an http, https or ftp link")
    out = {"url": url}
    for key, limit in (("filename", 255), ("referrer", 8192), ("cookies", 65536),
                       ("userAgent", 512), ("mime", 255)):
        value = str(msg.get(key) or "").replace("\r", "").replace("\n", "")
        out[key] = value[:limit]
    try:
        out["size"] = max(0, int(msg.get("size") or 0))
    except (TypeError, ValueError):
        out["size"] = 0
    return out


def app_python():
    """The Python that runs the app: this one (pythonw on Windows, without a console)."""
    if IS_WINDOWS:
        quiet = Path(sys.executable).with_name("pythonw.exe")
        if quiet.is_file():
            return str(quiet)
    return sys.executable


def hand_over(item):
    folder = data_dir() / "catch"
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"{time.time_ns()}-{secrets.token_hex(4)}.a2gcatch"
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        json.dump(item, f)
    if IS_WINDOWS:
        flags = 0x00000008 | 0x00000200 | 0x08000000   # DETACHED, NEW_PROCESS_GROUP, NO_WINDOW
        kw = {"creationflags": flags}
    else:
        kw = {"start_new_session": True}
    # stdout is the browser's channel: the app must not write to it
    subprocess.Popen([app_python(), str(APP), str(path)], stdin=subprocess.DEVNULL,
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, close_fds=True,
                     cwd=str(HERE), **kw)


def main():
    try:
        msg = read_message()
        if msg is None:
            return
        kind = msg.get("type")
        if kind == "ping":
            send_message({"ok": True, "version": VERSION})
        elif kind == "download":
            hand_over(clean(msg))
            send_message({"ok": True})
        else:
            send_message({"ok": False, "error": f"unknown request {kind!r}"})
    except Exception as exc:  # noqa: BLE001 (always answer the browser)
        send_message({"ok": False, "error": str(exc)})


if __name__ == "__main__":
    main()
