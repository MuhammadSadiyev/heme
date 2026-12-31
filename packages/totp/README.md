# `heme/totp`

Pure Blood **HOTP (RFC 4226)**, **TOTP (RFC 6238)**, **`otpauth://` Key URI**, **RFC 4648 Base32 secret codec**, caller-entropy key/recovery helpers, and **single-use SHA-256 recovery codes**.

- Zero FFI, `caps: []`, Wasm-ready (`totp.wasm` = `35,863 B` / `35.0 KiB` release build).
- Reuses Blood `std.crypto.{hmac_sha1, hmac_sha256, hmac_sha512, sha256, ct_eq}` (no duplicate `ct_eq` helper).
- All 10 RFC 4226 Appendix D HOTP vectors, all 18 RFC 6238 Appendix B TOTP vectors (SHA-1, SHA-256, SHA-512), and 100 deterministic property cases verified.
- Built-in RFC 6238 §5.2 replay protection (`totp_verify_no_replay`).

## Benchmarks (`blood 0.0.29`, `-O3`, native LLVM 23)

| Benchmark | Blood Median | p95 | Peak RSS |
|---|---:|---:|---:|
| `bench_totp_sha1_generate` | `236.5 ns/iter` *(prev run: `126.9 ns`)* | `358.2 ns/iter` | `4.3 MiB` |
| `bench_totp_sha256_generate` | `236.6 ns/iter` *(prev run: `112.5 ns`)* | `374.3 ns/iter` | `4.3 MiB` |
| `bench_totp_verify_skew1` | `793.8 ns/iter` *(prev run: `416.0 ns`)* | `2,349.1 ns/iter` | `4.3 MiB` |
| `bench_otpauth_parse` | `2,050.0 ns/iter` *(prev run: `469.3 ns`)* | `5,985.0 ns/iter` | `4.3 MiB` |

> **Honest baseline note:** A zero-dependency pure-`std` Rust reference (`rustc -O`, naive `Vec`-allocating SHA-1 — not `ring`/`sha1` crates) ran `rust_totp_sha1_generate` at `2,852.5 ns/iter`.

## Verification (`blood 0.0.29`)

- `blood check packages/totp` → `ok: check`
- `blood lint packages/totp` → `ok: 0 lint findings`
- `blood test packages/totp` → `ok listed=0 picked=10 executed=1 passed=10 failed=0 skipped=0 refused=0 cached=9`
- `blood build --target wasm32-unknown-unknown --release` → `35,863 bytes` (`35.0 KiB`)
