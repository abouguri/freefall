# Freefall for Windows and Linux (desktop app)

The desktop app for Windows and Linux: what the macOS menu-bar app (`app/`)
does there, built with Tauri 2 (Rust) and a React + TypeScript page (Vite).

**Status: a scaffold.** It opens one window titled "Freefall" with a static
page. The mode shown is fixed to Dry-run. There is no brain, no client
sidecar, no tray, no keys and no network yet; those come in later steps.
Nothing on the page can call into the Rust side: the app grants it no
permissions.

## Layout

```
clients/desktop/
  index.html, src/          the page (React + TypeScript)
  package.json, package-lock.json   exact npm pins; .npmrc turns off install scripts
  vite.config.ts            dev server on 127.0.0.1:5173 only
  src-tauri/
    Cargo.toml, Cargo.lock  the Rust app, its own Cargo workspace
    tauri.conf.json         window, content security policy, build commands
    deny.toml               cargo-deny policy for this crate
    src/main.rs             opens the window; tests check the config
```

`src-tauri` is its own Cargo workspace, excluded from `clients/Cargo.toml`, so
the other client crates do not need Tauri's system libraries and their
`Cargo.lock` is unchanged. `src-tauri/deny.toml` is upstream's
`clients/deny.toml` plus three licenses Tauri always pulls in (MPL-2.0, Zlib,
Apache-2.0 WITH LLVM-exception); each names the crates that need it. Whether
upstream accepts them is the maintainer's decision.

## What you need

- Rust 1.98.1 (`rustup toolchain install 1.98.1 --component clippy,rustfmt`)
  and Node 20.19 or newer (CI uses 26.15.0).
- Linux (Debian 12 and newer, Ubuntu 22.04 and newer):
  `sudo apt install pkg-config libwebkit2gtk-4.1-dev libgtk-3-dev libsoup-3.0-dev libjavascriptcoregtk-4.1-dev`.
  Running the app needs the matching runtime libraries (`libwebkit2gtk-4.1-0`).
- Windows: the WebView2 Runtime (part of Windows 11; on Windows 10 install
  Microsoft's Evergreen runtime) and the MSVC build tools, as for
  `clients/windows`.

## Build and run

From `clients/desktop`:

```
npm ci                                   # exact versions from package-lock.json
npm run tauri dev                        # dev server plus the app, reloads on change
npm run tauri build -- --no-bundle --ci -- --locked   # release app, no installer
```

The release binary is `src-tauri/target/release/freefall-desktop`
(`freefall-desktop.exe` on Windows). The Rust build needs the built page in
`dist/`, so run `npm run build` (or `tauri dev` / `tauri build`, which run it)
before a plain `cargo` command.

## Checks

What the `desktop` CI job runs, from `clients/desktop`:

```
npm ci && npm run build                  # tsc type check, then the Vite build
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo clippy --locked --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --locked --manifest-path src-tauri/Cargo.toml
npm audit --audit-level=low
cargo deny --manifest-path src-tauri/Cargo.toml --locked check
```

Use the pinned toolchain (`rustup run 1.98.1 cargo ...` or
`RUSTUP_TOOLCHAIN=1.98.1`). Manual checks on real desktops: `TESTING.md`.
