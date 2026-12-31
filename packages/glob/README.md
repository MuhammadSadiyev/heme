# `heme/glob`

100% pure Blood glob pattern matcher & `GlobSet` (inspired by Rust `globset`).
Zero host capabilities (`caps: []`), zero lint findings, **18.0 KiB Wasm binary**, **zero-alloc stack DP for `< 64` tokens**, **O(|T| · |S|) ReDoS-proof**.

## Features

- `?` single non-separator byte (configurable via `MatchOptions.require_literal_separator`)
- `*` zero or more non-separator bytes
- `**` globstar (zero or more path segments: `**/*.blood`, `packages/**/tests/*.blood`, `src/**`)
- `[abc]`, `[a-z]`, `[!a-z]` / `[^a-z]` character classes and ranges with escapes
- `{a,b,c}` brace alternation, **including nested braces** (`{src,pkg/{a,b}}/*.blood`)
- `\x` escape handling
- `GlobSet` multi-pattern matcher with gitignore-style `!` negation (last match wins) and `matches()` index list
- `MatchOptions`: `case_insensitive`, `require_literal_separator`, `require_literal_leading_dot`
- Structured `GlobError`: `UnclosedClass`, `UnclosedBrace`, `InvalidRange`, `TrailingEscape`

## Benchmark (native Windows x86-64, `BLOOD_CPU=native`, `--samples 5 --min-ms 150`)

| Benchmark | Blood `0.0.28` (`-O3`, median) | p95 | Rust (`rustc --edition=2021 -O`) |
| :--- | :---: | :---: | :---: |
| `bench_glob_star_ext` (`*.blood`) | **715.8 ns** | 766.8 ns | 660.8 ns *(1.08×)* |
| `bench_globstar_match` (`packages/**/tests/*.blood`) | **2,106.5 ns** | 2,229.9 ns | 1,902.6 ns *(1.11×)* |
| `bench_glob_redos_worst_case` (`a*a*a*a*a*a*a*a*b` × 40 `'a'`) | **1,795.6 ns** | 1,867.9 ns | 1,305.7 ns *(1.37×)* |

Peak RSS: `4.3 MiB`.

## Verification

- `blood check packages/glob` → **`ok: check`**
- `blood lint packages/glob` → **`ok: 0 lint findings`**
- `blood test packages/glob` (native LLVM 23) → **`8/8 passed`**
- `blood build --target wasm32-unknown-unknown --release` → **`18,407 bytes` (18.0 KiB) `glob.wasm`**
