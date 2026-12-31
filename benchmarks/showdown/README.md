# Blood (`heme`) vs Rust vs Node.js — Reproducible Showdown

Back-to-back measurements taken on the same Windows x64 machine (no cherry-picking):

- **Blood:** `blood 0.0.29 (#1d5852f2, store vintage #0a10e4f8)` (`-O3`, LLVM 23)
- **Rust:** `rustc 1.98.1 (48a229cea 2026-09-01)` (`-O`)
- **Node.js:** `v24.19.0` (V8)

## Results

| Workload | Blood (`heme`) | Rust (`rustc -O`) | Node.js (`v24.19.0`) | Workload Note |
|---|---:|---:|---:|---|
| **Peak RSS (RAM)** | **`4.3 MiB`** | — | `41.6 MiB` | Blood uses **9.7× less RAM** than Node.js |
| **`token_bucket_check`** | **`3.53 ns`** | `6.92 ns` | `9.34 ns` | Identical deterministic token-bucket refill |
| **`header_set_get`** | **`327.1 ns`** | `691.43 ns` | `100.02 ns` | Blood validates CRLF/NUL; Rust uses `HashMap`; Node uses `Map` |
| **`parse_http1_get`** | `1,048.3 ns` | `442.01 ns` | `924.80 ns` | Blood enforces `Host`, smuggling, CRLF, and size limits |
| **`encode_http1_response`** | `538.2 ns` | `264.23 ns` | `12.56 ns` | Node returns V8 lazy cons-string (no byte materialization) |

## Reproduce

```powershell
node benchmarks/showdown/showdown.mjs
rustc -O benchmarks/showdown/showdown.rs -o target/showdown_rs.exe && ./target/showdown_rs.exe
blood bench packages/middleware
blood bench packages/adapter_http
blood bench packages/http_core
```
