//! Freefall for Windows and Linux: the desktop app.
//!
//! Roadmap step 0, a scaffold: one window with a static page. No brain, no
//! client sidecars, no tray, no keys and no network yet. The mode shown is
//! fixed to Dry-run.

// Release builds on Windows open no console window next to the app.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("Freefall could not open its window");
}

#[cfg(test)]
mod tests {
    use serde_json::Value;
    use std::path::Path;

    fn config() -> Value {
        serde_json::from_str(include_str!("../tauri.conf.json")).expect("tauri.conf.json is JSON")
    }

    #[test]
    fn one_window_titled_freefall() {
        let c = config();
        let windows = c["app"]["windows"].as_array().expect("app.windows is a list");
        assert_eq!(windows.len(), 1);
        assert_eq!(windows[0]["title"], "Freefall");
        assert_eq!(c["productName"], "Freefall");
    }

    #[test]
    fn the_page_loads_only_its_own_files() {
        let c = config();
        let csp = c["app"]["security"]["csp"]
            .as_str()
            .expect("a content security policy is set");
        assert!(csp.starts_with("default-src 'self';"), "{csp}");
        assert!(!csp.contains("unsafe"), "{csp}");
        // Tauri's own IPC endpoint is the only other origin.
        let others: Vec<&str> = csp.split_whitespace().filter(|s| s.contains("://")).collect();
        assert_eq!(others, ["http://ipc.localhost"], "{csp}");
        assert_eq!(c["app"]["withGlobalTauri"], false);
    }

    #[test]
    fn the_dev_server_is_loopback_only() {
        let dev = config()["build"]["devUrl"].as_str().unwrap_or_default().to_owned();
        assert!(dev.starts_with("http://127.0.0.1:"), "{dev}");
    }

    #[test]
    fn no_plugins_and_no_permissions_yet() {
        // Step 0 grants the page nothing: no plugins, and no capabilities, so
        // the page cannot call into the Rust side at all.
        assert!(config().get("plugins").is_none());
        let caps = Path::new(env!("CARGO_MANIFEST_DIR")).join("capabilities");
        assert!(!caps.exists(), "{} grants the page permissions", caps.display());
    }
}
