#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use serde_json::Value;
use std::collections::HashMap;
use std::io::{BufRead, BufReader, Write};
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::{mpsc, Mutex};
use tauri::{Emitter, Manager, State};

struct EngineState {
    child: Mutex<Option<Child>>,
    stdin: Mutex<Option<ChildStdin>>,
    pending: Mutex<HashMap<u64, mpsc::Sender<Value>>>,
    next_id: Mutex<u64>,
}

#[derive(Serialize)]
struct RpcEnvelope {
    jsonrpc: &'static str,
    id: u64,
    method: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    params: Option<Value>,
}

#[tauri::command]
fn engine_request(state: State<EngineState>, method: String, params: Option<Value>) -> Result<Value, String> {
    let id = {
        let mut n = state.next_id.lock().map_err(|e| e.to_string())?;
        *n += 1;
        *n
    };
    let (tx, rx) = mpsc::channel::<Value>();
    state.pending.lock().map_err(|e| e.to_string())?.insert(id, tx);

    let req = RpcEnvelope { jsonrpc: "2.0", id, method, params };
    let line = serde_json::to_string(&req).map_err(|e| e.to_string())?;
    {
        let mut stdin_guard = state.stdin.lock().map_err(|e| e.to_string())?;
        let stdin = stdin_guard.as_mut().ok_or("engine not running")?;
        stdin.write_all(line.as_bytes()).map_err(|e| e.to_string())?;
        stdin.write_all(b"\n").map_err(|e| e.to_string())?;
        stdin.flush().map_err(|e| e.to_string())?;
    }

    let resp = rx.recv_timeout(std::time::Duration::from_secs(30)).map_err(|_| "engine timeout".to_string())?;
    state.pending.lock().map_err(|e| e.to_string())?.remove(&id);
    if let Some(err) = resp.get("error") {
        return Err(err.get("message").and_then(|m| m.as_str()).unwrap_or("engine error").to_string());
    }
    Ok(resp.get("result").cloned().unwrap_or(Value::Null))
}

fn spawn_engine(app: &tauri::AppHandle) -> Result<(), String> {
    let exe_dir = std::env::current_exe().ok().and_then(|p| p.parent().map(|p| p.to_path_buf()));
    let cwd = std::env::current_dir().map_err(|e| e.to_string())?;
    // Dev path: repo root/apps/engine/src/tarjuman_engine/main.py
    let dev_engine = cwd.join("apps/engine/src/tarjuman_engine/main.py");
    let engine_path = if dev_engine.exists() { dev_engine } else {
        // packaged fallback: look next to executable/resources
        exe_dir.clone().unwrap_or(cwd.clone()).join("tarjuman_engine/main.py")
    };
    let mut cmd = Command::new("python3");
    cmd.arg(&engine_path)
        .current_dir(engine_path.parent().and_then(|p| p.parent()).and_then(|p| p.parent()).and_then(|p| p.parent()).unwrap_or(&cwd))
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::inherit());
    let mut child = cmd.spawn().map_err(|e| format!("failed to start engine: {e}"))?;
    let stdin = child.stdin.take().ok_or("missing engine stdin")?;
    let stdout = child.stdout.take().ok_or("missing engine stdout")?;
    let handle = app.clone();
    std::thread::spawn(move || {
        let reader = BufReader::new(stdout);
        for line in reader.lines().flatten() {
            if let Ok(v) = serde_json::from_str::<Value>(&line) {
                // RPC response has id + (result|error)
                if let Some(id) = v.get("id").and_then(|x| x.as_u64()) {
                    let state = handle.state::<EngineState>();
                    let tx_opt = state.pending.lock().ok().and_then(|mut pending| pending.remove(&id));
                    if let Some(tx) = tx_opt {
                        let _ = tx.send(v.clone());
                    }
                }
                // Also forward as event for UI listeners
                let _ = handle.emit("engine-event", v);
            }
        }
    });
    let state = app.state::<EngineState>();
    *state.stdin.lock().unwrap() = Some(stdin);
    *state.child.lock().unwrap() = Some(child);
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .manage(EngineState { child: Mutex::new(None), stdin: Mutex::new(None), pending: Mutex::new(HashMap::new()), next_id: Mutex::new(0) })
        .setup(|app| {
            let _ = spawn_engine(&app.handle());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![engine_request])
        .run(tauri::generate_context!())
        .expect("error while running Tarjuman desktop");
}
