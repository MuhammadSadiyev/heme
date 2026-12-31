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

## Measured Footprint & Live HTTP/1.1 Race (Windows x64, `--release`)

10,000 concurrent keep-alive requests (`concurrency=32`) to `GET /api/status` (JSON), same machine (`node race.mjs`):

| Metric | Blood (`uptime_kuma_server.exe`) | Node.js (`v24.19.0`) |
|---|---:|---:|
| **Binary / Runtime** | **`461.5 KiB`** | Node.js v24 runtime |
| **Throughput** | `20,844 req/s` | `21,971 req/s` |
| **Latency (p50 / p95)** | `1.28 ms` / `2.98 ms` | `1.23 ms` / `2.81 ms` |
| **Live RSS after 10K reqs** | **`5.65 MiB`** | `55.81 MiB` (**`9.9×` more RAM**) |

Reproduce with `node node_baseline.mjs` + `node race.mjs`.
