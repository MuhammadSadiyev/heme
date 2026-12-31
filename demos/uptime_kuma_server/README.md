# `uptime_kuma_server` — Live Blood HTTP Daemon Demo

Standalone live HTTP server demo built on Blood `v0.0.29`'s first-party `http` package (`caps: [Clock, Fs, Net, Process, Random, Scheduler]`).

> This demo lives in `demos/` (outside the root `workspace.blood`) so all 30 core `heme` packages stay strictly **`caps: []`**, zero-FFI, and Wasm-ready. Because Blood `v0.0.29` forbids `../` workspace members outside a workspace root, this daemon uses Blood's `http` package standalone rather than importing `packages/*`.

## Run

```bash
cd demos/uptime_kuma_server
blood build main --release -o uptime_kuma_server
./uptime_kuma_server
```

Endpoints on `http://127.0.0.1:18080`:
- `GET /` — live HTML status page
- `GET /api/status` — JSON monitor status
- `GET /healthz` — health probe (`ok`)

## Measured Footprint (Windows x64, `--release`)
- Native binary: **`461.5 KiB`** (`472,576 bytes`)
- Live serving RSS (`WorkingSet64` after serving `/healthz`, `/api/status`, `/`): **`5.58 MiB`**
