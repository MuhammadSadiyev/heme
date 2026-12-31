# `heme/webhook`

Pure Blood **HMAC-SHA256 webhook signing and replay-safe verification** for Generic, **GitHub**, **Stripe** (multi-`v1` secret rotation), **Slack**, and **Shopify** webhooks, plus a deterministic `NonceWindow` replay guard.

- Zero FFI, `caps: []`, Wasm-ready (`webhook.wasm` = `22,715 B` / `22.2 KiB` release build).
- Reuses Blood `std.crypto.{hmac_sha256, ct_eq}` and `std.enc.{hex_32, is_lower_hex, base64_str}`.
- Raw-body invariant, timestamp skew bounds, constant-time comparison across all candidate signatures.

## Benchmarks (`blood 0.0.29`, `-O3`, native LLVM 23 vs `rustc -O`)

| Benchmark | Blood Median | p95 | Peak RSS | `rustc -O` baseline |
|---|---:|---:|---:|---:|
| `bench_verify_github` | **`323.3 ns/iter`** | `718.9 ns/iter` | `4.3 MiB` | `1,995.7 ns/iter` *(naive `Vec`-allocating HMAC-SHA256)* |
| `bench_verify_stripe_dual` | **`656.3 ns/iter`** | `755.8 ns/iter` | `4.3 MiB` | — |

## Verification (`blood 0.0.29`)

- `blood check packages/webhook` → `ok: check`
- `blood lint packages/webhook` → `ok: 0 lint findings`
- `blood test packages/webhook` → `ok listed=0 picked=5 executed=5 passed=5 failed=0 skipped=0 refused=0`
- `blood build --target wasm32-unknown-unknown --release` → `22,715 bytes` (`22.2 KiB`)
