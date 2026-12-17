// Hides the console window on Windows release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

// The game runs entirely in the webview; the shell only opens the window.
fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("F.A.S.T. failed to start");
}
