# `heme/router`

Pure Blood transport-agnostic **HTTP segment-trie router**.

- Static > typed param (`:id:u64`, `:slug:slug`) > generic param (`:name`) > catch-all wildcard (`*path`).
- Boot-time conflict detection (`DuplicateRoute`, `ConflictingParam`, `WildcardNotLast`).
- Trailing-slash policy (`Strict`, `Strip`), automatic `405 Method Not Allowed` with `Allow` header.
- Nested groups (`add_grouped`) and reverse URL generation (`url_for`).
- Zero FFI, `caps: []`, Wasm-ready (`router.wasm` = `29,119 B` / `28.4 KiB` release build).

## Benchmarks (`blood 0.0.29`, `-O3`, native LLVM 23 vs `rustc -O`)

| Benchmark | Blood Median | p95 | Peak RSS | `rustc -O` baseline |
|---|---:|---:|---:|---:|
| `bench_router_dispatch_param` | **`413.5 ns/iter`** | `605.9 ns/iter` | `4.3 MiB` | — |
| `bench_router_dispatch_static` *(50 routes)* | **`574.2 ns/iter`** | `751.7 ns/iter` | `4.3 MiB` | `594.4 ns/iter` *(linear 50-route scan)* |

## Verification (`blood 0.0.29`)

- `blood check packages/router` → `ok: check`
- `blood lint packages/router` → `ok: 0 lint findings`
- `blood test packages/router` → `ok listed=0 picked=3 executed=3 passed=3 failed=0 skipped=0 refused=0`
- `blood build --target wasm32-unknown-unknown --release` → `29,119 bytes` (`28.4 KiB`)
