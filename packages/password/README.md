# `heme/password`

Pure Blood **password strength/entropy estimator**, **NIST SP 800-63B & strict policy validator**, **unbiased caller-entropy password/passphrase generator**, and **transport-agnostic HIBP k-anonymity helper**.

- Zero FFI, `caps: []`, Wasm-ready (`password.wasm` = `38,474 B` / `37.6 KiB` release build).
- Reuses Blood `std.crypto.{sha1, ct_eq}` directly.
- UTF-8 scalar length counting (not raw byte count).
- `COMMON_PASSWORDS` (120 entries + leetspeak normalization), repeated/sequential/keyboard-walk detectors.
- **Unbiased rejection sampling** (`pick_unbiased`, zero modulo bias) in `password_from_entropy`.
- `WORDLIST_256` (exact 8 bits/word, zero modulo bias; smaller than EFF 7,776-word 12.9-bit list).

## Benchmarks (`blood 0.0.29`, `-O3`, native LLVM 23 vs `rustc -O`)

| Benchmark | Blood Median | p95 | Peak RSS | `rustc -O` pure-`std` baseline |
|---|---:|---:|---:|---:|
| `bench_hibp_query` | `112.5 ns/iter` | `123.7 ns/iter` | `4.3 MiB` | `1,753.1 ns/iter` *(naive `Vec`-allocating SHA-1)* |
| `bench_estimate_entropy` | `698.3 ns/iter` | `779.1 ns/iter` | `4.3 MiB` | `76.6 ns/iter` *(pool-only, no common/leet/walk checks)* |
| `bench_evaluate_nist` | `1,478.1 ns/iter` | `2,198.4 ns/iter` | `4.3 MiB` | — |

> **Honest note:** The Rust comparison uses a zero-dependency pure-`std` script (no `sha1`/`zxcvbn` crates), so the two rows above are documented with their exact workload differences.

## Verification (`blood 0.0.29`)

- `blood check packages/password` → `ok: check`
- `blood lint packages/password` → `ok: 0 lint findings`
- `blood test packages/password` → `ok listed=0 picked=8 executed=8 passed=8 failed=0 skipped=0 refused=0`
- `blood build --target wasm32-unknown-unknown --release` → `38,474 bytes` (`37.6 KiB`)
