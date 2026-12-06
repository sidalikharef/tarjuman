#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use serde_json::{json, Value};
use std::collections::HashMap;
use std::io::{BufRead, BufReader, Write};
use std::path::{Path, PathBuf};
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::{mpsc, Arc, Mutex};
use std::time::Duration;
use tauri::{Emitter, Manager, State};

#[derive(Clone, Serialize)]
struct EngineStatus {
    state: String,
    message: String,
    python: Option<String>,
    engine_src: Option<String>,
    pid: Option<u32>,
}

struct EngineInner {
    child: Option<Child>,
    stdin: Option<ChildStdin>,
    pending: HashMap<u64, mpsc::Sender<Value>>,
    next_id: u64,
    status: EngineStatus,
}

struct EngineState(Arc<Mutex<EngineInner>>);

#[derive(Serialize)]
struct RpcEnvelope {
    jsonrpc: &'static str,
    id: u64,
    method: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    params: Option<Value>,
}

fn set_status(state: &EngineState, app: &tauri::AppHandle, status: EngineStatus) {
    if let Ok(mut inner) = state.0.lock() {
        inner.status = status.clone();
    }
    let _ = app.emit("engine-event", json!({"type":"engine.health","payload":status}));
}

fn repo_candidates() -> Vec<PathBuf> {
    let mut out = Vec::new();
    if let Ok(cwd) = std::env::current_dir() {
        out.push(cwd.clone());
        for anc in cwd.ancestors().take(6) {
            out.push(anc.to_path_buf());
        }
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let p = dir.to_path_buf();
            out.push(p.clone());
            for anc in p.ancestors().take(8) {
                out.push(anc.to_path_buf());
            }
        }
    }
    let manifest = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    for anc in manifest.ancestors().take(8) {
        out.push(anc.to_path_buf());
    }
    out
}

fn resolve_engine_src() -> Result<PathBuf, String> {
    resolve_engine_src_from(repo_candidates(), std::env::var("TARJUMAN_ENGINE_SRC").ok())
}

fn resolve_linux_dir(engine_src: &Path) -> Option<PathBuf> {
    for anc in engine_src.ancestors().take(8) {
        let linux = anc.join("linux");
        if linux.join("cicada").exists() {
            return Some(linux);
        }
    }
    None
}

fn resolve_engine_src_from(candidates: Vec<PathBuf>, env_src: Option<String>) -> Result<PathBuf, String> {
    if let Some(v) = env_src {
        let p = PathBuf::from(v);
        if p.join("tarjuman_engine/main.py").exists() {
            return Ok(p);
        }
    }
    for base in &candidates {
        let direct = base.join("apps/engine/src");
        if direct.join("tarjuman_engine/main.py").exists() {
            return Ok(direct);
        }
        let nested = base.join("src");
        if nested.join("tarjuman_engine/main.py").exists() && base.join("pyproject.toml").exists() {
            return Ok(nested);
        }
        let bundled = base.join("engine/src");
        if bundled.join("tarjuman_engine/main.py").exists() {
            return Ok(bundled);
        }
        let resources = base.join("resources/engine/src");
        if resources.join("tarjuman_engine/main.py").exists() {
            return Ok(resources);
        }
    }
    Err("Could not locate Tarjuman engine source (expected apps/engine/src/tarjuman_engine/main.py). Set TARJUMAN_ENGINE_SRC.".into())
}

fn python_bin() -> String {
    if let Ok(v) = std::env::var("TARJUMAN_PYTHON") {
        if !v.trim().is_empty() { return v; }
    }
    if let Ok(cwd) = std::env::current_dir() {
        for base in [cwd.clone(), cwd.join("../.."), cwd.join("../../..")] {
            let cand = base.join("linux/.venv-ai/bin/python");
            if cand.is_file() { return cand.to_string_lossy().to_string(); }
        }
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let mut cur = Some(dir.to_path_buf());
            for _ in 0..8 {
                if let Some(c) = cur {
                    let cand = c.join("linux/.venv-ai/bin/python");
                    if cand.is_file() { return cand.to_string_lossy().to_string(); }
                    cur = c.parent().map(|p| p.to_path_buf());
                }
            }
        }
    }
    "python3".into()
}

fn resolve_engine_src_with_app(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let mut candidates = repo_candidates();
    if let Ok(resource_dir) = app.path().resource_dir() {
        candidates.insert(0, resource_dir.clone());
        candidates.insert(0, resource_dir.join("resources"));
    }
    resolve_engine_src_from(candidates, std::env::var("TARJUMAN_ENGINE_SRC").ok())
}

fn spawn_engine(app: &tauri::AppHandle, state: &EngineState) -> Result<(), String> {
    let engine_src = resolve_engine_src_with_app(app)?;
    let linux_dir = resolve_linux_dir(&engine_src);
    let python = python_bin();

    let status = EngineStatus {
        state: "starting".into(),
        message: "Starting Python engine...".into(),
        python: Some(python.clone()),
        engine_src: Some(engine_src.display().to_string()),
        pid: None,
    };
    set_status(state, app, status);

    let mut cmd = Command::new(&python);
    cmd.arg("-m")
        .arg("tarjuman_engine.main")
        .current_dir(&engine_src)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::inherit())
        .env("PYTHONUNBUFFERED", "1");

    let mut pythonpath = engine_src.display().to_string();
    if let Some(linux) = &linux_dir {
        pythonpath.push(':');
        pythonpath.push_str(&linux.display().to_string());
    }
    if let Ok(existing) = std::env::var("PYTHONPATH") {
        if !existing.is_empty() {
            pythonpath.push(':');
            pythonpath.push_str(&existing);
        }
    }
    cmd.env("PYTHONPATH", pythonpath);

    let mut child = cmd.spawn().map_err(|e| format!("Failed to start engine with '{python}': {e}"))?;
    let stdin = child.stdin.take().ok_or("Missing engine stdin")?;
    let stdout = child.stdout.take().ok_or("Missing engine stdout")?;
    let pid = child.id();

    {
        let mut inner = state.0.lock().map_err(|e| e.to_string())?;
        inner.child = Some(child);
        inner.stdin = Some(stdin);
        inner.status = EngineStatus {
            state: "starting".into(),
            message: "Waiting for engine ready...".into(),
            python: Some(python.clone()),
            engine_src: Some(engine_src.display().to_string()),
            pid: Some(pid),
        };
    }
    let _ = app.emit("engine-event", json!({"type":"engine.status","payload":{"state":"starting","pid":pid}}));

    let handle = app.clone();
    let state_arc = state.0.clone();
    std::thread::spawn(move || {
        let reader = BufReader::new(stdout);
        for line in reader.lines().flatten() {
            if let Ok(v) = serde_json::from_str::<Value>(&line) {
                if let Some(id) = v.get("id").and_then(|x| x.as_u64()) {
                    if let Ok(mut inner) = state_arc.lock() {
                        if let Some(tx) = inner.pending.remove(&id) {
                            let _ = tx.send(v.clone());
                        }
                    }
                }
                if v.get("type").and_then(|t| t.as_str()) == Some("engine.ready") {
                    if let Ok(mut inner) = state_arc.lock() {
                        inner.status.state = "connected".into();
                        inner.status.message = "Engine connected".into();
                        let status = inner.status.clone();
                        drop(inner);
                        let _ = handle.emit("engine-event", json!({"type":"engine.status","payload":status}));
                    }
                }
                let _ = handle.emit("engine-event", v);
            }
        }
        let mut message = "Engine process exited".to_string();
        if let Ok(mut inner) = state_arc.lock() {
            if let Some(child) = inner.child.as_mut() {
                if let Ok(status) = child.try_wait() {
                    if let Some(s) = status {
                        message = format!("Engine process exited ({s})");
                    }
                }
            }
            inner.status.state = "disconnected".into();
            inner.status.message = message.clone();
            inner.stdin = None;
            inner.child = None;
            inner.pending.clear();
        }
        let _ = handle.emit("engine-event", json!({"type":"engine.status","payload":{"state":"disconnected","message":message}}));
    });

    Ok(())
}

#[tauri::command]
fn engine_status(state: State<EngineState>) -> Result<EngineStatus, String> {
    let inner = state.0.lock().map_err(|e| e.to_string())?;
    Ok(inner.status.clone())
}

#[tauri::command]
fn engine_restart(app: tauri::AppHandle, state: State<EngineState>) -> Result<EngineStatus, String> {
    {
        let mut inner = state.0.lock().map_err(|e| e.to_string())?;
        if let Some(mut child) = inner.child.take() {
            let _ = child.kill();
            let _ = child.wait();
        }
        inner.stdin = None;
        inner.pending.clear();
        inner.status.state = "restarting".into();
        inner.status.message = "Restarting engine...".into();
    }
    spawn_engine(&app, &state)?;
    let inner = state.0.lock().map_err(|e| e.to_string())?;
    Ok(inner.status.clone())
}

#[tauri::command]
fn engine_request(state: State<EngineState>, method: String, params: Option<Value>) -> Result<Value, String> {
    let (id, rx) = {
        let mut inner = state.0.lock().map_err(|e| e.to_string())?;
        if inner.stdin.is_none() {
            return Err(inner.status.message.clone());
        }
        inner.next_id += 1;
        let id = inner.next_id;
        let (tx, rx) = mpsc::channel::<Value>();
        inner.pending.insert(id, tx);
        let req = RpcEnvelope { jsonrpc: "2.0", id, method, params };
        let line = serde_json::to_string(&req).map_err(|e| e.to_string())?;
        let stdin = inner.stdin.as_mut().ok_or("engine not running")?;
        stdin.write_all(line.as_bytes()).map_err(|e| e.to_string())?;
        stdin.write_all(b"\n").map_err(|e| e.to_string())?;
        stdin.flush().map_err(|e| e.to_string())?;
        (id, rx)
    };

    let resp = rx.recv_timeout(Duration::from_secs(30)).map_err(|_| "Engine request timed out".to_string())?;
    if let Ok(mut inner) = state.0.lock() {
        inner.pending.remove(&id);
    }
    if let Some(err) = resp.get("error") {
        return Err(err.get("message").and_then(|m| m.as_str()).unwrap_or("engine error").to_string());
    }
    Ok(resp.get("result").cloned().unwrap_or(Value::Null))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;

    #[test]
    fn resolves_engine_src_from_repo_like_tree() {
        let root = std::env::temp_dir().join(format!("tarjuman-engine-test-{}", std::process::id()));
        let src = root.join("apps/engine/src/tarjuman_engine");
        fs::create_dir_all(&src).unwrap();
        fs::write(src.join("main.py"), "print('ok')\n").unwrap();
        let found = resolve_engine_src_from(vec![root.join("apps/desktop/src-tauri"), root.clone()], None).unwrap();
        assert!(found.ends_with("apps/engine/src"));
        assert!(found.join("tarjuman_engine/main.py").exists());
        let _ = fs::remove_dir_all(&root);
    }

    #[test]
    fn resolves_engine_src_from_env() {
        let root = std::env::temp_dir().join(format!("tarjuman-engine-env-{}", std::process::id()));
        let src = root.join("src/tarjuman_engine");
        fs::create_dir_all(&src).unwrap();
        fs::write(src.join("main.py"), "print('ok')\n").unwrap();
        let found = resolve_engine_src_from(vec![], Some(root.join("src").display().to_string())).unwrap();
        assert!(found.join("tarjuman_engine/main.py").exists());
        let _ = fs::remove_dir_all(&root);
    }
}

fn main() {
    tauri::Builder::default()
        .manage(EngineState(Arc::new(Mutex::new(EngineInner {
            child: None,
            stdin: None,
            pending: HashMap::new(),
            next_id: 0,
            status: EngineStatus {
                state: "starting".into(),
                message: "Engine not started".into(),
                python: None,
                engine_src: None,
                pid: None,
            },
        }))))
        .setup(|app| {
            let handle = app.handle().clone();
            let state_arc = app.state::<EngineState>().0.clone();
                    std::thread::spawn(move || {
                let st = EngineState(state_arc);
                if let Err(e) = spawn_engine(&handle, &st) {
                    let status = EngineStatus {
                        state: "error".into(),
                        message: e,
                        python: Some(python_bin()),
                        engine_src: None,
                        pid: None,
                    };
                    if let Ok(mut inner) = st.0.lock() { inner.status = status.clone(); }
                    let _ = handle.emit("engine-event", json!({"type":"engine.status","payload":status}));
                }
            });
            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::Destroyed = event {
                let app = window.app_handle();
                let state = app.state::<EngineState>();
                let mut guard = match state.0.lock() {
                    Ok(g) => g,
                    Err(_) => return,
                };
                if let Some(mut child) = guard.child.take() {
                    let _ = child.kill();
                    let _ = child.wait();
                }
                guard.stdin = None;
                guard.pending.clear();
            }
        })
        .invoke_handler(tauri::generate_handler![engine_request, engine_status, engine_restart])
        .run(tauri::generate_context!())
        .expect("error while running Tarjuman desktop");
}
