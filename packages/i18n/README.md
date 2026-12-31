# `heme/i18n`

Pure Blood internationalization library (inspired by **Project Fluent** & **CLDR / ICU-light**).
Zero external deps, `caps: []`, zero lint findings, **51.8 KiB Wasm binary**.

## Features

- **`Locale` (BCP 47):** `Locale.parse` (`uz_latn_uz` → `uz-Latn-UZ`), `to_tag()`, `fallback_chain()` (`["uz-Latn-UZ", "uz-Latn", "uz"]`), RFC 4647 `negotiate()`.
- **CLDR cardinal plural rules (`plural_cardinal`):** `Zero`, `One`, `Two`, `Few`, `Many`, `Other` for `en`/`de`/`es`/`it`/`tr`/`uz`, `ru`/`uk`/`be`, `fr`, `pl`, `ar`, and `ja`/`ko`/`zh`/`vi`/`th`.
- **Locale-aware formatting (exact integer math, zero `f64` rounding bugs):** `format_i64` (`1,234,567` / `1.234.567` / `1 234 567`), `format_currency` (minor units, e.g. `$1,234.56`, `1.234,05 EUR`, `50 000 so'm`).
- **`Catalog`:** multi-locale message catalog with BCP 47 fallback chain, `{var}` interpolation (`t_args`), and CLDR plural selection (`t_plural`).

## Benchmark (native Windows x86-64, `BLOOD_CPU=native`, `blood 0.0.29`, `--samples 5 --min-ms 150`)

| Benchmark | Blood `0.0.29` (`-O3`, median) | p95 | Peak RSS |
| :--- | :---: | :---: | :---: |
| `bench_plural_cardinal_ru` | **7.21 ns** | 8.14 ns | 4.3 MiB |
| `bench_format_currency` | **71.15 ns** | 76.11 ns | 4.3 MiB |
| `bench_locale_parse` | **80.26 ns** | 83.25 ns | 4.3 MiB |

## Verification (`blood 0.0.29`)

- `blood check packages/i18n` → **`ok: check`**
- `blood lint packages/i18n` → **`ok: 0 lint findings`**
- `blood test packages/i18n` (native LLVM 23) → **`5/5 passed`**
- `blood build --target wasm32-unknown-unknown --release` → **`52,992 bytes` (51.8 KiB) `i18n.wasm`** *(verified with `std.i64.MIN`)*
