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

20,000 verified `200 OK` keep-alive requests (`concurrency=32`) to `GET /api/status` (JSON), same machine (`node race.mjs`). All three saturate near ~24K req/s because the single-threaded `node:http` loopback client is the ceiling.

| Runtime | Throughput | Latency (p50 / p95) | WorkingSet (RSS) | Private Memory |
|---|---:|---:|---:|---:|
| **Blood `0.0.29`** (`461.5 KiB` bin) | `23,986 req/s` | `1.18 / 2.11 ms` | **`5.64 MiB`** | `6.43 MiB` |
| **Rust `std`** (thread-per-conn) | `23,798 req/s` | `1.25 / 2.00 ms` | `10.20 MiB` | **`0.92 MiB`** |
| **Node.js `v24.19.0`** | `24,384 req/s` | `1.16 / 2.32 ms` | `56.27 MiB` | `30.63 MiB` |

Reproduce with `rustc -O rust_baseline.rs`, `node node_baseline.mjs`, and `node race.mjs`. Memory is measured via PowerShell `Get-Process` (`WorkingSet64` and `PrivateMemorySize64`).
