# `heme/adapter_http`

Pure Blood **HTTP/1.1 wire codec & trusted-proxy adapter** (`caps: []`, Wasm-ready: `adapter_http.wasm` = `21,295 B` / `20.8 KiB`).

- Strict HTTP/1.1 request parser with `Host` requirement, duplicate `Content-Length` + `Transfer-Encoding: chunked` smuggling rejection, CRLF/NUL injection rejection, and URI/header/body size limits.
- Bounded chunked transfer decoding (`ad_decode_chunked`).
- Response serializer with auto `Content-Length` and `Connection: keep-alive|close`.
- Right-to-left trusted-proxy `X-Forwarded-For` client IP resolution (`resolve_client_ip`).

## Benchmarks (`blood 0.0.29`, `-O3`, native LLVM 23 vs `rustc -O`)

| Benchmark | Blood Median | p95 | Peak RSS | `rustc -O` baseline |
|---|---:|---:|---:|---:|
| `bench_encode_http1_response` | **`158.7 ns/iter`** | `275.0 ns/iter` | `4.3 MiB` | `313.2 ns/iter` |
| `bench_parse_http1_get` | **`329.0 ns/iter`** | `481.2 ns/iter` | `4.3 MiB` | `450.7 ns/iter` *(slice-only)* |

## Verification (`blood 0.0.29`)

- `blood check packages/adapter_http` → `ok: check`
- `blood lint packages/adapter_http` → `ok: 0 lint findings`
- `blood test packages/adapter_http` → `ok listed=0 picked=4 executed=4 passed=4 failed=0 skipped=0 refused=0`
- `blood build --target wasm32-unknown-unknown --release` → `21,295 bytes` (`20.8 KiB`)
