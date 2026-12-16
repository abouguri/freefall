# Manual tests on real desktops

What has actually run, per desktop. A blank cell means not run. Never mark a
cell for something that did not run; write what you saw and on what.

Desktops: Windows 11, X11 (Xfce), GNOME Wayland, KDE Wayland, Sway.

## Step 0: scaffold

| Check | Windows 11 | X11 (Xfce) | GNOME Wayland | KDE Wayland | Sway |
|---|---|---|---|---|---|
| Release build (`tauri build --no-bundle`) | | | pass (1) | | |
| App starts and stays up, nothing on stderr | | | pass (2) | | |
| Window title is "Freefall" | | | pass under XWayland (3); native Wayland not checked | | |
| Page shows "Mode: Dry-run" | | | pass under XWayland (3); native Wayland not checked | | |
| No listening TCP port in the release app | | | pass (2) | | |
| No process left after the app stops (WebKit helpers included) | | | pass after SIGTERM (2); closing the window not checked | | |
| `npm run tauri dev`: window, page, dev server on 127.0.0.1 only | | | pass under XWayland (4) | | |

Notes:

1. 16 Dec 2026, Debian 13 (trixie), GNOME on Wayland, WebKitGTK 2.54.3,
   Rust 1.98.1, Node 26.13.0.
2. Native Wayland (default GDK backend). Ran the release binary for 8
   seconds: still running, no output, no listening TCP socket (`ss -tlnp`).
   Stopped with SIGTERM; no `freefall-desktop`, `WebKitWebProcess` or
   `WebKitNetworkProcess` left. Nobody looked at the native Wayland window,
   so its title and page are not checked there.
3. Same machine, `GDK_BACKEND=x11` (XWayland, GNOME as window manager; this is
   not the X11 (Xfce) column). `xprop` read `_NET_WM_NAME` = "Freefall"; a
   capture of the window showed the page with "Mode: Dry-run" in the system
   dark theme, at 560 x 360 points (scale 2).
4. Same as (3), with `npm run tauri dev`. Vite listened on 127.0.0.1:5173
   only; the window had the title bar "Freefall" and the same page. Stopping
   the process group left no process and closed the port.

Windows 11, X11 (Xfce), KDE Wayland and Sway have not run. On Windows the
`desktop-windows` CI job builds and tests the app but does not open a window.
