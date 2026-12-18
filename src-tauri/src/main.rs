// Hides the console window on Windows release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::{collections::HashMap, fs, path::PathBuf};
use tauri::{AppHandle, Manager};

// The game runs entirely in the webview. The shell opens the window and keeps the save files: one JSON file per
// stored key (settings, each career, achievements) in the app's data folder.

/** The folder the save files live in, made if it is not there yet. */
fn save_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

/** The file for a key. Keys are the game's own names; anything that could leave the folder is refused. */
fn save_file(app: &AppHandle, key: &str) -> Result<PathBuf, String> {
    let plain = !key.is_empty()
        && key
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '.' || c == '-' || c == '_');
    if !plain || key.starts_with('.') {
        return Err(format!("not a save key: {key}"));
    }
    Ok(save_dir(app)?.join(format!("{key}.json")))
}

/** Every save file, by key. */
#[tauri::command]
fn load_store(app: AppHandle) -> Result<HashMap<String, String>, String> {
    let mut entries = HashMap::new();
    for entry in fs::read_dir(save_dir(&app)?).map_err(|e| e.to_string())? {
        let path = entry.map_err(|e| e.to_string())?.path();
        if path.extension().and_then(|e| e.to_str()) != Some("json") {
            continue;
        }
        if let (Some(key), Ok(value)) = (
            path.file_stem().and_then(|s| s.to_str()),
            fs::read_to_string(&path),
        ) {
            entries.insert(key.to_string(), value);
        }
    }
    Ok(entries)
}

/** Write one save file. It goes to a temporary file first, so a crash mid-write never leaves half a save. */
#[tauri::command]
fn save_entry(app: AppHandle, key: String, value: String) -> Result<(), String> {
    let file = save_file(&app, &key)?;
    let temp = file.with_extension("json.tmp");
    fs::write(&temp, value).map_err(|e| e.to_string())?;
    fs::rename(&temp, &file).map_err(|e| e.to_string())
}

/** Delete one save file, if it is there. */
#[tauri::command]
fn remove_entry(app: AppHandle, key: String) -> Result<(), String> {
    let file = save_file(&app, &key)?;
    if file.exists() {
        fs::remove_file(&file).map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            load_store,
            save_entry,
            remove_entry
        ])
        .run(tauri::generate_context!())
        .expect("F.A.S.T. failed to start");
}
