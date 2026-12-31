# Blood (`heme`) vs Rust vs Node.js — Reproducible Showdown

Back-to-back measurements taken on the same Windows x64 machine (no cherry-picking):

- **Blood:** `blood 0.0.29 (#1d5852f2, store vintage #0a10e4f8)` (`-O3`, LLVM 23)
- **Rust:** `rustc 1.98.1 (48a229cea 2026-09-01)` (`-O`)
- **Node.js:** `v24.19.0` (V8)

## Results (Apples-to-Apples)

All three runtimes enforce the same `Host` requirement, CRLF/NUL validation, and `Content-Length`/`Transfer-Encoding` smuggling checks, and materialize UTF-8 byte buffers for response encoding.

| Workload | Blood (`heme`, `-O3`) | Rust (`rustc -O`) | Node.js (`v24.19.0`) | Workload Note |
|---|---:|---:|---:|---|
| **Peak RSS (RAM)** | **`4.3 MiB`** | `4.85 MiB` | `42.9 MiB` | Blood uses **10.0× less RAM** than Node.js |
| **`token_bucket_check`** | `2.49 ns` (p95 `3.91`) | **`0.87 ns`** | `9.70 ns` | Identical deterministic token-bucket refill |
| **`header_set_get`** | **`98.68 ns`** (p95 `109.3`) | `211.33 ns` | `409.46 ns` | CRLF/NUL in all 3; Rust `HashMap` uses SipHash-1-3 (HashDoS-safe) |
| **`parse_http1_get`** | `1,084.5 ns` (p95 `1,715.6`) | **`203.94 ns`** | `2,248.60 ns` | Owned `WireHeader` allocs vs Rust zero-copy `&str`; full `Host`/CL+TE/CRLF checks |
| **`encode_http1_response`** | `606.2 ns` (p95 `1,166.9`) | **`466.86 ns`** | `1,545.90 ns` | Materialized UTF-8 byte buffer + CRLF/NUL checks |

## Reproduce

```powershell
node benchmarks/showdown/showdown.mjs
rustc -O benchmarks/showdown/showdown.rs -o target/showdown_rs.exe && ./target/showdown_rs.exe
blood bench packages/middleware
blood bench packages/adapter_http
blood bench packages/http_core
```
