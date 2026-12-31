# `heme` — 100% Pure Blood Library Ecosystem

> Foundational, zero-FFI, zero-capability (`caps: []`), Wasm-ready libraries filling the real gaps in **Blood `v0.0.29`**.
> *Built strictly without duplicating packages already in Blood `std` or its first-party `.Blood` catalog.*

## Packages

| Faza | Package | Analog | Highlights | Native Tests | Wasm (`--release`) |
| :---: | :--- | :--- | :--- | :---: | :---: |
| 1 | [`packages/hash`](packages/hash/README.md) | `xxhash`, `murmur3`, `crc64` | `xxh3_64`/`128` (**18.3 / 20.7 GiB/s** via `std.simd.u64x4.load`), streaming `Xxh3_64`/`Xxh3_128`, `murmur3_32`/`128` (`4.47 GiB/s`), `adler32`, table-driven `crc64_ecma`/`crc64_xz` | 14/14 | 8,315 B (8.1 KiB) |
| 2 | [`packages/id`](packages/id/README.md) | `uuid`, `ulid`, `ksuid`, `nanoid` | RFC 9562 `Uuid` (v4/v5/v7), `Ulid` + monotonic `UlidGen`, Segment `Ksuid`, ASCII-validated `NanoId` (`uuid_parse` **52.6 ns**, faster than `rustc -O`) | 9/9 | 33,874 B (33.1 KiB) |
| 3 | [`packages/glob`](packages/glob/README.md) | `globset` | ReDoS-safe zero-alloc stack DP (`<64` tokens), `**`, nested `{a,{b,c}}`, char classes, `GlobSet` gitignore negation (`*.blood` **715.8 ns**) | 8/8 | 18,407 B (18.0 KiB) |
| 4 | [`packages/validate`](packages/validate/README.md) | `zod`, `validator` | All-error `Report` (`to_json`), nested paths, UTF-8 `char_len`, email/URL/IPv4/IPv6/Luhn/UUID/E.164/ISO-date (**8.7–41.8 ns**) | 7/7 | 40,275 B (39.3 KiB) |
| 5 | [`packages/template`](packages/template/README.md) | `minijinja`, `tera` | HTML auto-escape + `\|safe`, quote-aware pipe/comma/op splitter, dotted paths, chained filters, `if`/`elif`/`for`/`loop.*` (**216.5 ns** greeting) | 7/7 | 145,121 B (141.7 KiB) |
| 6 | [`packages/oauth`](packages/oauth/README.md) | `oauth2`, `openidconnect` | RFC 7636 PKCE (`S256` **169.6 ns**), constant-time CSRF check, RFC 6749/8628 form bodies, `Option<u64>` expiry, OIDC discovery | 6/6 | 19,410 B (19.0 KiB) |
| 7 | [`packages/storage`](packages/storage/README.md) | `object_store` | Unified `ObjectStore` trait, traversal-safe `ObjectKey`, S3/R2/MinIO/GCS/Azure URL builders, sorted `MemStore` (BLAKE3 ETag), `LocalStore` (`std.sys.MemFs` tested) | 6/6 | 101,816 B (99.4 KiB)* |
| 8 | [`packages/xlsx`](packages/xlsx/README.md) | `calamine`, `rust_xlsxwriter` | A1 addressing (**7.06 ns**), Lotus 1900 serial dates, `Workbook`/`Sheet`/`CellValue`, full OOXML XML + `.rels`, real DEFLATE `.xlsx` ZIP round-trip via Blood `zip` (`test_deps`) | 6/6 | 29,287 B (28.6 KiB) |
| 9 | [`packages/i18n`](packages/i18n/README.md) | `fluent`, `icu` | BCP 47 `Locale`, RFC 4647 `negotiate`, CLDR plurals (**7.21 ns**), `i64.MIN`-safe exact minor-unit currency formatting (**71.15 ns**), fallback `Catalog` | 5/5 | 52,992 B (51.8 KiB) |

*\*`storage.wasm` covers the pure `MemStore` core (pre-`LocalStore`).*

## Verification (`blood 0.0.29`, Windows x86-64, LLVM 23)

```powershell
blood check
blood test
```

## Upstream Issues Filed on `anomalyco/blood`

- [`#13996`](https://github.com/anomalyco/blood/issues/13996) — `feat(std.simd): add wrapping_mul and mul_epu32 (widening 32x32->64) on u64x2/u64x4`
- [`#13999`](https://github.com/anomalyco/blood/issues/13999) — `lint[needless_clone]: false positive on str.clone() required to avoid view_escapes`
