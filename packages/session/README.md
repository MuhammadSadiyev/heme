# `heme/session`

Pure Blood **session management & deny-by-default RBAC authorization** (`caps: []`, Wasm-ready: `session.wasm` = `7,593 B` / `7.4 KiB`).

- `MemSessionStore` with idle & absolute TTL, session fixation defense (`rotate`), consume-once flash messages, CSRF token binding.
- HMAC-SHA256 signed stateless cookies (`sign_cookie_value`, `verify_cookie_value`) using `std.crypto.{hmac_sha256, ct_eq}`.
- `RbacPolicy` with exact, `prefix:*`, and `*` wildcard permissions + `require_owner_or_permission`.

## Benchmarks (`blood 0.0.29`, `-O3`, native LLVM 23)

| Benchmark | Median | p95 | Peak RSS |
|---|---:|---:|---:|
| `bench_rbac_check` | **`3.64 ns/iter`** | `4.77 ns/iter` | `4.3 MiB` |
| `bench_verify_signed_cookie` | **`303.4 ns/iter`** | `324.4 ns/iter` | `4.3 MiB` |

## Verification (`blood 0.0.29`)

- `blood check packages/session` → `ok: check`
- `blood lint packages/session` → `ok: 0 lint findings`
- `blood test packages/session` → `ok listed=0 picked=3 executed=3 passed=3 failed=0 skipped=0 refused=0`
- `blood build --target wasm32-unknown-unknown --release` → `7,593 bytes` (`7.4 KiB`)
