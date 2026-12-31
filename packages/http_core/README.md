# `heme/http_core`

Pure Blood transport-agnostic **HTTP semantics layer** (RFC 9110, RFC 6265, RFC 3986, RFC 7578).

- Zero FFI, `caps: []`, Wasm-ready (`http_core.wasm` = `37,016 B` / `36.1 KiB` release build).
- Decoupled from Blood's `http` runtime so framework core never breaks on pre-alpha changes.
- CRLF/NUL header injection rejection, size/count guards, path traversal rejection, `SameSite=None` without `Secure` rejection, filename-sanitized `multipart/form-data`, ETag `304` matching, and `Range` (`206`) parsing.

## Benchmarks (`blood 0.0.29`, `-O3`, native LLVM 23 vs `rustc -O`)

| Benchmark | Blood Median | p95 | Peak RSS | `rustc -O` baseline |
|---|---:|---:|---:|---:|
| `bench_header_set_get` | **`97.85 ns/iter`** | `132.3 ns/iter` | `4.3 MiB` | `810.4 ns/iter` *(`std::collections::HashMap`)* |
| `bench_cookie_parse` | **`151.0 ns/iter`** | `154.1 ns/iter` | `4.3 MiB` | `177.9 ns/iter` *(slice-only count)* |
| `bench_query_parse` | `354.4 ns/iter` | `378.9 ns/iter` | `4.3 MiB` | `100.0 ns/iter` *(slice-only, no percent decode)* |

## Verification (`blood 0.0.29`)

- `blood check packages/http_core` → `ok: check`
- `blood lint packages/http_core` → `ok: 0 lint findings`
- `blood test packages/http_core` → `ok listed=0 picked=6 executed=1 passed=6 failed=0 skipped=0 refused=0 cached=5`
- `blood build --target wasm32-unknown-unknown --release` → `37,016 bytes` (`36.1 KiB`)
