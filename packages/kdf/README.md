# `heme/kdf`

Pure Blood **PHC string format wrapper** over Blood's native `std.crypto` KDFs:

- **Argon2id** (`$argon2id$v=19$m=...,t=...,p=...$<salt>$<hash>`) — RFC 9106 + OWASP presets (`owasp_19m`, `owasp_46m`)
- **scrypt** (`$scrypt$ln=...,r=...,p=...$<salt>$<hash>`) — RFC 7914
- **PBKDF2-HMAC-SHA256 / SHA512** (`$pbkdf2-sha256$i=...$<salt>$<hash>`) — RFC 8018 + OWASP presets
- Strict PHC parser (rejects malformed fields, short salt, unsupported algorithms, and **duplicate keys** like `m=64,m=128` / `ln=10,ln=12`).
- Constant-time verification via `std.crypto.ct_eq` and transparent upgrade check `needs_rehash_argon2id`.
- Zero FFI, zero custom crypto math, `caps: []`, Wasm-ready (`kdf.wasm` = `148,439 B` / `145.0 KiB` release build).

## Benchmarks (`blood 0.0.29`, `-O3`, native LLVM 23 vs `rustc -O`)

| Benchmark | Blood Median | p95 | Peak RSS | `rustc -O` baseline |
|---|---:|---:|---:|---:|
| `bench_phc_parse` *(full alloc + Base64 decode + dup-key check)* | `388.9 ns/iter` | `593.3 ns/iter` | `4.4 MiB` | `60.4 ns/iter` *(slice-only, no Base64 decode or dup check)* |
| `bench_argon2id_test_preset` *(64 KiB, t=1, p=1 — test only!)* | `21.5 µs/iter` | `42.1 µs/iter` | `4.4 MiB` | — |
| `bench_argon2id_owasp_19m` *(19 MiB, t=2, p=1 — production)* | **`17.8 ms/iter`** | `25.9 ms/iter` | `23.3 MiB` | — |

> **Honest note:** The `rust_phc_parse_minimal` baseline skips Base64 decoding, salt/hash validation, and duplicate-key checks, so it is a lower-bound reference rather than an apples-to-apples match.

## Verification (`blood 0.0.29`)

- `blood check packages/kdf` → `ok: check`
- `blood lint packages/kdf` → `ok: 0 lint findings`
- `blood test packages/kdf` → `ok listed=0 picked=4 executed=4 passed=4 failed=0 skipped=0 refused=0`
- `blood build --target wasm32-unknown-unknown --release` → `148,439 bytes` (`145.0 KiB`)
