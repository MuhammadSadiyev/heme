# `heme/middleware`

Pure Blood transport-agnostic **HTTP middleware security & resilience policies**:

- Security headers (`HSTS`, `CSP` + nonce, `X-Frame-Options`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`)
- Strict CORS (rejects `*` with `allow_credentials: true` at boot time, `Vary: Origin`, preflight `204`)
- CSRF double-submit verification via `std.crypto.ct_eq`
- Deterministic `TokenBucket` rate limiter (`429` + `Retry-After`)
- Request limits (`414` URI, `431` headers, `413` body)
- RFC 9457 `application/problem+json` error envelope (`ProblemDetails.to_json`)
- Zero FFI, `caps: []`, Wasm-ready (`middleware.wasm` = `24,968 B` / `24.4 KiB` release build).

## Benchmarks (`blood 0.0.29`, `-O3`, native LLVM 23 vs `rustc -O`)

| Benchmark | Blood Median | p95 | Peak RSS | `rustc -O` baseline |
|---|---:|---:|---:|---:|
| `bench_token_bucket_check` | **`1.24 ns/iter`** | `1.81 ns/iter` | `4.3 MiB` | `5.77 ns/iter` |
| `bench_problem_to_json` | `257.3 ns/iter` | `346.6 ns/iter` | `4.3 MiB` | `180.4 ns/iter` *(no JSON escaping)* |

## Verification (`blood 0.0.29`)

- `blood check packages/middleware` → `ok: check`
- `blood lint packages/middleware` → `ok: 0 lint findings`
- `blood test packages/middleware` → `ok listed=0 picked=5 executed=1 passed=5 failed=0 skipped=0 refused=0 cached=4`
- `blood build --target wasm32-unknown-unknown --release` → `24,968 bytes` (`24.4 KiB`)
