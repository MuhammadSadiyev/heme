# `heme/validate`

Pure Blood schema/struct validation library (inspired by `zod`, `validator`, and `pydantic`).
Zero dependencies, `caps: []` (zero host capabilities), zero lint findings, **39.3 KiB Wasm binary** (includes `Report.to_json()` and UTF-8 `char_len`).

## Features

- **`Report` & `Issue`**: accumulates **all** validation failures (never fail-fast), supports nested field paths (`push_nested("address", child)` → `"address.city"`), `to_summary()`, **`to_json()`** (properly escaped JSON array), `finish() fails { ValidationFailed }`.
- **`Validate` trait**: `fn validate(v: Self, mut report: Report)` for self-validating structs.
- **UTF-8 character helpers**: `char_len(s)`, `check_min_chars`, `check_max_chars`, `check_exact_chars` (distinct from byte `.len()`).
- **Format validators** (linear $O(n)$, zero regex, zero allocation):
  - `is_non_empty`, `is_not_blank`, `is_ascii`, `is_alpha`, `is_alphanumeric`, `is_digits`, `is_hex`, `is_slug`
  - `is_email` (RFC 5321/5322 practical rules: length ≤ 254, local 1..64, no leading/trailing/double dots, TLD ≥ 2 alpha)
  - `is_http_url` (`http://`/`https://`, port `1..=65535`, no whitespace/controls)
  - `is_ipv4` (strict `0..=255`, no leading zeros) & `is_ipv6` (RFC 4291, single `::` compression)
  - `is_uuid`, `is_uuid_simple`, `is_luhn` (spaces/hyphens allowed), `is_e164_phone`, `is_iso_date` (exact leap-year check)
- **Check helpers**: `check_non_empty`, `check_not_blank`, `check_min_len`, `check_max_len`, `check_exact_len`, `check_min_chars`, `check_max_chars`, `check_exact_chars`, `check_email`, `check_http_url`, `check_ipv4`, `check_ipv6`, `check_slug`, `check_uuid`, `check_luhn`, `check_e164`, `check_iso_date`, `check_one_of`, `check_i64_range`, `check_u64_range`, `check_f64_finite`, `check_f64_range`, `check_all_unique`.

## Benchmark (native Windows x86-64, `BLOOD_CPU=native`, `--samples 5 --min-ms 150`, runtime `black_box` alternating inputs)

| Benchmark | Blood `0.0.28` (`-O3`, median) | p95 | Throughput |
| :--- | :---: | :---: | :---: |
| `bench_is_iso_date` | **8.73 ns** | 8.96 ns | ~114M ops/s |
| `bench_is_ipv4` | **9.66 ns** | 10.03 ns | ~103M ops/s |
| `bench_is_ipv6` | **16.95 ns** | 17.29 ns | ~59M ops/s |
| `bench_is_luhn` | **18.65 ns** | 19.63 ns | ~53M ops/s |
| `bench_is_email` | **31.98 ns** | 61.17 ns | ~31M ops/s |
| `bench_is_http_url` | **41.84 ns** | 42.99 ns | ~24M ops/s |

Peak RSS: `4.3 MiB`.

## Verification

- `blood check packages/validate` → **`ok: check`**
- `blood lint packages/validate` → **`ok: 0 lint findings`**
- `blood test packages/validate` (native LLVM 23) → **`7/7 passed`**
- `blood build --target wasm32-unknown-unknown --release` → **`40,275 bytes` (39.3 KiB) `validate.wasm`** *(full `Report.to_json` + `char_len` + validators)*
