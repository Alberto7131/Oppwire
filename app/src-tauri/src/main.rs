// Launches the Python backend as a child process, captures the one-time admin token from its stdout,
// and hands (port, token) to the UI. The token never touches disk.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::io::{BufRead, BufReader};
use std::process::{Child, Command, Stdio};
use std::sync::{Arc, Mutex};

use serde::Serialize;
use tauri::{Manager, RunEvent, State};

const TOKEN_PREFIX: &str = "OPPWIRE_ADMIN_TOKEN=";
const DEFAULT_PORT: u16 = 47821;

#[derive(Clone, Serialize)]
#[serde(tag = "status", rename_all = "lowercase")]
enum Phase {
    Starting,
    Ready { token: String },
    Failed { error: String },
}

struct Backend {
    port: u16,
    phase: Arc<Mutex<Phase>>,
    child: Arc<Mutex<Option<Child>>>,
}

#[derive(Serialize)]
struct Info {
    port: u16,
    #[serde(flatten)]
    phase: Phase,
}

#[tauri::command]
fn backend_info(state: State<'_, Backend>) -> Info {
    Info { port: state.port, phase: state.phase.lock().unwrap().clone() }
}

fn backend_command() -> std::io::Result<Command> {
    if cfg!(debug_assertions) {
        // `tauri dev`: run the backend from the repo with uv.
        let dir = concat!(env!("CARGO_MANIFEST_DIR"), "/../../backend");
        let mut c = Command::new("uv");
        c.args(["run", "--project", dir, "python", "-m", "oppwire"]);
        c.env("OPPWIRE_DEV_ORIGIN", "http://localhost:1420"); // vite dev server origin, must match tauri.conf.json devUrl
        c.current_dir(dir); // pyproject has `package = false`, so `-m oppwire` only resolves from backend/
        Ok(c)
    } else {
        // Bundled sidecar: Tauri places `externalBin` next to the app executable, without the target-triple suffix.
        let exe = std::env::current_exe()?;
        let name = if cfg!(windows) { "oppwire-backend.exe" } else { "oppwire-backend" };
        Ok(Command::new(exe.parent().expect("exe has a parent dir").join(name)))
    }
}

fn spawn_backend(port: u16, phase: Arc<Mutex<Phase>>, child_slot: Arc<Mutex<Option<Child>>>) {
    std::thread::spawn(move || {
        let fail = |e: String| *phase.lock().unwrap() = Phase::Failed { error: e };
        let mut cmd = match backend_command() {
            Ok(c) => c,
            Err(e) => return fail(format!("cannot locate backend: {e}")),
        };
        cmd.env("OPPWIRE_PORT", port.to_string()).stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::inherit());
        let mut child = match cmd.spawn() {
            Ok(c) => c,
            Err(e) => return fail(format!("cannot start backend: {e}")),
        };
        let stdout = child.stdout.take().expect("stdout was piped");
        *child_slot.lock().unwrap() = Some(child);

        let mut reader = BufReader::new(stdout);
        let mut line = String::new();
        loop {
            line.clear();
            match reader.read_line(&mut line) {
                Ok(0) | Err(_) => return fail("backend exited before reporting its admin token".into()),
                Ok(_) => {
                    if let Some(t) = line.trim().strip_prefix(TOKEN_PREFIX) {
                        *phase.lock().unwrap() = Phase::Ready { token: t.to_string() };
                        break;
                    }
                }
            }
        }
        // Keep draining so the child never blocks on a full stdout pipe.
        for _ in reader.lines() {}
    });
}

fn main() {
    let port = std::env::var("OPPWIRE_PORT").ok().and_then(|p| p.parse().ok()).unwrap_or(DEFAULT_PORT);
    let backend = Backend {
        port,
        phase: Arc::new(Mutex::new(Phase::Starting)),
        child: Arc::new(Mutex::new(None)),
    };
    spawn_backend(port, backend.phase.clone(), backend.child.clone());

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(backend)
        .invoke_handler(tauri::generate_handler![backend_info])
        .build(tauri::generate_context!())
        .expect("error while building Oppwire")
        .run(|app, event| {
            if let RunEvent::Exit = event {
                if let Some(mut child) = app.state::<Backend>().child.lock().unwrap().take() {
                    let _ = child.kill();
                    let _ = child.wait();
                }
            }
        });
}
